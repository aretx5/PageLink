import { getSql, ensureSchema, apiError } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { validateSite, publicSite } from "@/lib/sites";
export const runtime = "nodejs";

export async function PUT(req, { params }) {
  try {
    const user = await currentUser();
    if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
    const { id } = await params;
    const { value, error } = validateSite(await req.json());
    if (error) return Response.json({ error }, { status: 400 });
    await ensureSchema();
    const sql = getSql();
    const taken = await sql`SELECT id FROM pl_sites WHERE slug = ${value.slug} AND id <> ${id} LIMIT 1`;
    if (taken.length) return Response.json({ error: "That link is already taken. Choose another." }, { status: 409 });
    const rows = await sql`
      UPDATE pl_sites SET title=${value.title}, slug=${value.slug}, html=${value.html},
        css=${value.css}, js=${value.js}, published=${value.published}, updated_at=now()
      WHERE id=${id} AND owner_id=${user.id} RETURNING *`;
    if (!rows.length) return Response.json({ error: "Site not found." }, { status: 404 });
    return Response.json({ site: publicSite(rows[0]) });
  } catch (e) { return apiError(e); }
}

export async function PATCH(req, { params }) {
  try {
    const user = await currentUser();
    if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
    const { id } = await params;
    const body = await req.json();
    await ensureSchema();
    const sql = getSql();
    const rows = await sql`
      UPDATE pl_sites SET published=${body.published === true}, updated_at=now()
      WHERE id=${id} AND owner_id=${user.id} RETURNING *`;
    if (!rows.length) return Response.json({ error: "Site not found." }, { status: 404 });
    return Response.json({ site: publicSite(rows[0]) });
  } catch (e) { return apiError(e); }
}

export async function DELETE(req, { params }) {
  try {
    const user = await currentUser();
    if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
    const { id } = await params;
    await ensureSchema();
    const sql = getSql();
    const rows = await sql`DELETE FROM pl_sites WHERE id=${id} AND owner_id=${user.id} RETURNING id`;
    if (!rows.length) return Response.json({ error: "Site not found." }, { status: 404 });
    return Response.json({ ok: true });
  } catch (e) { return apiError(e); }
}
