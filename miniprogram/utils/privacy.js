const pendingResolvers = [];
const listeners = new Set();
let initialized = false;
let currentVisible = false;

function notify() {
  listeners.forEach((fn) => {
    try { fn(currentVisible); } catch (e) {}
  });
}

function initPrivacyListener() {
  if (initialized) return;
  initialized = true;
  if (typeof wx === 'undefined' || !wx.onNeedPrivacyAuthorization) return;
  wx.onNeedPrivacyAuthorization((resolve) => {
    pendingResolvers.push(resolve);
    currentVisible = true;
    notify();
  });
}

function subscribePrivacy(fn) {
  listeners.add(fn);
  fn(currentVisible);
  return () => listeners.delete(fn);
}

function resolvePrivacy(agreed, buttonId) {
  currentVisible = false;
  notify();
  while (pendingResolvers.length > 0) {
    const resolve = pendingResolvers.shift();
    try {
      resolve(
        agreed
          ? { buttonId: buttonId || 'agree-privacy-btn', event: 'agree' }
          : { event: 'disagree' }
      );
    } catch (e) {}
  }
}

module.exports = {
  initPrivacyListener,
  subscribePrivacy,
  resolvePrivacy
};
