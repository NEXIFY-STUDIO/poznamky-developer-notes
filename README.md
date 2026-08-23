# Poznámky — Developer Notes

Apple Notes–štýl PWA pre developerov. Poznámky ostávajú **na zariadení** (localStorage, budget **5 MB**), offline, inštalovateľné na plochu.

## Stack

React 19 · TanStack Start · Vite 8 · Tailwind v4 · Zustand · Nitro (`vercel` preset) · Node 22

## Local

```bash
npm ci
npm run dev        # 0.0.0.0:8080
npm run typecheck
npm run build
```

Žiadne env pre MVP (`.env.example` je prázdne).

## Deploy na Vercel

1. Import [NEXIFY-STUDIO/cosmic-forge-harbor-summit](https://github.com/NEXIFY-STUDIO/cosmic-forge-harbor-summit)
2. Framework: Other · Build: `npm run build` · Node **22.x**
3. Env: nič povinné

One-click:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/NEXIFY-STUDIO/cosmic-forge-harbor-summit&project-name=poznamky-developer-notes&repository-name=poznamky-developer-notes)

Detaily: [DEPLOY.md](./DEPLOY.md)

## PWA

- `public/manifest.webmanifest` — standalone
- `public/sw.js` — offline shell
- iPhone: Safari → Zdieľať → Pridať na plochu
