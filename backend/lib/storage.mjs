import fs from 'node:fs';
import path from 'node:path';

/**
 * 双模持久层适配器：
 * - 本地/单机模式（未配置 MYSQL_ADDRESS）：读写本地原子 JSON 文件 store.json（零第三方依赖）
 * - 微信云托管模式（自动检测 MYSQL_ADDRESS 或传入 mysqlPool）：
 *   按 (bucket, item_key) 行级持久化至 Serverless MySQL，支持缩容到 0 不丢数据、多副本强一致、且空闲无轮询不唤醒休眠库
 */
const MAP_BUCKETS = ['users', 'mediaAudits', 'traceMap', 'gifts', 'creations', 'relays', 'walls'];

function parseMysqlAddress(addr = '') {
  const clean = String(addr || '').trim();
  if (!clean) return null;
  const [host, portStr] = clean.split(':');
  return { host, port: Number(portStr) || 3306 };
}

export function createStorage({
  dataDir,
  defaultStoreFactory,
  mysqlAddress = process.env.MYSQL_ADDRESS || '',
  mysqlUser = process.env.MYSQL_USERNAME || 'root',
  mysqlPassword = process.env.MYSQL_PASSWORD || '',
  mysqlDatabase = process.env.MYSQL_DATABASE || 'seasoncraft',
  mysqlPool = null
} = {}) {
  const dbPath = path.join(dataDir, 'store.json');
  const baseSeed = defaultStoreFactory();
  const parsedAddr = parseMysqlAddress(mysqlAddress);
  const useMysql = Boolean(mysqlPool || (parsedAddr && parsedAddr.host));
  const mode = useMysql ? 'mysql' : 'file';

  function loadLocalFile() {
    if (fs.existsSync(dbPath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
        return {
          ...baseSeed,
          ...parsed,
          users: parsed.users || {},
          mediaAudits: parsed.mediaAudits || {},
          traceMap: parsed.traceMap || {},
          reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
          gifts: { ...baseSeed.gifts, ...(parsed.gifts || {}) },
          creations: { ...baseSeed.creations, ...(parsed.creations || {}) },
          relays: { ...baseSeed.relays, ...(parsed.relays || {}) },
          walls: { ...baseSeed.walls, ...(parsed.walls || {}) }
        };
      } catch {}
    }
    return defaultStoreFactory();
  }

  const store = useMysql ? defaultStoreFactory() : loadLocalFile();
  let pool = mysqlPool;
  let ready = !useMysql;
  let readyPromise = null;
  let saveTimer = null;
  let saving = false;
  let saveQueued = false;

  async function initMysql() {
    if (!useMysql) return;
    if (!pool) {
      const mysql = await import('mysql2/promise');
      const dbName = String(mysqlDatabase || 'seasoncraft').replace(/[^a-zA-Z0-9_]/g, '') || 'seasoncraft';
      // 尝试自动建库（若云托管账号仅授权指定库则静默继续）
      try {
        const bootstrap = await mysql.createConnection({
          host: parsedAddr.host,
          port: parsedAddr.port,
          user: mysqlUser,
          password: mysqlPassword,
          connectTimeout: 8000
        });
        await bootstrap.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
        await bootstrap.end();
      } catch {}

      pool = mysql.createPool({
        host: parsedAddr.host,
        port: parsedAddr.port,
        user: mysqlUser,
        password: mysqlPassword,
        database: dbName,
        waitForConnections: true,
        connectionLimit: 6,
        queueLimit: 50,
        enableKeepAlive: false,
        idleTimeout: 30_000,
        connectTimeout: 8000
      });
    }

    await pool.query(`
      CREATE TABLE IF NOT EXISTS sc_kv (
        bucket VARCHAR(32) NOT NULL,
        item_key VARCHAR(191) NOT NULL,
        payload LONGTEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (bucket, item_key)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    ready = true;
  }

  function ensureReady() {
    if (ready) return Promise.resolve();
    if (!readyPromise) {
      readyPromise = initMysql().catch((err) => {
        readyPromise = null;
        throw err;
      });
    }
    return readyPromise;
  }

  async function persistFileNow() {
    if (useMysql) return;
    if (saving) {
      saveQueued = true;
      return;
    }
    saving = true;
    try {
      const tmpPath = `${dbPath}.tmp`;
      const payload = JSON.stringify(store, null, 2);
      await fs.promises.writeFile(tmpPath, payload, 'utf-8');
      await fs.promises.rename(tmpPath, dbPath);
    } catch (err) {
      console.error('Failed to persist store:', err.message);
    } finally {
      saving = false;
      if (saveQueued) {
        saveQueued = false;
        persistFileNow();
      }
    }
  }

  function scheduleSave(delayMs = 200) {
    if (useMysql) return;
    if (saveTimer) return;
    saveTimer = setTimeout(() => {
      saveTimer = null;
      persistFileNow();
    }, delayMs);
    if (typeof saveTimer.unref === 'function') saveTimer.unref();
  }

  function flushSync() {
    if (useMysql) return;
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    try {
      const tmpPath = `${dbPath}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf-8');
      fs.renameSync(tmpPath, dbPath);
    } catch {}
  }

  function getSeedFallback(bucket, key) {
    if (MAP_BUCKETS.includes(bucket) && baseSeed[bucket] && Object.prototype.hasOwnProperty.call(baseSeed[bucket], key)) {
      return baseSeed[bucket][key];
    }
    return undefined;
  }

  async function get(bucket, key) {
    if (!key) return undefined;
    if (!useMysql) {
      if (bucket === 'reminders') return (store.reminders || []).find((r) => r.id === key);
      return store[bucket]?.[key];
    }
    await ensureReady();
    const [rows] = await pool.query('SELECT payload FROM sc_kv WHERE bucket = ? AND item_key = ? LIMIT 1', [bucket, String(key)]);
    if (rows && rows.length > 0) {
      const val = JSON.parse(rows[0].payload);
      if (MAP_BUCKETS.includes(bucket)) store[bucket][key] = val;
      return val;
    }
    return getSeedFallback(bucket, key);
  }

  async function put(bucket, key, value) {
    if (bucket === 'reminders') {
      if (!Array.isArray(store.reminders)) store.reminders = [];
      const idx = store.reminders.findIndex((r) => r.id === key);
      if (idx >= 0) store.reminders[idx] = value;
      else store.reminders.unshift(value);
    } else if (MAP_BUCKETS.includes(bucket)) {
      if (!store[bucket]) store[bucket] = {};
      store[bucket][key] = value;
    }
    if (!useMysql) {
      scheduleSave(200);
      return value;
    }
    await ensureReady();
    await pool.query(
      'INSERT INTO sc_kv (bucket, item_key, payload) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE payload = VALUES(payload)',
      [bucket, String(key), JSON.stringify(value)]
    );
    return value;
  }

  async function del(bucket, key) {
    if (bucket === 'reminders') {
      store.reminders = (store.reminders || []).filter((r) => r.id !== key);
    } else if (MAP_BUCKETS.includes(bucket) && store[bucket]) {
      delete store[bucket][key];
    }
    if (!useMysql) {
      scheduleSave(200);
      return;
    }
    await ensureReady();
    await pool.query('DELETE FROM sc_kv WHERE bucket = ? AND item_key = ?', [bucket, String(key)]);
  }

  async function list(bucket) {
    if (!useMysql) {
      if (bucket === 'reminders') return store.reminders || [];
      return Object.values(store[bucket] || {});
    }
    await ensureReady();
    const [rows] = await pool.query('SELECT item_key, payload FROM sc_kv WHERE bucket = ?', [bucket]);
    const items = (rows || []).map((r) => JSON.parse(r.payload));
    if (bucket === 'reminders') {
      store.reminders = items;
      return items;
    }
    if (MAP_BUCKETS.includes(bucket)) {
      const merged = { ...(baseSeed[bucket] || {}) };
      for (const r of rows || []) merged[r.item_key] = JSON.parse(r.payload);
      store[bucket] = merged;
      return Object.values(merged);
    }
    return items;
  }

  async function close() {
    flushSync();
    if (pool && typeof pool.end === 'function') {
      try { await pool.end(); } catch {}
    }
  }

  return {
    mode,
    store,
    isReady: () => ready,
    ensureReady,
    get,
    put,
    del,
    list,
    scheduleSave,
    flushSync,
    close
  };
}
