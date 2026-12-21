-- 岁时集 · SeasonCraft 微信小程序 P2 PostgreSQL 生产建表脚本
-- 覆盖：用户、礼盒（含 B 端品牌定制与回赠链）、订阅提醒、媒体审核追踪、合拍卡、群祝福墙（含群烟花接力）

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  openid TEXT UNIQUE NOT NULL,
  unionid TEXT UNIQUE,
  nickname TEXT NOT NULL DEFAULT '岁时旅人',
  avatar_url TEXT DEFAULT '',
  theme_pref TEXT NOT NULL DEFAULT 'dark',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gifts (
  id TEXT PRIMARY KEY,
  from_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  scene TEXT NOT NULL DEFAULT 'cny',
  from_name TEXT NOT NULL,
  to_name TEXT NOT NULL,
  relation TEXT NOT NULL DEFAULT 'friend',
  note_text TEXT NOT NULL,
  voice_url TEXT DEFAULT '',
  voice_sec INT NOT NULL DEFAULT 0,
  hanabi_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  cover_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  sign_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  brand_json JSONB,
  unlock_at TIMESTAMPTZ,
  reply_of TEXT REFERENCES gifts(id) ON DELETE SET NULL,
  unlocked_perks TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  receiver_user_ids UUID[] NOT NULL DEFAULT ARRAY[]::UUID[],
  audit_status TEXT NOT NULL DEFAULT 'pending' CHECK (audit_status IN ('pending', 'pass', 'reject')),
  view_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reminders (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  openid TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('birthday', 'capsule')),
  name TEXT NOT NULL,
  target_date DATE,
  fire_at TIMESTAMPTZ,
  gift_id TEXT REFERENCES gifts(id) ON DELETE CASCADE,
  subscribed BOOLEAN NOT NULL DEFAULT FALSE,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media_audits (
  rel_url TEXT PRIMARY KEY,
  trace_id TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'pass', 'reject')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS relay_cards (
  id TEXT PRIMARY KEY,
  creator_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  partner_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  serial_no TEXT NOT NULL,
  card_style TEXT NOT NULL DEFAULT 'polaroid',
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'completed')),
  left_author TEXT NOT NULL,
  left_message TEXT NOT NULL,
  left_image_url TEXT DEFAULT '',
  right_author TEXT DEFAULT '',
  right_message TEXT DEFAULT '',
  right_image_url TEXT DEFAULT '',
  audit_status TEXT NOT NULL DEFAULT 'pass' CHECK (audit_status IN ('pending', 'pass', 'reject')),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS blessing_walls (
  id TEXT PRIMARY KEY,
  creator_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  honoree TEXT NOT NULL,
  occasion TEXT NOT NULL,
  theme TEXT NOT NULL DEFAULT 'gold',
  read_only BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS wall_notes (
  id BIGSERIAL PRIMARY KEY,
  wall_id TEXT NOT NULL REFERENCES blessing_walls(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  content TEXT NOT NULL,
  sticker TEXT DEFAULT '',
  hanabi_item_json JSONB,
  audit_status TEXT NOT NULL DEFAULT 'pass',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gifts_from ON gifts (from_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_gifts_reply ON gifts (reply_of);
CREATE INDEX IF NOT EXISTS idx_reminders_due ON reminders (sent_at, subscribed, fire_at);
CREATE INDEX IF NOT EXISTS idx_wall_notes_wall ON wall_notes (wall_id, created_at DESC);
