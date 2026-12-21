const { OFFICIAL_COVER_URL } = require('../../utils/config');
const { getCoverBaseUrl } = require('../../utils/api');
const { COVER_SERIES, NEWYEAR_20_COVERS, FEATURED_PET_COVERS } = require('../../utils/cover-catalog');
const app = getApp();

Page({
  data: {
    themeClass: 'theme-dark',
    apiBase: getCoverBaseUrl(),
    officialCoverUrl: OFFICIAL_COVER_URL,
    seriesTabs: COVER_SERIES,
    activeSeries: 'all',
    visibleCovers: NEWYEAR_20_COVERS,
    pets: FEATURED_PET_COVERS
  },

  onShow() {
    this.setData({ themeClass: app.getThemeClass() });
    app.applySystemBars(app.globalData.themeMode);
  },

  onSelectSeries(e) {
    const key = e.currentTarget.dataset.key || 'all';
    const visibleCovers = key === 'all'
      ? NEWYEAR_20_COVERS
      : NEWYEAR_20_COVERS.filter((item) => item.series === key);
    this.setData({ activeSeries: key, visibleCovers });
  },

  onClaimOfficialCover() {
    if (!this.data.officialCoverUrl || !wx.showRedPackage) return;
    wx.showRedPackage({
      url: this.data.officialCoverUrl,
      fail: () => wx.showToast({ title: '暂无法打开封面领取页', icon: 'none' })
    });
  },

  onOpenCoverEditor(e) {
    const mode = e.currentTarget.dataset.mode || 'cover';
    const theme = e.currentTarget.dataset.theme || '';
    const q = theme ? `mode=${mode}&theme=${encodeURIComponent(theme)}` : `mode=${mode}`;
    wx.navigateTo({ url: `/packages/cover/editor/index?${q}` });
  },

  onShareAppMessage() {
    return {
      title: '20 款 2027 新年高清红包封面与萌宠拜年图，点开直接换',
      path: '/pages/cover-entry/index'
    };
  }
});
