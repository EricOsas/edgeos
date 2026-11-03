# EdgeOS Activity Log

## Done
- 2026-11-02: Rebuilt data layer (build_data.py) — 19 strategies, NT8+MT5
- 2026-11-02: Fixed equity curve — cumulative over last 30 days, no longer flat
- 2026-11-02: Added library filter input + live-monitor row selection
- 2026-11-02: Patched publisher — in-place update (PUT on known slug), skips .git/node_modules, skips already-on-server files
- 2026-11-02: Republished EdgeOS to here.now (mindful-denim-b9ag); removed 8 stray sites
- 2026-11-02: Saved here.now API key to ~/.herenow/credentials (verified via email code flow)
- 2026-11-02: Committed 78f681e — equity curve, filter, publisher fixes

## Done
- 2026-11-02: Refined data-terminal design — tone steps (raised cards), active-press states on rows, accent border on selection
- 2026-11-02: Extended build_data.py with chart_png mapping per strategy + --copy flag; copied 19 chart PNGs into edgeos/charts/
- 2026-11-02: Added per-strategy detail panel (equity curve canvas + chart PNG, metrics table, slide-in from library row click)

## Done
- 2026-11-02: Republished EdgeOS to here.now (mindful-denim-b9ag) with detail panel + chart PNGs
- 2026-11-02: Committed b450d9d + 78f681e to EricOsas/edgeos main; pushed to GitHub
- 2026-11-02: Activity log created at logs/ACTIVITY.md (synced via sync-all.ps1 every 15 min + startup)
- 2026-11-03: Enhanced EdgeOS with api-quantlab/inspo design patterns:
  - Account card KPIs with icons (Total Capital, Today's P&L, Winning Days, Max Drawdown)
  - Capital curve with drawdown shading, MA(5) amber line, peak stars
  - Live monitor with daily/max loss limit + buffer columns (prop-firm style)
  - Detail panel with chart PNG + metrics table
- 2026-11-03: Published enhanced EdgeOS to here.now as keen-mango-7h4k.here.now (region unblocked)
- 2026-11-03: Committed 442e4cf to EricOsas/edgeos main

## Planned
- Add Normalized-Live + Prop-Firms data to live-monitor/prop-firm sections
- RoboQuant design extraction via ChromeDevTools MCP (user fixing MCP first)
- Custom domain/vanity URL for EdgeOS (requires paid here.now plan)

## Lessons Learned
- here.now region-blocked on NG-region local machine; publish from Frankfurt VPS or via here.now skill API key flow
- Never commit secrets — publish-run.bat/publish-out.txt deleted, added to .gitignore
- Equity curve must sum daily PnL changes, not cumulative levels (flat curve fix)
- collectFiles must skip .git/node_modules or publish fails on missing upload targets

## Done
- 2026-11-03: Navigation hierarchy fix — global nav + Strategy Library sub-tabs (commits da7a948, 2c158aa, 75371f4)
- 2026-11-03: Responsive layout at 1440/1024/768/390px; restrained color palette; sidebar hover-expand + pin + mobile drawer
- 2026-11-03: Chart resize lifecycle — ResizeObserver per container + requestAnimationFrame coalescing; charts redraw on section change, sidebar toggle, visibility change
- 2026-11-03: Metric label corrections — TOTAL P&L (was TOTAL CAPITAL), LAST 30 DAYS (was TODAY'S P&L), Live Monitor status pills "Historical"/"Review" (was Active/Paper), buffers marked simulated
- 2026-11-03: Published to keen-mango-7h4k.here.now, commits 38d3adc + c80aaf9 pushed to EricOsas/edgeos main

## Doing
- Settings page implementation
- GitHub Actions data pipeline design (no permanent local service)
- Normalized-Live + Prop-Firms integration (Milestone B+)
