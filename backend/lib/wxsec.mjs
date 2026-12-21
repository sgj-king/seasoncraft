import crypto from 'node:crypto';

const LOCAL_BLOCKED_WORDS = [
  '赌博', '色情', '代孕', '办假证', '招嫖', '裸聊', '枪支', '冰毒', '海洛因', '刷单兼职'
];

export function basicContentAudit(text) {
  const s = String(text || '');
  return !LOCAL_BLOCKED_WORDS.some((w) => s.includes(w));
}

export function verifyWxSignature({ signature = '', timestamp = '', nonce = '', token = '' }) {
  if (!token || !signature || !timestamp || !nonce) return false;
  const raw = [token, timestamp, nonce].sort().join('');
  const expected = crypto.createHash('sha1').update(raw).digest('hex');
  return expected === String(signature);
}

export function createWxSecurity({
  appId = process.env.WX_APPID || '',
  appSecret = process.env.WX_SECRET || '',
  publicBaseUrl = process.env.PUBLIC_BASE_URL || '',
  isProd = process.env.NODE_ENV === 'production',
  useCloudOpenApi = false,
  fetchImpl = globalThis.fetch
} = {}) {
  let cachedToken = '';
  let tokenExpiresAt = 0;
  let tokenInflight = null;

  async function buildWxApiUrl(apiPath) {
    if (useCloudOpenApi && !(appId && appSecret)) {
      // 微信云托管「开放接口服务」内网免 access_token 直连
      return `http://api.weixin.qq.com${apiPath}`;
    }
    const token = await getAccessToken();
    return `https://api.weixin.qq.com${apiPath}?access_token=${encodeURIComponent(token)}`;
  }

  async function getAccessToken() {
    if (!appId || !appSecret) return '';
    const now = Date.now();
    if (cachedToken && now < tokenExpiresAt - 300_000) {
      return cachedToken;
    }
    if (tokenInflight) return tokenInflight;

    tokenInflight = (async () => {
      const url = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${encodeURIComponent(appId)}&secret=${encodeURIComponent(appSecret)}`;
      const res = await fetchImpl(url, { signal: AbortSignal.timeout(8000) });
      const data = await res.json();
      if (!data || !data.access_token) {
        throw new Error(`getAccessToken failed: ${data?.errmsg || res.status}`);
      }
      cachedToken = data.access_token;
      tokenExpiresAt = Date.now() + Number(data.expires_in || 7200) * 1000;
      return cachedToken;
    })();

    try {
      return await tokenInflight;
    } finally {
      tokenInflight = null;
    }
  }

  async function checkTextSecurity({ content, openid = '', scene = 2 }) {
    const text = String(content || '').trim();
    if (!text) return { ok: true, status: 'pass' };
    if (!basicContentAudit(text)) {
      return { ok: false, status: 'reject', reason: '内容未通过安全审核，请修改后重试' };
    }

    const canCallWx = Boolean(((appId && appSecret) || useCloudOpenApi) && openid && !openid.startsWith('dev_openid_'));
    if (!canCallWx) {
      if (isProd) {
        return { ok: false, status: 'reject', reason: '安全审核未配置或用户未登录，请稍后重试' };
      }
      return { ok: true, status: 'pass', devBypass: true };
    }

    try {
      const apiUrl = await buildWxApiUrl('/wxa/msg_sec_check');
      const res = await fetchImpl(
        apiUrl,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(8000),
          body: JSON.stringify({ content: text, version: 2, scene, openid })
        }
      );
      const data = await res.json();
      if (data.errcode && data.errcode !== 0) {
        if (isProd) {
          return { ok: false, status: 'reject', reason: '内容安全检测暂不可用，请稍后重试' };
        }
        return { ok: true, status: 'pending', reason: data.errmsg };
      }
      const suggest = data?.result?.suggest || 'pass';
      if (suggest === 'risky') {
        return { ok: false, status: 'reject', reason: '内容未通过微信安全审核，请修改后重试' };
      }
      if (suggest === 'review') {
        return { ok: true, status: 'pending' };
      }
      return { ok: true, status: 'pass' };
    } catch {
      if (isProd) {
        return { ok: false, status: 'reject', reason: '内容安全检测超时，请稍后重试' };
      }
      return { ok: true, status: 'pass', devBypass: true };
    }
  }

  async function submitMediaCheckAsync({ mediaUrl, mediaType = 2, openid = '', scene = 2 }) {
    if (!mediaUrl) return { ok: true, status: 'pass', traceId: null };
    const fullUrl = /^https?:\/\//i.test(mediaUrl)
      ? mediaUrl
      : (publicBaseUrl ? `${publicBaseUrl.replace(/\/+$/, '')}${mediaUrl}` : '');

    const canCallWx = Boolean(((appId && appSecret) || useCloudOpenApi) && openid && !openid.startsWith('dev_openid_') && /^https:\/\//i.test(fullUrl));
    if (!canCallWx) {
      if (isProd) {
        return { ok: false, status: 'reject', traceId: null, reason: '媒体安全检测未配置，暂不支持上传' };
      }
      return { ok: true, status: 'pass', traceId: null, devBypass: true };
    }

    try {
      const apiUrl = await buildWxApiUrl('/wxa/media_check_async');
      const res = await fetchImpl(
        apiUrl,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(8000),
          body: JSON.stringify({
            media_url: fullUrl,
            media_type: mediaType,
            version: 2,
            scene,
            openid
          })
        }
      );
      const data = await res.json();
      if (data.errcode && data.errcode !== 0) {
        return { ok: false, status: 'reject', traceId: null, reason: '媒体安全检测提交失败，请重试' };
      }
      return { ok: true, status: 'pending', traceId: data.trace_id || null };
    } catch {
      if (isProd) {
        return { ok: false, status: 'reject', traceId: null, reason: '媒体安全检测超时，请重试' };
      }
      return { ok: true, status: 'pass', traceId: null, devBypass: true };
    }
  }

  async function sendSubscribeMessage({ openid = '', templateId = '', page = '/pages/index/index', data = {} }) {
    if (!openid || !templateId) {
      return isProd
        ? { ok: false, reason: 'Missing openid or templateId' }
        : { ok: true, devBypass: true };
    }
    const canCallWx = Boolean(((appId && appSecret) || useCloudOpenApi) && !openid.startsWith('dev_openid_'));
    if (!canCallWx) {
      return isProd
        ? { ok: false, reason: 'WX_APPID / WX_SECRET not configured' }
        : { ok: true, devBypass: true };
    }
    try {
      const apiUrl = await buildWxApiUrl('/cgi-bin/message/subscribe/send');
      const res = await fetchImpl(
        apiUrl,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(8000),
          body: JSON.stringify({ touser: openid, template_id: templateId, page, data })
        }
      );
      const json = await res.json();
      if (json.errcode && json.errcode !== 0) {
        return { ok: false, reason: json.errmsg || `errcode ${json.errcode}` };
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, reason: err.message };
    }
  }

  return {
    getAccessToken,
    checkTextSecurity,
    submitMediaCheckAsync,
    sendSubscribeMessage
  };
}
