/**
 * 岁时集 v5.0 超细微光星尘 3D 粒子引擎（微信小程序原生 Canvas 2D）
 * 告别大圆球！采用 ~950 颗极细微光粒子 + Additive 发光叠加 + 层叠松枝轮廓 + 螺旋发光丝带 + 粒子爱心 + 地面星环
 * 支持实时自定义主题颜色（setThemeColor(hex)）与 3 状态丝滑切换（formed / scattered / focus）
 */
function hexToRgb(hex) {
  const clean = String(hex || '#ff8ec7').replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  if (Number.isNaN(num)) return { r: 255, g: 142, b: 199 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

class MiniParticleEngine {
  constructor(canvas, width, height, opts = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.w = width;
    this.h = height;
    this.effect = opts.effect || 'tree';
    this.themeHex = opts.themeHex || '#ff8ec7';
    this.rgb = hexToRgb(this.themeHex);
    this.transparentBg = Boolean(opts.transparentBg);
    this.running = false;
    this.lastFrame = 0;

    this.rotY = 0;
    this.rotX = 0.08;
    this.scale = 1.0;
    this.state = 'formed'; // formed | scattered | focus
    this.scatterProgress = 0;
    this.focusProgress = 0;
    this.photoImg = null;

    this.points = [];
    this.bgSnow = [];
    this.seed();
  }

  setConfig(effect, themeOrHex) {
    this.effect = effect || 'tree';
    const map = { gold: '#f5cb74', vermilion: '#ff6357', pine: '#63e6b5', aurora: '#7cc4ff', pink: '#ff8ec7' };
    if (themeOrHex) {
      this.themeHex = themeOrHex.startsWith('#') ? themeOrHex : (map[themeOrHex] || this.themeHex);
      this.rgb = hexToRgb(this.themeHex);
    }
    this.seed();
  }

  setThemeColor(hex) {
    if (!hex) return;
    this.themeHex = hex;
    this.rgb = hexToRgb(hex);
  }

  setPhotoImage(img) { this.photoImg = img; }

  setState(nextState) {
    this.state = ['formed', 'scattered', 'focus'].includes(nextState) ? nextState : 'formed';
    return this.state;
  }

  toggleScatter() {
    this.state = this.state === 'formed' ? 'scattered' : 'formed';
    return this.state === 'scattered';
  }

  setScale(s) { this.scale = Math.max(0.5, Math.min(2.0, s)); }

  rotateBy(dx, dy) {
    this.rotY += dx * 0.011;
    this.rotX = Math.max(-0.48, Math.min(0.48, this.rotX + dy * 0.007));
  }

  salvo() {
    // 轻闪加速涟漪反馈
    this.rotY += 0.12;
  }

  seed() {
    this.points = [];
    this.bgSnow = [];
    const sc = Math.min(this.w, this.h) * 0.36;
    const eff = this.effect;

    // 1. 主体 660 颗极细微光粒子
    for (let i = 0; i < 1550; i++) {
      const t = Math.pow(Math.random(), 0.85);
      let tx = 0, ty = 0, tz = 0;
      let mix = Math.random() > 0.65 ? 0.85 : 0.2;
      let r = 0.75 + Math.pow(Math.random(), 2.2) * 1.45;

      if (eff === 'tree' || eff === 'snow') {
        const layers = 7.0;
        const ang = Math.random() * Math.PI * 2;
        const lobe = 0.78 + 0.22 * Math.sin(ang * 7.0 + Math.floor(t * layers) * 1.3);
        const tierFlare = 0.64 + 0.42 * Math.pow((t * layers) % 1.0, 0.75);
        const rad = t * sc * 0.92 * lobe * tierFlare * (0.45 + 0.55 * Math.pow(Math.random(), 0.45));
        const droop = Math.pow(rad / (sc + 1), 1.4) * sc * 0.14;
        tx = Math.cos(ang) * rad;
        tz = Math.sin(ang) * rad;
        ty = -sc * 0.96 + t * sc * 1.92 + droop;
      } else if (eff === 'cake' || eff === 'champagne') {
        const p = Math.random();
        let rad = sc * 0.86, y0 = sc * 0.32, y1 = sc * 0.82;
        if (p > 0.45 && p <= 0.78) { rad = sc * 0.62; y0 = -sc * 0.16; y1 = sc * 0.32; }
        else if (p > 0.78) { rad = sc * 0.40; y0 = -sc * 0.58; y1 = -sc * 0.16; }
        const ang = Math.random() * Math.PI * 2;
        const rr = rad * (0.9 + Math.random() * 0.1);
        tx = Math.cos(ang) * rr;
        tz = Math.sin(ang) * rr;
        ty = y0 + Math.random() * (y1 - y0);
      } else if (eff === 'nianshou' || eff === 'lantern') {
        // 3D 年兽跃出大开朱门（Canvas 2D y轴向下为正）
        const p = Math.random();
        if (p < 0.30) {
          // 大开朱门与飞檐屋顶
          const gp = Math.random();
          if (gp < 0.35) {
            const rx = (Math.random() * 2 - 1) * sc * 1.05;
            const lift = Math.pow(Math.abs(rx) / (sc * 1.05), 2.2) * sc * 0.22;
            tx = rx;
            ty = -sc * 0.78 - lift + (Math.random() - 0.5) * 6;
            tz = -sc * 0.45 + (Math.random() - 0.5) * 14;
            mix = 0.88;
          } else {
            const side = Math.random() < 0.5 ? -1 : 1;
            const u = Math.random(), v = Math.random();
            tx = side * (sc * 0.68 + u * sc * 0.34);
            ty = -sc * 0.68 + v * sc * 1.65;
            tz = -sc * 0.45 + u * sc * 0.42;
            mix = (u < 0.1 || u > 0.9) ? 0.9 : 0.25;
          }
        } else {
          // 威武立体年兽主体（头/独角/狮鬃/拱背躯干/四肢/高扬卷尾）
          const bp = (p - 0.30) / 0.70;
          let bx = 0, by = 0, bz = 0;
          if (bp < 0.28) {
            // 兽首 + 独角 + 发光双目
            const hp = Math.random();
            if (hp < 0.68) {
              const a = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
              bx = Math.sin(ph) * Math.cos(a) * sc * 0.23;
              by = -sc * 0.24 + Math.cos(ph) * sc * 0.20;
              bz = sc * 0.48 + Math.sin(ph) * Math.sin(a) * sc * 0.25;
            } else if (hp < 0.86) {
              // 弯独角
              const ht = Math.random();
              bx = (Math.random() - 0.5) * 4;
              by = -sc * 0.42 - ht * sc * 0.30;
              bz = sc * 0.54 - ht * sc * 0.12;
              mix = 0.96;
            } else {
              // 发光双目
              const s = Math.random() < 0.5 ? -1 : 1;
              bx = s * sc * 0.11;
              by = -sc * 0.28;
              bz = sc * 0.66;
              mix = 1.0; r = 1.8;
            }
          } else if (bp < 0.46) {
            // 火焰狮鬃
            const a = Math.random() * Math.PI * 2;
            const rad = sc * (0.22 + Math.random() * 0.16);
            bx = Math.cos(a) * rad;
            by = -sc * 0.20 + Math.sin(a) * rad;
            bz = sc * 0.32 + (Math.random() - 0.5) * 14;
            mix = 0.78;
          } else if (bp < 0.72) {
            // 拱背躯干
            const st = Math.random();
            const a = Math.random() * Math.PI * 2;
            const rad = sc * (0.18 + (1 - st) * 0.08);
            bx = Math.cos(a) * rad;
            by = (-sc * 0.06 + st * sc * 0.24 - Math.sin(st * Math.PI) * sc * 0.08) + Math.sin(a) * rad;
            bz = sc * 0.26 - st * sc * 0.64;
          } else if (bp < 0.89) {
            // 四肢（右前爪高举 + 左前腿与双后腿）
            const lp = Math.random();
            const tL = Math.random();
            if (lp < 0.28) {
              bx = sc * 0.20; by = sc * 0.08 + Math.sin(tL * Math.PI) * sc * 0.12; bz = sc * 0.25 + tL * sc * 0.38;
            } else if (lp < 0.54) {
              bx = -sc * 0.18; by = sc * 0.04 + tL * sc * 0.88; bz = sc * 0.24 + tL * sc * 0.22;
            } else {
              const s = lp < 0.77 ? -1 : 1;
              bx = s * sc * 0.18; by = sc * 0.20 + tL * sc * 0.74; bz = -sc * 0.36 - Math.sin(tL * Math.PI) * sc * 0.14;
            }
          } else {
            // 高扬卷曲火焰尾
            const tt = Math.random();
            bx = -Math.sin(tt * Math.PI * 1.4) * sc * 0.16;
            by = sc * 0.16 - tt * sc * 0.62;
            bz = -sc * 0.52 - tt * sc * 0.28;
            mix = tt > 0.7 ? 0.94 : 0.45;
          }
          const cY = Math.cos(0.42), sY = Math.sin(0.42);
          tx = bx * cY + bz * sY;
          ty = by;
          tz = -bx * sY + bz * cY + sc * 0.08;
        }
      } else {
        const phi = Math.acos(2 * Math.random() - 1);
        const theta = Math.random() * Math.PI * 2;
        const rad = sc * 0.72;
        tx = rad * Math.sin(phi) * Math.cos(theta);
        ty = rad * Math.cos(phi);
        tz = rad * Math.sin(phi) * Math.sin(theta);
      }

      const sr = sc * (1.2 + Math.random() * 2.1);
      const sa = Math.random() * Math.PI * 2;
      const sp = Math.acos(2 * Math.random() - 1);
      this.points.push({
        tx, ty, tz,
        sx: eff === 'nianshou' ? (tx > 0 ? sc * 1.7 + tx * 0.5 : -sc * 1.7 + tx * 0.5) : sr * Math.sin(sp) * Math.cos(sa),
        sy: eff === 'nianshou' ? ty : sr * Math.cos(sp) * 0.8,
        sz: sr * Math.sin(sp) * Math.sin(sa),
        r, mix, phase: Math.random() * Math.PI * 2, bright: 0.55 + Math.random() * 0.5
      });
    }

    // 2. 170 颗高亮环绕发光螺旋丝带粒子
    for (let i = 0; i < 360; i++) {
      const u = i / 360;
      const ang = u * Math.PI * 2 * 4.4;
      const rad = eff === 'moon' ? sc * 1.05 : (u * sc * 0.96 + 4);
      const tx = Math.cos(ang) * rad;
      const tz = Math.sin(ang) * rad;
      const ty = eff === 'moon' ? Math.sin(ang) * rad * 0.28 : (-sc * 0.92 + u * sc * 1.84);
      this.points.push({
        tx, ty, tz,
        sx: tx * 2.2, sy: ty * 1.5, sz: tz * 2.2,
        r: 1.45 + Math.random() * 1.15, mix: 0.72, phase: u * 12, bright: 1.0, ribbon: true
      });
    }

    // 3. 70 颗顶部微粒爱心
    for (let i = 0; i < 160; i++) {
      const t = Math.random() * Math.PI * 2;
      const fill = Math.pow(Math.random(), 0.45);
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      const hsc = sc * 0.011 * fill;
      this.points.push({
        tx: hx * hsc, ty: -sc * 1.12 + hy * hsc, tz: (Math.random() - 0.5) * 6,
        sx: hx * hsc * 4, sy: -sc * 1.6, sz: 0,
        r: 1.0 + Math.random() * 0.9, mix: 0.5, phase: Math.random() * 6, bright: 0.95
      });
    }

    // 4. 50 颗地面星环涟漪粒子
    for (let i = 0; i < 130; i++) {
      const ang = (Math.PI * 2 * i) / 130;
      const rr = sc * (0.45 + (i % 3) * 0.34);
      this.points.push({
        tx: Math.cos(ang) * rr, ty: sc * 1.02, tz: Math.sin(ang) * rr,
        sx: Math.cos(ang) * rr * 2.2, sy: sc * 1.3, sz: Math.sin(ang) * rr * 2.2,
        r: 0.9, mix: 0.4, phase: i, bright: 0.5
      });
    }

    // 背景微雪星点
    for (let i = 0; i < 90; i++) {
      this.bgSnow.push({
        x: Math.random() * this.w, y: Math.random() * this.h,
        r: 0.6 + Math.random() * 1.1, vy: 0.25 + Math.random() * 0.4, phase: Math.random() * 6
      });
    }
  }

  tick(ts) {
    if (!this.running) return;
    if (ts - this.lastFrame < 32) {
      this.canvas.requestAnimationFrame((t) => this.tick(t));
      return;
    }
    this.lastFrame = ts;

    const ctx = this.ctx;
    if (this.transparentBg) {
      ctx.clearRect(0, 0, this.w, this.h);
    } else {
      ctx.fillStyle = '#030306';
      ctx.fillRect(0, 0, this.w, this.h);
    }

    const wantScat = this.state !== 'formed' ? 1 : 0;
    const wantFocus = this.state === 'focus' ? 1 : 0;
    this.scatterProgress += (wantScat - this.scatterProgress) * 0.08;
    this.focusProgress += (wantFocus - this.focusProgress) * 0.1;
    if (this.state !== 'focus') this.rotY += 0.0026;

    const { r: cr, g: cg, b: cb } = this.rgb;
    const tSec = ts * 0.0025;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 背景星雪
    for (const s of this.bgSnow) {
      s.y += s.vy;
      if (s.y > this.h + 4) { s.y = -4; s.x = Math.random() * this.w; }
      const a = 0.25 + 0.45 * Math.abs(Math.sin(tSec + s.phase));
      ctx.fillStyle = `rgba(${Math.round(cr + (255 - cr) * 0.7)},${Math.round(cg + (255 - cg) * 0.7)},${Math.round(cb + (255 - cb) * 0.7)},${a})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3D 微光星尘投影
    const cx = this.w * 0.5;
    const cy = this.h * 0.53;
    const fov = 360;
    const cosY = Math.cos(this.rotY);
    const sinY = Math.sin(this.rotY);
    const cosX = Math.cos(this.rotX);
    const sinX = Math.sin(this.rotX);
    const k = this.scatterProgress;

    // 深度投影并按 z2 从远到近排序，实现真实前后遮挡与立体明暗质感
    const sc = Math.min(this.w, this.h) * 0.36;
    const projected = [];
    for (const p of this.points) {
      const lx = p.tx + (p.sx - p.tx) * k;
      const ly = p.ty + (p.sy - p.ty) * k;
      const lz = p.tz + (p.sz - p.tz) * k;

      const x1 = lx * cosY - lz * sinY;
      const z1 = lx * sinY + lz * cosY;
      const y2 = ly * cosX - z1 * sinX;
      const z2 = ly * sinX + z1 * cosX;

      const depth = (fov / (fov + z2 + 160)) * this.scale;
      if (depth <= 0.12) continue;
      projected.push({ p, px: cx + x1 * depth, py: cy + y2 * depth, z2, depth });
    }
    projected.sort((a, b) => b.z2 - a.z2);

    // 先绘制实体遮挡层（暗部天鹅绒阴影 -> 前景银霜亮面）
    ctx.globalCompositeOperation = 'source-over';
    for (const item of projected) {
      const { p, px, py, z2, depth } = item;
      if (p.ribbon) continue;
      const rad = Math.max(0.7, p.r * depth * 1.15);
      const shade = Math.max(0.22, Math.min(1.1, 0.68 - z2 / (sc * 2.4)));
      const mr = Math.round((cr + (255 - cr) * p.mix * 0.65) * shade);
      const mg = Math.round((cg + (255 - cg) * p.mix * 0.65) * shade);
      const mb = Math.round((cb + (255 - cb) * p.mix * 0.65) * shade);
      ctx.fillStyle = `rgb(${mr},${mg},${mb})`;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // 再叠加丝带高光与锐利星钻闪点
    ctx.globalCompositeOperation = 'lighter';
    for (const item of projected) {
      const { p, px, py, z2, depth } = item;
      if (!p.ribbon && (z2 > 10 || p.mix < 0.78)) continue;
      const rad = Math.max(0.65, p.r * depth);
      const twinkle = 0.55 + 0.45 * Math.sin(tSec * 2.2 + p.phase);
      const alpha = Math.min(1, p.bright * twinkle * 0.9);
      const mr = Math.round(cr + (255 - cr) * 0.85);
      const mg = Math.round(cg + (255 - cg) * 0.85);
      const mb = Math.round(cb + (255 - cb) * 0.85);
      ctx.fillStyle = `rgba(${mr},${mg},${mb},${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 照片放大态：丝滑弹出居中拍立得
    if (this.focusProgress > 0.04) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.focusProgress);
      const cw = Math.min(this.w * 0.54, 150) * (0.65 + 0.35 * this.focusProgress);
      const ch = cw * 1.2;
      const x = cx - cw / 2;
      const y = cy - ch / 2;
      ctx.fillStyle = '#faf5f7';
      ctx.fillRect(x, y, cw, ch);
      ctx.strokeStyle = this.themeHex;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, cw, ch);
      if (this.photoImg) {
        const iw = this.photoImg.width || cw;
        const ih = this.photoImg.height || cw;
        const side = Math.min(iw, ih);
        ctx.drawImage(this.photoImg, (iw - side) / 2, (ih - side) / 2, side, side, x + 8, y + 8, cw - 16, cw - 16);
      } else {
        ctx.fillStyle = '#140e1a';
        ctx.fillRect(x + 8, y + 8, cw - 16, cw - 16);
        ctx.fillStyle = this.themeHex;
        ctx.font = 'bold 13px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('上传照片可特写展示', cx, y + cw * 0.5);
      }
      ctx.restore();
    }

    this.canvas.requestAnimationFrame((t) => this.tick(t));
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.canvas.requestAnimationFrame((t) => this.tick(t));
  }

  stop() { this.running = false; }
}

module.exports = { MiniParticleEngine };
