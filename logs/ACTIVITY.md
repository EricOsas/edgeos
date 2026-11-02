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

## Planned
- Add Normalized-Live + Prop-Firms data to live-monitor/prop-firm sections
- RoboQuant design extraction via ChromeDevTools MCP (user fixing MCP first)

## Lessons Learned
- here.now region-blocked on NG-region local machine; publish from Frankfurt VPS or via here.now skill API key flow
- Never commit secrets — publish-run.bat/publish-out.txt deleted, added to .gitignore
- Equity curve must sum daily PnL changes, not cumulative levels (flat curve fix)
- collectFiles must skip .git/node_modules or publish fails on missing upload targets
