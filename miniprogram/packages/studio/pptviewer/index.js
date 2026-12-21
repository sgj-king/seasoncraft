const { RESOURCES } = require('../utils/resources');
const app = getApp();

Page({
  data: {
    themeClass: 'theme-dark',
    resId: '',
    titleZh: '节日回忆录 PPT 版式灵感',
    descZh: '',
    meta: '16:9 版式大纲',
    outline: '',
    currentSlide: 0,
    isFav: false,
    slides: []
  },

  onLoad(options = {}) {
    this.setData({ themeClass: app.getThemeClass() });
    const item = RESOURCES.find((r) => r.id === options.id) || RESOURCES.find((r) => r.format === 'ppt');
    const favs = wx.getStorageSync('sc_favs') || {};
    if (!item) return;
    const parts = (item.outline || '封面 → 回顾 → 影集 → 尾页').split('→').map((s) => s.trim()).filter(Boolean);
    const slides = parts.map((p, idx) => ({
      kicker: `第 ${String(idx + 1).padStart(2, '0')} 页 · ${item.holidayLabel || '岁时'}`,
      heading: p,
      body: idx === 0
        ? item.descZh
        : '建议配图占比 65% + 极简衬线大字标题，适合在 PowerPoint / Keynote / WPS 中套用。'
    }));
    this.setData({
      resId: item.id,
      titleZh: item.titleZh,
      descZh: item.descZh,
      meta: item.meta || '16:9 版式大纲',
      outline: item.outline || '',
      isFav: Boolean(favs[item.id]),
      slides
    });
  },

  onShow() { this.setData({ themeClass: app.getThemeClass() }); },
  onSlideChange(e) { this.setData({ currentSlide: e.detail.current }); },

  onCopyOutline() {
    const lines = [
      `【${this.data.titleZh}】`,
      this.data.descZh,
      '',
      ...this.data.slides.map((s, i) => `${i + 1}. ${s.heading}`)
    ].join('\n');
    wx.setClipboardData({
      data: lines,
      success: () => wx.showToast({ title: '完整页面大纲已复制', icon: 'success' })
    });
  },

  onToggleFav() {
    const favs = wx.getStorageSync('sc_favs') || {};
    if (favs[this.data.resId]) delete favs[this.data.resId];
    else favs[this.data.resId] = true;
    wx.setStorageSync('sc_favs', favs);
    this.setData({ isFav: Boolean(favs[this.data.resId]) });
  },

  onShareAppMessage() {
    return {
      title: `节日 PPT 版式灵感：${this.data.titleZh}`,
      path: this.data.resId ? `/packages/studio/pptviewer/index?id=${encodeURIComponent(this.data.resId)}` : '/packages/studio/pptviewer/index'
    };
  }
});
