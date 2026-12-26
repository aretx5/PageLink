import { neon } from "@neondatabase/serverless";

let sqlClient = null;
let schemaPromise = null;

export function hasDatabase() {
  return Boolean(process.env.DATABASE_URL);
}

export class SetupError extends Error {
  constructor() {
    super("Database is not connected yet. Add DATABASE_URL (Neon) in your hosting environment variables, then redeploy.");
    this.code = "SETUP_REQUIRED";
  }
}

export function getSql() {
  if (!process.env.DATABASE_URL) throw new SetupError();
  if (!sqlClient) sqlClient = neon(process.env.DATABASE_URL);
  return sqlClient;
}

export async function ensureSchema() {
  const sql = getSql();
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS pl_users (
          id TEXT PRIMARY KEY,
          username TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`;
      await sql`
        CREATE TABLE IF NOT EXISTS pl_sessions (
          token_hash TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES pl_users(id) ON DELETE CASCADE,
          expires_at TIMESTAMPTZ NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`;
      await sql`
        CREATE TABLE IF NOT EXISTS pl_login_attempts (
          id BIGSERIAL PRIMARY KEY,
          username TEXT NOT NULL,
          ip TEXT NOT NULL DEFAULT '',
          attempted_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`;
      await sql`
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
        )`;
      await sql`CREATE INDEX IF NOT EXISTS pl_sites_owner_idx ON pl_sites(owner_id)`;
      await sql`CREATE INDEX IF NOT EXISTS pl_login_attempts_idx ON pl_login_attempts(username, attempted_at)`;
    })().catch((e) => { schemaPromise = null; throw e; });
  }
  return schemaPromise;
}

export function apiError(e) {
  if (e && e.code === "SETUP_REQUIRED") {
    return Response.json({ error: e.message, setup: true }, { status: 503 });
  }
  console.error(e);
  return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}
