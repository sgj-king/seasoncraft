const {
  updateProfile,
  uploadImageBase64,
  getBaseUrl,
  fetchMyGifts,
  fetchReminders,
  createReminder,
  deleteReminder
} = require('../../utils/api');
const { calcDaysLeft } = require('../../utils/festivals');
const { requestSubscribe } = require('../../utils/subscribe');
const app = getApp();

const DEFAULT_REMINDERS = [
  { id: 'def_1', name: '除夕夜', date: '2027-02-05', local: true },
  { id: 'def_2', name: '情人节', date: '2027-02-14', local: true }
];

Page({
  data: {
    themeClass: 'theme-dark',
    isDarkMode: true,
    activeTab: 'sent', // sent | received | reminders
    userInfo: { nickname: '岁时旅人', avatarUrl: '' },
    sentList: [],
    receivedList: [],
    reminders: [],
    newRemName: '',
    newRemDate: '2027-02-05'
  },

  onShow() {
    const mode = app.globalData.themeMode || 'dark';
    app.applySystemBars(mode);
    const savedRems = wx.getStorageSync('sc_reminders') || DEFAULT_REMINDERS;
    const reminders = savedRems.map((r) => ({ ...r, daysLeft: calcDaysLeft(r.date) }));
    this.setData({
      themeClass: app.getThemeClass(),
      isDarkMode: mode !== 'light',
      userInfo: app.globalData.userInfo || this.data.userInfo,
      reminders
    });
    this.loadGifts();
    this.loadRemoteReminders();
  },

  loadGifts() {
    fetchMyGifts('sent')
      .then((res) => this.setData({ sentList: (res && res.gifts) || [] }))
      .catch(() => {});
    fetchMyGifts('received')
      .then((res) => this.setData({ receivedList: (res && res.gifts) || [] }))
      .catch(() => {});
  },

  loadRemoteReminders() {
    fetchReminders()
      .then((res) => {
        const remote = (res && res.reminders) || [];
        const birthdayRemote = remote.filter((r) => r.type === 'birthday' && r.date);
        if (birthdayRemote.length > 0) {
          const list = birthdayRemote.map((r) => ({ ...r, daysLeft: calcDaysLeft(r.date) }));
          wx.setStorageSync('sc_reminders', list);
          this.setData({ reminders: list });
        }
      })
      .catch(() => {});
  },

  onSwitchTab(e) {
    this.setData({ activeTab: e.currentTarget.dataset.t });
  },

  onToggleTheme(e) {
    const next = e.detail.value ? 'dark' : 'light';
    app.setThemeMode(next);
    this.setData({
      isDarkMode: next === 'dark',
      themeClass: app.getThemeClass()
    });
  },

  onChooseAvatar(e) {
    const tempPath = e.detail.avatarUrl;
    if (!tempPath) return;
    this.setData({ userInfo: { ...this.data.userInfo, avatarUrl: tempPath } });
    if (wx.getFileSystemManager) {
      wx.getFileSystemManager().readFile({
        filePath: tempPath,
        encoding: 'base64',
        success: (r) => {
          uploadImageBase64(r.data, 'jpg')
            .then((u) => {
              if (!u || !u.imageUrl) return;
              const remoteAvatar = `${getBaseUrl()}${u.imageUrl}`;
              const synced = { ...this.data.userInfo, avatarUrl: remoteAvatar };
              app.globalData.userInfo = synced;
              wx.setStorageSync('sc_user_info', synced);
              this.setData({ userInfo: synced });
              return updateProfile({ avatarUrl: remoteAvatar });
            })
            .catch((err) => {
              wx.showToast({ title: (err && err.message) || '头像上传失败', icon: 'none' });
            });
        }
      });
    }
  },

  onNicknameBlur(e) {
    const nickname = (e.detail.value || '').trim();
    if (!nickname) return;
    updateProfile({ nickname })
      .then(() => {
        const userInfo = { ...this.data.userInfo, nickname };
        app.globalData.userInfo = userInfo;
        wx.setStorageSync('sc_user_info', userInfo);
        this.setData({ userInfo });
        wx.showToast({ title: '已保存', icon: 'success' });
      })
      .catch((err) => {
        wx.showToast({ title: (err && err.message) || '更新失败', icon: 'none' });
      });
  },

  onOpenGift(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: `/packages/gift/open/index?id=${encodeURIComponent(id)}` });
  },

  onComposeNew() {
    wx.navigateTo({ url: '/packages/gift/compose/index' });
  },

  onOpenB2bDemo() {
    wx.navigateTo({ url: '/packages/gift/open/index?id=demo_b2b' });
  },

  onRemName(e) { this.setData({ newRemName: e.detail.value }); },
  onRemDate(e) { this.setData({ newRemDate: e.detail.value }); },

  onAddReminder() {
    const name = (this.data.newRemName || '').trim();
    if (!name) {
      wx.showToast({ title: '请填写提醒名称', icon: 'none' });
      return;
    }
    const date = this.data.newRemDate;
    requestSubscribe('birthdayRemind')
      .then((sub) => createReminder({ type: 'birthday', name, date, subscribed: Boolean(sub.ok) }))
      .then((res) => {
        const created = (res && res.reminder) || { id: `loc_${Date.now()}`, name, date };
        const next = [{ ...created, daysLeft: calcDaysLeft(date) }, ...this.data.reminders];
        wx.setStorageSync('sc_reminders', next);
        this.setData({ reminders: next, newRemName: '' });
        wx.showToast({ title: '已添加并设好提醒', icon: 'success' });
      })
      .catch((err) => {
        if (err && err.statusCode === 400) {
          wx.showToast({ title: err.message, icon: 'none' });
          return;
        }
        const next = [
          { id: `loc_${Date.now()}`, name, date, daysLeft: calcDaysLeft(date), local: true },
          ...this.data.reminders
        ];
        wx.setStorageSync('sc_reminders', next);
        this.setData({ reminders: next, newRemName: '' });
        wx.showToast({ title: '已添加到本地提醒', icon: 'success' });
      });
  },

  onDelReminder(e) {
    const id = e.currentTarget.dataset.id;
    const next = this.data.reminders.filter((r) => r.id !== id);
    wx.setStorageSync('sc_reminders', next);
    this.setData({ reminders: next });
    if (typeof id === 'string' && id.startsWith('rem_')) {
      deleteReminder(id).catch(() => {});
    }
  },

  onClearCache() {
    wx.showModal({
      title: '清理本地缓存',
      content: '将清空本地临时缓存与草稿，不会影响已送出的礼盒。',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('sc_ad_daily_state');
          wx.removeStorageSync('sc_festivals_cache');
          wx.showToast({ title: '已清理', icon: 'success' });
        }
      }
    });
  },

  onShareAppMessage() {
    return {
      title: '岁时集 · 给在乎的人放一场专属烟花与 3D 极光贺卡',
      path: '/pages/index/index'
    };
  }
});
