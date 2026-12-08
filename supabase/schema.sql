-- Run once in Supabase SQL Editor if you prefer creating tables ahead of time
-- (Pinsite also auto-creates these tables safely on first request).

CREATE TABLE IF NOT EXISTS places (
  place_id TEXT PRIMARY KEY,
  raw_details JSONB NOT NULL,
  fetched_at BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  google_sub TEXT UNIQUE,
  email TEXT NOT NULL,
  name TEXT,
  picture TEXT,
  password_hash TEXT,
  phone TEXT,
  company TEXT,
  role TEXT,
  location TEXT,
  website_url TEXT,
  bio TEXT,
  billing_name TEXT,
  billing_email TEXT,
  billing_address TEXT,
  notification_prefs JSONB,
  plan TEXT NOT NULL DEFAULT 'free',
  billing_cycle TEXT NOT NULL DEFAULT 'monthly',
  created_at BIGINT NOT NULL,
  last_login_at BIGINT NOT NULL,
  updated_at BIGINT
);

CREATE TABLE IF NOT EXISTS usage_events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  created_at BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS sites (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  slug TEXT NOT NULL UNIQUE,
  place_id TEXT NOT NULL REFERENCES places(place_id),
  category TEXT NOT NULL,
  config JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  created_at BIGINT NOT NULL,
  updated_at BIGINT NOT NULL,
  published_at BIGINT
);

CREATE TABLE IF NOT EXISTS jobs (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  template TEXT,
  place_id TEXT NOT NULL,
  site_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  step TEXT NOT NULL DEFAULT 'found',
  error TEXT,
  created_at BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users (lower(email));
CREATE INDEX IF NOT EXISTS idx_sites_user ON sites (user_id, updated_at);
CREATE INDEX IF NOT EXISTS idx_usage_user_kind ON usage_events (user_id, kind, created_at);
