const { RESOURCES } = require('../../utils/api');
const { MOTIF_KEYS, renderMotifScene } = require('../../utils/motif-renderer');
const app = getApp();

const POSTER_THEMES = {
  gallery: { bg1: '#16141A', bg2: '#09090D', frame: '#E8CA8C', text: '#FAF3E3', sub: '#C4BBA8', motif: 'zodiac' },
  crimson: { bg1: '#8E1E18', bg2: '#4A0D0A', frame: '#F4D38B', text: '#FFF5E0', sub: '#F0D5A8', motif: 'koi' },
  nordic: { bg1: '#143328', bg2: '#0A1C16', frame: '#F2D28B', text: '#F4FAF6', sub: '#B8D4C7', motif: 'mountains' },
  moon: { bg1: '#101A36', bg2: '#070B18', frame: '#C4D7FF', text: '#F2F6FF', sub: '#AABAE0', motif: 'aurora' }
};

function pickMotifById(id, fallback) {
  if (!id) return fallback || 'zodiac';
  let sum = 0;
  for (let i = 0; i < id.length; i++) sum = (sum * 31 + id.charCodeAt(i)) % 997;
  return MOTIF_KEYS[sum % MOTIF_KEYS.length] || fallback || 'zodiac';
}

function drawCover(ctx, img, dx, dy, dw, dh) {
  const iw = img.width || dw;
  const ih = img.height || dh;
  const ir = iw / ih;
  const br = dw / dh;
  let sx = 0, sy = 0, sw = iw, sh = ih;
  if (ir > br) { sw = ih * br; sx = (iw - sw) / 2; }
  else { sh = iw / br; sy = (ih - sh) / 2; }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

Page({
  data: {
    themeMode: 'dark',
    styleKey: 'gallery',
    motifKey: 'zodiac',
    headline: '岁序更新 · 梅开万福',
    subline: '愿新岁灯火可亲，家人闲坐，所行皆坦途。',
    photoPath: ''
  },

  onLoad(options) {
    const item = RESOURCES.find((r) => r.id === (options && options.id));
    if (item) {
      const map = { vermilion: 'crimson', pine: 'nordic', aurora: 'moon', gold: 'gallery' };
      const styleKey = map[item.theme] || 'gallery';
      this.setData({
        styleKey,
        motifKey: pickMotifById(item.id, POSTER_THEMES[styleKey].motif),
        headline: item.defaultTitle || item.titleZh,
        subline: item.defaultMsg || item.descZh
      });
    }
  },

  onShow() { this.setData({ themeMode: app.globalData.themeMode || 'dark' }); },

  onReady() {
    wx.createSelectorQuery().select('#posterCanvas').fields({ node: true, size: true }).exec((res) => {
      if (!res || !res[0] || !res[0].node) return;
      this.canvas = res[0].node;
      this.canvas.width = 1080;
      this.canvas.height = 1440;
      this.ctx = this.canvas.getContext('2d');
      this.renderPoster();
    });
  },

  renderPoster() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const W = 1080, H = 1440;
    const st = POSTER_THEMES[this.data.styleKey] || POSTER_THEMES.gallery;

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, st.bg1);
    grad.addColorStop(1, st.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = st.frame;
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, W - 96, H - 96);

    // 拍立得/画廊照片框 (920 × 760)
    const px = 80, py = 120, pw = 920, ph = 760;
    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, pw, ph);
    ctx.clip();
    if (this.loadedImg) {
      drawCover(ctx, this.loadedImg, px, py, pw, ph);
    } else {
      // 差异化 16 种艺术程序插画填满画框，告别单调纯色圆
      ctx.translate(px, py);
      renderMotifScene(ctx, pw, ph, {
        top: st.bg1,
        mid: st.bg2,
        bot: '#08080C',
        accent: st.frame,
        text: st.text,
        motif: this.data.motifKey || st.motif,
        name: this.data.headline
      }, { isPet: false, showHint: false });
    }
    ctx.restore();

    ctx.strokeStyle = st.frame;
    ctx.lineWidth = 3;
    ctx.strokeRect(px, py, pw, ph);

    // 标题与寄语
    ctx.fillStyle = st.text;
    ctx.font = 'bold 62px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(this.data.headline || '岁岁安澜', W / 2, 1020);

    ctx.fillStyle = st.sub;
    ctx.font = '34px sans-serif';
    ctx.fillText(this.data.subline || '', W / 2, 1110);

    ctx.fillStyle = st.frame;
    ctx.globalAlpha = 0.78;
    ctx.font = '28px monospace';
    ctx.fillText(`SEASONCRAFT · ${new Date().getFullYear()}`, W / 2, 1310);
    ctx.globalAlpha = 1;
  },

  onStyle(e) {
    const key = e.currentTarget.dataset.v;
    const motif = (POSTER_THEMES[key] && POSTER_THEMES[key].motif) || 'zodiac';
    this.setData({ styleKey: key, motifKey: motif }, () => this.renderPoster());
  },
  onHeadline(e) { this.setData({ headline: e.detail.value }, () => this.renderPoster()); },
  onSubline(e) { this.setData({ subline: e.detail.value }, () => this.renderPoster()); },

  onChoosePhoto() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      success: (res) => {
        const tempPath = res.tempFiles[0].tempFilePath;
        const img = this.canvas.createImage();
        img.onload = () => {
          this.loadedImg = img;
          this.setData({ photoPath: tempPath }, () => this.renderPoster());
        };
        img.src = tempPath;
      }
    });
  },

  onClearPhoto() {
    this.loadedImg = null;
    this.setData({ photoPath: '' }, () => this.renderPoster());
  },

  onExportPoster() {
    if (!this.canvas) return;
    wx.canvasToTempFilePath({
      canvas: this.canvas,
      destWidth: 1080,
      destHeight: 1440,
      fileType: 'png',
      success: (res) => {
        wx.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => wx.showToast({ title: '已保存 1080×1440 海报至相册', icon: 'success' }),
          fail: () => wx.showToast({ title: '请授权保存到相册权限', icon: 'none' })
        });
      }
    });
  }
});
