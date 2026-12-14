const { HOLIDAYS, MODALITIES, RESOURCES } = require('./resources');

function getBaseUrl() {
  const app = getApp();
  return (app && app.globalData && app.globalData.apiBase) || 'http://127.0.0.1:3000';
}

function getToken() {
  const app = getApp();
  return (app && app.globalData && app.globalData.token) || wx.getStorageSync('sc_token') || '';
}

function request(path, method = 'GET', data = undefined) {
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
      timeout: 8000,
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) resolve(res.data);
        else reject(new Error((res.data && res.data.error) || `HTTP ${res.statusCode}`));
      },
      fail: reject
    });
  });
}

module.exports = {
  HOLIDAYS,
  MODALITIES,
  RESOURCES,
  FALLBACK_HOLIDAYS: HOLIDAYS,
  FALLBACK_TEMPLATES: RESOURCES,
  getBaseUrl,
  wxLogin: (code) => request('/api/auth/wx-login', 'POST', { code }),
  updateProfile: (payload) => request('/api/users/me', 'PATCH', payload),
  fetchHolidays: () => request('/api/holidays').catch(() => ({ holidays: HOLIDAYS })),
  fetchTemplates: (query = '') =>
    request(`/api/templates${query}`).catch(() => ({ templates: RESOURCES })),
  uploadAudioBase64: (base64, ext = 'mp3') => request('/api/uploads/audio', 'POST', { base64, ext }),
  uploadImageBase64: (base64, ext = 'jpg') => request('/api/uploads/image', 'POST', { base64, ext }),
  createCard: (payload) => request('/api/creations', 'POST', payload),
  fetchCard: (shortId) => request(`/api/creations/${encodeURIComponent(shortId)}`),
  fetchMyCreations: () => request('/api/creations').catch(() => ({ creations: [] })),
  createRelay: (payload) => request('/api/relays', 'POST', payload),
  fetchRelay: (id) => request(`/api/relays/${encodeURIComponent(id)}`),
  completeRelay: (id, payload) => request(`/api/relays/${encodeURIComponent(id)}/complete`, 'POST', payload),
  createWall: (payload) => request('/api/walls', 'POST', payload),
  fetchWall: (wallId) => request(`/api/walls/${encodeURIComponent(wallId)}`),
  postWallNote: (wallId, payload) => request(`/api/walls/${encodeURIComponent(wallId)}/notes`, 'POST', payload)
};
