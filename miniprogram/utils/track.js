/**
 * 统一埋点上报（对接微信后台自定义事件 wx.reportEvent）
 */
const recentEvents = [];

function track(eventName, params = {}) {
  if (!eventName) return;
  const payload = { ...params, ts: Date.now() };
  recentEvents.push({ event: eventName, ...payload });
  if (recentEvents.length > 50) recentEvents.shift();
  try {
    if (typeof wx !== 'undefined' && typeof wx.reportEvent === 'function') {
      wx.reportEvent(eventName, params);
    }
  } catch (e) {}
}

function getRecentEvents() {
  return recentEvents.slice();
}

module.exports = { track, getRecentEvents };
