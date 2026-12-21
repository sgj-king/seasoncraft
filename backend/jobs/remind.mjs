import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createWxSecurity } from '../lib/wxsec.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * 定时订阅消息分发任务（可用于系统 cron 每 5 分钟执行一次）
 * - capsule：到达 unlockAt 时推送拆封提醒
 * - birthday：距离目标日期 <= 3 天（且未过期）时推送亲友提醒
 */
export async function runReminderJob({
  store,
  wxSec,
  templateIds = {
    capsule: process.env.WX_TMPL_CAPSULE || '',
    birthday: process.env.WX_TMPL_BIRTHDAY || ''
  },
  nowMs = Date.now(),
  onMutate = null
} = {}) {
  const reminders = Array.isArray(store?.reminders) ? store.reminders : [];
  const results = { checked: reminders.length, sent: 0, skipped: 0, failed: 0 };

  for (const r of reminders) {
    if (!r || r.sentAt || !r.subscribed || !r.openid) {
      results.skipped += 1;
      continue;
    }

    let due = false;
    let tmplId = '';
    let page = '/pages/index/index';
    let data = {};

    if (r.type === 'capsule' && r.fireAt) {
      const target = Date.parse(r.fireAt);
      if (!Number.isNaN(target) && nowMs >= target) {
        due = true;
        tmplId = templateIds.capsule;
        page = `/packages/gift/open/index?id=${encodeURIComponent(r.giftId || 'demo_cny')}`;
        data = {
          thing1: { value: String(r.name || '定时礼盒').slice(0, 20) },
          thing2: { value: '约定时间已到，现在可以拆封看烟花了' }
        };
      }
    } else if (r.type === 'birthday' && r.date) {
      const target = Date.parse(`${r.date}T09:00:00+08:00`);
      const diffDays = (target - nowMs) / 86400000;
      if (!Number.isNaN(target) && diffDays >= -0.5 && diffDays <= 3) {
        due = true;
        tmplId = templateIds.birthday;
        page = `/packages/gift/compose/index?to=${encodeURIComponent(r.name || '')}`;
        data = {
          thing1: { value: String(r.name || '重要日子').slice(0, 20) },
          date2: { value: r.date }
        };
      }
    }

    if (!due) {
      results.skipped += 1;
      continue;
    }

    const res = await wxSec.sendSubscribeMessage({
      openid: r.openid,
      templateId: tmplId,
      page,
      data
    });

    if (res.ok) {
      r.sentAt = new Date(nowMs).toISOString();
      results.sent += 1;
    } else {
      r.lastError = res.reason || 'send failed';
      results.failed += 1;
    }
  }

  if (results.sent > 0 && typeof onMutate === 'function') {
    onMutate();
  }
  return results;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  const dbPath = path.join(__dirname, '..', 'data', 'store.json');
  if (!fs.existsSync(dbPath)) {
    console.log(JSON.stringify({ checked: 0, sent: 0, skipped: 0, failed: 0 }));
    process.exit(0);
  }
  const store = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
  const wxSec = createWxSecurity();
  const out = await runReminderJob({
    store,
    wxSec,
    onMutate: () => {
      const tmp = `${dbPath}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(store, null, 2), 'utf-8');
      fs.renameSync(tmp, dbPath);
    }
  });
  console.log(JSON.stringify(out));
}
