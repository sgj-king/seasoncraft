import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * B 端企业 / 门店定制节日礼盒批量生成脚本
 * 用法：node scripts/batch-gifts.mjs --brand "山岚茶室" --slogan "岁末茶礼 · 敬赠贵宾" --count 10 --preset cny_zero --finale "岁岁平安"
 */
export function generateBrandedGifts({
  store,
  brandName,
  slogan = '',
  logoUrl = '',
  toName = '贵宾',
  noteText = '感谢这一年的相伴与支持，祝您新年安康顺遂。',
  presetKey = 'cny_zero',
  backdrop = 'city_river',
  finaleText = '',
  count = 5
}) {
  if (!brandName || !String(brandName).trim()) {
    throw new Error('brandName is required');
  }
  const safeCount = Math.max(1, Math.min(500, Number(count) || 1));
  if (!store.gifts) store.gifts = {};
  const created = [];

  for (let i = 0; i < safeCount; i++) {
    const id = `b${crypto.randomBytes(4).toString('hex').slice(0, 7)}`;
    const gift = {
      id,
      fromUserId: null,
      receiverUserIds: [],
      scene: 'cny',
      from: { name: String(brandName).trim().slice(0, 20) },
      to: { name: String(toName).trim().slice(0, 20), relation: 'colleague' },
      note: { text: String(noteText).trim().slice(0, 120), voiceUrl: '', voiceSec: 0 },
      hanabi: {
        enabled: true,
        backdrop,
        presetKey,
        seq: '',
        finaleText: /^[\u4e00-\u9fa5]{1,4}$/.test(finaleText) ? finaleText : ''
      },
      cover: { enabled: false, templateKey: '', imageUrl: '' },
      sign: { enabled: false, id: '', title: '', text: '' },
      brand: {
        name: String(brandName).trim().slice(0, 24),
        slogan: String(slogan).trim().slice(0, 40),
        logoUrl: String(logoUrl).trim().slice(0, 400)
      },
      unlockAt: '',
      replyOf: '',
      unlockedPerks: ['finaleName', 'limitedPreset'],
      textAuditStatus: 'pass',
      auditStatus: 'pass',
      viewCount: 0,
      createdAt: new Date().toISOString()
    };
    store.gifts[id] = gift;
    created.push({
      id,
      brand: gift.brand.name,
      path: `/packages/gift/open/index?id=${id}`
    });
  }
  return created;
}

function parseCliArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const k = argv[i].slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      out[k] = v;
    }
  }
  return out;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  const args = parseCliArgs(process.argv.slice(2));
  const dbPath = path.join(__dirname, '..', 'data', 'store.json');
  const store = fs.existsSync(dbPath)
    ? JSON.parse(fs.readFileSync(dbPath, 'utf-8'))
    : { users: {}, gifts: {}, creations: {}, relays: {}, walls: {}, reminders: [] };

  const manifest = generateBrandedGifts({
    store,
    brandName: args.brand || '岁时集企业定制',
    slogan: args.slogan || '专属节日礼盒',
    logoUrl: args.logo || '',
    toName: args.to || '尊贵的客人',
    noteText: args.note || '感谢这一年的信任与同行，祝您新岁顺遂安康。',
    presetKey: args.preset || 'cny_zero',
    backdrop: args.backdrop || 'city_river',
    finaleText: args.finale || '',
    count: Number(args.count || 5)
  });

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const tmp = `${dbPath}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tmp, dbPath);
  console.log(JSON.stringify({ count: manifest.length, manifest }, null, 2));
}
