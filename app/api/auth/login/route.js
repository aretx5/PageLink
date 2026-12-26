import { getSql, ensureSchema, apiError } from "@/lib/db";
import { verifyPassword, createSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req) {
  try {
    const { username, password } = await req.json();
    const u = String(username || "").trim().toLowerCase();
    if (!u || !password) return Response.json({ error: "Enter username and password." }, { status: 400 });
    await ensureSchema();
    const sql = getSql();
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
    const recent = await sql`
      SELECT COUNT(*)::int AS c FROM pl_login_attempts
      WHERE username = ${u} AND attempted_at > now() - interval '15 minutes'`;
    if (recent[0].c >= 10)
      return Response.json({ error: "Too many login attempts. Wait 15 minutes and try again." }, { status: 429 });
    const rows = await sql`SELECT id, username, password_hash FROM pl_users WHERE username = ${u} LIMIT 1`;
    const user = rows[0];
    if (!user || !verifyPassword(password, user.password_hash)) {
      await sql`INSERT INTO pl_login_attempts (username, ip) VALUES (${u}, ${ip})`;
      return Response.json({ error: "Wrong username or password." }, { status: 401 });
    }
    await sql`DELETE FROM pl_login_attempts WHERE username = ${u}`;
    await createSession(user.id);
    return Response.json({ user: { id: user.id, username: user.username } });
  } catch (e) { return apiError(e); }
}
