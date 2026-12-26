import Link from "next/link";
import Header from "@/components/Header";
import { hasDatabase } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function Home() {
  const setupNeeded = !hasDatabase();
  return (
    <>
      <Header />
      <main className="wrap">
        <section className="hero">
          <h1>Host your HTML. Get a link people can remember.</h1>
          <p>
            Upload an HTML file or paste your code, choose your own link name,
            and share it anywhere — WhatsApp, Instagram, or printed on a card.
            Your page opens exactly as you made it. No banner, no watermark.
          </p>
          <div className="cta-row">
            <Link className="btn primary" href="/signup">Create free account</Link>
            <Link className="btn" href="/login">Log in</Link>
          </div>
          <div className="example">your-domain.com/<b>posh-salon</b></div>
          {setupNeeded && (
            <div className="notice">
              <strong>Setup needed:</strong> the database is not connected yet.
              Add <code>DATABASE_URL</code> (Neon) and <code>AUTH_SECRET</code> in your
              hosting environment variables, then redeploy. Accounts and sites are
              stored server-side in Neon — nothing is kept only in this browser.
            </div>
          )}
        </section>
        <section className="grid">
          <div className="feature">
            <h3>Upload or paste</h3>
            <p>Drop in a single .html file with inline CSS and JS, or paste HTML with separate CSS and JS. Up to 2MB per site.</p>
          </div>
          <div className="feature">
            <h3>Your own link name</h3>
            <p>Pick a custom name like <strong>posh-salon</strong>, or generate an easy one like <strong>bright-studio-42</strong>.</p>
          </div>
          <div className="feature">
            <h3>Clean and yours</h3>
            <p>Published pages carry no PageLink branding and no watermark. Edit, unpublish or delete any time from your dashboard, and see view counts.</p>
          </div>
        </section>
      </main>
      <footer className="footer"><div className="wrap">PageLink — simple HTML hosting with links worth sharing.</div></footer>
    </>
  );
}
