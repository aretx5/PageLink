"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "./Header";
import { generateSlug, slugifyTitle, validateSlug } from "@/lib/slug";

const EMPTY = { id: null, title: "", slug: "", html: "", css: "", js: "", published: true };

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(undefined);
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [slugState, setSlugState] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [copied, setCopied] = useState("");
  const fileRef = useRef(null);
  const origin = typeof window !== "undefined" ? window.location.origin : "";

  const load = useCallback(async () => {
    const me = await fetch("/api/auth/me").then((r) => r.json()).catch(() => ({}));
    if (!me.user) { router.push("/login"); return; }
    setUser(me.user);
    const res = await fetch("/api/sites");
    const data = await res.json();
    if (res.ok) setSites(data.sites || []);
    else setError(data.error || "Could not load your sites.");
    setLoading(false);
  }, [router]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!form || !form.slug) { setSlugState(null); return; }
    const localErr = validateSlug(form.slug);
    if (localErr) { setSlugState({ ok: false, text: localErr }); return; }
    setSlugState({ ok: null, text: "Checking…" });
    const t = setTimeout(async () => {
      const q = new URLSearchParams({ slug: form.slug });
      if (form.id) q.set("exclude", form.id);
      const data = await fetch(`/api/slug-check?${q}`).then((r) => r.json()).catch(() => ({}));
      setSlugState(data.available ? { ok: true, text: "This link is available." }
                                   : { ok: false, text: data.error || "That link is taken." });
    }, 450);
    return () => clearTimeout(t);
  }, [form?.slug, form?.id]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sites;
    return sites.filter((s) => s.title.toLowerCase().includes(q) || s.slug.includes(q));
  }, [sites, search]);

  function openNew() { setError(""); setNotice(""); setForm({ ...EMPTY, slug: generateSlug() }); }
  function openEdit(site) { setError(""); setNotice(""); setForm({ ...site }); window.scrollTo({ top: 0, behavior: "smooth" }); }

  async function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/\.html?$/i.test(file.name)) { setError("Please choose an .html file."); return; }
    if (file.size > 2 * 1024 * 1024) { setError("That file is over the 2MB limit."); return; }
    const text = await file.text();
    setForm((f) => ({ ...f, html: text, title: f.title || file.name.replace(/\.html?$/i, "").replace(/[-_]+/g, " ") }));
    setError("");
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const res = await fetch(form.id ? `/api/sites/${form.id}` : "/api/sites", {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save.");
      setNotice(`Saved. Your link: ${origin}/${data.site.slug}`);
      setForm(null);
      await load();
    } catch (err) { setError(err.message); }
    setBusy(false);
  }

  async function togglePublished(site) {
    const res = await fetch(`/api/sites/${site.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !site.published }),
    });
    if (res.ok) await load();
  }

  async function doDelete() {
    const res = await fetch(`/api/sites/${deleteTarget.id}`, { method: "DELETE" });
    setDeleteTarget(null);
    if (res.ok) { setNotice("Site deleted."); await load(); }
  }

  async function copyLink(site) {
    const link = `${origin}/${site.slug}`;
    try { await navigator.clipboard.writeText(link); }
    catch {
      const ta = document.createElement("textarea");
      ta.value = link; document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); ta.remove();
    }
    setCopied(site.id);
    setTimeout(() => setCopied(""), 2000);
  }

  return (
    <>
      <Header />
      <main className="wrap dash">
        <div className="dash-head">
          <div>
            <h1>My sites</h1>
            <div className="meta">{user ? `Signed in as ${user.username}` : ""}</div>
          </div>
          {!form && <button className="btn primary" onClick={openNew}>+ New site</button>}
        </div>

        {notice && <div className="ok">{notice}</div>}
        {error && !form && <div className="error">{error}</div>}

        {form && (
          <form className="card" onSubmit={save} style={{ marginBottom: 24 }}>
            <h2 style={{ marginTop: 0 }}>{form.id ? "Edit site" : "New site"}</h2>
            <label htmlFor="title">Site title</label>
            <input id="title" value={form.title} placeholder="Posh Salon"
              onChange={(e) => setForm({ ...form, title: e.target.value })} required />

            <label htmlFor="slug">Link name</label>
            <div className="slug-row">
              <span className="prefix">{origin.replace(/^https?:\/\//, "")}/</span>
              <input id="slug" value={form.slug} placeholder="posh-salon"
                onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })} />
              <button type="button" className="btn" onClick={() => setForm({ ...form, slug: generateSlug() })}>Generate</button>
              {form.title && (
                <button type="button" className="btn" onClick={() => setForm({ ...form, slug: slugifyTitle(form.title) })}>From title</button>
              )}
            </div>
            {slugState && <div className={`hint ${slugState.ok === true ? "good" : slugState.ok === false ? "bad" : ""}`}>{slugState.text}</div>}

            <label>HTML file</label>
            <input ref={fileRef} type="file" accept=".html,.htm,text/html" onChange={onFile} />
            <div className="hint">Upload a single .html file, or paste code below. Inline CSS/JS works as-is.</div>

            <label htmlFor="html">HTML code</label>
            <textarea id="html" rows={12} value={form.html} placeholder="<!DOCTYPE html>…"
              onChange={(e) => setForm({ ...form, html: e.target.value })} required />

            <div className="two">
              <div>
                <label htmlFor="css">CSS (optional)</label>
                <textarea id="css" rows={6} value={form.css} placeholder="body { font-family: sans-serif; }"
                  onChange={(e) => setForm({ ...form, css: e.target.value })} />
              </div>
              <div>
                <label htmlFor="js">JavaScript (optional)</label>
                <textarea id="js" rows={6} value={form.js} placeholder="console.log('hello');"
                  onChange={(e) => setForm({ ...form, js: e.target.value })} />
              </div>
            </div>

            <label className="check">
              <input type="checkbox" checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })} />
              Published (anyone with the link can open it)
            </label>

            {error && <div className="error">{error}</div>}
            <div className="actions" style={{ marginTop: 22 }}>
              <button className="btn primary" disabled={busy || slugState?.ok === false}>
                {busy ? "Saving…" : form.id ? "Save changes" : "Publish site"}
              </button>
              <button type="button" className="btn" onClick={() => setForm(null)}>Cancel</button>
            </div>
          </form>
        )}

        {!form && (
          <>
            <div className="toolbar">
              <input type="search" placeholder="Search your sites…" value={search}
                onChange={(e) => setSearch(e.target.value)} aria-label="Search sites" />
            </div>
            {loading ? <p className="meta">Loading your sites…</p>
            : sites.length === 0 ? (
              <div className="empty">
                <h2>Host your first page</h2>
                <p>Upload an HTML file or paste code, choose a link name like <strong>posh-salon</strong>, publish, then copy the link and send it on WhatsApp.</p>
                <button className="btn primary" onClick={openNew}>+ New site</button>
              </div>
            ) : filtered.length === 0 ? <p className="meta">No sites match “{search}”.</p>
            : (
              <div className="site-list">
                {filtered.map((site) => (
                  <div className="site-row" key={site.id}>
                    <div className="site-main">
                      <div className="site-title">{site.title}{" "}
                        <span className={`badge ${site.published ? "live" : "draft"}`}>{site.published ? "Live" : "Draft"}</span>
                      </div>
                      <a className="site-link" href={`/${site.slug}`} target="_blank" rel="noreferrer">{origin}/{site.slug}</a>
                      <div className="meta">{site.views} views · Updated {new Date(site.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</div>
                    </div>
                    <div className="actions">
                      <button className="btn small" onClick={() => copyLink(site)}>{copied === site.id ? "Copied" : "Copy link"}</button>
                      <a className="btn small" href={`/${site.slug}`} target="_blank" rel="noreferrer">Open</a>
                      <button className="btn small" onClick={() => openEdit(site)}>Edit</button>
                      <button className="btn small" onClick={() => togglePublished(site)}>{site.published ? "Unpublish" : "Publish"}</button>
                      <button className="btn small" onClick={() => setDeleteTarget(site)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {deleteTarget && (
          <div className="modal-bg" role="dialog" aria-modal="true">
            <div className="modal">
              <h2>Delete “{deleteTarget.title}”?</h2>
              <p>The link {origin}/{deleteTarget.slug} will stop working. This cannot be undone.</p>
              <div className="actions">
                <button className="btn danger" onClick={doDelete}>Delete site</button>
                <button className="btn" onClick={() => setDeleteTarget(null)}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
