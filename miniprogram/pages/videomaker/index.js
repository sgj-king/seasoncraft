const { RESOURCES } = require('../../utils/api');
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
    themeMode: 'dark',
    titleZh: '15秒竖屏卡点 · 新春电子相册短视频',
    meta: '15s · 9:16 竖屏',
    storyboard: '',
    subtitle: '岁序更新 · 万事胜意',
    rhythm: 'cinematic',
    photos: [],
    playing: true
  },

  onLoad(options) {
    const item = RESOURCES.find((r) => r.id === (options && options.id)) || RESOURCES.find((r) => r.format === 'video');
    if (item) {
      this.setData({
        titleZh: item.titleZh,
        meta: item.meta || '15s · 9:16',
        storyboard: item.storyboard || item.descZh,
        subtitle: item.defaultTitle || item.titleZh
      });
    }
    this.loadedImgs = [];
  },

  onShow() { this.setData({ themeMode: app.globalData.themeMode || 'dark' }); },
  onUnload() { this.running = false; },

  onReady() {
    wx.createSelectorQuery().select('#videoCanvas').fields({ node: true, size: true }).exec((res) => {
      if (!res || !res[0] || !res[0].node) return;
      const canvas = res[0].node;
      const { width, height } = res[0];
      const dpr = wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 2;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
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
    grad.addColorStop(0, '#1B1424');
    grad.addColorStop(1, '#090A12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (this.loadedImgs.length > 0) {
      const idx = Math.floor(elapsed / slideDur) % this.loadedImgs.length;
      const localT = (elapsed % slideDur) / slideDur;
      const zoom = 1 + localT * 0.14;
      drawCoverZoom(ctx, this.loadedImgs[idx], w, h, zoom);
      ctx.fillStyle = 'rgba(8, 9, 16, 0.34)';
      ctx.fillRect(0, 0, w, h);
    } else {
      // 无图时的胶片光晕演示动画
      const pulse = 50 + Math.sin(elapsed * 2) * 14;
      ctx.fillStyle = 'rgba(232, 202, 140, 0.16)';
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.42, pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E8CA8C';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('上传 1-6 张照片即可合成动态影集', w / 2, h * 0.42 + 4);
    }

    // 胶片进度条与落版字幕
    const prog = (elapsed % 15) / 15;
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(16, 16, w - 32, 3);
    ctx.fillStyle = '#E8CA8C';
    ctx.fillRect(16, 16, (w - 32) * prog, 3);

    ctx.fillStyle = '#FAF3E3';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(this.data.subtitle || '岁序更新', w / 2, h - 54);
    ctx.fillStyle = '#E8CA8C';
    ctx.font = '11px monospace';
    ctx.fillText('SEASONCRAFT FILM', w / 2, h - 30);
  },

  onTogglePlay() { this.setData({ playing: !this.data.playing }); },
  onSubtitle(e) { this.setData({ subtitle: e.detail.value }); },
  onRhythm(e) { this.setData({ rhythm: e.currentTarget.dataset.v }); },

  onAddPhotos() {
    wx.chooseMedia({
      count: 6 - this.data.photos.length,
      mediaType: ['image'],
      success: (res) => {
        const paths = (res.tempFiles || []).map((f) => f.tempFilePath);
        paths.forEach((p) => {
          const img = this.canvas.createImage();
          img.onload = () => this.loadedImgs.push(img);
          img.src = p;
        });
        this.setData({ photos: [...this.data.photos, ...paths].slice(0, 6) });
      }
    });
  },

  onExportFrame() {
    if (!this.canvas) return;
    wx.canvasToTempFilePath({
      canvas: this.canvas,
      fileType: 'png',
      success: (res) => {
        wx.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => wx.showToast({ title: '已保存短片高光封面帧', icon: 'success' }),
          fail: () => wx.showToast({ title: '请开启相册写入权限', icon: 'none' })
        });
      }
    });
  }
});
