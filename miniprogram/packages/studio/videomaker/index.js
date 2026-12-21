const { RESOURCES } = require('../utils/resources');
const { ensureScope } = require('../../../utils/permission');
const app = getApp();

function drawCoverZoom(ctx, img, w, h, zoom) {
  const iw = img.width || w;
  const ih = img.height || h;
  const ir = iw / ih;
  const br = w / h;
  let sw = iw, sh = ih;
  if (ir > br) sw = ih * br;
  else sh = iw / br;
  sw /= zoom;
  sh /= zoom;
  const sx = (iw - sw) / 2;
  const sy = (ih - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
}

Page({
  data: {
    themeClass: 'theme-dark',
    titleZh: '9:16 竖屏动效电子影集',
    meta: '15s 循环运镜 · 支持 1–6 张照片',
    storyboard: '',
    subtitle: '岁序更新 · 万事胜意',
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
    const slideDur = this.data.rhythm === 'beat' ? 1.8 : 3.2;

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#1B1412');
    grad.addColorStop(1, '#0B0908');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (this.loadedImgs.length > 0) {
      const idx = Math.floor(elapsed / slideDur) % this.loadedImgs.length;
      const localT = (elapsed % slideDur) / slideDur;
      const zoom = 1 + localT * 0.14;
      drawCoverZoom(ctx, this.loadedImgs[idx], w, h, zoom);
      const vig = ctx.createLinearGradient(0, 0, 0, h);
      vig.addColorStop(0, 'rgba(12, 9, 8, 0.32)');
      vig.addColorStop(0.5, 'rgba(12, 9, 8, 0.08)');
      vig.addColorStop(1, 'rgba(12, 9, 8, 0.68)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    } else {
      const pulse = 44 + Math.sin(elapsed * 2) * 10;
      ctx.fillStyle = 'rgba(220, 169, 93, 0.14)';
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.44, pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#DCA95D';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('上传 1–6 张照片即可预览动效影集', w / 2, h * 0.44 + 4);
    }

    const prog = (elapsed % 15) / 15;
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(14, 14, w - 28, 3);
    ctx.fillStyle = '#DCA95D';
    ctx.fillRect(14, 14, (w - 28) * prog, 3);

    ctx.fillStyle = '#FAF3E3';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText((this.data.subtitle || '岁序更新').slice(0, 16), w / 2, h - 46);
    ctx.fillStyle = '#DCA95D';
    ctx.font = '11px monospace';
    ctx.fillText('岁时集 · 胶片影集', w / 2, h - 24);
  },

  onTogglePlay() { this.setData({ playing: !this.data.playing }); },
  onSubtitle(e) { this.setData({ subtitle: e.detail.value }); },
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
