# Deploy: Poznámky (Developer Notes) → Vercel

Production checklist + **copy-paste developer prompt** for a clean Vercel deploy.

## Stack (as built)

| Layer | Tech |
| --- | --- |
| UI | React 19 + TanStack Start/Router + Tailwind v4 |
| State | Zustand + **localStorage (5 MB budget)** per device |
| PWA | `public/manifest.webmanifest` + `public/sw.js` + icons |
| Build | Vite 8 + **Nitro `vercel` preset** → `.vercel/output` |
| Hosting | Vercel (Node 22.x serverless + static) |

No backend required for MVP notes (data stays on the device).

---

## Files that matter for deploy

| File | Role |
| --- | --- |
| [`vercel.json`](./vercel.json) | install/build commands, PWA + security headers, region `fra1` |
| [`.gitignore`](./.gitignore) | no `node_modules`, `.env`, `.vercel`, screenshots, secrets |
| [`vite.config.ts`](./vite.config.ts) | `nitro({ preset: "vercel" })` **only on build** |
| [`public/sw.js`](./public/sw.js) | offline shell |
| [`public/manifest.webmanifest`](./public/manifest.webmanifest) | installable PWA |
| [`package.json`](./package.json) | `"build": "vite build && npm run db:migrate"` |

`db:migrate` **no-ops** when `DATABASE_URL` is missing (safe on Vercel for this app).

---

## One-time setup

```bash
# 1) Repo root
cd /path/to/project

# 2) Node 22
node -v   # should be 22.x

# 3) Install + verify
npm ci
npm run typecheck
npm run build

# 4) Link Vercel project (CLI) OR import GitHub repo in Vercel UI
npx vercel login
npx vercel link
npx vercel --prod
```

### Vercel project settings (UI)

- **Framework preset:** Other (Nitro writes Build Output API)
- **Install command:** `npm install` (or leave default)
- **Build command:** `npm run build`
- **Output:** leave default — Nitro emits `.vercel/output`
- **Node.js version:** `22.x` (Project → Settings → General)
- **Root directory:** repo root
- **Env vars:** none required for this PWA

### Domains

- Production: `your-app.vercel.app` or custom domain
- After first deploy, open HTTPS URL and test **Add to Home Screen** (PWA needs HTTPS)

---

## Production developer prompt (copy-paste)

Use this prompt with a developer or coding agent:

```text
You are deploying the "Poznámky / Developer Notes" web app to Vercel in production.

CONTEXT
- Repo: TanStack Start (React 19) + Vite 8 + Tailwind v4 + Nitro vercel preset
- App: Apple Notes–style PWA; notes in localStorage (5 MB budget) — no server DB required
- PWA assets: public/manifest.webmanifest, public/sw.js, public/icons/*
- Config already present: vercel.json, .gitignore, .env.example, vite.config.ts
  (nitro preset "vercel" only when command === "build")

GOALS
1. Production build must succeed: npm ci && npm run typecheck && npm run build
2. Deploy to Vercel production (Git integration or `npx vercel --prod`)
3. After deploy, verify:
   - HTTPS site loads, no blank page, no MIME type "text/html" on /assets/*.js
   - /manifest.webmanifest returns JSON, display=standalone
   - /sw.js returns JS, Cache-Control must-revalidate (see vercel.json headers)
   - /icons/icon-192.png and icon-512.png return 200
   - Service worker registers on HTTPS origin
   - Create a note → refresh → note still there (localStorage)
   - Mobile ~390px: no horizontal overflow; install / "Pridať na plochu" UX works
4. Do NOT commit secrets, .env, node_modules, .vercel/, screenshots/
5. Do NOT remove vercel.json headers for sw.js / manifest
6. Node 22.x on Vercel; region prefer fra1 (EU) unless project already set
7. If build fails: fix root cause (deps, TS, nitro output), re-run build, then redeploy
8. If SPA asset 404 in prod: ensure Nitro vercel output is used; do not replace with
   a static-only export that breaks SSR asset paths

DELIVERABLES
- Green production deploy URL
- Short checklist of smoke tests you ran (list above)
- Any env vars set (should be none for MVP) documented in PR/README

OUT OF SCOPE
- Neon/Postgres, Better Auth, multi-tenant SaaS
- Flutter rewrite
```

---

## Smoke test after deploy

```bash
URL="https://YOUR-APP.vercel.app"

curl -sI "$URL" | head -5
curl -sI "$URL/manifest.webmanifest" | head -10
curl -sI "$URL/sw.js" | head -10
curl -sI "$URL/icons/icon-192.png" | head -5

# optional: Lighthouse PWA (Chrome DevTools) on the production URL
```

Browser:

1. Open app → list of notes + storage meter (`x / 5 MB`)
2. Create note → hard refresh → still there
3. Application → Manifest + Service Workers (Chrome DevTools)
4. Mobile: Share → Add to Home Screen (iOS Safari) / Install (Android Chrome)

---

## Common failures

| Symptom | Fix |
| --- | --- |
| Blank page, `Failed to load module script … MIME type text/html` | Asset path / build output wrong — use Nitro vercel build, not ad-hoc static |
| SW not updating | `sw.js` must have `Cache-Control: max-age=0, must-revalidate` (in vercel.json) |
| Install not offered | Needs HTTPS + valid manifest icons 192 + 512 |
| Build fails on `db:migrate` | Ensure migrate no-ops without `DATABASE_URL` (already does) |
| Dev works, prod blank | Always test `npm run build` + `npx vercel --prod` (or Git deploy), not only `npm run dev` |

---

## Optional later

- Custom domain + HTTPS
- Analytics-free privacy (already no third-party trackers in app shell)
- If you add Neon later: set `DATABASE_URL` in Vercel env and re-enable server features carefully
