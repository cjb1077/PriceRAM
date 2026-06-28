# Workstation Component Tracker — Project Plan

A full-stack price-tracking dashboard for AI-workstation hardware using Back4App (Parse Server), React/Netlify frontend, and eBay API for new + used price history.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Frontend | React + Vite + TailwindCSS + shadcn/ui + Recharts |
| Backend | Back4App (Parse Server + Cloud Code) |
| Database | Back4App (Parse / MongoDB) |
| Auth | Parse built-in email + password |
| Hosting | Netlify (CI/CD from git push) |
| Prices v1 | Realistic mock seed data (no API keys needed) |
| Prices v2 | eBay Browse API — new + used listings |

---

## Hardware Categories Tracked

| # | Category | Examples |
|---|---|---|
| 1 | Intel Ultra CPUs | Core Ultra 9 285K, Ultra 7 265K, Ultra 5 245K |
| 2 | Nvidia GPUs ≥16 GB | RTX 5090 32GB, RTX 5080 16GB, RTX 4090 24GB |
| 3 | Intel Arc GPUs ≥16 GB | Arc B580 16GB, Arc A770 16GB |
| 4 | Other AI GPUs | AMD RX 7900 XTX, RX 9070 XT |
| 5 | DDR5 RAM | 32–192 GB kits, 6000–8000 MT/s |
| 6 | Gen 5 M.2 NVMe SSDs | PCIe 5.0, 2–4 TB |
| 7 | AI Motherboards 2025+ | Z890, X870E, TRX50 |

~30 seeded components total (4–5 per category).

---

## Data Models (Parse Classes)

### `Component`
| Field | Type | Notes |
|---|---|---|
| `name` | String | e.g. "RTX 5090 32GB" |
| `category` | String | cpu / gpu_nvidia / gpu_arc / gpu_other / ram / ssd / motherboard |
| `specs` | Object | key-value spec sheet |
| `imageUrl` | String | |
| `tags` | Array | ["AI", "PCIe5", "DDR5"] |
| `compatibility` | Object | socket, chipset, slot, formFactor |
| `ebaySearchQuery` | String | Pre-set query string for eBay API |

### `PriceSnapshot`
| Field | Type | Notes |
|---|---|---|
| `component` | Pointer | → Component |
| `date` | Date | Snapshot timestamp |
| `newPrice` | Number | USD average from new listings |
| `usedPrice` | Number | USD average from used listings |
| `newCount` | Number | Active new listing count |
| `usedCount` | Number | Active used listing count |
| `source` | String | "mock" or "ebay" |

### `Watchlist`
| Field | Type | Notes |
|---|---|---|
| `user` | Pointer | → _User |
| `component` | Pointer | → Component |
| `alertThreshold` | Number | Optional price alert (USD) |
| `condition` | String | "new" / "used" / "both" |

---

## Back4App Cloud Code

### Cloud Functions
| Function | Parameters | Returns |
|---|---|---|
| `getComponents` | `category?`, `search?` | Component array |
| `getPriceHistory` | `componentId`, `days?` | PriceSnapshot array |
| `getLatestPrices` | `componentIds[]` | Latest snapshot per component |
| `seedDatabase` | *(master key only)* | Confirmation string |

### Scheduled Jobs
| Job | Schedule | Purpose |
|---|---|---|
| `fetchPricesMock` | Daily 02:00 UTC | Apply ±3% random drift to mock prices |
| `fetchEbayPrices` | Daily 02:00 UTC | Real eBay data (disabled until keys added) |

---

## Frontend Routes

| Route | Page | Auth Required |
|---|---|---|
| `/` | Dashboard — category cards, sparklines, Top Movers | No |
| `/category/:type` | Sortable table with mini charts | No |
| `/component/:id` | Full price chart, specs, compatibility | No |
| `/watchlist` | User's saved components + alert thresholds | Yes |
| `/auth` | Login / Register tabs | No |

### Key UI Components
- **PriceCard** — name, new/used price, 7-day sparkline, % change badge
- **PriceChart** — Recharts `ComposedChart`, new price (blue solid) vs used price (amber dashed)
- **SpecTable** — renders `specs` JSON as formatted table
- **CompatibilityBadges** — socket / chipset / slot tags with conflict warnings
- **CategoryFilter** — pill buttons, one per category
- **WatchlistButton** — star icon, auth-gated

---

## Implementation Phases

### Phase 1 — Back4App Setup & Data
- [ ] Create Back4App app, note App ID + JS Key + Master Key
- [ ] Define schema: Component, PriceSnapshot, Watchlist classes
- [ ] Write Cloud Code: `getComponents`, `getPriceHistory`, `getLatestPrices`, `seedDatabase`
- [ ] Write mock drift scheduled job `fetchPricesMock`
- [ ] Stub out `fetchEbayPrices` job (disabled)
- [ ] Run `seedDatabase` — inserts ~30 components + 90 days of price history each

### Phase 2 — React Frontend Scaffold
- [ ] `npm create vite@latest` → React + TypeScript
- [ ] Install: TailwindCSS, shadcn/ui, `parse`, `react-router-dom`, `recharts`
- [ ] Configure Parse SDK with Back4App App ID + JS Key
- [ ] AuthContext: `currentUser`, `login()`, `register()`, `logout()`
- [ ] React Router v6 routes + protected route wrapper

### Phase 3 — Pages & Charts
- [ ] Dashboard: category filter pills, Top Movers strip, PriceCardGrid with sparklines
- [ ] Category page: sortable table (new price, used price, 7d delta, mini chart)
- [ ] Component detail: full Recharts price history chart + date range selector + SpecTable + CompatibilityBadges
- [ ] Watchlist page: saved items, alert threshold editing, remove

### Phase 4 — eBay API Integration (when keys available)
- [ ] Register at developer.ebay.com → Production App ID + Client Secret
- [ ] Add `EBAY_CLIENT_ID` + `EBAY_CLIENT_SECRET` in Back4App App Settings → Config
- [ ] Implement OAuth 2.0 client credentials flow in Cloud Code
- [ ] Enable `fetchEbayPrices` job in Back4App Scheduled Jobs dashboard
- [ ] Verify `PriceSnapshot` records appear with `source: "ebay"`

### Phase 5 — Polish & Deploy
- [ ] `netlify.toml` with build command + publish dir + SPA redirect rule
- [ ] Netlify environment variables: `VITE_PARSE_APP_ID`, `VITE_PARSE_JS_KEY`
- [ ] Mobile responsive layout pass (375px breakpoint)
- [ ] Loading skeletons, error boundaries, empty states
- [ ] Final smoke test: seed → dashboard loads → chart renders → auth → watchlist

---

## Environment Variables

```
# Frontend (.env.local)
VITE_PARSE_APP_ID=
VITE_PARSE_JS_KEY=
VITE_PARSE_SERVER_URL=https://parseapi.back4app.com

# Back4App Cloud Code (set in Back4App Dashboard → App Settings → Config)
EBAY_CLIENT_ID=        # Phase 4
EBAY_CLIENT_SECRET=    # Phase 4
```

---

## eBay API Swap-In Checklist
1. Go to https://developer.ebay.com → Create Application → get Production keys
2. Add `EBAY_CLIENT_ID` + `EBAY_CLIENT_SECRET` to Back4App config
3. In Back4App Dashboard → Cloud Code → Scheduled Jobs → enable `fetchEbayPrices`
4. Check Parse Dashboard → PriceSnapshot class for records with `source = "ebay"`

---

## Design System
| Token | Value | Used For |
|---|---|---|
| Background | `slate-900` | Page background |
| Surface | `slate-800` | Cards, panels |
| Border | `slate-700` | Card borders |
| New price | `#3B82F6` (blue-500) | New price line + badges |
| Used price | `#F59E0B` (amber-500) | Used price line + badges |
| Up indicator | `#22C55E` (green-500) | Price increase |
| Down indicator | `#EF4444` (red-500) | Price decrease |
| Text primary | `slate-50` | Headings |
| Text muted | `slate-400` | Labels, metadata |
