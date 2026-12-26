import crypto from "crypto";
import { getSql, ensureSchema, apiError } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { validateSite, publicSite } from "@/lib/sites";
export const runtime = "nodejs";

export async function GET() {
  try {
    const user = await currentUser();
    if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
    const sql = getSql();
    const rows = await sql`SELECT * FROM pl_sites WHERE owner_id = ${user.id} ORDER BY updated_at DESC`;
    return Response.json({ sites: rows.map(publicSite) });
  } catch (e) { return apiError(e); }
}

export async function POST(req) {
  try {
    const user = await currentUser();
    if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
    const { value, error } = validateSite(await req.json());
    if (error) return Response.json({ error }, { status: 400 });
    await ensureSchema();
    const sql = getSql();
    const taken = await sql`SELECT id FROM pl_sites WHERE slug = ${value.slug} LIMIT 1`;
    if (taken.length) return Response.json({ error: "That link is already taken. Choose another." }, { status: 409 });
    const id = crypto.randomUUID();
    const rows = await sql`
      INSERT INTO pl_sites (id, owner_id, title, slug, html, css, js, published)
      VALUES (${id}, ${user.id}, ${value.title}, ${value.slug}, ${value.html}, ${value.css}, ${value.js}, ${value.published})
      RETURNING *`;
    return Response.json({ site: publicSite(rows[0]) }, { status: 201 });
  } catch (e) { return apiError(e); }
}
