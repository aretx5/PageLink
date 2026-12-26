import crypto from "crypto";
import { getSql, ensureSchema, apiError } from "@/lib/db";
import { hashPassword, createSession, validateCredentials } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req) {
  try {
    const { username, password } = await req.json();
    const err = validateCredentials(username, password);
    if (err) return Response.json({ error: err }, { status: 400 });
    const u = String(username).trim().toLowerCase();
    await ensureSchema();
    const sql = getSql();
    const existing = await sql`SELECT id FROM pl_users WHERE username = ${u} LIMIT 1`;
    if (existing.length) return Response.json({ error: "That username is already taken." }, { status: 409 });
    const id = crypto.randomUUID();
    await sql`INSERT INTO pl_users (id, username, password_hash) VALUES (${id}, ${u}, ${hashPassword(password)})`;
    await createSession(id);
    return Response.json({ user: { id, username: u } });
  } catch (e) { return apiError(e); }
}
