# Copilot instructions

## Project shape
- This is a Next.js 16 App Router + React 19 JavaScript application for an Amari's Scoops & Savors POS demo. Do not introduce TypeScript unless the task explicitly requires migration.
- Route pages live in `app/<route>/page.js`; shared UI belongs in `components/`. The alias `@/*` maps to the project root (`jsconfig.json`).
- Styling is Tailwind CSS 4 via `@import "tailwindcss"` in `app/globals.css`, plus long utility-class strings in pages. Global theme variables and Geist fonts are configured in `app/layout.js` and `app/globals.css`.

## Implemented routes and current status
- Navigation uses `app/dashboard/page.js`: `/dashboard`, `/pos`, `/inventory`, `/receipt`, `/reports`, `/settings`.
- Authentication UI is in `app/login/page.js` and `app/register/page.js`; only dashboard currently performs an auth check and sign-out.
- `app/point of sale/page.js` is the substantial POS implementation. `app/pos/page.js` exists but is currently only a `confirmPayment` function fragment, not a complete page.
- `app/reports/` and `app/settings/` are present but empty. `app/receipt/page.js` is a skeleton that loads receipts; its UI is unfinished.
- Treat placeholders and “connection pending” text as intentionally discoverable, not as existing integrations.

## Data and state conventions
- The app has no backend/API layer or database. Browser `localStorage` is the persistence boundary.
- Use these existing keys: `amariUsers`, `amariCurrentUser`, and `amariReceipts`.
- Parse stored arrays defensively and verify `Array.isArray(...)`; mirror the try/catch and console-error pattern used by login/dashboard/receipt code.
- Authentication is demo-only: passwords are stored in `amariUsers` and `amariCurrentUser` is a JSON user object. Do not claim production security or add server auth casually.
- Store receipts newest-first. The receipt shape used in POS code includes `id`, `date`, `items`, `subtotal`, `vat`, `total`, `payment`, and either `received/change` or `cashReceived/change` depending on the duplicate implementation; preserve consistent field names when unifying code.
- Inventory is initially local React state (`initialProducts` and `initialIngredients` in `app/inventory/page.js`) and currently is not persisted or connected to POS/dashboard.

## UI and coding patterns
- Interactive pages begin with `"use client"` and use React hooks. Route files are commonly large, self-contained implementations rather than thin wrappers.
- Use `Link` for navigation and `useRouter().push/replace()` for post-action redirects. Preserve `router.replace("/login")` for failed auth checks.
- Format pesos through small page-local helpers such as `money()` or `formatPeso()`; display the Philippine peso symbol `₱` and emoji icons as in existing screens.
- Prefer responsive Tailwind utilities with the project palette: blue (`bg-blue-800`), pale green (`bg-[#f0f9f1]`), gray borders, and compact text sizes.
- Reuse the existing modal/table/card patterns; components under `components/` are currently empty and must not be assumed to provide working abstractions.

## Developer workflows
- Run `npm run dev` from `im101/` and open `http://localhost:3000`.
- Use `npm run lint` for ESLint and `npm run build` for a production build. There is no test script or test suite configured.
- Build/start use `npm run build` then `npm run start`; Next build output is ignored via `.gitignore` along with `node_modules`.
- After browser-storage/auth changes, test manually in DevTools: clear or seed `amariUsers`, `amariCurrentUser`, and `amariReceipts`, then exercise login → POS → receipt/dashboard flow.

## Before changing cross-page behavior
- First resolve the `/pos` versus `/point of sale` duplication and choose one canonical route, since dashboard links to `/pos` while the complete implementation is under the latter.
- Keep localStorage data shapes, auth redirects, and receipt calculations synchronized across dashboard, POS, and receipt pages.
- Do not add external services/libraries until the data boundary is intentionally replaced; package dependencies currently only cover Next/React/Tailwind/ESLint.
