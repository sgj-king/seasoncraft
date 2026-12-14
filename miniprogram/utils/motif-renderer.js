/**
 * 岁时集 · 16 种差异化 Canvas 2D 程序插画构图引擎
 * 用于全幅微信红包封面、宠物新年写真及艺术海报的离线/实时差异化艺术渲染，
 * 避免模板之间仅做背景换色，确保每种风格都具备独特中景插画构图。
 */

function drawCloudCluster(ctx, cx, cy, scale, color, alpha) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.arc(46, -10, 32, 0, Math.PI * 2);
  ctx.arc(-44, -6, 30, 0, Math.PI * 2);
  ctx.arc(82, 6, 22, 0, Math.PI * 2);
  ctx.arc(-78, 8, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLantern(ctx, x, y, r, accent, bodyColor) {
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x, y - r);
  ctx.stroke();

  const g = ctx.createRadialGradient(x, y, r * 0.15, x, y, r * 1.6);
  g.addColorStop(0, 'rgba(255, 226, 148, 0.55)');
  g.addColorStop(1, 'rgba(255, 226, 148, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = bodyColor || '#D13026';
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.15, r * 0.92, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.fillRect(x - r * 0.45, y - r * 1.02, r * 0.9, 14);
  ctx.fillRect(x - r * 0.4, y + r * 0.9, r * 0.8, 12);
  ctx.beginPath();
  ctx.moveTo(x, y + r + 10);
  ctx.lineTo(x, y + r + 62);
  ctx.stroke();
  ctx.restore();
}

function drawSingleKoi(ctx, cx, cy, angle, scale, accent) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // 鱼身流线
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.88;
  ctx.beginPath();
  ctx.moveTo(0, -110);
  ctx.bezierCurveTo(56, -70, 54, 40, 6, 118);
  ctx.bezierCurveTo(-18, 52, -46, -50, 0, -110);
  ctx.closePath();
  ctx.fill();

  // 朱砂背纹
  ctx.fillStyle = '#D93829';
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  ctx.ellipse(4, -36, 18, 36, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-2, 22, 12, 22, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // 飘逸轻纱双尾鳍
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.46;
  ctx.beginPath();
  ctx.moveTo(6, 114);
  ctx.quadraticCurveTo(64, 152, 48, 206);
  ctx.quadraticCurveTo(10, 170, 2, 132);
  ctx.quadraticCurveTo(-36, 178, -56, 198);
  ctx.quadraticCurveTo(-48, 144, 6, 114);
  ctx.fill();

  // 侧鳍
  ctx.beginPath();
  ctx.moveTo(32, -28);
  ctx.quadraticCurveTo(86, -4, 72, 34);
  ctx.quadraticCurveTo(40, 14, 28, -4);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-26, -32);
  ctx.quadraticCurveTo(-76, -12, -68, 24);
  ctx.quadraticCurveTo(-36, 8, -22, -8);
  ctx.fill();

  // 鱼眼与金须
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = '#1E0D0D';
  ctx.beginPath();
  ctx.arc(14, -76, 4.5, 0, Math.PI * 2);
  ctx.arc(-14, -76, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(14, -98);
  ctx.quadraticCurveTo(42, -124, 52, -108);
  ctx.moveTo(-14, -98);
  ctx.quadraticCurveTo(-42, -124, -52, -108);
  ctx.stroke();

  ctx.restore();
}

function motifKoi(ctx, W, H, st) {
  const cx = W / 2, cy = H * 0.42;
  // 同心水波金涟漪
  ctx.save();
  ctx.strokeStyle = st.accent;
  for (let i = 1; i <= 5; i++) {
    ctx.globalAlpha = 0.26 - i * 0.04;
    ctx.lineWidth = i === 1 ? 3 : 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 70 + i * 58, 0, Math.PI * 2);
    ctx.stroke();
  }
  // 中心戏珠金光
  const orb = ctx.createRadialGradient(cx, cy, 4, cx, cy, 48);
  orb.addColorStop(0, '#FFF6D6');
  orb.addColorStop(0.5, st.accent);
  orb.addColorStop(1, 'rgba(247,215,140,0)');
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(cx, cy, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 太极旋游双锦鲤
  drawSingleKoi(ctx, cx - 120, cy - 35, -0.45, 1.05, st.accent);
  drawSingleKoi(ctx, cx + 120, cy + 45, Math.PI - 0.45, 1.05, st.accent);
}

function motifPalace(ctx, W, H, st) {
  ctx.save();
  const cx = W / 2;
  // 满月金轮在屋脊之后
  const moon = ctx.createRadialGradient(cx, H * 0.34, 20, cx, H * 0.34, 210);
  moon.addColorStop(0, 'rgba(255, 240, 194, 0.72)');
  moon.addColorStop(0.65, 'rgba(243, 207, 122, 0.22)');
  moon.addColorStop(1, 'rgba(243, 207, 122, 0)');
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(cx, H * 0.34, 210, 0, Math.PI * 2);
  ctx.fill();

  // 重檐琉璃瓦飞檐（上檐 + 下檐）
  const drawEave = (y, halfW, lift) => {
    ctx.fillStyle = st.accent;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.moveTo(cx - halfW - 38, y - lift);
    ctx.quadraticCurveTo(cx - halfW * 0.45, y + 18, cx, y - 56);
    ctx.quadraticCurveTo(cx + halfW * 0.45, y + 18, cx + halfW + 38, y - lift);
    ctx.lineTo(cx + halfW - 12, y + 36);
    ctx.quadraticCurveTo(cx, y + 10, cx - halfW + 12, y + 36);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(42, 8, 12, 0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
  };

  drawEave(H * 0.37, 220, 26);
  drawEave(H * 0.48, 320, 32);

  // 朱红宫墙与金漆立柱
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = 'rgba(95, 16, 18, 0.85)';
  ctx.fillRect(cx - 250, H * 0.505, 500, 165);
  ctx.fillStyle = st.accent;
  [-210, -105, 0, 105, 210].forEach((dx) => {
    ctx.fillRect(cx + dx - 8, H * 0.505, 16, 165);
  });
  // 白玉台阶
  ctx.globalAlpha = 0.38;
  ctx.fillStyle = '#FFF6E6';
  ctx.fillRect(cx - 290, H * 0.635, 580, 16);
  ctx.fillRect(cx - 330, H * 0.653, 660, 18);

  // 漫天细雪
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 42; i++) {
    ctx.globalAlpha = 0.25 + (i % 4) * 0.16;
    const sx = ((i * 173 + 61) % (W - 120)) + 60;
    const sy = ((i * 227 + 90) % (H * 0.55)) + 120;
    ctx.beginPath();
    ctx.arc(sx, sy, (i % 3) * 2.2 + 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function motifLion(ctx, W, H, st) {
  ctx.save();
  const cx = W / 2, cy = H * 0.43;

  // 放射祥光
  ctx.strokeStyle = st.accent;
  ctx.globalAlpha = 0.2;
  ctx.lineWidth = 3;
  for (let i = 0; i < 18; i++) {
    const a = (Math.PI * 2 * i) / 18;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 145, cy + Math.sin(a) * 145);
    ctx.lineTo(cx + Math.cos(a) * 290, cy + Math.sin(a) * 290);
    ctx.stroke();
  }

  // 醒狮威武头廓与毛领
  ctx.globalAlpha = 0.94;
  ctx.fillStyle = '#C9271E';
  ctx.strokeStyle = st.accent;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 155, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 狮头白绒毛环
  ctx.fillStyle = '#FFF5E0';
  for (let i = 0; i < 14; i++) {
    const a = (Math.PI * 2 * i) / 14;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 158, cy + Math.sin(a) * 158, 28, 0, Math.PI * 2);
    ctx.fill();
  }

  // 额头独角与金镜
  ctx.fillStyle = st.accent;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 220);
  ctx.quadraticCurveTo(cx + 36, cy - 155, cx + 22, cy - 125);
  ctx.lineTo(cx - 22, cy - 125);
  ctx.quadraticCurveTo(cx - 36, cy - 155, cx, cy - 220);
  ctx.fill();
  ctx.fillStyle = '#FFF8E1';
  ctx.beginPath();
  ctx.arc(cx, cy - 102, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = st.accent;
  ctx.lineWidth = 5;
  ctx.stroke();

  // 飞扬剑眉 + 炯炯金睛
  ctx.strokeStyle = '#FFF8E1';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 105, cy - 52);
  ctx.quadraticCurveTo(cx - 56, cy - 92, cx - 22, cy - 48);
  ctx.moveTo(cx + 105, cy - 52);
  ctx.quadraticCurveTo(cx + 56, cy - 92, cx + 22, cy - 48);
  ctx.stroke();

  [-58, 58].forEach((dx) => {
    ctx.fillStyle = '#FFFDF5';
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy - 18, 32, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2A0B0B';
    ctx.beginPath();
    ctx.arc(cx + dx, cy - 18, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFD97D';
    ctx.beginPath();
    ctx.arc(cx + dx - 5, cy - 24, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // 如意金鼻与大笑狮口
  ctx.fillStyle = st.accent;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 32, 46, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5E0C0C';
  ctx.beginPath();
  ctx.arc(cx, cy + 72, 62, 0.12 * Math.PI, 0.88 * Math.PI);
  ctx.fill();
  ctx.strokeStyle = st.accent;
  ctx.lineWidth = 5;
  ctx.stroke();

  // 颈间金铃铛
  ctx.fillStyle = st.accent;
  ctx.beginPath();
  ctx.arc(cx, cy + 178, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function motifPlum(ctx, W, H, st) {
  ctx.save();
  // 淡墨圆月意境
  ctx.fillStyle = st.accent;
  ctx.globalAlpha = 0.12;
  ctx.beginPath();
  ctx.arc(W * 0.34, H * 0.36, 175, 0, Math.PI * 2);
  ctx.fill();

  // 苍劲古梅主干与分枝
  ctx.globalAlpha = 0.92;
  ctx.strokeStyle = '#33201B';
  ctx.lineCap = 'round';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(W + 10, H * 0.22);
  ctx.bezierCurveTo(W * 0.72, H * 0.30, W * 0.56, H * 0.42, W * 0.30, H * 0.52);
  ctx.stroke();

  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(W * 0.64, H * 0.35);
  ctx.quadraticCurveTo(W * 0.48, H * 0.28, W * 0.24, H * 0.32);
  ctx.moveTo(W * 0.48, H * 0.44);
  ctx.quadraticCurveTo(W * 0.58, H * 0.54, W * 0.74, H * 0.58);
  ctx.stroke();

  // 五瓣红梅盛放
  const flowers = [
    [W * 0.74, H * 0.27, 22], [W * 0.62, H * 0.34, 26], [W * 0.49, H * 0.41, 28],
    [W * 0.35, H * 0.49, 24], [W * 0.45, H * 0.29, 20], [W * 0.29, H * 0.32, 22],
    [W * 0.66, H * 0.55, 22], [W * 0.78, H * 0.44, 16], [W * 0.22, H * 0.44, 15]
  ];
  flowers.forEach(([fx, fy, r]) => {
    ctx.fillStyle = '#C9382B';
    for (let p = 0; p < 5; p++) {
      const a = (Math.PI * 2 * p) / 5;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * (r * 0.46), fy + Math.sin(a) * (r * 0.46), r * 0.44, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#F7D78C';
    ctx.beginPath();
    ctx.arc(fx, fy, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function motifAurora(ctx, W, H, st) {
  ctx.save();
  // 极光流光彩带
  const ribbons = [
    { y: H * 0.26, amp: 55, color: 'rgba(94, 234, 212, 0.28)' },
    { y: H * 0.34, amp: 70, color: 'rgba(167, 139, 250, 0.26)' },
    { y: H * 0.42, amp: 48, color: 'rgba(247, 215, 140, 0.24)' }
  ];
  ribbons.forEach((rb, idx) => {
    ctx.strokeStyle = rb.color;
    ctx.lineWidth = 44 - idx * 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-40, rb.y);
    ctx.bezierCurveTo(W * 0.3, rb.y - rb.amp, W * 0.7, rb.y + rb.amp, W + 40, rb.y - 20);
    ctx.stroke();
  });

  // 多重鎏金烟花绽放
  const bursts = [
    [W * 0.28, H * 0.35, 145],
    [W * 0.72, H * 0.31, 168],
    [W * 0.50, H * 0.50, 135]
  ];
  bursts.forEach(([bx, by, br]) => {
    for (let k = 0; k < 28; k++) {
      const a = (Math.PI * 2 * k) / 28;
      const len = k % 2 === 0 ? br : br * 0.68;
      ctx.strokeStyle = st.accent;
      ctx.globalAlpha = k % 2 === 0 ? 0.72 : 0.42;
      ctx.lineWidth = k % 2 === 0 ? 3.5 : 2;
      ctx.beginPath();
      ctx.moveTo(bx + Math.cos(a) * 14, by + Math.sin(a) * 14);
      ctx.lineTo(bx + Math.cos(a) * len, by + Math.sin(a) * len);
      ctx.stroke();
      ctx.fillStyle = '#FFF8E0';
      ctx.beginPath();
      ctx.arc(bx + Math.cos(a) * len, by + Math.sin(a) * len, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.restore();
}

function motifDunhuang(ctx, W, H, st) {
  ctx.save();
  const cx = W / 2, cy = H * 0.42;
  // 敦煌飞天飘带
  ctx.strokeStyle = st.accent;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(-20, cy + 160);
  ctx.bezierCurveTo(W * 0.25, cy - 180, W * 0.75, cy + 200, W + 20, cy - 150);
  ctx.stroke();

  // 藻井莲花曼陀罗
  ctx.translate(cx, cy);
  for (let layer = 3; layer >= 1; layer--) {
    const petals = layer * 8;
    const rad = layer * 78;
    ctx.strokeStyle = st.accent;
    ctx.fillStyle = st.accent;
    for (let i = 0; i < petals; i++) {
      const a = (Math.PI * 2 * i) / petals;
      ctx.save();
      ctx.rotate(a);
      ctx.globalAlpha = 0.14 + (4 - layer) * 0.1;
      ctx.beginPath();
      ctx.moveTo(0, -rad * 0.45);
      ctx.quadraticCurveTo(rad * 0.26, -rad * 0.85, 0, -rad);
      ctx.quadraticCurveTo(-rad * 0.26, -rad * 0.85, 0, -rad * 0.45);
      ctx.fill();
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.globalAlpha = 0.88;
  ctx.fillStyle = st.accent;
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function motifPorcelain(ctx, W, H, st) {
  ctx.save();
  const cx = W / 2, cy = H * 0.42;
  // 官窑开光花瓣窗
  ctx.strokeStyle = st.accent;
  ctx.lineWidth = 5;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const a1 = (Math.PI * 2 * i) / 12;
    const a2 = (Math.PI * 2 * (i + 1)) / 12;
    const am = (a1 + a2) / 2;
    const r = 215;
    if (i === 0) ctx.moveTo(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r);
    ctx.quadraticCurveTo(cx + Math.cos(am) * (r + 48), cy + Math.sin(am) * (r + 48), cx + Math.cos(a2) * r, cy + Math.sin(a2) * r);
  }
  ctx.closePath();
  ctx.stroke();

  // 内层缠枝莲对称卷草
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -110, 44, 0, Math.PI * 1.4);
    ctx.stroke();
    ctx.fillStyle = st.accent;
    ctx.beginPath();
    ctx.ellipse(0, -152, 14, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 底部海水江崖波涛纹
  ctx.globalAlpha = 0.34;
  ctx.lineWidth = 3;
  for (let row = 0; row < 3; row++) {
    const wy = H * 0.64 + row * 28;
    for (let x = 60; x < W - 40; x += 96) {
      ctx.beginPath();
      ctx.arc(x + (row % 2) * 48, wy, 48, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + (row % 2) * 48, wy, 30, Math.PI, 0);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function motifMountains(ctx, W, H, st) {
  ctx.save();
  // 旭日金轮
  ctx.fillStyle = st.accent;
  ctx.globalAlpha = 0.82;
  ctx.beginPath();
  ctx.arc(W * 0.68, H * 0.28, 76, 0, Math.PI * 2);
  ctx.fill();

  // 四重千里江山青绿叠嶂 + 金箔山脊
  const layers = [
    { y: H * 0.42, peaks: [0.15, 0.38, 0.62, 0.85], h: 150, alpha: 0.25 },
    { y: H * 0.50, peaks: [0.22, 0.50, 0.78], h: 175, alpha: 0.42 },
    { y: H * 0.58, peaks: [0.12, 0.42, 0.70, 0.92], h: 160, alpha: 0.65 },
    { y: H * 0.67, peaks: [0.30, 0.65], h: 120, alpha: 0.82 }
  ];
  layers.forEach((ly) => {
    ctx.beginPath();
    ctx.moveTo(0, H * 0.74);
    ctx.lineTo(0, ly.y);
    ly.peaks.forEach((px, idx) => {
      const nextX = idx < ly.peaks.length - 1 ? W * ((px + ly.peaks[idx + 1]) / 2) : W;
      ctx.quadraticCurveTo(W * px, ly.y - ly.h, nextX, ly.y + 18);
    });
    ctx.lineTo(W, H * 0.74);
    ctx.closePath();
    ctx.fillStyle = st.bot;
    ctx.globalAlpha = ly.alpha;
    ctx.fill();
    ctx.strokeStyle = st.accent;
    ctx.globalAlpha = ly.alpha * 0.9;
    ctx.lineWidth = 3.5;
    ctx.stroke();
  });

  // 山间流云
  drawCloudCluster(ctx, W * 0.30, H * 0.53, 1.3, st.accent, 0.22);
  drawCloudCluster(ctx, W * 0.72, H * 0.60, 1.1, st.accent, 0.2);
  ctx.restore();
}

function motifCrane(ctx, W, H, st) {
  ctx.save();
  const cx = W / 2, cy = H * 0.41;
  // 祥瑞金月光环
  ctx.strokeStyle = st.accent;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 200, 0, Math.PI * 2);
  ctx.stroke();

  // 展翅瑞鹤剪影
  const drawBird = (bx, by, sc, flip) => {
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(flip ? -sc : sc, sc);
    ctx.fillStyle = '#FFF9EC';
    ctx.globalAlpha = 0.92;
    // 左翼
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-55, -95, -165, -80, -210, -22);
    ctx.bezierCurveTo(-135, -18, -75, 10, -15, 22);
    ctx.closePath();
    ctx.fill();
    // 右翼
    ctx.beginPath();
    ctx.moveTo(10, -5);
    ctx.bezierCurveTo(65, -108, 168, -86, 205, -36);
    ctx.bezierCurveTo(132, -22, 74, 6, 20, 18);
    ctx.closePath();
    ctx.fill();
    // 修长鹤颈与丹顶
    ctx.strokeStyle = '#FFF9EC';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(4, 10);
    ctx.quadraticCurveTo(45, 28, 92, 12);
    ctx.stroke();
    ctx.fillStyle = '#D93829';
    ctx.beginPath();
    ctx.arc(96, 10, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawBird(cx - 20, cy - 10, 1.05, false);
  drawBird(cx + 150, cy - 140, 0.52, true);
  drawCloudCluster(ctx, cx - 180, cy + 160, 1.4, st.accent, 0.25);
  drawCloudCluster(ctx, cx + 170, cy + 120, 1.25, st.accent, 0.22);
  ctx.restore();
}

function motifPeony(ctx, W, H, st) {
  ctx.save();
  const cx = W / 2, cy = H * 0.43;
  // 苏绣牡丹层叠花瓣
  const rings = [
    { n: 12, r: 175, pr: 68, alpha: 0.28 },
    { n: 10, r: 122, pr: 56, alpha: 0.45 },
    { n: 8, r: 74, pr: 44, alpha: 0.68 },
    { n: 6, r: 36, pr: 30, alpha: 0.88 }
  ];
  rings.forEach((rg, idx) => {
    for (let i = 0; i < rg.n; i++) {
      const a = (Math.PI * 2 * i) / rg.n + idx * 0.3;
      const px = cx + Math.cos(a) * rg.r * 0.55;
      const py = cy + Math.sin(a) * rg.r * 0.55;
      ctx.fillStyle = st.accent;
      ctx.globalAlpha = rg.alpha;
      ctx.beginPath();
      ctx.arc(px, py, rg.pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = st.text;
      ctx.globalAlpha = rg.alpha * 0.7;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  });
  // 金丝花蕊
  ctx.fillStyle = '#FFF4C2';
  ctx.globalAlpha = 0.95;
  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function motifPapercut(ctx, W, H, st) {
  ctx.save();
  const cx = W / 2, cy = H * 0.43;
  // 传统菱格窗花背景
  ctx.strokeStyle = st.accent;
  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 2;
  for (let d = -H; d < W + H; d += 76) {
    ctx.beginPath();
    ctx.moveTo(d, 100);
    ctx.lineTo(d + H * 0.6, 100 + H * 0.6);
    ctx.moveTo(d, 100 + H * 0.6);
    ctx.lineTo(d + H * 0.6, 100);
    ctx.stroke();
  }

  // 居中非遗剪纸团花菱框
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI / 4);
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = 'rgba(180, 26, 22, 0.85)';
  ctx.fillRect(-165, -165, 330, 330);
  ctx.strokeStyle = st.accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(-165, -165, 330, 330);
  ctx.lineWidth = 3;
  ctx.strokeRect(-142, -142, 284, 284);

  // 四角剪纸花瓣切口
  ctx.fillStyle = st.accent;
  [[-120, -120], [120, -120], [120, 120], [-120, 120]].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function motifCyber(ctx, W, H, st) {
  ctx.save();
  const cx = W / 2, horizon = H * 0.56;
  // 分段赛博霓虹日轮
  const sunR = 175;
  const sunY = H * 0.37;
  const sg = ctx.createLinearGradient(cx, sunY - sunR, cx, sunY + sunR);
  sg.addColorStop(0, '#FFE47A');
  sg.addColorStop(0.55, st.accent);
  sg.addColorStop(1, '#FF2E93');
  ctx.fillStyle = sg;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.arc(cx, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();

  // 水平扫描切片
  ctx.fillStyle = st.mid;
  for (let s = 0; s < 6; s++) {
    ctx.fillRect(cx - sunR - 10, sunY + 24 + s * 26, sunR * 2 + 20, 6 + s * 1.5);
  }

  // 透视霓虹网格
  ctx.strokeStyle = st.accent;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2.5;
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 32, horizon);
    ctx.lineTo(cx + i * 190, H * 0.78);
    ctx.stroke();
  }
  for (let j = 0; j < 7; j++) {
    const gy = horizon + Math.pow(j / 6, 1.5) * (H * 0.22);
    ctx.beginPath();
    ctx.moveTo(40, gy);
    ctx.lineTo(W - 40, gy);
    ctx.stroke();
  }

  // 全息 HUD 四角括弧
  ctx.globalAlpha = 0.75;
  ctx.lineWidth = 5;
  const pad = 110;
  [[pad, 240, 1, 1], [W - pad, 240, -1, 1], [pad, H * 0.68, 1, -1], [W - pad, H * 0.68, -1, -1]].forEach(([x, y, sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(x, y + sy * 48);
    ctx.lineTo(x, y);
    ctx.lineTo(x + sx * 48, y);
    ctx.stroke();
  });
  ctx.restore();
}

function motifBauhaus(ctx, W, H, st) {
  ctx.save();
  // 包豪斯几何色块与瑞士网格
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = st.accent;
  ctx.beginPath();
  ctx.arc(W * 0.34, H * 0.37, 160, Math.PI * 0.5, Math.PI * 1.5);
  ctx.fill();

  ctx.fillStyle = st.text;
  ctx.globalAlpha = 0.22;
  ctx.fillRect(W * 0.34, H * 0.25, 290, 290);

  ctx.fillStyle = '#D93829';
  ctx.globalAlpha = 0.78;
  ctx.beginPath();
  ctx.arc(W * 0.66, H * 0.49, 125, 0, Math.PI * 2);
  ctx.fill();

  // 现代主义斜线与网格标尺
  ctx.strokeStyle = st.accent;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(140 + i * 26, H * 0.54);
    ctx.lineTo(240 + i * 26, H * 0.66);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(80, H * 0.43);
  ctx.lineTo(W - 80, H * 0.43);
  ctx.stroke();
  ctx.restore();
}

function motifZodiac(ctx, W, H, st) {
  ctx.save();
  const cx = W / 2, cy = H * 0.42;
  ctx.strokeStyle = st.accent;
  // 天体仪多层刻度环
  [120, 190, 250, 275].forEach((r, idx) => {
    ctx.globalAlpha = idx === 2 ? 0.85 : 0.4;
    ctx.lineWidth = idx === 2 ? 4 : 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 12 宫刻度辐射线
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 190, cy + Math.sin(a) * 190);
    ctx.lineTo(cx + Math.cos(a) * 275, cy + Math.sin(a) * 275);
    ctx.stroke();
  }

  // 居中弯月与星芒
  ctx.fillStyle = st.accent;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.arc(cx, cy, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = st.mid;
  ctx.beginPath();
  ctx.arc(cx + 28, cy - 16, 62, 0, Math.PI * 2);
  ctx.fill();

  // 四芒星
  const star = (sx, sy, sr) => {
    ctx.fillStyle = '#FFF9E2';
    ctx.beginPath();
    ctx.moveTo(sx, sy - sr);
    ctx.quadraticCurveTo(sx, sy, sx + sr, sy);
    ctx.quadraticCurveTo(sx, sy, sx, sy + sr);
    ctx.quadraticCurveTo(sx, sy, sx - sr, sy);
    ctx.quadraticCurveTo(sx, sy, sx, sy - sr);
    ctx.fill();
  };
  star(cx + 38, cy - 22, 26);
  star(cx - 140, cy - 110, 18);
  star(cx + 150, cy + 95, 20);
  ctx.restore();
}

function motifStamp(ctx, W, H, st) {
  ctx.save();
  const bx = 128, by = 235, bw = W - 256, bh = 550;
  // 复古锯齿邮票卡纸
  ctx.fillStyle = 'rgba(255, 248, 234, 0.14)';
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = st.accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(bx + 22, by + 22, bw - 44, bh - 44);

  // 邮票边缘锯齿孔
  ctx.fillStyle = st.mid;
  for (let x = bx; x <= bx + bw; x += 34) {
    ctx.beginPath(); ctx.arc(x, by, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, by + bh, 10, 0, Math.PI * 2); ctx.fill();
  }
  for (let y = by; y <= by + bh; y += 34) {
    ctx.beginPath(); ctx.arc(bx, y, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(bx + bw, y, 10, 0, Math.PI * 2); ctx.fill();
  }

  // 右上角波浪邮戳
  ctx.strokeStyle = st.accent;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(bx + bw - 95, by + 115, 58, 0, Math.PI * 2);
  ctx.stroke();
  for (let w = 0; w < 3; w++) {
    ctx.beginPath();
    ctx.moveTo(bx + bw - 260, by + 95 + w * 20);
    ctx.quadraticCurveTo(bx + bw - 210, by + 80 + w * 20, bx + bw - 160, by + 95 + w * 20);
    ctx.stroke();
  }

  // 中央经典拱门画窗
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  ctx.arc(W / 2, by + 245, 130, Math.PI, 0);
  ctx.lineTo(W / 2 + 130, by + 440);
  ctx.lineTo(W / 2 - 130, by + 440);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function motifPetStudio(ctx, W, H, st) {
  ctx.save();
  const cx = W / 2;
  // 影棚聚光灯锥
  const beam = ctx.createRadialGradient(cx, H * 0.16, 20, cx, H * 0.44, 420);
  beam.addColorStop(0, 'rgba(255, 240, 195, 0.42)');
  beam.addColorStop(0.6, 'rgba(255, 215, 130, 0.12)');
  beam.addColorStop(1, 'rgba(255, 215, 130, 0)');
  ctx.fillStyle = beam;
  ctx.fillRect(0, 0, W, H * 0.78);

  // 左右对称红丝绒舞台帷幕
  ctx.fillStyle = 'rgba(72, 10, 14, 0.55)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(W * 0.28, 0);
  ctx.quadraticCurveTo(W * 0.16, H * 0.34, 0, H * 0.58);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(W, 0);
  ctx.lineTo(W * 0.72, 0);
  ctx.quadraticCurveTo(W * 0.84, H * 0.34, W, H * 0.58);
  ctx.closePath();
  ctx.fill();

  // 萌宠星光光环底座 + 金元宝点缀
  ctx.strokeStyle = st.accent;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(cx, H * 0.60, 260, 54, 0, 0, Math.PI * 2);
  ctx.stroke();

  const drawIngot = (ix, iy, sc) => {
    ctx.save();
    ctx.translate(ix, iy);
    ctx.scale(sc, sc);
    ctx.fillStyle = st.accent;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.moveTo(-48, 0);
    ctx.quadraticCurveTo(0, 38, 48, 0);
    ctx.lineTo(36, -16);
    ctx.quadraticCurveTo(0, 4, -36, -16);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -14, 22, 14, 0, Math.PI, 0);
    ctx.fill();
    ctx.restore();
  };
  drawIngot(cx - 210, H * 0.58, 1.0);
  drawIngot(cx + 210, H * 0.58, 1.0);
  drawIngot(cx - 135, H * 0.62, 0.78);
  drawIngot(cx + 135, H * 0.62, 0.78);

  // 居中可爱立体猫爪徽章
  ctx.fillStyle = st.accent;
  ctx.globalAlpha = 0.92;
  const py = H * 0.42;
  ctx.beginPath();
  ctx.ellipse(cx, py + 24, 58, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  [[-62, -26], [-22, -52], [22, -52], [62, -26]].forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.ellipse(cx + dx, py + dy, 22, 28, dx * 0.004, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

const MOTIF_HANDLERS = {
  koi: motifKoi,
  palace: motifPalace,
  lion: motifLion,
  plum: motifPlum,
  aurora: motifAurora,
  dunhuang: motifDunhuang,
  porcelain: motifPorcelain,
  mountains: motifMountains,
  crane: motifCrane,
  peony: motifPeony,
  papercut: motifPapercut,
  cyber: motifCyber,
  bauhaus: motifBauhaus,
  zodiac: motifZodiac,
  stamp: motifStamp,
  pet_studio: motifPetStudio
};

/**
 * 渲染完整差异化程序插画背景 + 中景艺术主体
 */
function renderMotifScene(ctx, W, H, st, options = {}) {
  const { isPet = false, badgeText = '鸿运', showHint = true } = options;
  // 1. 渐变基底
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, st.top || '#8E1E18');
  grad.addColorStop(0.55, st.mid || '#5C1117');
  grad.addColorStop(1, st.bot || '#29070B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // 2. 暖金/主题柔光晕
  const halo = ctx.createRadialGradient(W / 2, H * 0.39, 40, W / 2, H * 0.39, W * 0.52);
  halo.addColorStop(0, 'rgba(255, 224, 152, 0.24)');
  halo.addColorStop(1, 'rgba(255, 224, 152, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  // 3. 差异化 16 选 1 艺术中景构图
  const motifKey = st.motif || (isPet ? 'pet_studio' : 'koi');
  const handler = MOTIF_HANDLERS[motifKey] || motifKoi;
  handler(ctx, W, H, st);

  // 4. 柔和底部提示与安全区徽章（仅当未加载真图/未上传照片时显示）
  if (showHint) {
    ctx.save();
    ctx.fillStyle = st.accent || '#F7D78C';
    ctx.globalAlpha = 0.72;
    ctx.font = '28px sans-serif';
    ctx.textAlign = 'center';
    const hint = isPet
      ? '上传爱宠照片自动铺满整幅 · 或启用云端 AI 真图'
      : `「${st.name || badgeText}」差异化艺术构图 · 可上传整图替换`;
    ctx.fillText(hint, W / 2, H * 0.74);
    ctx.restore();
  }
}

module.exports = {
  MOTIF_KEYS: Object.keys(MOTIF_HANDLERS),
  drawCloudCluster,
  drawLantern,
  renderMotifScene
};
