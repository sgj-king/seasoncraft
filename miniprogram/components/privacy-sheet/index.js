const { initPrivacyListener, subscribePrivacy, resolvePrivacy } = require('../../utils/privacy');

Component({
  data: {
    visible: false
  },

  lifetimes: {
    attached() {
      initPrivacyListener();
      this._unsub = subscribePrivacy((visible) => {
        if (this.data.visible !== visible) {
          this.setData({ visible });
        }
      });
    },
    detached() {
      if (this._unsub) {
        this._unsub();
        this._unsub = null;
      }
    }
  },

  methods: {
    noop() {},
    onOpenContract() {
      if (wx.openPrivacyContract) {
        wx.openPrivacyContract({
          fail: () => wx.showToast({ title: '请在小程序设置查看隐私指引', icon: 'none' })
        });
      }
    },
    onAgree() {
      resolvePrivacy(true, 'agree-privacy-btn');
    },
    onDisagree() {
      resolvePrivacy(false);
    }
  }
});
