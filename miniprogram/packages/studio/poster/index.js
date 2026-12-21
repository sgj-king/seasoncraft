const { RESOURCES } = require('../utils/resources');
const { MOTIF_KEYS, renderMotifScene } = require('../utils/motif-renderer');
const { ensureScope } = require('../../../utils/permission');
const app = getApp();

const POSTER_THEMES = {
  gallery: { label: '黑金画廊', bg1: '#16141A', bg2: '#09090D', frame: '#DCA95D', text: '#FAF3E3', sub: '#C4BBA8', motif: 'zodiac' },
  crimson: { label: '朱砂喜庆', bg1: '#8E1E18', bg2: '#4A0D0A', frame: '#F4D38B', text: '#FFF5E0', sub: '#F0D5A8', motif: 'koi' },
  nordic: { label: '松墨雅绿', bg1: '#143328', bg2: '#0A1C16', frame: '#F2D28B', text: '#F4FAF6', sub: '#B8D4C7', motif: 'mountains' },
  moon: { label: '银月星河', bg1: '#101A36', bg2: '#070B18', frame: '#C4D7FF', text: '#F2F6FF', sub: '#AABAE0', motif: 'aurora' }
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
    themeClass: 'theme-dark',
    styles: Object.keys(POSTER_THEMES).map((k) => ({ key: k, label: POSTER_THEMES[k].label })),
    styleKey: 'gallery',
    motifKey: 'zodiac',
    headline: '岁序更新 · 梅开万福',
    subline: '愿新岁灯火可亲，家人闲坐，所行皆坦途。',
    photoPath: '',
    saveStatus: 'idle'
  },

  onLoad(options = {}) {
    this.setData({ themeClass: app.getThemeClass() });
    const item = RESOURCES.find((r) => r.id === options.id);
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

  onShow() { this.setData({ themeClass: app.getThemeClass() }); },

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

    const px = 80, py = 120, pw = 920, ph = 760;
    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, pw, ph);
    ctx.clip();
    if (this.loadedImg) {
      drawCover(ctx, this.loadedImg, px, py, pw, ph);
    } else {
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

    ctx.fillStyle = st.text;
    ctx.font = 'bold 60px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText((this.data.headline || '岁岁安澜').slice(0, 14), W / 2, 1020);

    ctx.fillStyle = st.sub;
    ctx.font = '32px sans-serif';
    ctx.fillText((this.data.subline || '').slice(0, 26), W / 2, 1110);

    ctx.fillStyle = st.frame;
    ctx.globalAlpha = 0.78;
    ctx.font = '26px monospace';
    ctx.fillText(`岁时集 · ${new Date().getFullYear()}`, W / 2, 1310);
    ctx.globalAlpha = 1;
  },

  onStyle(e) {
    const key = e.currentTarget.dataset.v;
    const motif = (POSTER_THEMES[key] && POSTER_THEMES[key].motif) || 'zodiac';
    this.setData({ styleKey: key, motifKey: motif, saveStatus: 'idle' }, () => this.renderPoster());
  },

  onNextMotif() {
    const idx = MOTIF_KEYS.indexOf(this.data.motifKey);
    const next = MOTIF_KEYS[(idx + 1) % MOTIF_KEYS.length];
    this.setData({ motifKey: next, saveStatus: 'idle' }, () => this.renderPoster());
  },

  onHeadline(e) { this.setData({ headline: e.detail.value, saveStatus: 'idle' }, () => this.renderPoster()); },
  onSubline(e) { this.setData({ subline: e.detail.value, saveStatus: 'idle' }, () => this.renderPoster()); },

  onChoosePhoto() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      success: (res) => {
        const tempPath = res.tempFiles && res.tempFiles[0] && res.tempFiles[0].tempFilePath;
        if (!tempPath || !this.canvas) return;
        const img = this.canvas.createImage();
        img.onload = () => {
          this.loadedImg = img;
          this.setData({ photoPath: tempPath, saveStatus: 'idle' }, () => this.renderPoster());
        };
        img.src = tempPath;
      }
    });
  },

  onClearPhoto() {
    this.loadedImg = null;
    this.setData({ photoPath: '', saveStatus: 'idle' }, () => this.renderPoster());
  },

  onExportPoster() {
    if (!this.canvas || this.data.saveStatus === 'loading') return;
    this.setData({ saveStatus: 'loading' });
    wx.canvasToTempFilePath({
      canvas: this.canvas,
      destWidth: 1080,
      destHeight: 1440,
      fileType: 'png',
      success: (res) => {
        ensureScope('scope.writePhotosAlbum', {
          title: '需要保存到相册权限',
          content: '开启后可直接保存 1080×1440 节日海报；暂不开启也可长按大图保存。'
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
              wx.showToast({ title: '已保存高清海报', icon: 'success' });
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
    return { title: '做一张 1080×1440 节日纪念海报', path: '/packages/studio/poster/index' };
  }
});
