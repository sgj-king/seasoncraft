const { getApiBase } = require('./config');

let loginPromise = null;

function getBaseUrl() {
  const app = typeof getApp === 'function' ? getApp() : null;
  return (app && app.globalData && app.globalData.apiBase) || getApiBase();
}

function getToken() {
  const app = typeof getApp === 'function' ? getApp() : null;
  return (app && app.globalData && app.globalData.token) || wx.getStorageSync('sc_token') || '';
}

function setTokenAndUser(data) {
  const app = typeof getApp === 'function' ? getApp() : null;
  if (data && data.token) {
    if (app && app.globalData) app.globalData.token = data.token;
    wx.setStorageSync('sc_token', data.token);
  }
  if (data && data.user) {
    const userInfo = {
      nickname: data.user.nickname || '岁时旅人',
      avatarUrl: data.user.avatarUrl || ''
    };
    if (app && app.globalData) app.globalData.userInfo = userInfo;
    wx.setStorageSync('sc_user_info', userInfo);
  }
}

function clearToken() {
  const app = typeof getApp === 'function' ? getApp() : null;
  if (app && app.globalData) app.globalData.token = '';
  try { wx.removeStorageSync('sc_token'); } catch (e) {}
}

function rawRequest(path, method = 'GET', data = undefined) {
  return new Promise((resolve, reject) => {
    const token = getToken();
    wx.request({
      url: `${getBaseUrl()}${path}`,
      method,
      data,
      header: {
        'content-type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      timeout: 10000,
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
        } else {
          const err = new Error((res.data && res.data.error) || `HTTP ${res.statusCode}`);
          err.statusCode = res.statusCode;
          err.data = res.data;
          reject(err);
        }
      },
      fail: (e) => {
        const err = new Error((e && e.errMsg) || '网络连接失败');
        err.isNetworkError = true;
        reject(err);
      }
    });
  });
}

function ensureLogin(forceRefresh = false) {
  if (!forceRefresh && getToken()) return Promise.resolve(getToken());
  if (loginPromise) return loginPromise;
  loginPromise = new Promise((resolve, reject) => {
    wx.login({
      success: (res) => {
        if (!res.code) {
          reject(new Error('获取微信登录凭证失败'));
          return;
        }
        rawRequest('/api/auth/wx-login', 'POST', { code: res.code })
          .then((data) => {
            setTokenAndUser(data);
            resolve(data.token || '');
          })
          .catch(reject);
      },
      fail: () => reject(new Error('微信登录失败'))
    });
  }).finally(() => {
    loginPromise = null;
  });
  return loginPromise;
}

async function request(path, method = 'GET', data = undefined, { requireAuth = false } = {}) {
  if (requireAuth) await ensureLogin(false);
  try {
    return await rawRequest(path, method, data);
  } catch (err) {
    if (requireAuth && err && err.statusCode === 401) {
      clearToken();
      await ensureLogin(true);
      return rawRequest(path, method, data);
    }
    throw err;
  }
}

module.exports = {
  getBaseUrl,
  ensureLogin,
  wxLogin: (code) => rawRequest('/api/auth/wx-login', 'POST', { code }),
  updateProfile: (payload) => request('/api/users/me', 'PATCH', payload, { requireAuth: true }),
  uploadAudioBase64: (base64, ext = 'mp3') =>
    request('/api/uploads/audio', 'POST', { base64, ext }, { requireAuth: true }),
  uploadImageBase64: (base64, ext = 'jpg') =>
    request('/api/uploads/image', 'POST', { base64, ext }, { requireAuth: true }),
  createGift: (payload) => request('/api/gifts', 'POST', payload, { requireAuth: true }),
  fetchGift: (id) => request(`/api/gifts/${encodeURIComponent(id)}`),
  fetchMyGifts: (type = 'sent') =>
    request(`/api/gifts/mine?type=${encodeURIComponent(type)}`, 'GET', undefined, { requireAuth: true }),
  fetchFestivals: () => request('/api/festivals'),
  fetchReminders: () => request('/api/reminders', 'GET', undefined, { requireAuth: true }),
  createReminder: (payload) => request('/api/reminders', 'POST', payload, { requireAuth: true }),
  deleteReminder: (id) => request(`/api/reminders/${encodeURIComponent(id)}`, 'DELETE', undefined, { requireAuth: true }),
  createCard: (payload) => request('/api/creations', 'POST', payload, { requireAuth: true }),
  fetchCard: (shortId) => request(`/api/creations/${encodeURIComponent(shortId)}`),
  createRelay: (payload) => request('/api/relays', 'POST', payload, { requireAuth: true }),
  fetchRelay: (id) => request(`/api/relays/${encodeURIComponent(id)}`),
  completeRelay: (id, payload) =>
    request(`/api/relays/${encodeURIComponent(id)}/complete`, 'POST', payload, { requireAuth: true }),
  createWall: (payload) => request('/api/walls', 'POST', payload, { requireAuth: true }),
  fetchWall: (wallId) => request(`/api/walls/${encodeURIComponent(wallId)}`),
  postWallNote: (wallId, payload) =>
    request(`/api/walls/${encodeURIComponent(wallId)}/notes`, 'POST', payload, { requireAuth: true })
};
