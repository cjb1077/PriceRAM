$repo  = "FAU-AI-HootCamp-Summer-2026/week2-cjb1077"
$tmp   = "$env:TEMP\gh-issues"
New-Item -ItemType Directory -Force -Path $tmp | Out-Null

# ── Labels ────────────────────────────────────────────────────────────────────
$labels = @(
  "phase-1,0075ca,Back4App Setup and Seed Data",
  "phase-2,e4e669,React Project Scaffold",
  "phase-3,d93f0b,Shared UI Components",
  "phase-4,0e8a16,Dashboard Page",
  "phase-5,1d76db,Category Page",
  "phase-6,5319e7,Component Detail Page",
  "phase-7,e99695,Watchlist",
  "phase-8,f9d0c4,Auth Page",
  "phase-9,bfd4f2,Polish and Deploy",
  "phase-10,c2e0c6,eBay API Integration"
)

foreach ($l in $labels) {
  $parts = $l -split ","
  Write-Host "Label: $($parts[0])"
  gh label create $parts[0] --color $parts[1] --description $parts[2] --repo $repo 2>$null
}

# ── Helper: write body file and create issue ──────────────────────────────────
function New-Issue($title, $label, $body) {
  $file = "$tmp\$label.md"
  [System.IO.File]::WriteAllText($file, $body, [System.Text.Encoding]::UTF8)
  Write-Host "Issue: $title"
  gh issue create --repo $repo --title $title --label $label --body-file $file
}

# ── Issues ────────────────────────────────────────────────────────────────────
New-Issue "Phase 1 - Back4App Setup and Seed Data" "phase-1" @"
## Back4App Setup and Seed Data

- [ ] **Step 1** - Create Back4App app, copy App ID, JS Key, Master Key
- [ ] **Step 2** - Define 3 Parse classes in dashboard: ``Component``, ``PriceSnapshot``, ``Watchlist`` (fields/types only)
- [ ] **Step 3** - Write Cloud Code: ``seedDatabase`` function (30 components + 90 days of mock price snapshots)
- [ ] **Step 4** - Write Cloud Code: ``getComponents``, ``getPriceHistory``, ``getLatestPrices`` query functions
- [ ] **Step 5** - Write mock drift scheduled job ``fetchPricesMock`` (daily +/-3% random walk)
- [ ] **Step 6** - Run ``seedDatabase`` via Back4App dashboard, verify data in Parse Data Browser

**Checkpoint:** All 3 classes populated, ~30 components visible, price history present.
"@

New-Issue "Phase 2 - React Project Scaffold" "phase-2" @"
## React Project Scaffold

- [ ] **Step 7** - ``npm create vite@latest`` with React + TypeScript template
- [ ] **Step 8** - Install deps: ``tailwindcss``, ``shadcn/ui``, ``parse``, ``react-router-dom``, ``recharts``
- [ ] **Step 9** - Create ``.env.local`` with ``VITE_PARSE_APP_ID``, ``VITE_PARSE_JS_KEY``, ``VITE_PARSE_SERVER_URL``
- [ ] **Step 10** - Initialize Parse SDK in ``main.tsx``, verify connection via browser console
- [ ] **Step 11** - Build ``AuthContext`` with ``currentUser``, ``login()``, ``register()``, ``logout()``
- [ ] **Step 12** - Set up React Router v6 routes and ``ProtectedRoute`` wrapper

**Checkpoint:** App loads, Parse connected, login/logout functional, protected routes redirect correctly.
"@

New-Issue "Phase 3 - Shared UI Components" "phase-3" @"
## Shared UI Components

- [ ] **Step 13** - Build ``NavBar`` (logo left, search stub center, login/user avatar right)
- [ ] **Step 14** - Build ``PriceCard`` (name, NEW price blue, USED price amber, % badge, sparkline)
- [ ] **Step 15** - Build ``Sparkline`` sub-component (inline SVG, accepts array of price points)
- [ ] **Step 16** - Build ``CategoryFilter`` pill bar wired to local state

**Checkpoint:** Components render correctly in isolation with hardcoded mock props.
"@

New-Issue "Phase 4 - Dashboard Page" "phase-4" @"
## Dashboard Page

- [ ] **Step 17** - Call ``getLatestPrices`` and render ``PriceCardGrid`` grouped by category
- [ ] **Step 18** - Wire ``CategoryFilter`` pills to filter the grid client-side
- [ ] **Step 19** - Build ``TopMovers`` strip showing top 3 by absolute 7-day % change

**Checkpoint:** Dashboard loads with real data, category filter works, Top Movers strip shows correctly.
"@

New-Issue "Phase 5 - Category Page" "phase-5" @"
## Category Page

- [ ] **Step 20** - Call ``getComponents`` with category param and render sortable data table
- [ ] **Step 21** - Add sort by column header click (NEW price, USED price, 7d delta, name)
- [ ] **Step 22** - Add inline mini sparkline per row (30-day price history)

**Checkpoint:** Category page loads filtered components, table sorts correctly, sparklines render.
"@

New-Issue "Phase 6 - Component Detail Page" "phase-6" @"
## Component Detail Page

- [ ] **Step 23** - Call ``getComponents`` by ID and render hero section (name, tags, compat badges)
- [ ] **Step 24** - Call ``getPriceHistory`` and render Recharts ``ComposedChart`` (blue solid = NEW, amber dashed = USED)
- [ ] **Step 25** - Wire date range tabs (7d / 30d / 90d) to re-call ``getPriceHistory`` with ``days`` param
- [ ] **Step 26** - Render ``SpecTable`` and ``CompatibilityBadges`` from component data

**Checkpoint:** Detail page chart, date range, specs, and compat badges all functional.
"@

New-Issue "Phase 7 - Watchlist" "phase-7" @"
## Watchlist

- [ ] **Step 27** - Add ``WatchlistButton`` to Component Detail (auth-gated, creates/destroys Watchlist Parse record)
- [ ] **Step 28** - Build Watchlist page: query current user records, show current price per item
- [ ] **Step 29** - Add inline alert threshold input that saves ``alertThreshold`` on the Watchlist record

**Checkpoint:** Star button toggles, Watchlist page shows saved items, threshold saves to DB.
"@

New-Issue "Phase 8 - Auth Page" "phase-8" @"
## Auth Page

- [ ] **Step 30** - Build Login / Register tab UI wired to ``AuthContext.login()`` / ``AuthContext.register()``
- [ ] **Step 31** - Show inline error state on failed login (wrong credentials, email already taken, etc.)
- [ ] **Step 32** - Redirect to originating page after successful auth, or Dashboard if no prior page

**Checkpoint:** Full auth flow works: register, login, error display, redirect all functional.
"@

New-Issue "Phase 9 - Polish and Deploy" "phase-9" @"
## Polish and Deploy

- [ ] **Step 33** - Add loading skeletons for all data-fetching states (cards, table rows, chart)
- [ ] **Step 34** - Add error boundaries and empty states (no results, network error, unauthenticated)
- [ ] **Step 35** - Mobile responsive pass at 375px (filter bar scrolls, single-column cards, nav collapses)
- [ ] **Step 36** - Create ``netlify.toml`` (build command, publish dir, SPA redirect rule)
- [ ] **Step 37** - Add ``VITE_PARSE_APP_ID`` and ``VITE_PARSE_JS_KEY`` to Netlify environment variables
- [ ] **Step 38** - Push to GitHub, Netlify auto-deploys, smoke test all pages on live URL

**Checkpoint:** App live on Netlify, all pages load, mobile layout correct, no console errors.
"@

New-Issue "Phase 10 - eBay API Integration" "phase-10" @"
## eBay API Integration

> Complete this phase once eBay Developer keys are available.

- [ ] **Step 39** - Register at developer.ebay.com and get Production App ID + Client Secret
- [ ] **Step 40** - Add ``EBAY_CLIENT_ID`` and ``EBAY_CLIENT_SECRET`` to Back4App App Settings > Config
- [ ] **Step 41** - Implement ``fetchEbayPrices`` Cloud Code (OAuth2 client credentials + Browse API item search)
- [ ] **Step 42** - Enable ``fetchEbayPrices`` scheduled job in Back4App dashboard, disable ``fetchPricesMock``
- [ ] **Step 43** - Verify PriceSnapshot records appear with ``source: ebay`` in Parse Data Browser

**Checkpoint:** Real eBay prices flowing into DB daily, charts reflect live market data.
"@

# ── Project Board ──────────────────────────────────────────────────────────────
Write-Host ""
Write-Host "Creating GitHub Project..."
$projectOut = gh project create --owner cjb1077 --title "Workstation Component Tracker" 2>&1
Write-Host $projectOut

Write-Host ""
Write-Host "Done! Issues: https://github.com/$repo/issues"
