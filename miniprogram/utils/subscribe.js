const { SUBSCRIBE_TMPL_IDS } = require('./config');

/**
 * 微信一次性订阅消息申请封装
 * 模板 ID 尚未配置时平滑返回 { ok: true, localOnly: true }，不阻断功能流程
 */
function requestSubscribe(key) {
  const tmplId = SUBSCRIBE_TMPL_IDS[key] || '';
  if (!tmplId || typeof wx === 'undefined' || typeof wx.requestSubscribeMessage !== 'function') {
    return Promise.resolve({ ok: true, localOnly: true });
  }
  return new Promise((resolve) => {
    wx.requestSubscribeMessage({
      tmplIds: [tmplId],
      success: (res) => {
        resolve({ ok: res && res[tmplId] === 'accept', localOnly: false });
      },
      fail: () => resolve({ ok: false, localOnly: false })
    });
  });
}

module.exports = { requestSubscribe };
