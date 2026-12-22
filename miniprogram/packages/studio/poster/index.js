const { RESOURCES } = require('../utils/resources');
const { MOTIF_KEYS, renderMotifScene } = require('../utils/motif-renderer');
const { NEWYEAR_20_COVERS } = require('../../../utils/cover-catalog');
const { getCoverBaseUrl, resolveMediaUrl } = require('../../../utils/api');
const { ensureScope } = require('../../../utils/permission');
const app = getApp();

const POSTER_THEMES = {
  gallery: { label: '黑金画廊', bg1: '#16141A', bg2: '#09090D', frame: '#DCA95D', text: '#FAF3E3', sub: '#C4BBA8', motif: 'zodiac', artKey: 'ny_01_gilded_pegasus' },
  phoenix: { label: '点翠凤冠', bg1: '#36110D', bg2: '#140605', frame: '#F2C978', text: '#FFF7EC', sub: '#E4C39A', motif: 'dunhuang', artKey: 'sc_37_phoenix_crown_jade' },
  romance: { label: '玫瑰花嫁', bg1: '#230D19', bg2: '#0D050A', frame: '#F2B8C6', text: '#FFF4F7', sub: '#DFB6C4', motif: 'peony', artKey: 'sc_21_rose_crystal_arch' },
  porcelain: { label: '青花金缮', bg1: '#172942', bg2: '#0B1422', frame: '#ECD088', text: '#F4F9FF', sub: '#B6C9E0', motif: 'porcelain', artKey: 'sc_40_blue_porcelain_dragon' },
  jade: { label: '帝王翠玉', bg1: '#0D2620', bg2: '#06120F', frame: '#E8C574', text: '#F4FBF8', sub: '#B4D6CB', motif: 'dunhuang', artKey: 'sc_25_imperial_jade_dragon' },
  celadon: { label: '宋瓷天青', bg1: '#163136', bg2: '#0A191C', frame: '#E6CB8E', text: '#F4FAF8', sub: '#B5CFD1', motif: 'crane', artKey: 'sc_26_celadon_lotus_crane' },
  crimson: { label: '朱砂喜庆', bg1: '#7B1914', bg2: '#3B0A08', frame: '#F4D38B', text: '#FFF5E0', sub: '#F0D5A8', motif: 'koi', artKey: 'sc_27_amber_persimmon' },
  violet: { label: '紫藤星河', bg1: '#191436', bg2: '#0A0818', frame: '#D8C2FF', text: '#F7F3FF', sub: '#C4B6E2', motif: 'aurora', artKey: 'sc_38_crystal_white_fox' },
  nordic: { label: '松墨雅绿', bg1: '#143328', bg2: '#0A1C16', frame: '#F2D28B', text: '#F4FAF6', sub: '#B8D4C7', motif: 'mountains', artKey: 'sc_36_pet_panda_jade' },
  moon: { label: '银月星河', bg1: '#101A36', bg2: '#070B18', frame: '#C4D7FF', text: '#F2F6FF', sub: '#AABAE0', motif: 'aurora', artKey: 'sc_22_sakura_moon_pavilion' }
};

const CURATED_POSTER_ARTS = NEWYEAR_20_COVERS.slice(0, 28);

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
  else { sh = iw / br; sy = (ih - sh) * 0.32; }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

Page({
  data: {
    themeClass: 'theme-dark',
    styles: Object.keys(POSTER_THEMES).map((k) => ({ key: k, label: POSTER_THEMES[k].label })),
    styleKey: 'romance',
    motifKey: 'peony',
    artKey: 'sc_21_rose_crystal_arch',
    artName: '玫瑰水晶圣拱',
    headline: '岁序更新 · 梅开万福',
    subline: '愿新岁灯火可亲，家人闲坐，所行皆坦途。',
    photoPath: '',
    saveStatus: 'idle'
  },

  onLoad(options = {}) {
    this.remoteArtCache = {};
    this.remoteArtLoading = {};
    this.setData({ themeClass: app.getThemeClass() });
    const item = RESOURCES.find((r) => r.id === options.id);
    if (item) {
      const map = { vermilion: 'crimson', pine: 'nordic', aurora: 'moon', gold: 'gallery' };
      const styleKey = map[item.theme] || 'romance';
      const st = POSTER_THEMES[styleKey] || POSTER_THEMES.romance;
      const art = CURATED_POSTER_ARTS.find((c) => c.key === st.artKey) || CURATED_POSTER_ARTS[0];
      this.setData({
        styleKey,
        motifKey: pickMotifById(item.id, st.motif),
        artKey: art ? art.key : '',
        artName: art ? art.name : '',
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

  loadArtIfNeeded(artKey) {
    if (!this.canvas || !artKey) return null;
    const item = NEWYEAR_20_COVERS.find((c) => c.key === artKey);
    if (!item || !item.coverImage) return null;
    const fullUrl = `${getCoverBaseUrl()}${item.coverImage}`;
    if (this.remoteArtCache[fullUrl]) return this.remoteArtCache[fullUrl];
    if (!this.remoteArtLoading[fullUrl]) {
      this.remoteArtLoading[fullUrl] = true;
      resolveMediaUrl(fullUrl)
        .then((resolvedUrl) => {
          if (!this.canvas) { this.remoteArtLoading[fullUrl] = false; return; }
          const img = this.canvas.createImage();
          img.onload = () => {
            this.remoteArtCache[fullUrl] = img;
            this.remoteArtLoading[fullUrl] = false;
            this.renderPoster();
          };
          img.onerror = () => { this.remoteArtLoading[fullUrl] = false; };
          img.src = resolvedUrl;
        })
        .catch(() => { this.remoteArtLoading[fullUrl] = false; });
    }
    return null;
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

    // 典雅双层画廊金框 + 四角回纹金角饰
    ctx.strokeStyle = st.frame;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 42, W - 84, H - 84);
    ctx.globalAlpha = 0.34;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(56, 56, W - 112, H - 112);
    ctx.globalAlpha = 0.9;
    ctx.lineWidth = 4;
    const cornerLen = 34;
    [[42, 42, 1, 1], [W - 42, 42, -1, 1], [42, H - 42, 1, -1], [W - 42, H - 42, -1, -1]].forEach(([cx, cy, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * cornerLen);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * cornerLen, cy);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;

    const px = 84, py = 108, pw = 912, ph = 840;
    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, pw, ph);
    ctx.clip();
    const artImg = !this.loadedImg ? this.loadArtIfNeeded(this.data.artKey) : null;
    if (this.loadedImg) {
      drawCover(ctx, this.loadedImg, px, py, pw, ph);
    } else if (artImg) {
      drawCover(ctx, artImg, px, py, pw, ph);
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
    // 画面底边柔暗过渡，衬托主画幅层次
    const vig = ctx.createLinearGradient(0, py + ph - 160, 0, py + ph);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(8,6,6,0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(px, py + ph - 160, pw, 160);
    ctx.restore();

    ctx.strokeStyle = st.frame;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(px, py, pw, ph);
    ctx.globalAlpha = 1;

    // 优雅题字区 + 朱红小印
    ctx.fillStyle = st.text;
    ctx.font = 'bold 58px "Songti SC", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText((this.data.headline || '岁岁安澜').slice(0, 14), W / 2, 1068);

    const lineW = 140;
    ctx.fillStyle = st.frame;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(W / 2 - lineW / 2, 1102, lineW, 2);
    ctx.globalAlpha = 1;

    ctx.fillStyle = st.sub;
    ctx.font = '32px "PingFang SC", sans-serif';
    ctx.fillText((this.data.subline || '').slice(0, 26), W / 2, 1170);

    // 底部雅致落款 + 朱砂方印
    ctx.fillStyle = st.frame;
    ctx.globalAlpha = 0.78;
    ctx.font = '24px monospace';
    ctx.fillText(`岁时集 · ${new Date().getFullYear()}`, W / 2, 1326);
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.fillStyle = '#B83A2E';
    ctx.fillRect(W - 148, 1272, 54, 54);
    ctx.fillStyle = '#FAF4E8';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('吉', W - 121, 1310);
    ctx.restore();
  },

  onStyle(e) {
    const key = e.currentTarget.dataset.v;
    const st = POSTER_THEMES[key] || POSTER_THEMES.gallery;
    const art = NEWYEAR_20_COVERS.find((c) => c.key === st.artKey);
    this.setData({
      styleKey: key,
      motifKey: st.motif || 'zodiac',
      artKey: art ? art.key : this.data.artKey,
      artName: art ? art.name : this.data.artName,
      saveStatus: 'idle'
    }, () => this.renderPoster());
  },

  onNextMotif() {
    const idx = CURATED_POSTER_ARTS.findIndex((c) => c.key === this.data.artKey);
    const nextArt = CURATED_POSTER_ARTS[(idx + 1) % CURATED_POSTER_ARTS.length];
    const mIdx = MOTIF_KEYS.indexOf(this.data.motifKey);
    const nextMotif = MOTIF_KEYS[(mIdx + 1) % MOTIF_KEYS.length];
    this.setData({
      artKey: nextArt ? nextArt.key : '',
      artName: nextArt ? nextArt.name : '',
      motifKey: nextMotif,
      saveStatus: 'idle'
    }, () => this.renderPoster());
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
