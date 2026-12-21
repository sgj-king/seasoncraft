const { getApiBase, CLOUDRUN, useCloudRun } = require('./config');

let loginPromise = null;
const tempUrlCache = new Map();
const TEMP_URL_TTL_MS = 90 * 60 * 1000;

function getBaseUrl() {
  const app = typeof getApp === 'function' ? getApp() : null;
  return (app && app.globalData && app.globalData.apiBase) || getApiBase();
}

function getCoverBaseUrl() {
  if (useCloudRun() && CLOUDRUN.coverBase) {
    return String(CLOUDRUN.coverBase).replace(/\/+$/, '');
  }
  return getBaseUrl();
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
    const header = {
      'content-type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
    const onSuccess = (res) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        resolve(res.data);
      } else {
        const err = new Error((res.data && res.data.error) || `HTTP ${res.statusCode}`);
        err.statusCode = res.statusCode;
        err.data = res.data;
        reject(err);
      }
    };
    const onFail = (e) => {
      const err = new Error((e && e.errMsg) || '网络连接失败');
      err.isNetworkError = true;
      reject(err);
    };

    if (useCloudRun()) {
      const reqOpts = {
        config: { env: CLOUDRUN.env },
        path,
        method,
        header: { ...header, 'X-WX-SERVICE': CLOUDRUN.service },
        success: onSuccess,
        fail: onFail
      };
      if (data !== undefined) reqOpts.data = data;
      wx.cloud.callContainer(reqOpts);
      return;
    }

    wx.request({
      url: `${getBaseUrl()}${path}`,
      method,
      data,
      header,
      timeout: 10000,
      success: onSuccess,
      fail: onFail
    });
  });
}

function ensureLogin(forceRefresh = false) {
  if (!forceRefresh && getToken()) return Promise.resolve(getToken());
  if (loginPromise) return loginPromise;
  loginPromise = new Promise((resolve, reject) => {
    if (useCloudRun()) {
      rawRequest('/api/auth/wx-login', 'POST', {})
        .then((data) => {
          setTokenAndUser(data);
          resolve((data && data.token) || '');
        })
        .catch(reject);
      return;
    }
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

// 将 cloud:// 文件标识换为 Canvas / 音频播放 / 预览可用的临时 HTTPS 链接（内存缓存 90 分钟）
function resolveMediaUrl(url) {
  if (!url || typeof url !== 'string' || !url.startsWith('cloud://')) {
    return Promise.resolve(url || '');
  }
  const cached = tempUrlCache.get(url);
  if (cached && cached.expiresAt > Date.now()) {
    return Promise.resolve(cached.tempUrl);
  }
  if (typeof wx === 'undefined' || !wx.cloud || !wx.cloud.getTempFileURL) {
    return Promise.resolve(url);
  }
  return new Promise((resolve, reject) => {
    wx.cloud.getTempFileURL({
      fileList: [url],
      success: (res) => {
        const item = res && res.fileList && res.fileList[0];
        const tempUrl = item && item.tempFileURL;
        if (!tempUrl) {
          reject(new Error((item && item.errMsg) || '获取媒体临时链接失败'));
          return;
        }
        tempUrlCache.set(url, { tempUrl, expiresAt: Date.now() + TEMP_URL_TTL_MS });
        resolve(tempUrl);
      },
      fail: (e) => reject(new Error((e && e.errMsg) || '获取媒体临时链接失败'))
    });
  });
}

function resolveMediaUrls(urls) {
  const list = Array.isArray(urls) ? urls.filter(Boolean) : [];
  return Promise.all(list.map((u) => resolveMediaUrl(u).catch(() => u)));
}

// 统一媒体上传：云托管模式直传对象存储并登记安全审核；传统/本地模式走 base64 接口
async function uploadMediaFile(filePath, kind = 'image', ext = '') {
  if (!filePath) throw new Error('未选择文件');
  const isAudio = kind === 'audio';
  const guessedExt = ext || (String(filePath).match(/\.([a-z0-9]+)(?:\?|$)/i) || [])[1] || (isAudio ? 'mp3' : 'jpg');
  const safeExt = String(guessedExt).toLowerCase().replace(/[^a-z0-9]/g, '') || (isAudio ? 'mp3' : 'jpg');

  if (useCloudRun() && wx.cloud && wx.cloud.uploadFile) {
    await ensureLogin(false);
    const now = new Date();
    const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
    const rand = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const cloudPath = `user-uploads/${isAudio ? 'audio' : 'images'}/${ym}/${rand}.${safeExt}`;
    const fileID = await new Promise((resolve, reject) => {
      wx.cloud.uploadFile({
        cloudPath,
        filePath,
        config: { env: CLOUDRUN.env },
        success: (res) => (res && res.fileID ? resolve(res.fileID) : reject(new Error('云存储上传失败'))),
        fail: (e) => reject(new Error((e && e.errMsg) || '云存储上传失败'))
      });
    });
    const tempUrl = await resolveMediaUrl(fileID);
    const reg = await request(
      '/api/uploads/register-cloud',
      'POST',
      { fileID, tempUrl, mediaType: isAudio ? 'audio' : 'image' },
      { requireAuth: true }
    );
    return {
      url: fileID,
      imageUrl: isAudio ? '' : fileID,
      voiceUrl: isAudio ? fileID : '',
      auditStatus: (reg && reg.auditStatus) || 'pass'
    };
  }

  if (typeof wx === 'undefined' || !wx.getFileSystemManager) {
    throw new Error('当前环境不支持读取本地文件');
  }
  const base64 = await new Promise((resolve, reject) => {
    wx.getFileSystemManager().readFile({
      filePath,
      encoding: 'base64',
      success: (r) => resolve(r.data),
      fail: (e) => reject(new Error((e && e.errMsg) || '读取本地文件失败'))
    });
  });
  const res = isAudio
    ? await request('/api/uploads/audio', 'POST', { base64, ext: safeExt }, { requireAuth: true })
    : await request('/api/uploads/image', 'POST', { base64, ext: safeExt }, { requireAuth: true });
  const rel = isAudio ? (res && res.voiceUrl) : (res && res.imageUrl);
  if (!rel) throw new Error('媒体上传失败');
  const fullUrl = /^https?:\/\/|^cloud:\/\//i.test(rel) ? rel : `${getBaseUrl()}${rel}`;
  return {
    url: fullUrl,
    imageUrl: isAudio ? '' : fullUrl,
    voiceUrl: isAudio ? fullUrl : '',
    auditStatus: (res && res.auditStatus) || 'pass'
  };
}

function downloadCoverAsset(relPath) {
  if (!relPath) return Promise.reject(new Error('缺少素材路径'));
  const fullUrl = /^https?:\/\/|^cloud:\/\//i.test(relPath) ? relPath : `${getCoverBaseUrl()}${relPath}`;
  if (fullUrl.startsWith('cloud://') && typeof wx !== 'undefined' && wx.cloud && wx.cloud.downloadFile) {
    return new Promise((resolve, reject) => {
      wx.cloud.downloadFile({
        fileID: fullUrl,
        config: { env: CLOUDRUN.env },
        success: (res) => (res && res.tempFilePath ? resolve(res.tempFilePath) : reject(new Error('素材下载失败'))),
        fail: (e) => reject(new Error((e && e.errMsg) || '素材下载失败'))
      });
    });
  }
  return new Promise((resolve, reject) => {
    wx.downloadFile({
      url: fullUrl,
      success: (dl) => {
        if (dl.statusCode === 200 && dl.tempFilePath) resolve(dl.tempFilePath);
        else reject(new Error('素材下载失败'));
      },
      fail: (e) => reject(new Error((e && e.errMsg) || '素材下载失败'))
    });
  });
}

module.exports = {
  getBaseUrl,
  getCoverBaseUrl,
  ensureLogin,
  resolveMediaUrl,
  resolveMediaUrls,
  uploadMediaFile,
  downloadCoverAsset,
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
