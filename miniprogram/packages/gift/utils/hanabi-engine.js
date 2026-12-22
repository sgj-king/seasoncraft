/**
 * 岁时集 · 远景动态江畔城市花火大会物理渲染引擎（Canvas 2D）
 * 真实感全面升级：
 * 1. 动态江河与活态城市夜景：实时波动的江面涟漪与光柱倒影、缓行江面游船、楼顶闪烁航空警示灯、呼吸变幻的楼宇窗灯、跨江大桥流动车流
 * 2. 城市楼宇远景升空：烟花随机/就近从远处城市高楼楼顶升起，以真实远景透视比例与舒缓节奏升空（~1.1s）并优雅绽放（3.5~5s）
 * 3. 真实多彩火药光学：每发烟花均融合多色花瓣 + 异色内芯 + 变色星（変色星） + 锦冠流金余烬 + 末尾银白频闪（点滅），绝不单调单色
 * 4. 完整支持 140 款审核合规固定模板（80文字 + 60图案）与自定义编排烟花秀回放
 */

const { COLOR_PALETTES, BACKDROPS } = require('./hanabi-templates');

function getPaletteColors(key) {
  const found = COLOR_PALETTES.find((p) => p.key === key);
  return found ? found.colors : COLOR_PALETTES[0].colors;
}

function hexToRgb(hex) {
  const h = (hex || '#FFD97D').replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbaStr(rgb, a) {
  return `rgba(${rgb.r},${rgb.g},${rgb.b},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
}

function addLinePoints(pts, x1, y1, x2, y2, steps) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t });
  }
}

function addCirclePoints(pts, cx, cy, r, count, startA = 0, endA = Math.PI * 2, ryScale = 1) {
  for (let i = 0; i < count; i++) {
    const a = startA + ((endA - startA) * i) / count;
    pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * ryScale });
  }
}

function addStarPoints(pts, cx, cy, outerR, innerR, spikes, perEdge = 7) {
  const verts = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (Math.PI * i) / spikes - Math.PI / 2;
    verts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  for (let i = 0; i < verts.length; i++) {
    const [x1, y1] = verts[i];
    const [x2, y2] = verts[(i + 1) % verts.length];
    addLinePoints(pts, x1, y1, x2, y2, perEdge);
  }
}

function addHeartPoints(pts, cx, cy, scale, count) {
  for (let i = 0; i < count; i++) {
    const t = (Math.PI * 2 * i) / count;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    pts.push({ x: cx + (hx / 17) * scale, y: cy + (hy / 17) * scale });
  }
}

function samplePatternPoints(patternKey) {
  const pts = [];
  switch (patternKey) {
    case 'heart':
      addHeartPoints(pts, 0, 0, 1.0, 96);
      addHeartPoints(pts, 0, 0, 0.55, 42);
      break;
    case 'double_heart':
      addHeartPoints(pts, -0.34, -0.05, 0.68, 68);
      addHeartPoints(pts, 0.34, 0.08, 0.68, 68);
      break;
    case 'star5':
      addStarPoints(pts, 0, 0, 1.0, 0.42, 5, 11);
      break;
    case 'star4':
      addStarPoints(pts, 0, 0, 1.05, 0.22, 4, 14);
      addCirclePoints(pts, 0, 0, 0.25, 20);
      break;
    case 'crescent':
      addCirclePoints(pts, -0.05, 0, 0.85, 58, 0.35 * Math.PI, 1.65 * Math.PI);
      addCirclePoints(pts, 0.32, -0.06, 0.66, 44, 0.55 * Math.PI, 1.45 * Math.PI);
      addStarPoints(pts, 0.48, -0.34, 0.22, 0.09, 5, 4);
      break;
    case 'sakura':
    case 'peach_blossom':
      for (let p = 0; p < 5; p++) {
        const baseA = (Math.PI * 2 * p) / 5 - Math.PI / 2;
        for (let i = 0; i < 24; i++) {
          const t = (Math.PI * 2 * i) / 24;
          const px = Math.cos(t) * 0.32;
          const py = Math.sin(t) * 0.48 - 0.52;
          pts.push({ x: px * Math.cos(baseA) - py * Math.sin(baseA), y: px * Math.sin(baseA) + py * Math.cos(baseA) });
        }
      }
      addCirclePoints(pts, 0, 0, 0.14, 16);
      break;
    case 'clover':
      for (let p = 0; p < 4; p++) {
        const a = (Math.PI * 2 * p) / 4 + Math.PI / 4;
        addCirclePoints(pts, Math.cos(a) * 0.44, Math.sin(a) * 0.44 - 0.08, 0.36, 26);
      }
      addLinePoints(pts, 0, 0.12, 0.14, 0.95, 18);
      break;
    case 'butterfly':
      for (let i = 0; i < 120; i++) {
        const t = (Math.PI * 2 * i) / 120;
        const r = (Math.exp(Math.cos(t)) - 2 * Math.cos(4 * t) - Math.pow(Math.sin(t / 12), 5)) * 0.25;
        pts.push({ x: Math.sin(t) * r, y: -Math.cos(t) * r });
      }
      break;
    case 'crown':
      addLinePoints(pts, -0.82, 0.42, 0.82, 0.42, 24);
      addLinePoints(pts, -0.82, 0.42, -0.92, -0.38, 16);
      addLinePoints(pts, -0.92, -0.38, -0.40, 0.05, 14);
      addLinePoints(pts, -0.40, 0.05, 0, -0.62, 16);
      addLinePoints(pts, 0, -0.62, 0.40, 0.05, 16);
      addLinePoints(pts, 0.40, 0.05, 0.92, -0.38, 14);
      addLinePoints(pts, 0.92, -0.38, 0.82, 0.42, 16);
      break;
    case 'diamond':
      addLinePoints(pts, -0.52, -0.52, 0.52, -0.52, 18);
      addLinePoints(pts, -0.52, -0.52, -0.92, -0.10, 14);
      addLinePoints(pts, 0.52, -0.52, 0.92, -0.10, 14);
      addLinePoints(pts, -0.92, -0.10, 0.92, -0.10, 26);
      addLinePoints(pts, -0.92, -0.10, 0, 0.88, 22);
      addLinePoints(pts, 0.92, -0.10, 0, 0.88, 22);
      addLinePoints(pts, -0.34, -0.10, 0, 0.88, 14);
      addLinePoints(pts, 0.34, -0.10, 0, 0.88, 14);
      break;
    case 'rose':
    case 'lotus':
      for (let i = 0; i < 130; i++) {
        const t = (Math.PI * 2 * i) / 130;
        const k = patternKey === 'rose' ? 5 : 6;
        const r = Math.cos(k * t) * 0.92;
        pts.push({ x: r * Math.cos(t), y: r * Math.sin(t) });
      }
      addCirclePoints(pts, 0, 0, 0.24, 22);
      break;
    case 'tulip':
      addCirclePoints(pts, 0, -0.18, 0.52, 34, 0, Math.PI);
      addLinePoints(pts, -0.52, -0.18, -0.44, -0.78, 14);
      addLinePoints(pts, -0.44, -0.78, -0.16, -0.44, 10);
      addLinePoints(pts, -0.16, -0.44, 0, -0.84, 12);
      addLinePoints(pts, 0, -0.84, 0.16, -0.44, 12);
      addLinePoints(pts, 0.16, -0.44, 0.44, -0.78, 10);
      addLinePoints(pts, 0.44, -0.78, 0.52, -0.18, 14);
      addLinePoints(pts, 0, 0.34, 0, 0.94, 16);
      break;
    case 'sun':
      addCirclePoints(pts, 0, 0, 0.48, 42);
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12;
        addLinePoints(pts, Math.cos(a) * 0.62, Math.sin(a) * 0.62, Math.cos(a) * 0.98, Math.sin(a) * 0.98, 7);
      }
      break;
    case 'rainbow':
      [0.95, 0.78, 0.61, 0.44].forEach((r) => addCirclePoints(pts, 0, 0.38, r, 30, Math.PI, Math.PI * 2));
      break;
    case 'music_note':
      addCirclePoints(pts, -0.34, 0.52, 0.24, 24, 0, Math.PI * 2, 0.78);
      addCirclePoints(pts, 0.34, 0.36, 0.24, 24, 0, Math.PI * 2, 0.78);
      addLinePoints(pts, -0.12, 0.46, -0.12, -0.58, 22);
      addLinePoints(pts, 0.56, 0.30, 0.56, -0.74, 22);
      addLinePoints(pts, -0.12, -0.58, 0.56, -0.74, 18);
      addLinePoints(pts, -0.12, -0.38, 0.56, -0.54, 18);
      break;
    case 'balloon':
      addCirclePoints(pts, 0, -0.22, 0.58, 64, 0, Math.PI * 2, 1.15);
      addLinePoints(pts, 0, 0.46, -0.08, 0.68, 8);
      addLinePoints(pts, -0.08, 0.68, 0.08, 0.88, 8);
      addLinePoints(pts, 0.08, 0.88, -0.04, 1.0, 6);
      break;
    case 'bowtie':
    case 'infinity':
      for (let i = 0; i < 110; i++) {
        const t = (Math.PI * 2 * i) / 110;
        const denom = 1 + Math.sin(t) * Math.sin(t);
        pts.push({ x: (0.98 * Math.cos(t)) / denom, y: (0.92 * Math.sin(t) * Math.cos(t)) / denom });
      }
      if (patternKey === 'bowtie') addCirclePoints(pts, 0, 0, 0.16, 18);
      break;
    case 'wings':
      [-1, 1].forEach((dir) => {
        for (let f = 0; f < 4; f++) {
          const spread = 0.22 + f * 0.18;
          addLinePoints(pts, dir * 0.08, 0.12 + f * 0.08, dir * (0.95 - f * 0.14), -0.55 + spread * 1.4, 16);
        }
        addCirclePoints(pts, dir * 0.48, -0.12, 0.46, 22, dir > 0 ? -1.4 : Math.PI - 0.6, dir > 0 ? 0.6 : Math.PI + 1.4);
      });
      break;
    case 'smile':
      addCirclePoints(pts, 0, 0, 0.86, 68);
      addCirclePoints(pts, -0.32, -0.22, 0.11, 14);
      addCirclePoints(pts, 0.32, -0.22, 0.11, 14);
      addCirclePoints(pts, 0, 0.04, 0.48, 32, 0.18 * Math.PI, 0.82 * Math.PI);
      break;
    case 'lantern':
      addCirclePoints(pts, 0, 0, 0.68, 60, 0, Math.PI * 2, 0.82);
      addCirclePoints(pts, 0, 0, 0.34, 34, 0, Math.PI * 2, 0.82);
      addLinePoints(pts, -0.32, -0.60, 0.32, -0.60, 12);
      addLinePoints(pts, -0.28, 0.60, 0.28, 0.60, 12);
      addLinePoints(pts, 0, -0.92, 0, -0.60, 8);
      addLinePoints(pts, 0, 0.60, 0, 0.96, 12);
      break;
    case 'knot':
      addLinePoints(pts, 0, -0.78, 0.72, 0, 20);
      addLinePoints(pts, 0.72, 0, 0, 0.78, 20);
      addLinePoints(pts, 0, 0.78, -0.72, 0, 20);
      addLinePoints(pts, -0.72, 0, 0, -0.78, 20);
      addLinePoints(pts, -0.36, -0.36, 0.36, 0.36, 16);
      addLinePoints(pts, 0.36, -0.36, -0.36, 0.36, 16);
      addLinePoints(pts, 0, 0.78, 0, 1.0, 8);
      break;
    case 'koi':
    case 'dolphin':
    case 'whale':
      for (let i = 0; i < 64; i++) {
        const t = (Math.PI * 2 * i) / 64;
        const x = Math.cos(t) * 0.76 - 0.12;
        const y = Math.sin(t) * 0.34 * (1 - 0.35 * Math.cos(t)) - Math.sin(x * 1.6) * 0.12;
        pts.push({ x, y });
      }
      addLinePoints(pts, 0.56, 0, 0.95, -0.38, 12);
      addLinePoints(pts, 0.56, 0, 0.95, 0.38, 12);
      addLinePoints(pts, 0.95, -0.38, 0.80, 0, 10);
      addLinePoints(pts, 0.95, 0.38, 0.80, 0, 10);
      addCirclePoints(pts, -0.52, -0.06, 0.06, 8);
      break;
    case 'crane':
    case 'paper_plane':
      addLinePoints(pts, -0.92, 0.12, 0.88, -0.45, 22);
      addLinePoints(pts, 0.88, -0.45, 0.24, 0.62, 20);
      addLinePoints(pts, 0.24, 0.62, -0.14, 0.22, 14);
      addLinePoints(pts, -0.14, 0.22, -0.92, 0.12, 16);
      addLinePoints(pts, -0.14, 0.22, 0.88, -0.45, 20);
      break;
    case 'fan':
      addCirclePoints(pts, 0, 0.55, 0.96, 48, Math.PI * 1.15, Math.PI * 1.85);
      addCirclePoints(pts, 0, 0.55, 0.34, 20, Math.PI * 1.15, Math.PI * 1.85);
      for (let i = 0; i <= 6; i++) {
        const a = Math.PI * (1.15 + (0.7 * i) / 6);
        addLinePoints(pts, Math.cos(a) * 0.34, 0.55 + Math.sin(a) * 0.34, Math.cos(a) * 0.96, 0.55 + Math.sin(a) * 0.96, 10);
      }
      break;
    case 'cloud':
      addCirclePoints(pts, -0.46, 0.10, 0.32, 24, Math.PI * 0.5, Math.PI * 1.8);
      addCirclePoints(pts, 0, -0.14, 0.42, 32, Math.PI * 0.9, Math.PI * 2.1);
      addCirclePoints(pts, 0.48, 0.10, 0.30, 24, -Math.PI * 0.6, Math.PI * 0.5);
      addLinePoints(pts, -0.48, 0.42, 0.48, 0.42, 22);
      break;
    case 'firecracker':
      addLinePoints(pts, 0, -0.88, 0, 0.88, 24);
      for (let i = -3; i <= 3; i++) {
        const y = i * 0.22;
        const dir = i % 2 === 0 ? 1 : -1;
        addLinePoints(pts, 0, y, dir * 0.42, y - 0.12, 10);
        addLinePoints(pts, 0, y + 0.08, dir * 0.42, y - 0.04, 10);
      }
      break;
    case 'ingot':
      addCirclePoints(pts, 0, -0.12, 0.36, 28, Math.PI, Math.PI * 2);
      addLinePoints(pts, -0.88, -0.14, -0.58, 0.48, 16);
      addLinePoints(pts, -0.58, 0.48, 0.58, 0.48, 22);
      addLinePoints(pts, 0.58, 0.48, 0.88, -0.14, 16);
      addCirclePoints(pts, 0, -0.48, 0.94, 34, 0.28 * Math.PI, 0.72 * Math.PI);
      break;
    case 'fudai':
      addCirclePoints(pts, 0, 0.20, 0.64, 58, 0, Math.PI * 2, 0.92);
      addLinePoints(pts, -0.26, -0.42, 0.26, -0.42, 12);
      addLinePoints(pts, -0.22, -0.42, -0.42, -0.76, 12);
      addLinePoints(pts, 0.22, -0.42, 0.42, -0.76, 12);
      addLinePoints(pts, -0.42, -0.76, 0.42, -0.76, 16);
      break;
    case 'xmas_tree':
      addStarPoints(pts, 0, -0.84, 0.18, 0.08, 5, 4);
      addLinePoints(pts, 0, -0.66, -0.42, -0.16, 14);
      addLinePoints(pts, 0, -0.66, 0.42, -0.16, 14);
      addLinePoints(pts, -0.42, -0.16, 0.42, -0.16, 16);
      addLinePoints(pts, 0, -0.28, -0.64, 0.32, 16);
      addLinePoints(pts, 0, -0.28, 0.64, 0.32, 16);
      addLinePoints(pts, -0.64, 0.32, 0.64, 0.32, 22);
      addLinePoints(pts, 0, 0.16, -0.82, 0.72, 18);
      addLinePoints(pts, 0, 0.16, 0.82, 0.72, 18);
      addLinePoints(pts, -0.82, 0.72, 0.82, 0.72, 24);
      break;
    case 'snowflake':
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 * i) / 6;
        addLinePoints(pts, 0, 0, Math.cos(a) * 0.95, Math.sin(a) * 0.95, 16);
        const mx = Math.cos(a) * 0.56, my = Math.sin(a) * 0.56;
        addLinePoints(pts, mx, my, mx + Math.cos(a + 0.65) * 0.28, my + Math.sin(a + 0.65) * 0.28, 7);
        addLinePoints(pts, mx, my, mx + Math.cos(a - 0.65) * 0.28, my + Math.sin(a - 0.65) * 0.28, 7);
      }
      break;
    case 'gift':
      addLinePoints(pts, -0.66, -0.32, 0.66, -0.32, 20);
      addLinePoints(pts, 0.66, -0.32, 0.66, 0.72, 20);
      addLinePoints(pts, 0.66, 0.72, -0.66, 0.72, 20);
      addLinePoints(pts, -0.66, 0.72, -0.66, -0.32, 20);
      addLinePoints(pts, 0, -0.32, 0, 0.72, 18);
      addLinePoints(pts, -0.66, 0.18, 0.66, 0.18, 18);
      addCirclePoints(pts, -0.24, -0.54, 0.22, 18);
      addCirclePoints(pts, 0.24, -0.54, 0.22, 18);
      break;
    case 'cake':
      addLinePoints(pts, -0.72, 0.68, 0.72, 0.68, 22);
      addLinePoints(pts, -0.72, 0.68, -0.72, 0.14, 14);
      addLinePoints(pts, 0.72, 0.68, 0.72, 0.14, 14);
      addLinePoints(pts, -0.72, 0.14, 0.72, 0.14, 22);
      addLinePoints(pts, -0.46, 0.14, -0.46, -0.28, 12);
      addLinePoints(pts, 0.46, 0.14, 0.46, -0.28, 12);
      addLinePoints(pts, -0.46, -0.28, 0.46, -0.28, 16);
      [-0.22, 0, 0.22].forEach((cx) => {
        addLinePoints(pts, cx, -0.28, cx, -0.62, 8);
        addCirclePoints(pts, cx, -0.74, 0.08, 8);
      });
      break;
    case 'champagne':
      addLinePoints(pts, -0.32, -0.78, 0.32, -0.78, 14);
      addLinePoints(pts, -0.32, -0.78, -0.18, 0.04, 18);
      addLinePoints(pts, 0.32, -0.78, 0.18, 0.04, 18);
      addCirclePoints(pts, 0, 0.04, 0.18, 14, 0, Math.PI);
      addLinePoints(pts, 0, 0.22, 0, 0.78, 16);
      addLinePoints(pts, -0.34, 0.78, 0.34, 0.78, 14);
      break;
    case 'bell':
      addCirclePoints(pts, 0, -0.22, 0.46, 32, Math.PI, Math.PI * 2);
      addLinePoints(pts, -0.46, -0.22, -0.66, 0.46, 18);
      addLinePoints(pts, 0.46, -0.22, 0.66, 0.46, 18);
      addLinePoints(pts, -0.66, 0.46, 0.66, 0.46, 24);
      addCirclePoints(pts, 0, 0.62, 0.16, 16);
      break;
    case 'spiral':
      for (let i = 0; i < 120; i++) {
        const t = i * 0.22;
        const r = (i / 120) * 0.96;
        pts.push({ x: Math.cos(t) * r, y: Math.sin(t) * r });
      }
      break;
    case 'cat':
    case 'bear':
    case 'rabbit':
    case 'moon_rabbit':
      addCirclePoints(pts, 0, 0.14, 0.62, 60);
      if (patternKey === 'cat') {
        addLinePoints(pts, -0.52, -0.18, -0.58, -0.82, 14);
        addLinePoints(pts, -0.58, -0.82, -0.12, -0.44, 14);
        addLinePoints(pts, 0.52, -0.18, 0.58, -0.82, 14);
        addLinePoints(pts, 0.58, -0.82, 0.12, -0.44, 14);
      } else if (patternKey === 'bear') {
        addCirclePoints(pts, -0.48, -0.42, 0.24, 22);
        addCirclePoints(pts, 0.48, -0.42, 0.24, 22);
      } else {
        addCirclePoints(pts, -0.26, -0.58, 0.16, 24, 0, Math.PI * 2, 2.2);
        addCirclePoints(pts, 0.26, -0.58, 0.16, 24, 0, Math.PI * 2, 2.2);
      }
      addCirclePoints(pts, -0.22, 0.04, 0.07, 10);
      addCirclePoints(pts, 0.22, 0.04, 0.07, 10);
      break;
    case 'paw':
      addCirclePoints(pts, 0, 0.26, 0.42, 42, 0, Math.PI * 2, 0.78);
      addCirclePoints(pts, -0.52, -0.14, 0.18, 18);
      addCirclePoints(pts, -0.18, -0.44, 0.18, 18);
      addCirclePoints(pts, 0.18, -0.44, 0.18, 18);
      addCirclePoints(pts, 0.52, -0.14, 0.18, 18);
      break;
    case 'rocket':
      addLinePoints(pts, 0, -0.92, -0.34, -0.32, 16);
      addLinePoints(pts, 0, -0.92, 0.34, -0.32, 16);
      addLinePoints(pts, -0.34, -0.32, -0.34, 0.48, 18);
      addLinePoints(pts, 0.34, -0.32, 0.34, 0.48, 18);
      addLinePoints(pts, -0.34, 0.48, 0.34, 0.48, 14);
      addLinePoints(pts, -0.34, 0.16, -0.68, 0.68, 12);
      addLinePoints(pts, 0.34, 0.16, 0.68, 0.68, 12);
      addCirclePoints(pts, 0, -0.10, 0.15, 16);
      break;
    case 'ufo':
      addCirclePoints(pts, 0, 0.04, 0.92, 56, 0, Math.PI * 2, 0.32);
      addCirclePoints(pts, 0, -0.06, 0.46, 32, Math.PI, Math.PI * 2);
      addLinePoints(pts, -0.32, 0.36, -0.58, 0.86, 12);
      addLinePoints(pts, 0.32, 0.36, 0.58, 0.86, 12);
      break;
    case 'saturn_shape':
      addCirclePoints(pts, 0, 0, 0.46, 48);
      for (let i = 0; i < 64; i++) {
        const a = (Math.PI * 2 * i) / 64;
        const rx = Math.cos(a) * 0.98;
        const ry = Math.sin(a) * 0.28;
        pts.push({ x: rx * 0.92 - ry * 0.38, y: rx * 0.38 + ry * 0.92 });
      }
      break;
    case 'ferris':
      addCirclePoints(pts, 0, -0.10, 0.72, 68);
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        addLinePoints(pts, 0, -0.10, Math.cos(a) * 0.72, -0.10 + Math.sin(a) * 0.72, 9);
      }
      addLinePoints(pts, 0, -0.10, -0.46, 0.86, 16);
      addLinePoints(pts, 0, -0.10, 0.46, 0.86, 16);
      break;
    case 'sailboat':
      addLinePoints(pts, 0, -0.82, 0, 0.38, 22);
      addLinePoints(pts, 0, -0.82, 0.68, 0.24, 22);
      addLinePoints(pts, 0, 0.24, 0.68, 0.24, 16);
      addLinePoints(pts, 0, -0.62, -0.52, 0.24, 18);
      addLinePoints(pts, -0.74, 0.44, 0.74, 0.44, 20);
      addLinePoints(pts, -0.74, 0.44, -0.48, 0.78, 12);
      addLinePoints(pts, 0.74, 0.44, 0.48, 0.78, 12);
      addLinePoints(pts, -0.48, 0.78, 0.48, 0.78, 16);
      break;
    case 'umbrella':
      addCirclePoints(pts, 0, 0.05, 0.82, 52, Math.PI, Math.PI * 2);
      addLinePoints(pts, -0.82, 0.05, 0.82, 0.05, 22);
      addLinePoints(pts, 0, 0.05, 0, 0.76, 18);
      addCirclePoints(pts, 0.14, 0.76, 0.14, 12, 0, Math.PI);
      break;
    case 'icecream':
      addCirclePoints(pts, 0, -0.34, 0.46, 44);
      addLinePoints(pts, -0.42, -0.10, 0, 0.88, 22);
      addLinePoints(pts, 0.42, -0.10, 0, 0.88, 22);
      addLinePoints(pts, -0.42, -0.10, 0.42, -0.10, 16);
      break;
    case 'coffee':
      addLinePoints(pts, -0.56, -0.18, 0.42, -0.18, 20);
      addLinePoints(pts, -0.56, -0.18, -0.44, 0.62, 18);
      addLinePoints(pts, 0.42, -0.18, 0.30, 0.62, 18);
      addLinePoints(pts, -0.44, 0.62, 0.30, 0.62, 16);
      addCirclePoints(pts, 0.42, 0.18, 0.24, 20, -Math.PI * 0.5, Math.PI * 0.5);
      addLinePoints(pts, -0.22, -0.38, -0.12, -0.74, 10);
      addLinePoints(pts, 0.08, -0.38, 0.18, -0.74, 10);
      break;
    case 'strawberry':
    case 'apple':
      addHeartPoints(pts, 0, 0.08, 0.86, 84);
      addLinePoints(pts, 0, -0.58, 0.14, -0.92, 10);
      addLinePoints(pts, -0.32, -0.62, 0.32, -0.62, 12);
      break;
    case 'candy':
      addCirclePoints(pts, 0, 0, 0.44, 42);
      addLinePoints(pts, -0.44, 0, -0.88, -0.32, 12);
      addLinePoints(pts, -0.44, 0, -0.88, 0.32, 12);
      addLinePoints(pts, -0.88, -0.32, -0.88, 0.32, 12);
      addLinePoints(pts, 0.44, 0, 0.88, -0.32, 12);
      addLinePoints(pts, 0.44, 0, 0.88, 0.32, 12);
      addLinePoints(pts, 0.88, -0.32, 0.88, 0.32, 12);
      break;
    case 'key':
      addCirclePoints(pts, -0.46, 0, 0.36, 38);
      addLinePoints(pts, -0.10, 0, 0.88, 0, 24);
      addLinePoints(pts, 0.56, 0, 0.56, 0.30, 10);
      addLinePoints(pts, 0.82, 0, 0.82, 0.26, 10);
      break;
    case 'castle':
      addLinePoints(pts, -0.76, 0.72, 0.76, 0.72, 24);
      addLinePoints(pts, -0.68, 0.72, -0.68, -0.24, 18);
      addLinePoints(pts, 0.68, 0.72, 0.68, -0.24, 18);
      addLinePoints(pts, -0.68, -0.24, -0.44, -0.62, 12);
      addLinePoints(pts, -0.44, -0.62, -0.22, -0.24, 12);
      addLinePoints(pts, 0.22, -0.24, 0.44, -0.62, 12);
      addLinePoints(pts, 0.44, -0.62, 0.68, -0.24, 12);
      addLinePoints(pts, -0.22, -0.24, 0, -0.86, 16);
      addLinePoints(pts, 0, -0.86, 0.22, -0.24, 16);
      addCirclePoints(pts, 0, 0.72, 0.24, 20, Math.PI, Math.PI * 2);
      break;
    case 'bamboo':
      addLinePoints(pts, -0.12, 0.86, 0.12, -0.86, 32);
      [-0.4, 0, 0.4].forEach((y) => {
        addLinePoints(pts, -0.24, y, 0.24, y, 8);
        addLinePoints(pts, 0.08, y - 0.06, 0.56, y - 0.32, 12);
        addLinePoints(pts, -0.06, y + 0.06, -0.52, y - 0.18, 12);
      });
      break;
    default:
      addStarPoints(pts, 0, 0, 0.96, 0.44, 6, 10);
      break;
  }
  return pts;
}

function sample3DSphereDirections(count) {
  const dirs = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i + (Math.random() - 0.5) * 0.24;
    dirs.push({ x: Math.cos(theta) * radius, y, z: Math.sin(theta) * radius });
  }
  return dirs;
}

class HanabiSimulatorEngine {
  constructor(canvas, ctx, width, height) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.width = width;
    this.height = height;
    this.backdropCfg = BACKDROPS[0];
    this.waterY = Math.round(height * this.backdropCfg.waterRatio);
    this.rockets = [];
    this.sparks = [];
    this.embers = [];
    this.flashes = [];
    this.paletteKey = 'rainbow';
    this.shellType = 'chrysanthemum';
    this.sizeScale = 0.88; // 远景观看比例（克制大气，不糊满屏幕）
    this.activeTemplate = null;
    this.autoPlay = true;
    this.autoTimer = 0;
    this.running = false;
    this.rafId = null;
    this.textCache = {};
    this.onLaunchCount = null;
    this.launchCount = 0;
    this.timers = [];

    this.initAmbientMotion();
  }

  initAmbientMotion() {
    const W = this.width, H = this.height;
    // 1. 远空闪烁星光
    this.skyStars = [];
    for (let i = 0; i < 36; i++) {
      this.skyStars.push({
        x: Math.random() * W,
        y: Math.random() * (H * 0.46),
        r: Math.random() * 1.1 + 0.35,
        phase: Math.random() * Math.PI * 2,
        speed: 0.025 + Math.random() * 0.03
      });
    }
    // 2. 城市呼吸闪烁窗灯（随机点缀在建筑群区域）
    this.cityTwinkles = [];
    for (let i = 0; i < 42; i++) {
      this.cityTwinkles.push({
        rx: 0.04 + Math.random() * 0.92,
        ryOffset: 0.015 + Math.random() * 0.10,
        phase: Math.random() * Math.PI * 2,
        speed: 0.03 + Math.random() * 0.06,
        warm: Math.random() < 0.72
      });
    }
    // 3. 跨江大桥流动车灯
    this.bridgeCars = [];
    for (let i = 0; i < 14; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      this.bridgeCars.push({
        t: Math.random(),
        speed: (0.0012 + Math.random() * 0.0015) * dir,
        dir
      });
    }
    // 4. 江面缓行游船
    this.boats = [
      { x: W * 0.22, yRatio: 0.75, speed: 0.18, dir: 1 },
      { x: W * 0.78, yRatio: 0.83, speed: -0.14, dir: -1 }
    ];
    // 5. 江面常驻动态水波微光带
    this.waterGlints = [];
    for (let i = 0; i < 48; i++) {
      this.waterGlints.push({
        x: Math.random() * W,
        depth: Math.random(), // 0 近岸线 -> 1 近前景
        len: 10 + Math.random() * 26,
        phase: Math.random() * Math.PI * 2,
        speed: 0.04 + Math.random() * 0.05,
        warm: Math.random() < 0.65
      });
    }
  }

  setBackdropConfig(cfg) {
    this.backdropCfg = cfg || BACKDROPS[0];
    this.waterY = Math.round(this.height * (this.backdropCfg.waterRatio || 0.665));
  }
  setPalette(key) { this.paletteKey = key || 'rainbow'; }
  setShellType(key) { this.shellType = key || 'chrysanthemum'; }
  setSizeScale(sc) { this.sizeScale = sc || 0.88; }
  setActiveTemplate(tpl) { this.activeTemplate = tpl || null; }
  setAutoPlay(flag) { this.autoPlay = !!flag; }

  /**
   * 选取远处城市某一栋楼房楼顶作为升空起点
   */
  pickCityLaunchPad(preferredX) {
    const pads = (this.backdropCfg && this.backdropCfg.launchPads) || [{ x: 0.5, y: 0.62 }];
    if (typeof preferredX === 'number') {
      // 就近挑选靠近用户点击横坐标的城市楼顶（加入微弱随机让邻近楼宇交替升空）
      const sorted = pads
        .map((p) => ({ p, d: Math.abs(p.x * this.width - preferredX) }))
        .sort((a, b) => a.d - b.d);
      const pick = sorted[Math.random() < 0.75 ? 0 : Math.min(1, sorted.length - 1)].p;
      return {
        x: pick.x * this.width + (Math.random() - 0.5) * 14,
        y: pick.y * this.height
      };
    }
    const pick = pads[Math.floor(Math.random() * pads.length)];
    return {
      x: pick.x * this.width + (Math.random() - 0.5) * 14,
      y: pick.y * this.height
    };
  }

  sampleTextPoints(text) {
    if (this.textCache[text]) return this.textCache[text];
    const pts = [];
    try {
      if (typeof wx !== 'undefined' && wx.createOffscreenCanvas) {
        const ow = 280;
        const oh = 120;
        const off = wx.createOffscreenCanvas({ type: '2d', width: ow, height: oh });
        const octx = off.getContext('2d');
        octx.clearRect(0, 0, ow, oh);
        octx.fillStyle = '#FFFFFF';
        const fontSize = text.length <= 3 ? 64 : (text.length === 4 ? 54 : 44);
        octx.font = `bold ${fontSize}px sans-serif`;
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.fillText(text, ow / 2, oh / 2);
        const imgData = octx.getImageData(0, 0, ow, oh).data;
        const step = 4;
        for (let y = 2; y < oh; y += step) {
          for (let x = 2; x < ow; x += step) {
            if (imgData[(y * ow + x) * 4 + 3] > 120) {
              pts.push({ x: (x - ow / 2) / (ow * 0.44), y: (y - oh / 2) / (ow * 0.44) });
            }
          }
        }
      }
    } catch (e) {}
    if (pts.length < 18) return samplePatternPoints('star5');
    const maxPts = 195;
    let sampled = pts;
    if (pts.length > maxPts) {
      const stride = pts.length / maxPts;
      sampled = [];
      for (let i = 0; i < maxPts; i++) sampled.push(pts[Math.floor(i * stride)]);
    }
    this.textCache[text] = sampled;
    return sampled;
  }

  /**
   * 从远处城市楼宇楼顶缓慢发射一枚烟花，升至夜空指定点绽放
   */
  launchFromCity(tx, ty, overrides = {}) {
    const pad = this.pickCityLaunchPad(overrides.randomPad ? undefined : tx);
    const targetX = typeof tx === 'number'
      ? Math.max(this.width * 0.14, Math.min(this.width * 0.86, tx))
      : Math.max(this.width * 0.16, Math.min(this.width * 0.84, pad.x + (Math.random() - 0.5) * 46));
    const maxSkyY = pad.y - this.height * 0.14;
    const targetY = typeof ty === 'number'
      ? Math.max(this.height * 0.11, Math.min(maxSkyY, ty))
      : this.height * (0.14 + Math.random() * 0.24);

    const tpl = overrides.template !== undefined ? overrides.template : this.activeTemplate;
    const paletteKey = overrides.paletteKey || (tpl && tpl.palette) || this.paletteKey;
    const shellType = overrides.shellType || this.shellType;
    const sizeScale = overrides.sizeScale || this.sizeScale;

    // 放慢升空过程（58~72 帧 ≈ 1.0~1.2 秒），还原远景烟花从城市楼顶优雅爬升的真实感
    this.rockets.push({
      sx: pad.x,
      sy: pad.y,
      x: pad.x,
      y: pad.y,
      tx: targetX,
      ty: targetY,
      trail: [],
      steps: 58 + Math.floor(Math.random() * 14),
      age: 0,
      curveOffset: (Math.random() - 0.5) * 26,
      paletteKey,
      shellType,
      sizeScale,
      template: tpl
    });

    this.launchCount += 1;
    if (typeof this.onLaunchCount === 'function') {
      this.onLaunchCount(this.launchCount);
    }
  }

  // 兼容旧调用名
  launchAt(tx, ty, overrides = {}) {
    this.launchFromCity(tx, ty, overrides);
  }

  /**
   * 播放用户自定义编排（或好友分享）的专属烟花秀序列
   */
  playSequence(items = [], onDone = null) {
    if (!items || !items.length) {
      if (typeof onDone === 'function') onDone();
      return;
    }
    items.forEach((item, idx) => {
      const tid = setTimeout(() => {
        if (!this.running) return;
        const isLast = idx === items.length - 1;
        const rx = isLast ? this.width * 0.5 : this.width * (0.20 + ((idx * 0.23 + 0.15) % 0.62));
        const ry = isLast ? this.height * 0.22 : this.height * (0.16 + (idx % 3) * 0.09);
        this.launchFromCity(rx, ry, {
          template: item.template || null,
          shellType: item.shellType || 'chrysanthemum',
          paletteKey: item.paletteKey || 'rainbow',
          sizeScale: item.sizeScale || this.sizeScale
        });
      }, idx * 1050);
      this.timers.push(tid);
    });
    if (typeof onDone === 'function') {
      const endTid = setTimeout(() => {
        if (this.running) onDone();
      }, items.length * 1050 + 2200);
      this.timers.push(endTid);
    }
  }

  triggerFinale() {
    const shells = ['willow', 'chrysanthemum', 'double_core', 'senrin', 'saturn', 'peony'];
    const palettes = ['rainbow', 'gold', 'crimson', 'sakura', 'ocean', 'jade'];
    for (let i = 0; i < 10; i++) {
      const tid = setTimeout(() => {
        if (!this.running) return;
        const x = this.width * (0.16 + ((i * 0.21) % 0.68));
        const y = this.height * (0.14 + (i % 3) * 0.10);
        const useTpl = (i === 4 || i === 9) && this.activeTemplate;
        this.launchFromCity(x, y, {
          randomPad: false,
          template: useTpl ? this.activeTemplate : null,
          shellType: shells[i % shells.length],
          paletteKey: palettes[i % palettes.length],
          sizeScale: i === 9 ? this.sizeScale * 1.2 : this.sizeScale
        });
      }, i * 520);
      this.timers.push(tid);
    }
  }

  explodeRocket(r) {
    const rawColors = getPaletteColors(r.paletteKey);
    // 确保每发烟花都包含至少 3~5 种真实多层次火药色彩（外环主色 + 变色过渡色 + 对比色花芯 + 暖金余烬）
    const rgbs = rawColors.map(hexToRgb);
    const goldRgb = hexToRgb('#FFE49E');
    const silverRgb = hexToRgb('#F8FAFC');
    const sc = (r.sizeScale || 0.88) * 0.86; // 远景透视缩放系数

    // 1. 远景夜空与楼宇轮廓火光照亮（柔和大气散射）
    this.flashes.push({
      x: r.x,
      y: r.y,
      r: 18 * sc,
      maxR: 155 * sc,
      alpha: 0.78,
      rgb: rgbs[0]
    });

    // 2. 固定模板烟花（60文字 + 60图案，多彩渐变 + 慢速舒缓悬停 + 真实外围星尘）
    if (r.template) {
      const pts = r.template.type === 'text'
        ? this.sampleTextPoints(r.template.text)
        : samplePatternPoints(r.template.pattern);
      const spread = (r.template.type === 'text' ? Math.min(this.width * 0.30, 128) : Math.min(this.width * 0.24, 98)) * sc;
      pts.forEach((p, idx) => {
        // 按横坐标/角度分段着色，呈现真实多彩烟花质感而非单一纯色
        const colorIdx = Math.floor(((p.x + 1.1) * 0.5) * rgbs.length + idx * 0.03) % rgbs.length;
        const rgb = rgbs[Math.abs(colorIdx) % rgbs.length];
        const rgb2 = rgbs[(Math.abs(colorIdx) + 1) % rgbs.length];
        this.sparks.push({
          x: r.x, y: r.y,
          vx: (p.x * spread) / 22, // 放慢舒缓展开
          vy: (p.y * spread) / 22,
          drag: 0.935,
          gravity: 0.0065,
          life: 1.0,
          decay: 0.0052 + Math.random() * 0.0022,
          size: r.template.type === 'text' ? 2.1 : 2.3,
          depth: 0.95,
          rgb, rgb2,
          trail: [],
          maxTrail: 5,
          shed: false,
          strobe: true
        });
      });
      // 外圈多彩小菊星尘烘托
      const rim = sample3DSphereDirections(28);
      rim.forEach((d, k) => {
        const spd = (2.6 + Math.random() * 1.1) * sc;
        this.sparks.push({
          x: r.x, y: r.y,
          vx: d.x * spd, vy: d.y * spd,
          drag: 0.968, gravity: 0.024,
          life: 1.0, decay: 0.009 + Math.random() * 0.003,
          size: 1.6, depth: 0.65 + (d.z + 1) * 0.35,
          rgb: rgbs[k % rgbs.length], rgb2: goldRgb,
          trail: [], maxTrail: 8, shed: true, strobe: true
        });
      });
      return;
    }

    // 3. 传统 6 大日系花火弹种（慢速舒缓绽放 + 真实多色分层 + 变色星 + 锦冠余烬）
    const type = r.shellType || 'chrysanthemum';
    const baseOffset = Math.floor(Math.random() * rgbs.length);
    const outerA = rgbs[baseOffset % rgbs.length];
    const outerB = rgbs[(baseOffset + 1) % rgbs.length];
    const coreColor = rgbs[(baseOffset + 2) % rgbs.length];
    const tipColor = rgbs[(baseOffset + 3) % rgbs.length];

    if (type === 'willow') {
      // 锦冠垂柳（金丝瀑布 + 彩色花芯）：慢速飘落 4~5 秒
      const dirs = sample3DSphereDirections(115);
      dirs.forEach((d) => {
        const spd = (2.4 + Math.random() * 1.8) * sc;
        this.sparks.push({
          x: r.x, y: r.y,
          vx: d.x * spd, vy: d.y * spd,
          drag: 0.974, gravity: 0.036,
          life: 1.0, decay: 0.0046 + Math.random() * 0.0018,
          size: 2.1, depth: 0.6 + (d.z + 1) * 0.4,
          rgb: goldRgb, rgb2: hexToRgb('#F59E0B'),
          trail: [], maxTrail: 14, shed: true, strobe: false
        });
      });
      // 内芯对比色小花球
      const core = sample3DSphereDirections(36);
      core.forEach((d) => {
        const spd = (1.5 + Math.random() * 0.4) * sc;
        this.sparks.push({
          x: r.x, y: r.y,
          vx: d.x * spd, vy: d.y * spd,
          drag: 0.968, gravity: 0.022,
          life: 1.0, decay: 0.0085,
          size: 1.8, depth: 0.7 + (d.z + 1) * 0.3,
          rgb: outerA, rgb2: coreColor,
          trail: [], maxTrail: 6, shed: false, strobe: true
        });
      });
    } else if (type === 'brocade_crown') {
      // 锦冠流星雨：超大香槟金伞冠 + 银白星闪尾端 + 绯紫花蕊（顶配日系花火质感）
      const dirs = sample3DSphereDirections(132);
      dirs.forEach((d, idx) => {
        const spd = (3.4 + Math.random() * 1.35) * sc;
        this.sparks.push({
          x: r.x, y: r.y,
          vx: d.x * spd, vy: d.y * spd,
          drag: 0.975, gravity: 0.034,
          life: 1.0, decay: 0.0042 + Math.random() * 0.0015,
          size: 2.35, depth: 0.62 + (d.z + 1) * 0.38,
          rgb: idx % 3 === 0 ? silverRgb : goldRgb,
          rgb2: idx % 4 === 0 ? outerA : hexToRgb('#FBBF24'),
          trail: [], maxTrail: 16, shed: true, strobe: true
        });
      });
      const heart = sample3DSphereDirections(46);
      heart.forEach((d, idx) => {
        const spd = (1.75 + Math.random() * 0.35) * sc;
        this.sparks.push({
          x: r.x, y: r.y,
          vx: d.x * spd, vy: d.y * spd,
          drag: 0.966, gravity: 0.020,
          life: 1.0, decay: 0.0076,
          size: 2.0, depth: 0.72 + (d.z + 1) * 0.28,
          rgb: idx % 2 === 0 ? outerA : outerB,
          rgb2: silverRgb,
          trail: [], maxTrail: 8, shed: false, strobe: true
        });
      });
    } else if (type === 'palm_gold') {
      // 黄金椰树：14 条粗壮高亮弧形金色椰叶光束 + 银白树干闪光
      const fronds = 14;
      for (let f = 0; f < fronds; f++) {
        const a = (Math.PI * 2 * f) / fronds + (Math.random() - 0.5) * 0.14;
        const elev = (f % 2 === 0 ? 1.0 : 0.72) * (3.9 + Math.random() * 0.7) * sc;
        const vxBase = Math.cos(a) * elev;
        const vyBase = Math.sin(a) * elev * 0.78 - 0.65 * sc;
        for (let k = 0; k < 7; k++) {
          const j = 0.86 + k * 0.045;
          this.sparks.push({
            x: r.x, y: r.y,
            vx: vxBase * j + (Math.random() - 0.5) * 0.22,
            vy: vyBase * j + (Math.random() - 0.5) * 0.22,
            drag: 0.972, gravity: 0.042,
            life: 1.0, decay: 0.0050 + k * 0.0005,
            size: k === 6 ? 2.8 : 2.1,
            depth: 0.85,
            rgb: k >= 5 ? silverRgb : goldRgb,
            rgb2: f % 2 === 0 ? outerA : hexToRgb('#F59E0B'),
            trail: [], maxTrail: 15, shed: true, strobe: k >= 4
          });
        }
      }
    } else if (type === 'crossette') {
      // 十字裂变星弹（Crossette）：18 枚高亮主彗星飞出半程后在空中二次四分裂！
      const dirs = sample3DSphereDirections(18);
      dirs.forEach((d, idx) => {
        const spd = (3.4 + Math.random() * 0.65) * sc;
        this.sparks.push({
          x: r.x, y: r.y,
          vx: d.x * spd, vy: d.y * spd,
          drag: 0.976, gravity: 0.022,
          life: 1.0, decay: 0.0115,
          size: 2.8, depth: 0.85,
          rgb: idx % 2 === 0 ? goldRgb : outerA,
          rgb2: silverRgb,
          trail: [], maxTrail: 12, shed: true, strobe: false,
          splitAt: 0.58,
          splitRgb: rgbs[(idx + 1) % rgbs.length],
          splitRgb2: goldRgb,
          splitScale: sc
        });
      });
    } else if (type === 'heart_ring') {
      // 凌空心形星环：双层浪漫心形光环 + 中心钻闪花芯
      const hPts = [];
      addHeartPoints(hPts, 0, 0, 1.0, 84);
      addHeartPoints(hPts, 0, 0, 0.56, 40);
      hPts.forEach((p, idx) => {
        const isInner = idx >= 84;
        const spd = (isInner ? 3.2 : 4.25) * sc;
        this.sparks.push({
          x: r.x, y: r.y,
          vx: p.x * spd, vy: p.y * spd,
          drag: 0.958, gravity: 0.014,
          life: 1.0, decay: 0.0056 + Math.random() * 0.0016,
          size: isInner ? 1.9 : 2.35, depth: 0.92,
          rgb: isInner ? goldRgb : outerA,
          rgb2: isInner ? silverRgb : outerB,
          trail: [], maxTrail: 9, shed: !isInner, strobe: true
        });
      });
      const sparkleCore = sample3DSphereDirections(26);
      sparkleCore.forEach((d) => {
        const spd = (1.1 + Math.random() * 0.5) * sc;
        this.sparks.push({
          x: r.x, y: r.y,
          vx: d.x * spd, vy: d.y * spd,
          drag: 0.96, gravity: 0.012,
          life: 1.0, decay: 0.0085,
          size: 1.7, depth: 0.82,
          rgb: silverRgb, rgb2: goldRgb,
          trail: [], maxTrail: 4, shed: false, strobe: true
        });
      });
    } else if (type === 'senrin') {
      // 千轮菊：先绽放 8 枚各自不同颜色的远景子花苞
      for (let c = 0; c < 8; c++) {
        const a = (Math.PI * 2 * c) / 8 + Math.random() * 0.25;
        const dist = (34 + Math.random() * 34) * sc;
        const cx = r.x + Math.cos(a) * dist;
        const cy = r.y + Math.sin(a) * dist;
        const subRgb = rgbs[c % rgbs.length];
        const subRgb2 = rgbs[(c + 2) % rgbs.length];
        this.flashes.push({ x: cx, y: cy, r: 8 * sc, maxR: 48 * sc, alpha: 0.52, rgb: subRgb });
        const subDirs = sample3DSphereDirections(24);
        subDirs.forEach((d) => {
          const kspd = (1.55 + Math.random() * 0.75) * sc;
          this.sparks.push({
            x: cx, y: cy,
            vx: d.x * kspd, vy: d.y * kspd,
            drag: 0.962, gravity: 0.024,
            life: 1.0, decay: 0.0085 + Math.random() * 0.003,
            size: 1.8, depth: 0.65 + (d.z + 1) * 0.35,
            rgb: subRgb, rgb2: subRgb2,
            trail: [], maxTrail: 7, shed: false, strobe: true
          });
        });
      }
    } else if (type === 'saturn') {
      // 土星环：多色 3D 球芯 + 异色倾斜光环
      const coreDirs = sample3DSphereDirections(58);
      coreDirs.forEach((d, i) => {
        const spd = (1.7 + Math.random() * 0.45) * sc;
        this.sparks.push({
          x: r.x, y: r.y,
          vx: d.x * spd, vy: d.y * spd,
          drag: 0.968, gravity: 0.020,
          life: 1.0, decay: 0.0072, size: 2.0,
          depth: 0.65 + (d.z + 1) * 0.35,
          rgb: i % 2 === 0 ? outerA : coreColor, rgb2: tipColor,
          trail: [], maxTrail: 7, shed: false, strobe: true
        });
      });
      for (let i = 0; i < 68; i++) {
        const a = (Math.PI * 2 * i) / 68;
        const rx = Math.cos(a) * 4.2 * sc;
        const ry = Math.sin(a) * 1.15 * sc;
        this.sparks.push({
          x: r.x, y: r.y,
          vx: rx * 0.92 - ry * 0.38, vy: rx * 0.38 + ry * 0.92,
          drag: 0.968, gravity: 0.018,
          life: 1.0, decay: 0.0068, size: 2.1,
          depth: 0.72 + (Math.sin(a) + 1) * 0.28,
          rgb: outerB, rgb2: goldRgb,
          trail: [], maxTrail: 9, shed: true, strobe: false
        });
      }
    } else if (type === 'double_core') {
      // 八重芯（三重同心多彩菊：外环 + 中环 + 中心芯各自不同火药色！）
      [
        { layer: 1.0, count: 96, c1: outerA, c2: tipColor, trail: 12 },
        { layer: 0.64, count: 56, c1: outerB, c2: goldRgb, trail: 9 },
        { layer: 0.34, count: 28, c1: coreColor, c2: silverRgb, trail: 6 }
      ].forEach((cfg) => {
        const dirs = sample3DSphereDirections(cfg.count);
        dirs.forEach((d) => {
          const spd = (3.8 * cfg.layer + (Math.random() - 0.5) * 0.32) * sc;
          this.sparks.push({
            x: r.x, y: r.y,
            vx: d.x * spd, vy: d.y * spd,
            drag: 0.968, gravity: 0.025,
            life: 1.0, decay: 0.0062 + Math.random() * 0.002,
            size: 1.7 + cfg.layer * 0.6,
            depth: 0.62 + (d.z + 1) * 0.38,
            rgb: cfg.c1, rgb2: cfg.c2,
            trail: [], maxTrail: cfg.trail, shed: cfg.layer === 1.0, strobe: true
          });
        });
      });
    } else if (type === 'peony') {
      // 彩色大牡丹：按球面象限呈现 4~5 种绚丽多彩分区（现实中最经典的多彩牡丹弹！）
      const dirs = sample3DSphereDirections(115);
      dirs.forEach((d) => {
        const sector = Math.floor(((Math.atan2(d.y, d.x) + Math.PI) / (Math.PI * 2)) * rgbs.length);
        const rgb = rgbs[sector % rgbs.length];
        const rgb2 = rgbs[(sector + 1) % rgbs.length];
        const spd = (3.4 + Math.random() * 0.95) * sc;
        this.sparks.push({
          x: r.x, y: r.y,
          vx: d.x * spd, vy: d.y * spd,
          drag: 0.966, gravity: 0.026,
          life: 1.0, decay: 0.0068 + Math.random() * 0.0024,
          size: 2.3, depth: 0.62 + (d.z + 1) * 0.38,
          rgb, rgb2,
          trail: [], maxTrail: 5, shed: false, strobe: true
        });
      });
    } else {
      // 经典变色大菊：外环双色交替→中途变色→金色长尾 + 中心异色花芯
      const dirs = sample3DSphereDirections(104);
      dirs.forEach((d, i) => {
        const spd = (3.85 + (Math.random() - 0.5) * 0.38) * sc;
        this.sparks.push({
          x: r.x, y: r.y,
          vx: d.x * spd, vy: d.y * spd,
          drag: 0.969, gravity: 0.028,
          life: 1.0, decay: 0.0058 + Math.random() * 0.0018,
          size: 2.1, depth: 0.60 + (d.z + 1) * 0.40,
          rgb: i % 2 === 0 ? outerA : outerB,
          rgb2: i % 2 === 0 ? tipColor : goldRgb,
          trail: [], maxTrail: 12, shed: true, strobe: true
        });
      });
      const core = sample3DSphereDirections(40);
      core.forEach((d) => {
        const spd = (2.1 + (Math.random() - 0.5) * 0.25) * sc;
        this.sparks.push({
          x: r.x, y: r.y,
          vx: d.x * spd, vy: d.y * spd,
          drag: 0.966, gravity: 0.024,
          life: 1.0, decay: 0.0072,
          size: 1.9, depth: 0.70 + (d.z + 1) * 0.30,
          rgb: coreColor, rgb2: silverRgb,
          trail: [], maxTrail: 7, shed: false, strobe: true
        });
      });
    }
  }

  /**
   * 绘制活态城市灯光与流动江河水面（让整张实拍夜景真正“活”起来）
   */
  drawLivingCityAndRiver(ctx, frame) {
    const W = this.width, H = this.height, wy = this.waterY;
    const cfg = this.backdropCfg || BACKDROPS[0];

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 1. 远空微闪星辰
    for (let i = 0; i < this.skyStars.length; i++) {
      const s = this.skyStars[i];
      const a = 0.12 + 0.32 * Math.abs(Math.sin(frame * s.speed + s.phase));
      ctx.fillStyle = `rgba(235, 244, 255, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. 高楼楼顶闪烁航空警示红灯（约 2 秒一次真实慢脉冲）
    const beacons = cfg.beacons || [];
    for (let i = 0; i < beacons.length; i++) {
      const b = beacons[i];
      const pulse = Math.pow(0.5 + 0.5 * Math.sin(frame * 0.055 + i * 1.4), 3);
      const bx = b.x * W, by = b.y * H;
      ctx.fillStyle = `rgba(255, 52, 64, ${(0.22 + pulse * 0.75).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(bx, by, 1.8 + pulse * 1.6, 0, Math.PI * 2);
      ctx.fill();
      if (pulse > 0.45) {
        ctx.fillStyle = `rgba(255, 80, 90, ${(pulse * 0.28).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bx, by, 6 + pulse * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. 城市建筑群呼吸闪烁窗灯
    for (let i = 0; i < this.cityTwinkles.length; i++) {
      const tw = this.cityTwinkles[i];
      const a = 0.08 + 0.34 * Math.pow(0.5 + 0.5 * Math.sin(frame * tw.speed + tw.phase), 2);
      const x = tw.rx * W;
      const y = wy - tw.ryOffset * H;
      ctx.fillStyle = tw.warm
        ? `rgba(255, 226, 158, ${a.toFixed(3)})`
        : `rgba(145, 218, 255, ${a.toFixed(3)})`;
      ctx.fillRect(x, y, 2.2, 2.2);
    }

    // 4. 跨江大桥流动车流灯带（暖白前灯 + 猩红尾灯）
    if (cfg.bridgeLine) {
      const bl = cfg.bridgeLine;
      const bx1 = bl.x1 * W, bx2 = bl.x2 * W, by = bl.y * H;
      for (let i = 0; i < this.bridgeCars.length; i++) {
        const car = this.bridgeCars[i];
        car.t += car.speed;
        if (car.t > 1) car.t = 0;
        if (car.t < 0) car.t = 1;
        const cx = bx1 + (bx2 - bx1) * car.t;
        const cy = by + (car.dir > 0 ? -0.8 : 0.8);
        ctx.fillStyle = car.dir > 0 ? 'rgba(255, 244, 210, 0.72)' : 'rgba(255, 92, 82, 0.65)';
        ctx.fillRect(cx - 2, cy, 4.5, 1.5);
      }
    }

    // 5. 动态波动江面波光与倒影微颤（裁切在真实水面之下）
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, wy, W, H - wy);
    ctx.clip();

    const waterH = H - wy;
    for (let i = 0; i < this.waterGlints.length; i++) {
      const g = this.waterGlints[i];
      const gy = wy + 4 + g.depth * (waterH - 12);
      const sway = Math.sin(frame * g.speed + g.phase + gy * 0.08) * (4 + g.depth * 9);
      const shimmer = 0.07 + 0.14 * Math.abs(Math.sin(frame * (g.speed * 1.3) + g.phase));
      const len = g.len * (0.55 + g.depth * 0.9);
      ctx.fillStyle = g.warm
        ? `rgba(255, 212, 142, ${shimmer.toFixed(3)})`
        : `rgba(128, 206, 255, ${shimmer.toFixed(3)})`;
      ctx.fillRect(g.x + sway - len * 0.5, gy, len, 1.2 + g.depth * 0.8);
    }

    // 6. 江面缓行游船（温暖船舱灯 + V形水波尾迹）
    for (let i = 0; i < this.boats.length; i++) {
      const b = this.boats[i];
      b.x += b.speed;
      if (b.x > W + 30) b.x = -30;
      if (b.x < -30) b.x = W + 30;
      const by = b.yRatio * H;
      // 船舱柔光
      ctx.fillStyle = 'rgba(255, 224, 154, 0.68)';
      ctx.fillRect(b.x - 5, by - 1.5, 10, 2.2);
      ctx.fillStyle = 'rgba(255, 90, 90, 0.72)';
      ctx.fillRect(b.x + (b.dir > 0 ? 5 : -7), by - 1.5, 2, 2);
      // 游船倒影与尾波
      const wakeDir = -b.dir;
      ctx.strokeStyle = 'rgba(190, 220, 255, 0.18)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(b.x, by + 2);
      ctx.lineTo(b.x + wakeDir * 24, by + 6);
      ctx.moveTo(b.x, by + 2);
      ctx.lineTo(b.x + wakeDir * 20, by + 1);
      ctx.stroke();
    }

    ctx.restore();
    ctx.restore();
  }

  step(frame) {
    const ctx = this.ctx;
    const W = this.width, H = this.height, wy = this.waterY;

    // 清晰重绘透明前景层（保证流动江水、车流、星光、烟花光轨零糊化、零重影）
    ctx.clearRect(0, 0, W, H);

    // 1. 绘制活态城市灯光与流动江河水面
    this.drawLivingCityAndRiver(ctx, frame);

    // 自动燃放调度（舒缓远景节奏：约每 2.1 秒从远处随机楼房升起一发）
    if (this.autoPlay) {
      this.autoTimer += 1;
      if (this.autoTimer >= 122) {
        this.autoTimer = 0;
        const shells = ['chrysanthemum', 'peony', 'willow', 'double_core', 'senrin', 'saturn'];
        this.launchFromCity(undefined, undefined, {
          randomPad: true,
          shellType: this.activeTemplate ? this.shellType : shells[Math.floor(Math.random() * shells.length)]
        });
      }
    }

    // 2. 开启 Additive HDR 光学叠加渲染烟花与江面实时倒影
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 2a. 夜空与城市天际线火光照亮 + 江面大面积动态波光倒影
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i];
      f.r += (f.maxR - f.r) * 0.09;
      f.alpha *= 0.92;
      if (f.alpha < 0.015) {
        this.flashes.splice(i, 1);
        continue;
      }
      const g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r);
      g.addColorStop(0, rgbaStr(f.rgb, f.alpha * 0.34));
      g.addColorStop(0.5, rgbaStr(f.rgb, f.alpha * 0.12));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();

      // 江面波光倒影（随水波轻微左右摇曳）
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, wy, W, H - wy);
      ctx.clip();
      const refY = wy + (wy - f.y) * 0.36;
      const swayX = Math.sin(frame * 0.08 + i) * 6;
      const wg = ctx.createRadialGradient(f.x + swayX, refY, 4, f.x + swayX, refY, f.r * 1.15);
      wg.addColorStop(0, rgbaStr(f.rgb, f.alpha * 0.34));
      wg.addColorStop(0.55, rgbaStr(f.rgb, f.alpha * 0.12));
      wg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.ellipse(f.x + swayX, refY, f.r * 0.85, f.r * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2b. 从城市高楼楼顶缓缓爬升的烟花弹（自然抛物微弧 + 柔和火尾）
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.age += 1;
      const t = r.age / r.steps;
      const ease = 1 - Math.pow(1 - t, 2.15); // 真实重力减速爬升
      const arcX = Math.sin(t * Math.PI) * r.curveOffset;
      r.x = r.sx + (r.tx - r.sx) * t + arcX;
      r.y = r.sy + (r.ty - r.sy) * ease;
      r.trail.push([r.x, r.y]);
      if (r.trail.length > 14) r.trail.shift();

      // 渐变尾迹
      for (let j = 1; j < r.trail.length; j++) {
        const frac = j / r.trail.length;
        ctx.strokeStyle = `rgba(255, 224, 152, ${(frac * 0.72).toFixed(3)})`;
        ctx.lineWidth = 0.8 + frac * 1.4;
        ctx.beginPath();
        ctx.moveTo(r.trail[j - 1][0], r.trail[j - 1][1]);
        ctx.lineTo(r.trail[j][0], r.trail[j][1]);
        ctx.stroke();
      }

      // 白炽弹头
      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.0, 0, Math.PI * 2);
      ctx.fill();

      // 抛洒细碎金星引信火星
      if ((frame % 2) === 0 && this.embers.length < 240) {
        this.embers.push({
          x: r.x + (Math.random() - 0.5) * 1.5,
          y: r.y + 2,
          vx: (Math.random() - 0.5) * 0.5,
          vy: 0.35 + Math.random() * 0.5,
          life: 0.75, decay: 0.035, size: 1.0
        });
      }

      if (r.age >= r.steps) {
        this.explodeRocket(r);
        this.rockets.splice(i, 1);
      }
    }

    // 2c. 主烟花星体（丝滑渐变长拖尾 + 白炽核心 + 多色变色 + 频闪 + 江面实时波纹倒影）
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.trail.push([s.x, s.y]);
      if (s.trail.length > (s.maxTrail || 8)) s.trail.shift();

      s.vx *= s.drag;
      s.vy *= s.drag;
      s.vy += s.gravity;
      s.x += s.vx;
      s.y += s.vy;
      s.life -= s.decay;

      // 十字裂变星弹（Crossette）空中二次四分裂
      if (s.splitAt && !s.didSplit && s.life <= s.splitAt && this.sparks.length < 1500) {
        s.didSplit = true;
        const baseA = Math.atan2(s.vy, s.vx) + Math.PI * 0.25;
        const subSpd = 2.05 * (s.splitScale || 0.85);
        this.flashes.push({ x: s.x, y: s.y, r: 5, maxR: 28, alpha: 0.48, rgb: s.splitRgb || s.rgb });
        for (let k = 0; k < 4; k++) {
          const ang = baseA + (Math.PI * 0.5) * k;
          this.sparks.push({
            x: s.x, y: s.y,
            vx: s.vx * 0.28 + Math.cos(ang) * subSpd,
            vy: s.vy * 0.28 + Math.sin(ang) * subSpd,
            drag: 0.964, gravity: 0.026,
            life: 0.86, decay: 0.0085 + Math.random() * 0.0025,
            size: 1.95, depth: 0.88,
            rgb: s.splitRgb || s.rgb, rgb2: s.splitRgb2 || s.rgb2,
            trail: [], maxTrail: 10, shed: true, strobe: true
          });
        }
        this.sparks.splice(i, 1);
        continue;
      }

      if (s.life <= 0.02 || s.y > wy + 2) {
        this.sparks.splice(i, 1);
        continue;
      }

      // 锦冠/大菊边飘落边撒落细碎金星余烬
      if (s.shed && s.life > 0.22 && Math.random() < 0.09 && this.embers.length < 260) {
        this.embers.push({
          x: s.x, y: s.y,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.2) * 0.3,
          life: 0.68, decay: 0.038, size: 0.95
        });
      }

      // 变色星过渡
      const mix = s.life > 0.52 ? 0 : (0.52 - s.life) / 0.52;
      const curRgb = mix === 0 ? s.rgb : {
        r: Math.round(s.rgb.r + (s.rgb2.r - s.rgb.r) * mix),
        g: Math.round(s.rgb.g + (s.rgb2.g - s.rgb.g) * mix),
        b: Math.round(s.rgb.b + (s.rgb2.b - s.rgb.b) * mix)
      };

      // 末尾点灭频闪
      let strobeMult = 1.0;
      if (s.strobe && s.life < 0.28) {
        strobeMult = ((frame + i * 3) % 6) < 2 ? 1.3 : 0.16;
      }
      const alpha = Math.min(1, s.life * s.depth * strobeMult);
      const rad = s.size * (0.55 + 0.45 * s.depth);

      // 丝滑渐细拖尾光轨
      const tLen = s.trail.length;
      if (tLen > 1) {
        ctx.lineCap = 'round';
        for (let j = 1; j < tLen; j++) {
          const frac = j / tLen;
          ctx.strokeStyle = rgbaStr(curRgb, alpha * frac * 0.62);
          ctx.lineWidth = Math.max(0.7, rad * frac * 0.85);
          ctx.beginPath();
          ctx.moveTo(s.trail[j - 1][0], s.trail[j - 1][1]);
          ctx.lineTo(s.trail[j][0], s.trail[j][1]);
          ctx.stroke();
        }
      }

      // 外层 HDR 彩色辉光
      ctx.fillStyle = rgbaStr(curRgb, alpha * 0.28);
      ctx.beginPath();
      ctx.arc(s.x, s.y, rad * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // 中心高温白炽核心
      ctx.fillStyle = `rgba(255, 253, 246, ${(alpha * 0.90).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, rad * 0.68, 0, Math.PI * 2);
      ctx.fill();

      // 江面实时彩色涟漪倒影（随水波横向晃动）
      if ((i & 1) === 0 && s.y < wy) {
        const refY = wy + (wy - s.y) * 0.36;
        if (refY < H - 4) {
          const waveX = Math.sin(frame * 0.12 + refY * 0.22 + i) * 7.5;
          ctx.fillStyle = rgbaStr(curRgb, alpha * 0.30);
          ctx.fillRect(s.x + waveX - rad * 2.8, refY, rad * 5.6, 1.7);
        }
      }
    }

    // 2d. 细碎金星余烬
    for (let i = this.embers.length - 1; i >= 0; i--) {
      const e = this.embers[i];
      e.x += e.vx;
      e.y += e.vy;
      e.vy += 0.016;
      e.life -= e.decay;
      if (e.life <= 0.02 || e.y > wy) {
        this.embers.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(255, 224, 156, ${(e.life * 0.80).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  start() {
    if (this.running) return;
    this.running = true;
    let frame = 0;
    const loop = () => {
      if (!this.running) return;
      frame += 1;
      this.step(frame);
      if (this.canvas && typeof this.canvas.requestAnimationFrame === 'function') {
        this.rafId = this.canvas.requestAnimationFrame(loop);
      } else {
        this.rafId = setTimeout(loop, 16);
      }
    };
    loop();
  }

  stop() {
    this.running = false;
    this.timers.forEach((tid) => clearTimeout(tid));
    this.timers = [];
    if (this.rafId) {
      if (this.canvas && typeof this.canvas.cancelAnimationFrame === 'function') {
        this.canvas.cancelAnimationFrame(this.rafId);
      } else {
        clearTimeout(this.rafId);
      }
      this.rafId = null;
    }
  }
}

module.exports = {
  HanabiSimulatorEngine,
  samplePatternPoints
};
