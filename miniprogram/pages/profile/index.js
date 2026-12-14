const { updateProfile, fetchMyCreations, RESOURCES } = require('../../utils/api');
const app = getApp();

function calcDaysLeft(dateStr) {
  const target = new Date(`${dateStr}T00:00:00`).getTime();
  if (Number.isNaN(target)) return 0;
  return Math.ceil((target - Date.now()) / 86400000);
}

const DEFAULT_REMINDERS = [
  { id: 1, name: '圣诞夜 · Christmas Eve', date: '2026-12-24' },
  { id: 2, name: '2027 农历除夕', date: '2027-02-05' }
];

Page({
  data: {
    themeMode: 'dark',
    hapticEnabled: true,
    activeTab: 'creations',
    userInfo: { nickname: '岁时旅人', avatarUrl: '' },
    creations: [],
    favList: [],
    draftCount: 0,
    reminders: [],
    newRemName: '',
    newRemDate: '2026-12-25'
  },

  onShow() {
    const favMap = wx.getStorageSync('sc_favs') || {};
    const favList = RESOURCES.filter((r) => favMap[r.id]);
    const drafts = wx.getStorageSync('sc_text_drafts') || [];
    const savedRems = wx.getStorageSync('sc_reminders') || DEFAULT_REMINDERS;
    const reminders = savedRems.map((r) => ({ ...r, daysLeft: calcDaysLeft(r.date) }));

    this.setData({
      themeMode: app.globalData.themeMode || 'dark',
      userInfo: app.globalData.userInfo || this.data.userInfo,
      favList,
      draftCount: drafts.length,
      reminders
    });
    fetchMyCreations().then((res) => this.setData({ creations: res.creations || [] }));
  },

  onSwitchTab(e) {
    this.setData({ activeTab: e.currentTarget.dataset.t });
  },

  onChooseAvatar(e) {
    const avatarUrl = e.detail.avatarUrl;
    const userInfo = { ...this.data.userInfo, avatarUrl };
    app.globalData.userInfo = userInfo;
    wx.setStorageSync('sc_user_info', userInfo);
    this.setData({ userInfo });
    updateProfile({ avatarUrl }).catch(() => {});
  },

  onNicknameBlur(e) {
    const nickname = (e.detail.value || '').trim();
    if (!nickname) return;
    const userInfo = { ...this.data.userInfo, nickname };
    app.globalData.userInfo = userInfo;
    wx.setStorageSync('sc_user_info', userInfo);
    this.setData({ userInfo });
    updateProfile({ nickname }).catch(() => {});
    wx.showToast({ title: '昵称已更新', icon: 'success' });
  },

  onOpenCard(e) {
    wx.navigateTo({ url: `/pages/card/index?id=${e.currentTarget.dataset.id}` });
  },

  onOpenFavorite(e) {
    const { id, format } = e.currentTarget.dataset;
    if (format === 'text') wx.navigateTo({ url: `/pages/textstudio/index?id=${id}` });
    else if (format === 'image') wx.navigateTo({ url: `/pages/poster/index?id=${id}` });
    else if (format === 'ppt') wx.navigateTo({ url: `/pages/pptviewer/index?id=${id}` });
    else if (format === 'video') wx.navigateTo({ url: `/pages/videomaker/index?id=${id}` });
    else {
      const item = RESOURCES.find((r) => r.id === id);
      if (item) app.globalData.pendingTemplate = item;
      wx.switchTab({ url: '/pages/studio/index' });
    }
  },

  goStudio() { wx.switchTab({ url: '/pages/studio/index' }); },
  goTextDrafts() { wx.navigateTo({ url: '/pages/textstudio/index' }); },

  onRemName(e) { this.setData({ newRemName: e.detail.value }); },
  onRemDate(e) { this.setData({ newRemDate: e.detail.value }); },

  onAddReminder() {
    const name = this.data.newRemName.trim();
    if (!name) return wx.showToast({ title: '请填写提醒名称', icon: 'none' });
    const next = [
      { id: Date.now(), name, date: this.data.newRemDate, daysLeft: calcDaysLeft(this.data.newRemDate) },
      ...this.data.reminders
    ];
    wx.setStorageSync('sc_reminders', next);
    this.setData({ reminders: next, newRemName: '' });
    wx.showToast({ title: '已添加提醒', icon: 'success' });
  },

  onDelReminder(e) {
    const id = e.currentTarget.dataset.id;
    const next = this.data.reminders.filter((r) => r.id !== id);
    wx.setStorageSync('sc_reminders', next);
    this.setData({ reminders: next });
  },

  onToggleTheme(e) {
    const next = e.detail.value ? 'dark' : 'light';
    app.globalData.themeMode = next;
    this.setData({ themeMode: next });
  },

  onToggleHaptic(e) {
    this.setData({ hapticEnabled: e.detail.value });
  },

  onClearCache() {
    wx.showModal({
      title: '清理本地缓存',
      content: '将清空本地未上传的草稿与收藏记录，是否继续？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('sc_favs');
          wx.removeStorageSync('sc_text_drafts');
          this.setData({ favList: [], draftCount: 0 });
          wx.showToast({ title: '已清理本地缓存', icon: 'success' });
        }
      }
    });
  }
});