import { getSql, ensureSchema, apiError } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { validateSlug } from "@/lib/slug";
export const runtime = "nodejs";
export async function GET(req) {
  try {
    const url = new URL(req.url);
    const slug = (url.searchParams.get("slug") || "").trim().toLowerCase();
    const excludeId = url.searchParams.get("exclude") || "";
    const err = validateSlug(slug);
    if (err) return Response.json({ available: false, error: err });
    await ensureSchema();
    const sql = getSql();
    const rows = excludeId
      ? await sql`SELECT id FROM pl_sites WHERE slug = ${slug} AND id <> ${excludeId} LIMIT 1`
      : await sql`SELECT id FROM pl_sites WHERE slug = ${slug} LIMIT 1`;
    return Response.json({ available: rows.length === 0, error: rows.length ? "That link is already taken." : null });
  } catch (e) { return apiError(e); }
}
