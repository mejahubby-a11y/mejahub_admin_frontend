# mejahub_admin_frontend

MejaHub owner cabinet: React 19 + TypeScript + Vite + Tailwind v4 + TanStack Query.
Screens follow the Stitch designs (vault `Projects/mejahub/APP-SCREENS.md`).

## Local

```bash
cp .env.example .env
npm install
npm run dev          # http://localhost:5173
```

The API (`mejahub_beckend`) must run on `VITE_API_URL` and list this origin in `CORS_ORIGINS`.
Auth is cookie-based (`access_token` / `refresh_token`, httpOnly): the client never sees tokens.
On a 401 the client refreshes once and retries; if that fails the user goes back to `/login`.

## Checks

```bash
make ci   # typecheck + lint + format check + tests with 100% coverage
```

On Windows run tests from a path with an upper-case drive letter (`C:\work\...`).
From `c:\...` Vitest loads itself twice and every suite fails with
"Cannot read properties of undefined (reading 'config')".

## Layout

- `src/lib/api.ts` — axios instance, silent refresh, error helpers
- `src/api/` — query/mutation hooks per API area
- `src/components/` — shared UI (guards, logo, footer)
- `src/pages/` — routed screens
- `src/assets/art/` — WebP art from the Stitch project (never link Stitch URLs)
