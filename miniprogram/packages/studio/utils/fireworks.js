// 3D 极光星尘粒子引擎 v10.0（16 大实时物理动态场景 + 双色珠宝粒子/四角星芒微闪 + 烟花升空绽放 + 蜡烛燃焰 + 凤舞/蓝鲸/樱吹雪/天灯/皇冠/银河）

const THEME_COLOR_MAP = {
  ice: '#7CC8FF',
  gold: '#F3C773',
  rose: '#FF6B8B',
  violet: '#C59BFF',
  vermilion: '#FF7058',
  pine: '#6CE8B8',
  amber: '#FF9A4D',
  silver: '#D8E6FF',
  aurora: '#A6D4FF',
  pink: '#FF9CD0',
  sakura: '#FFB3D9',
  ocean: '#56D6FF'
};

const SCENE_ATMOSPHERE = {
  tree: {
    name: '极光星树',
    defaultHex: '#7CC8FF',
    skyTop: '#010308',
    skyMid: '#030814',
    horizon: '#091B2C',
    lake: '#030913',
    auroraA: [172, 62, 178],
    auroraB: [22, 188, 152],
    auroraC: [68, 156, 245],
    bodyFill: [28, 86, 146],
    bodyRim: [158, 226, 255]
  },
  nianshou: {
    name: '朱门宫灯',
    defaultHex: '#F3C773',
    skyTop: '#060204',
    skyMid: '#120509',
    horizon: '#2A1014',
    lake: '#0B0407',
    auroraA: [216, 68, 48],
    auroraB: [236, 176, 72],
    auroraC: [188, 72, 118],
    bodyFill: [164, 30, 24],
    bodyRim: [255, 212, 126]
  },
  rose: {
    name: '玫瑰星云',
    defaultHex: '#FF6B8B',
    skyTop: '#070205',
    skyMid: '#15060E',
    horizon: '#2E0F20',
    lake: '#0D0409',
    auroraA: [236, 66, 124],
    auroraB: [248, 194, 126],
    auroraC: [168, 74, 206],
    bodyFill: [184, 32, 76],
    bodyRim: [255, 196, 218]
  },
  butterfly: {
    name: '蝶梦星河',
    defaultHex: '#C59BFF',
    skyTop: '#04020C',
    skyMid: '#0D0820',
    horizon: '#1F133E',
    lake: '#080515',
    auroraA: [188, 114, 255],
    auroraB: [62, 208, 246],
    auroraC: [238, 114, 198],
    bodyFill: [122, 74, 214],
    bodyRim: [228, 206, 255]
  },
  koi: {
    name: '锦鲤跃星',
    defaultHex: '#FF9A4D',
    skyTop: '#02060B',
    skyMid: '#06141F',
    horizon: '#122C3A',
    lake: '#051018',
    auroraA: [246, 134, 62],
    auroraB: [248, 208, 108],
    auroraC: [52, 198, 188],
    bodyFill: [208, 76, 36],
    bodyRim: [255, 224, 148]
  },
  heart: {
    name: '星环之心',
    defaultHex: '#FF78B8',
    skyTop: '#06020B',
    skyMid: '#14071F',
    horizon: '#2A1038',
    lake: '#0B0413',
    auroraA: [248, 98, 168],
    auroraB: [152, 92, 242],
    auroraC: [255, 204, 168],
    bodyFill: [194, 54, 128],
    bodyRim: [255, 214, 236]
  },
  lotus: {
    name: '莲池星灯',
    defaultHex: '#7CE8C8',
    skyTop: '#010608',
    skyMid: '#06151B',
    horizon: '#102F36',
    lake: '#041014',
    auroraA: [72, 224, 186],
    auroraB: [244, 138, 180],
    auroraC: [248, 204, 116],
    bodyFill: [64, 174, 150],
    bodyRim: [220, 255, 244]
  },
  cake: {
    name: '星光蛋糕',
    defaultHex: '#FF9CD0',
    skyTop: '#04020B',
    skyMid: '#0D071B',
    horizon: '#201130',
    lake: '#080512',
    auroraA: [224, 96, 176],
    auroraB: [132, 92, 232],
    auroraC: [248, 186, 120],
    bodyFill: [148, 66, 126],
    bodyRim: [255, 206, 232]
  },
  moon: {
    name: '沧海明月',
    defaultHex: '#A6D4FF',
    skyTop: '#01040B',
    skyMid: '#050E20',
    horizon: '#0E243C',
    lake: '#040B18',
    auroraA: [64, 124, 224],
    auroraB: [42, 198, 204],
    auroraC: [132, 108, 230],
    bodyFill: [88, 158, 226],
    bodyRim: [224, 244, 255]
  },
  fireworks: {
    name: '万象焰火',
    defaultHex: '#F5CB74',
    skyTop: '#02030A',
    skyMid: '#09091A',
    horizon: '#181432',
    lake: '#050610',
    auroraA: [232, 134, 68],
    auroraB: [152, 74, 208],
    auroraC: [76, 168, 232],
    bodyFill: [198, 126, 46],
    bodyRim: [255, 232, 168]
  },
  phoenix: {
    name: '凤舞九天',
    defaultHex: '#FFB84D',
    skyTop: '#070203',
    skyMid: '#180608',
    horizon: '#34100E',
    lake: '#100405',
    auroraA: [248, 92, 42],
    auroraB: [255, 196, 78],
    auroraC: [212, 58, 96],
    bodyFill: [214, 72, 26],
    bodyRim: [255, 234, 156]
  },
  crown: {
    name: '星钻皇冠',
    defaultHex: '#F5D27A',
    skyTop: '#04030A',
    skyMid: '#0E0B1E',
    horizon: '#211938',
    lake: '#080614',
    auroraA: [245, 204, 114],
    auroraB: [132, 112, 238],
    auroraC: [98, 186, 255],
    bodyFill: [196, 148, 56],
    bodyRim: [255, 244, 198]
  },
  sakura: {
    name: '樱吹雪树',
    defaultHex: '#FFB3D9',
    skyTop: '#06030D',
    skyMid: '#140A22',
    horizon: '#2B1638',
    lake: '#0B0615',
    auroraA: [255, 142, 198],
    auroraB: [148, 118, 242],
    auroraC: [255, 208, 228],
    bodyFill: [214, 112, 162],
    bodyRim: [255, 228, 242]
  },
  whale: {
    name: '星海蓝鲸',
    defaultHex: '#56D6FF',
    skyTop: '#01050D',
    skyMid: '#031126',
    horizon: '#092844',
    lake: '#020B18',
    auroraA: [58, 208, 255],
    auroraB: [62, 232, 198],
    auroraC: [122, 118, 248],
    bodyFill: [34, 134, 198],
    bodyRim: [198, 244, 255]
  },
  galaxy: {
    name: '银河星系',
    defaultHex: '#9EC5FF',
    skyTop: '#010209',
    skyMid: '#07091C',
    horizon: '#141538',
    lake: '#040512',
    auroraA: [126, 152, 255],
    auroraB: [212, 108, 246],
    auroraC: [255, 214, 132],
    bodyFill: [98, 118, 224],
    bodyRim: [232, 240, 255]
  },
  lanterns: {
    name: '天灯祈愿',
    defaultHex: '#FFAE5C',
    skyTop: '#030510',
    skyMid: '#0A1024',
    horizon: '#241B2A',
    lake: '#060916',
    auroraA: [255, 166, 78],
    auroraB: [228, 86, 62],
    auroraC: [108, 152, 236],
    bodyFill: [224, 118, 42],
    bodyRim: [255, 234, 168]
  }
};

function hexToRgb(hex) {
  const clean = String(hex || '#7CC8FF').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return { r: 124, g: 200, b: 255 };
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function makeOffscreen(w, h) {
  if (typeof wx !== 'undefined' && typeof wx.createOffscreenCanvas === 'function') {
    try {
      const c = wx.createOffscreenCanvas({ type: '2d', width: w, height: h });
      if (c && typeof c.getContext === 'function') return c;
    } catch (e) {}
  }
  return null;
}

function drawCoverImage(ctx, img, x, y, w, h) {
  const iw = img.width || w;
  const ih = img.height || h;
  if (!iw || !ih) return;
  const srcRatio = iw / ih;
  const dstRatio = w / h;
  let sx = 0, sy = 0, sw = iw, sh = ih;
  if (srcRatio > dstRatio) {
    sw = ih * dstRatio;
    sx = (iw - sw) * 0.5;
  } else {
    sh = iw / dstRatio;
    sy = (ih - sh) * 0.5;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

class MiniParticleEngine {
  constructor(canvas, width, height, opts = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.w = width;
    this.h = height;
    this.effect = SCENE_ATMOSPHERE[opts.effect] ? opts.effect : 'tree';
    const atm = SCENE_ATMOSPHERE[this.effect];
    this.themeHex = opts.themeHex || THEME_COLOR_MAP[opts.theme] || atm.defaultHex;
    this.rgb = hexToRgb(this.themeHex);
    this.transparentBg = Boolean(opts.transparentBg);
    this.centerYRatio = typeof opts.centerYRatio === 'number' ? opts.centerYRatio : 0.37;
    this.centerXRatio = typeof opts.centerXRatio === 'number' ? opts.centerXRatio : 0.5;
    this.scaleBoost = typeof opts.scaleBoost === 'number' ? opts.scaleBoost : 0.94;
    this.editorial = opts.editorial || null;

    this.running = false;
    this.lastFrame = 0;
    this.rotY = 0;
    this.orbitRotY = 0;
    this.rotX = this._defaultRotX(this.effect);
    this.scale = 1.0;
    this.targetScale = 1.0;
    this.ribbonAlpha = 1.0;
    this.state = 'formed'; // formed | scattered | focus
    this.scatterProgress = 0;
    this.salvoBoost = 0;

    // 照片系统（用户自定义照片数组 + 默认精绘节日微缩相片回退 + 点击放大相框灯箱）
    this.customPhotos = [];
    this.defaultPhotos = [];
    this.photoSlots = [];
    this.hitCards = [];
    this.zoomedPhoto = null; // { photoIdx, fromX, fromY, progress, closing }
    this.lightboxRect = null;

    this.points = [];
    this.bloomCores = [];
    this.ribbonCurves = [];
    this.groundRings = [];
    this.bgStars = [];
    this.snowflakes = [];
    this.fireworkRays = [];
    this.liveBursts = [];
    this.liveEmbers = [];
    this.candleAnchors = [];
    this.skyLanterns = [];
    this.apexPoint = { x: 0, y: -1, z: 0 };

    this.sprites = {};
    this._bakeSprites();
    this._bakeDefaultPhotos();
    this.seed();
  }

  setEditorial(editorial) {
    this.editorial = editorial || null;
  }

  _bakeSprites() {
    const { r, g, b } = this.rgb;
    const lr = Math.min(255, Math.round(r + (255 - r) * 0.56));
    const lg = Math.min(255, Math.round(g + (255 - g) * 0.56));
    const lb = Math.min(255, Math.round(b + (255 - b) * 0.56));

    // 1. 柔和体积底光（仅用于低透明内部氛围）
    const cBloom = makeOffscreen(64, 64);
    if (cBloom) {
      const ctx = cBloom.getContext('2d');
      const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255,255,255,0.92)');
      grad.addColorStop(0.24, `rgba(${lr},${lg},${lb},0.58)`);
      grad.addColorStop(0.56, `rgba(${r},${g},${b},0.16)`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
      this.sprites.bloom = cBloom;
    }

    // 2. 锐利晶莹星尘微粒（紧致高亮白核 + 清晰色边，彻底告别棉花团糊感！）
    const cPin = makeOffscreen(24, 24);
    if (cPin) {
      const ctx = cPin.getContext('2d');
      const grad = ctx.createRadialGradient(12, 12, 0, 12, 12, 12);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.22, 'rgba(255,255,255,0.92)');
      grad.addColorStop(0.42, `rgba(${lr},${lg},${lb},0.56)`);
      grad.addColorStop(0.72, `rgba(${r},${g},${b},0.12)`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 24, 24);
      this.sprites.pin = cPin;
    }

    // 3. 细腻星尘散点（冰湖星轨与飘雪）
    const cDust = makeOffscreen(24, 24);
    if (cDust) {
      const ctx = cDust.getContext('2d');
      const grad = ctx.createRadialGradient(12, 12, 0, 12, 12, 12);
      grad.addColorStop(0, 'rgba(255,255,255,0.95)');
      grad.addColorStop(0.32, `rgba(${lr},${lg},${lb},0.55)`);
      grad.addColorStop(0.70, `rgba(${r},${g},${b},0.10)`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 24, 24);
      this.sprites.dust = cDust;
    }

    // 4. 挂卡暖光外晕
    const cWarm = makeOffscreen(48, 48);
    if (cWarm) {
      const ctx = cWarm.getContext('2d');
      const grad = ctx.createRadialGradient(24, 24, 0, 24, 24, 24);
      grad.addColorStop(0, 'rgba(255,250,235,0.92)');
      grad.addColorStop(0.34, 'rgba(255,208,136,0.45)');
      grad.addColorStop(0.72, 'rgba(255,152,88,0.12)');
      grad.addColorStop(1, 'rgba(255,140,70,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 48, 48);
      this.sprites.warm = cWarm;
    }

    // 5. 160x160 针尖八芒星耀
    const cStar = makeOffscreen(160, 160);
    if (cStar) {
      const ctx = cStar.getContext('2d');
      const cx = 80, cy = 80;
      const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, 38);
      halo.addColorStop(0, 'rgba(255,255,255,1)');
      halo.addColorStop(0.30, `rgba(${lr},${lg},${lb},0.50)`);
      halo.addColorStop(0.65, `rgba(${r},${g},${b},0.12)`);
      halo.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, 160, 160);

      const drawSpike = (ang, len, halfW, alpha) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        const sg = ctx.createLinearGradient(-len, 0, len, 0);
        sg.addColorStop(0, 'rgba(255,255,255,0)');
        sg.addColorStop(0.42, `rgba(${lr},${lg},${lb},${alpha * 0.65})`);
        sg.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
        sg.addColorStop(0.58, `rgba(${lr},${lg},${lb},${alpha * 0.65})`);
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(-len, 0);
        ctx.quadraticCurveTo(0, -halfW, len, 0);
        ctx.quadraticCurveTo(0, halfW, -len, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };

      drawSpike(0, 74, 1.7, 1.0);
      drawSpike(Math.PI / 2, 76, 1.7, 1.0);
      drawSpike(Math.PI / 4, 44, 1.1, 0.78);
      drawSpike(-Math.PI / 4, 44, 1.1, 0.78);
      this.sprites.star = cStar;
    }

    // 6. 24K 香槟金双色点缀星粒（与主色交织呈现珠宝级双色调光彩，彻底告别单色塑料感！）
    const cGoldPin = makeOffscreen(24, 24);
    if (cGoldPin) {
      const ctx = cGoldPin.getContext('2d');
      const grad = ctx.createRadialGradient(12, 12, 0, 12, 12, 12);
      grad.addColorStop(0, 'rgba(255,254,244,1)');
      grad.addColorStop(0.24, 'rgba(255,232,164,0.92)');
      grad.addColorStop(0.52, 'rgba(245,186,82,0.44)');
      grad.addColorStop(1, 'rgba(245,168,58,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 24, 24);
      this.sprites.goldPin = cGoldPin;
    }

    // 7. 32x32 锐利四角星钻闪芒（点缀在造型最高光边缘，赋予珠宝/极光璀璨晶钻质感！）
    const cDiamond = makeOffscreen(32, 32);
    if (cDiamond) {
      const ctx = cDiamond.getContext('2d');
      const cx = 16, cy = 16;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 10);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.4, `rgba(${lr},${lg},${lb},0.55)`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = 'rgba(255,255,255,0.96)';
      ctx.beginPath();
      ctx.moveTo(cx, 1); ctx.quadraticCurveTo(cx + 1.4, cy - 1.4, 31, cy);
      ctx.quadraticCurveTo(cx + 1.4, cy + 1.4, cx, 31);
      ctx.quadraticCurveTo(cx - 1.4, cy + 1.4, 1, cy);
      ctx.quadraticCurveTo(cx - 1.4, cy - 1.4, cx, 1);
      ctx.closePath();
      ctx.fill();
      this.sprites.diamond = cDiamond;
    }
  }

  // 预烘焙 8 张精致微缩节日纪念相片（未上传用户照片时即刻呈现真实画作相卡，取代圆点）
  _bakeDefaultPhotos() {
    const cards = [
      { bg1: '#0C2545', bg2: '#23668E', accent: '#7CEAD4', label: '极光冬夜', kind: 'aurora' },
      { bg1: '#521116', bg2: '#A8261E', accent: '#FFD678', label: '花灯如昼', kind: 'lantern' },
      { bg1: '#141B3E', bg2: '#2B4C84', accent: '#FFF1BE', label: '月照沧海', kind: 'moon' },
      { bg1: '#3D1536', bg2: '#98356E', accent: '#FFE0A6', label: '生辰许愿', kind: 'cake' },
      { bg1: '#12122E', bg2: '#3B2064', accent: '#FFC964', label: '满城烟火', kind: 'burst' },
      { bg1: '#0D2624', bg2: '#1E5B52', accent: '#FFE4A0', label: '松雪木屋', kind: 'cabin' },
      { bg1: '#4C1A12', bg2: '#9E3C26', accent: '#FFE29C', label: '朱红礼匣', kind: 'gift' },
      { bg1: '#10213A', bg2: '#315482', accent: '#B8E4FF', label: '星河远山', kind: 'ridge' }
    ];
    this.defaultPhotos = [];
    for (const spec of cards) {
      const c = makeOffscreen(128, 128);
      if (!c) continue;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0, spec.bg1);
      g.addColorStop(1, spec.bg2);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);

      // 细微星点
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      for (let i = 0; i < 14; i++) {
        const sx = ((i * 47 + 13) % 116) + 6;
        const sy = ((i * 29 + 11) % 62) + 6;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3 === 0) ? 1.5 : 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      if (spec.kind === 'aurora') {
        const ag = ctx.createRadialGradient(78, 34, 4, 78, 34, 54);
        ag.addColorStop(0, 'rgba(116,255,218,0.85)');
        ag.addColorStop(0.55, 'rgba(152,96,245,0.35)');
        ag.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = ag;
        ctx.fillRect(0, 0, 128, 96);
        ctx.fillStyle = '#071528';
        ctx.beginPath();
        ctx.moveTo(0, 128); ctx.lineTo(0, 92); ctx.lineTo(44, 68); ctx.lineTo(84, 88); ctx.lineTo(128, 70); ctx.lineTo(128, 128);
        ctx.fill();
        ctx.fillStyle = '#E8FAFF';
        ctx.beginPath();
        ctx.moveTo(64, 42); ctx.lineTo(46, 98); ctx.lineTo(82, 98); ctx.closePath();
        ctx.fill();
      } else if (spec.kind === 'lantern') {
        ctx.fillStyle = '#E83226';
        ctx.beginPath();
        ctx.ellipse(64, 58, 28, 32, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFD982';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(64, 58, 15, 32, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#FFD982';
        ctx.fillRect(50, 23, 28, 7);
        ctx.fillRect(52, 87, 24, 6);
        ctx.fillRect(62, 93, 4, 20);
      } else if (spec.kind === 'moon') {
        ctx.fillStyle = '#FFF3C4';
        ctx.beginPath();
        ctx.arc(64, 50, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = spec.bg1;
        ctx.beginPath();
        ctx.arc(74, 44, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,244,200,0.28)';
        ctx.fillRect(28, 96, 72, 4);
        ctx.fillRect(40, 106, 48, 3);
      } else if (spec.kind === 'cake') {
        ctx.fillStyle = '#FFE4F0';
        ctx.fillRect(30, 74, 68, 30);
        ctx.fillStyle = '#FFC2DE';
        ctx.fillRect(42, 52, 44, 24);
        ctx.fillStyle = '#FFF5D8';
        ctx.fillRect(61, 32, 6, 20);
        ctx.fillStyle = '#FFB842';
        ctx.beginPath();
        ctx.ellipse(64, 26, 4.5, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (spec.kind === 'burst') {
        for (let k = 0; k < 16; k++) {
          const a = (k / 16) * Math.PI * 2;
          ctx.strokeStyle = k % 2 === 0 ? '#FFD772' : '#FF88A8';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(64, 56);
          ctx.lineTo(64 + Math.cos(a) * 34, 56 + Math.sin(a) * 34);
          ctx.stroke();
        }
        ctx.fillStyle = '#FFFDF5';
        ctx.beginPath(); ctx.arc(64, 56, 6, 0, Math.PI * 2); ctx.fill();
      } else if (spec.kind === 'cabin') {
        ctx.fillStyle = '#EEF6FF';
        ctx.beginPath(); ctx.ellipse(64, 114, 78, 28, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6A3A24';
        ctx.fillRect(40, 66, 48, 34);
        ctx.fillStyle = '#D8ECFF';
        ctx.beginPath(); ctx.moveTo(32, 68); ctx.lineTo(64, 42); ctx.lineTo(96, 68); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FFD574';
        ctx.fillRect(54, 76, 12, 12);
      } else if (spec.kind === 'gift') {
        ctx.fillStyle = '#D6342A';
        ctx.fillRect(34, 50, 60, 52);
        ctx.fillStyle = '#FFD878';
        ctx.fillRect(59, 50, 10, 52);
        ctx.fillRect(34, 71, 60, 9);
        ctx.strokeStyle = '#FFD878';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(54, 44, 10, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(74, 44, 10, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.fillStyle = '#0A1628';
        ctx.beginPath();
        ctx.moveTo(0, 128); ctx.lineTo(0, 88); ctx.lineTo(38, 54); ctx.lineTo(74, 78); ctx.lineTo(104, 46); ctx.lineTo(128, 72); ctx.lineTo(128, 128);
        ctx.fill();
        ctx.strokeStyle = '#B8E4FF';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(64, 34, 14, 0, Math.PI * 2); ctx.stroke();
      }

      this.defaultPhotos.push({ img: c, caption: spec.label, isDefault: true });
    }
  }

  getActivePhotoPool() {
    if (this.customPhotos.length > 0) return this.customPhotos;
    return this.defaultPhotos;
  }

  setPhotoImages(list) {
    this.customPhotos = (list || [])
      .filter((item) => item && item.img)
      .map((item, idx) => ({
        img: item.img,
        caption: item.caption || `纪念照片 ${idx + 1}`,
        url: item.url || '',
        isDefault: false
      }));
  }

  setPhotoImage(img) {
    if (!img) {
      this.customPhotos = [];
      return;
    }
    this.customPhotos = [{ img, caption: '专属纪念照片', isDefault: false }];
  }

  _defaultRotX(eff) {
    const map = { galaxy: 0.50, crown: 0.22, cake: 0.22, lotus: 0.26, whale: 0.16 };
    return map[eff] !== undefined ? map[eff] : 0.14;
  }

  setConfig(effect, themeOrHex) {
    this.effect = SCENE_ATMOSPHERE[effect] ? effect : 'tree';
    const atm = SCENE_ATMOSPHERE[this.effect];
    if (themeOrHex) {
      this.themeHex = themeOrHex.startsWith('#') ? themeOrHex : (THEME_COLOR_MAP[themeOrHex] || atm.defaultHex);
    } else {
      this.themeHex = atm.defaultHex;
    }
    this.rgb = hexToRgb(this.themeHex);
    this.rotY = 0;
    this.orbitRotY = 0;
    this.rotX = this._defaultRotX(this.effect);
    this.zoomedPhoto = null;
    this._bakeSprites();
    this.seed();
  }

  setThemeColor(hex) {
    if (!hex) return;
    this.themeHex = hex;
    this.rgb = hexToRgb(hex);
    this._bakeSprites();
  }

  setState(nextState) {
    const safe = ['formed', 'scattered', 'focus'].includes(nextState) ? nextState : 'formed';
    this.state = safe;
    if (safe === 'focus') {
      this.openPhoto(0, this.w * 0.5, this.h * 0.42);
    } else if (this.zoomedPhoto && !this.zoomedPhoto.closing) {
      this.zoomedPhoto.closing = true;
    }
    return this.state;
  }

  toggleScatter() {
    this.zoomedPhoto = null;
    this.state = this.state === 'formed' ? 'scattered' : 'formed';
    return this.state === 'scattered';
  }

  setScale(s) {
    const clamped = Math.max(0.55, Math.min(2.8, Number(s) || 1.0));
    this.targetScale = clamped;
    return Math.round(clamped * 100);
  }

  zoomBy(delta) {
    return this.setScale(this.targetScale + delta);
  }

  resetView() {
    this.targetScale = 1.0;
    this.rotY = 0;
    this.rotX = this._defaultRotX(this.effect);
    return 100;
  }

  rotateBy(dx, dy) {
    if (this.zoomedPhoto && !this.zoomedPhoto.closing) return;
    this.rotY += dx * 0.01;
    this.rotX = Math.max(-0.24, Math.min(0.64, this.rotX + dy * 0.006));
  }

  salvo() {
    this.salvoBoost = 1.0;
    if (this.effect === 'fireworks' && this.liveBursts && this.liveBursts.length) {
      // 点击齐放时立即点燃一枚中央金色主礼花升空
      const b = this.liveBursts[0];
      b.phase = 0.01;
      b.ox = (Math.random() - 0.5) * this.sc * 0.22;
      b.oy = -this.sc * 0.28;
      b.oz = (Math.random() - 0.5) * this.sc * 0.18;
      return;
    }
    if (this.effect !== 'moon' && this.effect !== 'nianshou' && this.effect !== 'butterfly') {
      this.rotY += 0.12;
    }
  }

  openPhoto(photoIdx, fromX, fromY) {
    const pool = this.getActivePhotoPool();
    if (!pool.length) return false;
    const safeIdx = ((photoIdx % pool.length) + pool.length) % pool.length;
    this.zoomedPhoto = {
      photoIdx: safeIdx,
      fromX: typeof fromX === 'number' ? fromX : this.w * 0.5,
      fromY: typeof fromY === 'number' ? fromY : this.h * 0.4,
      progress: 0.01,
      closing: false
    };
    return true;
  }

  closePhoto() {
    if (this.zoomedPhoto) this.zoomedPhoto.closing = true;
    if (this.state === 'focus') this.state = 'formed';
  }

  // 点击画布处理：命中 3D 照片挂卡 -> 平滑放大；灯箱态支持左右切图/关闭；空白处 -> 闪烁星芒
  handleTap(x, y) {
    const pool = this.getActivePhotoPool();

    // 1. 当前处于照片放大灯箱态
    if (this.zoomedPhoto && !this.zoomedPhoto.closing && this.lightboxRect) {
      const lb = this.lightboxRect;
      // 点击底部关闭按钮或卡片外部 -> 关闭灯箱
      const hitClose = Math.hypot(x - lb.closeX, y - lb.closeY) <= 28;
      const inCard = x >= lb.x && x <= lb.x + lb.w && y >= lb.y && y <= lb.y + lb.h;
      if (hitClose || !inCard) {
        this.closePhoto();
        return { action: 'close' };
      }
      // 点击卡片左/右边缘 -> 切换上一张/下一张照片
      if (pool.length > 1) {
        if (x < lb.x + lb.w * 0.34) {
          this.zoomedPhoto.photoIdx = (this.zoomedPhoto.photoIdx - 1 + pool.length) % pool.length;
          return { action: 'switch', photoIdx: this.zoomedPhoto.photoIdx };
        }
        if (x > lb.x + lb.w * 0.66) {
          this.zoomedPhoto.photoIdx = (this.zoomedPhoto.photoIdx + 1) % pool.length;
          return { action: 'switch', photoIdx: this.zoomedPhoto.photoIdx };
        }
      }
      return { action: 'preview', photoIdx: this.zoomedPhoto.photoIdx, photo: pool[this.zoomedPhoto.photoIdx] };
    }

    // 2. 从前景到背景检测命中的 3D 照片挂卡（给足手指友好 12px 命中缓冲）
    const pad = 12;
    for (let i = 0; i < this.hitCards.length; i++) {
      const hc = this.hitCards[i];
      if (
        x >= hc.cx - hc.halfW - pad &&
        x <= hc.cx + hc.halfW + pad &&
        y >= hc.cy - hc.halfH - pad &&
        y <= hc.cy + hc.halfH + pad
      ) {
        this.openPhoto(hc.photoIdx, hc.cx, hc.cy);
        return { action: 'open', photoIdx: hc.photoIdx, photo: pool[hc.photoIdx % Math.max(1, pool.length)] };
      }
    }

    // 3. 轻点空白处触发星耀闪光，不误炸整个造型
    this.salvo();
    return { action: 'salvo' };
  }

  seed() {
    this.points = [];
    this.bloomCores = [];
    this.photoSlots = [];
    this.ribbonCurves = [];
    this.groundRings = [];
    this.bgStars = [];
    this.snowflakes = [];
    this.fireworkRays = [];
    this.liveBursts = [];
    this.liveEmbers = [];
    this.candleAnchors = [];
    this.skyLanterns = [];
    this.ribbonAlpha = 1.0;

    const sc = Math.min(this.w, this.h) * 0.34 * this.scaleBoost;
    this.sc = sc;
    const eff = this.effect;

    const pushPoint = (tx, ty, tz, r, bright, isWhiteCore = false, wingSide = 0, extra = null) => {
      const sr = sc * (1.4 + Math.random() * 2.1);
      const sa = Math.random() * Math.PI * 2;
      const sp = Math.acos(2 * Math.random() - 1);
      const roll = Math.random();
      const pt = {
        tx, ty, tz,
        sx: sr * Math.sin(sp) * Math.cos(sa),
        sy: sr * Math.cos(sp) * 0.78,
        sz: sr * Math.sin(sp) * Math.sin(sa),
        r,
        bright,
        core: isWhiteCore,
        goldAccent: isWhiteCore && roll < 0.24,
        glint: isWhiteCore && roll > 0.90,
        wingSide,
        phase: Math.random() * Math.PI * 2
      };
      if (extra) Object.assign(pt, extra);
      this.points.push(pt);
    };

    if (eff === 'tree') {
      this.apexPoint = { x: 0, y: -sc * 1.15, z: 0 };

      // 1. 克制的内部柔光（不糊边缘，凸显 7 层松枝剪影）
      for (let i = 0; i < 28; i++) {
        const t = 0.12 + (i / 27) * 0.82;
        const rad = t * sc * 0.36 * Math.random();
        const ang = Math.random() * Math.PI * 2;
        this.bloomCores.push({
          tx: Math.cos(ang) * rad,
          ty: -sc * 0.94 + t * sc * 1.84,
          tz: Math.sin(ang) * rad,
          size: sc * (0.18 + t * 0.16),
          alpha: 0.14 + (1 - t) * 0.10,
          phase: i * 0.7
        });
      }

      // 2. 2,300 颗高密度清晰松针粒子（沿 7 层松枝外沿密布 + 树干粒子，饱满不空洞）
      const tiers = 7;
      for (let i = 0; i < 2180; i++) {
        const tierIdx = Math.floor(Math.pow(Math.random(), 0.78) * tiers);
        const uTier = Math.random(); // 0=该层顶部, 1=该层伞裙外缘
        const tGlobal = (tierIdx + uTier * 0.96) / tiers;
        const ang = Math.random() * Math.PI * 2;
        const lobe = 0.84 + 0.16 * Math.sin(ang * 8 + tierIdx * 1.4);
        const tierMaxR = (0.14 + (tierIdx + 1) / tiers * 0.98) * sc;
        const tierMinR = (0.04 + tierIdx / tiers * 0.50) * sc;
        // 外壳高密填充 + 清晰边沿裙摆
        const shellBias = Math.random() < 0.62 ? (0.86 + Math.random() * 0.15) : (0.35 + Math.random() * 0.55);
        const rad = (tierMinR + (tierMaxR - tierMinR) * Math.pow(uTier, 0.85)) * lobe * shellBias;
        const tyTop = -sc * 1.00 + (tierIdx / tiers) * sc * 1.80;
        const ty = tyTop + uTier * (sc * 1.98 / tiers) + (uTier > 0.82 ? Math.pow(uTier - 0.82, 1.5) * 18 : 0);
        const isEdge = shellBias > 0.86 && uTier > 0.74;
        pushPoint(
          Math.cos(ang) * rad,
          ty,
          Math.sin(ang) * rad,
          isEdge ? (1.45 + Math.random() * 1.35) : (0.95 + Math.random() * 1.15),
          isEdge ? 0.98 : (0.64 + Math.random() * 0.30),
          isEdge
        );
      }
      // 树干星尘（强化圣诞树辨识度）
      for (let i = 0; i < 120; i++) {
        const ang = Math.random() * Math.PI * 2;
        const rr = sc * (0.06 + Math.random() * 0.08);
        const ty = sc * 0.88 + Math.random() * sc * 0.24;
        pushPoint(Math.cos(ang) * rr, ty, Math.sin(ang) * rr, 1.15 + Math.random() * 0.8, 0.78, false);
      }

      // 3. 12 张挂在松枝外沿的可点击放大照片卡（彻底替换圆点！）
      for (let i = 0; i < 12; i++) {
        const t = 0.24 + (i / 11) * 0.66;
        const ang = i * 2.39996 + 0.35;
        const rad = (0.14 + t * 0.98) * sc * 1.02;
        this.photoSlots.push({
          tx: Math.cos(ang) * rad,
          ty: -sc * 0.92 + t * sc * 1.82,
          tz: Math.sin(ang) * rad,
          size: 19,
          photoIdx: i,
          phase: i * 0.9
        });
      }

      // 4. 贴枝紧绕的 3D 激光螺旋丝带（6 圈）
      const curve = [];
      const steps = 250;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const ang = u * Math.PI * 2 * 6.0 - 0.5;
        const bottomFlare = u > 0.84 ? Math.pow((u - 0.84) / 0.16, 1.8) * sc * 0.30 : 0;
        const rad = 5 + Math.pow(u, 0.94) * sc * 1.12 + bottomFlare;
        curve.push({ x: Math.cos(ang) * rad, y: -sc * 0.96 + u * sc * 2.02, z: Math.sin(ang) * rad, u });
      }
      this.ribbonCurves.push(curve);

    } else if (eff === 'nianshou') {
      // 重檐飞檐朱门 + 正中饱满六棱红金大宫灯与流苏（一眼立辨春节朱门宫灯！）
      this.apexPoint = { x: 0, y: -sc * 1.14, z: 0 };
      this.ribbonAlpha = 0.68;

      // 轻柔内部宫灯暖光
      for (let i = 0; i < 14; i++) {
        this.bloomCores.push({
          tx: (Math.random() - 0.5) * sc * 0.24,
          ty: sc * 0.04 + (Math.random() - 0.5) * sc * 0.32,
          tz: sc * 0.06,
          size: sc * 0.26,
          alpha: 0.16,
          phase: i * 0.8
        });
      }

      // 1. 牌楼双层飞檐 + 匾额横梁 + 双朱柱（1,150 颗紧致建筑轮廓星尘）
      for (let i = 0; i < 1150; i++) {
        const p = Math.random();
        let tx = 0, ty = 0, tz = 0, isCore = false;
        if (p < 0.28) {
          // 上层大飞檐
          const rx = (Math.random() * 2 - 1) * sc * 1.22;
          const lift = Math.pow(Math.abs(rx) / (sc * 1.22), 2.0) * sc * 0.30;
          tx = rx;
          ty = -sc * 0.86 - lift + (Math.random() - 0.5) * 8;
          tz = -sc * 0.14 + (Math.random() - 0.5) * 14;
          isCore = true;
        } else if (p < 0.44) {
          // 下层飞檐与匾额横梁
          const rx = (Math.random() * 2 - 1) * sc * 0.94;
          const lift = Math.pow(Math.abs(rx) / (sc * 0.94), 2.1) * sc * 0.14;
          tx = rx;
          ty = -sc * 0.58 - lift + (Math.random() - 0.5) * 7;
          tz = -sc * 0.12 + (Math.random() - 0.5) * 12;
          isCore = true;
        } else {
          // 左右清晰朱柱 + 柱础底座
          const side = Math.random() < 0.5 ? -1 : 1;
          const u = Math.random(), v = Math.random();
          const isBase = v > 0.92;
          tx = side * (sc * 0.82 + (u - 0.5) * sc * (isBase ? 0.24 : 0.14));
          ty = -sc * 0.80 + v * sc * 1.80;
          tz = -sc * 0.12 + (Math.random() - 0.5) * sc * 0.14;
          isCore = Math.abs(u - 0.5) > 0.30 || isBase;
        }
        pushPoint(tx, ty, tz, isCore ? 1.55 : 1.15, isCore ? 0.96 : 0.72, isCore);
      }

      // 2. 正中悬垂六棱红金大宫灯 + 金顶金底 + 垂坠流苏（1,050 颗带实时物理摇曳标记的宫灯星尘）
      for (let i = 0; i < 1050; i++) {
        const p = Math.random();
        if (p < 0.14) {
          // 吊绳与上下金灯盖
          const isTop = p < 0.08;
          const a = Math.random() * Math.PI * 2;
          const rr = sc * (0.04 + Math.random() * 0.19);
          pushPoint(Math.cos(a) * rr, isTop ? (-sc * 0.36 + (Math.random() - 0.5) * 8) : (sc * 0.40 + (Math.random() - 0.5) * 8), sc * 0.08 + Math.sin(a) * rr, 1.5, 0.98, true, 0, { lanternPart: 1 });
        } else if (p < 0.84) {
          // 饱满 3D 宫灯灯身 + 6 条高亮灯骨经线
          const isRib = Math.random() < 0.42;
          const v = Math.random(); // 0=顶, 1=底
          const phi = v * Math.PI;
          const ang = isRib ? (Math.floor(Math.random() * 6) / 6) * Math.PI * 2 : Math.random() * Math.PI * 2;
          const rBody = Math.sin(phi) * sc * 0.44;
          const tx = Math.cos(ang) * rBody;
          const ty = sc * 0.02 - Math.cos(phi) * sc * 0.38;
          const tz = sc * 0.08 + Math.sin(ang) * rBody;
          pushPoint(tx, ty, tz, isRib ? 1.75 : 1.2, isRib ? 1.0 : 0.76, isRib, 0, { lanternPart: 1 });
        } else {
          // 垂坠金色长流苏（带滞后二次摆动物理）
          const v = Math.random();
          const a = Math.random() * Math.PI * 2;
          const spread = sc * (0.025 + v * 0.09);
          pushPoint(Math.cos(a) * spread, sc * 0.44 + v * sc * 0.44, sc * 0.08 + Math.sin(a) * spread, 1.25, 0.86 - v * 0.25, v < 0.25, 0, { lanternPart: 2, tasselV: v });
        }
      }

      // 3. 8 张挂在檐角与朱柱两侧的可点击放大照片卡
      for (let i = 0; i < 8; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const tier = Math.floor(i / 2);
        this.photoSlots.push({
          tx: side * sc * (tier === 0 ? 1.12 : 0.86),
          ty: tier === 0 ? -sc * 0.92 : (-sc * 0.36 + (tier - 1) * sc * 0.48),
          tz: sc * 0.18,
          size: 20,
          photoIdx: i,
          phase: i * 0.9
        });
      }

      // 4. 外绕双柱的舒展鎏金祥云丝带
      for (let arm = 0; arm < 2; arm++) {
        const curve = [];
        const off = arm * Math.PI + 0.35;
        for (let i = 0; i <= 150; i++) {
          const u = i / 150;
          const ang = off + u * Math.PI * 2 * 1.4;
          const rad = sc * (1.06 + Math.sin(u * Math.PI) * 0.22);
          curve.push({ x: Math.cos(ang) * rad, y: -sc * 0.66 + u * sc * 1.56, z: Math.sin(ang) * rad, u });
        }
        this.ribbonCurves.push(curve);
      }

    } else if (eff === 'cake') {
      this.apexPoint = { x: 0, y: -sc * 1.06, z: 0 };
      this.ribbonAlpha = 0.78;

      for (let i = 0; i < 20; i++) {
        const tier = i % 3;
        const rad = sc * (tier === 0 ? 0.56 : (tier === 1 ? 0.38 : 0.22)) * Math.random();
        const ang = Math.random() * Math.PI * 2;
        const ty = tier === 0 ? sc * 0.56 : (tier === 1 ? sc * 0.06 : -sc * 0.36);
        this.bloomCores.push({ tx: Math.cos(ang) * rad, ty, tz: Math.sin(ang) * rad, size: sc * 0.20, alpha: 0.14, phase: i });
      }

      // 2,200 颗清晰三层蛋糕粒子（密实外壁 + 清晰奶油波浪裙边 + 5 支竖直蜡烛与烛火）
      const tierDefs = [
        { rad: sc * 0.96, y0: sc * 0.28, y1: sc * 0.92, count: 900 },
        { rad: sc * 0.69, y0: -sc * 0.18, y1: sc * 0.28, count: 650 },
        { rad: sc * 0.43, y0: -sc * 0.56, y1: -sc * 0.18, count: 440 }
      ];
      for (const td of tierDefs) {
        for (let i = 0; i < td.count; i++) {
          const ang = Math.random() * Math.PI * 2;
          const mode = Math.random();
          if (mode < 0.34) {
            // 清晰奶油波浪淋面顶边
            const drip = Math.sin(ang * 12) * 7 + 5;
            pushPoint(Math.cos(ang) * td.rad, td.y0 + Math.max(0, drip * Math.random()), Math.sin(ang) * td.rad, 1.65, 1.0, true);
          } else if (mode < 0.56) {
            // 顶部圆面糖霜铺满
            const rr = td.rad * Math.sqrt(Math.random());
            pushPoint(Math.cos(ang) * rr, td.y0, Math.sin(ang) * rr, 1.2, 0.78, rr > td.rad * 0.88);
          } else {
            // 圆柱立面密实外壳
            const rr = td.rad * (0.94 + Math.random() * 0.06);
            const ty = td.y0 + Math.random() * (td.y1 - td.y0);
            const isBaseRim = ty > td.y1 - 6;
            pushPoint(Math.cos(ang) * rr, ty, Math.sin(ang) * rr, isBaseRim ? 1.6 : 1.15, isBaseRim ? 0.96 : 0.74, isBaseRim);
          }
        }
      }
      // 5 支清晰立柱蜡烛（动态火焰与上升火星由 liveEmbers + 实时火焰系统逐帧燃烧驱动！）
      this.candleAnchors = [];
      for (let ci = 0; ci < 5; ci++) {
        const ca = (ci / 5) * Math.PI * 2;
        const cr = ci === 0 ? 0 : sc * 0.25;
        const cx0 = Math.cos(ca) * cr, cz0 = Math.sin(ca) * cr;
        this.candleAnchors.push({ x: cx0, y: -sc * 0.89, z: cz0, idx: ci });
        for (let s = 0; s < 30; s++) {
          const u = s / 29;
          pushPoint(cx0 + (Math.random() - 0.5) * 4, -sc * 0.56 - u * sc * 0.32, cz0 + (Math.random() - 0.5) * 4, 1.55, 0.96, true);
        }
        // 蜡烛动态燃焰热粒子（随火焰实时摇曳、拉伸、向上跃动）
        for (let f = 0; f < 22; f++) {
          const u = f / 21;
          pushPoint(cx0, -sc * 0.90 - u * sc * 0.16, cz0, 1.5 + (1 - u) * 0.9, 1.0, true, 0, {
            candleIdx: ci,
            flameU: u,
            cx0,
            cz0
          });
        }
      }

      // 10 张环绕蛋糕双层的可点击放大照片卡
      for (let i = 0; i < 10; i++) {
        const tier = i < 6 ? 0 : 1;
        const ang = tier === 0 ? (i / 6) * Math.PI * 2 : ((i - 6) / 4) * Math.PI * 2 + 0.4;
        const rr = sc * (tier === 0 ? 1.04 : 0.78);
        this.photoSlots.push({
          tx: Math.cos(ang) * rr,
          ty: tier === 0 ? sc * 0.58 : sc * 0.04,
          tz: Math.sin(ang) * rr,
          size: 19,
          photoIdx: i,
          phase: i * 1.1
        });
      }

      const curve = [];
      for (let i = 0; i <= 190; i++) {
        const u = i / 190;
        const ang = u * Math.PI * 2 * 3.4;
        const rad = sc * (0.48 + u * 0.68);
        curve.push({ x: Math.cos(ang) * rad, y: -sc * 0.60 + u * sc * 1.56, z: Math.sin(ang) * rad, u });
      }
      this.ribbonCurves.push(curve);

    } else if (eff === 'moon') {
      // 「星月相依」：实心饱满新月 + 锐利内外月牙双亮边 + 怀抱八芒星
      this.apexPoint = { x: sc * 0.32, y: -sc * 0.24, z: sc * 0.06 };
      this.ribbonAlpha = 0.52;

      for (let i = 0; i < 24; i++) {
        const u = i / 23;
        const a = 0.92 + u * 3.68;
        const rel = (a - 2.76) / 1.84;
        const rr = sc * (0.64 + 0.18 * rel * rel);
        this.bloomCores.push({
          tx: Math.cos(a) * rr - sc * 0.08,
          ty: Math.sin(a) * rr - sc * 0.06,
          tz: (Math.random() - 0.5) * 10,
          size: sc * (0.22 - 0.06 * Math.abs(rel)),
          alpha: 0.15,
          phase: i * 0.6
        });
      }

      // 1,850 颗高密度新月粒子（外弧 + 内凹弧锐利双亮边 + 密实月面无空洞）
      let placed = 0, guard = 0;
      while (placed < 1680 && guard < 18000) {
        guard++;
        const x = (Math.random() * 2 - 1) * sc * 0.96;
        const y = (Math.random() * 2 - 1) * sc * 0.96;
        const dOuter = Math.hypot(x, y);
        const dInner = Math.hypot(x - sc * 0.36, y + sc * 0.15);
        if (dOuter <= sc * 0.92 && dInner >= sc * 0.68) {
          const edgeBoost = (dOuter > sc * 0.84 || dInner < sc * 0.74);
          const z = (Math.random() * 2 - 1) * sc * 0.18 * (1 - dOuter / (sc * 1.15));
          pushPoint(x - sc * 0.08, y - sc * 0.06, z, edgeBoost ? (1.55 + Math.random() * 1.2) : (1.05 + Math.random() * 1.15), edgeBoost ? 1.0 : 0.78, edgeBoost);
          placed++;
        }
      }
      // 轨道伴随微光尘
      for (let i = 0; i < 180; i++) {
        const a = Math.random() * Math.PI * 2;
        const rad = sc * (1.06 + Math.random() * 0.24);
        pushPoint(Math.cos(a) * rad, Math.sin(a) * rad * 0.30, Math.sin(a) * rad * 0.86, 1.0 + Math.random() * 1.0, 0.56, false);
      }

      // 8 张沿月牙外脊与星轨悬挂的可点击放大照片卡
      for (let i = 0; i < 8; i++) {
        const u = i / 7;
        const ang = 1.05 + u * 3.40;
        const rel = (ang - 2.76) / 1.84;
        const rr = sc * (0.76 + 0.14 * rel * rel);
        this.photoSlots.push({
          tx: Math.cos(ang) * rr - sc * 0.08,
          ty: Math.sin(ang) * rr - sc * 0.06,
          tz: sc * 0.20,
          size: 19,
          photoIdx: i,
          phase: i
        });
      }

      const curve = [];
      const tilt = 0.38;
      const rad = sc * 1.18;
      for (let i = 0; i <= 180; i++) {
        const u = i / 180;
        const a = u * Math.PI * 2;
        const x = Math.cos(a) * rad;
        const z = Math.sin(a) * rad;
        curve.push({ x, y: x * Math.sin(tilt) + z * 0.18, z, u });
      }
      this.ribbonCurves.push(curve);

    } else if (eff === 'rose') {
      // 玫瑰星云：多层螺旋 3D 玫瑰花瓣 + 翡翠弧形花茎双叶 + 琉璃星罩 + 10 张挂拍照片卡
      this.apexPoint = { x: 0, y: -sc * 0.56, z: 0 };
      this.ribbonAlpha = 0.80;

      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const rr = sc * (0.14 + (i % 3) * 0.14);
        this.bloomCores.push({
          tx: Math.cos(a) * rr,
          ty: -sc * 0.36 + (i % 3) * sc * 0.08,
          tz: Math.sin(a) * rr,
          size: sc * 0.24,
          alpha: 0.16,
          phase: i * 0.7
        });
      }

      // 1. 28 片斐波那契螺旋 3D 玫瑰花瓣（内紧外展、瓣沿微卷高光）
      const petalCount = 28;
      for (let pi = 0; pi < petalCount; pi++) {
        const ringT = pi / (petalCount - 1); // 0=花心, 1=外瓣
        const baseAng = pi * 2.3999632;
        const baseRad = sc * (0.09 + Math.pow(ringT, 0.85) * 0.56);
        const tiltOut = 0.24 + ringT * 0.92;
        const pH = sc * (0.30 + ringT * 0.26);
        const pW = sc * (0.20 + ringT * 0.22);
        const ptsPerPetal = 62;
        for (let j = 0; j < ptsPerPetal; j++) {
          const u = Math.random(); // 0=瓣根, 1=瓣尖
          const v = (Math.random() * 2 - 1); // -1..1 左右宽度
          const widthEnv = Math.sin(Math.pow(u, 0.72) * Math.PI);
          const isRim = u > 0.82 || Math.abs(v) > 0.82;
          const localW = v * pW * widthEnv;
          const curl = u > 0.72 ? Math.pow((u - 0.72) / 0.28, 2) * sc * 0.10 * (0.4 + ringT) : 0;
          const radial = baseRad + u * pH * Math.sin(tiltOut) + curl;
          const y = -sc * 0.14 - u * pH * Math.cos(tiltOut) + Math.pow(Math.abs(v), 2) * sc * 0.05 + ringT * sc * 0.12;
          const ang = baseAng + (localW / Math.max(radial, sc * 0.14));
          pushPoint(
            Math.cos(ang) * radial,
            y,
            Math.sin(ang) * radial,
            isRim ? (1.65 + Math.random() * 0.85) : (1.05 + Math.random() * 0.9),
            isRim ? 1.0 : (0.64 + ringT * 0.24),
            isRim,
            0,
            { bloomFactor: (0.25 + ringT * 0.75) * u, petalAng: ang }
          );
        }
      }

      // 2. 优美 S 形翡翠花茎 + 2 片立体锯齿玫瑰叶
      for (let i = 0; i < 160; i++) {
        const u = i / 159;
        const sx = Math.sin(u * Math.PI * 1.15) * sc * 0.08;
        const sy = sc * 0.04 + u * sc * 1.02;
        const sz = Math.cos(u * Math.PI) * sc * 0.04;
        pushPoint(sx + (Math.random() - 0.5) * 6, sy, sz + (Math.random() - 0.5) * 6, 1.35, 0.86, u < 0.15);
      }
      for (const side of [-1, 1]) {
        const ly0 = side < 0 ? sc * 0.42 : sc * 0.62;
        for (let i = 0; i < 95; i++) {
          const u = Math.random();
          const v = (Math.random() * 2 - 1);
          const wEnv = Math.sin(u * Math.PI);
          const lx = side * (sc * 0.06 + u * sc * 0.46);
          const ly = ly0 - u * sc * 0.16 + v * sc * 0.11 * wEnv;
          const lz = sc * 0.04 + v * sc * 0.08 * wEnv;
          const isEdge = Math.abs(v) > 0.78 || Math.abs(v) < 0.08;
          pushPoint(lx, ly, lz, isEdge ? 1.5 : 1.05, isEdge ? 0.95 : 0.72, isEdge);
        }
      }

      // 3. 10 张环绕玫瑰星罩的可点击放大照片卡
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2 + 0.2;
        const u = i / 9;
        const rr = sc * (0.94 + Math.sin(u * Math.PI) * 0.14);
        this.photoSlots.push({
          tx: Math.cos(ang) * rr,
          ty: -sc * 0.58 + u * sc * 1.34,
          tz: Math.sin(ang) * rr,
          size: 19,
          photoIdx: i,
          phase: i * 0.85
        });
      }

      // 4. 双螺旋缠绕玫瑰金丝带
      for (let arm = 0; arm < 2; arm++) {
        const curve = [];
        const off = arm * Math.PI;
        for (let i = 0; i <= 180; i++) {
          const u = i / 180;
          const ang = off + u * Math.PI * 2 * 2.5;
          const rad = sc * (0.82 + Math.sin(u * Math.PI) * 0.28);
          curve.push({ x: Math.cos(ang) * rad, y: -sc * 0.74 + u * sc * 1.72, z: Math.sin(ang) * rad, u });
        }
        this.ribbonCurves.push(curve);
      }

    } else if (eff === 'butterfly') {
      // 蝶梦星河：对称 3D 幻紫星蝶双翼（tick 中自带 3D 实时扇动物理！）+ 蝶翼脉络 + 触角 + 8 张照片卡
      this.apexPoint = { x: 0, y: -sc * 0.28, z: sc * 0.06 };
      this.ribbonAlpha = 0.76;

      for (let i = 0; i < 16; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        this.bloomCores.push({
          tx: side * sc * (0.28 + (i % 4) * 0.14),
          ty: -sc * 0.16 + ((i % 3) - 1) * sc * 0.22,
          tz: 0,
          size: sc * 0.25,
          alpha: 0.14,
          phase: i * 0.7
        });
      }

      // 蝴蝶双翼极坐标轮廓（左翼 wingSide=-1, 右翼 wingSide=+1）
      const wingContour = (t, isUpper) => {
        if (isUpper) {
          // 舒展上扬前翅
          const x = sc * (0.08 + Math.sin(t) * 1.08 * (0.72 + 0.28 * Math.sin(t * 2)));
          const y = -sc * (0.04 + Math.sin(t) * 0.88 * Math.cos(t * 0.62)) - sc * 0.06;
          return { x, y };
        }
        // 圆润扇形后翅 + 凤尾燕尾
        const tail = Math.exp(-Math.pow((t - 2.08) * 5.2, 2)) * sc * 0.28;
        const x = sc * (0.06 + Math.sin(t) * 0.72) + tail * 0.35;
        const y = sc * (0.08 + Math.pow(Math.sin(t * 0.85), 1.2) * 0.76) + tail;
        return { x, y };
      };

      for (const side of [-1, 1]) {
        // 上下双翼星尘填充 + 高亮翼缘与辐射翅脉
        for (let i = 0; i < 960; i++) {
          const isUpper = i < 580;
          const t = 0.06 + Math.random() * (Math.PI - 0.12);
          const c = wingContour(t, isUpper);
          const isEdge = Math.random() < 0.38;
          const isVein = !isEdge && Math.random() < 0.24;
          const f = isEdge ? (0.93 + Math.random() * 0.08) : (0.14 + Math.pow(Math.random(), 0.72) * 0.82);
          const tx = side * c.x * f;
          const ty = c.y * f + (isUpper ? -sc * 0.04 : sc * 0.04);
          const tz = (Math.random() - 0.5) * sc * 0.06 + Math.sin(f * Math.PI) * sc * 0.05;
          pushPoint(tx, ty, tz, isEdge ? 1.65 : (isVein ? 1.45 : 1.05), isEdge ? 1.0 : (isVein ? 0.92 : 0.68), isEdge || isVein, side);
        }
        // 翼面华丽眼斑（ocelli）
        const eyeX = side * sc * 0.64, eyeY = -sc * 0.36;
        for (let i = 0; i < 42; i++) {
          const a = (i / 42) * Math.PI * 2;
          const rr = sc * (0.08 + (i % 2) * 0.05);
          pushPoint(eyeX + Math.cos(a) * rr, eyeY + Math.sin(a) * rr, sc * 0.04, 1.7, 1.0, true, side);
        }
        // 纤细弧形金色触角
        for (let i = 0; i < 24; i++) {
          const u = i / 23;
          const ax = side * (sc * 0.03 + Math.pow(u, 1.35) * sc * 0.24);
          const ay = -sc * 0.32 - u * sc * 0.42 + Math.pow(u, 3) * sc * 0.08;
          pushPoint(ax, ay, sc * 0.04, u > 0.85 ? 2.0 : 1.3, 0.96, true, 0);
        }
      }
      // 蝶身胸腹星光轴
      for (let i = 0; i < 120; i++) {
        const u = i / 119;
        const wBody = Math.sin(u * Math.PI) * sc * 0.055;
        const a = Math.random() * Math.PI * 2;
        pushPoint(Math.cos(a) * wBody, -sc * 0.34 + u * sc * 0.94, Math.sin(a) * wBody, 1.45, 0.95, true, 0);
      }

      // 8 张沿星蝶飞舞光轨分布的可点击照片卡
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + 0.38;
        const rr = sc * 1.12;
        this.photoSlots.push({
          tx: Math.cos(ang) * rr,
          ty: Math.sin(ang * 2) * sc * 0.34 - sc * 0.04,
          tz: Math.sin(ang) * rr * 0.65,
          size: 19,
          photoIdx: i,
          phase: i * 0.9
        });
      }

      // ∞ 形流光蝶舞轨迹丝带
      const curve = [];
      for (let i = 0; i <= 200; i++) {
        const u = i / 200;
        const a = u * Math.PI * 2;
        curve.push({
          x: Math.sin(a) * sc * 1.24,
          y: Math.sin(a * 2) * sc * 0.42 - sc * 0.06,
          z: Math.cos(a) * sc * 0.72,
          u
        });
      }
      this.ribbonCurves.push(curve);

    } else if (eff === 'koi') {
      // 锦鲤跃星：太极双锦鲤立体游动曲面 + 流光莲纹涟漪 + 升腾金泡 + 10 张照片卡
      this.apexPoint = { x: 0, y: -sc * 0.14, z: 0 };
      this.ribbonAlpha = 0.82;

      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        this.bloomCores.push({
          tx: Math.cos(a) * sc * 0.56,
          ty: Math.sin(a) * sc * 0.22 - sc * 0.04,
          tz: Math.sin(a) * sc * 0.56,
          size: sc * 0.24,
          alpha: 0.14,
          phase: i * 0.6
        });
      }

      // 2 条首尾相追的 3D 太极游动锦鲤（每条 950 颗鱼身+丝纱尾鳍+胸鳍星尘）
      for (let fi = 0; fi < 2; fi++) {
        const baseAng = fi * Math.PI;
        const yOff = fi === 0 ? -sc * 0.16 : sc * 0.12;
        for (let i = 0; i < 950; i++) {
          const u = Math.random(); // 0=鱼嘴, 0.55=鱼腹, 1.0=长纱尾尖
          const arcSpan = 2.25;
          const theta = baseAng + u * arcSpan;
          const isTail = u > 0.66;
          // 饱满流线鱼身宽度 + 扇形飘逸双尾鳍
          const bodyProfile = isTail
            ? (0.04 + Math.pow((u - 0.66) / 0.34, 1.25) * 0.28)
            : Math.sin(Math.pow(u / 0.66, 0.72) * Math.PI) * 0.21;
          const wave = Math.sin(u * 8.5 + fi * Math.PI) * sc * 0.045 * u;
          const rTrack = sc * 0.64 + wave;
          const crossA = Math.random() * Math.PI * 2;
          const rCross = sc * bodyProfile * (Math.random() < 0.58 ? (0.84 + Math.random() * 0.16) : Math.random());
          const radial = rTrack + Math.cos(crossA) * rCross;
          const vy = yOff + Math.sin(theta * 2) * sc * 0.12 + (isTail
            ? (Math.sin(crossA * 2) * rCross * 1.15)
            : (Math.sin(crossA) * rCross * 0.76));
          const isHighlight = isTail || Math.abs(Math.sin(crossA)) > 0.78 || u < 0.08;
          pushPoint(
            Math.cos(theta) * radial,
            vy,
            Math.sin(theta) * radial,
            isTail ? (1.4 + Math.random() * 0.9) : (isHighlight ? 1.55 : 1.08),
            isHighlight ? 0.98 : 0.74,
            isHighlight,
            0,
            { koiFish: fi + 1, koiU: u, koiTheta: theta, koiRadOff: radial - sc * 0.64, koiYOff: vy - (yOff + Math.sin(theta * 2) * sc * 0.12), koiBaseY: yOff }
          );
        }
      }
      // 升腾金箔气泡与莲心微光
      for (let i = 0; i < 220; i++) {
        const a = Math.random() * Math.PI * 2;
        const rr = sc * (0.12 + Math.random() * 0.95);
        pushPoint(Math.cos(a) * rr, -sc * 0.72 + Math.random() * sc * 1.48, Math.sin(a) * rr, 1.2 + Math.random() * 1.1, 0.78, Math.random() < 0.35);
      }

      // 10 张环绕双鲤金池的可点击放大照片卡
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        const rr = sc * 1.06;
        this.photoSlots.push({
          tx: Math.cos(ang) * rr,
          ty: Math.sin(ang * 2) * sc * 0.28 - sc * 0.04,
          tz: Math.sin(ang) * rr,
          size: 19,
          photoIdx: i,
          phase: i * 0.8
        });
      }

      // 双水波流光环带
      for (let arm = 0; arm < 2; arm++) {
        const curve = [];
        const off = arm * Math.PI;
        for (let i = 0; i <= 180; i++) {
          const u = i / 180;
          const a = off + u * Math.PI * 2 * 1.6;
          const rad = sc * (0.86 + Math.sin(u * Math.PI) * 0.24);
          curve.push({ x: Math.cos(a) * rad, y: Math.sin(a * 2) * sc * 0.22 + (arm === 0 ? -sc * 0.10 : sc * 0.10), z: Math.sin(a) * rad, u });
        }
        this.ribbonCurves.push(curve);
      }

    } else if (eff === 'heart') {
      // 星环之心：饱满立体 3D 宝石心形（自带心跳律动）+ 双重倾斜土星极光星环 + 10 张照片卡
      this.apexPoint = { x: 0, y: -sc * 0.56, z: 0 };
      this.ribbonAlpha = 0.86;

      for (let i = 0; i < 18; i++) {
        const t = (i / 18) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3) / 17.5 * sc * 0.52;
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17.5 * sc * 0.52 - sc * 0.08;
        this.bloomCores.push({ tx: hx, ty: hy, tz: 0, size: sc * 0.26, alpha: 0.16, phase: i * 0.7 });
      }

      // 1,920 颗饱满 3D 立体宝石心粒子（密实亮边 + 凸起 3D 宝石厚度，任何角度都饱满立体！）
      for (let i = 0; i < 1920; i++) {
        const t = Math.random() * Math.PI * 2;
        const isEdge = Math.random() < 0.42;
        const fill = isEdge ? (0.94 + Math.random() * 0.07) : Math.pow(Math.random(), 0.58);
        const hx = (16 * Math.pow(Math.sin(t), 3) / 17.5) * sc * 0.98 * fill;
        const hy = (-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17.5) * sc * 0.98 * fill - sc * 0.12;
        const thickness = Math.sqrt(Math.max(0.02, 1 - fill * fill * 0.92)) * sc * 0.46;
        const hz = (Math.random() < 0.5 ? -1 : 1) * thickness * (isEdge ? 0.25 : (0.62 + Math.random() * 0.38));
        pushPoint(hx, hy, hz, isEdge ? (1.65 + Math.random() * 0.9) : (1.1 + Math.random() * 0.95), isEdge ? 1.0 : 0.74, isEdge);
      }
      // 双倾斜星环微尘
      for (let i = 0; i < 240; i++) {
        const a = Math.random() * Math.PI * 2;
        const rr = sc * (1.08 + Math.random() * 0.18);
        const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
        const tilt = i % 2 === 0 ? 0.42 : -0.34;
        pushPoint(x, x * Math.sin(tilt) - sc * 0.06, z, 1.15 + Math.random() * 0.9, 0.76, Math.random() < 0.35);
      }

      // 10 张沿倾斜星环悬挂的可点击放大照片卡
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const rr = sc * 1.12;
        const x = Math.cos(a) * rr;
        this.photoSlots.push({
          tx: x,
          ty: x * Math.sin(0.42) - sc * 0.06,
          tz: Math.sin(a) * rr,
          size: 19,
          photoIdx: i,
          phase: i * 0.85
        });
      }

      // 双重交叉星环丝带
      for (const tilt of [0.42, -0.34]) {
        const curve = [];
        const rad = sc * 1.16;
        for (let i = 0; i <= 180; i++) {
          const u = i / 180;
          const a = u * Math.PI * 2;
          const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
          curve.push({ x, y: x * Math.sin(tilt) - sc * 0.06 + z * 0.12, z, u });
        }
        this.ribbonCurves.push(curve);
      }

    } else if (eff === 'lotus') {
      // 莲池星灯：三层错落 3D 绽放翡翠玉莲 + 璀璨金蕊 + 升腾祈福星火 + 10 张照片卡
      this.apexPoint = { x: 0, y: -sc * 0.52, z: 0 };
      this.ribbonAlpha = 0.78;

      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const rr = sc * (i % 2 === 0 ? 0.20 : 0.46);
        this.bloomCores.push({ tx: Math.cos(a) * rr, ty: sc * 0.06, tz: Math.sin(a) * rr, size: sc * 0.25, alpha: 0.16, phase: i });
      }

      // 3 层共 30 片尖瓣 3D 立体玉莲花瓣
      const tiers = [
        { count: 8, open: 0.48, len: sc * 0.64, wid: sc * 0.24, y0: sc * 0.14, pts: 58 },
        { count: 10, open: 0.88, len: sc * 0.84, wid: sc * 0.30, y0: sc * 0.22, pts: 64 },
        { count: 12, open: 1.24, len: sc * 0.98, wid: sc * 0.32, y0: sc * 0.30, pts: 60 }
      ];
      tiers.forEach((td, ti) => {
        for (let pi = 0; pi < td.count; pi++) {
          const baseAng = (pi / td.count) * Math.PI * 2 + ti * 0.31;
          for (let j = 0; j < td.pts; j++) {
            const u = Math.random(); // 0=花托, 1=莲瓣尖
            const v = (Math.random() * 2 - 1);
            const env = Math.sin(Math.pow(u, 0.78) * Math.PI) * (1 - 0.18 * u);
            const isRim = u > 0.84 || Math.abs(v) > 0.80 || Math.abs(v) < 0.06;
            const cup = Math.pow(u, 1.55) * td.open;
            const rOut = sc * 0.12 + u * td.len * Math.sin(cup + 0.32);
            const py = td.y0 - u * td.len * Math.cos(cup * 0.78) + Math.pow(Math.abs(v), 2) * sc * 0.06;
            const ang = baseAng + (v * td.wid * env) / Math.max(rOut, sc * 0.18);
            pushPoint(
              Math.cos(ang) * rOut,
              py,
              Math.sin(ang) * rOut,
              isRim ? (1.6 + Math.random() * 0.85) : (1.05 + Math.random() * 0.85),
              isRim ? 1.0 : (0.68 + (2 - ti) * 0.08),
              isRim,
              0,
              { lotusOpen: (0.35 + ti * 0.32) * u, petalAng: ang }
            );
          }
        }
      });
      // 中央金蕊莲蓬 + 升腾祈福星灯粒子
      for (let i = 0; i < 200; i++) {
        const a = Math.random() * Math.PI * 2;
        if (i < 120) {
          const rr = sc * 0.22 * Math.sqrt(Math.random());
          pushPoint(Math.cos(a) * rr, -sc * 0.02 - Math.cos((rr / (sc * 0.22)) * 1.4) * sc * 0.16, Math.sin(a) * rr, 1.75, 1.0, true);
        } else {
          const rr = sc * (0.24 + Math.random() * 0.76);
          pushPoint(Math.cos(a) * rr, -sc * 0.96 + Math.random() * sc * 1.10, Math.sin(a) * rr, 1.25 + Math.random() * 1.1, 0.82, Math.random() < 0.4);
        }
      }

      // 10 张悬浮在莲池上空的灯影照片卡
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const rr = sc * 1.08;
        this.photoSlots.push({
          tx: Math.cos(a) * rr,
          ty: -sc * 0.14 + (i % 2 === 0 ? -sc * 0.26 : sc * 0.16),
          tz: Math.sin(a) * rr,
          size: 19,
          photoIdx: i,
          phase: i * 0.9
        });
      }

      const curve = [];
      for (let i = 0; i <= 180; i++) {
        const u = i / 180;
        const a = u * Math.PI * 2 * 1.8;
        const rad = sc * (1.02 + Math.sin(u * Math.PI * 2) * 0.14);
        curve.push({ x: Math.cos(a) * rad, y: sc * 0.22 - u * sc * 0.92, z: Math.sin(a) * rad, u });
      }
      this.ribbonCurves.push(curve);

    } else if (eff === 'phoenix') {
      // 凤舞九天：3D 展翅翱翔烈焰朱雀 + 实时双翼扇动 + 三条波浪流火长尾羽 + 浴火金星屑
      this.apexPoint = { x: 0, y: -sc * 0.72, z: sc * 0.04 };
      this.ribbonAlpha = 0.84;
      for (let i = 0; i < 16; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        this.bloomCores.push({ tx: side * sc * (0.22 + (i % 4) * 0.18), ty: -sc * 0.24 + (i % 3) * sc * 0.14, tz: 0, size: sc * 0.26, alpha: 0.15, phase: i * 0.6 });
      }
      // 宽广舒展飞翔双翼（左右镜像，带优雅上扬主飞羽与层次羽梢）
      for (const side of [-1, 1]) {
        for (let i = 0; i < 640; i++) {
          const u = Math.random(); // 0=翼根, 1=翼尖
          const v = Math.random(); // 0=前缘, 1=锯齿飞羽后缘
          const spanX = sc * (0.08 + u * 1.26);
          const archY = -sc * 0.10 - Math.sin(u * Math.PI * 0.72) * sc * 0.36 - u * u * sc * 0.24 + v * sc * (0.38 - u * 0.16);
          const featherNotch = Math.sin(u * 18) * sc * 0.075 * v;
          const isRim = v < 0.18 || v > 0.84 || u > 0.86;
          pushPoint(side * spanX, archY + featherNotch, (v - 0.5) * sc * 0.12, isRim ? 1.7 : 1.15, isRim ? 1.0 : 0.76, isRim, side);
        }
      }
      // 优雅凤首、修长脖颈、凤冠翎羽与身躯
      for (let i = 0; i < 280; i++) {
        const u = i / 279;
        const neckX = Math.sin(u * Math.PI * 1.1) * sc * 0.05;
        const neckY = -sc * 0.68 + u * sc * 0.82;
        const rB = Math.sin(Math.pow(u, 0.75) * Math.PI) * sc * 0.11 + sc * 0.02;
        const a = Math.random() * Math.PI * 2;
        pushPoint(neckX + Math.cos(a) * rB, neckY, Math.sin(a) * rB, 1.5, 0.96, u < 0.24);
      }
      // 3 条随风正弦波浪飘荡的霓裳流火长尾羽（带 tailPlume + tailU 实时波浪游动）
      for (let ti = 0; ti < 3; ti++) {
        const spread = (ti - 1) * sc * 0.26;
        for (let i = 0; i < 190; i++) {
          const u = i / 189;
          const tx = spread * u + Math.sin(u * 4.8 + ti * 1.4) * sc * 0.18 * u;
          const ty = sc * 0.10 + u * sc * 1.04;
          const tz = -sc * 0.08 * u + Math.cos(u * 3.5 + ti) * sc * 0.10;
          const isEye = u > 0.88;
          pushPoint(tx, ty, tz, isEye ? 2.1 : (1.1 + (1 - u) * 0.6), isEye ? 1.0 : 0.82, isEye || i % 3 === 0, 0, { tailPlume: ti + 1, tailU: u, tailSpread: spread });
        }
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.35;
        this.photoSlots.push({ tx: Math.cos(a) * sc * 1.14, ty: Math.sin(a * 2) * sc * 0.32 - sc * 0.06, tz: Math.sin(a) * sc * 0.68, size: 19, photoIdx: i, phase: i * 0.9 });
      }
      const curve = [];
      for (let i = 0; i <= 180; i++) {
        const u = i / 180;
        const a = u * Math.PI * 2 * 1.5;
        curve.push({ x: Math.cos(a) * sc * 1.20, y: -sc * 0.56 + u * sc * 1.48, z: Math.sin(a) * sc * 0.85, u });
      }
      this.ribbonCurves.push(curve);

    } else if (eff === 'crown') {
      // 星钻皇冠：8 尖巴洛克立体帝王金冠 + 8 颗闪烁切面主钻 + 碎钻星环
      this.apexPoint = { x: 0, y: -sc * 0.86, z: 0 };
      this.ribbonAlpha = 0.86;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        this.bloomCores.push({ tx: Math.cos(a) * sc * 0.54, ty: sc * 0.02, tz: Math.sin(a) * sc * 0.54, size: sc * 0.24, alpha: 0.15, phase: i * 0.7 });
      }
      // 底座宝石金环 + 8 尖拱形雕花金梁 + 顶部十字钻球
      for (let i = 0; i < 720; i++) {
        const a = Math.random() * Math.PI * 2;
        const h = (Math.random() - 0.5) * sc * 0.24;
        const r = sc * (0.76 + (Math.random() - 0.5) * 0.04);
        const isRim = Math.abs(h) > sc * 0.095;
        pushPoint(Math.cos(a) * r, sc * 0.36 + h, Math.sin(a) * r, isRim ? 1.65 : 1.15, isRim ? 1.0 : 0.78, isRim);
      }
      for (let sp = 0; sp < 8; sp++) {
        const baseA = (sp / 8) * Math.PI * 2;
        // 每座拱尖的左右弧柱 + 皇冠穹顶肋条
        for (let i = 0; i < 135; i++) {
          const u = Math.random();
          const side = i % 2 === 0 ? -1 : 1;
          const a = baseA + side * (1 - u) * 0.36;
          const rad = sc * (0.76 + Math.sin(u * Math.PI) * 0.18 - Math.pow(u, 1.8) * 0.10);
          const y = sc * 0.26 - u * sc * 0.78;
          pushPoint(Math.cos(a) * rad, y, Math.sin(a) * rad, u > 0.84 ? 2.1 : 1.35, u > 0.84 ? 1.0 : 0.86, u > 0.72);
        }
        // 汇向顶部钻球的 8 条皇家拱肋
        for (let i = 0; i < 42; i++) {
          const u = i / 41;
          const rad = sc * 0.84 * Math.cos(u * Math.PI * 0.5);
          const y = -sc * 0.50 - Math.sin(u * Math.PI * 0.5) * sc * 0.32;
          pushPoint(Math.cos(baseA) * rad, y, Math.sin(baseA) * rad, 1.45, 0.94, i % 2 === 0);
        }
      }
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        this.photoSlots.push({ tx: Math.cos(a) * sc * 1.10, ty: sc * 0.06 + (i % 2 === 0 ? -sc * 0.22 : sc * 0.22), tz: Math.sin(a) * sc * 1.10, size: 19, photoIdx: i, phase: i * 0.8 });
      }
      const curve = [];
      for (let i = 0; i <= 180; i++) {
        const u = i / 180;
        const a = u * Math.PI * 2 * 2;
        curve.push({ x: Math.cos(a) * sc * 1.14, y: sc * 0.52 - u * sc * 1.24, z: Math.sin(a) * sc * 1.14, u });
      }
      this.ribbonCurves.push(curve);

    } else if (eff === 'sakura') {
      // 樱吹雪树：古雅弯曲 3D 樱树干枝 + 5 团云霞樱花冠（微风摇曳）+ 90 片持续飞舞飘落的 3D 樱瓣！
      this.apexPoint = { x: sc * 0.08, y: -sc * 0.92, z: 0 };
      this.ribbonAlpha = 0.74;
      const clouds = [
        { cx: 0, cy: -sc * 0.58, cz: 0, rx: sc * 0.68, ry: sc * 0.34, rz: sc * 0.58 },
        { cx: -sc * 0.56, cy: -sc * 0.28, cz: sc * 0.14, rx: sc * 0.52, ry: sc * 0.30, rz: sc * 0.44 },
        { cx: sc * 0.58, cy: -sc * 0.34, cz: -sc * 0.12, rx: sc * 0.54, ry: sc * 0.30, rz: sc * 0.46 },
        { cx: -sc * 0.22, cy: -sc * 0.16, cz: -sc * 0.38, rx: sc * 0.46, ry: sc * 0.26, rz: sc * 0.42 },
        { cx: sc * 0.26, cy: -sc * 0.14, cz: sc * 0.36, rx: sc * 0.44, ry: sc * 0.25, rz: sc * 0.40 }
      ];
      clouds.forEach((cl, ci) => {
        for (let k = 0; k < 4; k++) {
          this.bloomCores.push({ tx: cl.cx + (Math.random() - 0.5) * cl.rx * 0.6, ty: cl.cy, tz: cl.cz, size: sc * 0.30, alpha: 0.15, phase: ci + k });
        }
        for (let i = 0; i < 360; i++) {
          const a = Math.random() * Math.PI * 2;
          const ph = Math.acos(2 * Math.random() - 1);
          const rr = 0.42 + Math.pow(Math.random(), 0.48) * 0.58;
          const isRim = rr > 0.84;
          pushPoint(
            cl.cx + Math.sin(ph) * Math.cos(a) * cl.rx * rr,
            cl.cy + Math.cos(ph) * cl.ry * rr,
            cl.cz + Math.sin(ph) * Math.sin(a) * cl.rz * rr,
            isRim ? 1.7 : 1.15,
            isRim ? 1.0 : 0.74,
            isRim,
            0,
            { sakuraCanopy: 1 }
          );
        }
      });
      // 苍劲 S 形古樱树干与分枝
      for (let i = 0; i < 320; i++) {
        const u = Math.random();
        const tx = Math.sin(u * Math.PI * 1.15) * sc * 0.16 + (Math.random() - 0.5) * sc * (0.14 - u * 0.08);
        const ty = sc * 1.04 - u * sc * 1.46;
        const tz = (Math.random() - 0.5) * sc * (0.12 - u * 0.06);
        pushPoint(tx, ty, tz, 1.25, 0.72, false);
      }
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        this.photoSlots.push({ tx: Math.cos(a) * sc * 1.02, ty: -sc * 0.42 + (i % 3) * sc * 0.34, tz: Math.sin(a) * sc * 0.96, size: 19, photoIdx: i, phase: i * 0.85 });
      }
      const curve = [];
      for (let i = 0; i <= 180; i++) {
        const u = i / 180;
        const a = u * Math.PI * 2 * 2.4;
        const rad = sc * (0.72 + Math.sin(u * Math.PI) * 0.42);
        curve.push({ x: Math.cos(a) * rad, y: -sc * 0.72 + u * sc * 1.72, z: Math.sin(a) * rad, u });
      }
      this.ribbonCurves.push(curve);

    } else if (eff === 'whale') {
      // 星海蓝鲸：3D 透明水晶座头鲸（实时鱼身行波游弋 + 胸鳍划水 + 鲸背星尘喷雾 + 升腾星泡）
      this.apexPoint = { x: -sc * 0.32, y: -sc * 0.52, z: 0 };
      this.ribbonAlpha = 0.80;
      for (let i = 0; i < 16; i++) {
        const u = i / 15;
        this.bloomCores.push({ tx: (-0.65 + u * 1.30) * sc, ty: Math.sin(u * Math.PI) * -sc * 0.18, tz: 0, size: sc * 0.24, alpha: 0.14, phase: i });
      }
      // 1,680 颗流线鲸身粒子（u=0 鲸首 → u=1 宽大水平尾鳍，绑定 whaleU 实时游弋波动！）
      for (let i = 0; i < 1680; i++) {
        const u = Math.random();
        const x = (-0.98 + u * 1.96) * sc;
        const isFluke = u > 0.82;
        let rx, ry, rz;
        if (isFluke) {
          const fu = (u - 0.82) / 0.18;
          const span = (0.06 + Math.pow(fu, 0.72) * 0.58) * sc;
          const s = (Math.random() * 2 - 1);
          rz = s * span;
          ry = (Math.random() - 0.5) * sc * 0.05;
          rx = x - Math.abs(s) * sc * 0.14 * fu;
        } else {
          const bodyR = Math.sin(Math.pow(u / 0.82, 0.62) * Math.PI) * sc * 0.34;
          const a = Math.random() * Math.PI * 2;
          const shell = Math.random() < 0.68 ? (0.88 + Math.random() * 0.12) : Math.random();
          rx = x;
          ry = Math.sin(a) * bodyR * 0.88 * shell - Math.sin(u * Math.PI) * sc * 0.12;
          rz = Math.cos(a) * bodyR * 0.76 * shell;
        }
        const isRim = isFluke || Math.abs(ry) > sc * 0.22 || u < 0.12;
        pushPoint(rx, ry, rz, isRim ? 1.65 : 1.12, isRim ? 1.0 : 0.74, isRim, 0, { whaleU: u, whaleBaseY: ry, whaleBaseZ: rz });
      }
      // 两侧修长优雅座头鲸胸鳍（带 whaleFin 实时划水摆动）
      for (const side of [-1, 1]) {
        for (let i = 0; i < 210; i++) {
          const u = Math.random();
          const v = (Math.random() * 2 - 1);
          const env = Math.sin(u * Math.PI);
          const fx = -sc * 0.34 + u * sc * 0.38 + v * sc * 0.12 * env;
          const fy = sc * 0.12 + u * sc * 0.26;
          const fz = side * (sc * 0.24 + u * sc * 0.58);
          pushPoint(fx, fy, fz, Math.abs(v) > 0.72 ? 1.6 : 1.1, 0.92, Math.abs(v) > 0.72, 0, { whaleFin: side, finU: u, whaleBaseY: fy, whaleBaseZ: fz });
        }
      }
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        this.photoSlots.push({ tx: Math.cos(a) * sc * 1.16, ty: Math.sin(a) * sc * 0.36 - sc * 0.04, tz: Math.sin(a) * sc * 0.86, size: 19, photoIdx: i, phase: i * 0.85 });
      }
      const curve = [];
      for (let i = 0; i <= 180; i++) {
        const u = i / 180;
        const a = u * Math.PI * 2 * 2;
        curve.push({ x: Math.cos(a) * sc * 1.24, y: Math.sin(a * 1.5) * sc * 0.34, z: Math.sin(a) * sc * 0.92, u });
      }
      this.ribbonCurves.push(curve);

    } else if (eff === 'galaxy') {
      // 银河星系：宏大 4 旋臂 3D 倾斜螺旋星云 + 脉动银核类星体 + 旋臂星云核 + 3 颗绕行发光行星
      this.apexPoint = { x: 0, y: -sc * 0.04, z: 0 };
      this.ribbonAlpha = 0.52;
      for (let i = 0; i < 12; i++) {
        const r = sc * 0.24 * Math.random();
        const a = Math.random() * Math.PI * 2;
        this.bloomCores.push({ tx: Math.cos(a) * r, ty: (Math.random() - 0.5) * sc * 0.12, tz: Math.sin(a) * r, size: sc * 0.34, alpha: 0.20, phase: i });
      }
      const arms = 4;
      for (let arm = 0; arm < arms; arm++) {
        for (let step = 1; step <= 3; step++) {
          const u = step * 0.24;
          const rad = sc * (0.12 + u * 1.32);
          const a = (arm / arms) * Math.PI * 2 + u * 4.4;
          const bx = Math.cos(a) * rad, bz = Math.sin(a) * rad;
          this.bloomCores.push({ tx: bx, ty: bx * 0.28 - sc * 0.04, tz: bz, size: sc * 0.30, alpha: 0.13, phase: arm * 1.5 + step });
        }
      }
      for (let i = 0; i < 2350; i++) {
        const arm = i % arms;
        const u = Math.pow(Math.random(), 0.74); // 0=银核, 1=外旋臂
        const rad = sc * (0.08 + u * 1.38);
        const armAng = (arm / arms) * Math.PI * 2 + u * 4.4;
        const scatter = (Math.random() - 0.5) * (0.26 + u * 0.48);
        const a = armAng + scatter;
        const x = Math.cos(a) * rad;
        const z = Math.sin(a) * rad;
        const thickness = (1 - u * 0.75) * sc * 0.16;
        const yRaw = (Math.random() - 0.5) * thickness;
        // 3D 倾斜视角呈宏大银河盘
        const y = yRaw + x * 0.28 - sc * 0.04;
        const isCore = u < 0.24 || Math.abs(scatter) < 0.08;
        pushPoint(x, y, z, isCore ? (1.7 + Math.random() * 1.0) : (1.0 + Math.random() * 0.95), isCore ? 1.0 : (0.58 + (1 - u) * 0.4), isCore, 0, { galR: rad, galAng: a, galYRaw: yRaw, galSpin: 0.65 / (0.35 + u) });
      }
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const r = sc * 1.16;
        const x = Math.cos(a) * r;
        this.photoSlots.push({ tx: x, ty: x * 0.30 - sc * 0.04, tz: Math.sin(a) * r, size: 19, photoIdx: i, phase: i * 0.85 });
      }
      const curve = [];
      for (let i = 0; i <= 180; i++) {
        const u = i / 180;
        const a = u * Math.PI * 2;
        const r = sc * 1.22;
        const x = Math.cos(a) * r;
        curve.push({ x, y: x * 0.30 - sc * 0.04, z: Math.sin(a) * r, u });
      }
      this.ribbonCurves.push(curve);

    } else if (eff === 'lanterns') {
      // 天灯祈愿：14 盏 3D 立体暖焰孔明灯持续缓缓升空摇曳 + 2,000 颗随灯浮升祈愿星尘 + 满天流萤！
      this.apexPoint = { x: 0, y: -sc * 0.62, z: 0 };
      this.ribbonAlpha = 0.58;
      this.skyLanterns = [];
      for (let li = 0; li < 14; li++) {
        const isHero = li === 0;
        const a = (li / 14) * Math.PI * 2 * 1.7;
        const rr = isHero ? 0 : sc * (0.32 + (li % 4) * 0.24);
        const lObj = {
          bx: isHero ? 0 : Math.cos(a) * rr,
          bz: isHero ? sc * 0.08 : Math.sin(a) * rr,
          age: isHero ? 0.48 : (li / 14),
          speed: isHero ? 0.045 : (0.055 + (li % 5) * 0.014),
          size: isHero ? sc * 0.36 : sc * (0.14 + (li % 3) * 0.06),
          phase: li * 1.37
        };
        this.skyLanterns.push(lObj);

        const ptsCount = isHero ? 420 : 120;
        for (let i = 0; i < ptsCount; i++) {
          const v = Math.random(); // 0=顶, 1=灯口
          const ang = Math.random() * Math.PI * 2;
          const profile = 0.55 + Math.sin(v * Math.PI * 0.82) * 0.45 - (v > 0.72 ? (v - 0.72) * 0.65 : 0);
          const rrP = lObj.size * profile;
          const lx = Math.cos(ang) * rrP;
          const ly = (v - 0.5) * lObj.size * 2.15;
          const lz = Math.sin(ang) * rrP;
          const isRim = v > 0.88 || v < 0.14;
          pushPoint(lObj.bx + lx, ly, lObj.bz + lz, isRim ? 1.65 : 1.15, isRim ? 1.0 : 0.78, isRim || isHero, 0, { skyLanternIdx: li, slOffX: lx, slOffY: ly, slOffZ: lz });
        }
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        this.photoSlots.push({ tx: Math.cos(a) * sc * 1.06, ty: -sc * 0.18 + (i % 2 === 0 ? -sc * 0.26 : sc * 0.22), tz: Math.sin(a) * sc * 1.06, size: 19, photoIdx: i, phase: i * 0.9 });
      }
      const curve = [];
      for (let i = 0; i <= 180; i++) {
        const u = i / 180;
        const a = u * Math.PI * 2 * 2;
        curve.push({ x: Math.cos(a) * sc * 1.08, y: sc * 0.86 - u * sc * 1.82, z: Math.sin(a) * sc * 1.08, u });
      }
      this.ribbonCurves.push(curve);

    } else {
      // 万象焰火：6 组交错循环的饱满 3D 物理礼花（保证任意时刻夜空至少 3~4 朵多彩大烟花同时绽放与金柳垂落！）
      this.apexPoint = { x: 0, y: -sc * 0.24, z: 0 };
      this.ribbonAlpha = 0.28;

      const shellConfigs = [
        { ox: 0, oy: -sc * 0.24, oz: 0, scale: 1.24, phase: 0.34, speed: 0.16, col: [255, 218, 118], innerCol: [255, 118, 168], rays: 44 },
        { ox: -sc * 0.76, oy: -sc * 0.44, oz: -sc * 0.14, scale: 1.02, phase: 0.48, speed: 0.15, col: [118, 212, 255], innerCol: [255, 232, 158], rays: 34 },
        { ox: sc * 0.76, oy: -sc * 0.34, oz: sc * 0.14, scale: 1.04, phase: 0.62, speed: 0.17, col: [255, 118, 172], innerCol: [255, 224, 134], rays: 34 },
        { ox: -sc * 0.34, oy: -sc * 0.62, oz: -sc * 0.24, scale: 0.94, phase: 0.76, speed: 0.15, col: [198, 146, 255], innerCol: [128, 238, 255], rays: 30 },
        { ox: sc * 0.38, oy: -sc * 0.60, oz: -sc * 0.10, scale: 0.96, phase: 0.24, speed: 0.16, col: [255, 178, 86], innerCol: [255, 96, 134], rays: 30 },
        { ox: -sc * 0.08, oy: sc * 0.06, oz: sc * 0.22, scale: 0.88, phase: 0.88, speed: 0.16, col: [112, 244, 194], innerCol: [255, 226, 140], rays: 28 }
      ];

      shellConfigs.forEach((cfg, sIdx) => {
        const rayDirs = [];
        for (let ri = 0; ri < cfg.rays; ri++) {
          const yDir = 1 - (ri / (cfg.rays - 1)) * 2;
          const rPlane = Math.sqrt(Math.max(0, 1 - yDir * yDir));
          const theta = ri * 2.3999632 + sIdx * 0.9;
          const dx = Math.cos(theta) * rPlane;
          const dz = Math.sin(theta) * rPlane;
          const dy = yDir;
          const maxLen = sc * cfg.scale * (0.82 + (ri % 3) * 0.14);
          rayDirs.push({ dx, dy, dz, maxLen, isInner: ri % 4 === 0, phase: ri * 0.37 });
        }
        this.liveBursts.push({
          ...cfg,
          baseOx: cfg.ox,
          baseOy: cfg.oy,
          baseOz: cfg.oz,
          rayDirs
        });

        // 将 2,400+ 颗锐利 3D 星尘绑定到 6 组礼花弹的真实发射/爆破物理轨道上！
        const perRay = sIdx === 0 ? 18 : 13;
        rayDirs.forEach((rd) => {
          for (let step = 0; step < perRay; step++) {
            const u = step / (perRay - 1);
            const isTip = u > 0.82;
            const dist = Math.pow(u, 0.78) * rd.maxLen;
            pushPoint(
              cfg.ox + rd.dx * dist,
              cfg.oy + rd.dy * dist + u * u * sc * 0.24,
              cfg.oz + rd.dz * dist,
              isTip ? 2.15 : (0.95 + u * 1.05),
              isTip ? 1.0 : (0.42 + u * 0.56),
              isTip || rd.isInner,
              0,
              {
                fwShell: sIdx,
                fwDx: rd.dx,
                fwDy: rd.dy,
                fwDz: rd.dz,
                fwLen: rd.isInner ? rd.maxLen * 0.54 : rd.maxLen,
                fwU: u,
                fwInner: rd.isInner
              }
            );
          }
        });
      });

      // 10 张环绕焰火夜空的可点击放大照片卡
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        const yOff = ((i % 3) - 1) * sc * 0.36;
        const rr = sc * (0.98 - Math.abs((i % 3) - 1) * 0.12);
        this.photoSlots.push({
          tx: Math.cos(ang) * rr,
          ty: -sc * 0.16 + yOff,
          tz: Math.sin(ang) * rr,
          size: 19,
          photoIdx: i,
          phase: i
        });
      }

      const curve = [];
      for (let i = 0; i <= 180; i++) {
        const u = i / 180;
        const a = u * Math.PI * 2 * 2;
        const rad = sc * (1.12 + Math.sin(u * Math.PI * 4) * 0.08);
        curve.push({ x: Math.cos(a) * rad, y: -sc * 0.18 + Math.sin(a * 0.5) * sc * 0.38, z: Math.sin(a) * rad, u });
      }
      this.ribbonCurves.push(curve);
    }

    // 场景专属实时动态漂浮微粒池（零 GC 循环复用：烛火星屑、樱花飞瓣、玫瑰金粉、蝶翼星粉、锦鲤金泡、莲灯星火、天灯流萤等）
    const emberCount = (eff === 'cake' || eff === 'sakura') ? 92 : (eff === 'lotus' || eff === 'rose' || eff === 'butterfly' || eff === 'phoenix' || eff === 'whale' || eff === 'lanterns' ? 76 : 58);
    for (let i = 0; i < emberCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const rr = sc * (0.15 + Math.random() * 0.85);
      this.liveEmbers.push({
        age: Math.random(),
        speed: 0.14 + Math.random() * 0.24,
        angle: a,
        rad: rr,
        anchorIdx: i % 5,
        size: 1.0 + Math.random() * 1.5,
        swirl: (Math.random() - 0.5) * 2.2,
        phase: Math.random() * 6.28
      });
    }

    // 有机螺旋星尘湖面漩涡
    for (let arm = 0; arm < 3; arm++) {
      const armOff = (arm / 3) * Math.PI * 2;
      const pts = 110;
      for (let i = 0; i < pts; i++) {
        const u = i / (pts - 1);
        const ang = armOff + u * Math.PI * 2 * 2.1;
        const rr = sc * (0.42 + u * 1.30) + (Math.random() - 0.5) * 16;
        this.groundRings.push({
          tx: Math.cos(ang) * rr,
          ty: sc * 1.12 + (Math.random() - 0.5) * 4,
          tz: Math.sin(ang) * rr * 0.78,
          r: 0.9 + Math.pow(Math.random(), 1.8) * 1.3,
          bright: (0.34 + (1 - u) * 0.60) * (0.65 + Math.random() * 0.35),
          phase: ang * 1.7 + arm
        });
      }
    }

    for (let i = 0; i < 82; i++) {
      this.bgStars.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h * 0.66,
        r: 0.6 + Math.random() * 1.3,
        phase: Math.random() * 6.28
      });
    }
    for (let i = 0; i < 42; i++) {
      this.snowflakes.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        r: 0.75 + Math.random() * 1.3,
        vy: 0.22 + Math.random() * 0.38,
        vx: (Math.random() - 0.5) * 0.20,
        phase: Math.random() * 6.28
      });
    }
  }

  _drawAtmosphere(ctx, tSec) {
    const w = this.w, h = this.h;
    const atm = SCENE_ATMOSPHERE[this.effect] || SCENE_ATMOSPHERE.tree;
    const horizonY = h * 0.665;

    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, atm.skyTop);
    sky.addColorStop(0.46, atm.skyMid);
    sky.addColorStop(0.665, atm.horizon);
    sky.addColorStop(0.75, atm.lake);
    sky.addColorStop(1, '#02050B');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // 丝滑体积极光云团
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const drawPlume = (x0, y0, x1, y1, rgb, count, baseRx, baseRy, peakAlpha, waveAmp) => {
      for (let i = 0; i < count; i++) {
        const u = i / (count - 1);
        const env = Math.sin(u * Math.PI);
        const px = x0 + (x1 - x0) * u;
        const py = y0 + (y1 - y0) * u + Math.sin(u * 4.4 + tSec * 0.35) * waveAmp;
        const rx = baseRx * (0.65 + 0.55 * env);
        const ry = baseRy * (0.55 + 0.70 * env);
        const a = peakAlpha * env * env;
        if (a < 0.008) continue;
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(1, ry / rx);
        const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        gr.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a.toFixed(3)})`);
        gr.addColorStop(0.48, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(a * 0.42).toFixed(3)})`);
        gr.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };
    drawPlume(w * 0.54, h * 0.05, w * 1.06, h * 0.14, atm.auroraA, 18, w * 0.14, h * 0.14, 0.16, 12);
    drawPlume(w * 0.48, h * 0.16, w * 1.08, h * 0.23, atm.auroraB, 20, w * 0.15, h * 0.12, 0.15, 16);
    drawPlume(w * 0.58, h * 0.11, w * 1.04, h * 0.19, atm.auroraC, 14, w * 0.12, h * 0.10, 0.11, 10);
    drawPlume(-w * 0.04, h * 0.05, w * 0.44, h * 0.11, atm.auroraB, 14, w * 0.13, h * 0.08, 0.10, 9);

    // 电影级柔和体积星光束（提升暗夜舞台景深与神圣氛围）
    for (let bi = 0; bi < 3; bi++) {
      const bx = w * (0.28 + bi * 0.22) + Math.sin(tSec * 0.32 + bi * 1.9) * 14;
      const topW = w * 0.05;
      const botW = w * 0.16;
      const col = bi === 1 ? atm.auroraB : atm.auroraA;
      const rayGrad = ctx.createLinearGradient(bx, 0, bx, horizonY);
      rayGrad.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},0.075)`);
      rayGrad.addColorStop(0.65, `rgba(${col[0]},${col[1]},${col[2]},0.028)`);
      rayGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(bx - topW, 0);
      ctx.lineTo(bx + topW, 0);
      ctx.lineTo(bx + botW, horizonY);
      ctx.lineTo(bx - botW, horizonY);
      ctx.closePath();
      ctx.fill();
    }

    const mist = ctx.createLinearGradient(0, horizonY - 36, 0, horizonY + 34);
    mist.addColorStop(0, 'rgba(0,0,0,0)');
    mist.addColorStop(0.5, `rgba(${atm.auroraC[0]},${atm.auroraC[1]},${atm.auroraC[2]},0.15)`);
    mist.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, horizonY - 36, w, 70);
    ctx.restore();

    ctx.fillStyle = '#FFFFFF';
    for (const st of this.bgStars) {
      const a = 0.22 + 0.62 * Math.abs(Math.sin(tSec * 1.2 + st.phase));
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const mGrad = ctx.createLinearGradient(0, horizonY - 26, 0, horizonY + 12);
    mGrad.addColorStop(0, 'rgba(20, 42, 66, 0.56)');
    mGrad.addColorStop(1, 'rgba(4, 10, 20, 0.92)');
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 6);
    ctx.lineTo(w * 0.09, horizonY - 19);
    ctx.lineTo(w * 0.21, horizonY - 7);
    ctx.lineTo(w * 0.34, horizonY - 14);
    ctx.lineTo(w * 0.52, horizonY - 4);
    ctx.lineTo(w * 0.72, horizonY - 13);
    ctx.lineTo(w * 0.86, horizonY - 22);
    ctx.lineTo(w, horizonY - 9);
    ctx.lineTo(w, horizonY + 6);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const lakeB = ctx.createRadialGradient(w * 0.78, horizonY + h * 0.14, 6, w * 0.78, horizonY + h * 0.14, w * 0.38);
    lakeB.addColorStop(0, `rgba(${atm.auroraB[0]},${atm.auroraB[1]},${atm.auroraB[2]},0.11)`);
    lakeB.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lakeB;
    ctx.fillRect(w * 0.35, horizonY, w * 0.65, h - horizonY);

    // 湖面动态水平星光倒影细波（增强暗夜倒影质感）
    for (let ri = 0; ri < 14; ri++) {
      const u = ri / 13;
      const ry = horizonY + 12 + u * (h - horizonY - 22);
      const rw = w * (0.28 - u * 0.14) * (0.75 + 0.25 * Math.sin(tSec * 1.7 + ri * 1.3));
      const rx = w * this.centerXRatio + Math.sin(tSec * 1.1 + ri * 0.9) * 8;
      const ra = (0.14 * (1 - u * 0.72)) * (0.65 + 0.35 * Math.sin(tSec * 2.2 + ri));
      ctx.fillStyle = `rgba(${atm.bodyRim[0]},${atm.bodyRim[1]},${atm.bodyRim[2]},${ra.toFixed(3)})`;
      ctx.fillRect(rx - rw * 0.5, ry, rw, 1.3);
    }
    ctx.restore();
  }

  // 实体 3D 体积核心 + 清晰造型轮廓线（彻底解决 3D 粒子造型模糊与空洞感！）
  _drawStructure(ctx, project, tSec, k) {
    if (k > 0.72) return;
    const sc = this.sc;
    const atm = SCENE_ATMOSPHERE[this.effect] || SCENE_ATMOSPHERE.tree;
    const [fr, fg, fb] = atm.bodyFill;
    const [rr, rg, rb] = atm.bodyRim;
    const vis = Math.max(0, 1 - k * 1.45);

    ctx.save();

    if (this.effect === 'tree') {
      // 1. 立体树干剪影
      const tL0 = project(-sc * 0.10, sc * 0.86, 0);
      const tR0 = project(sc * 0.10, sc * 0.86, 0);
      const tR1 = project(sc * 0.13, sc * 1.13, 0);
      const tL1 = project(-sc * 0.13, sc * 1.13, 0);
      if (tL0 && tR0 && tR1 && tL1) {
        ctx.fillStyle = `rgba(92, 54, 34, ${(0.55 * vis).toFixed(2)})`;
        ctx.strokeStyle = `rgba(218, 178, 130, ${(0.40 * vis).toFixed(2)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(tL0.px, tL0.py); ctx.lineTo(tR0.px, tR0.py);
        ctx.lineTo(tR1.px, tR1.py); ctx.lineTo(tL1.px, tL1.py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // 2. 7 层饱满重叠松枝塔层立体体积（带冬夜微风层次摇曳 + 自下而上螺旋彩灯流光）
      const tiers = 7;
      for (let ti = tiers - 1; ti >= 0; ti--) {
        const yTop = -sc * 1.00 + (ti / tiers) * sc * 1.80;
        const yBot = yTop + (sc * 2.02 / tiers);
        const rBot = (0.16 + ((ti + 1) / tiers) * 0.98) * sc;
        const heightWeight = Math.pow(1 - ti / tiers, 1.35);
        const swayX = Math.sin(tSec * 1.45 + ti * 0.45) * heightWeight * sc * 0.065;
        const swayZ = Math.cos(tSec * 1.15 + ti * 0.55) * heightWeight * sc * 0.04;
        const waveChase = 0.5 + 0.5 * Math.sin(tSec * 3.6 - (tiers - ti) * 0.85);

        const apex = project(swayX * 1.15, yTop, swayZ * 1.15);
        if (!apex) continue;
        const ring = [];
        const segs = 28;
        for (let s = 0; s <= segs; s++) {
          const ang = (s / segs) * Math.PI * 2;
          const jag = 0.84 + 0.16 * Math.sin(ang * 8 + ti * 1.4);
          const pr = project(Math.cos(ang) * rBot * jag + swayX, yBot, Math.sin(ang) * rBot * jag + swayZ);
          if (pr) ring.push(pr);
        }
        if (ring.length < 6) continue;

        let minX = ring[0], maxX = ring[0];
        for (const p of ring) {
          if (p.px < minX.px) minX = p;
          if (p.px > maxX.px) maxX = p;
        }
        const grad = ctx.createLinearGradient(apex.px, apex.py, apex.px, Math.max(minX.py, maxX.py) + 12);
        grad.addColorStop(0, `rgba(${rr},${rg},${rb},${((0.28 + waveChase * 0.14) * vis).toFixed(2)})`);
        grad.addColorStop(0.55, `rgba(${fr},${fg},${fb},${(0.46 * vis).toFixed(2)})`);
        grad.addColorStop(1, `rgba(${Math.round(fr * 0.45)},${Math.round(fg * 0.5)},${Math.round(fb * 0.65)},${(0.56 * vis).toFixed(2)})`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(apex.px, apex.py);
        ctx.lineTo(minX.px, minX.py);
        // 绘制前景锯齿松枝裙边
        const frontArc = ring.filter((p) => p.z2 <= 18).sort((a, b) => a.px - b.px);
        for (const fp of frontArc) ctx.lineTo(fp.px, fp.py);
        ctx.lineTo(maxX.px, maxX.py);
        ctx.closePath();
        ctx.fill();

        // 高亮前缘松枝边线（随螺旋彩灯波呼吸闪亮）
        if (frontArc.length > 2) {
          ctx.strokeStyle = `rgba(${rr},${rg},${rb},${((0.46 + waveChase * 0.36) * vis).toFixed(2)})`;
          ctx.lineWidth = 1.25 + waveChase * 0.65;
          ctx.beginPath();
          ctx.moveTo(frontArc[0].px, frontArc[0].py);
          for (let j = 1; j < frontArc.length; j++) ctx.lineTo(frontArc[j].px, frontArc[j].py);
          ctx.stroke();
        }
      }

    } else if (this.effect === 'nianshou') {
      // 1. 双朱红立柱（实体半透明漆红柱体 + 鎏金竖边）
      for (const side of [-1, 1]) {
        const x0 = side * sc * 0.82;
        const pts = [
          project(x0 - sc * 0.07, -sc * 0.80, -sc * 0.12),
          project(x0 + sc * 0.07, -sc * 0.80, -sc * 0.12),
          project(x0 + sc * 0.08, sc * 0.98, -sc * 0.12),
          project(x0 - sc * 0.08, sc * 0.98, -sc * 0.12)
        ];
        if (pts.every(Boolean)) {
          ctx.fillStyle = `rgba(176, 30, 24, ${(0.62 * vis).toFixed(2)})`;
          ctx.strokeStyle = `rgba(255, 212, 126, ${(0.72 * vis).toFixed(2)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(pts[0].px, pts[0].py);
          for (let j = 1; j < 4; j++) ctx.lineTo(pts[j].px, pts[j].py);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }

      // 2. 双层上翘飞檐 + 匾额横梁
      const drawRoof = (halfW, yBase, liftH, thickness) => {
        const topPts = [], botPts = [];
        for (let i = 0; i <= 16; i++) {
          const u = (i / 16) * 2 - 1;
          const x = u * halfW;
          const lift = Math.pow(Math.abs(u), 2.0) * liftH;
          const pTop = project(x, yBase - lift - thickness, -sc * 0.14);
          const pBot = project(x, yBase - lift + thickness, -sc * 0.14);
          if (pTop && pBot) { topPts.push(pTop); botPts.push(pBot); }
        }
        if (topPts.length < 4) return;
        ctx.fillStyle = `rgba(156, 26, 22, ${(0.66 * vis).toFixed(2)})`;
        ctx.strokeStyle = `rgba(255, 220, 136, ${(0.84 * vis).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(topPts[0].px, topPts[0].py);
        for (const p of topPts) ctx.lineTo(p.px, p.py);
        for (let i = botPts.length - 1; i >= 0; i--) ctx.lineTo(botPts[i].px, botPts[i].py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };
      drawRoof(sc * 1.24, -sc * 0.86, sc * 0.30, sc * 0.055);
      drawRoof(sc * 0.94, -sc * 0.58, sc * 0.14, sc * 0.045);

      // 3. 正中悬垂六棱红金大宫灯（物理钟摆实时轻摇 + 内部烛光呼吸 + 流苏二次滞后飘摆）
      const pivotY = -sc * 0.56;
      const swingA = Math.sin(tSec * 1.55) * 0.13;
      const cSw = Math.cos(swingA), sSw = Math.sin(swingA);
      const projLantern = (lx, ly, lz) => {
        const dy = ly - pivotY;
        const rx = lx * cSw - dy * sSw;
        const ry = pivotY + lx * sSw + dy * cSw;
        return project(rx, ry, lz);
      };
      const tasselLag = Math.sin(tSec * 1.55 - 0.65) * 0.22;
      const glowPulse = 0.84 + 0.16 * Math.sin(tSec * 4.2);

      const hangTop = project(0, pivotY, sc * 0.04);
      const capTop = projLantern(0, -sc * 0.36, sc * 0.08);
      const centerL = projLantern(0, sc * 0.02, sc * 0.08);
      const capBot = projLantern(0, sc * 0.40, sc * 0.08);
      const tEndX = Math.sin(tasselLag) * sc * 0.24;
      const tasselEnd = projLantern(tEndX, sc * 0.86, sc * 0.08);
      if (hangTop && capTop && centerL && capBot) {
        // 吊绳
        ctx.strokeStyle = `rgba(255, 214, 128, ${(0.88 * vis).toFixed(2)})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(hangTop.px, hangTop.py); ctx.lineTo(capTop.px, capTop.py); ctx.stroke();

        // 呼吸感宫灯暖光外晕
        const rx = sc * 0.44 * centerL.depth;
        const ry = sc * 0.38 * centerL.depth;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const aura = ctx.createRadialGradient(centerL.px, centerL.py, rx * 0.1, centerL.px, centerL.py, rx * 1.75);
        aura.addColorStop(0, `rgba(255, 212, 118, ${(0.36 * glowPulse * vis).toFixed(2)})`);
        aura.addColorStop(0.55, `rgba(226, 62, 34, ${(0.14 * glowPulse * vis).toFixed(2)})`);
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = aura;
        ctx.beginPath(); ctx.arc(centerL.px, centerL.py, rx * 1.75, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // 饱满透红发光灯身
        const lg = ctx.createRadialGradient(centerL.px, centerL.py, rx * 0.08, centerL.px, centerL.py, Math.max(8, rx));
        lg.addColorStop(0, `rgba(255, 232, 146, ${(0.84 * glowPulse * vis).toFixed(2)})`);
        lg.addColorStop(0.55, `rgba(224, 46, 30, ${(0.76 * vis).toFixed(2)})`);
        lg.addColorStop(1, `rgba(138, 16, 14, ${(0.64 * vis).toFixed(2)})`);
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.ellipse(centerL.px, centerL.py, rx, ry, swingA * 0.5, 0, Math.PI * 2);
        ctx.fill();

        // 6 条清晰 3D 弧形鎏金灯骨（同步随灯身摆动）
        ctx.strokeStyle = `rgba(255, 224, 142, ${(0.88 * vis).toFixed(2)})`;
        ctx.lineWidth = 1.45;
        for (let rIdx = 0; rIdx < 6; rIdx++) {
          const ang = (rIdx / 6) * Math.PI * 2;
          ctx.beginPath();
          let started = false;
          for (let s = 0; s <= 16; s++) {
            const phi = (s / 16) * Math.PI;
            const rB = Math.sin(phi) * sc * 0.44;
            const pr = projLantern(Math.cos(ang) * rB, sc * 0.02 - Math.cos(phi) * sc * 0.38, sc * 0.08 + Math.sin(ang) * rB);
            if (!pr) continue;
            if (!started) { ctx.moveTo(pr.px, pr.py); started = true; }
            else ctx.lineTo(pr.px, pr.py);
          }
          ctx.stroke();
        }

        // 上下金灯盖
        const capW = sc * 0.22 * centerL.depth;
        ctx.fillStyle = `rgba(255, 212, 118, ${(0.90 * vis).toFixed(2)})`;
        ctx.fillRect(capTop.px - capW, capTop.py - 4, capW * 2, 7);
        ctx.fillRect(capBot.px - capW * 0.88, capBot.py - 3, capW * 1.76, 6);

        // 金色垂坠流苏（弧形弯曲二次飘摆）
        if (tasselEnd) {
          const midT = projLantern(tEndX * 0.35, sc * 0.63, sc * 0.08);
          ctx.strokeStyle = `rgba(255, 206, 108, ${(0.84 * vis).toFixed(2)})`;
          ctx.lineWidth = 1.6;
          for (let f = -2; f <= 2; f++) {
            ctx.beginPath();
            ctx.moveTo(capBot.px + f * 2.5, capBot.py + 3);
            if (midT) ctx.quadraticCurveTo(midT.px + f * 3.5, midT.py, tasselEnd.px + f * 6.0, tasselEnd.py);
            else ctx.lineTo(tasselEnd.px + f * 5.5, tasselEnd.py);
            ctx.stroke();
          }
        }
      }

    } else if (this.effect === 'cake') {
      // 3 层实心立体糖霜蛋糕圆柱 + 波浪奶油滴落边 + 5 支清晰立柱蜡烛
      const tiers = [
        { rad: sc * 0.96, y0: sc * 0.28, y1: sc * 0.92 },
        { rad: sc * 0.69, y0: -sc * 0.18, y1: sc * 0.28 },
        { rad: sc * 0.43, y0: -sc * 0.56, y1: -sc * 0.18 }
      ];
      for (const td of tiers) {
        const topRing = [], botRing = [];
        for (let i = 0; i <= 28; i++) {
          const a = (i / 28) * Math.PI * 2;
          const pt = project(Math.cos(a) * td.rad, td.y0, Math.sin(a) * td.rad);
          const pb = project(Math.cos(a) * td.rad, td.y1, Math.sin(a) * td.rad);
          if (pt && pb) { topRing.push(pt); botRing.push(pb); }
        }
        if (topRing.length < 8) continue;
        const frontTop = topRing.filter((p) => p.z2 <= 14).sort((a, b) => a.px - b.px);
        const frontBot = botRing.filter((p) => p.z2 <= 14).sort((a, b) => a.px - b.px);
        if (frontTop.length > 2 && frontBot.length > 2) {
          // 圆柱侧壁立体渐变
          const g = ctx.createLinearGradient(frontTop[0].px, 0, frontTop[frontTop.length - 1].px, 0);
          g.addColorStop(0, `rgba(${Math.round(fr * 0.6)},${Math.round(fg * 0.55)},${Math.round(fb * 0.7)},${(0.58 * vis).toFixed(2)})`);
          g.addColorStop(0.5, `rgba(${fr},${fg},${fb},${(0.46 * vis).toFixed(2)})`);
          g.addColorStop(1, `rgba(${Math.round(fr * 0.6)},${Math.round(fg * 0.55)},${Math.round(fb * 0.7)},${(0.58 * vis).toFixed(2)})`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(frontTop[0].px, frontTop[0].py);
          for (const p of frontTop) ctx.lineTo(p.px, p.py);
          for (let j = frontBot.length - 1; j >= 0; j--) ctx.lineTo(frontBot[j].px, frontBot[j].py);
          ctx.closePath();
          ctx.fill();

          // 清晰奶油波浪淋面边 + 底边金线
          ctx.strokeStyle = `rgba(255, 240, 248, ${(0.84 * vis).toFixed(2)})`;
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          for (let j = 0; j < frontTop.length; j++) {
            const wave = Math.sin(j * 1.65) * 4.5 + 3.5;
            if (j === 0) ctx.moveTo(frontTop[j].px, frontTop[j].py + wave);
            else ctx.lineTo(frontTop[j].px, frontTop[j].py + wave);
          }
          ctx.stroke();

          ctx.strokeStyle = `rgba(${rr},${rg},${rb},${(0.55 * vis).toFixed(2)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          for (let j = 0; j < frontBot.length; j++) {
            if (j === 0) ctx.moveTo(frontBot[j].px, frontBot[j].py);
            else ctx.lineTo(frontBot[j].px, frontBot[j].py);
          }
          ctx.stroke();
        }
        // 顶层奶油椭圆盘面
        ctx.fillStyle = `rgba(${rr},${rg},${rb},${(0.28 * vis).toFixed(2)})`;
        ctx.strokeStyle = `rgba(255, 242, 250, ${(0.65 * vis).toFixed(2)})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(topRing[0].px, topRing[0].py);
        for (const p of topRing) ctx.lineTo(p.px, p.py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // 5 支清晰立柱蜡烛 + 真实燃烧三层跃动烛焰（外暖晕 + 摇曳橙金外焰 + 蓝白高温焰芯 + 烛芯火星）
      for (let ci = 0; ci < 5; ci++) {
        const ca = (ci / 5) * Math.PI * 2;
        const cr = ci === 0 ? 0 : sc * 0.25;
        const cBot = project(Math.cos(ca) * cr, -sc * 0.56, Math.sin(ca) * cr);
        const cTop = project(Math.cos(ca) * cr, -sc * 0.89, Math.sin(ca) * cr);
        if (!cBot || !cTop) continue;

        // 蜡烛柱身与顶部微融蜡晕
        ctx.strokeStyle = `rgba(255, 246, 232, ${(0.92 * vis).toFixed(2)})`;
        ctx.lineWidth = Math.max(3, 4.6 * cTop.depth);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cBot.px, cBot.py); ctx.lineTo(cTop.px, cTop.py); ctx.stroke();

        // 独立多频空气扰动：模拟真实微风下火焰的呼吸伸缩与左右摇曳
        const flicker = 0.86 + 0.22 * Math.sin(tSec * 9.6 + ci * 2.3) + 0.10 * Math.sin(tSec * 17.3 + ci * 4.1);
        const sway = (Math.sin(tSec * 6.8 + ci * 1.7) * 2.6 + Math.sin(tSec * 13.5 + ci * 3.1) * 1.1) * cTop.depth;
        const leanMid = sway * 0.48;
        const flH = 18.5 * cTop.depth * flicker;
        const flW = 6.2 * cTop.depth * (0.94 + 0.12 * Math.cos(tSec * 11.2 + ci));

        // 1) 温暖呼吸烛光外晕（照亮周围糖霜与夜空）
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const haloR = flH * 2.15;
        const halo = ctx.createRadialGradient(cTop.px + leanMid * 0.4, cTop.py - flH * 0.45, 1, cTop.px + leanMid * 0.4, cTop.py - flH * 0.45, Math.max(8, haloR));
        halo.addColorStop(0, `rgba(255, 214, 112, ${(0.52 * flicker * vis).toFixed(2)})`);
        halo.addColorStop(0.42, `rgba(255, 134, 48, ${(0.24 * flicker * vis).toFixed(2)})`);
        halo.addColorStop(1, 'rgba(255, 92, 24, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cTop.px + leanMid * 0.4, cTop.py - flH * 0.45, haloR, 0, Math.PI * 2);
        ctx.fill();

        // 2) 外层橙金跃动火焰舌（左右非对称贝塞尔摇曳）
        const outerGrad = ctx.createLinearGradient(cTop.px, cTop.py, cTop.px + sway, cTop.py - flH);
        outerGrad.addColorStop(0, `rgba(255, 128, 36, ${(0.94 * vis).toFixed(2)})`);
        outerGrad.addColorStop(0.55, `rgba(255, 202, 72, ${(0.96 * vis).toFixed(2)})`);
        outerGrad.addColorStop(1, `rgba(255, 244, 178, ${(0.72 * vis).toFixed(2)})`);
        ctx.fillStyle = outerGrad;
        ctx.beginPath();
        ctx.moveTo(cTop.px, cTop.py - 1);
        ctx.bezierCurveTo(cTop.px + flW * 1.15, cTop.py - flH * 0.28, cTop.px + flW * 0.65 + leanMid, cTop.py - flH * 0.72, cTop.px + sway, cTop.py - flH - 2);
        ctx.bezierCurveTo(cTop.px - flW * 0.65 + leanMid, cTop.py - flH * 0.72, cTop.px - flW * 1.15, cTop.py - flH * 0.28, cTop.px, cTop.py - 1);
        ctx.fill();

        // 3) 内层白金高温内焰 + 底部微蓝焰芯
        ctx.fillStyle = `rgba(255, 254, 242, ${(0.98 * vis).toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(cTop.px, cTop.py - 2);
        ctx.quadraticCurveTo(cTop.px + flW * 0.52 + leanMid * 0.35, cTop.py - flH * 0.32, cTop.px + sway * 0.55, cTop.py - flH * 0.68);
        ctx.quadraticCurveTo(cTop.px - flW * 0.52 + leanMid * 0.35, cTop.py - flH * 0.32, cTop.px, cTop.py - 2);
        ctx.fill();

        ctx.fillStyle = `rgba(132, 206, 255, ${(0.58 * vis).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(cTop.px, cTop.py - flH * 0.14, flW * 0.34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

    } else if (this.effect === 'moon') {
      // 实心饱满 3D 新月立体剪影（随潮汐轻盈起伏 + 环月彗星实时拖尾掠过！）
      const bobY = Math.sin(tSec * 1.25) * sc * 0.048;
      const outerR = sc * 0.92, innerR = sc * 0.68;
      const ox = -sc * 0.08, oy = -sc * 0.06 + bobY;
      const ix = sc * 0.36, iy = -sc * 0.15;
      // 求两圆交点角度（精确生成月牙尖角）
      const outerPts = [], innerPts = [];
      for (let i = 0; i <= 48; i++) {
        const a = 0.36 + (i / 48) * 4.78;
        const x = Math.cos(a) * outerR;
        const y = Math.sin(a) * outerR;
        if (Math.hypot(x - ix, y - iy) >= innerR - 1) {
          const pr = project(x + ox, y + oy, 0);
          if (pr) outerPts.push(pr);
        }
      }
      for (let i = 0; i <= 40; i++) {
        const a = 4.75 - (i / 40) * 3.85;
        const x = ix + Math.cos(a) * innerR;
        const y = iy + Math.sin(a) * innerR;
        if (Math.hypot(x, y) <= outerR + 1) {
          const pr = project(x + ox, y + oy, 0);
          if (pr) innerPts.push(pr);
        }
      }
      if (outerPts.length > 6 && innerPts.length > 4) {
        const mCenter = project(-sc * 0.45, sc * 0.12 + bobY, 0);
        const mg = mCenter
          ? ctx.createRadialGradient(mCenter.px, mCenter.py, 4, mCenter.px, mCenter.py, sc * 1.05 * mCenter.depth)
          : null;
        if (mg) {
          mg.addColorStop(0, `rgba(224, 245, 255, ${(0.52 * vis).toFixed(2)})`);
          mg.addColorStop(0.55, `rgba(${fr},${fg},${fb},${(0.44 * vis).toFixed(2)})`);
          mg.addColorStop(1, `rgba(${rr},${rg},${rb},${(0.32 * vis).toFixed(2)})`);
          ctx.fillStyle = mg;
        } else {
          ctx.fillStyle = `rgba(${fr},${fg},${fb},${(0.45 * vis).toFixed(2)})`;
        }
        ctx.strokeStyle = `rgba(235, 248, 255, ${(0.88 * vis).toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(outerPts[0].px, outerPts[0].py);
        for (const p of outerPts) ctx.lineTo(p.px, p.py);
        for (const p of innerPts) ctx.lineTo(p.px, p.py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // 绕月倾斜星轨实时滑行的流星彗尾
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const cometHead = tSec * 1.35;
      const cRad = sc * 1.18;
      const tilt = 0.38;
      let prevC = null;
      for (let s = 18; s >= 0; s--) {
        const u = 1 - s / 18;
        const a = cometHead - s * 0.065;
        const cx3 = Math.cos(a) * cRad;
        const cz3 = Math.sin(a) * cRad;
        const cy3 = cx3 * Math.sin(tilt) + cz3 * 0.18 + bobY * 0.4;
        const pr = project(cx3, cy3, cz3);
        if (pr && prevC) {
          ctx.strokeStyle = `rgba(216, 242, 255, ${(u * u * 0.92 * vis).toFixed(2)})`;
          ctx.lineWidth = (0.8 + u * 3.0) * pr.depth;
          ctx.beginPath(); ctx.moveTo(prevC.px, prevC.py); ctx.lineTo(pr.px, pr.py); ctx.stroke();
        }
        if (s === 0 && pr) {
          ctx.fillStyle = `rgba(255, 255, 255, ${(0.98 * vis).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(pr.px, pr.py, 3.8 * pr.depth, 0, Math.PI * 2); ctx.fill();
        }
        prevC = pr;
      }
      ctx.restore();

    } else if (this.effect === 'rose') {
      // 1. 翡翠花茎与双叶实体剪影（微风轻晃）
      const stemSway = Math.sin(tSec * 1.25) * sc * 0.03;
      const bloomBreath = Math.sin(tSec * 1.35) * 0.16;
      ctx.strokeStyle = `rgba(74, 208, 148, ${(0.78 * vis).toFixed(2)})`;
      ctx.lineWidth = 3.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const p = project(Math.sin(u * Math.PI * 1.15) * sc * 0.08 + stemSway * (1 - u), sc * 0.04 + u * sc * 1.02, Math.cos(u * Math.PI) * sc * 0.04);
        if (!p) continue;
        if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
      }
      ctx.stroke();

      for (const side of [-1, 1]) {
        const ly0 = side < 0 ? sc * 0.42 : sc * 0.62;
        const leafNod = Math.sin(tSec * 1.8 + side) * sc * 0.025;
        const p0 = project(side * sc * 0.06 + stemSway * 0.5, ly0, sc * 0.03);
        const p1 = project(side * sc * 0.28 + stemSway * 0.5, ly0 - sc * 0.16 + leafNod, sc * 0.09);
        const p2 = project(side * sc * 0.52 + stemSway * 0.5, ly0 - sc * 0.14 + leafNod * 1.4, sc * 0.04);
        const p3 = project(side * sc * 0.28 + stemSway * 0.5, ly0 + sc * 0.02 + leafNod * 0.6, -sc * 0.02);
        if (p0 && p1 && p2 && p3) {
          ctx.fillStyle = `rgba(42, 146, 102, ${(0.56 * vis).toFixed(2)})`;
          ctx.strokeStyle = `rgba(148, 246, 198, ${(0.72 * vis).toFixed(2)})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(p0.px, p0.py);
          ctx.quadraticCurveTo(p1.px, p1.py, p2.px, p2.py);
          ctx.quadraticCurveTo(p3.px, p3.py, p0.px, p0.py);
          ctx.fill();
          ctx.stroke();
        }
      }

      // 2. 18 片按深度排序的 3D 立体玫瑰花瓣（随花期节律缓缓舒展绽放与吐息！）
      const petals = [];
      for (let pi = 0; pi < 18; pi++) {
        const ringT = pi / 17;
        const baseAng = pi * 2.3999632;
        const baseRad = sc * (0.10 + ringT * 0.50);
        const tiltOut = 0.26 + ringT * 0.90 + bloomBreath * (0.28 + ringT * 0.72);
        const pH = sc * (0.30 + ringT * 0.24);
        const pW = sc * (0.20 + ringT * 0.22);
        const pts = [];
        const outline = [
          [0, 0], [0.42, -0.88], [0.85, -0.78], [1.0, 0], [0.85, 0.78], [0.42, 0.88]
        ];
        let zSum = 0;
        for (const [u, v] of outline) {
          const radial = baseRad + u * pH * Math.sin(tiltOut);
          const py = -sc * 0.14 - u * pH * Math.cos(tiltOut) + ringT * sc * 0.12;
          const ang = baseAng + (v * pW) / Math.max(radial, sc * 0.14);
          const pr = project(Math.cos(ang) * radial + stemSway, py, Math.sin(ang) * radial);
          if (pr) { pts.push(pr); zSum += pr.z2; }
        }
        if (pts.length === outline.length) petals.push({ pts, zAvg: zSum / pts.length, ringT });
      }
      petals.sort((a, b) => b.zAvg - a.zAvg);
      for (const pet of petals) {
        const shade = 0.72 + (1 - pet.ringT) * 0.28;
        ctx.fillStyle = `rgba(${Math.round(fr * shade)},${Math.round(fg * shade)},${Math.round(fb * shade)},${(0.52 * vis).toFixed(2)})`;
        ctx.strokeStyle = `rgba(${rr},${rg},${rb},${(0.76 * vis).toFixed(2)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(pet.pts[0].px, pet.pts[0].py);
        for (let j = 1; j < pet.pts.length; j++) ctx.lineTo(pet.pts[j].px, pet.pts[j].py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // 3. 微妙透明水晶玻璃罩高光弧线
      const domeTop = project(0, -sc * 0.92, 0);
      const domeL = project(-sc * 0.84, sc * 0.82, 0);
      const domeR = project(sc * 0.84, sc * 0.82, 0);
      if (domeTop && domeL && domeR) {
        ctx.strokeStyle = `rgba(255, 224, 238, ${(0.24 * vis).toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(domeL.px, domeL.py);
        ctx.bezierCurveTo(domeL.px, domeTop.py - 8, domeR.px, domeTop.py - 8, domeR.px, domeR.py);
        ctx.stroke();
      }

    } else if (this.effect === 'butterfly') {
      // 幻紫星蝶：实时 3D 扇动双翼 + 随扑翼同步上下悬停起伏 + 彩色琉璃翼面与翅脉
      const flap = Math.sin(tSec * 2.8) * 0.44;
      const bobY = -Math.sin(tSec * 2.8 - 0.72) * sc * 0.075;
      const cF = Math.cos(flap), sF = Math.sin(flap);
      const projWing = (x, y, z, side) => {
        const ax = Math.abs(x);
        const wx = side * ax * cF;
        const wz = z + ax * sF;
        return project(wx, y + bobY, wz);
      };

      const drawHalfWing = (side, isUpper) => {
        const pts = [];
        for (let i = 0; i <= 26; i++) {
          const t = (i / 26) * Math.PI;
          let x, y;
          if (isUpper) {
            x = sc * (0.06 + Math.sin(t) * 1.08 * (0.72 + 0.28 * Math.sin(t * 2)));
            y = -sc * (0.04 + Math.sin(t) * 0.88 * Math.cos(t * 0.62)) - sc * 0.10;
          } else {
            const tail = Math.exp(-Math.pow((t - 2.08) * 5.2, 2)) * sc * 0.28;
            x = sc * (0.05 + Math.sin(t) * 0.72) + tail * 0.35;
            y = sc * (0.12 + Math.pow(Math.sin(t * 0.85), 1.2) * 0.76) + tail;
          }
          const pr = projWing(side * x, y, 0, side);
          if (pr) pts.push(pr);
        }
        if (pts.length < 6) return;
        const pRoot = projWing(side * sc * 0.06, isUpper ? -sc * 0.08 : sc * 0.14, 0, side);
        const pTip = pts[Math.floor(pts.length * 0.45)];
        const wg = pRoot && pTip
          ? ctx.createLinearGradient(pRoot.px, pRoot.py, pTip.px, pTip.py)
          : null;
        if (wg) {
          wg.addColorStop(0, `rgba(${fr},${fg},${fb},${(0.62 * vis).toFixed(2)})`);
          wg.addColorStop(0.6, `rgba(92, 168, 246, ${(0.44 * vis).toFixed(2)})`);
          wg.addColorStop(1, `rgba(${rr},${rg},${rb},${(0.32 * vis).toFixed(2)})`);
          ctx.fillStyle = wg;
        } else {
          ctx.fillStyle = `rgba(${fr},${fg},${fb},${(0.48 * vis).toFixed(2)})`;
        }
        ctx.strokeStyle = `rgba(${rr},${rg},${rb},${(0.86 * vis).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(pts[0].px, pts[0].py);
        for (const p of pts) ctx.lineTo(p.px, p.py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 华丽翼脉线条
        if (pRoot) {
          ctx.strokeStyle = `rgba(240, 228, 255, ${(0.45 * vis).toFixed(2)})`;
          ctx.lineWidth = 1.0;
          for (const idxRatio of [0.25, 0.45, 0.65, 0.82]) {
            const tp = pts[Math.floor(pts.length * idxRatio)];
            if (!tp) continue;
            ctx.beginPath();
            ctx.moveTo(pRoot.px, pRoot.py);
            ctx.lineTo(tp.px, tp.py);
            ctx.stroke();
          }
        }
        // 前翅发光眼斑
        if (isUpper) {
          const ep = projWing(side * sc * 0.64, -sc * 0.36, sc * 0.03, side);
          if (ep) {
            ctx.strokeStyle = `rgba(255, 232, 174, ${(0.88 * vis).toFixed(2)})`;
            ctx.fillStyle = `rgba(116, 230, 255, ${(0.42 * vis).toFixed(2)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(ep.px, ep.py, sc * 0.11 * ep.depth, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
      };

      for (const side of [-1, 1]) {
        drawHalfWing(side, false);
        drawHalfWing(side, true);
      }

      // 纤细星光蝶身 + 弧形金触角（随扑翼悬停同步起伏）
      const bTop = project(0, -sc * 0.34 + bobY, sc * 0.03);
      const bBot = project(0, sc * 0.56 + bobY, sc * 0.03);
      if (bTop && bBot) {
        ctx.strokeStyle = `rgba(255, 240, 255, ${(0.92 * vis).toFixed(2)})`;
        ctx.lineWidth = Math.max(3.5, 5.2 * bTop.depth);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(bTop.px, bTop.py); ctx.lineTo(bBot.px, bBot.py); ctx.stroke();
      }
      for (const side of [-1, 1]) {
        const a0 = project(side * sc * 0.03, -sc * 0.32 + bobY, sc * 0.04);
        const a1 = project(side * sc * 0.14, -sc * 0.58 + bobY, sc * 0.04);
        const a2 = project(side * sc * 0.27, -sc * 0.66 + bobY, sc * 0.04);
        if (a0 && a1 && a2) {
          ctx.strokeStyle = `rgba(255, 224, 158, ${(0.88 * vis).toFixed(2)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(a0.px, a0.py); ctx.quadraticCurveTo(a1.px, a1.py, a2.px, a2.py); ctx.stroke();
          ctx.fillStyle = '#FFF6D8';
          ctx.beginPath(); ctx.arc(a2.px, a2.py, 2.8 * a2.depth, 0, Math.PI * 2); ctx.fill();
        }
      }

    } else if (this.effect === 'koi') {
      // 太极双锦鲤：真实绕池游动推进 + 头尾 S 形波浪摆尾 + 动态扩散金色水波涟漪
      for (let ri = 0; ri < 3; ri++) {
        const rep = (tSec * 0.34 + ri / 3) % 1.0;
        const rRad = sc * (0.28 + rep * 1.04);
        const rAlpha = Math.sin(rep * Math.PI) * 0.44 * vis;
        ctx.strokeStyle = `rgba(255, 214, 134, ${rAlpha.toFixed(2)})`;
        ctx.lineWidth = 1.35 * (1 - rep * 0.45);
        ctx.beginPath();
        for (let s = 0; s <= 36; s++) {
          const a = (s / 36) * Math.PI * 2;
          const pr = project(Math.cos(a) * rRad, sc * 0.32, Math.sin(a) * rRad);
          if (!pr) continue;
          if (s === 0) ctx.moveTo(pr.px, pr.py); else ctx.lineTo(pr.px, pr.py);
        }
        ctx.closePath();
        ctx.stroke();
      }

      const swimAdvance = tSec * 0.55;
      for (let fi = 0; fi < 2; fi++) {
        const baseAng = fi * Math.PI - swimAdvance;
        const yOff = fi === 0 ? -sc * 0.16 : sc * 0.12;
        const leftEdge = [], rightEdge = [];
        for (let s = 0; s <= 24; s++) {
          const u = s / 24;
          const theta = baseAng + u * 2.25;
          const isTail = u > 0.66;
          const halfW = isTail
            ? sc * (0.04 + Math.pow((u - 0.66) / 0.34, 1.2) * 0.25)
            : sc * Math.sin(Math.pow(u / 0.66, 0.72) * Math.PI) * 0.19;
          // 行波摆动：自鱼头向尾鳍传递的真实 S 形游动波
          const wave = Math.sin(u * 9.0 - tSec * 5.2 + fi * Math.PI) * sc * 0.068 * Math.pow(u, 0.85);
          const rC = sc * 0.64 + wave;
          const py = yOff + Math.sin(theta * 2) * sc * 0.12;
          const pL = project(Math.cos(theta) * (rC - halfW), py, Math.sin(theta) * (rC - halfW));
          const pR = project(Math.cos(theta) * (rC + halfW), py, Math.sin(theta) * (rC + halfW));
          if (pL && pR) { leftEdge.push(pL); rightEdge.push(pR); }
        }
        if (leftEdge.length > 4) {
          ctx.fillStyle = fi === 0
            ? `rgba(226, 74, 38, ${(0.64 * vis).toFixed(2)})`
            : `rgba(248, 212, 148, ${(0.52 * vis).toFixed(2)})`;
          ctx.strokeStyle = fi === 0
            ? `rgba(255, 224, 142, ${(0.90 * vis).toFixed(2)})`
            : `rgba(255, 248, 232, ${(0.88 * vis).toFixed(2)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(leftEdge[0].px, leftEdge[0].py);
          for (const p of leftEdge) ctx.lineTo(p.px, p.py);
          for (let j = rightEdge.length - 1; j >= 0; j--) ctx.lineTo(rightEdge[j].px, rightEdge[j].py);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }

    } else if (this.effect === 'heart') {
      // 星环之心：真实双拍「扑通-扑通」心跳律动 + 扩散 3D 心跳光波环
      const hbPh = tSec * 2.6;
      const beat = 1 + 0.055 * Math.pow(Math.max(0, Math.sin(hbPh)), 6) + 0.032 * Math.pow(Math.max(0, Math.sin(hbPh - 0.55)), 8);

      // 向外扩散的心跳能量光波环
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let wi = 0; wi < 2; wi++) {
        const wProg = (tSec * 0.42 + wi * 0.5) % 1.0;
        const wScale = 0.92 + wProg * 0.55;
        const wAlpha = (1 - wProg) * (1 - wProg) * 0.45 * vis;
        if (wAlpha > 0.02) {
          ctx.strokeStyle = `rgba(255, 178, 218, ${wAlpha.toFixed(2)})`;
          ctx.lineWidth = 1.8 * (1 - wProg * 0.5);
          ctx.beginPath();
          for (let i = 0; i <= 36; i++) {
            const t = (i / 36) * Math.PI * 2;
            const hx = (16 * Math.pow(Math.sin(t), 3) / 17.5) * sc * wScale;
            const hy = (-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17.5) * sc * wScale - sc * 0.12;
            const pr = project(hx, hy, 0);
            if (!pr) continue;
            if (i === 0) ctx.moveTo(pr.px, pr.py); else ctx.lineTo(pr.px, pr.py);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }
      ctx.restore();

      const rim = [];
      for (let i = 0; i <= 48; i++) {
        const t = (i / 48) * Math.PI * 2;
        const hx = (16 * Math.pow(Math.sin(t), 3) / 17.5) * sc * 0.98 * beat;
        const hy = (-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17.5) * sc * 0.98 * beat - sc * 0.12;
        const pr = project(hx, hy, 0);
        if (pr) rim.push(pr);
      }
      if (rim.length > 8) {
        const hc = project(0, -sc * 0.16, sc * 0.22);
        const hg = hc
          ? ctx.createRadialGradient(hc.px, hc.py, 4, hc.px, hc.py, sc * 1.05 * hc.depth)
          : null;
        if (hg) {
          hg.addColorStop(0, `rgba(255, 206, 232, ${(0.62 * vis).toFixed(2)})`);
          hg.addColorStop(0.55, `rgba(${fr},${fg},${fb},${(0.54 * vis).toFixed(2)})`);
          hg.addColorStop(1, `rgba(116, 22, 74, ${(0.44 * vis).toFixed(2)})`);
          ctx.fillStyle = hg;
        } else {
          ctx.fillStyle = `rgba(${fr},${fg},${fb},${(0.50 * vis).toFixed(2)})`;
        }
        ctx.strokeStyle = `rgba(${rr},${rg},${rb},${(0.92 * vis).toFixed(2)})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(rim[0].px, rim[0].py);
        for (const p of rim) ctx.lineTo(p.px, p.py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 立体宝石切面经线（前后鼓起呈现钻石立体感）
        for (const zSign of [-1, 1]) {
          ctx.strokeStyle = `rgba(255, 228, 242, ${(0.34 * vis).toFixed(2)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          for (let i = 0; i <= 24; i++) {
            const t = (i / 24) * Math.PI * 2;
            const hx = (16 * Math.pow(Math.sin(t), 3) / 17.5) * sc * 0.56 * beat;
            const hy = (-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17.5) * sc * 0.56 * beat - sc * 0.12;
            const pr = project(hx, hy, zSign * sc * 0.34 * beat);
            if (!pr) continue;
            if (i === 0) ctx.moveTo(pr.px, pr.py); else ctx.lineTo(pr.px, pr.py);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }

    } else if (this.effect === 'lotus') {
      // 莲池星灯：莲花随水波轻盈浮沉 + 三层莲瓣缓缓绽放吐息 + 扩散碧波水环
      const bobY = Math.sin(tSec * 1.45) * sc * 0.042;
      const bloomOpen = Math.sin(tSec * 1.25) * 0.14;

      // 3 道向外持续扩散的碧光池水涟漪
      for (let ri = 0; ri < 3; ri++) {
        const rep = (tSec * 0.30 + ri / 3) % 1.0;
        const rRad = sc * (0.98 + rep * 0.62);
        const rAlpha = Math.sin(rep * Math.PI) * 0.42 * vis;
        ctx.strokeStyle = `rgba(148, 248, 218, ${rAlpha.toFixed(2)})`;
        ctx.lineWidth = 1.3 * (1 - rep * 0.45);
        ctx.beginPath();
        for (let i = 0; i <= 32; i++) {
          const a = (i / 32) * Math.PI * 2;
          const pr = project(Math.cos(a) * rRad, sc * 0.42, Math.sin(a) * rRad);
          if (!pr) continue;
          if (i === 0) ctx.moveTo(pr.px, pr.py); else ctx.lineTo(pr.px, pr.py);
        }
        ctx.closePath();
        ctx.stroke();
      }

      const padPts = [];
      for (let i = 0; i <= 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        const pr = project(Math.cos(a) * sc * 1.12, sc * 0.40 + bobY * 0.6, Math.sin(a) * sc * 1.12);
        if (pr) padPts.push(pr);
      }
      if (padPts.length > 8) {
        ctx.fillStyle = `rgba(24, 96, 84, ${(0.42 * vis).toFixed(2)})`;
        ctx.strokeStyle = `rgba(124, 232, 200, ${(0.56 * vis).toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(padPts[0].px, padPts[0].py);
        for (const p of padPts) ctx.lineTo(p.px, p.py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      const lPetals = [];
      const lTiers = [
        { count: 10, open: 1.22 + bloomOpen * 1.1, len: sc * 0.96, wid: sc * 0.30, y0: sc * 0.30 + bobY, col: [66, 178, 160], rim: [196, 255, 240] },
        { count: 8, open: 0.86 + bloomOpen * 0.85, len: sc * 0.82, wid: sc * 0.28, y0: sc * 0.22 + bobY, col: [216, 126, 174], rim: [255, 224, 240] },
        { count: 6, open: 0.48 + bloomOpen * 0.55, len: sc * 0.62, wid: sc * 0.22, y0: sc * 0.14 + bobY, col: [242, 186, 118], rim: [255, 246, 212] }
      ];
      lTiers.forEach((td, ti) => {
        for (let pi = 0; pi < td.count; pi++) {
          const baseAng = (pi / td.count) * Math.PI * 2 + ti * 0.34;
          const pts = [];
          const shape = [[0, 0], [0.35, -0.82], [0.72, -0.68], [1.0, 0], [0.72, 0.68], [0.35, 0.82]];
          let zSum = 0;
          for (const [u, v] of shape) {
            const cup = Math.pow(u, 1.55) * td.open;
            const rOut = sc * 0.12 + u * td.len * Math.sin(cup + 0.32);
            const py = td.y0 - u * td.len * Math.cos(cup * 0.78);
            const ang = baseAng + (v * td.wid) / Math.max(rOut, sc * 0.18);
            const pr = project(Math.cos(ang) * rOut, py, Math.sin(ang) * rOut);
            if (pr) { pts.push(pr); zSum += pr.z2; }
          }
          if (pts.length === shape.length) lPetals.push({ pts, zAvg: zSum / pts.length, col: td.col, rim: td.rim });
        }
      });
      lPetals.sort((a, b) => b.zAvg - a.zAvg);
      for (const lp of lPetals) {
        ctx.fillStyle = `rgba(${lp.col[0]},${lp.col[1]},${lp.col[2]},${(0.50 * vis).toFixed(2)})`;
        ctx.strokeStyle = `rgba(${lp.rim[0]},${lp.rim[1]},${lp.rim[2]},${(0.84 * vis).toFixed(2)})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(lp.pts[0].px, lp.pts[0].py);
        for (let j = 1; j < lp.pts.length; j++) ctx.lineTo(lp.pts[j].px, lp.pts[j].py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // 中央金蕊莲心发光球（随呼吸明暗脉动）
      const coreP = project(0, -sc * 0.06 + bobY, 0);
      if (coreP) {
        const pulse = 0.88 + 0.18 * Math.sin(tSec * 2.4);
        const cr = sc * 0.22 * coreP.depth * pulse;
        const cg = ctx.createRadialGradient(coreP.px, coreP.py, 2, coreP.px, coreP.py, Math.max(6, cr));
        cg.addColorStop(0, `rgba(255, 252, 224, ${(0.96 * vis).toFixed(2)})`);
        cg.addColorStop(0.55, `rgba(248, 200, 96, ${(0.76 * vis).toFixed(2)})`);
        cg.addColorStop(1, 'rgba(248, 180, 72, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(coreP.px, coreP.py, cr, 0, Math.PI * 2);
        ctx.fill();
      }

    } else if (this.effect === 'phoenix') {
      // 凤舞九天：实时展翅翱翔烈焰朱雀 + 三条波浪流火长尾羽 + 皇冠凤首
      const flap = Math.sin(tSec * 2.4) * 0.40;
      const bobY = -Math.sin(tSec * 2.4 - 0.6) * sc * 0.08;
      const cF = Math.cos(flap), sF = Math.sin(flap);
      const projW = (x, y, z, side) => {
        const ax = Math.abs(x);
        return project(side * ax * cF, y + bobY, z + ax * sF);
      };

      // 宽广舒展烈焰羽翼（左右镜像，柔和飞羽上扬轮廓 + 锯齿飞羽尾沿）
      for (const side of [-1, 1]) {
        const topPts = [], botPts = [];
        for (let i = 0; i <= 18; i++) {
          const u = i / 18;
          const x = sc * (0.08 + u * 1.26);
          const yT = -sc * 0.10 - Math.sin(u * Math.PI * 0.72) * sc * 0.36 - u * u * sc * 0.24;
          const yB = yT + sc * (0.38 - u * 0.16) + Math.sin(u * 18) * sc * 0.068;
          const pT = projW(side * x, yT, sc * 0.04, side);
          const pB = projW(side * x, yB, -sc * 0.04, side);
          if (pT && pB) { topPts.push(pT); botPts.push(pB); }
        }
        if (topPts.length > 4) {
          const wg = ctx.createLinearGradient(topPts[0].px, topPts[0].py, topPts[topPts.length - 1].px, topPts[topPts.length - 1].py);
          wg.addColorStop(0, `rgba(232, 62, 24, ${(0.64 * vis).toFixed(2)})`);
          wg.addColorStop(0.55, `rgba(255, 168, 48, ${(0.56 * vis).toFixed(2)})`);
          wg.addColorStop(1, `rgba(255, 238, 152, ${(0.44 * vis).toFixed(2)})`);
          ctx.fillStyle = wg;
          ctx.strokeStyle = `rgba(255, 234, 156, ${(0.90 * vis).toFixed(2)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(topPts[0].px, topPts[0].py);
          for (const p of topPts) ctx.lineTo(p.px, p.py);
          for (let j = botPts.length - 1; j >= 0; j--) ctx.lineTo(botPts[j].px, botPts[j].py);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }

      // 三条实时正弦波浪摆动的流火长尾羽
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let ti = 0; ti < 3; ti++) {
        const spread = (ti - 1) * sc * 0.26;
        let prev = null;
        for (let s = 0; s <= 22; s++) {
          const u = s / 22;
          const tx = spread * u + Math.sin(u * 5.2 - tSec * 3.8 + ti * 1.4) * sc * 0.20 * u;
          const ty = sc * 0.10 + u * sc * 1.04 + bobY;
          const tz = -sc * 0.08 * u + Math.cos(u * 3.8 - tSec * 3.2 + ti) * sc * 0.10;
          const pr = project(tx, ty, tz);
          if (pr && prev) {
            ctx.strokeStyle = `rgba(255, ${Math.round(145 + (1 - u) * 85)}, ${Math.round(52 + (1 - u) * 90)}, ${((0.88 - u * 0.35) * vis).toFixed(2)})`;
            ctx.lineWidth = Math.max(1.2, (3.8 - u * 2.2) * pr.depth);
            ctx.beginPath(); ctx.moveTo(prev.px, prev.py); ctx.lineTo(pr.px, pr.py); ctx.stroke();
          }
          if (s === 22 && pr) {
            ctx.fillStyle = `rgba(255, 246, 186, ${(0.96 * vis).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(pr.px, pr.py, 5.2 * pr.depth, 0, Math.PI * 2); ctx.fill();
          }
          prev = pr;
        }
      }
      ctx.restore();

      // 优雅凤首、明眸、弯喙、三支飘逸凤冠顶翎与修长火凤之躯
      const pHead = project(sc * 0.03, -sc * 0.66 + bobY, sc * 0.08);
      const pBeak = project(sc * 0.18, -sc * 0.62 + bobY, sc * 0.08);
      const pNeck = project(-sc * 0.03, -sc * 0.36 + bobY, sc * 0.06);
      const pChest = project(0, -sc * 0.08 + bobY, sc * 0.04);
      const pTailR = project(0, sc * 0.22 + bobY, 0);
      if (pHead && pNeck && pChest && pTailR) {
        ctx.strokeStyle = `rgba(255, 224, 128, ${(0.95 * vis).toFixed(2)})`;
        ctx.lineWidth = Math.max(4.5, 8.2 * pChest.depth);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(pHead.px, pHead.py);
        ctx.bezierCurveTo(pNeck.px, pNeck.py, pChest.px, pChest.py, pTailR.px, pTailR.py);
        ctx.stroke();

        // 清晰凤首圆冠 + 金喙 + 凤目
        const hr = Math.max(5.5, 9.5 * pHead.depth);
        ctx.fillStyle = `rgba(255, 234, 152, ${(0.96 * vis).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(pHead.px, pHead.py, hr, 0, Math.PI * 2); ctx.fill();
        if (pBeak) {
          ctx.beginPath();
          ctx.moveTo(pHead.px + hr * 0.5, pHead.py - hr * 0.35);
          ctx.lineTo(pBeak.px, pBeak.py);
          ctx.lineTo(pHead.px + hr * 0.4, pHead.py + hr * 0.42);
          ctx.closePath();
          ctx.fill();
        }
        // 三支飘逸凤冠羽翎
        for (let ci = 0; ci < 3; ci++) {
          const pCrest = project(-sc * (0.14 + ci * 0.07), -sc * (0.86 - ci * 0.06) + bobY + Math.sin(tSec * 3.5 + ci) * 4, sc * 0.04);
          if (pCrest) {
            ctx.strokeStyle = `rgba(255, 240, 172, ${(0.90 * vis).toFixed(2)})`;
            ctx.lineWidth = Math.max(1.4, 2.2 * pHead.depth);
            ctx.beginPath();
            ctx.moveTo(pHead.px - hr * 0.2, pHead.py - hr * 0.5);
            ctx.quadraticCurveTo((pHead.px + pCrest.px) * 0.5, pCrest.py - 6, pCrest.px, pCrest.py);
            ctx.stroke();
            ctx.fillStyle = '#FFF9DC';
            ctx.beginPath(); ctx.arc(pCrest.px, pCrest.py, 2.5 * pCrest.depth, 0, Math.PI * 2); ctx.fill();
          }
        }
      }

    } else if (this.effect === 'crown') {
      // 星钻皇冠：实体 24K 鎏金冠带 + 8 拱顶金肋 + 8 颗闪烁彩宝钻石
      const bandTop = [], bandBot = [];
      for (let i = 0; i <= 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        const pT = project(Math.cos(a) * sc * 0.76, sc * 0.24, Math.sin(a) * sc * 0.76);
        const pB = project(Math.cos(a) * sc * 0.76, sc * 0.48, Math.sin(a) * sc * 0.76);
        if (pT && pB) { bandTop.push(pT); bandBot.push(pB); }
      }
      const fTop = bandTop.filter((p) => p.z2 <= 18).sort((a, b) => a.px - b.px);
      const fBot = bandBot.filter((p) => p.z2 <= 18).sort((a, b) => a.px - b.px);
      if (fTop.length > 2 && fBot.length > 2) {
        const bg = ctx.createLinearGradient(fTop[0].px, 0, fTop[fTop.length - 1].px, 0);
        bg.addColorStop(0, `rgba(148, 98, 28, ${(0.68 * vis).toFixed(2)})`);
        bg.addColorStop(0.5, `rgba(248, 206, 108, ${(0.74 * vis).toFixed(2)})`);
        bg.addColorStop(1, `rgba(148, 98, 28, ${(0.68 * vis).toFixed(2)})`);
        ctx.fillStyle = bg;
        ctx.strokeStyle = `rgba(255, 242, 194, ${(0.92 * vis).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(fTop[0].px, fTop[0].py);
        for (const p of fTop) ctx.lineTo(p.px, p.py);
        for (let j = fBot.length - 1; j >= 0; j--) ctx.lineTo(fBot[j].px, fBot[j].py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // 8 拱金尖 + 皇家穹肋 + 闪烁彩钻宝石
      const gemCols = ['#FF5B8C', '#62D8FF', '#FFF3B0', '#C48CFF'];
      for (let sp = 0; sp < 8; sp++) {
        const a = (sp / 8) * Math.PI * 2;
        const pL = project(Math.cos(a - 0.34) * sc * 0.76, sc * 0.24, Math.sin(a - 0.34) * sc * 0.76);
        const pPeak = project(Math.cos(a) * sc * 0.84, -sc * 0.52, Math.sin(a) * sc * 0.84);
        const pR = project(Math.cos(a + 0.34) * sc * 0.76, sc * 0.24, Math.sin(a + 0.34) * sc * 0.76);
        const pApex = project(0, -sc * 0.84, 0);
        if (pL && pPeak && pR) {
          ctx.strokeStyle = `rgba(255, 224, 138, ${(0.84 * vis).toFixed(2)})`;
          ctx.fillStyle = `rgba(214, 158, 56, ${(0.30 * vis).toFixed(2)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(pL.px, pL.py); ctx.lineTo(pPeak.px, pPeak.py); ctx.lineTo(pR.px, pR.py); ctx.closePath();
          ctx.fill(); ctx.stroke();
          if (pApex) {
            ctx.beginPath(); ctx.moveTo(pPeak.px, pPeak.py); ctx.quadraticCurveTo((pPeak.px + pApex.px) * 0.5, pApex.py - 8, pApex.px, pApex.py); ctx.stroke();
          }
          // 闪烁切面主钻
          const twinkle = 0.72 + 0.28 * Math.sin(tSec * 4.5 + sp * 1.3);
          ctx.fillStyle = gemCols[sp % gemCols.length];
          ctx.globalAlpha = twinkle * vis;
          ctx.beginPath(); ctx.arc(pPeak.px, pPeak.py, 5.2 * pPeak.depth, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(pPeak.px - 1, pPeak.py - 1, 2.2 * pPeak.depth, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

    } else if (this.effect === 'sakura') {
      // 樱吹雪树：苍劲樱花古干枝 + 5 团柔粉樱花云冠（随春风轻摇）
      const sway = Math.sin(tSec * 1.45) * sc * 0.055;
      ctx.strokeStyle = `rgba(116, 72, 64, ${(0.84 * vis).toFixed(2)})`;
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const p = project(Math.sin(u * Math.PI * 1.15) * sc * 0.16 + sway * u, sc * 1.04 - u * sc * 1.46, 0);
        if (!p) continue;
        if (i === 0) ctx.moveTo(p.px, p.py); else ctx.lineTo(p.px, p.py);
      }
      ctx.stroke();

      const clouds = [
        { cx: 0, cy: -sc * 0.58, cz: 0, rx: sc * 0.68, ry: sc * 0.34 },
        { cx: -sc * 0.56, cy: -sc * 0.28, cz: sc * 0.14, rx: sc * 0.52, ry: sc * 0.30 },
        { cx: sc * 0.58, cy: -sc * 0.34, cz: -sc * 0.12, rx: sc * 0.54, ry: sc * 0.30 },
        { cx: -sc * 0.22, cy: -sc * 0.16, cz: -sc * 0.38, rx: sc * 0.46, ry: sc * 0.26 },
        { cx: sc * 0.26, cy: -sc * 0.14, cz: sc * 0.36, rx: sc * 0.44, ry: sc * 0.25 }
      ];
      for (const cl of clouds) {
        const pc = project(cl.cx + sway, cl.cy, cl.cz);
        if (!pc) continue;
        const erx = cl.rx * pc.depth, ery = cl.ry * pc.depth;
        const cg = ctx.createRadialGradient(pc.px, pc.py - ery * 0.2, 4, pc.px, pc.py, Math.max(10, erx));
        cg.addColorStop(0, `rgba(255, 224, 240, ${(0.52 * vis).toFixed(2)})`);
        cg.addColorStop(0.58, `rgba(232, 128, 180, ${(0.40 * vis).toFixed(2)})`);
        cg.addColorStop(1, 'rgba(168, 66, 124, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.ellipse(pc.px, pc.py, erx, ery, 0, 0, Math.PI * 2); ctx.fill();
      }

    } else if (this.effect === 'whale') {
      // 星海蓝鲸：实时行波游动 3D 透明水晶座头鲸 + 划水长胸鳍 + 鲸背星尘喷雾
      const topPts = [], botPts = [];
      for (let i = 0; i <= 26; i++) {
        const u = i / 26;
        const x = (-0.98 + u * 1.96) * sc;
        const swimWave = Math.sin(u * 4.6 - tSec * 2.8) * sc * 0.14 * Math.pow(u, 1.15);
        const arch = -Math.sin(u * Math.PI) * sc * 0.12 + swimWave;
        const rB = u > 0.82 ? sc * 0.05 : Math.sin(Math.pow(u / 0.82, 0.62) * Math.PI) * sc * 0.32;
        const pT = project(x, arch - rB, 0);
        const pB = project(x, arch + rB * 0.85, 0);
        if (pT && pB) { topPts.push(pT); botPts.push(pB); }
      }
      if (topPts.length > 6) {
        const wg = ctx.createLinearGradient(topPts[0].px, topPts[0].py, topPts[topPts.length - 1].px, botPts[botPts.length - 1].py);
        wg.addColorStop(0, `rgba(116, 228, 255, ${(0.56 * vis).toFixed(2)})`);
        wg.addColorStop(0.55, `rgba(38, 142, 212, ${(0.48 * vis).toFixed(2)})`);
        wg.addColorStop(1, `rgba(92, 218, 248, ${(0.38 * vis).toFixed(2)})`);
        ctx.fillStyle = wg;
        ctx.strokeStyle = `rgba(208, 248, 255, ${(0.88 * vis).toFixed(2)})`;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(topPts[0].px, topPts[0].py);
        for (const p of topPts) ctx.lineTo(p.px, p.py);
        for (let j = botPts.length - 1; j >= 0; j--) ctx.lineTo(botPts[j].px, botPts[j].py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // 宽大尾鳍与缓慢划水胸鳍
      const flukeWave = Math.sin(4.6 - tSec * 2.8) * sc * 0.14;
      const fBase = project(sc * 0.80, flukeWave * 0.82, 0);
      const fL = project(sc * 0.96, flukeWave, -sc * 0.56);
      const fR = project(sc * 0.96, flukeWave, sc * 0.56);
      if (fBase && fL && fR) {
        ctx.fillStyle = `rgba(92, 214, 255, ${(0.50 * vis).toFixed(2)})`;
        ctx.strokeStyle = `rgba(220, 250, 255, ${(0.88 * vis).toFixed(2)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(fBase.px, fBase.py); ctx.lineTo(fL.px, fL.py); ctx.lineTo(fR.px, fR.py); ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
      const finRow = Math.sin(tSec * 2.2) * sc * 0.14;
      for (const side of [-1, 1]) {
        const p0 = project(-sc * 0.34, sc * 0.12, side * sc * 0.24);
        const p1 = project(-sc * 0.08, sc * 0.26 + finRow * 0.6, side * sc * 0.58);
        const p2 = project(sc * 0.06, sc * 0.38 + finRow, side * sc * 0.80);
        if (p0 && p1 && p2) {
          ctx.fillStyle = `rgba(112, 224, 255, ${(0.44 * vis).toFixed(2)})`;
          ctx.strokeStyle = `rgba(216, 248, 255, ${(0.82 * vis).toFixed(2)})`;
          ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.moveTo(p0.px, p0.py); ctx.quadraticCurveTo(p1.px, p1.py, p2.px, p2.py); ctx.lineTo(p0.px + 10, p0.py + 6); ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
      }

    } else if (this.effect === 'galaxy') {
      // 银河星系：耀眼脉动银核类星体 + 3 颗绕核发光行星 + 倾斜星环
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const coreP = project(0, -sc * 0.04, 0);
      if (coreP) {
        const pulse = 0.90 + 0.16 * Math.sin(tSec * 2.2);
        const cr = sc * 0.44 * coreP.depth * pulse;
        const cg = ctx.createRadialGradient(coreP.px, coreP.py, 2, coreP.px, coreP.py, Math.max(8, cr));
        cg.addColorStop(0, `rgba(255, 254, 244, ${(0.95 * vis).toFixed(2)})`);
        cg.addColorStop(0.32, `rgba(164, 198, 255, ${(0.62 * vis).toFixed(2)})`);
        cg.addColorStop(0.68, `rgba(182, 114, 246, ${(0.24 * vis).toFixed(2)})`);
        cg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.arc(coreP.px, coreP.py, cr, 0, Math.PI * 2); ctx.fill();
      }
      const planets = [
        { r: sc * 0.56, sp: 1.15, sz: 7.5, col: '#FFD488' },
        { r: sc * 0.88, sp: 0.72, sz: 9.5, col: '#7AD8FF' },
        { r: sc * 1.16, sp: 0.48, sz: 6.5, col: '#E0A8FF' }
      ];
      for (let pi = 0; pi < planets.length; pi++) {
        const pl = planets[pi];
        const a = tSec * pl.sp + pi * 2.1;
        const x = Math.cos(a) * pl.r, z = Math.sin(a) * pl.r;
        const pr = project(x, x * 0.30 - sc * 0.04, z);
        if (pr) {
          ctx.fillStyle = pl.col;
          ctx.beginPath(); ctx.arc(pr.px, pr.py, pl.sz * pr.depth, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(pr.px - 1.5, pr.py - 1.5, pl.sz * 0.35 * pr.depth, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();

    } else if (this.effect === 'lanterns') {
      // 天灯祈愿：14 盏 3D 立体孔明灯持续缓缓浮升摇曳（含真实内焰暖光与半透明灯罩！）
      const sorted = this.skyLanterns.map((l, idx) => {
        const y = sc * 1.15 - l.age * sc * 2.38;
        const swayX = Math.sin(tSec * 1.2 + l.phase) * sc * 0.07;
        const pr = project(l.bx + swayX, y, l.bz);
        return { l, idx, y, swayX, pr };
      }).filter((it) => it.pr).sort((a, b) => b.pr.z2 - a.pr.z2);

      for (const it of sorted) {
        const { l, pr } = it;
        const env = Math.sin(l.age * Math.PI);
        if (env <= 0.04) continue;
        const wL = l.size * 0.92 * pr.depth;
        const hL = l.size * 1.28 * pr.depth;
        const flick = 0.86 + 0.16 * Math.sin(tSec * 8.5 + l.phase);

        // 外圈暖金光晕
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const aura = ctx.createRadialGradient(pr.px, pr.py + hL * 0.25, 2, pr.px, pr.py, Math.max(8, wL * 2.2));
        aura.addColorStop(0, `rgba(255, 214, 118, ${(0.42 * flick * env * vis).toFixed(2)})`);
        aura.addColorStop(1, 'rgba(255, 118, 42, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath(); ctx.arc(pr.px, pr.py, wL * 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // 梯形圆顶孔明灯罩实体
        const lg = ctx.createLinearGradient(pr.px, pr.py - hL, pr.px, pr.py + hL);
        lg.addColorStop(0, `rgba(218, 62, 34, ${(0.76 * env * vis).toFixed(2)})`);
        lg.addColorStop(0.55, `rgba(255, 148, 52, ${(0.82 * env * vis).toFixed(2)})`);
        lg.addColorStop(1, `rgba(255, 236, 152, ${(0.92 * flick * env * vis).toFixed(2)})`);
        ctx.fillStyle = lg;
        ctx.strokeStyle = `rgba(255, 224, 142, ${(0.78 * env * vis).toFixed(2)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(pr.px - wL * 0.68, pr.py + hL * 0.85);
        ctx.quadraticCurveTo(pr.px - wL * 1.05, pr.py - hL * 0.18, pr.px - wL * 0.72, pr.py - hL * 0.82);
        ctx.quadraticCurveTo(pr.px, pr.py - hL * 1.10, pr.px + wL * 0.72, pr.py - hL * 0.82);
        ctx.quadraticCurveTo(pr.px + wL * 1.05, pr.py - hL * 0.18, pr.px + wL * 0.68, pr.py + hL * 0.85);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 底部跃动灯芯明火
        ctx.fillStyle = `rgba(255, 254, 234, ${(0.96 * flick * env * vis).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(pr.px, pr.py + hL * 0.62, Math.max(1.8, wL * 0.24 * flick), 0, Math.PI * 2); ctx.fill();
      }

    } else {
      // 万象焰火：4 组交错 3D 物理烟花全过程（湖面升空彗尾 → 顶点爆闪冲击环 → 3D 球形盛放 → 重力垂柳下落 → 星闪熄灭）
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      const launchY = sc * 1.12;
      const launchDur = 0.18;

      for (const b of this.liveBursts) {
        const ph = b.phase;
        const [cr, cg, cb] = b.col;
        const [ir, ig, ib] = b.innerCol;

        if (ph < launchDur) {
          // 阶段 1：礼花弹从湖面垂直升空，拖出明亮金尾与火光倒影
          const u = ph / launchDur;
          const ease = 1 - Math.pow(1 - u, 2.25);
          const curY = launchY + (b.oy - launchY) * ease;
          const tailU = Math.max(0, u - 0.18);
          const tailEase = 1 - Math.pow(1 - tailU, 2.25);
          const tailY = launchY + (b.oy - launchY) * tailEase;
          const wobble = Math.sin(u * 14 + b.baseOx) * sc * 0.018;

          const pHead = project(b.ox + wobble, curY, b.oz);
          const pTail = project(b.ox, tailY, b.oz);
          if (pHead && pTail) {
            const tg = ctx.createLinearGradient(pTail.px, pTail.py, pHead.px, pHead.py);
            tg.addColorStop(0, 'rgba(255, 198, 96, 0)');
            tg.addColorStop(0.65, `rgba(${cr}, ${cg}, ${cb}, ${(0.68 * vis).toFixed(2)})`);
            tg.addColorStop(1, `rgba(255, 255, 245, ${(0.98 * vis).toFixed(2)})`);
            ctx.strokeStyle = tg;
            ctx.lineWidth = Math.max(1.8, 3.0 * pHead.depth);
            ctx.beginPath();
            ctx.moveTo(pTail.px, pTail.py);
            ctx.lineTo(pHead.px, pHead.py);
            ctx.stroke();

            // 炽白升空弹头火球
            const hr = 7.5 * pHead.depth;
            const hg = ctx.createRadialGradient(pHead.px, pHead.py, 0.5, pHead.px, pHead.py, hr);
            hg.addColorStop(0, `rgba(255,255,255,${(1.0 * vis).toFixed(2)})`);
            hg.addColorStop(0.45, `rgba(255,222,138,${(0.75 * vis).toFixed(2)})`);
            hg.addColorStop(1, 'rgba(255,160,64,0)');
            ctx.fillStyle = hg;
            ctx.beginPath();
            ctx.arc(pHead.px, pHead.py, hr, 0, Math.PI * 2);
            ctx.fill();
          }
          continue;
        }

        // 阶段 2：顶点爆闪 + 饱满 3D 球形盛放 + 彩色大气辉光 + 长尾重力垂柳下落 + 尾段频闪消散
        const bt = (ph - launchDur) / (1 - launchDur); // 0..1
        const expand = 1 - Math.exp(-bt * 4.2);
        const tailBt = Math.max(0, bt - 0.34);
        const tailExpand = 1 - Math.exp(-tailBt * 4.2);
        const droop = bt * bt * sc * 0.54;
        const tailDroop = tailBt * tailBt * sc * 0.54;
        const fade = bt < 0.08 ? (bt / 0.08) : Math.pow(Math.max(0, 1 - (bt - 0.08) / 0.92), 0.72);

        // 彩色礼花核心与大气散射光晕（持续照亮夜空，让每朵礼花层次饱满）
        const pCenter = project(b.ox, b.oy + droop * 0.32, b.oz);
        if (pCenter && bt < 0.78) {
          const glowR = sc * b.scale * (0.28 + expand * 0.68) * pCenter.depth;
          const ga = (bt < 0.18 ? 0.52 : 0.26 * fade) * vis;
          const fg = ctx.createRadialGradient(pCenter.px, pCenter.py, 2, pCenter.px, pCenter.py, Math.max(10, glowR));
          fg.addColorStop(0, `rgba(255,255,250,${(ga * (bt < 0.18 ? 1.6 : 0.55)).toFixed(2)})`);
          fg.addColorStop(0.38, `rgba(${cr},${cg},${cb},${(ga * 0.72).toFixed(2)})`);
          fg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(pCenter.px, pCenter.py, glowR, 0, Math.PI * 2);
          ctx.fill();
        }

        if (fade <= 0.03) continue;
        for (const rd of b.rayDirs) {
          const len = rd.isInner ? rd.maxLen * 0.54 : rd.maxLen;
          const d0 = len * tailExpand;
          const d1 = len * expand;
          const midT = (tailBt + bt) * 0.5;
          const dM = len * (1 - Math.exp(-midT * 4.2));
          const droopM = midT * midT * sc * 0.54;

          const p0 = project(b.ox + rd.dx * d0, b.oy + rd.dy * d0 + tailDroop, b.oz + rd.dz * d0);
          const pM = project(b.ox + rd.dx * dM, b.oy + rd.dy * dM + droopM, b.oz + rd.dz * dM);
          const p1 = project(b.ox + rd.dx * d1, b.oy + rd.dy * d1 + droop, b.oz + rd.dz * d1);
          if (!p0 || !pM || !p1) continue;

          const strobe = bt > 0.62 ? (0.48 + 0.52 * Math.sin(tSec * 22 + rd.phase * 7)) : 1.0;
          const depthFade = Math.max(0.36, Math.min(1.0, 0.84 - p1.z2 / (sc * 2.5)));
          const alpha = fade * strobe * depthFade * vis;
          const rc = rd.isInner ? ir : cr;
          const gc = rd.isInner ? ig : cg;
          const bc = rd.isInner ? ib : cb;

          const grad = ctx.createLinearGradient(p0.px, p0.py, p1.px, p1.py);
          grad.addColorStop(0, `rgba(${rc},${gc},${bc},0)`);
          grad.addColorStop(0.50, `rgba(${rc},${gc},${bc},${(0.72 * alpha).toFixed(2)})`);
          grad.addColorStop(1, `rgba(255,253,242,${(1.0 * alpha).toFixed(2)})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = (rd.isInner ? 1.85 : 2.45) * p1.depth;
          ctx.beginPath();
          ctx.moveTo(p0.px, p0.py);
          ctx.quadraticCurveTo(pM.px, pM.py, p1.px, p1.py);
          ctx.stroke();

          // 彩色焰星外晕 + 炽白尖端
          ctx.fillStyle = `rgba(${rc},${gc},${bc},${(0.45 * alpha).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(p1.px, p1.py, (rd.isInner ? 3.2 : 4.4) * p1.depth, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(255,254,244,${(0.98 * alpha).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(p1.px, p1.py, (rd.isInner ? 1.7 : 2.35) * p1.depth, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    ctx.restore();
  }

  _drawSprite(ctx, sprite, x, y, size, alpha) {
    if (alpha <= 0.02 || size <= 0.4) return;
    ctx.globalAlpha = Math.min(1, alpha);
    if (sprite) {
      const half = size * 0.5;
      ctx.drawImage(sprite, x - half, y - half, size, size);
    } else {
      ctx.fillStyle = `rgba(255,255,255,${Math.min(1, alpha).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x, y, size * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawRibbonPass(ctx, projectedCurve, frontPass, tSec) {
    const { r, g, b } = this.rgb;
    const lr = Math.min(255, Math.round(r + (255 - r) * 0.62));
    const lg = Math.min(255, Math.round(g + (255 - g) * 0.62));
    const lb = Math.min(255, Math.round(b + (255 - b) * 0.62));
    const pulseU = (tSec * 0.22) % 1.0;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 1; i < projectedCurve.length; i++) {
      const a = projectedCurve[i - 1];
      const c = projectedCurve[i];
      if (!a || !c) continue;
      const isFront = (a.z2 + c.z2) * 0.5 <= 12;
      if (isFront !== frontPass) continue;

      const u = c.u;
      const taper = Math.sin(u * Math.PI);
      const distPulse = Math.abs(((u - pulseU + 1.5) % 1) - 0.5);
      const headBoost = Math.max(0, 1 - distPulse * 6.5) * 0.45;
      const baseAlpha = ((frontPass ? 0.90 : 0.20) * (0.26 + 0.74 * taper) + headBoost * (frontPass ? 0.3 : 0.08)) * this.ribbonAlpha;
      const widthBase = (frontPass ? 1.35 : 0.80) * c.depth * (0.48 + 0.68 * taper) * (0.72 + 0.28 * this.ribbonAlpha);

      ctx.strokeStyle = `rgba(${lr},${lg},${lb},${Math.min(0.42, baseAlpha * 0.36).toFixed(2)})`;
      ctx.lineWidth = widthBase * 4.8;
      ctx.beginPath();
      ctx.moveTo(a.px, a.py);
      ctx.lineTo(c.px, c.py);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255,255,255,${Math.min(1, baseAlpha).toFixed(2)})`;
      ctx.lineWidth = Math.max(0.65, widthBase);
      ctx.beginPath();
      ctx.moveTo(a.px, a.py);
      ctx.lineTo(c.px, c.py);
      ctx.stroke();
    }
  }

  // 将原先的圆点全部替换为可点击放大的立体微缩照片挂卡
  _drawPhotoCards(ctx, project, tSec, k) {
    this.hitCards = [];
    if (k > 0.68) return;
    const pool = this.getActivePhotoPool();
    if (!pool.length) return;

    const visible = [];
    const stageCx = this.w * this.centerXRatio;
    const stageCy = this.h * this.centerYRatio;
    for (let idx = 0; idx < this.photoSlots.length; idx++) {
      const sl = this.photoSlots[idx];
      // 聚拢造型时将照片环适度外扩，环绕烘托 3D 主体而不横切穿心！
      const pr = project(sl.tx * 1.24, sl.ty * 1.06, sl.tz * 1.24);
      if (!pr || pr.z2 > this.sc * 0.42) continue;
      // 避让正前方主体核心区：若前景小卡落在正中心，顺滑外推到外侧星环上
      const dxC = pr.px - stageCx;
      const dyC = pr.py - stageCy;
      const distC = Math.hypot(dxC, dyC);
      const minClear = this.sc * 0.56 * pr.depth;
      if (pr.z2 < this.sc * 0.12 && distC < minClear) {
        const angC = distC > 1 ? Math.atan2(dyC, dxC) : (idx * 1.05);
        pr.px = stageCx + Math.cos(angC) * minClear;
        pr.py = stageCy + Math.sin(angC) * minClear * 0.82;
      }
      visible.push({ sl, pr, idx });
    }
    // 远的先画、近的后画（正确的 3D 遮挡层次）
    visible.sort((a, b) => b.pr.z2 - a.pr.z2);

    const aGlobal = Math.min(1, 1 - k * 1.42);
    ctx.save();
    for (const item of visible) {
      const { sl, pr } = item;
      const pIdx = sl.photoIdx % pool.length;
      const photo = pool[pIdx];
      const cardW = Math.max(15, Math.min(44, sl.size * 0.86 * pr.depth));
      const cardH = cardW * 1.18;
      const sway = Math.sin(tSec * 1.45 + sl.phase) * 0.09;

      // 1. 柔和暖光背晕
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      this._drawSprite(ctx, this.sprites.warm, pr.px, pr.py, cardW * 2.2, 0.56 * aGlobal);
      ctx.restore();

      // 2. 立体拍立得微缩照片卡（带暖白相框与细阴影）
      ctx.save();
      ctx.globalAlpha = aGlobal;
      ctx.translate(pr.px, pr.py);
      ctx.rotate(sway);

      const hw = cardW * 0.5, hh = cardH * 0.5;
      const pad = Math.max(1.8, cardW * 0.085);
      const botChin = Math.max(3.0, cardH * 0.16);

      ctx.shadowColor = 'rgba(0, 0, 0, 0.62)';
      ctx.shadowBlur = 7;
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(-hw, -hh, cardW, cardH);
      ctx.shadowBlur = 0;

      // 照片画面（等比裁切铺满）
      const imgW = cardW - pad * 2;
      const imgH = cardH - pad - botChin;
      if (photo && photo.img && imgW > 2 && imgH > 2) {
        drawCoverImage(ctx, photo.img, -hw + pad, -hh + pad, imgW, imgH);
      }

      // 极细高光框边（提示精致可点质感）
      ctx.strokeStyle = 'rgba(255, 240, 210, 0.72)';
      ctx.lineWidth = 0.85;
      ctx.strokeRect(-hw, -hh, cardW, cardH);

      // 顶部极细金钉/丝线扣点
      ctx.fillStyle = '#FFD982';
      ctx.beginPath();
      ctx.arc(0, -hh + 1.2, Math.max(1.2, cardW * 0.065), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 记录命中区（按前景优先顺序插入）
      this.hitCards.unshift({
        cx: pr.px,
        cy: pr.py,
        halfW: hw,
        halfH: hh,
        photoIdx: pIdx,
        slotIdx: item.idx,
        z2: pr.z2
      });
    }
    ctx.restore();
  }

  // 点击照片后的居中顺滑放大拍立得灯箱
  _drawZoomedPhoto(ctx) {
    this.lightboxRect = null;
    const zp = this.zoomedPhoto;
    if (!zp) return;
    const pool = this.getActivePhotoPool();
    if (!pool.length) { this.zoomedPhoto = null; return; }

    if (zp.closing) {
      zp.progress -= 0.14;
      if (zp.progress <= 0) {
        this.zoomedPhoto = null;
        return;
      }
    } else {
      zp.progress = Math.min(1, zp.progress + (1 - zp.progress) * 0.22 + 0.02);
    }

    const p = zp.progress;
    const ease = 1 - Math.pow(1 - p, 3);
    const photo = pool[zp.photoIdx % pool.length];

    const targetW = Math.min(this.w * 0.74, 272);
    const targetH = targetW * 1.24;
    const curW = 24 + (targetW - 24) * ease;
    const curH = 28 + (targetH - 28) * ease;
    const cx = zp.fromX + (this.w * 0.5 - zp.fromX) * ease;
    const cy = zp.fromY + (this.h * 0.45 - zp.fromY) * ease;
    const x = cx - curW * 0.5;
    const y = cy - curH * 0.5;

    ctx.save();
    // 柔暗星河遮罩
    ctx.fillStyle = `rgba(2, 6, 14, ${(0.74 * ease).toFixed(2)})`;
    ctx.fillRect(0, 0, this.w, this.h);

    ctx.globalAlpha = Math.min(1, ease * 1.15);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = 28;
    ctx.fillStyle = '#FAF6EE';
    ctx.fillRect(x, y, curW, curH);
    ctx.shadowBlur = 0;

    ctx.strokeStyle = 'rgba(255, 224, 172, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, curW, curH);

    const pad = Math.max(8, curW * 0.048);
    const chin = Math.max(38, curH * 0.16);
    const imgW = curW - pad * 2;
    const imgH = curH - pad - chin;
    if (photo && photo.img && imgW > 8 && imgH > 8) {
      drawCoverImage(ctx, photo.img, x + pad, y + pad, imgW, imgH);
    }

    // 底部拍立得手写感说明 + 页码
    if (ease > 0.6) {
      ctx.fillStyle = '#2B221D';
      ctx.font = 'italic 14px Georgia, "Songti SC", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const cap = (photo && photo.caption) || `第 ${zp.photoIdx + 1} 张`;
      ctx.fillText(`${cap}  ·  ${zp.photoIdx + 1}/${pool.length}`, cx, y + curH - chin * 0.52);

      // 左右切图轻提示（多图时显示柔和圆形暗底胶囊，不压照片边）
      if (pool.length > 1) {
        const navY = y + pad + imgH * 0.5;
        for (const nav of [{ nx: x + pad + 18, ch: '‹' }, { nx: x + curW - pad - 18, ch: '›' }]) {
          ctx.fillStyle = 'rgba(10, 18, 32, 0.52)';
          ctx.beginPath();
          ctx.arc(nav.nx, navY, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
          ctx.font = 'bold 18px sans-serif';
          ctx.fillText(nav.ch, nav.nx, navY - 0.5);
        }
      }

      // 下方圆形关闭按钮
      const closeX = this.w * 0.5;
      const closeY = Math.min(this.h - 32, y + curH + 34);
      ctx.fillStyle = 'rgba(20, 32, 52, 0.85)';
      ctx.strokeStyle = 'rgba(220, 238, 255, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(closeX, closeY, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F5FAFF';
      ctx.font = '15px sans-serif';
      ctx.fillText('×', closeX, closeY + 0.5);

      ctx.fillStyle = 'rgba(210, 226, 246, 0.72)';
      ctx.font = '11px sans-serif';
      ctx.fillText(pool.length > 1 ? '点照片左右切图 · 点空白处收起' : '点空白处收起相片', closeX, closeY + 28);

      this.lightboxRect = { x, y, w: curW, h: curH, closeX, closeY };
    }
    ctx.restore();
  }

  _drawEditorial(ctx) {
    const ed = this.editorial;
    if (!ed) return;
    // 放大看照片时自动隐去底部诗意文案，避免视觉干扰
    const zoomFade = this.zoomedPhoto ? Math.max(0, 1 - this.zoomedPhoto.progress * 1.8) : 1;
    if (zoomFade <= 0.04) return;

    const w = this.w, h = this.h;
    const { r, g, b } = this.rgb;
    const baseY = h * 0.72;

    ctx.save();
    ctx.globalAlpha = zoomFade;
    const scrim = ctx.createLinearGradient(0, baseY - 36, 0, h);
    scrim.addColorStop(0, 'rgba(2, 6, 14, 0)');
    scrim.addColorStop(0.38, 'rgba(2, 6, 14, 0.52)');
    scrim.addColorStop(1, 'rgba(2, 6, 14, 0.88)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, baseY - 36, w, h - baseY + 36);

    const title = String(ed.title || '').trim();
    let curY = baseY + 12;
    if (title) {
      ctx.shadowColor = `rgba(${Math.min(255, r + 60)},${Math.min(255, g + 60)},${Math.min(255, b + 60)},0.65)`;
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#F6FAFF';
      ctx.font = 'italic 26px Georgia, "Times New Roman", "Songti SC", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title.slice(0, 26), w * 0.5, curY);
      ctx.shadowBlur = 0;
      curY += 20;
    }

    const lineW = Math.min(w * 0.62, 220);
    const lg = ctx.createLinearGradient(w * 0.5 - lineW * 0.5, 0, w * 0.5 + lineW * 0.5, 0);
    lg.addColorStop(0, 'rgba(255,255,255,0)');
    lg.addColorStop(0.5, 'rgba(232,244,255,0.45)');
    lg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(w * 0.5 - lineW * 0.5, curY, lineW, 1);
    curY += 18;

    const rawLines = String(ed.message || '').split('\n').filter(Boolean);
    const lines = [];
    for (const rl of rawLines) {
      let s = rl.trim();
      while (s.length > 20 && lines.length < 3) {
        lines.push(s.slice(0, 20));
        s = s.slice(20);
      }
      if (s && lines.length < 3) lines.push(s);
    }
    ctx.fillStyle = 'rgba(236, 244, 255, 0.90)';
    ctx.font = '13px "PingFang SC", "Songti SC", sans-serif';
    ctx.textAlign = 'center';
    for (const ln of lines) {
      ctx.fillText(ln, w * 0.5, curY);
      curY += 20;
    }

    if (ed.recipient) {
      ctx.fillStyle = 'rgba(198, 220, 244, 0.78)';
      ctx.font = 'italic 12px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText(`— 给 ${String(ed.recipient).slice(0, 12)}`, w - 26, Math.min(h - 24, curY + 6));
    }

    if (ed.hint) {
      ctx.fillStyle = 'rgba(222, 236, 252, 0.80)';
      ctx.font = '11.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ed.hint, w * 0.5, h - 12);
    }
    ctx.restore();
  }

  tick(ts) {
    if (!this.running) return;
    if (ts - this.lastFrame < 24) {
      this.canvas.requestAnimationFrame((t) => this.tick(t));
      return;
    }
    const dtSec = this.lastFrame ? Math.min(0.06, Math.max(0.016, (ts - this.lastFrame) * 0.001)) : 0.025;
    this.lastFrame = ts;

    const ctx = this.ctx;
    const tSec = ts * 0.0018;
    const wantScat = this.state === 'scattered' ? 1 : 0;
    this.scatterProgress += (wantScat - this.scatterProgress) * 0.08;
    this.scale += (this.targetScale - this.scale) * 0.18;
    this.salvoBoost *= 0.92;

    const isFrontScene = this.effect === 'moon' || this.effect === 'nianshou' || this.effect === 'butterfly' || this.effect === 'phoenix' || this.effect === 'whale';
    const pausedForLightbox = Boolean(this.zoomedPhoto && !this.zoomedPhoto.closing);
    if (!pausedForLightbox) {
      if (isFrontScene) {
        this.orbitRotY += 0.0070 + this.salvoBoost * 0.018;
      } else {
        this.rotY += (this.effect === 'fireworks' || this.effect === 'lanterns' ? 0.0024 : 0.0046) + this.salvoBoost * 0.016;
        this.orbitRotY = this.rotY;
      }
      // 推进天灯祈愿 14 盏孔明灯持续缓缓浮升循环
      if (this.effect === 'lanterns' && this.skyLanterns.length) {
        for (const sl of this.skyLanterns) {
          sl.age += dtSec * (sl.speed + this.salvoBoost * 0.04);
          if (sl.age >= 1.0) sl.age -= 1.0;
        }
      }
      // 推进万象焰火 4 组礼花的升空/爆破/下落循环时钟
      if (this.effect === 'fireworks' && this.liveBursts.length) {
        for (const b of this.liveBursts) {
          b.phase += dtSec * (b.speed + this.salvoBoost * 0.12);
          if (b.phase >= 1.0) {
            b.phase -= 1.0;
            b.ox = b.baseOx + (Math.random() - 0.5) * this.sc * 0.24;
            b.oy = b.baseOy + (Math.random() - 0.5) * this.sc * 0.16;
            b.oz = b.baseOz + (Math.random() - 0.5) * this.sc * 0.20;
          }
        }
      }
      // 推进各场景专属动态漂浮火星/花粉/水泡/星屑粒子池
      for (const em of this.liveEmbers) {
        em.age += dtSec * em.speed;
        if (em.age >= 1.0) {
          em.age -= 1.0;
          em.angle = Math.random() * Math.PI * 2;
        }
      }
    }

    if (this.transparentBg) {
      ctx.clearRect(0, 0, this.w, this.h);
    } else {
      this._drawAtmosphere(ctx, tSec);
    }

    const cx = this.w * this.centerXRatio;
    const cy = this.h * this.centerYRatio;
    const fov = 420;
    const bodyRotY = isFrontScene ? (this.rotY + Math.sin(tSec * 0.58) * 0.26) : this.rotY;
    const cosY = Math.cos(bodyRotY), sinY = Math.sin(bodyRotY);
    const cosOY = Math.cos(this.orbitRotY), sinOY = Math.sin(this.orbitRotY);
    const cosX = Math.cos(this.rotX), sinX = Math.sin(this.rotX);
    const k = this.scatterProgress;

    const projectWith = (lx, ly, lz, cY, sY) => {
      const x1 = lx * cY - lz * sY;
      const z1 = lx * sY + lz * cY;
      const y2 = ly * cosX - z1 * sinX;
      const z2 = ly * sinX + z1 * cosX;
      const depth = (fov / (fov + z2 + 195)) * this.scale;
      if (depth <= 0.12) return null;
      return { px: cx + x1 * depth, py: cy + y2 * depth, z2, depth };
    };
    const project = (lx, ly, lz) => projectWith(lx, ly, lz, cosY, sinY);
    const projectOrbit = (lx, ly, lz) => projectWith(lx, ly, lz, cosOY, sinOY);

    // 1. 冰湖底部光晕 & 有机星轨漩涡
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const floorProj = project(0, this.sc * 1.14, 0);
    if (floorProj && k < 0.7) {
      const { r, g, b } = this.rgb;
      const reflR = this.sc * 1.40 * floorProj.depth;
      ctx.save();
      ctx.translate(floorProj.px, floorProj.py + 8);
      ctx.scale(1, 0.34);
      const refl = ctx.createRadialGradient(0, 0, 2, 0, 0, Math.max(10, reflR));
      refl.addColorStop(0, `rgba(${Math.min(255, r + 95)},${Math.min(255, g + 95)},${Math.min(255, b + 95)},${(0.28 * (1 - k)).toFixed(2)})`);
      refl.addColorStop(0.55, `rgba(${r},${g},${b},${(0.10 * (1 - k)).toFixed(2)})`);
      refl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = refl;
      ctx.beginPath();
      ctx.arc(0, 0, reflR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const ringSpin = this.orbitRotY * 0.50;
    const cR = Math.cos(ringSpin), sR = Math.sin(ringSpin);
    for (const gp of this.groundRings) {
      const gx = gp.tx * cR - gp.tz * sR;
      const gz = gp.tx * sR + gp.tz * cR;
      const lx = gx * (1 + k * 0.9);
      const ly = gp.ty + k * 36;
      const lz = gz * (1 + k * 0.9);
      const y2 = ly * cosX - lz * sinX;
      const z2 = ly * sinX + lz * cosX;
      const depth = (fov / (fov + z2 + 195)) * this.scale;
      if (depth <= 0.12) continue;
      const tw = 0.48 + 0.52 * Math.sin(tSec * 2.4 + gp.phase);
      this._drawSprite(ctx, this.sprites.dust, cx + lx * depth, cy + y2 * depth, gp.r * 4.4 * depth, gp.bright * tw * (1 - k * 0.5));
    }

    // 2. 螺旋丝带背面段
    const ribbonProjFn = isFrontScene ? projectOrbit : project;
    const projRibbons = this.ribbonCurves.map((curve) =>
      curve.map((pt) => {
        const pr = ribbonProjFn(pt.x * (1 + k * 1.4), pt.y * (1 + k * 0.5), pt.z * (1 + k * 1.4));
        return pr ? { ...pr, u: pt.u } : null;
      })
    );
    if (k < 0.75) {
      const softRib = (this.effect === 'tree' || this.effect === 'nianshou') ? 0.88 : 0.42;
      ctx.globalAlpha = (1 - k * 1.2) * softRib;
      for (const prc of projRibbons) this._drawRibbonPass(ctx, prc, false, tSec);
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // 3. 实体 3D 体积核心 + 清晰结构轮廓层（保证主体一眼立辨、饱满不空洞！）
    this._drawStructure(ctx, project, tSec, k);

    // 4. 柔和体积底光 + 2,200+ 颗锐利晶莹星尘 + 前景激光丝带 + 顶部八芒星耀
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const bc of this.bloomCores) {
      const pr = project(bc.tx * (1 + k * 1.6), bc.ty * (1 + k * 0.8), bc.tz * (1 + k * 1.6));
      if (!pr) continue;
      const pulse = 0.86 + 0.14 * Math.sin(tSec * 1.8 + bc.phase);
      this._drawSprite(ctx, this.sprites.bloom, pr.px, pr.py, bc.size * pr.depth * 1.15, bc.alpha * pulse * (1 - k * 0.45));
    }

    const eff = this.effect;
    const sc = this.sc;
    const isButterfly = eff === 'butterfly';
    const isPhoenix = eff === 'phoenix';
    const flapAngle = isButterfly ? Math.sin(tSec * 2.8) * 0.44 : (isPhoenix ? Math.sin(tSec * 2.4) * 0.40 : 0);
    const cosFlap = Math.cos(flapAngle), sinFlap = Math.sin(flapAngle);
    const butterflyBob = isButterfly ? -Math.sin(tSec * 2.8 - 0.72) * sc * 0.075 : (isPhoenix ? -Math.sin(tSec * 2.4 - 0.6) * sc * 0.08 : 0);
    const sakuraSway = eff === 'sakura' ? Math.sin(tSec * 1.45) * sc * 0.055 : 0;
    const hbPh = tSec * 2.6;
    const heartBeat = eff === 'heart'
      ? (1 + 0.055 * Math.pow(Math.max(0, Math.sin(hbPh)), 6) + 0.032 * Math.pow(Math.max(0, Math.sin(hbPh - 0.55)), 8))
      : 1;
    const lanternSwing = eff === 'nianshou' ? Math.sin(tSec * 1.55) * 0.13 : 0;
    const cLan = Math.cos(lanternSwing), sLan = Math.sin(lanternSwing);
    const tasselLag = eff === 'nianshou' ? Math.sin(tSec * 1.55 - 0.65) * 0.22 : 0;
    const roseBreath = eff === 'rose' ? Math.sin(tSec * 1.35) * 0.16 : 0;
    const roseSway = eff === 'rose' ? Math.sin(tSec * 1.25) * sc * 0.03 : 0;
    const koiSwim = eff === 'koi' ? tSec * 0.55 : 0;
    const lotusBob = eff === 'lotus' ? Math.sin(tSec * 1.45) * sc * 0.042 : 0;
    const lotusBreath = eff === 'lotus' ? Math.sin(tSec * 1.25) * 0.14 : 0;
    const moonBob = eff === 'moon' ? Math.sin(tSec * 1.25) * sc * 0.048 : 0;
    const launchY = sc * 1.12;
    const launchDur = 0.18;

    for (const p of this.points) {
      let lx = p.tx;
      let ly = p.ty;
      let lz = p.tz;
      let dynBright = 1.0;

      if (k < 0.75) {
        const wBlend = 1 - k;
        if (eff === 'fireworks' && p.fwShell !== undefined) {
          const b = this.liveBursts[p.fwShell];
          if (b) {
            if (b.phase < launchDur) {
              // 升空阶段：星尘聚集成炙热升空彗尾随礼花弹直冲云霄
              const u = b.phase / launchDur;
              const trailPos = Math.max(0, u - p.fwU * 0.18);
              const ease = 1 - Math.pow(1 - trailPos, 2.25);
              const jitter = (1 - p.fwU) * 3.5;
              lx = b.ox + p.fwDx * jitter;
              ly = launchY + (b.oy - launchY) * ease + p.fwDy * jitter;
              lz = b.oz + p.fwDz * jitter;
              dynBright = p.fwU < 0.35 ? 1.15 : (1 - p.fwU) * 0.75;
            } else {
              // 绽放与下落阶段：随 3D 球形弹壳迅速扩散并受重力垂柳弯曲
              const bt = (b.phase - launchDur) / (1 - launchDur);
              const localBt = Math.max(0, bt - (1 - p.fwU) * 0.14);
              const exp = 1 - Math.exp(-localBt * 4.4);
              const dist = Math.pow(p.fwU, 0.78) * p.fwLen * exp;
              const droop = localBt * localBt * sc * 0.52;
              lx = b.ox + p.fwDx * dist;
              ly = b.oy + p.fwDy * dist + droop;
              lz = b.oz + p.fwDz * dist;
              const fade = bt < 0.08 ? (bt / 0.08) : Math.pow(Math.max(0, 1 - (bt - 0.08) / 0.92), 1.3);
              const strobe = bt > 0.54 ? (0.35 + 0.65 * Math.sin(tSec * 24 + p.phase * 6)) : 1.0;
              dynBright = fade * strobe * (p.fwU > 0.8 ? 1.25 : 0.85);
            }
          }
        } else if (eff === 'cake' && p.candleIdx !== undefined) {
          // 蜡烛动态燃焰粒子：高频摇曳 + 向上升腾跃动
          const ci = p.candleIdx;
          const u = (p.flameU + tSec * 1.65) % 1.0;
          const flicker = 0.86 + 0.24 * Math.sin(tSec * 9.6 + ci * 2.3);
          const swayX = (Math.sin(tSec * 6.8 + ci * 1.7) * 3.8 + Math.sin(tSec * 14 + ci * 3.1) * 1.6) * u;
          const swayZ = Math.cos(tSec * 5.9 + ci * 2.1) * 2.2 * u;
          const rad = (1 - u) * 5.5;
          lx = p.cx0 + swayX + Math.cos(p.phase + tSec * 8) * rad;
          ly = -sc * 0.90 - u * sc * 0.24 * flicker;
          lz = p.cz0 + swayZ + Math.sin(p.phase + tSec * 8) * rad;
          dynBright = (1 - u * 0.55) * (0.85 + 0.35 * flicker);
        } else if (eff === 'tree') {
          const yNorm = Math.max(0, Math.min(1, (ly + sc * 1.0) / (sc * 2.0)));
          const hw = Math.pow(1 - yNorm, 1.35);
          lx += Math.sin(tSec * 1.45 + yNorm * 3.1) * hw * sc * 0.065 * wBlend;
          lz += Math.cos(tSec * 1.15 + yNorm * 3.8) * hw * sc * 0.04 * wBlend;
          const chase = Math.sin(tSec * 4.2 + yNorm * 7.5);
          if (chase > 0.65) dynBright = 1.35;
        } else if (eff === 'nianshou' && p.lanternPart) {
          const pivotY = -sc * 0.56;
          let ox = lx;
          if (p.lanternPart === 2) ox += Math.sin(tasselLag) * sc * 0.22 * (p.tasselV || 0.5);
          const dy = ly - pivotY;
          lx = ox * cLan - dy * sLan;
          ly = pivotY + ox * sLan + dy * cLan;
        } else if (eff === 'rose' && p.bloomFactor) {
          const exp = p.bloomFactor * roseBreath * sc * 0.28;
          lx += Math.cos(p.petalAng) * exp + roseSway;
          lz += Math.sin(p.petalAng) * exp;
          ly += exp * 0.28;
        } else if (isButterfly || isPhoenix) {
          ly += butterflyBob * wBlend;
          if (p.wingSide) {
            const ax = Math.abs(lx);
            const fx = p.wingSide * ax * cosFlap;
            const fz = lz + ax * sinFlap;
            lx = lx + (fx - lx) * wBlend;
            lz = lz + (fz - lz) * wBlend;
          } else if (isPhoenix && p.tailPlume) {
            lx = p.tailSpread * p.tailU + Math.sin(p.tailU * 5.2 - tSec * 3.8 + (p.tailPlume - 1) * 1.4) * sc * 0.20 * p.tailU;
            lz = -sc * 0.08 * p.tailU + Math.cos(p.tailU * 3.8 - tSec * 3.2 + (p.tailPlume - 1)) * sc * 0.10;
          }
        } else if (eff === 'sakura' && p.sakuraCanopy) {
          lx += sakuraSway * wBlend;
          ly += Math.cos(tSec * 1.8 + p.phase) * sc * 0.015 * wBlend;
        } else if (eff === 'whale') {
          if (p.whaleU !== undefined) {
            const swimWave = Math.sin(p.whaleU * 4.6 - tSec * 2.8) * sc * 0.14 * Math.pow(p.whaleU, 1.15);
            ly = p.whaleBaseY + swimWave * wBlend;
          } else if (p.whaleFin) {
            const finRow = Math.sin(tSec * 2.2) * sc * 0.14 * p.finU;
            ly = p.whaleBaseY + finRow * wBlend;
          }
        } else if (eff === 'galaxy' && p.galR) {
          const a = p.galAng + tSec * 0.28 * p.galSpin;
          lx = Math.cos(a) * p.galR;
          lz = Math.sin(a) * p.galR;
          ly = p.galYRaw + lx * 0.30 - sc * 0.04;
        } else if (eff === 'lanterns' && p.skyLanternIdx !== undefined) {
          const sl = this.skyLanterns[p.skyLanternIdx];
          if (sl) {
            const env = Math.sin(sl.age * Math.PI);
            const cyL = sc * 1.15 - sl.age * sc * 2.38;
            const sw = Math.sin(tSec * 1.2 + sl.phase) * sc * 0.07;
            lx = sl.bx + sw + p.slOffX;
            ly = cyL + p.slOffY;
            lz = sl.bz + p.slOffZ;
            dynBright = env;
          }
        } else if (eff === 'koi' && p.koiFish) {
          const theta = p.koiTheta - koiSwim;
          const wave = Math.sin(p.koiU * 9.0 - tSec * 5.2 + (p.koiFish - 1) * Math.PI) * sc * 0.068 * Math.pow(p.koiU, 0.85);
          const radial = sc * 0.64 + wave + p.koiRadOff;
          lx = Math.cos(theta) * radial;
          ly = p.koiBaseY + Math.sin(theta * 2) * sc * 0.12 + p.koiYOff;
          lz = Math.sin(theta) * radial;
        } else if (heartBeat !== 1) {
          lx *= heartBeat;
          ly = (ly + sc * 0.12) * heartBeat - sc * 0.12;
          lz *= heartBeat;
        } else if (eff === 'lotus') {
          ly += lotusBob * wBlend;
          if (p.lotusOpen) {
            const exp = p.lotusOpen * lotusBreath * sc * 0.26;
            lx += Math.cos(p.petalAng) * exp;
            lz += Math.sin(p.petalAng) * exp;
            ly += exp * 0.22;
          }
        } else if (eff === 'moon') {
          ly += moonBob * wBlend;
        }
      }

      if (dynBright <= 0.03) continue;
      lx = lx + (p.sx - lx) * k;
      ly = ly + (p.sy - ly) * k;
      lz = lz + (p.sz - lz) * k;
      const pr = project(lx, ly, lz);
      if (!pr) continue;
      // 强前后景深明暗对比 + 双色调珠宝星粒与四角晶钻微闪（大幅提升高级感！）
      const depthFade = Math.max(0.24, Math.min(1.0, 0.78 - pr.z2 / (sc * 2.1)));
      const tw = 0.62 + 0.38 * Math.sin(tSec * 3.1 + p.phase);
      const isGlintNow = p.glint && tw > 0.88 && this.sprites.diamond;
      const sprite = isGlintNow
        ? this.sprites.diamond
        : (p.goldAccent && this.sprites.goldPin ? this.sprites.goldPin : (p.core ? this.sprites.pin : this.sprites.dust));
      const spSize = p.r * (isGlintNow ? 6.4 : (p.core ? 3.2 : 2.5)) * pr.depth;
      this._drawSprite(ctx, sprite, pr.px, pr.py, spSize, p.bright * depthFade * tw * dynBright);
    }

    // 场景专属实时升腾动态微粒（烛火火星、蝶翼星粉、玫瑰金粉、锦鲤金泡、莲灯祈福星火、宫灯暖烬）
    if (k < 0.75 && this.liveEmbers.length) {
      const eVis = 1 - k * 1.25;
      for (const em of this.liveEmbers) {
        const u = em.age;
        const env = Math.sin(u * Math.PI);
        if (env <= 0.05) continue;
        let ex = 0, ey = 0, ez = 0, useWarm = true;
        if (eff === 'cake' && this.candleAnchors.length) {
          const anc = this.candleAnchors[em.anchorIdx % this.candleAnchors.length];
          const swirl = u * 4.5 + em.phase;
          ex = anc.x + Math.cos(swirl) * sc * (0.02 + u * 0.14);
          ey = anc.y - sc * 0.10 - u * sc * 0.76;
          ez = anc.z + Math.sin(swirl) * sc * (0.02 + u * 0.14);
        } else if (eff === 'sakura') {
          // 92 片粉色 3D 樱花花瓣随春风斜向飘落飞舞！
          const startX = Math.cos(em.angle) * sc * 0.78;
          const startZ = Math.sin(em.angle) * sc * 0.68;
          ex = startX + u * sc * 0.68 + Math.sin(u * 6.2 + em.phase) * sc * 0.16;
          ey = -sc * 0.68 + u * sc * 1.82;
          ez = startZ + Math.cos(u * 5.0 + em.phase) * sc * 0.18;
          useWarm = false;
        } else if (eff === 'whale') {
          // 鲸背星尘水雾喷泉 + 发光深海星泡
          if (em.anchorIdx < 2) {
            const spread = u * sc * 0.34;
            ex = -sc * 0.42 + Math.cos(em.angle) * spread;
            ey = -sc * 0.24 - Math.sin(u * Math.PI * 0.85) * sc * 0.62;
            ez = Math.sin(em.angle) * spread;
          } else {
            ex = (-0.8 + (em.rad / sc) * 1.6) * sc;
            ey = sc * 0.56 - u * sc * 1.15;
            ez = Math.sin(em.angle) * sc * 0.65;
          }
          useWarm = false;
        } else if (eff === 'phoenix' || eff === 'lanterns') {
          const a = em.angle + u * em.swirl * 0.6;
          ex = Math.cos(a) * em.rad * 0.92;
          ey = sc * 0.78 - u * sc * 1.65;
          ez = Math.sin(a) * em.rad * 0.92;
          useWarm = true;
        } else if (eff === 'butterfly') {
          const side = em.anchorIdx % 2 === 0 ? -1 : 1;
          ex = side * sc * (0.55 + u * 0.55) + Math.sin(u * 6 + em.phase) * sc * 0.08;
          ey = -sc * 0.16 + butterflyBob + u * sc * 0.85;
          ez = Math.cos(u * 5 + em.phase) * sc * 0.25;
          useWarm = false;
        } else if (eff === 'lotus') {
          const a = em.angle + u * em.swirl * 0.7;
          const r = sc * (0.14 + u * 0.48);
          ex = Math.cos(a) * r;
          ey = sc * 0.04 - u * sc * 1.15;
          ez = Math.sin(a) * r;
        } else if (eff === 'rose') {
          const a = em.angle + u * em.swirl * 0.8;
          const r = sc * (0.20 + (em.rad / sc) * 0.52);
          ex = Math.cos(a) * r;
          ey = sc * 0.36 - u * sc * 1.15;
          ez = Math.sin(a) * r;
        } else if (eff === 'koi') {
          const a = em.angle - koiSwim * 0.6;
          const r = sc * (0.35 + (em.rad / sc) * 0.55);
          ex = Math.cos(a) * r;
          ey = sc * 0.42 - u * sc * 1.05;
          ez = Math.sin(a) * r;
        } else {
          const a = em.angle + u * em.swirl * 0.5;
          ex = Math.cos(a) * em.rad * 0.85;
          ey = sc * 0.68 - u * sc * 1.42;
          ez = Math.sin(a) * em.rad * 0.85;
          useWarm = eff === 'nianshou' || eff === 'fireworks';
        }
        const pr = project(ex, ey, ez);
        if (!pr) continue;
        const tw = 0.65 + 0.35 * Math.sin(tSec * 6.0 + em.phase);
        this._drawSprite(
          ctx,
          useWarm ? this.sprites.warm : this.sprites.pin,
          pr.px,
          pr.py,
          em.size * (useWarm ? 6.2 : 4.2) * pr.depth * (0.65 + 0.45 * env),
          env * tw * 0.82 * eVis
        );
      }
    }

    if (k < 0.75) {
      ctx.globalAlpha = 1 - k * 1.2;
      for (const prc of projRibbons) this._drawRibbonPass(ctx, prc, true, tSec);
      ctx.globalAlpha = 1;
    }

    // 顶部星芒：万象焰火/天灯祈愿由真实礼花或灯阵接管；其余场景同步跟随摆动/起伏
    if (eff !== 'fireworks' && eff !== 'lanterns') {
      const apX = this.apexPoint.x + (eff === 'tree' ? Math.sin(tSec * 1.45) * sc * 0.075 * (1 - k) : (eff === 'rose' ? roseSway : (eff === 'sakura' ? sakuraSway : 0)));
      const apY = this.apexPoint.y * (1 + k * 0.4) + ((isButterfly || isPhoenix) ? butterflyBob : (eff === 'moon' ? moonBob : (eff === 'lotus' ? lotusBob : 0)));
      const apZ = this.apexPoint.z + (eff === 'tree' ? Math.cos(tSec * 1.15) * sc * 0.045 * (1 - k) : 0);
      const apexProj = project(apX, apY, apZ);
      if (apexProj) {
        const sizeScale = eff === 'cake' ? 0.56 : 1.24;
        const flarePulse = 0.90 + 0.14 * Math.sin(tSec * 2.5) + this.salvoBoost * 0.35;
        const flareSize = this.sc * sizeScale * apexProj.depth * flarePulse;
        this._drawSprite(ctx, this.sprites.star, apexProj.px, apexProj.py - 3, flareSize, eff === 'cake' ? 0.72 : 1.0);
      }
    }

    for (const s of this.snowflakes) {
      s.y += s.vy;
      s.x += s.vx + Math.sin(tSec + s.phase) * 0.18;
      if (s.y > this.h + 6) { s.y = -6; s.x = Math.random() * this.w; }
      if (s.x < -6) s.x = this.w + 6;
      if (s.x > this.w + 6) s.x = -6;
      const a = 0.22 + 0.42 * Math.abs(Math.sin(tSec * 1.4 + s.phase));
      this._drawSprite(ctx, this.sprites.dust, s.x, s.y, s.r * 3.0, a);
    }
    ctx.restore();

    // 5. 可点击放大的 3D 挂拍照片卡（取代原先的彩色圆点）
    this._drawPhotoCards(ctx, project, tSec, k);

    // 6. 画布内原生悬浮诗意文案
    this._drawEditorial(ctx);

    // 7. 居中放大照片拍立得灯箱（点击任意挂卡弹出）
    this._drawZoomedPhoto(ctx);

    this.canvas.requestAnimationFrame((t) => this.tick(t));
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.canvas.requestAnimationFrame((t) => this.tick(t));
  }

  stop() { this.running = false; }
}

module.exports = { MiniParticleEngine, SCENE_ATMOSPHERE };
