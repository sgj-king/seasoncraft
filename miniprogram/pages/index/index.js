const { getFestivalContext } = require('../../utils/festivals');
const { fetchMyGifts } = require('../../utils/api');
const { ENABLE_WALL } = require('../../utils/config');
const { track } = require('../../utils/track');
const app = getApp();

Page({
  data: {
    themeClass: 'theme-dark',
    fest: getFestivalContext(),
    recentGifts: [],
    enableWall: ENABLE_WALL
  },

  onLoad() {
    this.setData({ fest: getFestivalContext(), themeClass: app.getThemeClass() });
  },

  onShow() {
    this.setData({ fest: getFestivalContext(), themeClass: app.getThemeClass() });
    app.applySystemBars(app.globalData.themeMode);
    fetchMyGifts('sent')
      .then((res) => {
        const list = (res && res.gifts) ? res.gifts.slice(0, 3) : [];
        this.setData({ recentGifts: list });
      })
      .catch(() => {});
  },

  onStartCompose() {
    track('gift_compose_start', { from: 'home_hero' });
    const preset = this.data.fest.upcoming.presetKey || 'cny_zero';
    wx.navigateTo({ url: `/packages/gift/compose/index?preset=${encodeURIComponent(preset)}` });
  },

  onWatchHanabi() {
    wx.navigateTo({ url: '/packages/gift/hanabi/index' });
  },

  onGoCover() {
    wx.switchTab({ url: '/pages/cover-entry/index' });
  },

  onGoRelay() {
    wx.navigateTo({ url: '/packages/together/relay/index' });
  },

  onGoParticles() {
    wx.navigateTo({ url: '/packages/studio/particles/index' });
  },

  onGoStudioHub() {
    wx.navigateTo({ url: '/packages/studio/hub/index' });
  },

  onGoWall() {
    wx.navigateTo({ url: '/packages/together/wall/index?mode=create' });
  },

  onOpenGift(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: `/packages/gift/open/index?id=${encodeURIComponent(id)}` });
  },

  onOpenDemo() {
    wx.navigateTo({ url: '/packages/gift/open/index?id=demo_cny' });
  },

  onOpenB2bDemo() {
    track('b2b_demo_click', { from: 'home' });
    wx.navigateTo({ url: '/packages/gift/open/index?id=demo_b2b' });
  },

  onGoMine() {
    wx.switchTab({ url: '/pages/mine/index' });
  },

  onShareAppMessage() {
    return {
      title: '给在乎的人放一场专属烟花，送一份带声音的心意',
      path: '/pages/index/index'
    };
  }
});
