const { wxLogin } = require('./utils/api');
const { getApiBase, CLOUDRUN } = require('./utils/config');
const { initPrivacyListener } = require('./utils/privacy');
const { loadSerifFont } = require('./utils/font');
const { syncFestivalsFromRemote } = require('./utils/festivals');

App({
  globalData: {
    apiBase: getApiBase(),
    themeMode: 'dark', // 默认暗夜灯火模式（'dark' | 'light'）
    token: '',
    userInfo: {
      nickname: '岁时旅人',
      avatarUrl: ''
    },
    pendingCoverDraft: null
  },

  onLaunch() {
    if (CLOUDRUN.enabled && CLOUDRUN.env && wx.cloud && wx.cloud.init) {
      wx.cloud.init({ env: CLOUDRUN.env, traceUser: true });
    }
    initPrivacyListener();
    loadSerifFont();

    const savedTheme = wx.getStorageSync('sc_theme_mode');
    this.globalData.themeMode = savedTheme === 'light' ? 'light' : 'dark';
    this.applySystemBars(this.globalData.themeMode);

    const savedToken = wx.getStorageSync('sc_token');
    if (savedToken) this.globalData.token = savedToken;

    const savedUser = wx.getStorageSync('sc_user_info');
    if (savedUser) this.globalData.userInfo = savedUser;

    this.silentLogin();
    syncFestivalsFromRemote();
  },

  getThemeClass() {
    return this.globalData.themeMode === 'light' ? 'theme-light' : 'theme-dark';
  },

  applySystemBars(mode) {
    const isLight = mode === 'light';
    if (wx.setNavigationBarColor) {
      wx.setNavigationBarColor({
        frontColor: isLight ? '#000000' : '#ffffff',
        backgroundColor: isLight ? '#F3EDE2' : '#110E0C',
        fail: () => {}
      });
    }
    if (wx.setTabBarStyle) {
      wx.setTabBarStyle({
        color: isLight ? '#6E655A' : '#9C8E7D',
        selectedColor: isLight ? '#B83A2E' : '#E0B873',
        backgroundColor: isLight ? '#FAF6EE' : '#15110E',
        borderStyle: 'black',
        fail: () => {}
      });
    }
  },

  setThemeMode(mode) {
    const next = mode === 'light' ? 'light' : 'dark';
    this.globalData.themeMode = next;
    wx.setStorageSync('sc_theme_mode', next);
    this.applySystemBars(next);
    return next;
  },

  silentLogin() {
    wx.login({
      success: (res) => {
        if (!res.code) return;
        wxLogin(res.code)
          .then((data) => {
            if (data && data.token) {
              this.globalData.token = data.token;
              wx.setStorageSync('sc_token', data.token);
            }
            if (data && data.user) {
              this.globalData.userInfo = {
                nickname: data.user.nickname || '岁时旅人',
                avatarUrl: data.user.avatarUrl || ''
              };
              wx.setStorageSync('sc_user_info', this.globalData.userInfo);
            }
          })
          .catch(() => {});
      }
    });
  }
});
