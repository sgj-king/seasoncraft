import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { createAppServer } from '../server.mjs';
import { createWxSecurity, verifyWxSignature } from '../lib/wxsec.mjs';
import { runReminderJob } from '../jobs/remind.mjs';
import { generateBrandedGifts } from '../scripts/batch-gifts.mjs';

const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

function startTestServer(opts = {}) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sc-p0-'));
  const server = createAppServer({
    isProd: false,
    jwtSecret: 'test-secret-key-2026',
    wxCallbackToken: 'cb-token-123',
    dataDir: tmpDir,
    ...opts
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${port}`,
        server,
        tmpDir,
        close: () =>
          new Promise((done) => {
            server.close(() => {
              fs.rmSync(tmpDir, { recursive: true, force: true });
              done();
            });
          })
      });
    });
  });
}

async function api(baseUrl, pathname, { method = 'GET', token = '', body, headers = {} } = {}) {
  const res = await fetch(`${baseUrl}${pathname}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers
    },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, json, text };
}

test('production refuses startup without custom JWT_SECRET', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sc-p0-prod-'));
  try {
    assert.throws(
      () => createAppServer({ isProd: true, jwtSecret: '', dataDir: tmpDir }),
      /JWT_SECRET/
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('auth isolation, owner check, local path rejection, demo wall lock and /3d removal', async () => {
  const ctx = await startTestServer();
  try {
    // Removed /3d route
    const r3d = await api(ctx.baseUrl, '/3d');
    assert.equal(r3d.status, 404);

    // Unauthenticated list & uploads blocked
    assert.equal((await api(ctx.baseUrl, '/api/creations')).status, 401);
    assert.equal(
      (await api(ctx.baseUrl, '/api/uploads/image', { method: 'POST', body: { base64: TINY_PNG_BASE64, ext: 'png' } })).status,
      401
    );

    // Login User A & User B
    const loginA = await api(ctx.baseUrl, '/api/auth/wx-login', { method: 'POST', body: { code: 'code-user-a' } });
    const loginB = await api(ctx.baseUrl, '/api/auth/wx-login', { method: 'POST', body: { code: 'code-user-b' } });
    assert.equal(loginA.status, 200);
    assert.equal(loginB.status, 200);
    const tokenA = loginA.json.token;
    const tokenB = loginB.json.token;

    // Reject local wxfile:// URL on creation (single & multi photoUrls)
    const badPath = await api(ctx.baseUrl, '/api/creations', {
      method: 'POST',
      token: tokenA,
      body: { recipient: '妈', title: '新年好', message: '平安', photoUrl: 'wxfile://tmp_123.jpg' }
    });
    assert.equal(badPath.status, 400);
    const badMultiPath = await api(ctx.baseUrl, '/api/creations', {
      method: 'POST',
      token: tokenA,
      body: { recipient: '妈', title: '新年好', message: '平安', photoUrls: ['http://127.0.0.1:3000/uploads/ok.jpg', 'wxfile://bad.jpg'] }
    });
    assert.equal(badMultiPath.status, 400);

    // Reject raw data: URL on relay
    const badRelay = await api(ctx.baseUrl, '/api/relays', {
      method: 'POST',
      token: tokenA,
      body: { leftAuthor: 'A', leftMessage: 'hi', leftImageData: `data:image/png;base64,${TINY_PNG_BASE64}` }
    });
    assert.equal(badRelay.status, 400);

    // Reject sensitive text
    const badText = await api(ctx.baseUrl, '/api/creations', {
      method: 'POST',
      token: tokenA,
      body: { recipient: '朋友', title: '办假证广告', message: 'hello' }
    });
    assert.equal(badText.status, 400);

    // User A and User B each create one card -> strict isolation in GET /api/creations
    const cardA = await api(ctx.baseUrl, '/api/creations', {
      method: 'POST',
      token: tokenA,
      body: { recipient: '妈妈', title: 'A的私密贺卡', message: '妈新年好' }
    });
    const cardB = await api(ctx.baseUrl, '/api/creations', {
      method: 'POST',
      token: tokenB,
      body: { recipient: '对象', title: 'B的私密贺卡', message: '爱你' }
    });
    assert.equal(cardA.status, 201);
    assert.equal(cardB.status, 201);

    const listA = await api(ctx.baseUrl, '/api/creations', { token: tokenA });
    const listB = await api(ctx.baseUrl, '/api/creations', { token: tokenB });
    assert.equal(listA.json.creations.length, 1);
    assert.equal(listA.json.creations[0].shortId, cardA.json.shortId);
    assert.equal(listB.json.creations.length, 1);
    assert.equal(listB.json.creations[0].shortId, cardB.json.shortId);

    // Owner flag check for time-capsule preview gate
    const getAsOwner = await api(ctx.baseUrl, `/api/creations/${cardA.json.shortId}`, { token: tokenA });
    const getAsOther = await api(ctx.baseUrl, `/api/creations/${cardA.json.shortId}`, { token: tokenB });
    assert.equal(getAsOwner.json.isOwner, true);
    assert.equal(getAsOther.json.isOwner, false);

    // Demo wall & demo relay are strictly read-only
    const demoWallGet = await api(ctx.baseUrl, '/api/walls/demo2026');
    assert.equal(demoWallGet.json.readOnly, true);
    const demoWallPost = await api(ctx.baseUrl, '/api/walls/demo2026/notes', {
      method: 'POST',
      token: tokenA,
      body: { authorName: '路人', content: '测试写入' }
    });
    assert.equal(demoWallPost.status, 403);

    const demoRelayComplete = await api(ctx.baseUrl, '/api/relays/demo2026/complete', {
      method: 'POST',
      token: tokenA,
      body: { rightAuthor: '路人', rightMessage: '测试' }
    });
    assert.equal(demoRelayComplete.status, 403);

    // Creating a user wall and posting works
    const newWall = await api(ctx.baseUrl, '/api/walls', {
      method: 'POST',
      token: tokenA,
      body: { honoree: '小周', occasion: '生日快乐' }
    });
    assert.equal(newWall.status, 201);
    const noteRes = await api(ctx.baseUrl, `/api/walls/${newWall.json.id}/notes`, {
      method: 'POST',
      token: tokenB,
      body: { authorName: '阿哲', content: '生日快乐，天天开心！' }
    });
    assert.equal(noteRes.status, 201);
  } finally {
    await ctx.close();
  }
});

test('async WeChat media audit lifecycle and signature verification', async () => {
  const mockWxSec = createWxSecurity({
    appId: 'wx_test_app',
    appSecret: 'wx_test_secret',
    publicBaseUrl: 'https://api.example.com',
    isProd: true,
    fetchImpl: async (url) => {
      if (url.includes('cgi-bin/token')) {
        return { json: async () => ({ access_token: 'mock_token', expires_in: 7200 }) };
      }
      if (url.includes('msg_sec_check')) {
        return { json: async () => ({ errcode: 0, result: { suggest: 'pass' } }) };
      }
      if (url.includes('media_check_async')) {
        return { json: async () => ({ errcode: 0, trace_id: 'trace_img_001' }) };
      }
      if (url.includes('jscode2session')) {
        return { json: async () => ({ openid: 'real_openid_123' }) };
      }
      throw new Error(`Unexpected fetch: ${url}`);
    }
  });

  const ctx = await startTestServer({
    isProd: true,
    wxAppId: 'wx_test_app',
    wxSecret: 'wx_test_secret',
    wxSec: mockWxSec,
    fetchImpl: async () => ({ json: async () => ({ openid: 'real_openid_123' }) })
  });

  try {
    const login = await api(ctx.baseUrl, '/api/auth/wx-login', { method: 'POST', body: { code: 'real-wx-code' } });
    const token = login.json.token;

    // Upload valid PNG -> pending
    const up = await api(ctx.baseUrl, '/api/uploads/image', {
      method: 'POST',
      token,
      body: { base64: TINY_PNG_BASE64, ext: 'png' }
    });
    assert.equal(up.status, 201);
    assert.equal(up.json.auditStatus, 'pending');

    // Create card with pending image -> card is pending; anonymous viewer cannot read message
    const card = await api(ctx.baseUrl, '/api/creations', {
      method: 'POST',
      token,
      body: { recipient: '朋友', title: '带图贺卡', message: '秘密祝福', photoUrl: up.json.imageUrl }
    });
    assert.equal(card.status, 201);
    assert.equal(card.json.auditStatus, 'pending');

    const anonPending = await api(ctx.baseUrl, `/api/creations/${card.json.shortId}`);
    assert.equal(anonPending.json.auditStatus, 'pending');
    assert.equal(anonPending.json.message, undefined);

    // Invalid callback signature rejected
    const badCb = await api(ctx.baseUrl, '/api/wx/msg-callback?signature=bad&timestamp=1&nonce=2&echostr=hi');
    assert.equal(badCb.status, 403);

    // Valid callback signature promotes media + card to pass
    const ts = '1700000000';
    const nonce = 'abc123';
    const sig = crypto.createHash('sha1').update(['cb-token-123', ts, nonce].sort().join('')).digest('hex');
    assert.equal(verifyWxSignature({ signature: sig, timestamp: ts, nonce, token: 'cb-token-123' }), true);

    const echo = await api(ctx.baseUrl, `/api/wx/msg-callback?signature=${sig}&timestamp=${ts}&nonce=${nonce}&echostr=ok123`);
    assert.equal(echo.status, 200);
    assert.equal(echo.text, 'ok123');

    const passCb = await api(ctx.baseUrl, `/api/wx/msg-callback?signature=${sig}&timestamp=${ts}&nonce=${nonce}`, {
      method: 'POST',
      body: { Event: 'wxa_media_check', trace_id: 'trace_img_001', result: { suggest: 'pass' } }
    });
    assert.equal(passCb.status, 200);

    const anonPassed = await api(ctx.baseUrl, `/api/creations/${card.json.shortId}`);
    assert.equal(anonPassed.json.auditStatus, 'pass');
    assert.equal(anonPassed.json.message, '秘密祝福');

    // Risky callback blocks card and deletes image
    await api(ctx.baseUrl, `/api/wx/msg-callback?signature=${sig}&timestamp=${ts}&nonce=${nonce}`, {
      method: 'POST',
      body: { Event: 'wxa_media_check', trace_id: 'trace_img_001', result: { suggest: 'risky' } }
    });
    const blocked = await api(ctx.baseUrl, `/api/creations/${card.json.shortId}`);
    assert.equal(blocked.status, 403);
    const blockedImg = await api(ctx.baseUrl, up.json.imageUrl);
    assert.equal(blockedImg.status, 403);
  } finally {
    await ctx.close();
  }
});

test('rate limiter returns 429 when write limit exceeded', async () => {
  const ctx = await startTestServer({ writeRateLimit: 3 });
  try {
    const login = await api(ctx.baseUrl, '/api/auth/wx-login', { method: 'POST', body: { code: 'rate-user' } });
    const token = login.json.token;
    const statuses = [];
    for (let i = 0; i < 4; i++) {
      const r = await api(ctx.baseUrl, '/api/creations', {
        method: 'POST',
        token,
        body: { recipient: 'A', title: `T${i}`, message: 'ok' }
      });
      statuses.push(r.status);
    }
    assert.equal(statuses.includes(429), true);
  } finally {
    await ctx.close();
  }
});

test('P1 gift box API: create, finaleText validation, sent/received isolation and replyOf chain', async () => {
  const ctx = await startTestServer();
  try {
    const loginA = await api(ctx.baseUrl, '/api/auth/wx-login', { method: 'POST', body: { code: 'gift-user-a' } });
    const loginB = await api(ctx.baseUrl, '/api/auth/wx-login', { method: 'POST', body: { code: 'gift-user-b' } });
    const tokenA = loginA.json.token;
    const tokenB = loginB.json.token;

    // Non-Chinese or >4 chars finaleText rejected
    const badFinale = await api(ctx.baseUrl, '/api/gifts', {
      method: 'POST',
      token: tokenA,
      body: {
        from: { name: '小林' },
        to: { name: '妈', relation: 'parent' },
        note: { text: '新年好' },
        hanabi: { enabled: true, backdrop: 'city_river', finaleText: 'ABC123' }
      }
    });
    assert.equal(badFinale.status, 400);

    // Local wxfile:// photoUrl in gift rejected; uploaded image URL accepted
    const badGiftPhoto = await api(ctx.baseUrl, '/api/gifts', {
      method: 'POST',
      token: tokenA,
      body: {
        from: { name: '小林' },
        to: { name: '妈', relation: 'parent' },
        note: { text: '新年好', photoUrl: 'wxfile://local_tmp.jpg' }
      }
    });
    assert.equal(badGiftPhoto.status, 400);

    const upImg = await api(ctx.baseUrl, '/api/uploads/image', {
      method: 'POST',
      token: tokenA,
      body: { base64: TINY_PNG_BASE64, ext: 'png' }
    });
    assert.equal(upImg.status, 201);

    // Valid gift creation (with photo attachment)
    const giftRes = await api(ctx.baseUrl, '/api/gifts', {
      method: 'POST',
      token: tokenA,
      body: {
        scene: 'cny',
        from: { name: '小林' },
        to: { name: '妈', relation: 'parent' },
        note: { text: '今年我少让你们操点心。', photoUrl: upImg.json.imageUrl },
        hanabi: { enabled: true, backdrop: 'city_river', presetKey: 'cny_zero', finaleText: '妈妈平安' },
        sign: { enabled: true, id: 'wish_1', title: '万事胜意', text: '今年想要的都会慢慢来' }
      }
    });
    assert.equal(giftRes.status, 201);
    assert.equal(giftRes.json.isOwner, true);
    assert.equal(giftRes.json.note.photoUrl, upImg.json.imageUrl);
    assert.equal(giftRes.json.hanabi.finaleText, '妈妈平安');

    // User B opens gift -> recorded in User B's received list, isOwner = false
    const openB = await api(ctx.baseUrl, `/api/gifts/${giftRes.json.id}`, { token: tokenB });
    assert.equal(openB.status, 200);
    assert.equal(openB.json.isOwner, false);

    const sentA = await api(ctx.baseUrl, '/api/gifts/mine?type=sent', { token: tokenA });
    const recvB = await api(ctx.baseUrl, '/api/gifts/mine?type=received', { token: tokenB });
    const sentB = await api(ctx.baseUrl, '/api/gifts/mine?type=sent', { token: tokenB });
    assert.equal(sentA.json.gifts.length, 1);
    assert.equal(recvB.json.gifts.length, 1);
    assert.equal(recvB.json.gifts[0].id, giftRes.json.id);
    assert.equal(sentB.json.gifts.length, 0);

    // User B sends a reply linked via replyOf
    const replyRes = await api(ctx.baseUrl, '/api/gifts', {
      method: 'POST',
      token: tokenB,
      body: {
        from: { name: '妈妈' },
        to: { name: '小林', relation: 'child' },
        note: { text: '收到啦，在外面按时吃饭。' },
        replyOf: giftRes.json.id
      }
    });
    assert.equal(replyRes.status, 201);
    assert.equal(replyRes.json.replyOf, giftRes.json.id);
  } finally {
    await ctx.close();
  }
});

test('P2 backend: festivals feed, reminders + subscribe job, group wall firework relay and B2B batch gifts', async () => {
  const ctx = await startTestServer();
  try {
    // 1. Remote festivals JSON feed
    const festRes = await api(ctx.baseUrl, '/api/festivals');
    assert.equal(festRes.status, 200);
    assert.equal(Array.isArray(festRes.json.festivals), true);
    assert.ok(festRes.json.festivals.length >= 10);

    const loginA = await api(ctx.baseUrl, '/api/auth/wx-login', { method: 'POST', body: { code: 'p2-user-a' } });
    const loginB = await api(ctx.baseUrl, '/api/auth/wx-login', { method: 'POST', body: { code: 'p2-user-b' } });
    const tokenA = loginA.json.token;
    const tokenB = loginB.json.token;

    // 2. Reminders CRUD (user-isolated) + scheduled reminder job dispatch
    const dueTime = new Date(Date.now() - 60_000).toISOString();
    const remRes = await api(ctx.baseUrl, '/api/reminders', {
      method: 'POST',
      token: tokenA,
      body: { type: 'capsule', name: '给妈妈的定时礼盒', fireAt: dueTime, giftId: 'demo_cny', subscribed: true }
    });
    assert.equal(remRes.status, 201);
    const listA = await api(ctx.baseUrl, '/api/reminders', { token: tokenA });
    const listB = await api(ctx.baseUrl, '/api/reminders', { token: tokenB });
    assert.equal(listA.json.reminders.length, 1);
    assert.equal(listB.json.reminders.length, 0);

    const dispatched = [];
    const jobRes = await runReminderJob({
      store: ctx.server.store,
      wxSec: {
        sendSubscribeMessage: async (msg) => {
          dispatched.push(msg);
          return { ok: true };
        }
      },
      templateIds: { capsule: 'tmpl_cap_1', birthday: 'tmpl_bday_1' }
    });
    assert.equal(jobRes.sent, 1);
    assert.equal(dispatched.length, 1);
    assert.equal(dispatched[0].templateId, 'tmpl_cap_1');

    // Second run is idempotent (already marked sentAt)
    const jobRes2 = await runReminderJob({
      store: ctx.server.store,
      wxSec: { sendSubscribeMessage: async () => ({ ok: true }) },
      templateIds: { capsule: 'tmpl_cap_1', birthday: 'tmpl_bday_1' }
    });
    assert.equal(jobRes2.sent, 0);

    const delRes = await api(ctx.baseUrl, `/api/reminders/${remRes.json.reminder.id}`, { method: 'DELETE', token: tokenA });
    assert.equal(delRes.status, 200);

    // 3. Group wall firework relay
    const wall = await api(ctx.baseUrl, '/api/walls', {
      method: 'POST',
      token: tokenA,
      body: { honoree: '老周', occasion: '生日快乐' }
    });
    const note1 = await api(ctx.baseUrl, `/api/walls/${wall.json.id}/notes`, {
      method: 'POST',
      token: tokenA,
      body: { authorName: '小林', hanabiItem: { mode: 'template', key: 'txt_love_1', palette: 'rainbow', label: '生日快乐' } }
    });
    const note2 = await api(ctx.baseUrl, `/api/walls/${wall.json.id}/notes`, {
      method: 'POST',
      token: tokenB,
      body: { authorName: '阿哲', content: '天天开心', hanabiItem: { mode: 'shell', key: 'willow', palette: 'gold', label: '金柳瀑布' } }
    });
    assert.equal(note1.status, 201);
    assert.equal(note2.status, 201);
    assert.equal(note2.json.fireworkCount, 2);
    assert.equal(note2.json.relaySeq, 't:txt_love_1:rainbow|s:willow:gold');

    // 4. B2B batch gift generator + GET /api/gifts/:id brand payload
    const manifest = generateBrandedGifts({
      store: ctx.server.store,
      brandName: '山岚茶室',
      slogan: '岁末茶礼',
      finaleText: '岁岁平安',
      count: 3
    });
    assert.equal(manifest.length, 3);
    const brandGift = await api(ctx.baseUrl, `/api/gifts/${manifest[0].id}`);
    assert.equal(brandGift.status, 200);
    assert.equal(brandGift.json.brand.name, '山岚茶室');
    assert.equal(brandGift.json.brand.slogan, '岁末茶礼');
  } finally {
    await ctx.close();
  }
});

test('41 curated HD covers, thumbnails and 32 break-frame pendants serve cleanly with traversal protection', async () => {
  const ctx = await startTestServer();
  const keys = [
    'sc_21_rose_crystal_arch', 'sc_22_sakura_moon_pavilion', 'sc_23_starlight_swan', 'sc_24_violet_bride_garland',
    'sc_25_imperial_jade_dragon', 'sc_26_celadon_lotus_crane', 'sc_27_amber_persimmon', 'sc_28_peony_gold_silk',
    'sc_29_jade_mahjong_facai', 'sc_30_golden_wealth_tree', 'sc_31_birthday_crystal_cake', 'sc_32_koi_dragon_gate',
    'sc_33_pet_corgi_lion', 'sc_34_pet_british_cat', 'sc_35_pet_samoyed_snow', 'sc_36_pet_panda_jade',
    'sc_37_phoenix_crown_jade', 'sc_38_crystal_white_fox', 'sc_39_golden_qilin_cloud', 'sc_40_blue_porcelain_dragon',
    'sc_41_pet_golden_retriever',
    'ny_01_gilded_pegasus', 'ny_02_obsidian_dragon', 'ny_03_baroque_lion', 'ny_04_golden_phoenix', 'ny_05_gilded_shrine',
    'ny_06_azure_garland', 'ny_07_crystal_crane', 'ny_08_pearl_rabbit', 'ny_09_violet_butterfly', 'ny_10_starlight_koi',
    'ny_11_mother_of_pearl', 'ny_12_cloisonne_wealth', 'ny_13_dunhuang_apsara', 'ny_14_velvet_tangerine', 'ny_15_palace_lantern',
    'ny_16_cyber_lion', 'ny_17_cyber_caishen', 'ny_18_liquid_chrome_koi', 'ny_19_ragdoll_cat', 'ny_20_shiba_omamori'
  ];
  try {
    for (const key of keys) {
      const fullRes = await fetch(`${ctx.baseUrl}/covers/${key}.jpg`);
      assert.equal(fullRes.status, 200, `${key}.jpg should return 200`);
      assert.equal(fullRes.headers.get('content-type'), 'image/jpeg');
      const fullBuf = Buffer.from(await fullRes.arrayBuffer());
      assert.ok(fullBuf.length > 50_000 && fullBuf.length <= 500 * 1024, `${key}.jpg size ${fullBuf.length} within WeChat 500KB limit`);

      const thumbRes = await fetch(`${ctx.baseUrl}/covers/thumbs/${key}.jpg`);
      assert.equal(thumbRes.status, 200, `thumbs/${key}.jpg should return 200`);
      assert.equal(thumbRes.headers.get('content-type'), 'image/jpeg');
      const thumbBuf = Buffer.from(await thumbRes.arrayBuffer());
      assert.ok(thumbBuf.length > 3_000 && thumbBuf.length < 100 * 1024, `thumbs/${key}.jpg size ${thumbBuf.length}`);
    }

    // All 32 transparent 1053x1746 break-frame pendants (WeChat official <= 300KB PNG limit)
    const pendants = [
      'frame_baroque_gold.png',
      'sc_21_rose_crystal_arch_pendant.png', 'sc_22_sakura_moon_pavilion_pendant.png', 'sc_23_starlight_swan_pendant.png',
      'sc_24_violet_bride_garland_pendant.png', 'sc_25_imperial_jade_dragon_pendant.png', 'sc_26_celadon_lotus_crane_pendant.png',
      'sc_27_amber_persimmon_pendant.png', 'sc_28_peony_gold_silk_pendant.png', 'sc_29_jade_mahjong_facai_pendant.png',
      'sc_30_golden_wealth_tree_pendant.png', 'sc_31_birthday_crystal_cake_pendant.png', 'sc_32_koi_dragon_gate_pendant.png',
      'sc_37_phoenix_crown_jade_pendant.png', 'sc_38_crystal_white_fox_pendant.png', 'sc_39_golden_qilin_cloud_pendant.png',
      'sc_40_blue_porcelain_dragon_pendant.png',
      'ny_01_gilded_pegasus_pendant.png', 'ny_02_obsidian_dragon_pendant.png', 'ny_03_baroque_lion_pendant.png',
      'ny_04_golden_phoenix_pendant.png', 'ny_05_gilded_shrine_pendant.png', 'ny_06_azure_garland_pendant.png',
      'ny_07_crystal_crane_pendant.png', 'ny_08_pearl_rabbit_pendant.png', 'ny_09_violet_butterfly_pendant.png',
      'ny_10_starlight_koi_pendant.png', 'ny_12_cloisonne_wealth_pendant.png', 'ny_16_cyber_lion_pendant.png',
      'ny_17_cyber_caishen_pendant.png', 'ny_18_liquid_chrome_koi_pendant.png', 'ny_20_shiba_omamori_pendant.png'
    ];
    for (const pf of pendants) {
      const pRes = await fetch(`${ctx.baseUrl}/covers/pendants/${pf}`);
      assert.equal(pRes.status, 200, `pendants/${pf} should return 200`);
      assert.equal(pRes.headers.get('content-type'), 'image/png');
      const pBuf = Buffer.from(await pRes.arrayBuffer());
      assert.ok(pBuf.length > 20_000 && pBuf.length <= 300 * 1024, `pendants/${pf} size ${pBuf.length} within WeChat 300KB limit`);
    }

    // New Round 2 allowlists (3D scene phoenix, sakura theme, lake_lantern backdrop, lacquer relay cardStyle)
    const login = await api(ctx.baseUrl, '/api/auth/wx-login', { method: 'POST', body: { code: 'round2-allowlist' } });
    const token = login.json.token;
    const cardR2 = await api(ctx.baseUrl, '/api/creations', {
      method: 'POST',
      token,
      body: { recipient: '知己', title: '凤舞九天', message: '愿你展翅高飞', effect: 'phoenix', theme: 'sakura' }
    });
    assert.equal(cardR2.status, 201);
    assert.equal(cardR2.json.effect, 'phoenix');
    assert.equal(cardR2.json.theme, 'sakura');

    const giftR2 = await api(ctx.baseUrl, '/api/gifts', {
      method: 'POST',
      token,
      body: { to: { name: '好友' }, note: { text: '江南烟花送给你' }, hanabi: { backdrop: 'lake_lantern', seq: 's:crossette:gold|s:heart_ring:sakura' } }
    });
    assert.equal(giftR2.status, 201);
    assert.equal(giftR2.json.hanabi.backdrop, 'lake_lantern');

    const relayR2 = await api(ctx.baseUrl, '/api/relays', {
      method: 'POST',
      token,
      body: { leftAuthor: '小岁', leftMessage: '岁岁欢喜', cardStyle: 'lacquer' }
    });
    assert.equal(relayR2.status, 201);
    assert.equal(relayR2.json.cardStyle, 'lacquer');

    // Path traversal attempts must be blocked
    const trav1 = await fetch(`${ctx.baseUrl}/covers/thumbs/..%2F..%2Fpackage.json`);
    assert.equal(trav1.status, 404);
    const trav2 = await fetch(`${ctx.baseUrl}/covers/..%2Fserver.mjs`);
    assert.equal(trav2.status, 404);
    const trav3 = await fetch(`${ctx.baseUrl}/covers/pendants/..%2F..%2Fpackage.json`);
    assert.equal(trav3.status, 404);
  } finally {
    await ctx.close();
  }
});

test('pre-launch hardening: malformed URL, prod callback guard, JWT exp, WebP MIME, openid strip, multi-photo hex theme', async () => {
  const ctx = await startTestServer();
  const prodCtx = await startTestServer({ isProd: true, jwtSecret: 'prod-secret-999', wxCallbackToken: '' });
  try {
    // 1. Malformed percent-encoding returns 400 without crashing server
    const badUrl = await fetch(`${ctx.baseUrl}/api/%E0%A4%A`);
    assert.equal(badUrl.status, 400);

    // 2. Health check exposes readiness booleans without leaking secrets
    const health = await api(ctx.baseUrl, '/api/health');
    assert.equal(health.status, 200);
    assert.equal(typeof health.json.readiness.wxAuthReady, 'boolean');
    assert.equal(typeof health.json.readiness.callbackReady, 'boolean');
    assert.equal(health.json.readiness.callbackReady, true);

    // 3. Production refuses unconfigured callback token (prevents unsigned media-audit spoofing)
    const uncfgCb = await api(prodCtx.baseUrl, '/api/wx/msg-callback?echostr=spoof');
    assert.equal(uncfgCb.status, 503);

    // 4. Login & reminders strip raw openid from client responses
    const login = await api(ctx.baseUrl, '/api/auth/wx-login', { method: 'POST', body: { code: 'hardening-u1' } });
    assert.equal(login.status, 200);
    assert.equal(login.json.user.openid, undefined);
    const token = login.json.token;

    const rem = await api(ctx.baseUrl, '/api/reminders', {
      method: 'POST',
      token,
      body: { type: 'birthday', name: '好友生日', date: '2027-03-01', subscribed: false }
    });
    assert.equal(rem.status, 201);
    assert.equal(rem.json.reminder.openid, undefined);
    const remList = await api(ctx.baseUrl, '/api/reminders', { token });
    assert.equal(remList.json.reminders[0].openid, undefined);

    // 5. Expired JWT token is rejected with 401
    const h = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const b = Buffer.from(JSON.stringify({ userId: login.json.user.id, openid: 'x', iat: 1, exp: 2 })).toString('base64url');
    const s = crypto.createHmac('sha256', 'test-secret-key-2026').update(`${h}.${b}`).digest('base64url');
    const expiredRes = await api(ctx.baseUrl, '/api/creations', { token: `${h}.${b}.${s}` });
    assert.equal(expiredRes.status, 401);

    // 6. WebP upload is saved as .webp and served with image/webp + X-Content-Type-Options: nosniff
    const webpBuf = Buffer.from('524946461800000057454250565038200c0000003001009d012a01000100', 'hex');
    const upWebp = await api(ctx.baseUrl, '/api/uploads/image', {
      method: 'POST',
      token,
      body: { base64: webpBuf.toString('base64'), ext: 'jpg' }
    });
    assert.equal(upWebp.status, 201);
    assert.equal(upWebp.json.imageUrl.endsWith('.webp'), true);
    const getWebp = await fetch(`${ctx.baseUrl}${upWebp.json.imageUrl}`);
    assert.equal(getWebp.status, 200);
    assert.equal(getWebp.headers.get('content-type'), 'image/webp');
    assert.equal(getWebp.headers.get('x-content-type-options'), 'nosniff');

    // 7. Multi-photo + #RRGGBB hex theme + new 3D effect & palace_snow backdrop persisted
    const card = await api(ctx.baseUrl, '/api/creations', {
      method: 'POST',
      token,
      body: {
        recipient: '老朋友',
        title: 'Eternal Rose',
        message: '冬日安暖',
        effect: 'rose',
        theme: '#FF6B8B',
        photoUrls: [upWebp.json.imageUrl]
      }
    });
    assert.equal(card.status, 201);
    assert.equal(card.json.effect, 'rose');
    assert.equal(card.json.theme, '#FF6B8B');
    assert.deepEqual(card.json.photoUrls, [upWebp.json.imageUrl]);

    const palaceGift = await api(ctx.baseUrl, '/api/gifts', {
      method: 'POST',
      token,
      body: {
        from: { name: '岁时' },
        to: { name: '好友', relation: 'friend' },
        note: { text: '紫禁雪夜烟花正美' },
        hanabi: { enabled: true, backdrop: 'palace_snow', presetKey: 'palace_cny' }
      }
    });
    assert.equal(palaceGift.status, 201);
    assert.equal(palaceGift.json.hanabi.backdrop, 'palace_snow');

    // 8. Built-in B2B branded firework showcase (demo_b2b) serves cleanly without polluting user's received list
    const b2bDemo = await api(ctx.baseUrl, '/api/gifts/demo_b2b', { token });
    assert.equal(b2bDemo.status, 200);
    assert.equal(b2bDemo.json.hanabi.finaleText, '山岚茶礼');
    assert.ok(b2bDemo.json.brand && b2bDemo.json.brand.name.includes('山岚茶室'));
    const myRecv = await api(ctx.baseUrl, '/api/gifts/mine?type=received', { token });
    assert.equal(myRecv.json.gifts.some((g) => g.id === 'demo_b2b'), false);
  } finally {
    await ctx.close();
    await prodCtx.close();
  }
});

test('WeChat CloudRun mode: lazy MySQL KV, x-wx-openid auth, no-token open API, cloud:// audit & multi-replica sync', async () => {
  const kvRows = new Map();
  let sqlCount = 0;
  const mockPool = {
    async query(sql, params = []) {
      sqlCount += 1;
      const q = String(sql).trim().toUpperCase();
      if (q.startsWith('CREATE TABLE')) return [[]];
      if (q.startsWith('SELECT PAYLOAD FROM SC_KV')) {
        const val = kvRows.get(`${params[0]}:${params[1]}`);
        return [val !== undefined ? [{ payload: val }] : []];
      }
      if (q.startsWith('SELECT ITEM_KEY, PAYLOAD FROM SC_KV')) {
        const prefix = `${params[0]}:`;
        const out = [];
        for (const [k, v] of kvRows.entries()) {
          if (k.startsWith(prefix)) out.push({ item_key: k.slice(prefix.length), payload: v });
        }
        return [out];
      }
      if (q.startsWith('INSERT INTO SC_KV')) {
        kvRows.set(`${params[0]}:${params[1]}`, params[2]);
        return [{}];
      }
      if (q.startsWith('DELETE FROM SC_KV')) {
        kvRows.delete(`${params[0]}:${params[1]}`);
        return [{}];
      }
      throw new Error(`Unexpected SQL: ${sql}`);
    },
    async end() {}
  };

  const openApiCalls = [];
  const cloudFetch = async (url) => {
    openApiCalls.push(url);
    assert.equal(url.startsWith('http://api.weixin.qq.com/'), true, `CloudRun open API should use internal HTTP: ${url}`);
    assert.equal(url.includes('access_token='), false, `CloudRun open API should omit access_token: ${url}`);
    if (url.includes('msg_sec_check')) {
      return { json: async () => ({ errcode: 0, result: { suggest: 'pass' } }) };
    }
    if (url.includes('media_check_async')) {
      return { json: async () => ({ errcode: 0, trace_id: 'cloud_trace_99' }) };
    }
    throw new Error(`Unexpected CloudRun fetch: ${url}`);
  };

  const replicaA = await startTestServer({
    isProd: true,
    isCloudRun: true,
    jwtSecret: 'cloudrun-secret-2027',
    wxAppId: 'wxc8ce8ec0de1f3a76',
    wxSecret: '',
    wxCallbackToken: '',
    mysqlPool: mockPool,
    fetchImpl: cloudFetch
  });
  const replicaB = await startTestServer({
    isProd: true,
    isCloudRun: true,
    jwtSecret: 'cloudrun-secret-2027',
    wxAppId: 'wxc8ce8ec0de1f3a76',
    wxSecret: '',
    wxCallbackToken: '',
    mysqlPool: mockPool,
    fetchImpl: cloudFetch
  });

  try {
    // 1. /api/health must stay pure in-memory and never wake Serverless MySQL
    const health = await api(replicaA.baseUrl, '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.json.cloudRun, true);
    assert.equal(health.json.storageMode, 'mysql');
    assert.equal(health.json.readiness.wxAuthReady, true);
    assert.equal(health.json.readiness.wxSecReady, true);
    assert.equal(health.json.readiness.callbackReady, true);
    assert.equal(sqlCount, 0, '/api/health must not run SQL queries');

    // 2. Register cloud:// image upload using trusted x-wx-openid (no Bearer token, no WX_SECRET)
    const fileID = 'cloud://prod-3g123.7072-prod-3g123-130000/user-uploads/images/202701/photo1.jpg';
    const reg = await api(replicaA.baseUrl, '/api/uploads/register-cloud', {
      method: 'POST',
      headers: { 'x-wx-openid': 'cloud_open_001' },
      body: {
        fileID,
        tempUrl: 'https://7072-prod-3g123-130000.tcb.qcloud.la/user-uploads/images/202701/photo1.jpg',
        mediaType: 'image'
      }
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.json.imageUrl, fileID);
    assert.equal(reg.json.auditStatus, 'pending');

    // 3. Create 3D card referencing cloud:// fileID -> starts pending
    const card = await api(replicaA.baseUrl, '/api/creations', {
      method: 'POST',
      headers: { 'x-wx-openid': 'cloud_open_001' },
      body: {
        recipient: '老友',
        title: '新年快乐',
        message: '愿你所愿皆成真',
        effect: 'tree',
        photoUrl: fileID,
        photoUrls: [fileID]
      }
    });
    assert.equal(card.status, 201);
    assert.equal(card.json.auditStatus, 'pending');
    assert.equal(openApiCalls.some((u) => u.includes('msg_sec_check')), true);
    assert.equal(openApiCalls.some((u) => u.includes('media_check_async')), true);

    // 4. Replica B reads same card from shared MySQL KV -> still pending for anonymous viewer
    const pendingB = await api(replicaB.baseUrl, `/api/creations/${card.json.shortId}`);
    assert.equal(pendingB.status, 200);
    assert.equal(pendingB.json.auditStatus, 'pending');
    assert.equal(pendingB.json.message, undefined);

    // 5. CloudRun internal message push (x-wx-source) approves media on Replica B -> visible on Replica A
    const cbPass = await api(replicaB.baseUrl, '/api/wx/msg-callback', {
      method: 'POST',
      headers: { 'x-wx-source': 'wechat' },
      body: { Event: 'wxa_media_check', trace_id: 'cloud_trace_99', result: { suggest: 'pass' } }
    });
    assert.equal(cbPass.status, 200);

    const passedA = await api(replicaA.baseUrl, `/api/creations/${card.json.shortId}`);
    assert.equal(passedA.status, 200);
    assert.equal(passedA.json.auditStatus, 'pass');
    assert.equal(passedA.json.message, '愿你所愿皆成真');
    assert.deepEqual(passedA.json.photoUrls, [fileID]);

    // 6. Risky callback blocks cloud:// card cleanly across replicas
    const cbRisky = await api(replicaA.baseUrl, '/api/wx/msg-callback', {
      method: 'POST',
      headers: { 'x-wx-source': 'wechat' },
      body: { Event: 'wxa_media_check', trace_id: 'cloud_trace_99', result: { suggest: 'risky' } }
    });
    assert.equal(cbRisky.status, 200);
    const blockedB = await api(replicaB.baseUrl, `/api/creations/${card.json.shortId}`);
    assert.equal(blockedB.status, 403);
  } finally {
    await replicaA.close();
    await replicaB.close();
  }
});
