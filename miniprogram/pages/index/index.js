const { getFestivalContext } = require('../../utils/festivals');
const { fetchMyGifts } = require('../../utils/api');
const { ENABLE_WALL } = require('../../utils/config');
const { track } = require('../../utils/track');
const app = getApp();

const HERO_PALETTES = [
  ['#FFE8A3', '#FF9F1C', '#FF4D6D', '#FFF8DC'],
  ['#FF85B3', '#C084FC', '#FFE082', '#FFF0F6'],
  ['#38BDF8', '#FFD97D', '#5EEAD4', '#E0F2FE'],
  ['#FF4D6D', '#FFD166', '#38BDF8', '#C084FC'],
  ['#FDE68A', '#FB7185', '#F9A8D4', '#FFF1F2']
];
const HERO_SHELLS = ['brocade_crown', 'chrysanthemum', 'willow', 'crossette', 'heart_ring'];
const HERO_PADS = [
  { x: 0.18, y: 0.57 }, { x: 0.31, y: 0.56 }, { x: 0.45, y: 0.58 },
  { x: 0.62, y: 0.58 }, { x: 0.78, y: 0.56 }, { x: 0.89, y: 0.59 }
];
const HERO_BEACONS = [
  { x: 0.16, y: 0.53 }, { x: 0.30, y: 0.54 }, { x: 0.81, y: 0.54 }
];

function hexToRgb(hex) {
  const n = parseInt((hex || '#FFD97D').replace('#', ''), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbaStr(rgb, a) {
  return `rgba(${rgb.r},${rgb.g},${rgb.b},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
}

function sphereDirs(count) {
  const out = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / Math.max(1, count - 1)) * 2;
    const rad = Math.sqrt(Math.max(0, 1 - y * y));
    const th = golden * i;
    out.push({ x: Math.cos(th) * rad, y, z: Math.sin(th) * rad });
  }
  return out;
}

class HeroHanabiEngine {
  constructor(canvas, ctx, width, height) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.w = width;
    this.h = height;
    this.waterY = Math.round(height * 0.70);
    this.rockets = [];
    this.sparks = [];
    this.embers = [];
    this.flashes = [];
    this.glints = [];
    this.stars = [];
    this.running = false;
    this.rafId = null;
    this.frame = 0;
    this.nextAutoAt = 0;
    this.palIdx = 0;
    this.shellIdx = 0;

    for (let i = 0; i < 24; i++) {
      this.stars.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.44,
        r: 0.6 + Math.random() * 0.9,
        ph: Math.random() * 6.28,
        sp: 0.025 + Math.random() * 0.03
      });
    }
    for (let i = 0; i < 36; i++) {
      this.glints.push({
        x: Math.random() * width,
        depth: Math.random(),
        len: 8 + Math.random() * 20,
        ph: Math.random() * 6.28,
        sp: 0.03 + Math.random() * 0.03,
        warm: Math.random() < 0.7
      });
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    // 首帧零等待：立刻在夜空绽放两朵错落主礼花 + 升空一发新礼花
    if (this.sparks.length === 0 && this.rockets.length === 0) {
      this._explode({ x: this.w * 0.66, y: this.h * 0.25, shell: 'brocade_crown', palette: HERO_PALETTES[0], sc: 0.90 });
      this._explode({ x: this.w * 0.28, y: this.h * 0.30, shell: 'chrysanthemum', palette: HERO_PALETTES[1], sc: 0.74 });
      this.launchAt(this.w * 0.50, this.h * 0.22, 'willow', HERO_PALETTES[2]);
      this.nextAutoAt = this.frame + 44;
    }
    const tick = () => {
      if (!this.running) return;
      this.frame += 1;
      this.step(this.frame);
      if (this.canvas && typeof this.canvas.requestAnimationFrame === 'function') {
        this.rafId = this.canvas.requestAnimationFrame(tick);
      } else {
        this.rafId = setTimeout(tick, 16);
      }
    };
    tick();
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      if (this.canvas && typeof this.canvas.cancelAnimationFrame === 'function') {
        this.canvas.cancelAnimationFrame(this.rafId);
      } else {
        clearTimeout(this.rafId);
      }
      this.rafId = null;
    }
  }

  launchAt(targetX, targetY, shell, palette) {
    if (this.rockets.length >= 4) return;
    const tx = Math.max(this.w * 0.14, Math.min(this.w * 0.86, targetX));
    const ty = Math.max(this.h * 0.14, Math.min(this.h * 0.44, targetY));
    let best = HERO_PADS[0];
    let bestD = Infinity;
    for (const p of HERO_PADS) {
      const d = Math.abs(p.x * this.w - tx);
      if (d < bestD) { bestD = d; best = p; }
    }
    const sx = best.x * this.w + (Math.random() - 0.5) * 14;
    const sy = best.y * this.h;
    this.rockets.push({
      x: sx, y: sy, sx, sy, tx, ty,
      t: 0, dur: 32 + Math.floor(Math.random() * 14),
      shell: shell || HERO_SHELLS[(this.shellIdx++) % HERO_SHELLS.length],
      palette: palette || HERO_PALETTES[(this.palIdx++) % HERO_PALETTES.length],
      sc: 0.76 + Math.random() * 0.24,
      trail: []
    });
  }

  _explode(r) {
    const rgbs = (r.palette || HERO_PALETTES[0]).map(hexToRgb);
    const gold = hexToRgb('#FFE6A0');
    const silver = hexToRgb('#F8FAFC');
    const sc = (r.sc || 0.86) * Math.min(1.06, this.w / 335);

    this.flashes.push({ x: r.x, y: r.y, r: 12 * sc, maxR: 115 * sc, alpha: 0.68, rgb: rgbs[0] });
    if (this.sparks.length > 380) this.sparks.splice(0, this.sparks.length - 300);

    const type = r.shell || 'chrysanthemum';
    if (type === 'heart_ring') {
      for (let i = 0; i < 48; i++) {
        const a = (Math.PI * 2 * i) / 48;
        const hx = 16 * Math.pow(Math.sin(a), 3) / 17;
        const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17;
        const spd = 3.2 * sc;
        this.sparks.push({
          x: r.x, y: r.y, vx: hx * spd, vy: hy * spd,
          drag: 0.956, gravity: 0.015, life: 1.0, decay: 0.0082 + Math.random() * 0.002,
          size: 2.0, depth: 0.92, rgb: rgbs[0], rgb2: rgbs[1] || gold,
          trail: [], maxTrail: 8, shed: true, strobe: true
        });
      }
      return;
    }

    if (type === 'crossette') {
      sphereDirs(14).forEach((d, idx) => {
        const spd = (2.9 + Math.random() * 0.5) * sc;
        this.sparks.push({
          x: r.x, y: r.y, vx: d.x * spd, vy: d.y * spd,
          drag: 0.974, gravity: 0.022, life: 1.0, decay: 0.014,
          size: 2.4, depth: 0.88, rgb: idx % 2 === 0 ? gold : rgbs[0], rgb2: silver,
          trail: [], maxTrail: 10, shed: true, strobe: false,
          splitAt: 0.58, splitRgb: rgbs[(idx + 1) % rgbs.length], splitSc: sc
        });
      });
      return;
    }

    const count = type === 'brocade_crown' ? 76 : (type === 'willow' ? 68 : 64);
    sphereDirs(count).forEach((d, idx) => {
      const spd = (type === 'willow' ? (2.1 + Math.random() * 1.4) : (2.75 + Math.random() * 0.95)) * sc;
      const isBrocade = type === 'brocade_crown' || type === 'willow';
      this.sparks.push({
        x: r.x, y: r.y, vx: d.x * spd, vy: d.y * spd,
        drag: isBrocade ? 0.974 : 0.967,
        gravity: isBrocade ? 0.032 : 0.025,
        life: 1.0,
        decay: (isBrocade ? 0.0066 : 0.0080) + Math.random() * 0.0022,
        size: isBrocade ? 2.15 : 2.0,
        depth: 0.62 + (d.z + 1) * 0.38,
        rgb: isBrocade ? (idx % 3 === 0 ? silver : gold) : rgbs[idx % rgbs.length],
        rgb2: isBrocade ? (idx % 4 === 0 ? rgbs[0] : hexToRgb('#F59E0B')) : (rgbs[(idx + 1) % rgbs.length] || gold),
        trail: [], maxTrail: isBrocade ? 13 : 9, shed: isBrocade || idx % 2 === 0, strobe: true
      });
    });

    sphereDirs(22).forEach((d, idx) => {
      const spd = (1.35 + Math.random() * 0.35) * sc;
      this.sparks.push({
        x: r.x, y: r.y, vx: d.x * spd, vy: d.y * spd,
        drag: 0.964, gravity: 0.020, life: 1.0, decay: 0.010,
        size: 1.75, depth: 0.78, rgb: rgbs[(idx + 2) % rgbs.length], rgb2: silver,
        trail: [], maxTrail: 5, shed: false, strobe: true
      });
    });
  }

  step(frame) {
    const ctx = this.ctx;
    const W = this.w, H = this.h, wy = this.waterY;
    if (!ctx) return;

    if (frame >= this.nextAutoAt && this.rockets.length < 2) {
      this.launchAt(W * (0.18 + Math.random() * 0.64), H * (0.15 + Math.random() * 0.24));
      this.nextAutoAt = frame + 48 + Math.floor(Math.random() * 32);
    }

    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < this.stars.length; i++) {
      const st = this.stars[i];
      const a = 0.14 + 0.32 * Math.abs(Math.sin(frame * st.sp + st.ph));
      ctx.fillStyle = `rgba(235,244,255,${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < HERO_BEACONS.length; i++) {
      const b = HERO_BEACONS[i];
      const pulse = Math.pow(0.5 + 0.5 * Math.sin(frame * 0.055 + i * 1.6), 3);
      ctx.fillStyle = `rgba(255,58,68,${(0.20 + pulse * 0.68).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(b.x * W, b.y * H, 1.5 + pulse * 1.4, 0, Math.PI * 2); ctx.fill();
    }

    ctx.save();
    ctx.beginPath(); ctx.rect(0, wy, W, H - wy); ctx.clip();
    const waterH = Math.max(1, H - wy);
    for (let i = 0; i < this.glints.length; i++) {
      const g = this.glints[i];
      const gy = wy + 3 + g.depth * (waterH - 10);
      const sway = Math.sin(frame * g.sp + g.ph + gy * 0.08) * (3 + g.depth * 7);
      const sh = 0.07 + 0.13 * Math.abs(Math.sin(frame * g.sp * 1.3 + g.ph));
      ctx.fillStyle = g.warm ? `rgba(255,214,142,${sh.toFixed(3)})` : `rgba(142,208,255,${sh.toFixed(3)})`;
      ctx.fillRect(g.x + sway, gy, g.len * (0.55 + g.depth * 0.7), 1.3);
    }
    ctx.restore();

    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i];
      f.r += (f.maxR - f.r) * 0.14;
      f.alpha *= 0.88;
      if (f.alpha < 0.02) { this.flashes.splice(i, 1); continue; }
      const grad = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, f.r);
      grad.addColorStop(0, rgbaStr(f.rgb, f.alpha * 0.56));
      grad.addColorStop(0.45, rgbaStr(f.rgb, f.alpha * 0.20));
      grad.addColorStop(1, rgbaStr(f.rgb, 0));
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();

      const refY = wy + (wy - f.y) * 0.34;
      if (refY < H) {
        ctx.fillStyle = rgbaStr(f.rgb, f.alpha * 0.26);
        ctx.fillRect(f.x - f.r * 0.35, Math.max(wy, refY - 5), f.r * 0.70, 10);
      }
    }

    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.t += 1;
      const u = Math.min(1, r.t / r.dur);
      const ease = 1 - Math.pow(1 - u, 2.2);
      r.x = r.sx + (r.tx - r.sx) * ease + Math.sin(u * 10 + i) * 1.4;
      r.y = r.sy + (r.ty - r.sy) * ease;
      r.trail.push([r.x, r.y]);
      if (r.trail.length > 10) r.trail.shift();

      if (r.trail.length > 1) {
        ctx.lineCap = 'round';
        for (let j = 1; j < r.trail.length; j++) {
          const frac = j / r.trail.length;
          ctx.strokeStyle = `rgba(255,226,152,${(frac * 0.82).toFixed(3)})`;
          ctx.lineWidth = 0.8 + frac * 1.6;
          ctx.beginPath(); ctx.moveTo(r.trail[j - 1][0], r.trail[j - 1][1]); ctx.lineTo(r.trail[j][0], r.trail[j][1]); ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(255,253,242,0.96)';
      ctx.beginPath(); ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2); ctx.fill();

      if (u >= 1) { this._explode(r); this.rockets.splice(i, 1); }
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.trail.push([s.x, s.y]);
      if (s.trail.length > (s.maxTrail || 8)) s.trail.shift();
      s.vx *= s.drag; s.vy *= s.drag; s.vy += s.gravity;
      s.x += s.vx; s.y += s.vy; s.life -= s.decay;

      if (s.splitAt && !s.didSplit && s.life <= s.splitAt && this.sparks.length < 400) {
        s.didSplit = true;
        const baseA = Math.atan2(s.vy, s.vx) + Math.PI * 0.25;
        const subSpd = 1.8 * (s.splitSc || 0.85);
        for (let k = 0; k < 4; k++) {
          const ang = baseA + (Math.PI * 0.5) * k;
          this.sparks.push({
            x: s.x, y: s.y, vx: s.vx * 0.26 + Math.cos(ang) * subSpd, vy: s.vy * 0.26 + Math.sin(ang) * subSpd,
            drag: 0.964, gravity: 0.024, life: 0.84, decay: 0.011,
            size: 1.85, depth: 0.88, rgb: s.splitRgb || s.rgb, rgb2: hexToRgb('#FFE6A0'),
            trail: [], maxTrail: 8, shed: true, strobe: true
          });
        }
        this.sparks.splice(i, 1);
        continue;
      }

      if (s.life <= 0.02 || s.y > wy + 2) { this.sparks.splice(i, 1); continue; }
      if (s.shed && s.life > 0.24 && Math.random() < 0.08 && this.embers.length < 120) {
        this.embers.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 0.25, vy: 0.12, life: 0.65, decay: 0.045 });
      }

      const mix = s.life > 0.52 ? 0 : (0.52 - s.life) / 0.52;
      const cur = mix === 0 ? s.rgb : {
        r: Math.round(s.rgb.r + (s.rgb2.r - s.rgb.r) * mix),
        g: Math.round(s.rgb.g + (s.rgb2.g - s.rgb.g) * mix),
        b: Math.round(s.rgb.b + (s.rgb2.b - s.rgb.b) * mix)
      };
      const strobe = (s.strobe && s.life < 0.28) ? (((frame + i * 3) % 6) < 2 ? 1.25 : 0.18) : 1.0;
      const alpha = Math.min(1, s.life * s.depth * strobe);
      const rad = s.size * (0.55 + 0.45 * s.depth);

      const tLen = s.trail.length;
      if (tLen > 1) {
        ctx.lineCap = 'round';
        for (let j = 1; j < tLen; j++) {
          const frac = j / tLen;
          ctx.strokeStyle = rgbaStr(cur, alpha * frac * 0.65);
          ctx.lineWidth = Math.max(0.6, rad * frac * 0.85);
          ctx.beginPath(); ctx.moveTo(s.trail[j - 1][0], s.trail[j - 1][1]); ctx.lineTo(s.trail[j][0], s.trail[j][1]); ctx.stroke();
        }
      }

      ctx.fillStyle = rgbaStr(cur, alpha * 0.32);
      ctx.beginPath(); ctx.arc(s.x, s.y, rad * 2.15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(255,253,245,${(alpha * 0.94).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, rad * 0.74, 0, Math.PI * 2); ctx.fill();

      if (i % 3 === 0 && s.y < wy) {
        const refY = wy + (wy - s.y) * 0.38;
        if (refY < H - 6) {
          const wob = Math.sin(frame * 0.12 + refY * 0.15) * 4.2;
          ctx.fillStyle = rgbaStr(cur, alpha * 0.25);
          ctx.fillRect(s.x + wob - 4, refY, 8, 1.8);
        }
      }
    }

    for (let i = this.embers.length - 1; i >= 0; i--) {
      const e = this.embers[i];
      e.x += e.vx; e.y += e.vy; e.life -= e.decay;
      if (e.life <= 0.02) { this.embers.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(255,222,138,${(e.life * 0.78).toFixed(3)})`;
      ctx.fillRect(e.x, e.y, 1.4, 1.4);
    }
    ctx.restore();
  }
}

Page({
  data: {
    themeClass: 'theme-dark',
    fest: getFestivalContext(),
    recentGifts: [],
    enableWall: ENABLE_WALL
  },

  onLoad() {
    this.setData({ fest: getFestivalContext(), themeClass: app.getThemeClass() });
  },

  onReady() {
    this.initHeroHanabi();
  },

  initHeroHanabi() {
    if (this.heroHanabi) return;
    wx.createSelectorQuery()
      .select('#heroHanabi')
      .fields({ node: true, size: true, rect: true })
      .exec((res) => {
        if (!res || !res[0] || !res[0].node) return;
        const { node: canvas, width, height, left, top } = res[0];
        if (!width || !height) return;
        const dpr = Math.min((wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 2) || 2, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);
        this.heroRect = { left: left || 0, top: top || 0, width, height };
        this.heroHanabi = new HeroHanabiEngine(canvas, ctx, width, height);
        this.heroHanabi.start();
      });
  },

  onShow() {
    this.setData({ fest: getFestivalContext(), themeClass: app.getThemeClass() });
    app.applySystemBars(app.globalData.themeMode);
    if (this.heroHanabi) this.heroHanabi.start();
    fetchMyGifts('sent')
      .then((res) => {
        const list = (res && res.gifts) ? res.gifts.slice(0, 3) : [];
        this.setData({ recentGifts: list });
      })
      .catch(() => {});
  },

  onHide() {
    if (this.heroHanabi) this.heroHanabi.stop();
  },

  onUnload() {
    if (this.heroHanabi) {
      this.heroHanabi.stop();
      this.heroHanabi = null;
    }
  },

  onTapHeroSky(e) {
    if (!this.heroHanabi) return;
    const rect = this.heroRect || { left: 16, top: 64, width: 343, height: 380 };
    const detail = (e && e.detail) || {};
    const tx = typeof detail.x === 'number' ? (detail.x - rect.left) : rect.width * 0.5;
    const ty = typeof detail.y === 'number' ? (detail.y - rect.top) : rect.height * 0.28;
    if (ty > rect.height * 0.62) return;
    this.heroHanabi.launchAt(tx, ty);
    if (wx.vibrateShort) wx.vibrateShort({ type: 'light' });
  },

  onStartCompose() {
    track('gift_compose_start', { from: 'home_hero' });
    const preset = this.data.fest.upcoming.presetKey || 'cny_zero';
    wx.navigateTo({ url: `/packages/gift/compose/index?preset=${encodeURIComponent(preset)}` });
  },

  onWatchHanabi() {
    wx.navigateTo({ url: '/packages/gift/hanabi/index' });
  },

  onGoCover() {
    wx.switchTab({ url: '/pages/cover-entry/index' });
  },

  onGoRelay() {
    wx.navigateTo({ url: '/packages/together/relay/index' });
  },

  onGoParticles() {
    wx.navigateTo({ url: '/packages/studio/particles/index' });
  },

  onGoStudioHub() {
    wx.navigateTo({ url: '/packages/studio/hub/index' });
  },

  onGoWall() {
    wx.navigateTo({ url: '/packages/together/wall/index?mode=create' });
  },

  onOpenGift(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: `/packages/gift/open/index?id=${encodeURIComponent(id)}` });
  },

  onOpenDemo() {
    wx.navigateTo({ url: '/packages/gift/open/index?id=demo_cny' });
  },

  onOpenB2bDemo() {
    track('b2b_demo_click', { from: 'home' });
    wx.navigateTo({ url: '/packages/gift/open/index?id=demo_b2b' });
  },

  onGoMine() {
    wx.switchTab({ url: '/pages/mine/index' });
  },

  onShareAppMessage() {
    return {
      title: '给在乎的人放一场专属烟花，送一份带声音的心意',
      path: '/pages/index/index'
    };
  }
});
