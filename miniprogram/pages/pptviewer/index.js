const { RESOURCES } = require('../../utils/api');
const app = getApp();

Page({
  data: {
    themeMode: 'dark',
    resId: '',
    titleZh: '24页极简生日回忆录 PPT',
    descZh: '',
    meta: '24页 · 16:9',
    outline: '',
    downloadHint: '',
    currentSlide: 0,
    isFav: false,
    slides: []
  },

  onLoad(options) {
    const id = options && options.id;
    const item = RESOURCES.find((r) => r.id === id) || RESOURCES.find((r) => r.format === 'ppt');
    const favs = wx.getStorageSync('sc_favs') || {};
    if (!item) return;
    const parts = (item.outline || '封面 → 回顾 → 影集 → 尾页').split('→').map((s) => s.trim());
    const slides = parts.map((p, idx) => ({
      kicker: `SLIDE 0${idx + 1} · ${item.holidayLabel}`,
      heading: p,
      body: idx === 0
        ? item.descZh
        : `内置高审美杂志感版式与可编辑占位框，在电脑端 PowerPoint / Keynote / WPS 中可直接替换文字与照片。`
    }));
    this.setData({
      resId: item.id,
      titleZh: item.titleZh,
      descZh: item.descZh,
      meta: item.meta || '16:9 .pptx',
      outline: item.outline || '',
      downloadHint: item.downloadHint || 'https://seasoncraft.app/templates/demo.pptx',
      isFav: Boolean(favs[item.id]),
      slides
    });
  },

  onShow() { this.setData({ themeMode: app.globalData.themeMode || 'dark' }); },
  onSlideChange(e) { this.setData({ currentSlide: e.detail.current }); },

  onCopyDownload() {
    wx.setClipboardData({
      data: this.data.downloadHint,
      success: () => wx.showToast({ title: '下载链接已复制，请在电脑打开', icon: 'success' })
    });
  },

  onToggleFav() {
    const favs = wx.getStorageSync('sc_favs') || {};
    if (favs[this.data.resId]) delete favs[this.data.resId];
    else favs[this.data.resId] = true;
    wx.setStorageSync('sc_favs', favs);
    this.setData({ isFav: Boolean(favs[this.data.resId]) });
  }
});
