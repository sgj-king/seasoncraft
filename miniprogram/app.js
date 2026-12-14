const { wxLogin } = require('./utils/api');

App({
  globalData: {
    apiBase: 'http://127.0.0.1:3000', // 上线前替换为已备案 HTTPS 域名
    themeMode: 'dark',                // 'dark' | 'light'
    lang: 'zh',                       // 'zh' | 'en'
    token: '',
    userInfo: {
      nickname: '岁时旅人',
      avatarUrl: ''
    },
    favorites: ['res-html-1', 'res-img-1']
  },

  onLaunch() {
    const savedMode = wx.getStorageSync('sc_theme_mode');
    if (savedMode) this.globalData.themeMode = savedMode;

    const savedUser = wx.getStorageSync('sc_user_info');
    if (savedUser) this.globalData.userInfo = savedUser;

    const savedFavs = wx.getStorageSync('sc_favorites');
    if (Array.isArray(savedFavs)) this.globalData.favorites = savedFavs;

    this.silentLogin();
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
          .catch(() => {
            // 后端未启动时自动降级为本地演示模式
          });
      }
    });
  },

  toggleThemeMode() {
    const next = this.globalData.themeMode === 'dark' ? 'light' : 'dark';
    this.globalData.themeMode = next;
    wx.setStorageSync('sc_theme_mode', next);
    wx.setNavigationBarColor({
      frontColor: next === 'dark' ? '#ffffff' : '#000000',
      backgroundColor: next === 'dark' ? '#0E0D12' : '#F8F4EC'
    });
    return next;
  }
});
