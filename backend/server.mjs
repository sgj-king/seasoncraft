import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const WX_APPID = process.env.WX_APPID || '';
const WX_SECRET = process.env.WX_SECRET || '';
const JWT_SECRET = process.env.JWT_SECRET || 'seasoncraft-dev-jwt-secret-change-in-prod';

const DATA_DIR = path.join(__dirname, 'data');
const AUDIO_DIR = path.join(DATA_DIR, 'uploads', 'audio');
const IMAGE_DIR = path.join(DATA_DIR, 'uploads', 'images');
const DB_PATH = path.join(DATA_DIR, 'store.json');

fs.mkdirSync(AUDIO_DIR, { recursive: true });
fs.mkdirSync(IMAGE_DIR, { recursive: true });

function loadStore() {
  if (fs.existsSync(DB_PATH)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
      if (!parsed.relays) parsed.relays = {};
      return parsed;
    } catch {}
  }
  return {
    users: {},
    creations: {
      demo: {
        shortId: 'demo',
        userId: null,
        recipient: '亲爱的朋友',
        title: '岁岁安澜 · 星河常明',
        message: '愿这一岁的每一程都自带光芒，所有期待都如期而至。',
        effect: 'fireworks',
        theme: 'gold',
        sealStyle: 'crimson',
        sealChar: '启',
        unlockAt: '',
        voiceUrl: '',
        voiceDuration: 0,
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
        leftAuthor: '林溪',
        leftMessage: '先画半颗星星送给你，右半边留给你补全今年的心愿 ✨',
        leftImageData: '',
        rightAuthor: '',
        rightMessage: '',
        rightImageData: '',
        completedAt: '',
        createdAt: new Date().toISOString()
      }
    },
    walls: {
      demo2026: {
        id: 'demo2026',
        honoree: '林溪',
        occasion: '生日快乐 · 岁岁安澜',
        theme: 'gold',
        createdAt: new Date().toISOString(),
        notes: [
          { id: 1, authorName: '阿哲', content: '祝你这一岁自由热烈，所有愿望都落袋为安！', sticker: '🎂', createdAt: new Date().toISOString() },
          { id: 2, authorName: 'Mia', content: 'Happy Birthday! May your year shine like fireworks.', sticker: '✨', createdAt: new Date().toISOString() }
        ]
      }
    }
  };
}

function saveStore(store) {
  fs.writeFileSync(DB_PATH, JSON.stringify(store, null, 2), 'utf-8');
}

const store = loadStore();

function signToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({ ...payload, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

function verifyToken(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const parts = authHeader.slice(7).split('.');
  if (parts.length !== 3) return null;
  const expected = crypto.createHmac('sha256', JWT_SECRET).update(`${parts[0]}.${parts[1]}`).digest('base64url');
  if (parts[2] !== expected) return null;
  try {
    return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf-8'));
  } catch {
    return null;
  }
}

function basicContentAudit(text) {
  const blocked = ['赌博', '色情', '代孕', '办假证'];
  const s = String(text || '');
  return !blocked.some((w) => s.includes(w));
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*'
  });
  res.end(JSON.stringify(data));
}

function readBody(req, maxBytes = 6 * 1024 * 1024) {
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
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const VALID_EFFECTS = ['tree', 'cake', 'nianshou', 'moon', 'fireworks', 'snow', 'lantern', 'champagne'];
const VALID_THEMES = ['gold', 'vermilion', 'pine', 'aurora'];
const VALID_SEALS = ['crimson', 'gold', 'pine', 'star'];

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(urlObj.pathname);
  const auth = verifyToken(req.headers.authorization || '');

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization'
    });
    return res.end();
  }

  // Serve Three.js + MediaPipe Hands 3D Particle Theater for MiniProgram web-view
  if (req.method === 'GET' && (pathname === '/3d' || pathname === '/3d.html')) {
    const htmlPath = path.join(__dirname, 'public', '3d.html');
    if (fs.existsSync(htmlPath)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return fs.createReadStream(htmlPath).pipe(res);
    }
  }

  // Serve curated AI full-bleed Red Packet & Pet Portrait cover artworks
  if (req.method === 'GET' && pathname.startsWith('/covers/')) {
    const filename = path.basename(pathname);
    const full = path.join(__dirname, 'public', 'covers', filename);
    if (!fs.existsSync(full)) return sendJson(res, 404, { error: 'Cover image not found' });
    const ext = path.extname(filename).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
    res.writeHead(200, {
      'Content-Type': mime,
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=604800'
    });
    return fs.createReadStream(full).pipe(res);
  }

  // Static uploaded audio & image files
  if (req.method === 'GET' && pathname.startsWith('/uploads/audio/')) {
    const filename = path.basename(pathname);
    const full = path.join(AUDIO_DIR, filename);
    if (!fs.existsSync(full)) return sendJson(res, 404, { error: 'Audio not found' });
    res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=86400' });
    return fs.createReadStream(full).pipe(res);
  }

  if (req.method === 'GET' && pathname.startsWith('/uploads/images/')) {
    const filename = path.basename(pathname);
    const full = path.join(IMAGE_DIR, filename);
    if (!fs.existsSync(full)) return sendJson(res, 404, { error: 'Image not found' });
    const ext = path.extname(filename).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
    res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'public, max-age=86400' });
    return fs.createReadStream(full).pipe(res);
  }

  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, {
      status: 'ok',
      version: '2.0.0',
      users: Object.keys(store.users).length,
      creations: Object.keys(store.creations).length,
      relays: Object.keys(store.relays).length,
      walls: Object.keys(store.walls).length
    });
  }

  // POST /api/uploads/image (Base64 image upload for 用户自定义图片/海报素材)
  if (req.method === 'POST' && pathname === '/api/uploads/image') {
    try {
      const body = await readBody(req, 6 * 1024 * 1024);
      if (!body.base64) return sendJson(res, 400, { error: 'Missing base64 image payload' });
      const clean = String(body.base64).replace(/^data:image\/[a-z0-9.+-]+;base64,/i, '');
      const buf = Buffer.from(clean, 'base64');
      if (buf.length < 16) return sendJson(res, 400, { error: 'Image file is empty' });
      const ext = body.ext === 'png' ? 'png' : 'jpg';
      const filename = `img_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}.${ext}`;
      fs.writeFileSync(path.join(IMAGE_DIR, filename), buf);
      return sendJson(res, 201, {
        imageUrl: `/uploads/images/${filename}`,
        size: buf.length
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // POST /api/uploads/audio (Base64 audio upload for 声纹留声明信片)
  if (req.method === 'POST' && pathname === '/api/uploads/audio') {
    try {
      const body = await readBody(req, 5 * 1024 * 1024);
      if (!body.base64) return sendJson(res, 400, { error: 'Missing base64 audio payload' });
      const clean = String(body.base64).replace(/^data:audio\/[a-z0-9.+-]+;base64,/i, '');
      const buf = Buffer.from(clean, 'base64');
      if (buf.length < 16) return sendJson(res, 400, { error: 'Audio file is empty' });
      const ext = body.ext === 'aac' ? 'aac' : 'mp3';
      const filename = `voice_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}.${ext}`;
      fs.writeFileSync(path.join(AUDIO_DIR, filename), buf);
      return sendJson(res, 201, {
        voiceUrl: `/uploads/audio/${filename}`,
        size: buf.length
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // POST /api/auth/wx-login
  if (req.method === 'POST' && pathname === '/api/auth/wx-login') {
    try {
      const { code } = await readBody(req);
      if (!code) return sendJson(res, 400, { error: 'Missing wx.login code' });

      let openid = `dev_openid_${crypto.createHash('sha1').update(String(code)).digest('hex').slice(0, 12)}`;
      if (WX_APPID && WX_SECRET) {
        const wxRes = await fetch(
          `https://api.weixin.qq.com/sns/jscode2session?appid=${encodeURIComponent(WX_APPID)}&secret=${encodeURIComponent(WX_SECRET)}&js_code=${encodeURIComponent(code)}&grant_type=authorization_code`
        );
        const wxJson = await wxRes.json();
        if (wxJson.openid) openid = wxJson.openid;
      }

      if (!store.users[openid]) {
        store.users[openid] = {
          id: crypto.randomUUID(),
          openid,
          nickname: '岁时旅人',
          avatarUrl: '',
          createdAt: new Date().toISOString()
        };
      }
      store.users[openid].lastLoginAt = new Date().toISOString();
      saveStore(store);

      const user = store.users[openid];
      const token = signToken({ userId: user.id, openid: user.openid });
      return sendJson(res, 200, { token, user });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // PATCH /api/users/me
  if (req.method === 'PATCH' && pathname === '/api/users/me') {
    if (!auth || !store.users[auth.openid]) return sendJson(res, 401, { error: 'Unauthorized' });
    try {
      const body = await readBody(req);
      const user = store.users[auth.openid];
      if (typeof body.nickname === 'string' && body.nickname.trim()) {
        user.nickname = body.nickname.trim().slice(0, 32);
      }
      if (typeof body.avatarUrl === 'string') {
        user.avatarUrl = body.avatarUrl.slice(0, 500);
      }
      saveStore(store);
      return sendJson(res, 200, { user });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // POST /api/creations (支持火漆印章、定时拆封、声纹留声)
  if (req.method === 'POST' && pathname === '/api/creations') {
    try {
      const body = await readBody(req);
      const joinedText = `${body.recipient || ''} ${body.title || ''} ${body.message || ''}`;
      if (!basicContentAudit(joinedText)) {
        return sendJson(res, 400, { error: '祝福内容未通过安全审核，请修改后重试' });
      }
      const shortId = crypto.randomBytes(4).toString('hex').slice(0, 7);
      const record = {
        shortId,
        userId: auth ? auth.userId : null,
        recipient: String(body.recipient || '亲爱的朋友').slice(0, 40),
        title: String(body.title || '岁岁安澜 · 星河常明').slice(0, 80),
        message: String(body.message || '').slice(0, 300),
        effect: VALID_EFFECTS.includes(body.effect) ? body.effect : 'fireworks',
        theme: VALID_THEMES.includes(body.theme) ? body.theme : 'gold',
        photoUrl: typeof body.photoUrl === 'string' ? body.photoUrl.slice(0, 600) : '',
        sourceFormat: typeof body.sourceFormat === 'string' ? body.sourceFormat.slice(0, 20) : 'html',
        sealStyle: VALID_SEALS.includes(body.sealStyle) ? body.sealStyle : 'crimson',
        sealChar: String(body.sealChar || '启').slice(0, 2),
        unlockAt: typeof body.unlockAt === 'string' ? body.unlockAt.slice(0, 40) : '',
        voiceUrl: typeof body.voiceUrl === 'string' ? body.voiceUrl.slice(0, 400) : '',
        voiceDuration: Math.max(0, Math.min(60, Number(body.voiceDuration || 0))),
        auditStatus: 'pass',
        viewCount: 0,
        createdAt: new Date().toISOString()
      };
      store.creations[shortId] = record;
      saveStore(store);
      return sendJson(res, 201, record);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // GET /api/creations
  if (req.method === 'GET' && pathname === '/api/creations') {
    const list = Object.values(store.creations)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 30);
    return sendJson(res, 200, { creations: list });
  }

  // GET /api/creations/:shortId
  const cardMatch = pathname.match(/^\/api\/creations\/([a-zA-Z0-9_-]+)$/);
  if (req.method === 'GET' && cardMatch) {
    const item = store.creations[cardMatch[1]];
    if (!item) return sendJson(res, 404, { error: 'Card not found' });
    item.viewCount += 1;
    saveStore(store);
    return sendJson(res, 200, item);
  }

  // POST /api/relays (发起双人接力合拍：封存左半边)
  if (req.method === 'POST' && pathname === '/api/relays') {
    try {
      const body = await readBody(req, 5 * 1024 * 1024);
      if (!basicContentAudit(`${body.leftAuthor || ''} ${body.leftMessage || ''}`)) {
        return sendJson(res, 400, { error: '内容未通过安全审核' });
      }
      const id = crypto.randomBytes(4).toString('hex').slice(0, 7);
      const year = new Date().getFullYear();
      const serialNo = `NO. ${year}-${id.slice(0, 4).toUpperCase()}`;
      const relay = {
        id,
        serialNo,
        cardStyle: ['polaroid', 'boarding', 'ticket'].includes(body.cardStyle) ? body.cardStyle : 'polaroid',
        status: 'waiting',
        leftAuthor: String(body.leftAuthor || '发起人').slice(0, 24),
        leftMessage: String(body.leftMessage || '我画好了左半边，等你来补全 ✨').slice(0, 140),
        leftImageData: typeof body.leftImageData === 'string' ? body.leftImageData.slice(0, 1500000) : '',
        rightAuthor: '',
        rightMessage: '',
        rightImageData: '',
        completedAt: '',
        createdAt: new Date().toISOString()
      };
      store.relays[id] = relay;
      saveStore(store);
      return sendJson(res, 201, relay);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // GET /api/relays/:id
  const relayGetMatch = pathname.match(/^\/api\/relays\/([a-zA-Z0-9_-]+)$/);
  if (req.method === 'GET' && relayGetMatch) {
    const relay = store.relays[relayGetMatch[1]];
    if (!relay) return sendJson(res, 404, { error: 'Relay card not found' });
    return sendJson(res, 200, relay);
  }

  // POST /api/relays/:id/complete (好友补全右半边 -> 合体封存)
  const relayCompleteMatch = pathname.match(/^\/api\/relays\/([a-zA-Z0-9_-]+)\/complete$/);
  if (req.method === 'POST' && relayCompleteMatch) {
    const relay = store.relays[relayCompleteMatch[1]];
    if (!relay) return sendJson(res, 404, { error: 'Relay card not found' });
    try {
      const body = await readBody(req, 5 * 1024 * 1024);
      if (!basicContentAudit(`${body.rightAuthor || ''} ${body.rightMessage || ''}`)) {
        return sendJson(res, 400, { error: '内容未通过安全审核' });
      }
      relay.rightAuthor = String(body.rightAuthor || '合拍好友').slice(0, 24);
      relay.rightMessage = String(body.rightMessage || '收到你的星光，另一半由我点亮！').slice(0, 140);
      relay.rightImageData = typeof body.rightImageData === 'string' ? body.rightImageData.slice(0, 1500000) : '';
      relay.status = 'completed';
      relay.completedAt = new Date().toISOString();
      saveStore(store);
      return sendJson(res, 200, relay);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // POST /api/walls
  if (req.method === 'POST' && pathname === '/api/walls') {
    try {
      const body = await readBody(req);
      const id = crypto.randomBytes(4).toString('hex').slice(0, 7);
      const wall = {
        id,
        honoree: String(body.honoree || '寿星好友').slice(0, 32),
        occasion: String(body.occasion || '生日快乐').slice(0, 60),
        theme: String(body.theme || 'gold'),
        createdAt: new Date().toISOString(),
        notes: []
      };
      store.walls[id] = wall;
      saveStore(store);
      return sendJson(res, 201, wall);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // GET /api/walls/:id
  const wallGetMatch = pathname.match(/^\/api\/walls\/([a-zA-Z0-9_-]+)$/);
  if (req.method === 'GET' && wallGetMatch) {
    const wall = store.walls[wallGetMatch[1]];
    if (!wall) return sendJson(res, 404, { error: 'Wall not found' });
    return sendJson(res, 200, wall);
  }

  // POST /api/walls/:id/notes
  const wallNoteMatch = pathname.match(/^\/api\/walls\/([a-zA-Z0-9_-]+)\/notes$/);
  if (req.method === 'POST' && wallNoteMatch) {
    const wall = store.walls[wallNoteMatch[1]];
    if (!wall) return sendJson(res, 404, { error: 'Wall not found' });
    try {
      const body = await readBody(req);
      if (!basicContentAudit(`${body.authorName || ''} ${body.content || ''}`)) {
        return sendJson(res, 400, { error: '留言内容未通过安全审核' });
      }
      const note = {
        id: Date.now(),
        authorName: String(body.authorName || '匿名好友').slice(0, 24),
        content: String(body.content || '').slice(0, 200),
        sticker: String(body.sticker || '✨').slice(0, 4),
        createdAt: new Date().toISOString()
      };
      wall.notes.unshift(note);
      saveStore(store);
      return sendJson(res, 201, { note, total: wall.notes.length });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  return sendJson(res, 404, { error: 'Route not found' });
});

server.listen(PORT, () => {
  console.log(`SeasonCraft MiniProgram v2.0 Backend running on http://127.0.0.1:${PORT}`);
});
