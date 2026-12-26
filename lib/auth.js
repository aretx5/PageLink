import crypto from "crypto";
import { cookies } from "next/headers";
import { getSql, ensureSchema } from "./db";

const COOKIE = "pl_session";
const MAX_AGE = 60 * 60 * 24 * 30;

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || "").split(":");
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}

function tokenHash(token) {
  const secret = process.env.AUTH_SECRET || "pagelink-dev-secret-change-me";
  return crypto.createHmac("sha256", secret).update(token).digest("hex");
}

export async function createSession(userId) {
  await ensureSchema();
  const sql = getSql();
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + MAX_AGE * 1000);
  await sql`INSERT INTO pl_sessions (token_hash, user_id, expires_at) VALUES (${tokenHash(token)}, ${userId}, ${expires.toISOString()})`;
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    try {
      await ensureSchema();
      const sql = getSql();
      await sql`DELETE FROM pl_sessions WHERE token_hash = ${tokenHash(token)}`;
    } catch {}
  }
  jar.delete(COOKIE);
}

export async function currentUser() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT u.id, u.username FROM pl_sessions s
    JOIN pl_users u ON u.id = s.user_id
    WHERE s.token_hash = ${tokenHash(token)} AND s.expires_at > now()
    LIMIT 1`;
  return rows[0] || null;
}

export function validateCredentials(username, password) {
  const u = String(username || "").trim().toLowerCase();
  if (!/^[a-z0-9_.-]{3,30}$/.test(u))
    return "Username must be 3 to 30 characters: letters, numbers, dot, dash or underscore.";
  if (!password || String(password).length < 8)
    return "Password must be at least 8 characters.";
  return null;
}
