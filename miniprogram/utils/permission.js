/**
 * 统一权限申请与拒绝后引导/降级工具
 * 返回 Promise<{ ok: boolean, denied?: boolean }>
 */
function ensureScope(scope, { title = '需要授权', content = '请在设置中开启权限以继续使用该功能' } = {}) {
  if (typeof wx === 'undefined' || !wx.getSetting) {
    return Promise.resolve({ ok: false, denied: true });
  }
  return new Promise((resolve) => {
    wx.getSetting({
      success: (res) => {
        const status = res.authSetting && res.authSetting[scope];
        if (status === true) {
          resolve({ ok: true });
          return;
        }
        if (status === undefined) {
          wx.authorize({
            scope,
            success: () => resolve({ ok: true }),
            fail: () => resolve({ ok: false, denied: true })
          });
          return;
        }
        wx.showModal({
          title,
          content,
          confirmText: '去设置',
          cancelText: '暂不开启',
          success: (modalRes) => {
            if (!modalRes.confirm) {
              resolve({ ok: false, denied: true });
              return;
            }
            wx.openSetting({
              success: (setRes) => {
                const granted = Boolean(setRes.authSetting && setRes.authSetting[scope]);
                resolve({ ok: granted, denied: !granted });
              },
              fail: () => resolve({ ok: false, denied: true })
            });
          },
          fail: () => resolve({ ok: false, denied: true })
        });
      },
      fail: () => resolve({ ok: false, denied: true })
    });
  });
}

module.exports = { ensureScope };
