-- 岁时集 · SeasonCraft 微信小程序 v2.0（暗夜剧场版）PostgreSQL 建表脚本
-- 新增：火漆定时胶囊、声纹留声明信片、双人接力合拍卡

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

CREATE TABLE IF NOT EXISTS user_favorites (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  template_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, template_id)
);

CREATE TABLE IF NOT EXISTS user_creations (
  short_id TEXT PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  template_id TEXT,
  recipient TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  effect TEXT NOT NULL DEFAULT 'fireworks',
  theme TEXT NOT NULL DEFAULT 'gold',
  photo_url TEXT DEFAULT '',
  -- 火漆拆封与定时胶囊
  seal_style TEXT NOT NULL DEFAULT 'crimson',
  seal_char TEXT NOT NULL DEFAULT '启',
  unlock_at TIMESTAMPTZ,
  -- 声纹留声明信片
  voice_url TEXT DEFAULT '',
  voice_duration INT NOT NULL DEFAULT 0,
  audit_status TEXT NOT NULL DEFAULT 'pass' CHECK (audit_status IN ('pending', 'pass', 'reject')),
  view_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 双人接力合拍 · 半成品盲盒卡
CREATE TABLE IF NOT EXISTS relay_cards (
  id TEXT PRIMARY KEY,
  serial_no TEXT NOT NULL,
  card_style TEXT NOT NULL DEFAULT 'polaroid', -- polaroid | boarding | ticket
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'completed')),
  left_author TEXT NOT NULL,
  left_message TEXT NOT NULL,
  left_image_url TEXT DEFAULT '',
  right_author TEXT DEFAULT '',
  right_message TEXT DEFAULT '',
  right_image_url TEXT DEFAULT '',
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 多人接力祝福墙
CREATE TABLE IF NOT EXISTS blessing_walls (
  id TEXT PRIMARY KEY,
  creator_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  honoree TEXT NOT NULL,
  occasion TEXT NOT NULL,
  theme TEXT NOT NULL DEFAULT 'gold',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS wall_notes (
  id BIGSERIAL PRIMARY KEY,
  wall_id TEXT NOT NULL REFERENCES blessing_walls(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  content TEXT NOT NULL,
  sticker TEXT DEFAULT '✨',
  audit_status TEXT NOT NULL DEFAULT 'pass',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 个性化微信红包封面记录
CREATE TABLE IF NOT EXISTS redpacket_designs (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  style_key TEXT NOT NULL,
  headline TEXT NOT NULL,
  badge_text TEXT NOT NULL,
  photo_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_creations_user ON user_creations (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_wall_notes_wall ON wall_notes (wall_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_relay_status ON relay_cards (status, created_at DESC);
