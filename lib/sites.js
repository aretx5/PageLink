import { validateSlug, generateSlug } from "./slug";

export const MAX_BYTES = 2 * 1024 * 1024;

export function validateSite(body) {
  const title = String(body?.title || "").trim();
  let slug = String(body?.slug || "").trim().toLowerCase();
  const html = String(body?.html || "");
  const css = String(body?.css || "");
  const js = String(body?.js || "");
  const published = body?.published !== false;
  if (!title) return { error: "Give your site a title." };
  if (title.length > 120) return { error: "Title must be 120 characters or less." };
  if (!slug) slug = generateSlug();
  const slugErr = validateSlug(slug);
  if (slugErr) return { error: slugErr };
  if (!html.trim()) return { error: "Upload an .html file or paste your HTML code." };
  const bytes = Buffer.byteLength(html) + Buffer.byteLength(css) + Buffer.byteLength(js);
  if (bytes > MAX_BYTES) return { error: "Total size is over the 2MB limit. Reduce the HTML, CSS or JS." };
  return { value: { title, slug, html, css, js, published } };
}

export function publicSite(row) {
  return {
    id: row.id, title: row.title, slug: row.slug,
    html: row.html, css: row.css, js: row.js,
    published: row.published, views: Number(row.views || 0),
    createdAt: row.created_at, updatedAt: row.updated_at,
  };
}
