import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createWxSecurity, verifyWxSignature } from './lib/wxsec.mjs';
import { createStorage } from './lib/storage.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_JWT_SECRET = 'seasoncraft-dev-jwt-secret-change-in-prod';
const VALID_EFFECTS = ['tree', 'cake', 'nianshou', 'moon', 'fireworks', 'rose', 'butterfly', 'koi', 'heart', 'lotus', 'phoenix', 'crown', 'sakura', 'whale', 'galaxy', 'lanterns', 'snow', 'lantern', 'champagne'];
const VALID_THEMES = ['gold', 'vermilion', 'pine', 'aurora', 'ice', 'pink', 'rose', 'violet', 'amber', 'silver', 'sakura', 'ocean'];
const VALID_SEALS = ['crimson', 'gold', 'pine', 'star'];
const VALID_SCENES = ['cny', 'birthday', 'valentine', 'midautumn', 'newyear', 'daily'];
const VALID_RELATIONS = ['parent', 'elder', 'partner', 'friend', 'colleague', 'child'];
const VALID_BACKDROPS = ['city_river', 'harbor_bridge', 'palace_snow', 'lake_lantern', 'snow_mountain'];

function defaultStore() {
  return {
    users: {},
    mediaAudits: {},
    traceMap: {},
    reminders: [],
    gifts: {
      demo_cny: {
        id: 'demo_cny',
        fromUserId: null,
        receiverUserIds: [],
        scene: 'cny',
        from: { name: '岁时集' },
        to: { name: '老朋友', relation: 'friend' },
        note: { text: '今年顺顺利利，常联系，有空一起吃顿热乎饭。', voiceUrl: '', voiceSec: 0 },
        hanabi: {
          enabled: true,
          backdrop: 'city_river',
          presetKey: 'cny_zero',
          seq: 's:double_core:crimson|s:willow:gold|t:txt_fest_1:crimson',
          finaleText: '新年快乐'
        },
        cover: { enabled: false, templateKey: '', imageUrl: '' },
        sign: { enabled: true, id: 'wish_1', title: '万事胜意', text: '今年想要的，都会慢慢来。' },
        unlockAt: '',
        replyOf: '',
        unlockedPerks: [],
        textAuditStatus: 'pass',
        auditStatus: 'pass',
        viewCount: 1,
        createdAt: new Date().toISOString()
      },
      demo_b2b: {
        id: 'demo_b2b',
        fromUserId: null,
        receiverUserIds: [],
        scene: 'cny',
        from: { name: '山岚茶室' },
        to: { name: '尊贵会员', relation: 'colleague' },
        note: { text: '感谢这一年的偏爱与相伴，新岁头采春茶已备好，邀您闲坐品茗。', voiceUrl: '', voiceSec: 0 },
        hanabi: {
          enabled: true,
          backdrop: 'harbor_bridge',
          presetKey: 'cny_zero',
          seq: 's:double_core:gold|s:willow:gold|t:txt_fest_1:crimson',
          finaleText: '山岚茶礼'
        },
        cover: { enabled: false, templateKey: '', imageUrl: '' },
        sign: { enabled: true, id: 'wish_1', title: '财源广进', text: '新岁新气象，诸事皆顺遂。' },
        brand: { name: '山岚茶室 · 岁末贵宾定制', slogan: '凭此烟花卡到店享新岁头采品鉴席', logoUrl: '' },
        unlockAt: '',
        replyOf: '',
        unlockedPerks: ['finaleName', 'limitedPreset'],
        textAuditStatus: 'pass',
        auditStatus: 'pass',
        viewCount: 1,
        createdAt: new Date().toISOString()
      }
    },
    creations: {
      demo: {
        shortId: 'demo',
        userId: null,
        recipient: '亲爱的朋友',
        title: '岁岁平安 · 顺遂无忧',
        message: '愿这一年平平安安，常有开心事。',
        effect: 'fireworks',
        theme: 'gold',
        sealStyle: 'crimson',
        sealChar: '启',
        unlockAt: '',
        photoUrl: '',
        voiceUrl: '',
        voiceDuration: 0,
        textAuditStatus: 'pass',
        auditStatus: 'pass',
        viewCount: 1,
        createdAt: new Date().toISOString()
      }
    },
    relays: {
      demo2026: {
        id: 'demo2026',
        serialNo: 'NO. 2026-7A9C',
        cardStyle: 'polaroid',
        status: 'waiting',
        readOnly: true,
        leftAuthor: '林溪',
        leftMessage: '先画好了左半边，右半边留给你来补全',
        leftImageData: '',
        rightAuthor: '',
        rightMessage: '',
        rightImageData: '',
        textAuditStatus: 'pass',
        auditStatus: 'pass',
        completedAt: '',
        createdAt: new Date().toISOString()
      }
    },
    walls: {
      demo2026: {
        id: 'demo2026',
        readOnly: true,
        honoree: '林溪',
        occasion: '生日快乐',
        theme: 'gold',
        createdAt: new Date().toISOString(),
        notes: [
          { id: 1, authorName: '阿哲', content: '祝你新的一岁自由开心，想做的事都能做成！', sticker: '🎂', createdAt: new Date().toISOString() },
          { id: 2, authorName: '小周', content: '生日快乐，有空常约饭！', sticker: '🎉', createdAt: new Date().toISOString() }
        ]
      }
    }
  };
}

const CLOUD_FILE_ID_RE = /^cloud:\/\/[a-zA-Z0-9._-]+\/[a-zA-Z0-9._\/-]+$/;

function isSafeMediaUrl(url, isProd) {
  if (!url) return true;
  const s = String(url).trim();
  if (s.length > 600) return false;
  if (/^(wxfile:|data:|javascript:|file:|blob:)/i.test(s)) return false;
  if (/^https?:\/\/tmp\//i.test(s)) return false;
  if (CLOUD_FILE_ID_RE.test(s)) return true;
  if (s.startsWith('/uploads/images/') || s.startsWith('/uploads/audio/')) return true;
  if (s.startsWith('https://')) return true;
  if (!isProd && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/uploads\//i.test(s)) return true;
  return false;
}

function extractUploadRelativePath(url) {
  if (!url) return '';
  const s = String(url).trim();
  if (CLOUD_FILE_ID_RE.test(s)) return s;
  const m = s.match(/(\/uploads\/(?:images|audio)\/[a-zA-Z0-9._-]+)$/);
  return m ? m[1] : '';
}

function detectImageType(buf) {
  if (!buf || buf.length < 16) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP') return 'webp';
  return null;
}

function publicUser(user) {
  if (!user) return null;
  const { openid: _hidden, ...safe } = user;
  return safe;
}

function publicReminder(rem) {
  if (!rem) return null;
  const { openid: _hidden, ...safe } = rem;
  return safe;
}

function pipeStaticFile(res, fullPath, headers) {
  const stream = fs.createReadStream(fullPath);
  stream.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'File not found' }));
    } else {
      res.destroy();
    }
  });
  stream.once('open', () => {
    res.writeHead(200, { 'X-Content-Type-Options': 'nosniff', ...headers });
    stream.pipe(res);
  });
}

export function createAppServer(options = {}) {
  const isProd = options.isProd ?? (process.env.NODE_ENV === 'production');
  const isCloudRun = options.isCloudRun ?? (process.env.WX_CLOUDRUN === '1' || Boolean(process.env.CBR_ENV_ID));
  const wxAppId = options.wxAppId ?? (process.env.WX_APPID || '');
  const wxSecret = options.wxSecret ?? (process.env.WX_SECRET || '');
  const jwtSecret = options.jwtSecret ?? (process.env.JWT_SECRET || DEFAULT_JWT_SECRET);
  const wxCallbackToken = options.wxCallbackToken ?? (process.env.WX_CALLBACK_TOKEN || '');
  const allowedOrigin = options.allowedOrigin ?? (process.env.ALLOWED_ORIGIN || (isProd ? '' : '*'));
  const dataDir = options.dataDir ?? path.join(__dirname, 'data');
  const audioDir = path.join(dataDir, 'uploads', 'audio');
  const imageDir = path.join(dataDir, 'uploads', 'images');
  const writeRateLimit = options.writeRateLimit ?? 30;
  const readRateLimit = options.readRateLimit ?? 120;
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;

  if (isProd && (!jwtSecret || jwtSecret === DEFAULT_JWT_SECRET)) {
    throw new Error('Refusing to start in production without a custom JWT_SECRET');
  }

  const publicBaseUrl = options.publicBaseUrl ?? (process.env.PUBLIC_BASE_URL || '');
  const useCloudOpenApi = options.useCloudOpenApi ?? (isCloudRun && !(wxAppId && wxSecret));
  const wxSec = options.wxSec ?? createWxSecurity({
    appId: wxAppId,
    appSecret: wxSecret,
    publicBaseUrl,
    isProd,
    useCloudOpenApi,
    fetchImpl
  });

  fs.mkdirSync(audioDir, { recursive: true });
  fs.mkdirSync(imageDir, { recursive: true });

  const storage = options.storage ?? createStorage({
    dataDir,
    defaultStoreFactory: defaultStore,
    mysqlAddress: options.mysqlAddress,
    mysqlUser: options.mysqlUser,
    mysqlPassword: options.mysqlPassword,
    mysqlDatabase: options.mysqlDatabase,
    mysqlPool: options.mysqlPool
  });
  const store = storage.store;
  const scheduleSave = (delayMs = 200) => storage.scheduleSave(delayMs);
  const flushStoreSync = () => storage.flushSync();

  // shortcut: in-memory sliding-window rate limiter, upgrade to Redis when scaling horizontally
  const rateBuckets = new Map();
  function checkRateLimit(key, limit, windowMs = 60_000) {
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    bucket.count += 1;
    if (rateBuckets.size > 5000) {
      for (const [k, v] of rateBuckets.entries()) {
        if (now > v.resetAt) rateBuckets.delete(k);
      }
    }
    return bucket.count <= limit;
  }

  function signToken(payload, ttlMs = 30 * 86400_000) {
    const now = Date.now();
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const body = Buffer.from(JSON.stringify({ ...payload, iat: now, exp: now + ttlMs })).toString('base64url');
    const sig = crypto.createHmac('sha256', jwtSecret).update(`${header}.${body}`).digest('base64url');
    return `${header}.${body}.${sig}`;
  }

  function verifyToken(authHeader) {
    if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
    const parts = authHeader.slice(7).split('.');
    if (parts.length !== 3) return null;
    const expected = crypto.createHmac('sha256', jwtSecret).update(`${parts[0]}.${parts[1]}`).digest('base64url');
    const a = Buffer.from(parts[2]);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    try {
      const decoded = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf-8'));
      if (decoded.exp && Date.now() > decoded.exp) return null;
      return decoded;
    } catch {
      return null;
    }
  }

  function corsHeaders() {
    return allowedOrigin ? { 'Access-Control-Allow-Origin': allowedOrigin } : {};
  }

  function sendJson(res, status, data) {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders()
    });
    res.end(JSON.stringify(data));
  }

  function readRawBody(req, maxBytes = 6 * 1024 * 1024) {
    return new Promise((resolve, reject) => {
      const chunks = [];
      let len = 0;
      req.on('data', (c) => {
        len += c.length;
        if (len > maxBytes) {
          reject(new Error('Body too large'));
          req.destroy();
          return;
        }
        chunks.push(c);
      });
      req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
      req.on('error', reject);
    });
  }

  async function readBody(req, maxBytes = 6 * 1024 * 1024) {
    const raw = await readRawBody(req, maxBytes);
    if (!raw) return {};
    try {
      return JSON.parse(raw);
    } catch {
      throw new Error('Invalid JSON');
    }
  }

  async function ensureUserRecord(openid) {
    let user = await storage.get('users', openid);
    if (!user) {
      user = {
        id: crypto.randomUUID(),
        openid,
        nickname: '岁时旅人',
        avatarUrl: '',
        createdAt: new Date().toISOString()
      };
    }
    user.lastLoginAt = new Date().toISOString();
    await storage.put('users', openid, user);
    return user;
  }

  async function resolveRequestAuth(req) {
    const decoded = verifyToken(req.headers.authorization || '');
    if (decoded && decoded.openid) {
      const u = await storage.get('users', decoded.openid);
      if (u) return { userId: u.id, openid: u.openid, user: u };
    }
    if (isCloudRun) {
      const cloudOpenId = String(req.headers['x-wx-openid'] || '').trim();
      if (cloudOpenId) {
        const u = await ensureUserRecord(cloudOpenId);
        return { userId: u.id, openid: u.openid, user: u, viaCloudRun: true };
      }
    }
    return null;
  }

  async function mediaStatusForUrls(urls) {
    let hasPending = false;
    for (const u of urls) {
      const rel = extractUploadRelativePath(u);
      if (!rel) continue;
      const rec = await storage.get('mediaAudits', rel);
      if (!rec) continue;
      if (rec.status === 'reject') return 'reject';
      if (rec.status === 'pending') hasPending = true;
    }
    return hasPending ? 'pending' : 'pass';
  }

  async function recomputeAuditStatus(record, urls) {
    const mediaState = await mediaStatusForUrls(urls);
    if (mediaState === 'reject' || record.textAuditStatus === 'reject') {
      record.auditStatus = 'reject';
    } else if (mediaState === 'pending' || record.textAuditStatus === 'pending') {
      record.auditStatus = 'pending';
    } else {
      record.auditStatus = 'pass';
    }
  }

  async function propagateMediaAudit(relUrl, nextStatus) {
    const rec = await storage.get('mediaAudits', relUrl);
    if (rec) {
      rec.status = nextStatus;
      if (nextStatus === 'reject' && rec.filePath && fs.existsSync(rec.filePath)) {
        try { fs.unlinkSync(rec.filePath); } catch {}
      }
      await storage.put('mediaAudits', relUrl, rec);
    }
    for (const c of await storage.list('creations')) {
      const urls = [c.photoUrl, ...(Array.isArray(c.photoUrls) ? c.photoUrls : []), c.voiceUrl];
      if (urls.some((u) => extractUploadRelativePath(u) === relUrl)) {
        await recomputeAuditStatus(c, urls);
        await storage.put('creations', c.shortId, c);
      }
    }
    for (const r of await storage.list('relays')) {
      const urls = [r.leftImageData, r.rightImageData];
      if (urls.some((u) => extractUploadRelativePath(u) === relUrl)) {
        await recomputeAuditStatus(r, urls);
        await storage.put('relays', r.id, r);
      }
    }
    for (const g of await storage.list('gifts')) {
      const urls = [g.note?.voiceUrl, g.note?.photoUrl, g.cover?.imageUrl];
      if (urls.some((u) => extractUploadRelativePath(u) === relUrl)) {
        await recomputeAuditStatus(g, urls);
        await storage.put('gifts', g.id, g);
      }
    }
  }

  const server = http.createServer(async (req, res) => {
    let urlObj;
    let pathname;
    try {
      urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      pathname = decodeURIComponent(urlObj.pathname);
    } catch {
      return sendJson(res, 400, { error: 'Malformed request URL' });
    }
    const clientIp = (req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim()
      || req.socket?.remoteAddress || 'unknown';

    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        ...corsHeaders(),
        'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-WX-SERVICE'
      });
      return res.end();
    }

    // 健康检查保持纯内存响应，避免云托管健康探测唤醒休眠中的 Serverless MySQL
    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, {
        status: 'ok',
        version: '3.4.0-cloudrun',
        env: isProd ? 'production' : 'development',
        cloudRun: isCloudRun,
        storageMode: storage.mode,
        uptimeSec: Math.round(process.uptime()),
        readiness: {
          wxAuthReady: Boolean((wxAppId && wxSecret) || isCloudRun),
          wxSecReady: Boolean((wxAppId && wxSecret) || useCloudOpenApi),
          callbackReady: Boolean(wxCallbackToken || isCloudRun),
          publicBaseReady: Boolean(/^https:\/\//i.test(publicBaseUrl) || isCloudRun)
        },
        users: Object.keys(store.users).length,
        gifts: Object.keys(store.gifts || {}).length,
        reminders: (store.reminders || []).length,
        creations: Object.keys(store.creations).length,
        relays: Object.keys(store.relays).length,
        walls: Object.keys(store.walls).length
      });
    }

    const auth = await resolveRequestAuth(req);

    // WeChat async media check push callback (exempt from user rate limits)
    if (pathname === '/api/wx/msg-callback') {
      const signature = urlObj.searchParams.get('signature') || '';
      const timestamp = urlObj.searchParams.get('timestamp') || '';
      const nonce = urlObj.searchParams.get('nonce') || '';
      const echostr = urlObj.searchParams.get('echostr') || '';
      const viaCloudInternalPush = Boolean(isCloudRun && req.headers['x-wx-source']);

      if (!viaCloudInternalPush) {
        if (isProd && !wxCallbackToken) {
          return sendJson(res, 503, { error: 'WX_CALLBACK_TOKEN not configured' });
        }
        if ((isProd || wxCallbackToken) && !verifyWxSignature({ signature, timestamp, nonce, token: wxCallbackToken })) {
          return sendJson(res, 403, { error: 'Invalid WeChat signature' });
        }
      }
      if (req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end(echostr);
      }
      if (req.method === 'POST') {
        try {
          const body = await readBody(req, 512 * 1024);
          if (body.Event === 'wxa_media_check' && body.trace_id) {
            const relUrl = await storage.get('traceMap', body.trace_id);
            const suggest = body.result?.suggest || 'review';
            const nextStatus = suggest === 'risky' ? 'reject' : (suggest === 'pass' ? 'pass' : 'pending');
            if (relUrl) await propagateMediaAudit(relUrl, nextStatus);
          }
          res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
          return res.end('success');
        } catch (err) {
          return sendJson(res, 400, { error: err.message });
        }
      }
    }

    // Rate limiting on /api/*
    if (pathname.startsWith('/api/') && pathname !== '/api/health') {
      const isWrite = req.method !== 'GET';
      const limit = isWrite ? writeRateLimit : readRateLimit;
      const bucketKey = `${isWrite ? 'w' : 'r'}:${auth?.openid || clientIp}`;
      if (!checkRateLimit(bucketKey, limit)) {
        return sendJson(res, 429, { error: '请求过于频繁，请稍后再试' });
      }
    }

    // Serve curated cover artworks (957x1278 bases, 240x320 thumbs, 1053x1746 transparent pendants)
    if (req.method === 'GET' && pathname.startsWith('/covers/')) {
      const sub = pathname.slice('/covers/'.length);
      const isThumb = sub.startsWith('thumbs/');
      const isPendant = sub.startsWith('pendants/');
      const rawName = isThumb
        ? sub.slice('thumbs/'.length)
        : (isPendant ? sub.slice('pendants/'.length) : sub);
      if (!rawName || rawName.includes('/') || rawName.includes('\\') || rawName.includes('..')) {
        return sendJson(res, 404, { error: 'Cover image not found' });
      }
      const filename = path.basename(rawName);
      const full = isThumb
        ? path.join(__dirname, 'public', 'covers', 'thumbs', filename)
        : (isPendant
          ? path.join(__dirname, 'public', 'covers', 'pendants', filename)
          : path.join(__dirname, 'public', 'covers', filename));
      if (!fs.existsSync(full)) return sendJson(res, 404, { error: 'Cover image not found' });
      const ext = path.extname(filename).toLowerCase();
      const mime = ext === '.png' ? 'image/png' : (ext === '.webp' ? 'image/webp' : 'image/jpeg');
      return pipeStaticFile(res, full, {
        'Content-Type': mime,
        ...corsHeaders(),
        'Cache-Control': isProd ? 'public, max-age=604800' : 'no-cache, no-store, must-revalidate'
      });
    }

    // Static uploaded audio & image files (block rejected files)
    if (req.method === 'GET' && pathname.startsWith('/uploads/audio/')) {
      const filename = path.basename(pathname);
      const relUrl = `/uploads/audio/${filename}`;
      if ((await storage.get('mediaAudits', relUrl))?.status === 'reject') {
        return sendJson(res, 403, { error: 'Audio blocked by content safety' });
      }
      const full = path.join(audioDir, filename);
      if (!fs.existsSync(full)) return sendJson(res, 404, { error: 'Audio not found' });
      const ext = path.extname(filename).toLowerCase();
      const mime = ext === '.aac' ? 'audio/aac' : 'audio/mpeg';
      return pipeStaticFile(res, full, { 'Content-Type': mime, 'Cache-Control': 'public, max-age=86400' });
    }

    if (req.method === 'GET' && pathname.startsWith('/uploads/images/')) {
      const filename = path.basename(pathname);
      const relUrl = `/uploads/images/${filename}`;
      if ((await storage.get('mediaAudits', relUrl))?.status === 'reject') {
        return sendJson(res, 403, { error: 'Image blocked by content safety' });
      }
      const full = path.join(imageDir, filename);
      if (!fs.existsSync(full)) return sendJson(res, 404, { error: 'Image not found' });
      const ext = path.extname(filename).toLowerCase();
      const mime = ext === '.png' ? 'image/png' : (ext === '.webp' ? 'image/webp' : 'image/jpeg');
      return pipeStaticFile(res, full, { 'Content-Type': mime, 'Cache-Control': 'public, max-age=86400' });
    }

    // GET /api/festivals (P2 节日内容日历热更新)
    if (req.method === 'GET' && pathname === '/api/festivals') {
      const fpath = path.join(__dirname, 'public', 'festivals.json');
      if (!fs.existsSync(fpath)) return sendJson(res, 404, { error: 'Festivals config not found' });
      return pipeStaticFile(res, fpath, {
        'Content-Type': 'application/json; charset=utf-8',
        ...corsHeaders(),
        'Cache-Control': 'public, max-age=3600'
      });
    }

    // GET /api/reminders (P2 订阅提醒列表，仅本人可见，不回传 openid)
    if (req.method === 'GET' && pathname === '/api/reminders') {
      if (!auth) return sendJson(res, 401, { error: 'Unauthorized' });
      const allRems = await storage.list('reminders');
      const list = allRems
        .filter((r) => r.userId === auth.userId)
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
        .map(publicReminder);
      return sendJson(res, 200, { reminders: list });
    }

    // POST /api/reminders (登记亲友生日或定时拆封订阅提醒)
    if (req.method === 'POST' && pathname === '/api/reminders') {
      if (!auth) return sendJson(res, 401, { error: '请先登录后再添加提醒' });
      try {
        const body = await readBody(req, 16 * 1024);
        const type = body.type === 'capsule' ? 'capsule' : 'birthday';
        const name = String(body.name || (type === 'capsule' ? '定时礼盒' : '亲友生日')).trim().slice(0, 24);
        const textCheck = await wxSec.checkTextSecurity({ content: name, openid: auth.openid, scene: 1 });
        if (!textCheck.ok) return sendJson(res, 400, { error: textCheck.reason || '提醒名称未通过安全审核' });

        const id = `rem_${Date.now().toString(36)}_${crypto.randomBytes(2).toString('hex')}`;
        const item = {
          id,
          userId: auth.userId,
          openid: auth.openid,
          type,
          name,
          date: typeof body.date === 'string' ? body.date.slice(0, 16) : '',
          fireAt: typeof body.fireAt === 'string' ? body.fireAt.slice(0, 40) : '',
          giftId: typeof body.giftId === 'string' ? body.giftId.slice(0, 24) : '',
          subscribed: Boolean(body.subscribed),
          sentAt: '',
          createdAt: new Date().toISOString()
        };
        // 同一个定时礼盒去重覆盖
        if (type === 'capsule' && item.giftId) {
          const prev = (await storage.list('reminders')).filter(
            (r) => r.userId === auth.userId && r.type === 'capsule' && r.giftId === item.giftId
          );
          for (const old of prev) await storage.del('reminders', old.id);
        }
        await storage.put('reminders', item.id, item);
        return sendJson(res, 201, { reminder: publicReminder(item) });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    // DELETE /api/reminders/:id
    const remDelMatch = pathname.match(/^\/api\/reminders\/([a-zA-Z0-9_-]+)$/);
    if (req.method === 'DELETE' && remDelMatch) {
      if (!auth) return sendJson(res, 401, { error: 'Unauthorized' });
      const target = await storage.get('reminders', remDelMatch[1]);
      if (target && target.userId === auth.userId) {
        await storage.del('reminders', target.id);
      }
      return sendJson(res, 200, { ok: true });
    }

    // POST /api/auth/wx-login (云托管支持直接读取网关注入的 x-wx-openid，免 WX_SECRET)
    if (req.method === 'POST' && pathname === '/api/auth/wx-login') {
      try {
        const body = await readBody(req, 16 * 1024);
        const code = body.code || '';
        const cloudOpenId = isCloudRun ? String(req.headers['x-wx-openid'] || '').trim() : '';

        let openid = '';
        if (cloudOpenId) {
          openid = cloudOpenId;
        } else if (!code) {
          return sendJson(res, 400, { error: 'Missing wx.login code' });
        } else if (wxAppId && wxSecret) {
          const wxRes = await fetchImpl(
            `https://api.weixin.qq.com/sns/jscode2session?appid=${encodeURIComponent(wxAppId)}&secret=${encodeURIComponent(wxSecret)}&js_code=${encodeURIComponent(code)}&grant_type=authorization_code`,
            { signal: AbortSignal.timeout(8000) }
          );
          const wxJson = await wxRes.json();
          if (!wxJson.openid) {
            return sendJson(res, 401, { error: wxJson.errmsg || '微信登录校验失败' });
          }
          openid = wxJson.openid;
        } else if (isProd) {
          return sendJson(res, 500, { error: 'Server missing WX_APPID / WX_SECRET' });
        } else {
          openid = `dev_openid_${crypto.createHash('sha1').update(String(code)).digest('hex').slice(0, 12)}`;
        }

        const user = await ensureUserRecord(openid);
        const token = signToken({ userId: user.id, openid: user.openid });
        return sendJson(res, 200, { token, user: publicUser(user) });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    // POST /api/uploads/register-cloud (云托管对象存储直传后的媒体安全审核登记)
    if (req.method === 'POST' && pathname === '/api/uploads/register-cloud') {
      if (!auth) return sendJson(res, 401, { error: '请先登录后再上传媒体' });
      try {
        const body = await readBody(req, 32 * 1024);
        const fileID = String(body.fileID || '').trim();
        const tempUrl = String(body.tempUrl || '').trim();
        const mediaType = body.mediaType === 'audio' ? 1 : 2;
        if (!CLOUD_FILE_ID_RE.test(fileID)) {
          return sendJson(res, 400, { error: '无效的云存储文件标识' });
        }
        if (tempUrl && !/^https:\/\//i.test(tempUrl)) {
          return sendJson(res, 400, { error: '无效的临时审核链接' });
        }
        const audit = await wxSec.submitMediaCheckAsync({
          mediaUrl: tempUrl,
          mediaType,
          openid: auth.openid,
          scene: 2
        });
        if (!audit.ok) {
          return sendJson(res, 400, { error: audit.reason || '媒体安全审核失败' });
        }
        await storage.put('mediaAudits', fileID, { status: audit.status, traceId: audit.traceId, filePath: '' });
        if (audit.traceId) await storage.put('traceMap', audit.traceId, fileID);
        return sendJson(res, 201, {
          url: fileID,
          imageUrl: fileID,
          voiceUrl: fileID,
          auditStatus: audit.status
        });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    // POST /api/uploads/image (Auth required + magic check + async media check)
    if (req.method === 'POST' && pathname === '/api/uploads/image') {
      if (!auth) return sendJson(res, 401, { error: '请先登录后再上传图片' });
      try {
        const body = await readBody(req, 6 * 1024 * 1024);
        if (!body.base64) return sendJson(res, 400, { error: 'Missing base64 image payload' });
        const clean = String(body.base64).replace(/^data:image\/[a-z0-9.+-]+;base64,/i, '');
        const buf = Buffer.from(clean, 'base64');
        if (buf.length < 16 || buf.length > 4 * 1024 * 1024) {
          return sendJson(res, 400, { error: '图片大小需在 4MB 以内' });
        }
        const detectedExt = detectImageType(buf);
        if (!detectedExt) {
          return sendJson(res, 400, { error: '仅支持 JPG/PNG/WebP 图片文件' });
        }
        const filename = `img_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}.${detectedExt}`;
        const fullPath = path.join(imageDir, filename);
        fs.writeFileSync(fullPath, buf);

        const relUrl = `/uploads/images/${filename}`;
        const audit = await wxSec.submitMediaCheckAsync({
          mediaUrl: relUrl,
          mediaType: 2,
          openid: auth.openid,
          scene: 2
        });
        if (!audit.ok) {
          try { fs.unlinkSync(fullPath); } catch {}
          return sendJson(res, 400, { error: audit.reason || '图片安全审核失败' });
        }

        await storage.put('mediaAudits', relUrl, { status: audit.status, traceId: audit.traceId, filePath: fullPath });
        if (audit.traceId) await storage.put('traceMap', audit.traceId, relUrl);

        return sendJson(res, 201, {
          imageUrl: relUrl,
          auditStatus: audit.status,
          size: buf.length
        });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    // POST /api/uploads/audio (Auth required + size check + async media check)
    if (req.method === 'POST' && pathname === '/api/uploads/audio') {
      if (!auth) return sendJson(res, 401, { error: '请先登录后再上传语音' });
      try {
        const body = await readBody(req, 3 * 1024 * 1024);
        if (!body.base64) return sendJson(res, 400, { error: 'Missing base64 audio payload' });
        const clean = String(body.base64).replace(/^data:audio\/[a-z0-9.+-]+;base64,/i, '');
        const buf = Buffer.from(clean, 'base64');
        if (buf.length < 16 || buf.length > 2 * 1024 * 1024) {
          return sendJson(res, 400, { error: '语音大小需在 2MB 以内' });
        }
        const ext = body.ext === 'aac' ? 'aac' : 'mp3';
        const filename = `voice_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}.${ext}`;
        const fullPath = path.join(audioDir, filename);
        fs.writeFileSync(fullPath, buf);

        const relUrl = `/uploads/audio/${filename}`;
        const audit = await wxSec.submitMediaCheckAsync({
          mediaUrl: relUrl,
          mediaType: 1,
          openid: auth.openid,
          scene: 2
        });
        if (!audit.ok) {
          try { fs.unlinkSync(fullPath); } catch {}
          return sendJson(res, 400, { error: audit.reason || '语音安全审核失败' });
        }

        await storage.put('mediaAudits', relUrl, { status: audit.status, traceId: audit.traceId, filePath: fullPath });
        if (audit.traceId) await storage.put('traceMap', audit.traceId, relUrl);

        return sendJson(res, 201, {
          voiceUrl: relUrl,
          auditStatus: audit.status,
          size: buf.length
        });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    // PATCH /api/users/me
    if (req.method === 'PATCH' && pathname === '/api/users/me') {
      if (!auth) return sendJson(res, 401, { error: 'Unauthorized' });
      try {
        const body = await readBody(req, 32 * 1024);
        const user = auth.user;
        if (typeof body.nickname === 'string' && body.nickname.trim()) {
          const nick = body.nickname.trim().slice(0, 32);
          const check = await wxSec.checkTextSecurity({ content: nick, openid: auth.openid, scene: 1 });
          if (!check.ok) return sendJson(res, 400, { error: check.reason || '昵称未通过安全审核' });
          user.nickname = nick;
        }
        if (typeof body.avatarUrl === 'string') {
          if (!isSafeMediaUrl(body.avatarUrl, isProd)) {
            return sendJson(res, 400, { error: '头像地址无效，请先上传后再保存' });
          }
          user.avatarUrl = body.avatarUrl.slice(0, 500);
        }
        await storage.put('users', auth.openid, user);
        return sendJson(res, 200, { user: publicUser(user) });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    // POST /api/gifts (P1 统一节日礼盒)
    if (req.method === 'POST' && pathname === '/api/gifts') {
      if (!auth) return sendJson(res, 401, { error: '请先登录后再封存礼盒' });
      try {
        const body = await readBody(req, 64 * 1024);
        const fromName = String(body.from?.name || body.fromName || auth.user.nickname || '朋友').trim().slice(0, 20);
        const toName = String(body.to?.name || body.toName || '朋友').trim().slice(0, 20);
        const relation = VALID_RELATIONS.includes(body.to?.relation || body.relation)
          ? (body.to?.relation || body.relation)
          : 'friend';
        const scene = VALID_SCENES.includes(body.scene) ? body.scene : 'cny';

        const noteText = String(body.note?.text ?? body.message ?? '').trim().slice(0, 120);
        const voiceUrl = typeof body.note?.voiceUrl === 'string' ? body.note.voiceUrl.trim().slice(0, 400) : '';
        const voiceSec = Math.max(0, Math.min(60, Number(body.note?.voiceSec || 0)));
        const photoUrl = typeof body.note?.photoUrl === 'string' ? body.note.photoUrl.trim().slice(0, 600) : '';
        const coverUrl = typeof body.cover?.imageUrl === 'string' ? body.cover.imageUrl.trim().slice(0, 600) : '';

        if (!isSafeMediaUrl(voiceUrl, isProd) || !isSafeMediaUrl(photoUrl, isProd) || !isSafeMediaUrl(coverUrl, isProd)) {
          return sendJson(res, 400, { error: '语音、照片或封面尚未上传完成，请重试' });
        }

        const finaleRaw = String(body.hanabi?.finaleText || '').trim();
        if (finaleRaw && !/^[\u4e00-\u9fa5]{1,4}$/.test(finaleRaw)) {
          return sendJson(res, 400, { error: '烟花落款仅支持 1-4 个汉字' });
        }

        const brandName = String(body.brand?.name || '').trim().slice(0, 24);
        const brandSlogan = String(body.brand?.slogan || '').trim().slice(0, 40);
        const brandLogoUrl = typeof body.brand?.logoUrl === 'string' ? body.brand.logoUrl.trim().slice(0, 400) : '';
        if (!isSafeMediaUrl(brandLogoUrl, isProd)) {
          return sendJson(res, 400, { error: '品牌图标地址无效' });
        }

        const joined = `${fromName} ${toName} ${noteText} ${finaleRaw} ${brandName} ${brandSlogan}`;
        const textCheck = await wxSec.checkTextSecurity({ content: joined, openid: auth.openid, scene: 2 });
        if (!textCheck.ok) {
          return sendJson(res, 400, { error: textCheck.reason || '内容未通过安全审核，请修改后重试' });
        }

        const mediaState = await mediaStatusForUrls([voiceUrl, photoUrl, coverUrl, brandLogoUrl]);
        if (mediaState === 'reject') {
          return sendJson(res, 400, { error: '语音或图片未通过安全审核，请更换后重试' });
        }

        const id = `g${crypto.randomBytes(4).toString('hex').slice(0, 7)}`;
        const gift = {
          id,
          fromUserId: auth.userId,
          receiverUserIds: [],
          scene,
          from: { name: fromName },
          to: { name: toName, relation },
          note: { text: noteText || '新的一年，愿你平平安安。', voiceUrl, voiceSec: voiceUrl ? voiceSec : 0, photoUrl },
          hanabi: {
            enabled: body.hanabi?.enabled !== false,
            backdrop: VALID_BACKDROPS.includes(body.hanabi?.backdrop) ? body.hanabi.backdrop : 'city_river',
            presetKey: String(body.hanabi?.presetKey || 'cny_zero').slice(0, 32),
            seq: String(body.hanabi?.seq || '').slice(0, 400),
            finaleText: finaleRaw
          },
          cover: {
            enabled: Boolean(body.cover?.enabled),
            templateKey: String(body.cover?.templateKey || '').slice(0, 32),
            imageUrl: coverUrl
          },
          sign: {
            enabled: Boolean(body.sign?.enabled),
            id: String(body.sign?.id || '').slice(0, 32),
            title: String(body.sign?.title || '').slice(0, 20),
            text: String(body.sign?.text || '').slice(0, 80)
          },
          brand: brandName ? { name: brandName, slogan: brandSlogan, logoUrl: brandLogoUrl } : null,
          unlockAt: typeof body.unlockAt === 'string' ? body.unlockAt.slice(0, 40) : '',
          replyOf: typeof body.replyOf === 'string' ? body.replyOf.slice(0, 24) : '',
          unlockedPerks: Array.isArray(body.unlockedPerks) ? body.unlockedPerks.slice(0, 6).map((p) => String(p).slice(0, 24)) : [],
          textAuditStatus: textCheck.status,
          auditStatus: (textCheck.status === 'pending' || mediaState === 'pending') ? 'pending' : 'pass',
          viewCount: 0,
          createdAt: new Date().toISOString()
        };
        await storage.put('gifts', id, gift);
        return sendJson(res, 201, { ...gift, isOwner: true });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    // GET /api/gifts/mine?type=sent|received
    if (req.method === 'GET' && pathname === '/api/gifts/mine') {
      if (!auth) return sendJson(res, 401, { error: 'Unauthorized' });
      const type = urlObj.searchParams.get('type') === 'received' ? 'received' : 'sent';
      const all = await storage.list('gifts');
      const sent = all.filter((g) => g.fromUserId && g.fromUserId === auth.userId);
      const received = all.filter((g) => Array.isArray(g.receiverUserIds) && g.receiverUserIds.includes(auth.userId) && g.auditStatus === 'pass');
      const target = (type === 'received' ? received : sent)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 30);
      return sendJson(res, 200, {
        gifts: target,
        sentCount: sent.length,
        receivedCount: received.length
      });
    }

    // GET /api/gifts/:id
    const giftMatch = pathname.match(/^\/api\/gifts\/([a-zA-Z0-9_-]+)$/);
    if (req.method === 'GET' && giftMatch) {
      const gift = await storage.get('gifts', giftMatch[1]);
      if (!gift) return sendJson(res, 404, { error: '礼盒不存在' });
      const isOwner = Boolean(auth && gift.fromUserId && auth.userId === gift.fromUserId);
      if (gift.auditStatus === 'reject') {
        return sendJson(res, 403, { error: '该礼盒内容未通过安全审核', auditStatus: 'reject' });
      }
      if (gift.auditStatus === 'pending' && !isOwner) {
        return sendJson(res, 200, { id: gift.id, auditStatus: 'pending', isOwner: false });
      }
      if (auth && auth.userId && !isOwner && gift.id !== 'demo_cny' && gift.id !== 'demo_b2b') {
        if (!Array.isArray(gift.receiverUserIds)) gift.receiverUserIds = [];
        if (!gift.receiverUserIds.includes(auth.userId)) {
          gift.receiverUserIds.push(auth.userId);
        }
      }
      gift.viewCount = (gift.viewCount || 0) + 1;
      await storage.put('gifts', gift.id, gift);
      return sendJson(res, 200, { ...gift, isOwner });
    }

    // POST /api/creations
    if (req.method === 'POST' && pathname === '/api/creations') {
      if (!auth) return sendJson(res, 401, { error: '请先登录后再封存贺卡' });
      try {
        const body = await readBody(req, 64 * 1024);
        const recipient = String(body.recipient || '亲爱的朋友').trim().slice(0, 40);
        const title = String(body.title || '岁岁平安').trim().slice(0, 80);
        const message = String(body.message || '').trim().slice(0, 300);
        const sealChar = String(body.sealChar || '启').trim().slice(0, 2);

        const rawPhotoUrls = Array.isArray(body.photoUrls)
          ? body.photoUrls.slice(0, 9).map((u) => (typeof u === 'string' ? u.trim().slice(0, 600) : '')).filter(Boolean)
          : [];
        const singlePhoto = typeof body.photoUrl === 'string' ? body.photoUrl.trim().slice(0, 600) : '';
        const photoUrls = rawPhotoUrls.length ? rawPhotoUrls : (singlePhoto ? [singlePhoto] : []);
        const photoUrl = photoUrls[0] || '';
        const voiceUrl = typeof body.voiceUrl === 'string' ? body.voiceUrl.trim().slice(0, 400) : '';
        if (photoUrls.some((u) => !isSafeMediaUrl(u, isProd)) || !isSafeMediaUrl(voiceUrl, isProd)) {
          return sendJson(res, 400, { error: '图片或语音尚未上传完成，请重试' });
        }

        const textCheck = await wxSec.checkTextSecurity({
          content: `${recipient} ${title} ${message} ${sealChar}`,
          openid: auth.openid,
          scene: 2
        });
        if (!textCheck.ok) {
          return sendJson(res, 400, { error: textCheck.reason || '祝福内容未通过安全审核，请修改后重试' });
        }

        const mediaState = await mediaStatusForUrls([...photoUrls, voiceUrl]);
        if (mediaState === 'reject') {
          return sendJson(res, 400, { error: '上传的图片或语音未通过安全审核，请更换后重试' });
        }

        const shortId = crypto.randomBytes(4).toString('hex').slice(0, 7);
        const rawTheme = typeof body.theme === 'string' ? body.theme.trim() : '';
        const safeTheme = (VALID_THEMES.includes(rawTheme) || /^#[0-9A-Fa-f]{6}$/.test(rawTheme)) ? rawTheme : 'gold';
        const record = {
          shortId,
          userId: auth.userId,
          recipient,
          title,
          message,
          effect: VALID_EFFECTS.includes(body.effect) ? body.effect : 'fireworks',
          theme: safeTheme,
          photoUrl,
          photoUrls,
          sourceFormat: typeof body.sourceFormat === 'string' ? body.sourceFormat.slice(0, 20) : 'html',
          sealStyle: VALID_SEALS.includes(body.sealStyle) ? body.sealStyle : 'crimson',
          sealChar,
          unlockAt: typeof body.unlockAt === 'string' ? body.unlockAt.slice(0, 40) : '',
          voiceUrl,
          voiceDuration: Math.max(0, Math.min(60, Number(body.voiceDuration || 0))),
          textAuditStatus: textCheck.status,
          auditStatus: (textCheck.status === 'pending' || mediaState === 'pending') ? 'pending' : 'pass',
          viewCount: 0,
          createdAt: new Date().toISOString()
        };
        await storage.put('creations', shortId, record);
        return sendJson(res, 201, { ...record, isOwner: true });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    // GET /api/creations (STRICTLY scoped to authenticated user's own creations)
    if (req.method === 'GET' && pathname === '/api/creations') {
      if (!auth) return sendJson(res, 401, { error: 'Unauthorized' });
      const list = (await storage.list('creations'))
        .filter((item) => item.userId && item.userId === auth.userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 30);
      return sendJson(res, 200, { creations: list });
    }

    // GET /api/creations/:shortId
    const cardMatch = pathname.match(/^\/api\/creations\/([a-zA-Z0-9_-]+)$/);
    if (req.method === 'GET' && cardMatch) {
      const item = await storage.get('creations', cardMatch[1]);
      if (!item) return sendJson(res, 404, { error: 'Card not found' });
      const isOwner = Boolean(auth && item.userId && auth.userId === item.userId);
      if (item.auditStatus === 'reject') {
        return sendJson(res, 403, { error: '该贺卡内容未通过安全审核', auditStatus: 'reject' });
      }
      if (item.auditStatus === 'pending' && !isOwner) {
        return sendJson(res, 200, { shortId: item.shortId, auditStatus: 'pending', isOwner: false });
      }
      item.viewCount = (item.viewCount || 0) + 1;
      await storage.put('creations', item.shortId, item);
      return sendJson(res, 200, { ...item, isOwner });
    }

    // POST /api/relays
    if (req.method === 'POST' && pathname === '/api/relays') {
      if (!auth) return sendJson(res, 401, { error: '请先登录后再发起合拍' });
      try {
        const body = await readBody(req, 64 * 1024);
        const leftAuthor = String(body.leftAuthor || '发起人').trim().slice(0, 24);
        const leftMessage = String(body.leftMessage || '我画好了左半边，等你来补全').trim().slice(0, 140);
        const leftImg = String(body.leftImageUrl ?? body.leftImageData ?? '').trim().slice(0, 600);
        if (!isSafeMediaUrl(leftImg, isProd)) {
          return sendJson(res, 400, { error: '画面尚未上传成功，请重试' });
        }

        const textCheck = await wxSec.checkTextSecurity({
          content: `${leftAuthor} ${leftMessage}`,
          openid: auth.openid,
          scene: 2
        });
        if (!textCheck.ok) {
          return sendJson(res, 400, { error: textCheck.reason || '内容未通过安全审核' });
        }
        const mediaState = await mediaStatusForUrls([leftImg]);
        if (mediaState === 'reject') {
          return sendJson(res, 400, { error: '图片未通过安全审核，请更换后重试' });
        }

        const id = crypto.randomBytes(4).toString('hex').slice(0, 7);
        const year = new Date().getFullYear();
        const serialNo = `NO. ${year}-${id.slice(0, 4).toUpperCase()}`;
        const relay = {
          id,
          creatorUserId: auth.userId,
          serialNo,
          cardStyle: ['polaroid', 'boarding', 'ticket', 'lacquer', 'film', 'letter'].includes(body.cardStyle) ? body.cardStyle : 'polaroid',
          status: 'waiting',
          leftAuthor,
          leftMessage,
          leftImageData: leftImg,
          rightAuthor: '',
          rightMessage: '',
          rightImageData: '',
          textAuditStatus: textCheck.status,
          auditStatus: (textCheck.status === 'pending' || mediaState === 'pending') ? 'pending' : 'pass',
          completedAt: '',
          createdAt: new Date().toISOString()
        };
        await storage.put('relays', id, relay);
        return sendJson(res, 201, relay);
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    // GET /api/relays/:id
    const relayGetMatch = pathname.match(/^\/api\/relays\/([a-zA-Z0-9_-]+)$/);
    if (req.method === 'GET' && relayGetMatch) {
      const relay = await storage.get('relays', relayGetMatch[1]);
      if (!relay) return sendJson(res, 404, { error: 'Relay card not found' });
      const isCreator = Boolean(auth && relay.creatorUserId && auth.userId === relay.creatorUserId);
      if (relay.auditStatus === 'reject') {
        return sendJson(res, 403, { error: '该合拍卡未通过安全审核', auditStatus: 'reject' });
      }
      if (relay.auditStatus === 'pending' && !isCreator) {
        return sendJson(res, 200, { id: relay.id, status: relay.status, auditStatus: 'pending' });
      }
      return sendJson(res, 200, relay);
    }

    // POST /api/relays/:id/complete
    const relayCompleteMatch = pathname.match(/^\/api\/relays\/([a-zA-Z0-9_-]+)\/complete$/);
    if (req.method === 'POST' && relayCompleteMatch) {
      if (!auth) return sendJson(res, 401, { error: '请先登录后再合体封存' });
      const relay = await storage.get('relays', relayCompleteMatch[1]);
      if (!relay) return sendJson(res, 404, { error: 'Relay card not found' });
      if (relay.readOnly || relay.id === 'demo2026') {
        return sendJson(res, 403, { error: '示例合拍卡仅支持浏览，请发起新的合拍' });
      }
      if (relay.status === 'completed') {
        return sendJson(res, 409, { error: '该合拍卡已完成封存' });
      }
      try {
        const body = await readBody(req, 64 * 1024);
        const rightAuthor = String(body.rightAuthor || '合拍好友').trim().slice(0, 24);
        const rightMessage = String(body.rightMessage || '收到你的祝福，另一半由我补全！').trim().slice(0, 140);
        const rightImg = String(body.rightImageUrl ?? body.rightImageData ?? '').trim().slice(0, 600);
        if (!isSafeMediaUrl(rightImg, isProd)) {
          return sendJson(res, 400, { error: '画面尚未上传成功，请重试' });
        }

        const textCheck = await wxSec.checkTextSecurity({
          content: `${rightAuthor} ${rightMessage}`,
          openid: auth.openid,
          scene: 2
        });
        if (!textCheck.ok) {
          return sendJson(res, 400, { error: textCheck.reason || '内容未通过安全审核' });
        }
        const mediaState = await mediaStatusForUrls([relay.leftImageData, rightImg]);
        if (mediaState === 'reject') {
          return sendJson(res, 400, { error: '图片未通过安全审核，请更换后重试' });
        }

        relay.rightAuthor = rightAuthor;
        relay.rightMessage = rightMessage;
        relay.rightImageData = rightImg;
        relay.partnerUserId = auth.userId;
        relay.status = 'completed';
        relay.completedAt = new Date().toISOString();
        if (textCheck.status === 'pending') relay.textAuditStatus = 'pending';
        await recomputeAuditStatus(relay, [relay.leftImageData, relay.rightImageData]);
        await storage.put('relays', relay.id, relay);
        return sendJson(res, 200, relay);
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    // POST /api/walls
    if (req.method === 'POST' && pathname === '/api/walls') {
      if (!auth) return sendJson(res, 401, { error: '请先登录后再发起祝福墙' });
      try {
        const body = await readBody(req, 32 * 1024);
        const honoree = String(body.honoree || '寿星好友').trim().slice(0, 32);
        const occasion = String(body.occasion || '生日快乐').trim().slice(0, 60);
        const textCheck = await wxSec.checkTextSecurity({
          content: `${honoree} ${occasion}`,
          openid: auth.openid,
          scene: 2
        });
        if (!textCheck.ok) {
          return sendJson(res, 400, { error: textCheck.reason || '祝福墙主题未通过安全审核' });
        }
        const id = crypto.randomBytes(4).toString('hex').slice(0, 7);
        const wall = {
          id,
          creatorUserId: auth.userId,
          readOnly: false,
          honoree,
          occasion,
          theme: VALID_THEMES.includes(body.theme) ? body.theme : 'gold',
          createdAt: new Date().toISOString(),
          notes: []
        };
        await storage.put('walls', id, wall);
        return sendJson(res, 201, wall);
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    // GET /api/walls/:id (附带群烟花接力序列 relaySeq)
    const wallGetMatch = pathname.match(/^\/api\/walls\/([a-zA-Z0-9_-]+)$/);
    if (req.method === 'GET' && wallGetMatch) {
      const wall = await storage.get('walls', wallGetMatch[1]);
      if (!wall) return sendJson(res, 404, { error: 'Wall not found' });
      const fireworkSegs = (wall.notes || [])
        .filter((n) => n.hanabiItem && n.hanabiItem.key)
        .slice(0, 8)
        .reverse()
        .map((n) => `${n.hanabiItem.mode === 'template' ? 't' : 's'}:${n.hanabiItem.key}:${n.hanabiItem.palette || 'gold'}`);
      return sendJson(res, 200, {
        ...wall,
        readOnly: wall.id === 'demo2026' || Boolean(wall.readOnly),
        relaySeq: fireworkSegs.join('|'),
        fireworkCount: fireworkSegs.length
      });
    }

    // POST /api/walls/:id/notes (支持固定模板群烟花接力，无需自由输入也可加一发)
    const wallNoteMatch = pathname.match(/^\/api\/walls\/([a-zA-Z0-9_-]+)\/notes$/);
    if (req.method === 'POST' && wallNoteMatch) {
      if (!auth) return sendJson(res, 401, { error: '请先登录后再留言' });
      const wall = await storage.get('walls', wallNoteMatch[1]);
      if (!wall) return sendJson(res, 404, { error: 'Wall not found' });
      if (wall.id === 'demo2026' || wall.readOnly) {
        return sendJson(res, 403, { error: '示例墙仅支持浏览，请发起你自己的祝福墙' });
      }
      try {
        const body = await readBody(req, 32 * 1024);
        const authorName = String(body.authorName || '好友').trim().slice(0, 24);
        const rawHi = body.hanabiItem;
        let hanabiItem = null;
        if (rawHi && typeof rawHi === 'object' && /^[a-z0-9_]{1,24}$/.test(String(rawHi.key || ''))) {
          hanabiItem = {
            mode: rawHi.mode === 'template' ? 'template' : 'shell',
            key: String(rawHi.key),
            palette: /^[a-z0-9_]{1,16}$/.test(String(rawHi.palette || '')) ? String(rawHi.palette) : 'gold',
            label: String(rawHi.label || '礼花').trim().slice(0, 12)
          };
        }
        const content = String(body.content || (hanabiItem ? `添了一发「${hanabiItem.label}」烟花` : '')).trim().slice(0, 200);
        if (!content) return sendJson(res, 400, { error: '请填写祝福或选一发烟花' });

        const textCheck = await wxSec.checkTextSecurity({
          content: `${authorName} ${content}`,
          openid: auth.openid,
          scene: 2
        });
        if (!textCheck.ok) {
          return sendJson(res, 400, { error: textCheck.reason || '留言内容未通过安全审核' });
        }
        if (textCheck.status === 'pending') {
          return sendJson(res, 400, { error: '留言内容需人工复核，请调整措辞后重试' });
        }

        const note = {
          id: Date.now(),
          userId: auth.userId,
          authorName,
          content,
          sticker: String(body.sticker || '').slice(0, 4),
          hanabiItem,
          createdAt: new Date().toISOString()
        };
        wall.notes.unshift(note);
        await storage.put('walls', wall.id, wall);
        const fireworkSegs = wall.notes
          .filter((n) => n.hanabiItem && n.hanabiItem.key)
          .slice(0, 8)
          .reverse()
          .map((n) => `${n.hanabiItem.mode === 'template' ? 't' : 's'}:${n.hanabiItem.key}:${n.hanabiItem.palette || 'gold'}`);
        return sendJson(res, 201, {
          note,
          total: wall.notes.length,
          relaySeq: fireworkSegs.join('|'),
          fireworkCount: fireworkSegs.length
        });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    return sendJson(res, 404, { error: 'Route not found' });
  });

  server.headersTimeout = 15_000;
  server.requestTimeout = 30_000;
  server.flushStoreSync = flushStoreSync;
  server.storage = storage;
  server.store = store;
  server.on('close', () => { storage.close(); });
  return server;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  const PORT = Number(process.env.PORT || 3000);
  const server = createAppServer();
  const shutdown = async () => {
    await server.storage.close();
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
  server.listen(PORT, () => {
    const mode = process.env.NODE_ENV === 'production' ? 'production' : 'development';
    console.log(`SeasonCraft Backend (${mode}, storage=${server.storage.mode}) listening on port ${PORT}`);
  });
}
