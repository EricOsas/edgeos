# RoboQuant showcase port — running journal, 2026-12-08

Living journal for the full 1:1 port of RoboQuant's strategy Showcase tab into EdgeOS. Updated at every batch boundary. Newest entry first.

## 2026-12-19 — batch 3 (Prop Firm) integrated and pushed (`19967c8`, `feat/roboquant-port-v2`)
- Two subagents: 3a = controls + simulation engine (`logs/batch3a/`), 3b = results renderer/visuals (`logs/batch3b/`). Reference: RoboQuant live tab offline for both → 3a used static `logs/agent1/roboquant/prop.txt` (2026-12-08 capture), 3b the same static capture; both marked not live-measured. No auth/account/plan touched.
- 3a (`@@BEFORE <div class="prop-controls">`): Challenge Rules (firm/product/size/time limit/target/daily/total), Simulation model & challenge conditions (method, min days, consistency, daily behavior, forgiven days, max loss per position, trailing, phase 2), Position Sizing (multiplier, custom, phase 2), `#prop3a-run` + status/footer. Engine: deterministic block bootstrap (contiguous 5-calendar-day blocks with replacement) over recorded `daily_activity` net P&L, expanded to calendar days with $0 fill; rules evaluated at daily close only; emits `edgeos-prop3a-result` CustomEvent + `window.__prop3aResult()`; reuses `PROP_PRESETS`, `STATE`, `loadStrategyTrades`, `detailSeries`.
- 3b (`@@REPLACE` on the `#prop-provenance` line): `#prop3b-empty`/`#prop3b-content` split, verdict chip + reason, honest firm-ranking unavailable state, Simulated Pass Rate, Historical Pass Rate, Why Challenges Fail split bar + rows, challenge equity paths canvas with All|Passed|Breached|Timed out chips + stat strip + outcome counts, Historical Timeline heatmap, provenance list.
- Integration: `logs/integrate-batch3.cjs` (handles both `@@BEFORE` and `@@REPLACE`, strips leading HTML comment, splices JS before `\n  load();\n})();`, appends CSS, bumps `?v=`). Result `19967c8`: `css/app.css +187`, `index.html 168`, `js/app.js +1457`; tokens js `bb5ffd3dc49c`, css `e97fb09f1bad`, html `cba0503e4280`.
- Verification: `logs/verify-batch3.cjs` failCount=0 Chrome 150 and Chromium 101 across NQ + Gold X9 × 1440/390 × light/dark; batch 1/2 verifiers unchanged pass; `node --check js/app.js` pass; Node tests 279/279. Evidence `logs/evidence/batch3-{chrome150,chromium101}.json`, `logs/evidence/batch3-shots/` (8 PNG).
- Findings worth owner attention: (1) NQ under FTMO 2-Step $100K yields 0.0% simulated pass / 99.8% timeout — recorded net P&L is too small against a 10% target, so the tab reads as "impossible" for that strategy; (2) Gold X9 recorded `daily_activity` sums to ~$85.1M (top day $2.56M) so it passes 93.4% with $4.6M max equity — data used as-is, not clamped. Both are honest engine outputs from EdgeOS data, not port bugs.
- Dead end: batch 3a's first subagent session lost `findings.md`/`notes.md`/`selfcheck.cjs` to server restarts; a resumed session regenerated them, but its selfcheck patches a clean `git show HEAD:` base, so the integrated worktree was verified independently by `logs/verify-batch3.cjs` instead of trusting the subagent selfcheck.

## 2026-12-19 — reconciled with origin/main `84b64dc` (merge `a84182e`)
- `git fetch origin` showed origin/main advanced from base `4a8ca0f` to `84b64dc` (10 docs-only commits: AGENTS.md delivery/reconciliation rule, master spec, product journal, project index/state/roadmap, changelog, historical account-publication boundary). No runtime files touched remotely.
- Merged origin/main into feat/roboquant-port-v2 (`a84182e`), one conflict in `docs/CHANGELOG.md` resolved keeping remote entries first then port batch 2/1 entries. Runtime files unchanged vs `bf1f1c9`; `node --check js/app.js` pass. Fast-forward push to remote feature branch only; no main push/merge/deploy.
- Same docs-only merge applied to `feat/analytics-handout` (`d5072ba`), push fast-forward; remote note says Workstream B stays a preserved prototype (BOOK-01 #70), not accepted runtime.

## 2026-12-19 — batch 2 (Chart + Risk) integrated and pushed (`bf1f1c9`, `feat/roboquant-port-v2`)
- Reference: batch 2a Chart subagent used static `logs/agent1/roboquant/chart.txt` + live notes (its RoboQuant tab vanished mid-run, marked not live-measured). Batch 2b Risk subagent derived formulas/tooltips from publicly fetchable RoboQuant production JS chunks (`rq-951.js` module 69780 tooltips, `rq-4497.js` risk stats `x`, Monte Carlo `k`, costs `nu`). Live tab offline. No auth/account/plan touched.
- Chart (2a): EdgeOS has no OHLC bars/prices -> keeps reference frame (roll line, Fit/fullscreen toolbar, readout line, pager, `-1W -1D +1D +1W Go`, lazy notice, attribution slot); plots recorded completed-trade net P&L on exit timestamps; OHLC readout/candles/price markers/rolls/CME credit render explicit unavailable states.
- Risk (2b): adds `#detail-risk-costs` commission line, Advanced Risk Metrics grid (`#detail-rk-ror`, `#detail-rk-ev`, `#detail-rk-kelly`, `#detail-rk-payoff` + `RK_HELP`), `#detail-rk-dd95`, Monte Carlo block (`reshuffle`/`bootstrap` toggle `#detail-mc-mode`, Sims `#detail-mc-sims` 100-20000, Seed `#detail-mc-seed2` default 41729, Run `#detail-mc-run2`, `#detail-mc-result-grid`, `#detail-mc-chart`). MC engine replicates bundle module 16554 (LCG `1664525*state+0x3c6ef35f`, Fenwick w/o replacement, CDF w/ replacement, 140 steps), USD from zero baseline; percent RoR/return/% DD unavailable; fixed `# RoboQuant showcase port — running journal, 2026-12-08

Living journal for the full 1:1 port of RoboQuant's strategy Showcase tab into EdgeOS. Updated at every batch boundary. Newest entry first.

-on-percent bug (tracks `medianMaxDdUsd`), signed USD range, blue original-strategy legend path; old `#detail-mc-detail` kept hidden so load-time listener attaches.
- Integration: `logs/integrate-batch2.cjs` appended both patches before `load();` and both CSS, bumped `?v=`. Tokens js `61c4b2db7ed4`, css `6c35e1d5903b`, html `ffd36b697dc0`.
- Verification: subagent selfchecks 0 failures (2a 28/28x4 NQ + 12/12x4 GoldX9; 2b 45/45x4 NQ + 8/8x4 GoldX9); integrated `logs/verify-batch2.cjs` failCount=0 Chrome 150 + Chromium 101; `logs/verify-batch1-v2.cjs` re-run failCount=0 both; `node --test tests/*.test.mjs` 279/279; evidence `logs/evidence/batch2-{chrome150,chromium101}.json` + shots. Observed NQ: commission -$2999.68, EV $11, Kelly 10.0%, Payoff 0.14, boot median +$7830 range -$7870..+$21360 P(profit) 81% maxDD $7246.
- Dead ends: Chromium 101 repo detail suite fails on Playwright 1.65 `Element.checkVisibility` -> locator-free verifier with init shim; `tools.browse` pair-offline -> only in-app browser reaches authenticated RoboQuant tabs.
- Next: batch 3a/3b Prop Firm subagents.

## 2026-12-19 — batch 1 redo integrated and pushed (`2a7373c`, `feat/roboquant-port-v2`)
- Live reference re-read directly by subagents 1a-v2/1b-v2 on tab `tab_00817995`/`tab_422a80c5` (RoboQuant Showcase v1, ET Noise-Band run). Older `results.txt` capture is stale; live Results now has roll notice, 7-cell top grid with sublines, recent-trades list, 12-cell all-metrics, commission, recovery/DD periods, excursions/Alpha-Beta/bootstrap/regime unavailable rows, Win/Loss share bar, 12-bin return distribution, monthly heat, period table.
- Integration: assistant applied `logs/batch1a-v2/{patch.html,patch.js,patch.css}` and `logs/batch1b-v2/` H2/H3/H4 + J1/J2/J5 on top of old port. Overlap resolution: 1a-v2 owns Win/Loss (`#detail-wl`); dropped 1b-v2 H1/H5/J3/J4 and dead `#detail-winloss*` CSS.
- Verification: `logs/verify-batch1-v2.cjs` failCount=0 Chrome 150 + Chromium 101 (1440/390, light/dark, with-trades + no-trades); evidence JSON + 12 screenshots under `logs/evidence/`; `node --check js/app.js` pass.
- Commit `2a7373c` pushed to remote branch `feat/roboquant-port-v2` (no merge, no main push, no deploy). Tokens app.js `370f06eed3a1`, app.css `db4458d05550`.
- Next: batch 2a (Chart) + 2b (Risk) subagents launched 2026-12-19; 3a/3b Prop Firm after that.

## Batch plan (owner-directed, two subagents at a time)

| Batch | Scope | State |
| --- | --- | --- |
| 1a | Results: stat grid, equity/DD stacked chart, drawdown periods, MAE/MFE excursions, Alpha/Beta, Bootstrap CIs, Trend Regime Breakdown, Win/Loss split bar | patch complete; integration running (`ses_dab1e7910ffeCenA40gPP7jGUr`) |
| 1b | Results: Trade Return Distribution, Monthly Returns, Net P&L by period | patch complete + live visual parity closed (`ses_dab1e790cffe4af2X8LGtSH1mZ`, no further work needed) |
| 2a | Chart tab framework: canvas, crosshair, OHLC readout, Fit, fullscreen, CME attribution, trade markers, lazy-window notice | not started |
| 2b | Risk tab: full Monte Carlo port (RoboQuant paywalls the paths) + Advanced Risk Metrics | not started |
| 3a | Prop Firm: Challenge Rules → simulation model → position sizing → Best prop firm (up to Simulated pass-rate card) | not started |
| 3b | Prop Firm: Simulated Pass Rate → Historical Pass Rate → Why Challenges Fail → Challenge equity paths → Historical Timeline | not started |

Owner rules carried into every batch: no fabricated analytics/curves/trades/metrics; unavailable data gets an explicit unavailable state; presentation must match-or-beat RoboQuant; single writer (me) applies all runtime edits; subagents write only under their own `logs/batchNx/`.

## 2026-12-11 (batch 1 shipped) — Results tab fully ported, verified on both engines, pushed

Batch 1a + 1b are in the tree. Commit `d1ec2b3`, fast-forwarded onto `origin/main` (`eacfb85..d1ec2b3`).

### What landed
- **1a:** commission line (`#detail-commission`), 5-cell ratios (`#detail-ratios`), `#detail-basis` `Daily | Per trade` toggle wired through `detailBasisSeries` / `detailBasisKey` (both chart cache keys include the basis), 7-column drawdown-period table with 4-cell summary + pager, bootstrap CIs with the source header shape `Metric | Recorded | Low (2.5%) | Median | High (97.5%)`, and three unavailable cards (`#detail-excursions`, `#detail-alpha-beta`, `#detail-regime`) that each name the missing input. Win/loss is a stacked percentage bar (`renderWinLossSplit`), not a ring — the reference DOM is `div` segments with inline percentages.
- **1b:** `#detail-trade-return` (12 bins), `#detail-monthly` rebuilt (14 columns, sticky first cell), `#detail-period` (5 modes, shared total). Old `#detail-monthly` markup replaced in place; the block order matches the reference.
- **Hook:** `renderDetailResultsExtras(strategy)` runs right after `renderDetailResultsSections(strategy)` inside `renderDetailMetrics` (line ~6947 at apply time), so 1a extras and 1b replacement do not fight.

### Verification actually run
- `node --check js/app.js` PASS; duplicate ids none; no `ring` or batch-provenance leftovers in runtime files.
- Chrome 150 `150.0.7871.24`: `tests/strategy-detail-browser.js` via `logs/run-detail.cjs` → **18 passed / 0 failed** (`logs/evidence/batch1-150/detail-chrome150.json`); `logs/verify-batch1.cjs` → 4/4 profiles, 0 fails.
- Chromium 101 `101.0.4950.0`: `logs/verify-batch1.cjs` → 4/4 profiles, 0 fails, identical numbers.
- Both widths/themes: `documentElement.scrollWidth` equals `innerWidth` at 1440 and 390; 12 bins; 7×14 monthly; `position: sticky`; `border-radius: 0px`; heat alpha `0.212 / 0.193 / 0.328`; modes 688 / 688 / 333 / 7 / 5 with single total `+$7,260.32`; 5 ratio cells; 5 DD rows; 5 interval rows; 5 tabs; Close within 60px of card edge; `#detail-variant` present.
- Screenshots for visual review: `logs/evidence/batch1-shots/` (desktop light/dark, phone light/dark, results + full card).

### Dead end recorded
- **Repo suite cannot run on Chromium 101 at all.** Playwright `1.65.0-alpha-2026-10-30` element-state calls `Element.checkVisibility` (Chrome 105+) from its own isolated world; a main-world `addInitScript` shim is invisible there, so every `isVisible`/`locator.click` throws. The first Chromium 101 attempt reported 0/18 and 4/4 thrown for that reason. `logs/verify-batch1.cjs` was rewritten to use `waitForFunction` + DOM `.click()` + plain `evaluate`, which is world-independent and passes. Future 101 runs must stay locator-free.

### Next
- Batch 2a (Chart framework) and 2b (Risk Monte Carlo), then 3a/3b (Prop Firm halves). Reference text already captured in `logs/agent1/roboquant/{chart,risk,prop}.txt`.

## 2026-12-11 (later) — batch 1b live visual parity closed; second proxy outage; batch 1 integration restarted

Second 9router outage in the same session. Nothing lost again: both patches were already complete on disk and **no runtime file had been edited yet** (`git status index.html js/app.js css/app.css` empty), so there was no half-applied edit to reconcile. The integration subagent was resumed on its original session ID `ses_dab1e7910ffeCenA40gPP7jGUr` with the same brief; batch 1b was **not** relaunched because its deliverable was finished.

### What closed the 1b gap (previously "blocked": no live visual pass)
Read the authenticated tab `tab_857bd6f2-284e-41b6-a1be-75cd67c5f4ab` directly (`Showcase v1` → Results) using computed styles instead of screenshots, after re-running the run-selection recipe. Results written to `logs/batch1b/roboquant-visual-check.md`:

- **Monthly Returns heat is a continuous alpha ramp, not fixed steps.** `rgba(0,200,83,a)` positive, `rgba(255,61,0,a)` negative, `a = 0.15 + 0.6*|v|/maxAbs(table)` capped at 0.75, square cells (`border-radius: 0px`). Fitted against observed cells: +2.9→0.20, +7.1→0.275, +10.2→0.33, +14.9→0.416, +19.3→0.494, +21.4→0.53, +24.9→0.592, +28.4→0.655, +33.9→0.75; −0.3→0.157, −1.1→0.17, −3.3→0.208. Constant slope ≈0.0178 per point. Year-total cells carry the same ramp.
- **Trade Return Distribution histogram uses 12 slots, not 15.** Bars are `div`s (not SVG rects, not canvas), flat `rgba(...,0.7)` alpha, one `<svg>` for the axis layer only. Axis labels are the **domain bounds** (`-0.27%`, `0%`, `0.48%`), not round ticks.
- Corrections handed to the integration subagent: 15 bins → 12; 4-step heat thresholds → the ramp above, colours bound to theme tokens.

### Dead end recorded
`tools.browse.status` reports `paired-offline` with zero tabs while the desktop-app browser (`tools.browser.*`, tab IDs above) is fully alive. The two browser surfaces are independent; only `tools.browser` reaches the authenticated RoboQuant session. Do not retry the browse relay for this work.

### Verified this entry
- `git rev-parse --abbrev-ref HEAD` → `fix/accent-ring-mobile-meta`, HEAD `eacfb85`.
- Static server restarted (`node logs/edgeos-serve.cjs`, PID 15272); `http://127.0.0.1:8162/index.html` → 200.
- All six `logs/batch1a/` files present; all six `logs/batch1b/` files present including the new `roboquant-visual-check.md`.
- Admin thread tab alive at `https://chatgpt.com/c/6b165ea5-8e1c-83e9-8a68-3377acdb22bd` (`tab_de58f846-99fb-4925-8cc3-f0485787d7d3`), composer present and empty — admin report will be sent after batch 1 is pushed.

### Not verified yet
- Batch 1 integration: no runtime edit applied at the time of this entry. 390/1440 layout, both themes and the new cache tokens remain unobserved.

## 2026-12-11 — outage recovery: proxy off, server restarted, both agents resumed with drafts intact

Both batch-1 subagents died with `ECONNREFUSED` when the 9router proxy dropped and the environment restarted. Progress was **not** lost:

- `logs/batch1a/` — `findings.md` (14,661 B), `patch.html` (5,366 B), `patch.js` (19,525 B), `patch.css` (3,696 B), `selfcheck.cjs` (3,540 B). Missing: `notes.md`.
- `logs/batch1b/` — `patch.html` (4,433 B), `patch.js` (28,079 B), `patch.css` (3,884 B). Missing: `findings.md`, `notes.md`.

Recovery steps taken:
- Restarted the EdgeOS static server. The previous one died with the session; new script `logs/edgeos-serve.cjs` (stdlib `http` + `fs`, `.json`/`.js`/`.css` MIME, `Cache-Control: no-store`, 127.0.0.1:8162, path traversal refused). Verified `http://127.0.0.1:8162/index.html` → 200, 86,245 bytes.
- RoboQuant tab `tab_4432fe6f-a3ab-48f9-ac03-d4806bc3d967` had fallen back to the "Welcome / Choose Your Plan" gate. Recovered by re-navigating to the strategy URL and re-running the run-selection recipe; now on `Showcase v1` → Results (4,469 chars).
- Tab `tab_857bd6f2-284e-41b6-a1be-75cd67c5f4ab` survived untouched, still logged in on Results (4,732 chars). Owner also opened the site manually in agent 1b's preview sidebar.
- Both subagents resumed **on their existing session IDs** (`ses_dab1e7910ffeCenA40gPP7jGUr`, `ses_dab1e790cffe4af2X8LGtSH1mZ`) with instructions to read their own drafts first and only finish the gaps, so no analysis is repeated.

Recorded for later: RoboQuant falls back to the plan-gate welcome screen when a tab is left idle across a restart; the strategy URL alone does not restore the run — the `Backtest` → `Showcase v1` → `Results` recipe does.



## 2026-12-08 — reference capture complete (Results, Chart, Risk, Prop Firm)

Captured live from the authenticated tab `tab_ad58c5e9-c090-4caf-81d8-558febd0205a` at
`https://roboquant.dev/dashboard?section=strategies&strategyId=962787bd-5cab-4104-8a84-70121b6efb93` (run `Showcase v1`, `backtestId=e6f0b11a-cf28-4f46-beb3-371b6eda3c84`).

Reference files:
- `results.txt` — full Results tab text, every label/column/caption
- `chart.txt` — Chart tab structure (single 721×500 canvas, Fit + fullscreen, OHLC readout, CME credit, 51-of-986 lazy window)
- `risk.txt` — Advanced Risk Metrics + gated Monte Carlo sample box
- `prop.txt` — full Prop Firm surface, ~6k chars, all controls and captions

Navigation recipe that works (the deep link alone does **not** restore the run):
1. Load `?section=strategies&strategyId=…`
2. Click the `Backtest` top tab
3. Click the row whose label span is exactly `Showcase v1` (its parent row, not the span)
4. Wait for body text > 3000 chars; then the `Results / Chart / Trades / Risk / Prop Firm` tablist exists
5. Click a tab and read `document.body.innerText`

Two authenticated tabs were pre-navigated to Results and handed one each to the batch-1 subagents so they never contend for a tab.

### Attempts and dead ends (recorded so they are not repeated)

- **Browser `fetch` to a local capture server fails.** `https://roboquant.dev` → `http://127.0.0.1:8163` throws `TypeError: Failed to fetch` even with CORS and `Access-Control-Allow-Private-Network: true`. Chrome 150 blocks the public→private request. Capture server deleted; text is read directly via `tools.browser.evaluate` instead.
- **Large `evaluate` returns get truncated in my context.** A full `document.body.innerText` return (~4.8 kB) is indexed and only best-matching fragments are shown. Reading in ~1600-char slices works and preserves whole text.
- **`tools.browser.screenshot` inside `execute` inlines a base64 image** and consumed a very large amount of context for one Chart-tab view. Screenshots are now left to subagents (their context) or taken only when strictly needed.
- **Desktop Chrome profile is not usable for a second session.** `%LOCALAPPDATA%\Google\Chrome\User Data\Default` is empty and no `chrome.exe` process runs; the authenticated session lives only in the desktop-app browser. Subagents therefore must use the given tab IDs, not launch their own browser.

### Verified
- RoboQuant Results tab text, Chart tab structure, Risk tab text, Prop Firm tab text read directly, 2026-12-08.
- EdgeOS local server `http://127.0.0.1:8162/index.html` responds 200 (86,330 bytes).
- Both batch-1 subagents running against live RoboQuant tabs `tab_4432fe6f-a3ab-48f9-ac03-d4806bc3d967` and `tab_857bd6f2-284e-41b6-a1be-75cd67c5f4ab`.

### Not verified yet
- Any EdgeOS implementation for batch 1. No runtime file has been edited in this port yet.
- EdgeOS's current Results content has not been diffed section-by-section against the reference; the subagents own that diff.
