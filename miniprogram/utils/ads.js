const { AD_UNITS, getEnvVersion } = require('./config');
const { track } = require('./track');

const DAILY_CAP = 2;
const STORAGE_KEY = 'sc_ad_daily_state';
const adInstances = {};

function getRewardedAdInstance(unitId) {
  if (!unitId || typeof wx === 'undefined' || !wx.createRewardedVideoAd) return null;
  if (!adInstances[unitId]) {
    adInstances[unitId] = wx.createRewardedVideoAd({ adUnitId: unitId });
  }
  return adInstances[unitId];
}

function preloadRewardedAd(perkKey) {
  const unitId = AD_UNITS[perkKey] || '';
  if (!unitId || isPerkUnlocked(perkKey) || !canPromptAdToday()) return;
  const ad = getRewardedAdInstance(unitId);
  if (ad && typeof ad.load === 'function') {
    try {
      const p = ad.load();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) {}
  }
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function readDailyState() {
  const today = todayKey();
  try {
    const raw = wx.getStorageSync(STORAGE_KEY);
    if (raw && raw.day === today) return raw;
  } catch (e) {}
  return { day: today, shown: 0, failures: 0, unlocked: {} };
}

function writeDailyState(st) {
  try { wx.setStorageSync(STORAGE_KEY, st); } catch (e) {}
}

function isPerkUnlocked(perkKey) {
  const st = readDailyState();
  return Boolean(st.unlocked && st.unlocked[perkKey]);
}

function markPerkUnlocked(perkKey) {
  const st = readDailyState();
  st.unlocked = st.unlocked || {};
  st.unlocked[perkKey] = true;
  writeDailyState(st);
}

function canPromptAdToday() {
  return readDailyState().shown < DAILY_CAP;
}

/**
 * 激励视频统一封装：
 * - 同日同一权益已解锁直接放行
 * - 超过每日 2 次主动打扰上限直接放行，避免反感
 * - 广告位未配置（冷启动未开流量主阶段）直接放行
 * - 加载失败第 2 次起免费放行，不让广告故障卡死体验
 */
function unlockByRewardedAd(perkKey) {
  if (isPerkUnlocked(perkKey)) {
    return Promise.resolve({ ok: true, cached: true });
  }

  const st = readDailyState();
  const unitId = AD_UNITS[perkKey] || '';
  track('ad_entry_click', { perk: perkKey });

  const ad = getRewardedAdInstance(unitId);
  if (!ad) {
    markPerkUnlocked(perkKey);
    if (getEnvVersion() === 'develop') {
      wx.showToast({ title: '已解锁（未配置广告位）', icon: 'none' });
    }
    return Promise.resolve({ ok: true, bypassed: true });
  }

  if (st.shown >= DAILY_CAP) {
    markPerkUnlocked(perkKey);
    return Promise.resolve({ ok: true, capped: true });
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (res) => {
      if (settled) return;
      settled = true;
      resolve(res);
    };

    const handleClose = (res) => {
      ad.offClose && ad.offClose(handleClose);
      ad.offError && ad.offError(handleError);
      if (res && res.isEnded) {
        st.shown += 1;
        st.unlocked[perkKey] = true;
        writeDailyState(st);
        track('ad_complete', { perk: perkKey });
        finish({ ok: true });
      } else {
        wx.showToast({ title: '看完视频即可解锁', icon: 'none' });
        finish({ ok: false, cancelled: true });
      }
    };

    const handleError = () => {
      ad.offClose && ad.offClose(handleClose);
      ad.offError && ad.offError(handleError);
      st.failures += 1;
      writeDailyState(st);
      if (st.failures >= 2) {
        markPerkUnlocked(perkKey);
        wx.showToast({ title: '视频加载异常，已为你免费解锁', icon: 'none' });
        finish({ ok: true, failOpen: true });
      } else {
        wx.showToast({ title: '视频加载失败，请重试', icon: 'none' });
        finish({ ok: false, error: true });
      }
    };

    ad.onClose(handleClose);
    ad.onError(handleError);
    ad.show().catch(() => {
      ad.load().then(() => ad.show()).catch(handleError);
    });
  });
}

module.exports = {
  DAILY_CAP,
  isPerkUnlocked,
  canPromptAdToday,
  preloadRewardedAd,
  unlockByRewardedAd
};
