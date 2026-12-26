-- PageLink schema (Neon Postgres)
-- The app also creates these tables automatically on first API call.
-- Running this file manually is optional.

CREATE TABLE IF NOT EXISTS pl_users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pl_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES pl_users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pl_login_attempts (
  id BIGSERIAL PRIMARY KEY,
  username TEXT NOT NULL,
  ip TEXT NOT NULL DEFAULT '',
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pl_sites (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES pl_users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  html TEXT NOT NULL,
  css TEXT NOT NULL DEFAULT '',
  js TEXT NOT NULL DEFAULT '',
  published BOOLEAN NOT NULL DEFAULT true,
  views BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS pl_sites_owner_idx ON pl_sites(owner_id);
CREATE INDEX IF NOT EXISTS pl_login_attempts_idx ON pl_login_attempts(username, attempted_at);
