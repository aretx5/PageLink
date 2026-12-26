# PageLink

Host HTML files and get easy, custom links — built for uploading client
websites and sharing the link on WhatsApp.

- Upload a single `.html` file (inline CSS/JS works as-is) or paste HTML
  with separate CSS and JS fields. Up to 2MB per site.
- Custom link names at the root: `your-domain.com/posh-salon`
- Or generate an easy link: `your-domain.com/bright-studio-42`
- Published pages have **no branding and no watermark** — visitors see
  exactly your page.
- Accounts, sites and view counts are stored server-side in Neon Postgres.

## Deploy (GitHub + Vercel + Neon)

1. **Create the GitHub repo**
   - Go to https://github.com/new and create a repository named **PageLink**
     (do not add a README/.gitignore there).
   - Push this project to it:
     ```bash
     git init
     git add .
     git commit -m "PageLink"
     git branch -M main
     git remote add origin https://github.com/<your-username>/PageLink.git
     git push -u origin main
     ```
2. **Create the Neon database**
   - Go to https://neon.tech, create a project, and copy the connection
     string (it starts with `postgresql://`). That is your `DATABASE_URL`.
   - Tables are created automatically on first use. `schema.sql` is included
     if you prefer to run it manually in the Neon SQL editor.
3. **Import into Vercel**
   - Go to https://vercel.com/new/import and import the **PageLink** repo.
   - Framework preset: **Next.js** (auto-detected). Keep default build settings.
4. **Add environment variables** (Vercel project → Settings → Environment Variables):
   - `DATABASE_URL` = your Neon connection string
   - `AUTH_SECRET` = any long random string (e.g. from a password generator)
5. **Redeploy** (Deployments → ⋯ → Redeploy) so the variables take effect.
6. **First signup**: open your Vercel URL, click **Create account**, then
   **New site**, upload/paste HTML, pick a link name, publish, copy the link.

Hosted links look like `https://your-project.vercel.app/posh-salon`.
Add a custom domain in Vercel (Settings → Domains) to make them shorter,
e.g. `https://pagelink.example/posh-salon`.

## Local development

```bash
cp .env.example .env.local   # fill in DATABASE_URL and AUTH_SECRET
npm install
npm run dev
```

Without `DATABASE_URL` the app shows a clear setup notice instead of
crashing, and it never pretends browser storage is server storage.

## Notes

- Passwords are hashed with scrypt; sessions are httpOnly cookies with
  hashed tokens stored in Neon. Login attempts are rate-limited
  (10 failed attempts per username per 15 minutes).
- Only the owner can edit, unpublish or delete a site. Draft sites return
  404 to visitors. Reserved link names (login, dashboard, api, …) are blocked.
- Hosted HTML is served exactly as uploaded, because that is the product.
  Only publish code you trust, on your own domain.
