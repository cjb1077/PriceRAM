# Workstation Component Tracker — UI Mockups

Rendered mockups for every page. Dark-mode defaults: slate-900 background, blue = new price, amber = used price.

---

## Mockup A — Dashboard ( route: / )

![Mockup A — Dashboard](mockups/screenshots/mockup-a-dashboard.png)


**Layout notes:**
- NavBar: logo left, search center, login/user avatar right
- Category filter bar: sticky below nav, horizontal scroll on mobile
- Top Movers strip: 3 cards, horizontal scroll on mobile
- Category rows: 3 cards per row on desktop, 1 per row on mobile
- Each card: component name, NEW price (blue), USED price (amber), sparkline

---

## Mockup B — Category Page ( route: /category/gpu_nvidia )

![Mockup B — Category Page](mockups/screenshots/mockup-b-category.png)


**Layout notes:**
- Active category pill is highlighted
- Table columns sortable by click on header
- 7d column shows green for positive, red for negative
- Sparkline column uses 30 data points
- Star column: filled star = in watchlist, outline = not saved

---

## Mockup C — Component Detail Page ( route: /component/:id )

![Mockup C — Component Detail](mockups/screenshots/mockup-c-detail.png)


**Layout notes:**
- Back link returns to previous category
- Watchlist star button: "Add to Watchlist" or "Watching" with filled star
- Price history chart: dual line Recharts ComposedChart
- Date range tabs: 7d / 30d / 90d — changes query window
- Specs and Compatibility in 2-column grid on desktop, stacked on mobile
- Compatibility [OK] = green badge, [!!] = amber warning badge

---

## Mockup D — Auth Page ( route: /auth )

![Mockup D — Auth Page](mockups/screenshots/mockup-d-auth.png)


**Layout notes:**
- Centered card on dark background
- Login / Register toggle tabs at top of card
- Error message shown below button in red
- On success: redirect to Dashboard (or to page that triggered login)

---

## Mockup E — Watchlist Page ( route: /watchlist )

![Mockup E — Watchlist](mockups/screenshots/mockup-e-watchlist.png)


**Layout notes:**
- Requires auth — redirects to /auth if not logged in
- Alert threshold is an inline editable number input
- pencil icon ✎ indicates the field is editable
- Remove button destroys the Watchlist Parse record
- Clicking component name navigates to detail page

---

## Mockup F — Mobile Dashboard (375px viewport)

![Mockup F — Mobile](mockups/screenshots/mockup-f-mobile.png)


**Layout notes:**
- Hamburger [≡] opens slide-in nav drawer
- Category filters scroll horizontally
- Top Movers: horizontal swipeable carousel
- Category rows: single column, full width cards
- View All link at bottom of each category section

---

## Color & Typography Reference

| Element | Color | Tailwind Class |
|---|---|---|
| Page background | `#0F172A` | `bg-slate-900` |
| Card surface | `#1E293B` | `bg-slate-800` |
| Card border | `#334155` | `border-slate-700` |
| New price / blue line | `#3B82F6` | `text-blue-500` |
| Used price / amber line | `#F59E0B` | `text-amber-500` |
| Price up | `#22C55E` | `text-green-500` |
| Price down | `#EF4444` | `text-red-500` |
| Primary text | `#F8FAFC` | `text-slate-50` |
| Muted text | `#94A3B8` | `text-slate-400` |
| Primary button | `#3B82F6` | `bg-blue-500` |
| Active filter pill | `#3B82F6` bg + white text | `bg-blue-500 text-white` |
| Inactive filter pill | transparent + slate border | `border-slate-600 text-slate-400` |

**Font:** Inter (system fallback: sans-serif). Headings semi-bold, body regular, prices mono.
