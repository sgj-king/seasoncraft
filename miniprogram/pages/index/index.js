const { MiniParticleEngine } = require('../../utils/fireworks');
const { HOLIDAYS, MODALITIES, RESOURCES, createCard } = require('../../utils/api');
const { getTodayAlmanac } = require('../../utils/almanac');
const app = getApp();

Page({
  data: {
    themeMode: 'dark',
    stageMode: 'almanac',
    almanacOffset: 0,
    almanac: getTodayAlmanac(0),
    isTearing: false,
    featuredHtml: RESOURCES.filter((r) => r.format === 'html').slice(0, 8),
    currentSlide: 0,
    // 全模态资源库筛选状态
    modalities: MODALITIES,
    holidays: HOLIDAYS,
    activeFormat: 'all',
    activeHoliday: 'all',
    searchQuery: '',
    filteredResources: RESOURCES.slice(0, 24),
    totalFilteredCount: RESOURCES.length,
    displayLimit: 24,
    favMap: {}
  },

  onLoad() {
    const today = getTodayAlmanac(0);
    const savedFav = wx.getStorageSync('sc_favs') || {};
    this.setData({
      almanac: today,
      favMap: savedFav
    });
  },

  onShow() {
    this.setData({ themeMode: app.globalData.themeMode || 'dark' });
    if (this.engine) this.engine.start();
  },

  onHide() { if (this.engine) this.engine.stop(); },
  onUnload() { if (this.engine) this.engine.stop(); },

  onReady() {
    wx.createSelectorQuery().select('#bgFireworks').fields({ node: true, size: true }).exec((res) => {
      if (!res || !res[0] || !res[0].node) return;
      const canvas = res[0].node;
      const { width, height } = res[0];
      const dpr = wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 2;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.getContext('2d').scale(dpr, dpr);
      const { effect, theme } = this.data.almanac.atmosphere;
      this.engine = new MiniParticleEngine(canvas, width, height, {
        effect,
        theme,
        transparentBg: true
      });
      this.engine.start();
    });
  },

  applyResourceFilter() {
    const { activeFormat, activeHoliday, searchQuery } = this.data;
    const q = (searchQuery || '').trim().toLowerCase();
    const list = RESOURCES.filter((item) => {
      if (activeFormat !== 'all' && item.format !== activeFormat) return false;
      if (activeHoliday !== 'all' && item.holiday !== activeHoliday) return false;
      if (q) {
        const hay = `${item.titleZh} ${item.descZh} ${item.holidayLabel} ${item.tag} ${item.sampleText || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    this._allFiltered = list;
    this.setData({ filteredResources: list.slice(0, this.data.displayLimit), totalFilteredCount: list.length });
  },

  onSearchInput(e) {
    this.setData({ searchQuery: e.detail.value }, () => this.applyResourceFilter());
  },

  onLoadMoreResources() {
    const nextLimit = this.data.displayLimit + 24;
    const all = this._allFiltered || RESOURCES;
    this.setData({ displayLimit: nextLimit, filteredResources: all.slice(0, nextLimit) });
  },

  onSelectFormat(e) {
    this.setData({ activeFormat: e.currentTarget.dataset.id, displayLimit: 24 }, () => this.applyResourceFilter());
    wx.vibrateShort({ type: 'light' });
  },

  onSelectHoliday(e) {
    const { id, effect, theme } = e.currentTarget.dataset;
    this.setData({ activeHoliday: id, displayLimit: 24 }, () => this.applyResourceFilter());
    if (this.engine && effect && theme) {
      this.engine.setConfig(effect, theme);
    }
    wx.vibrateShort({ type: 'light' });
  },

  onResetFilter() {
    this.setData({ activeFormat: 'all', activeHoliday: 'all', searchQuery: '' }, () => this.applyResourceFilter());
  },

  findResourceById(id) {
    return RESOURCES.find((r) => r.id === id);
  },

  onToggleFav(e) {
    const id = e.currentTarget.dataset.id;
    const favMap = { ...this.data.favMap };
    if (favMap[id]) delete favMap[id];
    else favMap[id] = true;
    wx.setStorageSync('sc_favs', favMap);
    this.setData({ favMap });
    wx.vibrateShort({ type: 'light' });
  },

  onCopyText(e) {
    const item = this.findResourceById(e.currentTarget.dataset.id);
    if (!item) return;
    const text = item.enText ? `${item.sampleText}\n${item.enText}` : item.sampleText;
    wx.setClipboardData({
      data: text,
      success: () => wx.showToast({ title: '双语祝福已复制', icon: 'success' })
    });
  },

  onCopyPptLink(e) {
    const item = this.findResourceById(e.currentTarget.dataset.id);
    if (!item) return;
    wx.setClipboardData({
      data: item.downloadHint || item.titleZh,
      success: () => wx.showToast({ title: 'PPT 电脑下载链接已复制', icon: 'success' })
    });
  },

  onUseResource(e) {
    const item = this.findResourceById(e.currentTarget.dataset.id);
    if (!item) return;
    if (item.format === 'text') {
      wx.navigateTo({ url: `/pages/textstudio/index?id=${item.id}` });
      return;
    }
    if (item.format === 'image') {
      wx.navigateTo({ url: `/pages/poster/index?id=${item.id}` });
      return;
    }
    if (item.format === 'ppt') {
      wx.navigateTo({ url: `/pages/pptviewer/index?id=${item.id}` });
      return;
    }
    if (item.format === 'video') {
      wx.navigateTo({ url: `/pages/videomaker/index?id=${item.id}` });
      return;
    }
    // HTML 3D 粒子交互 -> 映射对应节日 3D 雕塑造型进入 3D 粒子工坊
    const shapeMap = { christmas: 'tree', birthday: 'cake', cny: 'nianshou', midautumn: 'moon' };
    app.globalData.pendingTemplate = {
      defaultTitle: item.defaultTitle || item.titleZh,
      defaultMsg: item.defaultMsg || item.descZh,
      effect: shapeMap[item.holiday] || item.effect || 'fireworks',
      theme: item.theme || 'gold',
      themeHex: item.themeHex || '#ff8ec7',
      sourceFormat: 'html',
      promptUploadPhoto: false
    };
    wx.switchTab({ url: '/pages/studio/index' });
  },

  onUploadWithTemplate(e) {
    const item = this.findResourceById(e.currentTarget.dataset.id);
    if (!item) return;
    if (item.format === 'image') {
      wx.navigateTo({ url: `/pages/poster/index?id=${item.id}` });
      return;
    }
    if (item.format === 'video') {
      wx.navigateTo({ url: `/pages/videomaker/index?id=${item.id}` });
      return;
    }
    this.onUseResource(e);
  },

  onFreeCreate() {
    app.globalData.pendingTemplate = {
      defaultTitle: '致特别的你 · 专属手作祝福',
      defaultMsg: '上传你的照片与声纹，写下此刻最想说的话。',
      effect: 'fireworks',
      theme: 'gold',
      sourceFormat: 'custom',
      promptUploadPhoto: true
    };
    wx.switchTab({ url: '/pages/studio/index' });
  },

  onQuickPreviewHtml(e) {
    const item = this.findResourceById(e.currentTarget.dataset.id);
    if (!item) return;
    const localId = 'local_prev_' + item.id;
    wx.setStorageSync('card_' + localId, {
      recipient: '亲爱的朋友',
      title: item.defaultTitle || item.titleZh,
      message: item.defaultMsg || item.descZh,
      effect: item.effect || 'fireworks',
      theme: item.theme || 'gold',
      themeHex: item.themeHex || '#ff8ec7',
      sealStyle: 'crimson',
      sealChar: '启',
      unlockAt: ''
    });
    wx.navigateTo({ url: `/pages/card/index?id=${localId}` });
  },

  onSalvo() {
    if (this.engine) this.engine.salvo();
    wx.vibrateShort({ type: 'light' });
  },

  onToggleTheme() {
    const next = this.data.themeMode === 'dark' ? 'light' : 'dark';
    app.globalData.themeMode = next;
    this.setData({ themeMode: next });
  },

  onSwitchMode(e) {
    this.setData({ stageMode: e.currentTarget.dataset.m });
    wx.vibrateShort({ type: 'light' });
  },

  onToggleStageMode() {
    const next = this.data.stageMode === 'almanac' ? 'gallery' : 'almanac';
    this.setData({ stageMode: next });
  },

  onTearPage() {
    if (this.data.isTearing) return;
    wx.vibrateShort({ type: 'medium' });
    this.setData({ isTearing: true });
    setTimeout(() => {
      const nextOffset = this.data.almanacOffset + 1;
      const nextCard = getTodayAlmanac(nextOffset);
      this.setData({
        almanacOffset: nextOffset,
        almanac: nextCard,
        isTearing: false
      });
      if (this.engine) {
        this.engine.setConfig(nextCard.atmosphere.effect, nextCard.atmosphere.theme);
      }
    }, 320);
  },

  onSendToday() {
    const a = this.data.almanac;
    const payload = {
      recipient: '见字如晤的你',
      title: `${a.fullDate} · ${a.solarTerm.split(' · ')[0]}岁时签`,
      message: `${a.poemZh}\n${a.poemEn}`,
      effect: a.atmosphere.effect,
      theme: a.atmosphere.theme,
      sealStyle: 'crimson',
      sealChar: '签',
      unlockAt: ''
    };
    wx.vibrateShort({ type: 'light' });
    createCard(payload)
      .then((res) => {
        wx.navigateTo({ url: `/pages/card/index?id=${res.shortId}` });
      })
      .catch(() => {
        const localId = 'local_' + Date.now().toString(36);
        wx.setStorageSync('card_' + localId, payload);
        wx.navigateTo({ url: `/pages/card/index?id=${localId}` });
      });
  },

  onSwiperChange(e) {
    const idx = e.detail.current;
    const tpl = this.data.featuredHtml[idx];
    this.setData({ currentSlide: idx });
    if (tpl && this.engine) {
      this.engine.setConfig(tpl.effect, tpl.theme);
    }
    wx.vibrateShort({ type: 'light' });
  },

  goStudio() { wx.switchTab({ url: '/pages/studio/index' }); },
  goRelay() { wx.switchTab({ url: '/pages/relay/index' }); },
  goRedPacket() { wx.switchTab({ url: '/pages/redpacket/index' }); },
  goLucky() { wx.navigateTo({ url: '/pages/lucky/index' }); },
  goHanabi() { wx.navigateTo({ url: '/pages/hanabi/index' }); },
  goWall() { wx.navigateTo({ url: '/pages/wall/index?id=demo2026' }); }
});
