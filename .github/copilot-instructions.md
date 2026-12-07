# Copilot instructions

## Architecture
- This is a JavaScript-only Next.js 16 App Router app using React 19, Tailwind CSS 4, and no backend. Keep `page.js`/component files JavaScript; do not introduce TypeScript.
- The active product is the **Amari's Scoops & Savors** POS/inventory demo. App routes are folders under `app/<route>/page.js`; shared UI intended for `components/` is mostly empty.
- Import project-root modules with `@/*` (`jsconfig.json`), although most route files are currently self-contained and repeat UI/state code.
- Global fonts/theme come from `app/layout.js` and `app/globals.css`; Tailwind is loaded with `@import "tailwindcss"`. Preserve the pale-green surfaces, blue primary actions, gray borders, compact text, and emoji branding.

## Routes and implementation status
- `app/dashboard/page.js` is the main implemented shell and navigation: Dashboard `/dashboard`, POS `/pos`, inventory `/inventory`, receipt `/receipt`, reports `/reports`, settings `/settings`.
- `app/point of sale/page.js` contains the substantial POS UI/cart/payment implementation. `app/pos/page.js` is only a fragment; dashboard currently links to `/pos`, so resolve this route duplication before changing POS behavior.
- `app/inventory/page.js` has functional local product/ingredient CRUD, filtering, and CSV export. Products and ingredients are React state only and are not persisted or shared with POS/dashboard.
- `app/receipt/page.js` loads `amariReceipts` but is otherwise a skeleton. `app/reports/` and `app/settings/` are empty; `app/page.js` is still the create-next-app scaffold.
- `components/Header.js` and `components/Sidebar.js` are empty; `components/ProductCard.js` and `components/ReceiptPreview.js` should be checked before reuse because they may also be scaffolds.

## State, storage, and auth
- Browser `localStorage` is the only persistence boundary. Existing keys are `amariUsers`, `amariCurrentUser`, and `amariReceipts`; do not silently add alternate key names.
- Registration stores plaintext demo passwords and the cashier role in `amariUsers`; login stores a JSON user in `amariCurrentUser`. This is demo auth, not production authentication.
- Dashboard validates `amariCurrentUser` and uses `router.replace("/login")` on missing/invalid sessions; sign-out removes that key and redirects. Other protected routes do not consistently perform this check.
- Parse JSON defensively, prefer `Array.isArray(...)` fallbacks, and mirror the existing `try/catch` plus `console.error(...)` pattern from login/dashboard/receipt code.
- Receipts should be stored newest-first as `[newReceipt, ...receiptList]`. Preserve the receipt shape: `id`, `date`, `items`, `subtotal`, `vat`, `total`, `payment`, plus `cashReceived`/`change` (or normalize duplicate `received` usage when editing).
- POS currently computes total as cart price × quantity, VAT as `total / 1.12` base and `total - subtotal` VAT. Keep those calculations consistent when replacing or extending the POS.

## Coding/UI conventions
- Interactive route files begin with `"use client"`, use React hooks, and are often large self-contained implementations rather than thin wrappers.
- Use `next/link` `<Link>` for navigation and `next/navigation` `useRouter()` for redirects. Preserve `router.replace("/login")` for invalid sessions.
- Format currency with a page-local helper such as `money()`/`formatPeso()` and use `₱`, two decimals, and existing emoji product icons.
- Use form `event.preventDefault()`, controlled inputs, functional state updates, `window.confirm(...)` for destructive inventory actions, and `window.print()` for receipt printing.
- Match existing responsive Tailwind patterns: `md:`/`lg:` layouts, `max-md:hidden` sidebar labels, `bg-[#f0f9f1]` or `bg-[#f1faf1]` cards, and `bg-blue-800` selected actions.

## Developer workflows
- From `im101/`, run `npm run dev` and open `http://localhost:3000`. `npm run lint` runs ESLint 9/Next; `npm run build` creates the production build; `npm run start` serves that build.
- There is no test script or test suite. Build and lint are the only automated checks; verify browser behavior manually.
- Manually seed DevTools local storage before cross-page tests: `amariUsers`, `amariCurrentUser`, and `amariReceipts`.
- Exercise register → login → `/dashboard`, the POS flow, receipt persistence, sign-out, inventory CRUD/CSV export, and dashboard totals after storage changes.
- Before cross-route changes, reconcile `/pos` versus `/point of sale` and ensure receipt creation writes `amariReceipts` in the canonical implementation.
