const { VIRTUAL_PAY } = require('./config');

function isIOSDevice() {
  try {
    const info = wx.getDeviceInfo ? wx.getDeviceInfo() : wx.getSystemInfoSync();
    return String(info && info.platform || '').toLowerCase() === 'ios';
  } catch (e) {
    return true;
  }
}

/**
 * 仅在非 iOS 且显式开启虚拟支付试点时可用；iOS 端严格隐藏付费入口
 */
function canUseVirtualPayment() {
  if (!VIRTUAL_PAY.enabled || !VIRTUAL_PAY.offerId) return false;
  if (isIOSDevice()) return false;
  return typeof wx !== 'undefined' && typeof wx.requestVirtualPayment === 'function';
}

function requestGiftPackPayment({ buyQuantity = 66, outTradeNo = '', signData = '', paySig = '', signature = '' } = {}) {
  if (!canUseVirtualPayment()) {
    return Promise.resolve({ ok: false, unsupported: true });
  }
  return new Promise((resolve) => {
    wx.requestVirtualPayment({
      signData: signData || JSON.stringify({
        offerId: VIRTUAL_PAY.offerId,
        buyQuantity,
        env: VIRTUAL_PAY.env,
        currencyType: 'CNY',
        platform: 'android',
        outTradeNo: outTradeNo || `sc_${Date.now()}`
      }),
      paySig,
      signature,
      mode: 'short_series_coin',
      success: () => resolve({ ok: true }),
      fail: (err) => resolve({ ok: false, error: err && err.errMsg })
    });
  });
}

module.exports = {
  canUseVirtualPayment,
  requestGiftPackPayment
};
