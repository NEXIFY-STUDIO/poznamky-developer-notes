# Production prompt — Vercel deploy (Developer Notes / Poznámky)

> Skopíruj celý blok nižšie do chatu s developerom / AI agentom.

---

```text
# ROLE
Si senior fullstack engineer. Deployneš produkčne web appku "Poznámky — Developer Notes" na Vercel.

# PRODUCT
- Apple Notes–štýl PWA (zoznam + editor, pin, search, share, delete)
- Dáta: localStorage na zariadení, budget 5 MB, offline
- PWA: manifest + service worker + ikony, "Pridať na plochu"
- Stack: React 19, TanStack Start/Router, Vite 8, Tailwind v4, Zustand, Nitro (preset vercel)
- Jazyk UI: slovenčina

# REPO CONSTRAINTS
- Už existuje: vercel.json, .gitignore, .env.example, DEPLOY.md, public/sw.js, public/manifest.webmanifest
- vite.config.ts: nitro({ preset: "vercel" }) LEN pri command === "build" (dev ostáva na 0.0.0.0:8080)
- npm run build = vite build && db:migrate (migrate skipne bez DATABASE_URL — OK)
- NIKDY necommituj: .env, node_modules, .vercel/, screenshots/, secrets
- Node 22.x

# TASKS (v poradí)
1. npm ci
2. npm run typecheck
3. npm run build   # musí prejsť; výstup .vercel/output (Nitro Build Output API)
4. Skontroluj že existujú:
   - .vercel/output/static (alebo ekvivalent static assets)
   - .vercel/output/functions (server)
   - public assets skopírované (manifest, sw.js, icons)
5. Deploy:
   A) GitHub → Vercel project Import, production branch main/master, OR
   B) npx vercel login && npx vercel link && npx vercel --prod
6. Vercel settings:
   - Framework: Other / podľa Nitro output
   - Install: npm install
   - Build: npm run build
   - Node: 22.x
   - Region: fra1 (EU) ak je voľba
   - Env: žiadne povinné pre MVP
7. Post-deploy smoke (povinné):
   - GET / → 200, viditeľný UI text "Poznámky" / "Všetky poznámky"
   - GET /manifest.webmanifest → JSON, "display":"standalone"
   - GET /sw.js → JS, nie HTML
   - GET /icons/icon-192.png → 200
   - Žiadny console error typu Failed to load module script MIME text/html
   - Vytvor poznámku → refresh → ostane (localStorage)
   - Service Worker registered na HTTPS
   - Mobile width ~390: bez horizontal overflow
8. Ak zlyhá build alebo blank deploy: oprav root cause, znova build + deploy, nereportuj hotovo skôr.

# DONE CRITERIA
- Produkčná HTTPS URL funguje
- PWA inštalovateľná (manifest + ikony + SW)
- localStorage notes fungujú po reloade
- Krátky report: URL, build OK, smoke checklist (pass/fail)

# OUT OF SCOPE
- Flutter, Neon, auth, multiplayer, marketing landing
```

---

## English one-liner (for Vercel dashboard notes)

```text
TanStack Start + Nitro Vercel preset. Build: npm run build. Node 22. No env required. PWA (manifest + sw.js). Client-only notes (localStorage 5MB).
```
