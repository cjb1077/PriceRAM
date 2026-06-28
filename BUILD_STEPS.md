# Workstation Component Tracker — Build Steps

Incremental development checklist. Complete each step and verify before moving to the next.

---

## Phase 1 — Back4App Setup & Seed Data

- [ ] **Step 1** — Create Back4App app → copy **App ID**, **JS Key**, **Master Key** to a safe place
- [ ] **Step 2** — Define 3 Parse classes in dashboard: `Component`, `PriceSnapshot`, `Watchlist` (fields/types only, no code yet)
- [ ] **Step 3** — Write Cloud Code → `seedDatabase` function (inserts ~30 components + 90 days of mock price snapshots each)
- [ ] **Step 4** — Write Cloud Code → `getComponents`, `getPriceHistory`, `getLatestPrices` query functions
- [ ] **Step 5** — Write mock drift scheduled job `fetchPricesMock` (daily ±3% random walk on existing snapshots)
- [ ] **Step 6** — Run `seedDatabase` via Back4App dashboard — verify data appears in Parse Data Browser

**Checkpoint:** All 3 classes populated, ~30 components visible, price history present.

---

## Phase 2 — React Project Scaffold

- [ ] **Step 7** — `npm create vite@latest` → React + TypeScript template
- [ ] **Step 8** — Install deps: `tailwindcss`, `shadcn/ui`, `parse`, `react-router-dom`, `recharts`
- [ ] **Step 9** — Create `.env.local` with `VITE_PARSE_APP_ID`, `VITE_PARSE_JS_KEY`, `VITE_PARSE_SERVER_URL`
- [ ] **Step 10** — Initialize Parse SDK in `main.tsx` — verify connection by calling `getComponents` from browser console
- [ ] **Step 11** — Build `AuthContext` → `currentUser`, `login()`, `register()`, `logout()` — test manually in browser
- [ ] **Step 12** — Set up React Router v6 routes + `<ProtectedRoute>` wrapper — verify redirects work

**Checkpoint:** App loads, Parse connected, login/logout functional, protected routes redirect correctly.

---

## Phase 3 — Shared UI Components

- [ ] **Step 13** — Build `NavBar` (logo left, search stub center, login/user avatar right)
- [ ] **Step 14** — Build `PriceCard` (name, NEW price blue, USED price amber, % badge, sparkline)
- [ ] **Step 15** — Build `Sparkline` sub-component (inline SVG, accepts array of price points)
- [ ] **Step 16** — Build `CategoryFilter` pill bar — wired to local state, no API call yet

**Checkpoint:** Components render correctly in isolation with hardcoded mock props.

---

## Phase 4 — Dashboard Page

- [ ] **Step 17** — Call `getLatestPrices` → render `PriceCardGrid` grouped by category
- [ ] **Step 18** — Wire `CategoryFilter` pills to filter the grid client-side
- [ ] **Step 19** — Build `TopMovers` strip — top 3 components by absolute 7-day % change

**Checkpoint:** Dashboard loads with real data, category filter works, Top Movers strip shows correctly.

---

## Phase 5 — Category Page

- [ ] **Step 20** — Call `getComponents` with category param → render sortable data table
- [ ] **Step 21** — Add sort by column header click (NEW price, USED price, 7d delta, name)
- [ ] **Step 22** — Add inline mini sparkline per row (30-day price history)

**Checkpoint:** Category page loads filtered components, table sorts correctly, sparklines render.

---

## Phase 6 — Component Detail Page

- [ ] **Step 23** — Call `getComponents` by ID → render hero section (name, tags, compatibility badges)
- [ ] **Step 24** — Call `getPriceHistory` → render Recharts `ComposedChart` (blue solid line = NEW, amber dashed = USED)
- [ ] **Step 25** — Wire date range tabs (7d / 30d / 90d) → re-call `getPriceHistory` with `days` param
- [ ] **Step 26** — Render `SpecTable` from `component.specs` and `CompatibilityBadges` from `component.compatibility`

**Checkpoint:** Detail page shows full chart, date range changes update chart, spec table and compat badges render.

---

## Phase 7 — Watchlist

- [ ] **Step 27** — Add `WatchlistButton` to Component Detail — auth-gated, creates/destroys `Watchlist` Parse record on click
- [ ] **Step 28** — Build Watchlist page — query current user's `Watchlist` records, show current price per item
- [ ] **Step 29** — Add inline alert threshold input → saves `alertThreshold` on the Watchlist Parse record

**Checkpoint:** Star button toggles correctly, Watchlist page shows saved items, threshold saves to DB.

---

## Phase 8 — Auth Page

- [ ] **Step 30** — Build Login / Register tab UI → wire to `AuthContext.login()` / `AuthContext.register()`
- [ ] **Step 31** — Show inline error state on failed login (wrong credentials, email taken, etc.)
- [ ] **Step 32** — Redirect to originating page after successful auth (or Dashboard if no prior page)

**Checkpoint:** Full auth flow works — register, login, error display, redirect all functional.

---

## Phase 9 — Polish & Deploy

- [ ] **Step 33** — Add loading skeletons for all data-fetching states (cards, table rows, chart)
- [ ] **Step 34** — Add error boundaries and empty states (no results, network error, unauthenticated)
- [ ] **Step 35** — Mobile responsive pass (375px) — filter bar scrolls, cards go single-column, nav collapses
- [ ] **Step 36** — Create `netlify.toml` (build command, publish dir, SPA `/* → /index.html` redirect rule)
- [ ] **Step 37** — Add `VITE_PARSE_APP_ID` + `VITE_PARSE_JS_KEY` to Netlify environment variables
- [ ] **Step 38** — Push to GitHub → Netlify auto-deploys → smoke test all pages on live URL

**Checkpoint:** App live on Netlify, all pages load, mobile layout correct, no console errors.

---

## Phase 10 — eBay API Integration (when keys are ready)

- [ ] **Step 39** — Register at developer.ebay.com → get Production **App ID** + **Client Secret**
- [ ] **Step 40** — Add `EBAY_CLIENT_ID` + `EBAY_CLIENT_SECRET` to Back4App App Settings → Config
- [ ] **Step 41** — Implement `fetchEbayPrices` Cloud Code (OAuth2 client credentials flow + Browse API item search)
- [ ] **Step 42** — Enable `fetchEbayPrices` scheduled job in Back4App dashboard — disable `fetchPricesMock`
- [ ] **Step 43** — Verify `PriceSnapshot` records appear in Parse Data Browser with `source: "ebay"`

**Checkpoint:** Real eBay prices flowing into DB daily, charts reflect live market data.

---

## Validation Checkpoints Summary

| After Step | Verify |
|---|---|
| 6 | Parse Data Browser shows 30 components + 90-day price history |
| 10 | Browser console: `getComponents` returns data |
| 12 | Auth works, protected routes redirect to `/auth` |
| 16 | UI components render with hardcoded props |
| 19 | Dashboard loads real data, filter + Top Movers work |
| 26 | Detail page: chart, date range, specs all functional |
| 32 | Full auth flow: register → login → redirect → logout |
| 38 | Live Netlify deploy, all pages smoke-tested |
| 43 | Real eBay prices in DB |

---

## Environment Variables Reference

```
# .env.local (frontend)
VITE_PARSE_APP_ID=
VITE_PARSE_JS_KEY=
VITE_PARSE_SERVER_URL=https://parseapi.back4app.com

# Back4App App Settings → Config (backend)
EBAY_CLIENT_ID=         # Phase 10
EBAY_CLIENT_SECRET=     # Phase 10
```
