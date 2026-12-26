import { getSql, ensureSchema, hasDatabase } from "@/lib/db";
import { validateSlug } from "@/lib/slug";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function notFound() {
  return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

export async function GET(req, { params }) {
  const { slug } = await params;
  const clean = String(slug || "").toLowerCase();
  if (validateSlug(clean) || !hasDatabase()) return notFound();
  try {
    await ensureSchema();
    const sql = getSql();
    const rows = await sql`SELECT html, css, js, published FROM pl_sites WHERE slug = ${clean} LIMIT 1`;
    const site = rows[0];
    if (!site || !site.published) return notFound();
    await sql`UPDATE pl_sites SET views = views + 1 WHERE slug = ${clean}`;
    let out = site.html;
    if (site.css && site.css.trim()) {
      const style = `<style>\n${site.css}\n</style>`;
      out = /<\/head>/i.test(out) ? out.replace(/<\/head>/i, `${style}\n</head>`) : style + "\n" + out;
    }
    if (site.js && site.js.trim()) {
      const script = `<script>\n${site.js}\n</script>`;
      out = /<\/body>/i.test(out) ? out.replace(/<\/body>/i, `${script}\n</body>`) : out + "\n" + script;
    }
    return new Response(out, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Cache-Control": "public, max-age=60",
      },
    });
  } catch {
    return notFound();
  }
}
