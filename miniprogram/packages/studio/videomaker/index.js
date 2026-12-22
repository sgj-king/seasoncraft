const { RESOURCES } = require('../utils/resources');
const { NEWYEAR_20_COVERS } = require('../../../utils/cover-catalog');
const { getCoverBaseUrl, resolveMediaUrl } = require('../../../utils/api');
const { ensureScope } = require('../../../utils/permission');
const app = getApp();

const FILM_THEMES = [
  { key: 'gold', label: '暗夜鎏金', bg1: '#1E1510', bg2: '#090706', accent: '#E8C57B', text: '#FAF3E3', particle: 'dust', artKey: 'ny_01_gilded_pegasus', tag: '岁时集 · 鎏金胶片' },
  { key: 'sakura', label: '樱雪粉雾', bg1: '#231020', bg2: '#0B060D', accent: '#F6B8D0', text: '#FFF4F9', particle: 'petal', artKey: 'sc_22_sakura_moon_pavilion', tag: '岁时集 · 夜樱梦境' },
  { key: 'aurora', label: '极光星夜', bg1: '#0F1A33', bg2: '#060A17', accent: '#9AD4FF', text: '#F2F7FF', particle: 'sparkle', artKey: 'sc_38_crystal_white_fox', tag: '岁时集 · 星河影集' },
  { key: 'vermilion', label: '朱砂暖灯', bg1: '#3B0E0D', bg2: '#140505', accent: '#F2CA78', text: '#FFF6E8', particle: 'ember', artKey: 'sc_37_phoenix_crown_jade', tag: '岁时集 · 灯火岁朝' },
  { key: 'celadon', label: '青瓷雅韵', bg1: '#142B2E', bg2: '#081316', accent: '#E2CF9A', text: '#F2FAF8', particle: 'snow', artKey: 'sc_26_celadon_lotus_crane', tag: '岁时集 · 宋韵胶片' }
];

function createFilmParticles(count) {
  const arr = [];
  for (let i = 0; i < count; i++) {
    arr.push({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.025,
      vy: 0.018 + Math.random() * 0.045,
      size: 1.5 + Math.random() * 3.0,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.55
    });
  }
  return arr;
}

function drawCoverZoom(ctx, img, w, h, zoom, panX = 0) {
  const iw = img.width || w;
  const ih = img.height || h;
  const ir = iw / ih;
  const br = w / h;
  let sw = iw, sh = ih;
  if (ir > br) sw = ih * br;
  else sh = iw / br;
  sw /= zoom;
  sh /= zoom;
  const maxPan = Math.max(0, (iw - sw) * 0.4);
  const sx = Math.max(0, Math.min(iw - sw, (iw - sw) / 2 + panX * maxPan));
  const sy = (ih - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
}

Page({
  data: {
    themeClass: 'theme-dark',
    titleZh: '9:16 竖屏动效电子影集',
    meta: '5 套胶片风情 · 支持 1–6 张照片',
    storyboard: '',
    subtitle: '岁序更新 · 万事胜意',
    filmThemes: FILM_THEMES,
    filmThemeKey: 'gold',
    rhythm: 'cinematic',
    photos: [],
    playing: true,
    saveStatus: 'idle'
  },

  onLoad(options = {}) {
    this.setData({ themeClass: app.getThemeClass() });
    const item = RESOURCES.find((r) => r.id === options.id) || RESOURCES.find((r) => r.format === 'video');
    if (item) {
      this.setData({
        titleZh: item.titleZh,
        storyboard: item.storyboard || item.descZh,
        subtitle: item.defaultTitle || item.titleZh
      });
    }
    this.loadedImgs = [];
    this.demoArtCache = {};
    this.demoArtLoading = {};
    this.particles = createFilmParticles(36);
  },

  loadThemeArt(artKey) {
    if (!this.canvas || !artKey) return null;
    const item = NEWYEAR_20_COVERS.find((c) => c.key === artKey);
    if (!item || !item.coverImage) return null;
    const fullUrl = `${getCoverBaseUrl()}${item.coverImage}`;
    if (this.demoArtCache[fullUrl]) return this.demoArtCache[fullUrl];
    if (!this.demoArtLoading[fullUrl]) {
      this.demoArtLoading[fullUrl] = true;
      resolveMediaUrl(fullUrl)
        .then((resolved) => {
          if (!this.canvas) { this.demoArtLoading[fullUrl] = false; return; }
          const img = this.canvas.createImage();
          img.onload = () => {
            this.demoArtCache[fullUrl] = img;
            this.demoArtLoading[fullUrl] = false;
          };
          img.onerror = () => { this.demoArtLoading[fullUrl] = false; };
          img.src = resolved;
        })
        .catch(() => { this.demoArtLoading[fullUrl] = false; });
    }
    return null;
  },

  onShow() {
    this.setData({ themeClass: app.getThemeClass() });
    if (this.canvas && !this.running) {
      this.running = true;
      this.loop();
    }
  },
  onHide() { this.running = false; },
  onUnload() { this.running = false; },

  onReady() {
    wx.createSelectorQuery().select('#videoCanvas').fields({ node: true, size: true }).exec((res) => {
      if (!res || !res[0] || !res[0].node) return;
      const canvas = res[0].node;
      const { width, height } = res[0];
      const dpr = Math.min((wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 2) || 2, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
      this.canvas = canvas;
      this.ctx = ctx;
      this.vw = width;
      this.vh = height;
      this.running = true;
      this.startTime = Date.now();
      this.loop();
    });
  },

  loop() {
    if (!this.running || !this.canvas) return;
    if (this.data.playing) this.drawFrame();
    this.canvas.requestAnimationFrame(() => this.loop());
  },

  drawFrame() {
    const ctx = this.ctx;
    const w = this.vw, h = this.vh;
    const elapsed = (Date.now() - this.startTime) / 1000;
    const slideDur = this.data.rhythm === 'beat' ? 1.8 : 3.4;
    const ft = FILM_THEMES.find((t) => t.key === this.data.filmThemeKey) || FILM_THEMES[0];

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, ft.bg1);
    grad.addColorStop(1, ft.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const demoArt = this.loadedImgs.length === 0 ? this.loadThemeArt(ft.artKey) : null;
    if (this.loadedImgs.length > 0) {
      const idx = Math.floor(elapsed / slideDur) % this.loadedImgs.length;
      const localT = (elapsed % slideDur) / slideDur;
      const zoom = 1 + localT * 0.14;
      const panX = Math.sin(localT * Math.PI - Math.PI / 2) * (idx % 2 === 0 ? 0.5 : -0.5);
      drawCoverZoom(ctx, this.loadedImgs[idx], w, h, zoom, panX);
    } else if (demoArt) {
      const zoom = 1.04 + Math.sin(elapsed * 0.45) * 0.04;
      const panX = Math.sin(elapsed * 0.35) * 0.35;
      drawCoverZoom(ctx, demoArt, w, h, zoom, panX);
    }

    // 胶片氛围暗角遮罩
    const vig = ctx.createLinearGradient(0, 0, 0, h);
    vig.addColorStop(0, 'rgba(10, 8, 8, 0.38)');
    vig.addColorStop(0.48, 'rgba(10, 8, 8, 0.08)');
    vig.addColorStop(1, 'rgba(8, 6, 6, 0.78)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // 动态氛围飘浮粒子（金粉 / 樱瓣 / 星芒 / 暖火星 / 细雪）
    if (this.particles) {
      ctx.save();
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        const dirY = ft.particle === 'ember' ? -1 : 1;
        const px = ((p.x + Math.sin(elapsed * 0.9 + p.phase) * 0.04 + elapsed * p.vx) % 1 + 1) % 1;
        const py = ((p.y + dirY * elapsed * p.vy) % 1 + 1) % 1;
        const x = px * w;
        const y = py * h;
        const twinkle = 0.55 + 0.45 * Math.sin(elapsed * 3.2 + p.phase);
        ctx.globalAlpha = p.alpha * twinkle;
        ctx.fillStyle = ft.accent;
        if (ft.particle === 'petal') {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(elapsed * 0.9 + p.phase);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.75, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (ft.particle === 'sparkle') {
          const r = p.size * 1.6;
          ctx.fillRect(x - r, y - 0.6, r * 2, 1.2);
          ctx.fillRect(x - 0.6, y - r, 1.2, r * 2);
        } else {
          ctx.beginPath();
          ctx.arc(x, y, p.size * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 雅致细金边画框 + 胶片角标
    ctx.save();
    ctx.strokeStyle = ft.accent;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 26, w - 20, h - 38);
    ctx.restore();

    if (this.loadedImgs.length === 0) {
      // 柔和顶栏示范角标，不遮挡中央高清主画幅
      const pillW = Math.min(w - 28, 168);
      const px = (w - pillW) * 0.5;
      ctx.fillStyle = 'rgba(8, 6, 6, 0.74)';
      ctx.fillRect(px, 32, pillW, 22);
      ctx.fillStyle = ft.accent;
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('典藏示范 · 传照片换主角', w / 2, 46);
    }

    const prog = (elapsed % 15) / 15;
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(14, 14, w - 28, 3);
    ctx.fillStyle = ft.accent;
    ctx.fillRect(14, 14, (w - 28) * prog, 3);

    ctx.fillStyle = ft.text;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText((this.data.subtitle || '岁序更新').slice(0, 16), w / 2, h - 46);
    ctx.fillStyle = ft.accent;
    ctx.font = '11px monospace';
    ctx.fillText(ft.tag, w / 2, h - 24);
  },

  onTogglePlay() { this.setData({ playing: !this.data.playing }); },
  onSubtitle(e) { this.setData({ subtitle: e.detail.value }); },
  onFilmTheme(e) {
    const key = e.currentTarget.dataset.v || 'gold';
    this.setData({ filmThemeKey: key }, () => { if (!this.data.playing && this.ctx) this.drawFrame(); });
  },
  onRhythm(e) { this.setData({ rhythm: e.currentTarget.dataset.v }); },

  onAddPhotos() {
    const remain = 6 - this.data.photos.length;
    if (remain <= 0) return;
    wx.chooseMedia({
      count: remain,
      mediaType: ['image'],
      success: (res) => {
        if (!this.canvas) return;
        const paths = (res.tempFiles || []).map((f) => f && f.tempFilePath).filter(Boolean);
        paths.forEach((p) => {
          const img = this.canvas.createImage();
          img.onload = () => {
            this.loadedImgs.push(img);
            if (!this.data.playing && this.ctx) this.drawFrame();
          };
          img.src = p;
        });
        this.setData({ photos: [...this.data.photos, ...paths].slice(0, 6) });
      }
    });
  },

  onClearPhotos() {
    this.loadedImgs = [];
    this.setData({ photos: [] });
  },

  onExportFrame() {
    if (!this.canvas || this.data.saveStatus === 'loading') return;
    this.setData({ saveStatus: 'loading' });
    wx.canvasToTempFilePath({
      canvas: this.canvas,
      fileType: 'png',
      success: (res) => {
        ensureScope('scope.writePhotosAlbum', {
          title: '需要保存到相册权限',
          content: '开启后可保存当前影集高光封面帧到相册；不开启也可长按预览保存。'
        }).then((perm) => {
          if (!perm.ok) {
            this.setData({ saveStatus: 'idle' });
            wx.previewImage({ urls: [res.tempFilePath] });
            return;
          }
          wx.saveImageToPhotosAlbum({
            filePath: res.tempFilePath,
            success: () => {
              this.setData({ saveStatus: 'done' });
              wx.showToast({ title: '已保存影集高光封面帧', icon: 'success' });
            },
            fail: () => {
              this.setData({ saveStatus: 'idle' });
              wx.previewImage({ urls: [res.tempFilePath] });
            }
          });
        });
      },
      fail: () => {
        this.setData({ saveStatus: 'idle' });
        wx.showToast({ title: '导出失败，请重试', icon: 'none' });
      }
    });
  },

  onShareAppMessage() {
    return { title: '把今年最喜欢的照片做成动态电子影集', path: '/packages/studio/videomaker/index' };
  }
});
