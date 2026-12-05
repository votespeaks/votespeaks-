# VoteSpeaks

Polling, voting and survey platform. React + TypeScript + Vite + Tailwind, Supabase backend, PWA.

## Status (build 1)
Built: public site, auth, dashboard, poll creation wizard, voting engine (database functions), results + charts + CSV export, sharing + QR, contact form, pricing from database, PWA shell.
Not built yet: controlled elections UI, voter management/CSV import, organisations, Super Admin dashboard, payments, notifications UI, surveys UI, PDF export, per-poll Open Graph previews (needs an Edge Function), IP rate limiting (needs an Edge Function).

## Database setup (Supabase → SQL Editor)
1. Run `supabase/migrations/001_votespeaks_schema.sql`
2. Run `supabase/migrations/002_policy_fix_and_storage.sql`
3. Sign up in the app, then run in SQL Editor (replace the email):
   `update public.profiles set role = 'super_admin' where email = 'YOUR-EMAIL';`
4. Supabase → Authentication → URL Configuration: set Site URL and add your deployed URL to Redirect URLs.

## Deploy to GitHub Pages
1. Push this folder to a GitHub repository (branch `main`).
2. Settings → Pages → Source: **GitHub Actions**.
3. Project page (https://USER.github.io/REPO/): Settings → Secrets and variables → Actions → Variables → add `VITE_BASE` = `/REPO/`. For a custom domain or a user site, leave it unset.
4. Every push to `main` builds and deploys automatically (`.github/workflows/deploy.yml`).

## Custom domain
Pages → Custom domain → enter domain, add the DNS records GitHub shows, tick Enforce HTTPS, leave `VITE_BASE` unset, and update the Supabase redirect URLs. Replace `REPLACE-WITH-YOUR-DOMAIN` in `public/sitemap.xml`.

## Local development
`cp .env.example .env && npm install && npm run dev`

## Security notes
Only the publishable key is used in the browser. Never add a service-role key or database password to any `VITE_` variable or commit it. Authorisation is enforced by Row Level Security and database functions, not by the UI.
