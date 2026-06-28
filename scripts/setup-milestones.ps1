$repo = "FAU-AI-HootCamp-Summer-2026/week2-cjb1077"

# Phase -> milestone title + description + issue number
$phases = @(
  @{ num=1;  title="Phase 1 - Back4App Setup";       desc="Create Back4App app, define Parse classes, seed mock data and Cloud Code functions."; issue=1 },
  @{ num=2;  title="Phase 2 - React Scaffold";        desc="Vite + React + TypeScript project, Parse SDK, AuthContext, React Router v6."; issue=2 },
  @{ num=3;  title="Phase 3 - Shared UI Components";  desc="NavBar, PriceCard, Sparkline, CategoryFilter pill bar."; issue=3 },
  @{ num=4;  title="Phase 4 - Dashboard Page";        desc="Price card grid grouped by category, TopMovers strip, category filter."; issue=4 },
  @{ num=5;  title="Phase 5 - Category Page";         desc="Sortable component table with inline sparklines per row."; issue=5 },
  @{ num=6;  title="Phase 6 - Component Detail";      desc="Hero section, Recharts price history chart, spec table, compat badges."; issue=6 },
  @{ num=7;  title="Phase 7 - Watchlist";             desc="WatchlistButton, Watchlist page, alert threshold input."; issue=7 },
  @{ num=8;  title="Phase 8 - Auth Page";             desc="Login/Register tabs, error state, redirect after auth."; issue=8 },
  @{ num=9;  title="Phase 9 - Polish and Deploy";     desc="Skeletons, error states, mobile responsive, Netlify deploy."; issue=9 },
  @{ num=10; title="Phase 10 - eBay API";             desc="eBay Browse API integration replacing mock price data."; issue=10 }
)

foreach ($p in $phases) {
  Write-Host "Creating milestone: $($p.title)"

  $body = @{ title=$p.title; description=$p.desc; state="open" } | ConvertTo-Json
  $result = $body | gh api --method POST "repos/$repo/milestones" --input - | ConvertFrom-Json
  $milestoneNumber = $result.number

  Write-Host "  -> Milestone #$milestoneNumber created. Assigning to issue #$($p.issue)..."
  $patch = @{ milestone=$milestoneNumber } | ConvertTo-Json
  $patch | gh api --method PATCH "repos/$repo/issues/$($p.issue)" --input - | Out-Null
  Write-Host "  -> Done."
}

Write-Host ""
Write-Host "All milestones created and assigned."
Write-Host "View at: https://github.com/$repo/milestones"
