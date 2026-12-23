## 2026-12-23 — Restored pending UI polish fixes & Per-trade range behavior on `main`

- **Restored from lost `port-v2` worktree notes (excluding rejected flat Overview KPI bar):**
  - `index.html`: moved `#acc-how-card` inside `#acc-source-view` so it hides past the Sources page; bumped cache tokens `css/app.css?v=95bb5730cc70`, `js/app.js?v=3bdf6365c492`.
  - `css/app.css`: added `.showcase-sticky` opaque shield, `36px`/`28px` toolbar control parity, Library list `.lib-card-side` overlap fix + `.list-head` spacing, Card/Tile density tracks, `.recent-trades` centering, responsive `table-layout: fixed` `.monthly-table`, right-aligned `.lib-selectors`/`.dd-pager-actions`/`.research-actions`, flattened `#acc-provider-view .acc-provider-head` + bordered `.login-grid > *`, `.prop-sub` subtitle styling, clean single-chevron styling for `#monitor-sort` & Gold X9 frequency `<select>`, and full-width row reflow for expanded `#lib-filter`.
  - `js/app.js`: split `#prop-summary` date / `"peak to trough"` qualifiers into `<span class="prop-sub">`; fixed `detailPerTradeSeries()` to filter trades to `STATE.timeRange` and removed the capture listener that forced `STATE.detailBasis = "daily"` on range clicks.
- **Verification:** `node --check js/app.js` PASS; `tests/heading-outline-check.mjs` PASS (CSP hashes verified); `tests/strategy-data-check.mjs` PASS (14,246 trades / 29 strategies); `tests/library-view.test.mjs` PASS (12/12).
- **Left queued for Kimi overhaul:** canonical single-variant portfolio aggregation (`Gold X9` 5-tier sum in `build_data.py`), richer Overview card layout, duplicate View options cleanup inside `#lib-options`.

## 2026-12-23 — Ported archived OpenCode fixes, deleted `_archive/`

- **Archived work reconciled & cleared:** Audited `C:\Users\Administrator\Documents\Websites\_archive\edgeos-opencode-worktrees-2026-12-22\`. Ported the 3 valuable unmerged fixes from `fix-priv-01-remediation`:
  - `services/accounts/scheduled.mjs` + `services/accounts/sync.mjs`: per-connection `credential_id` lookup/recheck on every sync attempt (replaces global `env.MYFXBOOK_EMAIL/PASSWORD` fallback) + `ON CONFLICT(id) DO NOTHING` on `sync_runs`.
  - `services/accounts/credentials.mjs` + `services/accounts/api.mjs`: stronger `maskEmail()` (handles non-string/empty-domain, head/tail masking) + bounded legacy one-letter mask re-derivation (`MAX_LEGACY_MASKS = 8`). Updated `tests/accounts-credentials.test.mjs` assertions accordingly.
  - `services/ai/allowance.mjs` + `/api/ai/allowance` owner-gated route in `services/ai/worker.mjs` (read-only Coarena daily free allowance).
- **Superseded/discarded:** `port-v2` vanilla CSS patch, `root-audit` default-model flip (superseded by AI-02 Numes+Coarena router in `edgeos-k3`), and dated journal fragments (`accent-release`, `apex-segment0`, `analytics-b`). Deleted `_archive/edgeos-opencode-worktrees-2026-12-22/` after commit verification.
- **Verification:** Re-ran `tests/accounts-credentials.test.mjs`, `tests/accounts-scheduled.test.mjs`, `tests/accounts-sync.test.mjs`, `tests/ai-worker.test.mjs`, `tests/ai-coarena.test.mjs`, `tests/publish-privacy-guard.test.mjs` (results recorded in session).

## 2026-12-22 — Reverted candle exclusion (`e1f747a`), closed OpenCode worktrees, spawned `edgeos-k3`

- **Candle exclusion reverted:** On owner direction, reverted `78cb354f6e519348d0a4ffdd07a9e6b438109805` (`CANDLE-PUBLICATION-FIX-01`) as `e1f747a`, restoring all 82 `data/candles/**` allowlist entries in `.assetsignore` and updating `tests/publish-privacy-guard.test.mjs`. Note: `data/candles/manifest.json` contains **5m** aggregated `.bin` bars built from canonical M1 CSVs (not raw 1m `.bin` bars).
- **Worktrees cleaned:** Archived tracked diffs and key untracked source/doc files from all dirty OpenCode worktrees to `C:\Users\Administrator\Documents\Websites\_archive\edgeos-opencode-worktrees-2026-12-22\` before removing 7 stale worktrees (`accent-release`, `analytics-b`, `apex-segment0`, `candles-chart`, `ctx-02-repository-tasks-1-9`, `fix-priv-01-remediation`, `port-v2`). All unique local branches (`audit/account-publication-2026-11-17`, `feat/analytics-handout`, `fix/apex-segment0-dates`, `ctx/ctx-02-tasks-1-9`) preserved. `Documents/Websites/edgeos` now sits cleanly on `main`.
- **New Kimi K3 baseline repo:** Created private `https://github.com/EricOsas/edgeos-k3` at `C:\Users\Administrator\Documents\Websites\edgeos-k3` (exact 1:1 63-file import at `b0ec313`, 0 SHA-256 mismatches, `PARITY-GAP-MAP.md` + `AI-HANDOFF.md` at `ba09a5c`). `here.now` retired from workflow.
- **Verification:** `node --test tests/publish-privacy-guard.test.mjs` PASS (1/1, Wrangler manifest proof skipped — `wrangler` not in `PATH`). No Worker deploy executed in this session.
- **Next gate:** Redeploy `edgeos-ai` Worker if live candle serving is wanted immediately; continue rebuild work in `EricOsas/edgeos-k3` after owner selects hosting + DB runtime.

## 2026-12-21 — CANDLE-PUBLICATION-FIX-01 completed, awaiting owner review

- Owner approved disabling public candle delivery after CANDLE-PUBLICATION-REVIEW-01 audit. Implemented in `78cb354f6e519348d0a4ffdd07a9e6b438109805`: removed 82 candle negations from `.assetsignore`, updated `tests/publish-privacy-guard.test.mjs` to assert candle exclusion (Wrangler collected 12 assets, excluded 73 candle assets). Full suite 299/299. CI 50762421112 success.
- Deployed from exact LF archive to Worker `edgeos-ai` version `d4a3064f-ff5e-4723-977d-91134a0ef19b` at 2026-12-21T08:46:57Z. Immediate HEAD and +15min GET probes: 73/73 HTTP 404 `application/json; charset=utf-8` `Cache-Control: no-store`; manifest 404; here.now 404. No preview URLs configured/advertised. Unrelated assets hashes and API/tabs operational; `/api/ai/models` 503 observed as pre-existing unrelated upstream.
- Evidence: `docs/research/evidence/candle-publication-fix-2026-12-21/README.md` + `results.json`. Local 73 candle files intact (git diff none).
- Pending: 24h repeat probe after 2026-12-22T08:46:57Z; owner report sent. Rollback = git revert + redeploy (restores delivery). Stage 5b/BOOK-01 remain paused. Untouched: Agent B uncommitted files in main worktree.

## 2026-12-21 — CANDLE-PUBLICATION-REVIEW-01 read-only candle exposure audit (no runtime/data change)
- **Outcome:** Audited public candle exposure separately from DATA-04. All **73 files / 67,036,580 bytes** `data/candles/**` (72 gzip-EOC1 5m `.bin` + `manifest.json`, 8 symbols × 2018–2026, 5,160,539 bars) are publicly retrievable unauthenticated on the Worker: 73/73 `HTTP 200`, `Cache-Control: public, max-age=0, must-revalidate`, `CF-Cache-Status` HIT 68 / MISS 5, no CORS header; `.bin` `application/octet-stream`, manifest `application/json`. `here.now` serves no candles (404; publisher `CORE_FILES` excludes them). Sources: IC Markets `ICMarketsSC-Demo` M1 for XAUUSD, USTEC, DE40, USDJPY, EURJPY, GBPJPY; CME continuous NT8 export for NQ, GC. **No written provider permission found** (searched EdgeOS docs, portfolio-research DATA-04 reports, Portfolio Strategies docs); DATA-04 proposal §9 records IC Markets SCB terms §10.24 restriction/gate, not permission. Proposed (not executed) smallest reversible change: remove the 82 candle allow rules `.assetsignore` lines 15–96, update `tests/publish-privacy-guard.test.mjs` allowlist expectations, redeploy Worker from LF git archive; `js/app.js` already shows `Market bars could not load: catalog 404` and other tabs remain data-driven. Reversal: `git revert` + redeploy (binaries stay in git `dd36a6c`, CSVs untouched).
- **Files:** `docs/research/evidence/candle-publication-review-2026-12-21/README.md`, `docs/research/evidence/candle-publication-review-2026-12-21/inventory.json`, this handoff entry. No runtime, `.assetsignore`, asset, permission, deploy or local dataset change.
- **Verification:** Unauthenticated HEAD sweep of all 73 paths on `https://edgeos-ai.osamwonyi10.workers.dev/` (2026-12-21 ~07:50 UTC); one sample GET `GC/2018.bin` 698,372 bytes SHA-256 `8fb81393bffc5f9f0c46f68942c73d40cf5afa8429f62888c74a2aebaa5408e9` equals local; manifest live LF SHA-256 `b09151d5…` equals local CRLF content parsed; `here.now` manifest/`.bin`/dir 404; missing Worker path and `/data/candles/` 404 `no-store`; `Cache-Control: no-cache`, `Pragma: no-cache` and `?probe=1` still `CF-Cache-Status: HIT` while asset live.
- **Blocker / uncertainty:** Candle publication/provider-permission question open for owner decision; no change authorized. Permission search is limited to accessible local repos/docs, not provider portal or correspondence. Public availability stops only after an authorized asset-allowlist change + deploy + cache-purge/probe verification.
- **Next gate:** Owner decision on disabling public candle delivery and approval of exact proposed files; Stage 5b and BOOK-01 stay paused; RK5-FOLLOWUP-03 accepted.

## 2026-12-21 — RK5-FOLLOWUP-03 exact export-clock timestamp grammar (`145bd73`)
- **Outcome:** Closed the last RK5 strictness gap. `RK5_TIMESTAMP` now requires an exact full-string match for only `YYYY-MM-DD HH:MM`, `YYYY-MM-DD HH:MM:SS`, and the same two formats with `T`. It rejects `Z` suffixes, numeric timezone offsets, fractional seconds, leading/trailing whitespace, trailing newline/CR, and malformed clock components. Date/clock range checks, explicit calendar boundary requirement and sorted/unique session validation remain intact; D/L/Method A unavailable behavior, Method B and historical metrics unchanged. Confirmed all 14,246 current real `exit_timestamp` values across 29 strategies match the exact grammar.
- **Files:** `js/app.js` (timestamp regex), `index.html` (cache token `js/app.js?v=169ffb9a48bd`), `tests/risk-stage5.test.mjs` (16 → 18 tests), `docs/research/evidence/risk-stage5-followup-2026-12-20/README.md` + refreshed `s5f` screenshots/evidence.
- **Verification:** `node --test tests/*.test.mjs` 299/299; heading-outline/CSP, publish-check and strategy-data-check PASS; CI Static checks [50734576921](https://github.com/EricOsas/edgeos/actions/runs/50734576921) success on `145bd73`. `verify-s5.cjs` `ok:true, fails:[]` local + live on Chrome 150.0.7871.24 and Chromium 101.0.4950.0 (`s5-s5f-{local,live}-{chrome150,chromium101}.json`). Live Worker version `36daf5b3-69a5-4604-99ae-1cad146e1d7f`; LF-normalised sha256 prefixes `index.html` `7b98f497004aae03`, `js/app.js` `169ffb9a48bd037f`, `css/app.css` `6487cff9c9794a11`.
- **Blocker / uncertainty:** No verified platform calendar exists in real data, so live D/L/Method A remain UNAVAILABLE by design. Candle data publication/access status is unchanged: 73 files / 67,036,580 bytes and manifest publicly HTTP 200 on the Worker; `.assetsignore` lists them, and DATA-04 provider-permission reconciliation remains a separate owner decision (no candle change made in this task).
- **Next gate:** owner/admin acceptance of RK5-FOLLOWUP-03; Stage 5b/BOOK-01 remain paused until then. Separate owner decision on candle-data publication.

## 2026-12-21 — RK5-FOLLOWUP-02 strict trading-calendar validation (`a46fc09`)
- **Outcome:** Closed the admin-flagged gap in the future trading-calendar path. `rk5CalendarError` now requires an explicit `calendar.boundary` (`HH:MM`), rejects missing/empty boundaries instead of defaulting to midnight, keeps explicit `00:00` valid, and requires `calendar.sessions` to be real `YYYY-MM-DD` dates in strictly ascending order — invalid dates, duplicates and unsorted lists are rejected, never sorted or deduplicated. `rk5SessionDate` parses only `YYYY-MM-DD HH:MM[:SS]` (space or `T`) with a real date and valid clock time, so a missing or malformed time can no longer become midnight. `rk5TradingDayBasis` uses the declared order, reports the declared boundary, and returns `UNAVAILABLE` with the exact reason for any malformed calendar or unassignable timestamp; D/L stay unavailable and Method A does not run, while Method B and historical metrics are unaffected.
- **Files:** `js/app.js` (RISK5 calendar helpers), `index.html` (token `js/app.js?v=8f894d0a90f2`), `tests/risk-stage5.test.mjs` (14 → 16 tests), `docs/research/evidence/risk-stage5-followup-2026-12-20/README.md` + `s5-s5f-{local,live}-{chrome150,chromium101}.json` + shots.
- **Verification:** `node --test tests/*.test.mjs` 297/297; heading-outline/CSP, publish-check, strategy-data-check PASS. CI Static checks [50728730854](https://github.com/EricOsas/edgeos/actions/runs/50728730854) success on `a46fc09`. `verify-s5.cjs` `ok:true, fails:[]` for local and live, Chrome 150.0.7871.24 and Chromium 101.0.4950.0, desktop 1440×900 + phone 390×844, light/dark, config-before-Run, Method A UNAVAILABLE, Method B ran, variable sizing. Live Worker version `ed034619-6b2a-4740-a2c4-c13517f2cc2c`; LF-normalised sha256 prefixes `index.html` `3ebc96bd12e40d00`, `js/app.js` `8f894d0a90f2f048` (matches token), `css/app.css` `6487cff9c9794a11`.
- **Blocker / uncertainty:** No verified platform trading calendar exists in real data, so live D/L/Method A remain UNAVAILABLE by design. Live calendar path is proven only by tests and fixtures, not by a real declared calendar.
- **Next gate:** owner/admin acceptance of RK5-FOLLOWUP-02; no Stage 5b or BOOK-01 until then.

## 2026-12-21 — Strategy-detail candlestick Chart tab + served 5-minute candles; strict Risk Stage 5 calendar validation (`dd36a6c`, `54bf0bb`)
- **Outcome:** (1) Built `data/candles/<SYMBOL>/<YYYY>.bin` (gzip EOC1 5m bars, 8 symbols × 2018–2026 + `manifest.json`, 73 files, 67,036,580 bytes) from canonical M1 CSVs: XAUUSD, USTEC, DE40, USDJPY, EURJPY, GBPJPY (IC Markets M1) and NQ, GC (CME continuous NT8 export); `scripts/build_candles.py` rebuilds them. (2) Replaced the old recorded-P&L Chart tab in `js/app.js` with a candlestick chart: entry/exit trade markers, OHLC readout, Fit / Full screen / prev / next / Go / ±1D / ±1W, wheel history load, pointer hover, lazy per-year bar fetch (`detailChartCatalog`/`detailChartBarYear`/`detailChartDecodeBars`/`detailChartGunzip`), manifest attribution, explicit unavailable message for instruments without rows. `index.html` chart captions + token `js/app.js?v=cc045302ca08`. (3) `.assetsignore` allows the candle dirs/files and `tests/publish-privacy-guard.test.mjs` pins them as the only approved additions; `tests/candles.test.mjs` checks manifest coverage and decode. (4) Risk Stage 5: `rk5CalendarError`/strict `rk5TradingDayBasis` validation (bad `HH:MM` boundary, non-existent dates, invalid session strings, duplicate sessions) fails closed as `UNAVAILABLE`; test added in `tests/risk-stage5.test.mjs`.
- **Files:** `data/candles/**`, `scripts/build_candles.py`, `js/app.js`, `index.html`, `.assetsignore`, `.gitattributes` (`data/candles/**/*.bin -text`), `tests/candles.test.mjs`, `tests/publish-privacy-guard.test.mjs`, `tests/risk-stage5.test.mjs`.
- **Verification:** `node --test tests/*.test.mjs` 296/296; `heading-outline-check.mjs`, `publish-check.mjs`, `strategy-data-check.mjs` PASS. Local Chrome 150 Playwright: 4/4 strategy cases (NT8 Sigma ORB, MT5 GotobiFix USDJPY, MT5 NQ Precision Bot, NT8 Gold ORB) draw candles + markers + readout, Fit/Go/Full screen/Escape work, zero page errors; phone 390×844 no overflow. Worker `edgeos-ai` deployed version `2c2de3ad-0765-411d-a818-6d052ec70e1b` (`https://edgeos-ai.osamwonyi10.workers.dev`): `/data/candles/manifest.json` 200, `/data/candles/NQ/2026.bin` 200 gzip 68,815 bars, `XAUUSD/2024.bin` 71,206 bars, `GC/2018.bin` 70,910 bars, live `js/app.js` sha256 prefix `cc045302ca08` = token in `index.html`. Live Playwright same 4 cases PASS with zero page errors (candles 290–296, marks 100 each, Fit counts 1066/952/796/1216, fullscreen true/false).
- **Blocker / uncertainty:** Cloudflare R2 still disabled on account (code `10042`), so candles ship as Worker static assets in git (67 MB, first deploy took ~87 s) instead of R2; migrate when R2 is enabled. Exact admin "calendar validation" wording still unrecovered — strict validation implemented as best interpretation. DATA-04 on-demand ZIP64 download from pinned revision and local canonical-M1 CSV removal remain pending; CSVs kept because the download archive feature does not exist yet.
- **Next gate:** owner live test of `https://edgeos-ai.osamwonyi10.workers.dev/#detail/NT8/Sigma%20ORB` Chart tab; then DATA-04 download-archive slice and local dataset cleanup; report to admin.

## 2026-12-20 — Risk Stage 5 follow-up: trading-day denominator, drawdown wording, seed zero (`2581e49`)
- **Outcome:** Addressed RK5-FOLLOWUP-01. (1) D: `daily_activity` traced to `build_strategy_trades.py` L66–72 — generic Mon–Fri calendar unioned with event dates, no platform session boundary/holiday/timezone anywhere in repo or Portfolio-Research; runtime D/L/Method A now require a verified per-platform `trading_calendar` (`rk5SessionDate`/`rk5TradingDayBasis`) and are otherwise UNAVAILABLE with exact reason; `rk5ActivityDayCounts` separates active vs zero-trade rows without feeding D; `rk5Analyse` skips Method A when basis unavailable; config shows Sample size N, Trading days D, Path length L and basis/reason; no "recorded trading days" claim. (2) "Capital basis" → "Drawdown basis" (absolute USD drawdown of cumulative recorded net trade P&L, zero P&L baseline, not account-equity/percentage drawdown, no capital/margin/balance inferred); result labels now `(P&L USD)` / `Historical max P&L drawdown`; index Risk note updated. (3) `rkStage5Seed` no longer maps zero→1, `rk5Rng(0)` is a valid LCG start, seed 0 preserved in config/manifest; test overrides SHA-256 to zero prefix. (4) Evidence preserved under `docs/research/evidence/risk-stage5-followup-2026-12-20/`.
- **Files:** `js/app.js` (RISK5 engine + config/manifest/chart labels), `index.html` (Risk note + token `js/app.js?v=97e815bfd4de`), `tests/risk-stage5.test.mjs` (14 tests), `docs/research/evidence/risk-stage5-followup-2026-12-20/` (README, verify scripts, JSON, shots), `docs/EDGEOS-PRODUCT-CHANGE-JOURNAL.md`. Committed `2581e49` via `logs/s5d-stage.cjs`; other agent's `css/app.css` + `index.html` edits remain unstaged.
- **Verification:** archived committed tree `node --test tests/*.test.mjs` 293/293; heading-outline/CSP, publish-check, strategy-data-check pass; config before Run `rows=14 errs=0 maxOverflow=0` and `verify-s5.cjs` `ok:true` on local + live Worker for Chrome 150.0.7871.24 and Chromium 101.0.4950.0, desktop+phone × light/dark (Method A UNAVAILABLE, Method B ran, no chart, manifest wording). CI Static checks [50692185967](https://github.com/EricOsas/edgeos/actions/runs/50692185967) success. Live Worker `https://edgeos-ai.osamwonyi10.workers.dev/` LF-normalised sha256: `index.html` `ba5baf0bee4a98e3`, `js/app.js` `97e815bfd4defdd8`, `css/app.css` `6487cff9c9794a11`.
- **Blocker / uncertainty:** No real NT8/MT5 trading calendar exists yet, so Method A is UNAVAILABLE on live data (by design); boundary/holiday/zero-trade behaviour proven on fixture calendars in tests. Owner acceptance pending; Stage 5b/BOOK-01 not started.
- **Next gate:** owner/admin review of RK5-FOLLOWUP-01 report; provide verified platform calendars later if Method A on recorded data is wanted.

## 2026-12-20 — Owner live-review fixes: Stage 5 configuration exposed and manifest presented as provenance list (`05fe48c`)
- **Outcome:** Addressed two owner comments from the live Risk tab on `#detail/NT8/Flash%20ORB`: `dl#detail-rk-manifest` presented as a flat 1-column KPI grid (read as "Not properly presented") and `div#detail-risk` exposing no settings/configuration ("No exposed settings/configurations, like on Roboquant"). (1) Manifest switched to a compact two-column provenance list `.rk5-manifest` (label `minmax(110px, 32%)`, 10px, hairline rows, collapses to one column ≤520px) with a "Manifest" heading. (2) New read-only `<section class="rk5-config" id="detail-rk-config">` before `#detail-rk-out`, visible before Run, populated by `rk5ConfigRows(ctx)` / `rk5RenderConfig(ctx)` with the operative fixed SOP parameters: Method A block/path counts, computed path length `L = round(N × 252 ÷ D)` with actual numbers, DD95* resample/inner-path/percentile counts, Method B permutation count, percentiles, seed formula and "no manual seed" rule, per-method stage codes, evidence class + identity-missing notes, identity hash prefixes, capital basis, recorded scope. Parameters are SOP-fixed, not editable. `rk5RenderConfig` runs from `renderDetailRisk` after ctx build and at `rk5Run` start. Removed stale `#detail-rk-out .research-table-wrap` / `#detail-rk-chart` margin overrides.
- **Files:** `index.html` (config section + manifest class/heading, tokens `css/app.css?v=6487cff9c979`, `js/app.js?v=82fca71b78d8`), `css/app.css` (+15 lines `.rk5-config` / `.rk5-manifest`), `js/app.js` (+24 lines `rk5ConfigRows`/`rk5RenderConfig` + calls), `logs/verify-s5.cjs` (config row + manifest-style assertions), `docs/EDGEOS-PRODUCT-CHANGE-JOURNAL.md`.
- **Verification:** staged blobs committed as `05fe48c`; extracted committed tree `node --test tests/*.test.mjs` 290/290; `heading-outline-check` CSP hashes verified; `publish-privacy-guard` forbidden paths rejected (Wrangler asset-manifest proof skipped — no `WRANGLER_BIN`/`wrangler` on this host); `publish-check` all PASS; `strategy-data-check`, `cloud-coverage-check` PASS. `logs/verify-rk-config.cjs`: 4/4 cases (desktop 1440×900 + phone 390×844 × light/dark) `errs=0 overflow=0 config rows=12 manifestHidden=true`, screenshots `logs/evidence/s5-shots/cfg-*.png`. `logs/verify-s5.cjs` on extracted committed tree (`s5c-local-chrome150`, `s5c-local-chromium101`) and live Worker (`s5c-live-chrome150`, `s5c-live-chromium101`): `ok:true, fails:[]` for both engines across desktop/phone × light/dark, incl. ≥10 config rows visible before Run and manifest grid style in results. CI Static checks [50675353423](https://github.com/EricOsas/edgeos/actions/runs/50675353423) success on `05fe48c`. Live `https://edgeos-ai.osamwonyi10.workers.dev/` byte-exact (LF-normalised) for `index.html`, `css/app.css`, `js/app.js`.
- **Blocker / uncertainty:** Other agent's uncommitted Accounts/CSS polish in `index.html` and `css/app.css` remains unstaged and excluded. Exact SOP counts unchanged; full DD95* timings unchanged (Sigma ORB 67 s, MT5 NQ 78 s, Open Drive 165 s). `/api/ai/models` 503 is unrelated API noise. Owner live acceptance pending.
- **Next gate:** owner checks live Risk tab config panel + manifest presentation; Stage 5b/BOOK-01 not started (do not start).

## 2026-12-20 — Risk Stage 5 v2.4 Slice 1 pushed to `main` (`2c57b29`); live Worker exact
- **Outcome:** Implemented and shipped SOP v2.4 §12.1-12.2 Risk profile in the Risk tab (pure engine in `js/app.js` `/* RISK5-ENGINE-START */…END`, UI render/Run/Cancel/cache). Method A: 5,000 deterministic paths × blocks 5/10/20, L = round(N × 252 / D) from recorded trading days incl. zero-trade days, conservative DD95 = max over blocks, percentiles 1/5/10/25/50/75/90/95/99, DD95* = exactly 500 outer block-10 resamples × 5,000 inner paths at the 90th percentile. Method B: 10,000 permutations without replacement of exact realized net P&L (multiset + final aggregate preserved, no calendar timestamps or daily-loss breaches); variable sizing → UNAVAILABLE. Seeds = `int(sha256(strategy_version|config_hash|feed_revision_hash|cost_hash|stage_code)[:8], 16)`, per-method stage codes, recorded concat order/encoding; missing `strategy_version` is explicit, evidence class `LEGACY-RISK-EVIDENCE`, `identityComplete:false`. No starting capital / ruin / margin invented; RoR stays "—". §12.4 diagnostics deferred and listed in UI. Old `detail-mc-*` engine/controls/listeners removed; separate Research sequence-stress probe kept and relabelled legacy. Commit `2c57b29` fast-forwarded `7f1a6f0..main` and pushed; CI Static checks 50650637388 success.
- **Files:** `js/app.js`, `index.html` (Risk markup + tokens `js/app.js?v=69d895e02d61`, `css/app.css?v=90a11d7b737e`), `css/app.css` (+7 lines), `tests/risk-stage5.test.mjs` (new), `.github/workflows/checks.yml` (Stage 5 test step), `tests/heading-outline-check.mjs` (CSP hash check LF-normalises inline scripts), `docs/EDGEOS-PRODUCT-CHANGE-JOURNAL.md`.
- **Verification:** extracted commit tree: `node --test tests/*.test.mjs` 290/290; `tests/risk-stage5.test.mjs` 11/11; `heading-outline-check`, `strategy-data-check`, `publish-check`, `publish-privacy-guard`, `cloud-coverage-check` pass; `logs/verify-s5.cjs` ok on Chrome 150.0.7871.24 and Chromium 101.0.4950.0 (1440×900 + 390×844, light+dark): idle no auto-run, progress %, cancel, render, cache, variable-sizing UNAVAILABLE, no overflow, no page errors. Live `https://edgeos-ai.osamwonyi10.workers.dev/` serves `index.html`, `css/app.css`, `js/app.js` byte-identical to `0ac1092`; live browser matrix PASSED on Chrome 150 and Chromium 101 (1440x900 + 390x844, light+dark, `logs/evidence/s5-live4-*.json`).
- **Blocker / uncertainty:** full DD95* is slow (Sigma ORB 67 s, MT5 NQ 78 s, Open Drive 165 s) but exact and cancellable; owner live acceptance pending; other agent's uncommitted Accounts/CSS polish was excluded from this commit and remains uncommitted in the shared worktree; I restored the working-tree CSP hashes to the browser-valid LF hashes because the CRLF hashes from the other agent blocked inline scripts in Chrome.
- **Follow-up fix (same day):** `Run` was clickable while `renderDetailRisk` still awaited `rk5LoadProfiles()`, so a click in that window left status stuck at "Open the Risk tab…" (caught by the live `phone-390-dark` case, not by infra). `renderDetailRisk` now disables `#detail-rk-run` until `rk5State.ctx` exists; `logs/verify-s5.cjs` waits for Run enabled before clicking.
- **Next gate:** owner reviews live Risk tab; Stage 5b/BOOK-01 not started (do not start).

## 2026-12-20 — Antigravity CSP fix, dark-terminal polish, local preview (`feat/roboquant-port-v2`, uncommitted)
- **Outcome:**
  - Updated inline `<script>` SHA-256 CSP hashes in `index.html` (`sha256-CE0nKNQp/emiOwfCrFbinazpg0n+fos8zun+qzOnxOM=`, `sha256-MlQap6qf05BWBbITEzNT75fiUTFonk+ulDfaN8+WllU=`). `tests/heading-outline-check.mjs` now passes.
  - Added institutional dark-terminal CSS polish block (`css/app.css` §9, informed by `design-taste-frontend/references/app-screens.md`): Overview `.kpi-strip` converted to single flat hairline-divided 4-up row (`2x2` ≤900px) with `IBM Plex Mono` tabular numerals; removed card drop shadows; tightened title/section spacing; crisp row hovers.
  - User confirmed **`here.now` is retired** — Cloudflare (`edgeos-ai.osamwonyi10.workers.dev`) is canonical.
  - User confirmed Overview should include **only one canonical variant per strategy family** (not summing all 5 `Gold X9` risk tiers) and standardize basis safely where equity base exists.
  - Started local preview server at `http://127.0.0.1:8788/` serving `port-v2` so user can review changes before commit/push.
  - Cleaned 2 clean stale worktrees (`platform-standards-2026-11-21`, `release-worktree-10c1743`) + pruned stale metadata; left 5 dirty worktrees (`accent-release`, `analytics-b`, `apex-segment0`, `ctx-02-repository-tasks-1-9`, `fix-priv-01-remediation`) untouched for safe review.
- **Files:** `index.html`, `css/app.css`, `AI-HANDOFF.md`.
- **Verification:** `node tests/heading-outline-check.mjs` PASS (CSP hashes verified, 8 views + 7 dialogs, 17 card-head h2s); `node --check js/app.js` PASS. Browser visual acceptance pending user review on `http://127.0.0.1:8788/`.
- **Blocker / uncertainty:** Centralizing `C:\Users\Administrator\Documents\Websites\edgeos` onto `main`/`feat/roboquant-port-v2` requires reconciling OpenCode's uncommitted edits in both `Documents\Websites\edgeos` (`audit/account-publication-2026-11-17`) and the 5 dirty worktrees.
- **Next gate:** User reviews `http://127.0.0.1:8788/`; hand off prompt to OpenCode to reconcile central repo, commit, bump cache tokens, and push to trigger Cloudflare Workers Build.

## 2026-12-20 — Antigravity UI polish pass + Overview P&L audit (`feat/roboquant-port-v2`, uncommitted)
- **Outcome:** Updated `modern-web-guidance` skill. Fixed 8 reported UI defects in active worktree `port-v2` (leaving OpenCode's `js/app.js` and `.github/workflows/checks.yml` edits untouched): moved `#acc-how-card` ("How linking works") inside `#acc-source-view` so it hides past the Sources page; added opaque top shield/border to `.showcase-sticky` (`top: -28px`, `box-shadow: 0 -24px 0 var(--ground)`); reset `.lib-card-side` to `position: static` in `.lib-cards.list .lib-row` (stops `MT5` badge overlapping `TRADES`) and tightened `.list-head` gap/columns; unified `.lib-choice`, `.view-switch`, `.lib-icon` to `36px` outer height; centered `.recent-trades` side column (`1fr auto 1fr`); made `.monthly-table` `table-layout: fixed; width: 100%` with responsive clamp sizing; balanced `.lib-cards.cards`/`.tiles` tracks; right-aligned `.lib-selectors`/`.dd-pager-actions`/`.research-actions`; flattened `#acc-provider-view` inner cards.
- **Data audit:** `data/strategies.json` has 29 strategies; summing all yields `$294,581,714.65` because 5 `Gold X9` risk tiers are included (`$85.1M`, `$80.5M`, `$69.4M`, `$41.8M`, `$13.7M`). Overview's `+$73.47M` is dominated by `Gold X9 (Moderate)` (`$69.44M`), dwarfing strategies like `Tokyo Coil` (`$679.9K`) and causing the flat-then-exponential curve.
- **Files:** `index.html`, `css/app.css`, `AI-HANDOFF.md`.
- **Verification:** `tests/heading-outline-check.mjs` flagged pre-existing CSP hash mismatch on `const startupRoot = document.documentElement;` (from OpenCode's uncommitted `index.html` edit; not touched). Browser visual verification not run this turn; `node --test` not rerun.
- **Blocker / uncertainty:** Confirm Cloudflare (`edgeos-ai.osamwonyi10.workers.dev`) as canonical host vs `here.now`; decide whether Overview should default to percentage/normalized view or exclude duplicate `Gold X9` risk tiers. Pre-existing CSP hash mismatch needs refresh before deploy.
- **Next gate:** Review edits visually in browser, refresh CSP hash/cache tokens, decide Overview aggregation basis.

## 2026-12-20 — Batch 4 list view/sort/sticky pushed to `main` (`ba529d4`)
- **Outcome:** Library/Research/Accounts now offer `list` view with sortable list header (Library 14 sort modes, Accounts balance/equity/closed added, Research 10 modes); detail `#detail-showcase` head + `#detail-tabs` wrapped in `.showcase-sticky` and pinned at `.canvas` top while scrolled. Cache tokens `css/app.css?v=ae8e68e67dc0`, `js/app.js?v=39338712d49e`. `tests/library-view.test.mjs` updated for restored List mode. Merged docs-only `origin/main` `f404306`; pushed `ba529d4` to `origin/main` and `feat/roboquant-port-v2`.
- **Files:** `index.html`, `js/app.js`, `css/app.css`, `tests/library-view.test.mjs`; untracked `logs/verify-batch4.cjs`, `logs/evidence/batch4-{chrome150,chromium101}.json`, `logs/evidence/batch4-shots/*`, `logs/serve-8163.cjs`.
- **Verification:** `node --check js/app.js` pass; `node tests/strategy-data-check.mjs` pass; `node --test` 279/279; `logs/verify-batch4.cjs` ok Chrome 150 (4/4) and Chromium 101 (4/4) across 1440/390 × light/dark (Library/Research/Accounts list+sort, sticky barTop 28 canvasTop 0 at scrollTop 1200, tab switch while scrolled, zero overflow); `logs/verify-batch3.cjs` chrome150 failCount=0; `logs/verify-batch4.cjs` chrome150 rerun after cache-token bump ok.
- **Blocker / uncertainty:** browser extension offline (`browse` disconnected) so admin chat `Rule topology and batches (14)` not yet messaged for this batch. No manual here.now publish performed; main push triggers Workers Builds.
- **Next gate:** CI on `ba529d4`, live owner check on existing site (Worker), admin report when browser reconnects.

## 2026-12-19 — RoboQuant Prop Firm tab ported on `feat/roboquant-port-v2` (`19967c8`); reconciled with origin/main `777bb26`
- **Outcome:** Batch 3 landed. `logs/batch3a/` (controls + simulation engine, `@@BEFORE <div class="prop-controls">`) and `logs/batch3b/` (results renderer, `@@REPLACE` on `#prop-provenance`) integrated by single writer via `logs/integrate-batch3.cjs` into `index.html`, `js/app.js`, `css/app.css` (`19967c8`, +1809/−3). Controls: Challenge Rules, Simulation model & conditions, Position Sizing, `#prop3a-run`. Engine: deterministic block bootstrap over recorded `daily_activity` closes, emits `edgeos-prop3a-result` CustomEvent plus `window.__prop3aResult()`. Renderer: verdict chip, honest firm-ranking unavailable state, Simulated/Historical pass rates, Why Challenges Fail split bar, challenge equity paths canvas with filter chips + stat strip + outcome counts, Historical Timeline heatmap, provenance list. Old `.prop-controls` / `#prop-rule-rows` / `#prop-summary` / `#prop-provenance` evaluation stays intact below.
- **Files:** `index.html`, `js/app.js`, `css/app.css`; patches/selfchecks `logs/batch3a/` (findings.md, notes.md, selfcheck.cjs, patch.*), `logs/batch3b/`; verifier `logs/verify-batch3.cjs`; evidence `logs/evidence/batch3-{chrome150,chromium101}.json`, `logs/evidence/batch3-shots/` (8 PNG); journal `logs/agent1/roboquant/PORT-JOURNAL-2026-12-08.md`.
- **Verification:** `logs/verify-batch3.cjs` failCount=0 Chrome 150 and Chromium 101 (NQ + Gold X9 × 1440/390 × light/dark): tabs intact, prop3a controls, real engine result (NQ 1000 attempts / 2241 windows, Gold X9 1000/2245), attempt+window shapes, failure counts reconcile with pass rate, canvases painted, filter chip toggles, firm switch, no page errors, no overflow. Regression: `verify-batch1-v2.cjs` and `verify-batch2.cjs` failCount=0 both engines. `node --check js/app.js` pass; Node tests 279/279. Tokens js `bb5ffd3dc49c`, css `e97fb09f1bad`, html `cba0503e4280` (LF-normalized convention as batches 1–2).
- **Blocker / uncertainty:** RoboQuant live tab offline for both subagents → 3a control copy from static `prop.txt`, not live-measured; Chromium 101 not run by subagents (covered by `verify-batch3.cjs`). NQ result is 0.0% pass / 99.8% timeout under FTMO 2-Step $100K because recorded net P&L is small versus a 10% target; Gold X9 recorded `daily_activity` scales to ~$85.1M total so it passes 93.4% with $4.6M max equity — data used as-is, flagged owner-worthy. No intraday MAE/MFE, contract counts, OHLC or prices in EdgeOS, so those rules/controls are explicit unavailable states.
- **Next gate:** admin report; owner review of live behaviour on the pushed branch. No merge, main push or deployment.

## 2026-12-19 — branches reconciled with origin/main `84b64dc`
- **Outcome:** Fetched origin; main advanced `4a8ca0f`→`84b64dc` (docs-only: AGENTS.md direct-main/reconciliation rule, master spec, product journal, state/index/roadmap, changelog, historical account-publication boundary). Merged into `feat/roboquant-port-v2` (`a84182e`) and `feat/analytics-handout` (`d5072ba`); both pushed fast-forward. Only conflict `docs/CHANGELOG.md` resolved keeping remote entries then port/workstream entries.
- **Verification:** runtime files unchanged vs `bf1f1c9`/`1a02fb9`; `node --check js/app.js` and `js/analytics-book.js` pass.
- **Blocker / uncertainty:** Remote AGENTS.md now describes direct-main/live delivery; this session keeps owner instruction "push to GitHub, never publish/deploy", so work stays on feature branches (no main push/merge/deploy). Remote notes BOOK-01 #70 prototype preserved on `feat/analytics-handout`, QA-01 #71 deferred until Chart/Risk reconciled.
- **Next gate:** batch 3a/3b Prop Firm subagents running; integrate, verify, push, admin report.

## 2026-12-19 — RoboQuant Chart + Risk tabs ported on `feat/roboquant-port-v2` (`bf1f1c9`)
- **Outcome:** Batch 2 landed on `feat/roboquant-port-v2`. Subagent patches `logs/batch2a/` (Chart) and `logs/batch2b/` (Risk) integrated by single writer via `logs/integrate-batch2.cjs` into `index.html`, `js/app.js`, `css/app.css` (`bf1f1c9`: +1333/-3). Chart keeps RoboQuant frame and plots recorded completed-trade net P&L on exit timestamps, unavailable states for OHLC/candles/rolls/CME credit. Risk adds commission line, Advanced Risk Metrics (RoR/EV/Kelly/Payoff + tooltips), dd95, Monte Carlo reshuffle/bootstrap with Sims/Seed/Run, chart and USD results from zero baseline.
- **Files:** `index.html`, `js/app.js`, `css/app.css`; patches/selfchecks `logs/batch2a/`, `logs/batch2b/`; verifier `logs/verify-batch2.cjs`; evidence `logs/evidence/batch2-{chrome150,chromium101}.json`, `logs/evidence/batch2-shots/`; journal `logs/agent1/roboquant/PORT-JOURNAL-2026-12-08.md`.
- **Verification:** `logs/verify-batch2.cjs` failCount=0 Chrome 150 + Chromium 101; `logs/verify-batch1-v2.cjs` failCount=0 both; subagent selfchecks 0 failures; `node --check js/app.js` pass; Node tests 279/279. Tokens js `61c4b2db7ed4`, css `6c35e1d5903b`, html `ffd36b697dc0`.
- **Blocker / uncertainty:** RoboQuant live tab offline for batch 2; 2a used static `chart.txt`, 2b used public JS bundle chunks - marked not live-measured. Chromium 101 needs locator-free verifier (Playwright 1.65 `Element.checkVisibility`).
- **Next gate:** batch 3a/3b Prop Firm subagents, integrate/verify/push, then admin report. No merge/main push/deploy.

## 2026-12-19 — RoboQuant updated Showcase Results layout ported on `feat/roboquant-port-v2` (`2a7373c`)
- **Outcome:** Batch 1 redo landed on temporary port branch `feat/roboquant-port-v2` (worktree `port-v2`). Subagents batch1a-v2/batch1b-v2 read the live RoboQuant `Showcase v1` run directly; patches in `logs/batch1a-v2/` and `logs/batch1b-v2/`; assistant integrated into `index.html`, `js/app.js`, `css/app.css` (`2a7373c`, +545/−33). Overlap on Win/Loss resolved: 1a-v2 owns `#detail-wl`; duplicate 1b-v2 `#detail-winloss` and ledger split dropped.
- **Files:** `index.html`, `js/app.js`, `css/app.css`; verifier `logs/verify-batch1-v2.cjs`; evidence `logs/evidence/batch1-v2-{chrome150,chromium101}.json`, `logs/evidence/batch1-v2-shots/`.
- **Verification:** `node --check js/app.js` pass; verifier `failCount=0` on Chrome 150 and Chromium 101 (1440/390 × light/dark + no-trades strategy). Tokens: app.css `db4458d05550`, app.js `370f06eed3a1`; attribution/accounts-view hashes unchanged. `port-v2` worktree clean except untracked logs.
- **Blocker / uncertainty:** Chromium 101 cannot run the repo detail suite (Playwright 1.65 `Element.checkVisibility`), so the locator-free verifier is the 101 gate. Pushed only to `feat/roboquant-port-v2`; no merge/main push/deploy.
- **Next gate:** batch 2 (2a Chart framework, 2b Risk Monte Carlo) → 3a/3b Prop Firm → docs/journals → admin report.

## 2026-12-14 (later) — branch reconciled with `main` `b1ec40f`; preview failure cause identified; evidence attached

- **Outcome:** `fix/batch1-detail-basis-ci` merged `origin/main` `b1ec40f` (a11y/head commit that also edits `index.html`). Merge commit `1568b501df1b1dcd2bf850e19d0f96faee44f110`; no conflicts; main's edits and this branch's `js/app.js?v=5cfaed29f631` token both kept and the token still matches the merged bytes. `main` untouched at `b1ec40f7be33ad4a8d55031317d1fc7cbbbc665d`.
- **Cloudflare preview cause (both heads):** the PR build runs `npx wrangler preview`, which aborts with `Your Wrangler configuration is missing a 'previews' block` (`wrangler.jsonc` has none). Builds `adef09d8-…` (`d4e725e`) and `c9519896-…` (`1568b50`) fail identically. Not fixed — adding a `previews` block is a production Worker config change and is not authorized. Reconciled head therefore cannot produce a successful preview. Main builds use the normal deploy command and are unaffected.
- **Files:** `index.html` (merge result), `AI-HANDOFF.md`, `docs/CHANGELOG.md`. Evidence published to a draft release, not committed: assets at `https://github.com/EricOsas/edgeos/releases/download/untagged-f7342ea36c73391dd1f9/<name>` — 8 PNG (`{desktop,phone}-{light,dark}-{results,showcase-full}.png`), `gate-chrome150.json`, `gate-chromium101.json`, `detail-chrome150.json`.
- **Verification:** `check` PASS 29s on reconciled head — https://github.com/EricOsas/edgeos/actions/runs/49367129107. Local on merged tree: `strategy-data-check`, `myfxbook.test.mjs` 11/11, `ui-corrections-check`, `mobile-adaptive-check` exit 0; block gate Chrome 150 4/4 and Chromium 101 4/4, 0 fails (`logs/evidence/_gate2-*.json`).
- **Blocker / uncertainty:** screenshots predate main's a11y commit (captured 2026-12-11 on `d1ec2b3`); the gate JSONs are post-merge. Preview success needs the `previews` block decision. `main` is unprotected with required status checks disabled — procedural rule only.
- **Next gate:** admin review of PR #53 comment (`#issuecomment-7710845487`) and the draft-release evidence; Batch 1 acceptance. No merge, no main push, no deployment, no Batch 2.

## 2026-12-14 — Batch 1 CI failure fixed on a branch (`9298179`); PR #53; Static checks pass

- **Outcome:** `Static checks` on `main` (`d1ec2b3`) died at `tests/strategy-data-check.mjs:52` with `ReferenceError: STATE is not defined at initDetailBasisControls`. Cause: the test slices source text from `strategyPeriodMetrics(` to `renderDetailMetrics(` and evals it in `vm.runInNewContext` without `STATE`, and the `(function initDetailBasisControls(){…})();` IIFE sat inside that slice. Fixed at the narrowest layer: the same IIFE, byte-identical, now sits after `detailDrawdownSeries` (before `function detailDrawdownSeries(series) {`). No logic change, no test change, no assertion weakened. `index.html` `js/app.js?v=` bumped `f2ebcf58efe3` → `5cfaed29f631`.
- **Files:** `js/app.js`, `index.html`. Diff 2 files, +37/−37. Branch `fix/batch1-detail-basis-ci` from `841571b`; commit `9298179516365f80e917a551986188f6b1043fe5`; PR https://github.com/EricOsas/edgeos/pull/53. `main` untouched per admin instruction (no push to main).
- **Verification:** `node --check js/app.js` pass. `node tests/strategy-data-check.mjs` pass (3 PASS lines, no `ReferenceError`). CI-equivalent local sequence all exit 0: all workflow `node --check` targets, `node --test` (research-cases 8/8, ai-coarena+ai-worker, chat-renderer, context-continuity, pull-refresh), `context-config-check`, `myfxbook.test.mjs` 11/11, `myfxbook-attribution-check`, `ui-corrections-check`, `cloud-coverage-check`, `publish-check`, `publish-privacy-guard.test.mjs`, Python AST parse (2 files). Push-triggered `check` job PASS, 32s, https://github.com/EricOsas/edgeos/actions/runs/48958852361. Block gate `logs/verify-batch1.cjs` after the move: Chrome 150 4/4 profiles 0 fails, Chromium 101 4/4 profiles 0 fails (`logs/evidence/_gate-chrome150.json`, `_gate-chromium101.json`); one earlier 150 run timed out on `wide-desktop-1440-light` `waitForFunction` and passed on rerun (flaky first profile, unchanged code path).
- **Blocker / uncertainty:** `Workers Builds: edgeos-ai` reports `fail` for the PR ref; cause not inspected, so not attributed. Chromium 101 still cannot run `tests/strategy-detail-browser.js` (`element.checkVisibility`, Chrome 105+) — `logs/evidence/batch1-101/detail-chromium101.json` records 18/18 failed on that harness error, unchanged and not a product defect. All of `logs/evidence/**` is untracked.
- **Next gate:** admin review of PR #53 and the evidence inventory; Batch 1 acceptance; then Segment 0 (Apex purchase-date/activation-clock corrections) and the read-only `C:\Users\Administrator\Documents\Strategies\Building & Testing` inventory. Batch 2 not started.

## 2026-12-11 — RoboQuant port batch 1 integrated into Results; verified both engines; pushed
- **Outcome:** batch 1a + 1b are merged into the one Showcase card's Results tab. 1a adds commission line, five-cell ratio grid, `Daily | Per trade` equity basis toggle, 7-column drawdown-period table with 4-cell summary and pager, excursions / Alpha-Beta / Trend Regime unavailable cards that name the missing input, and a 5-column bootstrap interval header. 1b replaces the old `#detail-monthly` block with Trade Return Distribution (12 bins), Monthly Returns (14-column heat grid, sticky first column) and Net P&L by period (Hourly / Daily / Weekly / Yearly / Weekday). Win/loss became a stacked percentage bar. Live RoboQuant read corrected two 1b guesses: 12 bins, and a continuous heat ramp `a = 0.15 + 0.6·|v|/maxAbs` capped at 0.75 bound to theme tokens `--heat-pos-rgb` / `--heat-neg-rgb`.
- **Files:** `index.html`, `js/app.js`, `css/app.css` (runtime); `logs/batch1a/*`, `logs/batch1b/*`, `logs/INTEGRATION-NOTES.md`, `logs/verify-batch1.cjs`, `logs/shots-batch1.cjs`, `logs/roboquant-visual-check` findings (all untracked working notes). Cache tokens now `css/app.css?v=4fda3be358a9`, `js/app.js?v=f2ebcf58efe3` (sha256 prefix of LF-normalised bytes).
- **Verification:** `node --check js/app.js` PASS; no duplicate ids; no page-level horizontal scroll at 1440 or 390. Chrome 150 `150.0.7871.24`: repo suite `tests/strategy-detail-browser.js` 18 passed / 0 failed (`logs/evidence/batch1-150/detail-chrome150.json`) and `logs/verify-batch1.cjs` 4/4 profiles 0 fails. Chromium 101 `101.0.4950.0`: `logs/verify-batch1.cjs` 4/4 profiles 0 fails with identical numbers; the repo suite cannot run there at all (Playwright 1.65 element-state calls `Element.checkVisibility`, Chrome 105+, and its isolated world cannot take the main-world shim) — harness limit, not a product defect. Observed values at both widths and themes: 12 histogram bins, 7×14 monthly grid with `position: sticky` first cell and `border-radius: 0`, heat alpha `0.212 / 0.193 / 0.328`, period rows 688 / 688 / 333 / 7 / 5 with the single total `+$7,260.32`, 5 ratio cells, 5 drawdown rows, 5 interval rows, five tabs, Close inside 60px of the card edge, `#detail-variant` present.
- **Blocker / uncertainty:** heat colours are EdgeOS tokens rather than RoboQuant's literal `rgb(0,200,83)` / `rgb(255,61,0)` (theme coherence chosen deliberately). No physical-device test. Chromium 101 regression cover for the rest of the detail page relies on the ad-hoc verify script, not the repo suite.
- **Next gate:** owner look at the pushed Results tab, then batch 2a (Chart framework) and 2b (Risk Monte Carlo).

## 2026-12-11 — proxy outage recovered; batch 1 resumed on its own drafts

- **Outcome:** the 9router proxy dropped and the environment restarted, killing both batch-1 subagents (`ECONNREFUSED`). No work was lost: `logs/batch1a/` retains `findings.md` 14.7 kB, `patch.html` 5.4 kB, `patch.js` 19.5 kB, `patch.css` 3.7 kB and `selfcheck.cjs`; `logs/batch1b/` retains `patch.html` 4.4 kB, `patch.js` 28.1 kB, `patch.css` 3.9 kB. Missing deliverables are only `batch1a/notes.md` and `batch1b/findings.md` + `notes.md`. The EdgeOS static server was recreated as `logs/edgeos-serve.cjs` (stdlib http/fs, no-store, 127.0.0.1:8162) and verified 200 / 86,245 bytes. RoboQuant tab `tab_4432fe6f` had fallen back to the plan-gate welcome screen and was recovered by the `Backtest` → `Showcase v1` → `Results` recipe; `tab_857bd6f2` survived logged in. Both subagents were resumed on their existing session IDs (`ses_dab1e7910ffeCenA40gPP7jGUr`, `ses_dab1e790cffe4af2X8LGtSH1mZ`) with instructions to read their own drafts first and fill only the gaps.
- **Files:** `logs/edgeos-serve.cjs` (new, untracked), `logs/agent1/roboquant/PORT-JOURNAL-2026-12-08.md` (recovery entry). No runtime asset changed.
- **Verification:** `http://127.0.0.1:8162/index.html` 200; both RoboQuant tabs read live with the Results tablist present (4,469 and 4,732 chars). No EdgeOS integration, browser gate or commit for the port yet.
- **Blocker / uncertainty:** RoboQuant drops back to the plan-gate welcome screen after a restart and the deep link alone does not restore the run; the run-selection recipe is required. Batch 1 integration is still outstanding.
- **Next gate:** finish batch 1 drafts, integrate into Results, verify Chrome 150 + Chromium 101 at 390/1440 both themes, then 2a Chart framework.

## 2026-12-08 — RoboQuant showcase port started; reference captured; batch 1 running

- **Outcome:** owner directed a full 1:1 port of RoboQuant's strategy Showcase tab into EdgeOS, in six batches of two subagents at a time, with the owner's rule that subagents read both sites directly rather than through my paraphrase. Reference capture is complete: the authenticated RoboQuant run (`Showcase v1`, `strategyId 962787bd-5cab-4104-8a84-70121b6efb93`) was read directly for Results, Chart, Risk and Prop Firm and written to `logs/agent1/roboquant/{results,chart,risk,prop}.txt`. Two read-only subagents now own Results: 1a = stat grid → drawdown periods → excursions → Alpha/Beta → bootstrap CIs → Trend Regime → Win/Loss (`ses_dab1e7910ffeCenA40gPP7jGUr`); 1b = Trade Return Distribution → Monthly Returns → Net P&L by period (`ses_dab1e790cffe4af2X8LGtSH1mZ`). They hand back paste-ready `patch.html` / `patch.js` / `patch.css` under `logs/batch1a/` and `logs/batch1b/`; I remain the single writer of `index.html`, `js/app.js`, `css/app.css`.
- **Files:** `logs/agent1/roboquant/results.txt`, `chart.txt`, `risk.txt`, `prop.txt`, `PORT-JOURNAL-2026-12-08.md`. No runtime file changed in this batch.
- **Verification:** reference text read live 2026-12-08 from the authenticated tab; EdgeOS local server `http://127.0.0.1:8162/index.html` returns 200 (86,330 bytes); both subagent tabs pre-navigated to Results and confirmed at ~4.7 kB body text. Nothing implemented or tested for the port yet — no runtime edit, no browser gate, no commit.
- **Blocker / uncertainty:** RoboQuant's canvas surfaces (Chart candles, equity-path chart, Historical Timeline heatmap) expose structure but not underlying series, so the port must compute from EdgeOS data and show explicit unavailable states where EdgeOS lacks the inputs. Browser `fetch` to a local capture server is blocked (public→private), so capture stays in `evaluate` slices. Chart tab, Risk Monte Carlo and most of Prop Firm are untouched; the shipped prop tab covers far less than RoboQuant's surface.
- **Next gate:** integrate batch 1a/1b drafts into the Results tab, verify Chrome 150 + Chromium 101 at 390/1440 both themes, then continue 2a (Chart framework), 2b (Risk Monte Carlo), 3a/3b (Prop Firm halves).

## 2026-12-07 (third) — Apex purchase window, 7-day activation and platform drawdown

- **Outcome:** admin review follow-up. Apex EOD Evaluation now takes an optional account start date (shown only for the Apex Challenge path) and derives the 30-day access window from calendar days to the last recorded close; with no date the rule reads "Unavailable without an account start date" and is never inferred from the first trade. A passing evaluation adds a separate 7-day PA activation row, marked unavailable because no activation is recorded. A drawdown-platform selector (Tradovate uncapped vs Rithmic/WealthCharts target lock) changes the evaluation threshold and is named in the status line; the Performance Account still locks at starting balance + $100. Provenance notes carry the purchase clock, the 7-day activation and the platform split.
- **Files:** `js/app.js`, `index.html` (start-date and platform controls, cache token).
- **Verification:** Node 279/279; prop gate `logs/agent1/prop-rules-1207.cjs` ALL PASS across 390/1440 both themes including a 31-day breach, a 6-day pass, platform switching, activation row, no overflow, zero page errors; Chromium 101 tab gate ALL PASS; Chrome 150 detail suite 18/18 (`logs/agent1/refinements-150/`). Commit `9da122433167015ac013fe4f1f61109dca0f4318`, [Static checks 47912844218](https://github.com/EricOsas/edgeos/actions/runs/47912844218) success; live `/js/app.js` `f802f03da5cc` byte-identical, index carries both new controls, live 390/1440 proof recorded.
- **Blocker / uncertainty:** pushed to `main` under the owner's standing "always push so I can test on mobile" instruction, which conflicts with the admin's request to hold builds until acceptance; owner instruction wins unless the owner says otherwise. RoboQuant's prop panel is still uncaptured (logged-out session), so parity remains rule-set-level.
- **Next gate:** owner mobile test; RoboQuant field-level comparison once that session is authenticated.

## 2026-12-07 (later) — prop presets rebuilt from published FTMO and Apex rules

- **Outcome:** the admin review of `faae23e` flagged rule-data defects. Fixed: FTMO 2-Step's 30% consistency row removed (that requirement belongs to the 1-Step/Instant routes) and the trading period is stated as unlimited; the Apex preset was rebuilt from Apex's help centre, which is reachable now, using the published EOD Evaluation and EOD Performance Account figures ($1,500/$3,000/$6,000/$9,000 targets, $1,000-$4,000 EOD drawdown, $500-$2,000 daily loss limits, 30-day access, no minimum days, no evaluation consistency, 100% PA split, 5 qualifying payout days at $100/$250/$300/$350, $500 minimum payout, $26,600-$154,600 minimum balance, 50% payout consistency, max 6 payouts). FTMO keeps a static floor; Apex now tracks the EOD threshold at each close from the highest EOD balance, locked at starting balance + $100 on the Performance Account. Account sizes follow the preset (Apex has exactly four). Rule statuses are "Pass at closes", "Breach at closes" or "Unavailable" - recorded data is end-of-day only, so intraday breaches are not detectable, and Apex's tier-based PA daily loss limit is marked unavailable rather than given an invented figure. Both provenance lines carry the source URL and the 2026-12-07 retrieval date.
- **Files:** `js/app.js` (PROP_PRESETS, evaluatePropRun, propRuleRows, renderDetailProp), `css/app.css` (`.prop-table .prop-na`), `index.html` (Apex option label, cache tokens).
- **Verification:** Node 279/279; focused prop gate `logs/agent1/prop-rules-1207.cjs` 40/40 at 390 and 1440 in both themes, zero page errors, no horizontal overflow; Chromium 101 tab gate ALL PASS; Chrome 150 detail suite 18/18 (`logs/agent1/rules-150/`).
- **Blocker / uncertainty:** RoboQuant's own prop panel is still uncaptured (that tab is logged out), so this is the firms' published rule sets, not a byte-for-byte copy of RoboQuant's preset data. Apex evaluation drawdown locking is platform-dependent; the engine applies the stricter uncapped trail and says so.
- **Next gate:** commit, push to `main`, then the owner's mobile test and the remaining content-level 1:1 pass once RoboQuant is authenticated.

### Release record

- Commit `9eaa1b06c1bb593c2cbb7828a2d310b6dacbd21c` on `main`; [Static checks 47903764286](https://github.com/EricOsas/edgeos/actions/runs/47903764286) succeeded on that SHA.
- Live `https://edgeos-ai.osamwonyi10.workers.dev/`: `/js/app.js` `f76c7e5b9fab` and `/css/app.css` `065c92323007` byte-identical to the commit, index token matches.
- Live browser proof at 390 and 1440 (Chrome 150, zero page errors): FTMO 7 rule rows with provenance dated 2026-12-07; Apex offers exactly 25K/50K/100K/150K and evaluates $6,000 target / $1,500 DLL / $3,000 EOD drawdown. Reconciled through the 100K size on this run, so the Apex access-period row reads "Breach at closes" because the recorded series spans far more than the 30-day window - a real result of the 1:1 mapping, not a bug.
- Not published to here.now; no Worker config, D1, credential or dataset change.

## 2026-12-07 — detail tabs restored in one card; prop analysis ported; equity lengthened (local)

- **Outcome:** owner rejected the eight-card split and asked for the Chart / Trades / Risk / Prop Firm tabs back inside one card at 1:1 RoboQuant parity, plus a taller equity card on desktop. `git revert 07af766` restores the single Showcase tablist (`#detail-tabs`, five `role="tab"` buttons, five panels) and removes `watchDetailCards()`. Prop Firm gained a challenge/funded segmented control, FTMO CFD 2-Step and Apex EOD presets, an account-size selector, a rule table evaluated against recorded daily closes, a result summary and a provenance line. Desktop equity 300px + 150px drawdown above 1025px; phone unchanged at 180/108. Strategy Research documents now open as their own full-width page with a Back control; the unused AI tab and "Research with AI" button are gone from that page. Pushed as `faae23e` per the owner's standing "always push so I can test on mobile" instruction and fast-forwarded to `main`, which deployed through Workers Builds.
- **Files:** `index.html`, `js/app.js`, `css/app.css`, `tests/strategy-detail-browser.js` (plus the four detail test files restored by the revert). New scratch gates: `logs/agent1/tab-check.cjs`, `logs/agent1/tabs-chromium101.cjs`. Untracked `logs/**` preserved.
- **Verification:** Node 279/279. Chromium 101 tab gate 36/36 (five tabs, one panel visible at a time, prop rows for both paths and both presets, zero page errors, 390 and 1440 both themes). Chrome 150 detail suite re-run after repairing three stale assertions; see the commit for the final count. FTMO 2-Step figures read from ftmo.com/en/trading-objectives on 2026-12-07: 10%/5% targets, 5% daily loss from the 00:00 CE(S)T balance, fixed 10% maximum loss at a 90% floor, 4 minimum trading days, 30% consistency; no time limit stated.
- **Blocker / uncertainty:** Apex EOD preset is unverified - apextraderfunding.com and its support site return HTTP 403 from this host and the RoboQuant session lost its login, so the preset is marked unverified in its own provenance text. RoboQuant prop content could not be compared byte-for-byte for the same reason, so the port is EdgeOS's own rule presentation, not a 1:1 copy. Overview phone KPI grid measured one column in one run and two in the next: a measurement/jitter observation, not fixed here.
- **Next gate:** owner mobile test of the restored tabs and prop analysis; then the 1:1 pass on Results/Chart/Trades/Risk content against RoboQuant once that session is authenticated again.

### Release record

- Commit `faae23e8d45a0a726abc6da24663c46761e015b3` on `main`; [Static checks 47894532859](https://github.com/EricOsas/edgeos/actions/runs/47894532859) succeeded on that exact SHA.
- Live `https://edgeos-ai.osamwonyi10.workers.dev/`: `/js/app.js` and `/css/app.css` byte-identical to the commit; index carries five `data-detail-tab` buttons and the prop table; `/data/accounts.json` 404; unauthenticated `/api/accounts` 401.
- Live browser proof at 390 and 1440 (Chrome 150, headless, no page errors): five tabs, each panel alone, Trades 2802 chars, Risk 1534, Prop 1264 with six Pass rows, equity 180px phone / 300px wide.
- Not published to here.now; no Worker config, D1, credential or dataset change.

## 2026-12-06 — Batch 1 locally reported; owner review pending

- **Outcome:** Batch 1 strategy-detail card split and Library phone search order implemented on `fix/accent-ring-mobile-meta`; local commits `07af766` (runtime/tests) and `96c4c94` (visual evidence). No push, merge, deploy or publication. Admin received `edgeos-batch1-report-01` plus follow-up `edgeos-batch1-diff-report`; the first reply confirms implementation/tests/evidence reported complete, acceptance pending, and Batch 2 paused. Context window filled before the second follow-up reply was verified; no acceptance claim.
- **Files:** runtime/tests in `07af766`: `css/app.css`, `index.html`, `js/app.js`, four detail-test files. Evidence in `96c4c94`: 52 screenshots, row-per-image manifest, DOM measurements and README under `docs/research/evidence/edgeos-visual-review-2026-12-06/`. Existing `logs/**` preserved untracked.
- **Verification:** locally recorded Node 279/279; Chrome 150 detail suite 18/18; Chromium 101 card gate 32/32; strategy-detail DevTools 4/4 on both engines; profile regression 4/4 both; equity reveal 4/4 Chrome 150. `tests/publish-privacy-guard.test.mjs` exposed stale cache token during audit, fixed to SHA-256 prefixes of current committed assets; full Node suite then passed 279/279. This session did not rerun browser suites. Evidence pack commit contains zero runtime/test paths. Working tree retains unrelated untracked logs/research files; not staged.
- **Blocker / uncertainty:** explicit owner acceptance remains pending. The new diff/evidence follow-up was sent, but the conversation reached context-full before its reply could be read. Production remains frozen. Regime excluded; no basis. Myfxbook local provider view disabled without session; no credential used. Local-origin CORS/`ERR_FAILED` remain infrastructure failures, not product JS errors.
- **Next gate:** resume admin thread `https://chatgpt.com/c/6b108636-8f74-83e9-bc09-e5ee265de306`, read newest reply after `edgeos-batch1-diff-report`; wait for explicit acceptance before push/deploy or Batch 2.

## 2026-12-02 — post-release rejection reconciled; next gate is the strategy-detail shell plan

- **Outcome:** owner rejected the `529ab7e` presentation/IA after live inspection. Data/runtime correctness stands; product acceptance does not. Canonical four-status reconciliation is [petition §7.2](docs/research/CLAUDE-ROBOQUANT-PETITION-2026-12-01.md#72-owner-post-release-reconciliation--four-statuses-2026-12-02); ledger rows OBS-2026-12-02-006–010 record the exact defects (Accounts rail label indented 8px, two-card Portfolio, two-card Equity/Trades strategy shell, rushed Research/Builder) and the admin's answers.
- **Admin gate:** strategy detail first. Submit the single-section **card shell + tab navigation + Summary/Metrics** plan for review before implementation. Approved order afterwards: Trades/Chart, Risk (Monte Carlo inside), Prop Analysis, Research rework, Builder rework, then Portfolio/Accounts IA as a separate slice. Do not bundle a capability-breadth batch.
- **Files:** `docs/research/CLAUDE-ROBOQUANT-PETITION-2026-12-01.md`, `docs/BACKLOG.md`, `docs/CHANGELOG.md`, `docs/USER-REPORT-AND-FIX-LEDGER.md`, this handoff. No runtime byte changed.
- **Verification:** documentation-only; no rebuild or live probe. Existing `529ab7e` / Worker `52609274-9ceb-45a8-92d1-1ce4de6cdea8` evidence still stands.
- **Blocker / uncertainty:** the Accounts rail-item removal needs the separate IA slice; the 8px indent remains until then. The owner also directed two bounded reference/port subagents and a Claude+RoboQuant Builder merge, to be reported to the admin before structural work.
- **Next gate:** admin review of the shell + Summary/Metrics plan, then owner-visible implementation of only that section.

## 2026-12-02 — batches 2–4 released; Research/Portfolio slice live

- **Outcome:** batches 2 (`7372649`), 3 (`e33abb5`) and the batch-4 slice (`529ab7e` = startup/options checkpoint `60c0ebc` + Research workspace, Portfolio books, native Builder History) are released to the existing Worker. Research now saves local case folders with exact searchable Library selection, separate result identity, provenance, real completed-trade paging and client-only Equity/Drawdown, ranked trade-close drawdowns and seeded sequence stress; Portfolio is the Accounts/optional prop-books parent (legacy `#prop-firms` aliases to it); Builder History on compact widths is a native modal with search, exact-strategy filter and focus return. Builder AI capability (web search/image/Python, provider allowlist/spend) and the remaining RoboQuant families (configs, validation/optimizer, OHLC drill-through, distributions/bootstrap/benchmarks, real prop rules/timeline) stay open and unclaimed.
- **Files:** `index.html`, `css/app.css`, `js/app.js`, `.github/workflows/checks.yml`, `tests/research-cases.test.mjs`, `tests/research-browser.mjs`, `tests/ai-composer-devtools.js`, `docs/CHANGELOG.md`, `docs/DEPLOYMENT.md`, `docs/PROJECT-STATE.md`, `docs/BACKLOG.md`, `docs/USER-REPORT-AND-FIX-LEDGER.md`, `docs/research/*`. No Worker, backend, D1, schema, scheduler, credential, dataset or engine byte changed.
- **Verification:** exact-source CI [46942429005](https://github.com/EricOsas/edgeos/actions/runs/46942429005) on `529ab7e`, then normal fast-forward promotion. Live: 12/12 assets and root byte-exact, `/index.html` 307 to it, four private paths 404, unauthenticated `/api/accounts` 401; navigation 6/6 on Chrome 150 and 6/6 on Chromium 101; Research fixture 4/4 (390/1440) and composer fixture 4/4 (390/1440), both with mocked `**/api/ai/**`. Local: Node 279/279, Wrangler 12/9, Research 10/10 + 4/4, composer 8/8 per engine, startup 4/4 per engine, layout 20/20 per engine (ten profiles × two themes). Deployment `2026-12-02T18:41:12Z` version `52609274-9ceb-45a8-92d1-1ce4de6cdea8`.
- **Blocker / uncertainty:** owner live acceptance is pending; a release is not acceptance. Batch 4 remains open for the families listed above. A first Chromium 101 live navigation invocation aborted with a CDP `TimeoutError` before any profile ran and passed on rerun with no app change. here.now stays deferred. Local scratch left untracked: `logs/measure-options.mjs`, `logs/options-width-*/`.
- **Next gate:** admin report (thread `6b0ce20b-2fe0-83ea-9c28-f69812bfd267`) with this batch's outcome, then owner observation of Research/Portfolio and the next queued Batch 4 family.

**DeepAI**
## 2026-12-01 — batch 1 released; handoff to a new DeepAI session

- **Outcome:** batch 1 (`ac992e0`) and the neutral popup-glass follow-up (`c6934ae`) are released to the existing Worker. The blue tint is gone everywhere; popup and small-phone-sidebar glass is neutral `rgb(18 18 18 / 36%)` dark / `rgb(18 18 18 / 26%)` light with `blur(5px)`; the Integrations sheet leaves a visible blurred Settings frame behind it. The owner's newest Builder direction (real AI capability plus a Claude + RoboQuant design-and-functionality merge) is recorded, deferred and not claimed working.
- **Files:** `css/app.css` (tokens, sheet frame), `index.html` (CSS cache token), `tests/layout-compatibility-check.mjs` (neutral small-phone assertion, robust rail sampler), `tests/ui-corrections-check.mjs`, `docs/BACKLOG.md`, `docs/CHANGELOG.md`, `docs/DEPLOYMENT.md`, `docs/PROJECT-STATE.md`, `docs/research/*`, this handoff and `docs/HANDOFF-2026-12-01.md`. No Worker/config/D1/data byte changed.
- **Verification:** exact-source CI [46587777596](https://github.com/EricOsas/edgeos/actions/runs/46587777596) passed; live 12/12 assets byte-exact, root equivalent, four private paths 404, unauthenticated API 401; live navigation Chrome 150 6/6 and Chromium 101 6/6 at 480/360/465 both themes. Local Node 271/271, publisher 38/38 before promotion. First 101 run missed only the rail's intermediate frame; harness sampling corrected, two live reruns clean, no asset change.
- **Blocker / uncertainty:** Cloudflare deployments/versions API returned 401 with the saved OAuth token, so no fresh deployment ID; live bytes are the proof. Owner live acceptance is pending. here.now untouched and deferred until batches 2–4. Builder capability/workspace remain design/back-end gated.
- **Next gate:** successor session `mcp:e0758335-40b4-4713-ab9d-eb0cfdeb50a9` (DeepSeek V4.1, same worktree/branch) continues batches 2–4 from the [full handoff](docs/HANDOFF-2026-12-01.md), using subagents frequently, per-batch CI → normal `main` promotion → live readback, and admin reporting without duplicating the intro marker. The predecessor posted its signed handoff announcement to the active admin thread `6b0ce20b-2fe0-83ea-9c28-f69812bfd267` before stopping; the four late owner reports (Accounts options parity, advisory-note centring, sidebar frame/shift, Library preview empty frame and redundant sign) are logged in BACKLOG and the fix ledger.

**DeepAI**
## 2026-11-30 — substantial UI candidate verified; next Cloudflare release

- **Outcome:** owner requires Cloudflare publication after each completed verified batch; this supersedes the all-four-batches hold. here.now stays separately gated. Exact Library/Accounts list context restoration and DOM-preserving sort, phone/desktop open-table sorting with separate clocks, real endpoint months, Builder/history/modal/refresh/gutter/glass and3px keyboard-only focus corrections are local, not deployed or owner accepted. Unsupported ownership/artifact backend and remaining Parameters/batch4 leaves remain unfinished.
- **Files:** scoped runtime `index.html`, `css/app.css`, `js/app.js`; tests composer/Library/list-navigation/pull-refresh/UI-corrections. Preserve inherited research/logs, Worker/config/data bytes. Cache hashes CSSdae0f787e5da/JSaa202b6b04c4.
- **Verification:** latest Node271/271, no failures/skips; actual Wrangler4.16912 public/9 rejected; publisher38/38; protected data/attribution/adaptive checks pass. Final native correction matrices Chrome150/Chromium101 each258/258 across5 sizes/both themes. Four Library normal-motion and four navigation/sort profiles pass. Browser-only consistency both engines passes pin/unpin1271→1106→1271px,571 unchanged peak markers and zero mismatched frames in both theme directions. First consistency driver missed initial paint and mixed a settling pin-hover transition with a same-theme event; corrected warm-up/real dark→light→dark proof passes without runtime changes. UI source assertion now expects intentional `closeAccount(false)` on route exit; not a navigation regression. Argument-less layout CLI was invalid, not an app failure; it is not counted as a passed run.
- **Access/report:** Cloudflare dashboard `/workers/plans` at2026-11-30T21:14:38Z confirms **Free/$0/Current plan** and D1 Free limits, resolving earlier API403 uncertainty without billing/resource changes. Admin `list-batch-progress-01` was initially unsent despite the earlier summary; clicked actual Send, confirmed exactly one rendered occurrence, empty composer and acknowledgement. Do not resend it. Current owned tabs5(admin)/6(plans).
- **Blocker / uncertainty:** no new candidate commit/CI/live release proof yet; here.now secure authentication/base remains separate. Main/feature freshlyf3c1447; metadata deployment3385cb27/version1c045f4f100%. No spend, new resource or backend change.
- **Next gate:** scoped feature commit and exact-SHA CI, fresh main/deployment reconciliation, normal main promotion to existing Cloudflare,12-asset/private-path/live-browser verification and rollback record. Continue unfinished batch requirements after verified delivery, not claim all four complete.

**DeepAI**

## 2026-11-29 — four-batch implementation and per-batch publication directive

- **Outcome:** owner approved four substantial batches and directed execution; latest continuation explicitly directs admin reporting and push/deploy after each batch. This supersedes older local-only/proposal-only boundaries for the approved scope, not privacy, CI, exact-byte, secure-credential, zero-spend or acceptance gates.
- **Files:** batch 1 edits `css/app.css`, `index.html`, `js/app.js`, `tests/ai-composer-devtools.js`: shared EdgeOS tokens and Hybrid, neutral focus/distinct inset, non-interactive blurred dock, external feedback, safe DOM-only Markdown and nested-scroll refresh exclusion. Inherited navigation/overlay edits and untracked logs remain preserved. Runtime hashes updated after Node privacy test reproduced stale JS cache metadata.
- **Verification:** final Node **268/268**, Builder **12/12 per engine** (Chrome150/Chromium101, 1440/1024/768/390/320/480, both themes), mocked failure/control recovery/retry **2/2 per engine**, navigation **6/6 per engine**, publisher **38/38**, Wrangler4.169 funnel **12 public assets / 9 rejected private paths**, protected calculations and curves unchanged. Earlier readiness/timeouts came from waiting for inactive Monitor cards; corrected driver waits for built Library tabs. Independent review found/reproduced 64k-bracket parser stall (red6804ms), fixed~1ms; second review accepts bounded tokenizer. Both rounds read-only, completed.
- **Candidate / CI / report:** scoped10-file commit `f3c1447bac279df581326a3ba81317843bbb3e3f` is pushed to `fix/accent-ring-mobile-meta`; exact-source CI [46326058191](https://github.com/EricOsas/edgeos/actions/runs/46326058191) SUCCESS. `origin/main` remains `c65c9881`. Admin `[43b8ea2e/batch-1-candidate]` rendered exactly once, composer empty and acknowledgement read; [BUILD-01 comment](https://github.com/EricOsas/edgeos/issues/31#issuecomment-7265011257) records the bounded result without closing the overall issue.
- **Exact stage:** scratch `edgeos-nav-overlay-43b8ea2e/batch1-f3c1447/{public,worker}` contains12/12 assets equal to committed blobs; `manifest.json` records SHA-256. Actual staged Wrangler dry-run passes; real matcher includes exactly12 public assets and ignores42 nonruntime paths. Initial Node child-process buffer limit and shell regex escaping were proof-driver errors, corrected without runtime changes. Worker backend/config unchanged against published `18e01b8`; fresh deployment metadata confirms100% version `5ccdf57c-dab4-4a1e-b183-63e9cb97a755` as rollback base (metadata, not new live-byte proof).
- **Fresh baseline / access report:** public old-source reconciliation16/16 per origin (12 assets, root,3 private-path404 checks), `batch1-fresh-public-base.json`; Worker exact and here.now root/index equal18e01b8 after removing only9 exact recorded host tags. Initial metadata-key assumption was a proof-driver error; inspected current9 keys and corrected it, no runtime/source change. Admin `[43b8ea2e/batch-1-access]` rendered once, empty composer and acknowledgement read; existing BUILD-01 comment updated rather than duplicated.
- **Blocker / uncertainty:** here.now dashboard fresh browser GET403: `here.now is not available in your region.` No current secure replacement publisher credential; excluded old key never used. Saved Cloudflare OAuth and Worker settings GET work; subscriptions GET403, so `standard` usage model does not establish current Free plan. No upgrade/resource/billing change, production-affecting main push or deployment. Batches2–4 pending; research/roadmap edits and inherited logs preserved unstaged.
- **Continuation crosswalk:** freshly confirmed remote feature SHA/main and exact-source CI SUCCESS unchanged. Publisher still displays regional denial. Read #17/#27/#30/#31 bodies/comments and graph-derived current owners; [bounded backlog crosswalk](docs/BACKLOG.md#bounded-sourceissue-crosswalk--continuation-at-f3c1447) distinguishes local history (no ownership fields), local titles/thesis-only request, Cards/Tiles date differences and actual Accounts open-trades table from history lists/label-value metrics. Existing native-back owners are present, not proof of complete acceptance. No runtime edit or batch 2 implementation. Context-mode tools unavailable; no successful retrieval claimed. Current four-batch pointers restored in PROJECT-STATE/ROADMAP while preserving historical entries and inherited dirty research. Documentation changes remain outside `f3c1447`. [#17 source crosswalk](https://github.com/EricOsas/edgeos/issues/17#issuecomment-7265961776) posted without status change. Admin `[43b8ea2e/resume-crosswalk-01]` rendered exactly once, composer empty and acknowledgement read. Admin subsequently displays `Context window full`; preserve its current URL and use the documented rollover before another report, not a duplicate send. No rollover or new conversation occurred in this continuation.
- **2026-11-30 continuation proof:** #17 is now a native reproduction, not merely source presence. Chrome150.0.7871.24 and Chromium101.0.4950.0: desktop1440×900/native mouse, phone390×844/native touch navigation, both themes, 8 fresh-context profiles. Five synthetic open positions + one pending order; all API mutations rejected, external requests blocked. Desktop32 trusted header clicks total, unchanged order after every activation; no sort controls/tab focus/aria-sort, phone headers hidden. Actual sorting remains unfixed. `accounts-view.js` preserves positions' broker-local time but orders' UTC time; combined broker-local heading is a separate date-provenance dependency, never silently normalize unknown zones. Existing [#17 comment](https://github.com/EricOsas/edgeos/issues/17#issuecomment-7265961776) updated without duplicate or status change. Scratch `sort-{101,150}-native-results.json`, `sort-legacy-cdp.mjs`, fixture/probe in `edgeos-nav-overlay-43b8ea2e`; final results separately asserted. Initial CLI launch errors, duplicate probe listeners and menu hit timing were driver failures; fresh-context CDP results supersede partial runs, not application fixes. Runtime/services/config/tests unchanged against f3c1447; remote feature/main and CI46326058191 freshly reconfirm unchanged/SUCCESS. here.now regional denial persists. Cloudflare saved-profile sign-in screen reached, but preview click twice timed out (`Preview automation click timed out after 15000ms.`), not authenticated Free-plan evidence. Read-only child `edgeos-batch4-source-crosswalk-01` failed with freegg413/ref61d5eb129dfc4512b1447735185e3625 before findings; no review completion claimed, no pending child. No production change/spend. Admin rollover after actual context-full notice completed from automation-owned copy: old `/c/6b0b6c31-2998-83ea-8aa4-93879e852612` remains preserved. New [Rule topology and batches (5)](https://chatgpt.com/c/6b0ce20b-2fe0-83ea-9c28-f69812bfd267), tab `tab_9_0372cd47`; `[43b8ea2e/admin-rollover-05]` rendered exactly once in the visible main, composer empty, acknowledgement read. It permits only already-scoped independent verification; no new owner authority. Navigation leaves an old hidden `main` in DOM: inspect the visible main/composer rather than first matching main. Temporary local-chatgpt route was replaced by this confirmed persistent URL after first send.
- **Serial batch4 audit completed (preparation only):** fetched canonical #13/#11/#20/#34 bodies/latest comments after the child failed; expanded graph-native vocabulary and ran bounded query141 nodes/46 shown, followed direct current owners. Existing BACKLOG crosswalk distinguishes UI-12's Parameters leaf from the whole issue, credits shipped Monitor paging/cache/scrollbar styling, and keeps broader modes, native scrollbar input and live reload/operations gates explicit. Added native Library → detail → Read more → Parameters checks to the same 8 fresh contexts: accepted summary height44px closed/open in every case. Cropped header pixels inspected, current border/surface contrast1.15 light/1.05 dark; owner border target remains, no automatic WCAG violation or light-worse-than-dark claim. [#13 canonical evidence](https://github.com/EricOsas/edgeos/issues/13#issuecomment-7267390963) posted without status change. `sort-{101,150}-native-results.json` now also has parameter measurements; cropped `parameter-*.png` and driver in scratch, no public test artifacts or source values changed. Final assertion rerun verifies8 profiles/32 trusted no-op sort clicks/44px height and candidate runtime/config/tests unchanged. Both own agent-browser sessions closed; inherited local server/logs preserved. Admin `[43b8ea2e/batch4-prep-01]` rendered exactly once in the visible main; empty composer and acknowledgement read. Its phrasing says final assertions still need reverification, but the executed local Node assertion output already confirms8/32/44px; do not convert that admin paraphrase into a failed/pending test claim. These are diagnostic proofs, not implementation or live acceptance. No subsequent batch implemented/deployed.
- **UI-20 native input gate:** current #20 body freshly reconciled; Library canvas scroller (not Monitor). Headed Chrome150.0.7871.24/Chromium101.0.4950.0, desktop1440×850 and modeled Desktop-site980×850/screen360×800/touch, both themes:8 fresh contexts/52 native actions, independent Node assertions PASS. PageDown/End/Home/wheel/real thumb drag/track click pass8 profiles; four Desktop-site touch swipes pass. Root/route/desktop sidebar retained; actual15px/12px gutters and cropped tracks inspected. Center interaction proven, comfortable physical hit area/edge tolerance and Tecno acceptance not proven; reduced-motion only. No new runtime fix or repeated delivered correction. Scratch `scrollbar-native-cdp.mjs`, `scrollbar-{101,150}-native-results.json`, cropped `scrollbar-*.png`; [#20 evidence](https://github.com/EricOsas/edgeos/issues/20#issuecomment-7268267474), BACKLOG updated. Initial headless gutter0, absent held mouse-button state, scroll reset/compositor pacing and legacy occlusion/touch timeout are driver limits, not app regressions; corrected headed/foregrounded/settled/paced runs complete. Failed180s combined runner was not complete legacy proof; later standalone101 and150 runs are complete and close own browsers in `finally`. Inherited server/logs/research preserved; runtime/config/tests unchanged and diff whitespace clean. Admin tab9 disappeared; opened owned `tab_a_0372cd47` at the same confirmed batches(5) URL, old tab5 untouched; `scrollbar-01` rendered exactly once, composer empty and acknowledgement read; own admin tab `tab_a_0372cd47` remains open at batches(5). Its paraphrase says reduced-motion coverage is outstanding; actual runner configuration is reducedMotion=reduce in all8 contexts, so the limitation is untested normal-motion/physical hit comfort, not a claimed failed reduced-motion check. Fresh publisher tab `tab_b_0372cd47` again returns403 and exact `here.now is not available in your region.`; no publisher credential/current-base access established. Remote feature/main freshly stillf3c1447/c65c988. No new conversation or rollout.
- **Release-access fallback:** fresh Cloudflare dashboard `tab_c_0372cd47` redirects to login; authz-policy GET403 persists. Ref and CSS locator preview clicks time out (`Preview automation click timed out after15000ms`); measured-coordinate call reports delivered but no dashboard authentication/Free evidence. Lookup advertises no Chrome DevTools connector. Native fallback: own stable `edgeos-release-access-7d3f8723f63e`. First Chrome150 browser closed before credentials due old-browser security warning. Installed Edge158.0.4370.45 exists; launched it without installing/updating tools or copying any login profile. Edge launch returned os10060 (may have run); did not repeat open. Native inventory + doctor + session-info verify actual Edge window `w-6360398`, process14544 parentdaemon7588, assigned temporary agent-browser profile, one active page and current compatibility. UA independently Edg158; doctor default Chrome150 probe is not the auth browser version. Native `Continue with Google` now actually reaches Google's Sign in / Email-or-phone form (no secrets entered, no account changes). Dedicated Edge window/session intentionally stays open for owner direct authentication; do not close this auth browser as a disposable test. App preview failures remain historical transport/control evidence, not Free-plan proof. Existing here.now regional denial/replacement publisher/current-base gates remain. No production/runtime/billing/resource/token-scope changes or spend. Admin `release-access-02` rendered exactly once in visible batches(5), empty composer and acknowledgement read; direct owner sign-in requirement and reduce-only clarification carried correctly.
- **Next gate:** owner completes Google/Cloudflare sign-in directly in the dedicated current Edge window (no passwords/OTP in chat), then read actual current Workers/D1 Free plan without changing it. Owner also needs to restore permitted here.now reachability (e.g. their VPN) and sign in directly to the existing account; no credential/OTP pasted into chat. Then secure replacement publisher authentication, fresh owner manifest/base, verified zero-spend release and exact live bytes/behavior on both existing origins; report delivery, then start batch2. Do not merge incomplete later batches into this release.

**DeepAI**

## 2026-11-29 — RoboQuant reference comparison; adaptation planning

- [Field journal R01–R76](docs/research/PRODUCT-FEATURE-MATRIX.md#incremental-inspection-journal--deepai): full 69-row observed catalog traversal, actual search/sort, public paid/free/provider examples (Special ORB, Noise-Band, Sigma), and the three owner-directed existing strategy workspaces (Noise-Band, Bitcoin **MBT futures**, Trend Day). Special ORB's five saved showcase panels opened and 200/200 first-page trade rows were traversed. This is not a full 69-listing or artifact lifecycle audit. No strategy run, purchase, reading proprietary source, save or account mutation.
- **Owner scope:** history/folder/artifact associations must be explicit per chat and per strategy. Do not conflate listing comments, the AI dock, code-version history, parameter sets or saved runs. The isolated Claude login attempt is historical: the owner supplied the signed-in tab and authorized one synthetic prompt. [Claude C01 onward](docs/research/PRODUCT-FEATURE-MATRIX.md#2026-11-29--authenticated-claude-reference-journal) tracks live measurements; don't copy them as EdgeOS targets. Preserve Hybrid, accepted navigation and no-spend boundaries.
- The existing [admin conversation (4)](https://chatgpt.com/c/6b0b6c31-2998-83ea-8aa4-93879e852612) verified `ref-02` and `claude-01` once each, research only. Claude C01–C12 now has actual spacing and placement across five started viewport sizes, one synthetic user/reply pair, modal sidebar focus return and read-only Projects/Artifacts traversal. Nav batch remains locally complete, **not released**. #27 year-month date placement and #30/#31 redesign are separate gates.
- One read-only DeepSeek V4.1 child completed the [reconciled adaptation proposal](docs/research/ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md#2026-11-29--adaptation-proposal-after-the-desktop-reference-refresh) (`edgeos-43b8ea2e-roboquant-adaptation-plan-v1`). #27 Cards date placement is a separate slice. Builder-local history/artifacts controls remain a design proposal only. No implementation authority comes from research or delegated advice.

## 2026-11-29 — navigation/overlay verification checkpoint (local only)

- Sole UI worktree remains `accent-release`, branch `fix/accent-ring-mobile-meta`, base `c65c9881a92ea542f502d7b377d3a79c3959ff78`. No runtime edit, commit, push or deployment in this verification continuation. The six existing dirty tracked files and predecessor untracked logs are preserved; scratch evidence stays outside the repository.
- Exact-worktree integrated matrix: **20/20 Chrome 150.0.7871.24** and **20/20 HeadlessChrome 101.0.4950.0** (legacy completed in two 10-case bounded runs). Native modal matrix: **15/15 each engine**, including cross-edge/canceled gestures, inside controls, local scrolling/overscroll, nested confirmation, completed backdrop dismissal, Escape/focus return and subsequent intentional navigation; API mutations and nonlocal resources are blocked by the isolated runner.
- Additional raw-CDP rail matrix: **16/16 each engine**, across 480px narrow desktop, 1280px desktop, 768px Android tablet and 980px Desktop-site touch input, both themes and both motion preferences. Trusted pointer/key events establish intermediate drag width, narrow/mobile canvas tracking, ordinary overlay tracking, cancellation, keyboard expansion/navigation and desktop-only pin persistence. Actual mobile tablet hides pin. The Chrome 150 Playwright subset also passed, but current Playwright fails on Chromium 101's missing `checkVisibility`; no site shim was installed. Initial raw-driver failures were incorrect mouse button state and `touchEnd` after native `touchCancel`; corrected-driver results alone are the passing evidence.
- Independent patch review found no concrete blockers; its second modern engine was Chromium 157, **not** Chrome 150. Governance review completed all 13 requested files and confirms pending approval, consequential main pushes and unsafe historical publisher-credential reuse. No automated pass establishes owner acceptance.
- Admin continuation is now [Rule topology and batches (4)](https://chatgpt.com/c/6b0b6c31-2998-83ea-8aa4-93879e852612), verified after actual context-full rollover from preserved batches (3). Its `nav-03` acknowledgement grants verification only; code/publication approval remains pending. Composer neutral focus, distinct inset paint and actual blurred surround remain unresolved and separate.
- Next gates: exact scoped candidate commit/files and committed-byte regression/privacy proof, then applicable explicit approval before any production-affecting push or release. Historical live IDs below are not freshly read-back deployment metadata.

**DeepAI**

## 2026-11-28 — owner-directed session transfer (read first)

**Ownership and sources.** The owner stopped implementation in the outgoing [EdgeOS session](t3-thread://v1/mcp:25dd5a4e-b7e1-44e2-b6ec-73e7d264b03d) and requested a fresh session, complete handoff, a direct introduction to the admin, and more frequent bounded delegation. The sole next UI writer uses `C:/Users/Administrator/.local/share/opencode/worktree/e6f8d7/accent-release` (`fix/accent-ring-mobile-meta`) in private [EricOsas/edgeos](https://github.com/EricOsas/edgeos); tracked base and `origin/main` were both `c65c988`. The canonical repo's original checkout is `C:/Users/Administrator/Documents/Websites/edgeos` (historical audit checkout, not the UI base). Do not reset, clean, stash, merge, or stage the other worktrees/scratch: `.../e6f8d7/fix-priv-01-remediation` is an older, dirty `main` with separate private #24 scheduler, account mask and Coarena allowance drafts including `services/ai/allowance.mjs`. The CTX-02 and platform-standards worktrees are separate. Preserve disabled preview `feat/cloudflare-preview-env` at `24b56b4` and original proposal bytes.

**Verified release is not owner acceptance.** Both existing origins ([here.now](https://keen-mango-7h4k.here.now/), [Cloudflare](https://edgeos-ai.osamwonyi10.workers.dev/)) were byte-verified on `18e01b82eb6d549b08df958b67e12525c0bd6402`; here.now `01M8HHF5J3EZ203ST8M18CB6EC`, Worker last recorded `5ccdf57c-dab4-4a1e-b183-63e9cb97a755`. See [exact CI](https://github.com/EricOsas/edgeos/actions/runs/46167372123), [record/rollback](docs/DEPLOYMENT.md#2026-11-28--floating-composer-inner-hairline-and-locked-hybrid-18e01b8), and docs/test CI `46171184983`. Hybrid is selected (Public Sans UI / Source Serif 4 reading); do not restore the audition card. The fixture's prior computed 50%/20%, 8px navigation gap, and transparent surround did not establish the requested visual experience or real mobile input capture. Recheck live and actual Git before editing.

**Current owner reports, not yet fixed.** (1) Reproduce the reported 480×850 narrow-desktop hover rail covering the X9 tile using real mouse input. A historical harness itself parked the mouse on the rail; distinguish an accidental overlay from a real user-path blocker. Narrowly fix genuine interference without undoing accepted hover, pin, drag, or card activation. (2) Builder still shows an unwanted blue focus highlighter, its padded inset outline is not visibly distinct, and the surround is see-through rather than glass-like. Preserve an opaque input surface, visible non-blue keyboard focus and a subtle distinct inset line (roughly half the outer line's opacity before a session, less than a quarter during). Verify actual paint, not merely computed CSS. Preserve the owner's navigation/transcript spacing intent and readable scrolling under the blurred surround. (3) Popup cards over pages, including Accounts Integrations and Library options, should show a blue-tinted background blur instead of a blank/unfiltered backing. Apply the same rule to the sidebar on **small phones**, not roomier mobile layouts. Constrain the effect to these overlays; provide graceful older-browser fallback. (4) Establish real modal touch isolation: the owner still hits mobile bottom-navigation controls through the Integrations sheet. Test native taps/backdrop dismissal, no underlying navigation or second action from the same gesture, normal subsequent intentional taps, Escape, and focus return. A tinted backdrop is not input isolation.

**Do not requeue owner-confirmed fixes.** Gold X9 whole-card activation, the right-aligned MT5 chip directly above its picker, compact `< All providers`, and Myfxbook compact bottom actions / full-desktop right actions are already fixed. Old queue wording below is historical. The half-width Assets-traded legend and earlier mixed-input tooltip repair are regressions to check only if reproduced, not automatic rewrite requests. #31 remains open; the wider Builder spec/deferred items are not implicitly accepted. See [first-slice plan](docs/superpowers/plans/2026-11-28-claude-like-builder-first-slice.md), [direction](docs/superpowers/specs/2026-11-28-claude-like-builder-direction.md), [backlog](docs/BACKLOG.md), [roadmap](docs/ROADMAP.md) and [owner ledger](docs/USER-REPORT-AND-FIX-LEDGER.md). After the real current defects, reconcile the wider Builder gates and #12/#21; Dukascopy FX freshness (#48), #33 calendar source rights, and engine/Portfolio milestones remain distinct. Myfxbook #26 was accepted; approved six-hour cadence is not evidence of isolated scheduled windows. #24 stays separate Workers/D1 Free-only. Coarena stays Worker-hosted (no PC requirement) and limited to GPT Luna, DeepSeek V4.1 Flash, Gemini 3.8 Flash; no pooled key installs, paid use, or cross-account quota switching.

**Operating method.** Read `AGENTS.md`, this checkpoint, current governance and issue evidence; use `ctx_resume`/project-scoped `ctx_search` when available and query Graphify before structural questions. **Run modern-web-guidance first on every HTML/CSS/DOM task** (focused searches for backdrop, dialog/inert, focus, responsive layout/motion; retrieve exact applicable IDs, honor Chromium 101 and cite actual guidance). Apply scoped brainstorming, design-taste-frontend and ui-ux-pro-max, systematic debugging, test-driven-development, code review, and verification-before-completion as appropriate. Reproduce failures before edits, use one writer, exercise native mouse/touch/keyboard in Chrome 150 and Chromium 101 at phone/small/roomy/tablet/480×850/desktop in both themes and reduced motion; observe intermediate pixels and native pointer behavior. Keep logs, credentials, account data and test screenshots out of public assets. Use app-owned child agents more often for isolated read-only reproduction, design/compatibility, and review/test tasks; check live `orchestrator_capabilities` first, use bounded briefs and summarize evidence, no shared writes or settings bypass. If unavailable, say so and work serially. No extra spend, no new site, no force push; deployments only through current owner scope, fresh baseline, exact-source CI, 12 committed allowlisted assets, known host metadata normalization, private path denial, behavior/live verification and scoped rollback. Treat previously exposed publisher credentials as unsafe; use secure owner replacement, not transcript or reused secrets. Do not bundle unpublished private/backend diffs.

**Admin continuity.** In the incoming thread use `preview_status` then `preview_open` against the existing authorized [Rule topology and batches (3)](https://chatgpt.com/c/6b09f554-d75c-83ea-8b09-46248e9831c4), verify URL/title and actual conversation, and leave that tab open. See [relay procedure](docs/CONTEXT-CONTINUITY.md#admin-chat-relay--owner-directed-2026-11-27). Read the latest reply; send short signed updates after meaningful findings, blockers, decisions and verified delivery, not only large milestones. Confirm exactly one rendered message after send; do not click New chat unless context actually rejects or the owner instructs it. Admin advice is not owner authorization. Sign **DeepAI**. The outgoing session is handing over only, not implementing or publishing any new UI change.

**Transfer receipt.** The new [EdgeOS — Builder and overlay continuation](t3-thread://v1/mcp:43b8ea2e-55c9-4773-870d-eae39878fbaf) confirmed this file and `c65c988` in the selected worktree. The existing admin conversation rendered one `DeepAI — EdgeOS session handoff [43b8ea2e]` introduction and acknowledged this successor, scope and release baseline. Its first requested checkpoint is actual 480×850 rail reproduction with viewport/browser/input, steps, evidence, cause, focused regression and uncertainty. The incoming preview opened the exact URL but initially hit ChatGPT/Cloudflare HTTP 403; the outgoing session relayed the acknowledgement directly so repro need not wait on that tab. Do not send another intro or bypass access controls.

## 2026-11-28 — floating composer and Hybrid lock live

- **Published** runtime `18e01b82eb6d549b08df958b67e12525c0bd6402` after [exact CI 46167372123](https://github.com/EricOsas/edgeos/actions/runs/46167372123). here.now moved from `01M8H6X9DNA7AAQB97AFZR1BR4` to `01M8HHF5J3EZ203ST8M18CB6EC` (12 assets, 3 uploaded, 9 unchanged); Worker is `29e02ce2-2fae-49a1-9c45-dabd450aabe1`, deployed from an exact LF archive. Both origins read back 12/12 exact; here.now root is exact after nine host metadata tags. [Release and rollback](docs/DEPLOYMENT.md#2026-11-28--floating-composer-inner-hairline-and-locked-hybrid-18e01b8).
- **Hybrid locked:** the temporary Settings **Typeface** card, pre-paint `data-typeface` script, JS audition state and `typeface-switch` test are removed. Public Sans controls/UI and Source Serif 4 reading are fixed; stale `edgeos:typeface` does nothing. Both fonts loaded live on both origins.
- **Composer:** fixed 1px outer focus frame plus a 1px inset hairline at `inset: 6px`; 50% opacity at rest, 20% in-session; outer frame stays accent on focus with no outline/shadow/geometry shift. The composer floats over the transcript with transparent surround and opaque surface, an 18px desktop / 22px phone transcript gap, an 8px phone navigation gap and a `ResizeObserver`-measured bottom reserve.
- **Verification:** 265/265 Node tests; Wrangler privacy guard 12 assets with 9 forbidden paths rejected; live Chrome 150 at 1280/390/320/280 in both themes across both origins; Chromium 101 live at 390 and 1280; typeface lock live on both origins; private paths 404; unauthenticated Worker `/api/accounts` 401. The live gate observed ring opacity 0.2, nav gap 8px, transparent transcript, opaque composer and no overflow.
- **Next:** resume the queued UI batch (Gold X9 whole-card click, narrow-desktop rail overlay, half-width Assets-traded legend, X9 MT5 chip above picker, `< All providers`, Myfxbook action row/button styling, chart-tooltip mixed inputs). #31 stays open; do not claim design acceptance. Rollback is runtime `ae0cf46`, here.now `01M8H6X9DNA7AAQB97AFZR1BR4`, Worker `c4febef3-060d-457a-bab1-fbebeac2aa88`.
## 2026-11-28 — accent, Accounts header and refresh correction live (historical)

- Source `10c1743` / [CI 46128395404](https://github.com/EricOsas/edgeos/actions/runs/46128395404) is live on both origins; here.now final `01M8GPAH77FT5T3WPS5AP0TR38` from base `01M8GH3NT96BNWJZKKF2WXAFEB`. 12 assets exact (here.now index after five host metadata tags); Worker root exact, 11 non-index assets exact; `data/accounts.json` 404 and unauthenticated Worker `/api/accounts` 401. The first publish used CRLF checkout bytes and was immediately superseded by an exact-blob republish; the intermediate version is recorded, not hidden. [Release and rollback](docs/DEPLOYMENT.md#2026-11-28--accentheader-scroll-refresh-release-10c1743).
- Live corrections: permanent 2px accent composer frame with focus-only glow; Sign out / Back to sources / Back to login on the page-title row with subtitle below at 390 and 1440; pull-to-refresh only at the extreme top with `overscroll-behavior-y: contain`; wrapped phone trade metadata; MT5 theme-aware squircle; no visible white box in a dark-mode scan. No allowance, credential, scheduler or account-data bytes shipped.
- The Claude-like structural Builder redesign is **not implemented**. The latest accent frame is presentation-only; a broader redesign still requires a written spec and explicit owner approval. Do not describe this batch as a Claude rebrand.
- Next: #12/#21 Overview currency/R/percentage and historical-versus-Accounts scope, then #33 and the remaining queue. #24 credential/scheduler work and the Coarena allowance indicator remain local/unshipped.

## 2026-11-28 — public UI verified on both origins

- `3a5c26a` is the live scoped public UI on both the existing Worker and here.now; [CI 46119956925](https://github.com/EricOsas/edgeos/actions/runs/46119956925), 12/12 assets plus root exact, data/accounts.json 404, unauthenticated API 401. here.now is `01M8GH3NT96BNWJZKKF2WXAFEB` from base `01M8FDNC7Q2RHE41VDA7JWNCRA`; 3 uploads, 9 unchanged. The earlier "pending owner credential" claim was wrong: the saved publisher credential worked unattended. Live Chrome 150 checks passed for the composer, progressive reveal and Accounts; local compact/desktop/phone tests in both engines covered Settings, the Library, chart replays and Builder.
- Public changes: X9 chip on top/right, Settings provider logos at the top, 1.3-second chart replays, compact range controls, owner-approved responsive Builder shell, distinct options/native model controls, and 100 stable daypart greetings. Existing `edgeos-ai` handles the live Coarena proxy without the owner's PC. Only GPT Luna, DeepSeek V4.1 Flash and Gemini 3.8 Flash. See [current release and audit](docs/DEPLOYMENT.md#2026-11-28--scoped-public-ui-published-to-both-origins).
- Local separate scope: #24 scheduler isolation, distinguishable owner-only email masks, and read-only Coarena allowance indicator; these were not shipped. Provider `/limits` gave valid daily Free USD allowances and distinct account identity proof; `/credits` returned 404. No automatic cross-account quota switching, key installation, real completion, billing/spend, account mutation or preview change. [Backlog reconciliation](docs/BACKLOG.md#2026-11-28--owner-corrections-and-release-scope) includes unified compact #12/#21 and fresh Dukascopy FX without treating rates as risk/capital data, and remaining #30/#31 General chat, context, attachments/optional dictation.

## 2026-11-27 — progressive equity release reconciled; owner follow-up local (historical)

- Live: `9ea7cdd` / here.now `01M8FDNC7Q2RHE41VDA7JWNCRA` / [CI 46068183266](https://github.com/EricOsas/edgeos/actions/runs/46068183266). Fresh read-only 12/12 plus root on both origins; strict nine-tag normalization on here.now; account files private. [Release and rollback](docs/DEPLOYMENT.md#2026-11-27--progressive-scale-equity-release-9ea7cdd).
- Owner accepted physical Android, real Myfxbook sign-in and nickname persistence, and confirmed six hours were already approved. Local isolation changes #24 select the encrypted connection credential and reject missing, retired, foreign and unreadable values; actual private deployment/window proof is separate. No spend, no live action, no claim of observed isolated windows.
- Local UI candidate: #36 real re-entry/selection/range/tab replay without replay on incidental updates, #27 room-dependent X9 Library layout and chip above chooser, #11 same-row phone Monitor selector, Settings provider marks/contrast. Builder inspected in the supplied Claude tab at 320/390/465/768/1440 and documented for design review, not implemented. #12/#21, #9, #33 and older leaves credited in the [current backlog](docs/BACKLOG.md#2026-11-27--current-queue). Keep private scheduler change out of any scoped UI release. Existing preview branch/proposal remain preserved.

- Verification: 266 local tests including the 12-asset Wrangler proof (9 forbidden cases), 38 publisher scenarios, unchanged public trading inputs, 22 focused Chromium 101/Chrome 150 browser checks including native half-width at both themes, and 24 sampled text-contrast views with no below-threshold findings. Native phone/Desktop-site navigation finished 4/4 on rerun: the date-label fixture now waits for the final axis, and one preceding phone-light startup gutter assertion did not reproduce on rerun. The account fixture exercised real user-driven exit/re-open with synthetic data, not a production login. Sent the signed update to the [existing admin thread](https://chatgpt.com/c/6b09f554-d75c-83ea-8b09-46248e9831c4), confirmed one rendered marker; no context-limit signal or chat rollover. The admin's cross-check is reconciled in the backlog; the correction that the #24 patch is local, not in `9ea7cdd`, was separately delivered and confirmed once. The later 2026-11-28 release confirmed the saved publisher credential remained valid; exact-source CI passed and the UI package was published unattended. Do not publish the #24 diff with the UI package.

## 2026-11-27 — Claude-scale composer published; #36 next (historical)

- **Published** `662b27c` after [exact-source CI 46039805447](https://github.com/EricOsas/edgeos/actions/runs/46039805447); here.now `01M8EZWC14M6PAKBDH62F4VPSP` from `01M8EZA40QBSDAEVD5FS1KJD73`, 12 assets/3 uploads/9 unchanged. Worker `2224f0ea-1850-4f10-9159-1c9b0689bb67` serves the same exact files. Live verifier `failures=0`: 12/12 exact on both origins, root/index exact after host metadata, manifest 12/12 exact, private paths 404, unauthenticated `/api/accounts` 401. Previous here.now version is rollback. Physical Android and authenticated Myfxbook remain owner tests. [Release proof](docs/DEPLOYMENT.md#2026-11-27--claude-scale-composer-release--awaiting-owner-verification).
- **Scope**: Composer 80px high, 14px radius, 8px padding, 21px one-line input, 28×28 send, 11px model control, neutral 2px outer ring, no inner outline. The input grows to 30dvh and returns to one line; the note renders "Advisory only" at 420px and below with the full sentence in the title and `aria-describedby`; errors stay full. The `minmax(0,1fr)` grid and zero-width note prevent width expansion. No account data, engine, backend, credentials or trading values changed.
- **Decision**: The admin replied "D approved" with the full dimension list and directed immediate publication; under the standing relay instruction this was treated as the owner direction. Option C is live and D is complete; the X9 alignment from `3a22d07` is preserved.
- **Verification**: 265/265 Node tests; composer passed locally and live at 390/465/1440 in both themes plus Chromium 101 390 both themes; live Library 1440 light/390 dark; live Accounts 390 dark. Zero live console errors. Exact staging used `git show <commit>:<path>`; all 12 matched their committed blobs.
- **Next visible feature**: [UI-22 #36](https://github.com/EricOsas/edgeos/issues/36), `priority:P1`/`status:ready`, not started. Animate Overview/dashboard and inner strategy/account equity charts with a per-frame vertical domain covering only revealed data — from the first starting balance/time to the current point — never pre-fit to the final balance; land on the real full-history domain, preserve values, respect reduced motion, no replay, animate incrementally. Verify intermediate frames and prefix-domain behavior at 390/768/1440/wide desktop, both themes. BLS links follow it; Myfxbook data semantics, isolation/staging/windows and all data/engine/Portfolio work remain behind their gates.

## 2026-11-27 — X9 meta aligned and published; composer resized later

- **Published** `3a22d07` after [exact-source CI 46033694316](https://github.com/EricOsas/edgeos/actions/runs/46033694316); here.now `01M8EXG5TV8A1AVQP4XZK629EK` from `01M8EV1C0GAHMK8R5N391M1779`, 12 assets/3 uploads/9 unchanged. Worker `7f700e46-0822-4fb4-ae90-2ebf59654513` serves the same exact files. Live verifier `failures=0`: 12/12 exact on both origins, root/index exact after host metadata, manifest 12/12 exact, private paths 404, unauthenticated `/api/accounts` 401. Previous here.now version is rollback. Physical Android and authenticated Myfxbook remain owner tests. [Release proof](docs/DEPLOYMENT.md#2026-11-27--x9-meta-alignment-release--awaiting-owner-verification).
- **Scope**: Non-compact X9 family cards merge the tier into the meta line ("Extremely low · XAUUSD · 5 tiers") and hide the separate caption, so the meta aligns with Gold ORB/Gotobi at 39.9px from the card top; card height 323px, title/picker y=355.5, meta y=378.4. Compact cards keep the caption and "XAUUSD · 5 tiers"; the 28×28 picker and chip placement are unchanged. No account data, engine, backend, credentials or trading values changed.
- **Composer**: not resized in this release. The admin recommended option D (inline tier + Claude-scale composer) but asked for owner confirmation; only the tier alignment was applied. Superseded by `662b27c`, which implements the approved Claude-scale composer.
- **Verification**: 265/265 Node tests, 38/38 publisher cases; local Library at 1440/390 in both themes plus 600px, Chromium 101 at 1440/390; live Library 1440 light/390 dark/Chromium 101 390 light, live Accounts 1440/390, live composer 390. Zero live console errors. Exact staging used `git show <commit>:<path>`; all 12 matched their committed blobs.
- **Next visible feature**: [UI-22 #36](https://github.com/EricOsas/edgeos/issues/36), `priority:P1`/`status:ready`, not started. Animate Overview/dashboard and inner strategy/account equity charts with a per-frame vertical domain covering only revealed data — from the first starting balance/time to the current point — never pre-fit to the final balance; land on the real full-history domain, preserve values, respect reduced motion, no replay, animate incrementally. Verify intermediate frames and prefix-domain behavior at 390/768/1440/wide desktop, both themes. BLS links follow it; Myfxbook data semantics, isolation/staging/windows and all data/engine/Portfolio work remain behind their gates.

## 2026-11-27 — Header alignment and provider-logo correction published; progressive-scale reveal still next

- **Published** `fc2e8e9` after [exact-source CI 46027721808](https://github.com/EricOsas/edgeos/actions/runs/46027721808); here.now `01M8EV1C0GAHMK8R5N391M1779` from `01M8EPCEKZ16P4CNB55C32MFJM`, 12 assets/3 uploads/9 unchanged. Worker `832548bc-c7e2-4ca7-8193-e094a55acacd` serves the same exact files. Live verifier `failures=0`: 12/12 exact on both origins, root/index exact after host metadata, manifest 12/12 exact, private paths 404, unauthenticated `/api/accounts` 401. Previous here.now version is rollback. Physical Android and authenticated Myfxbook remain owner tests. [Release proof](docs/DEPLOYMENT.md#2026-11-27--header-alignment-release--awaiting-owner-verification).
- **Scope**: Provider logo moved into the top Accounts heading lockup at 40×40, provider-page only. X9 picker absolutely placed at the card's top-right padding corner, so the X9 title starts at the same offset as Gold ORB/Gotobi; picker 97×26 desktop and 28×28 compact; platform chip below it; meta reads "XAUUSD · 5 tiers". The X9 meta is still 16px lower because the tier caption is a third identity line. No account data, engine, backend, credentials or trading values changed.
- **Claude inspection**: `https://claude.ai/new` at 465×747 is 413×80, 14px radius, 8px padding, one-line 21px input, 28px controls/send, bottom-anchored. EdgeOS is 386×130, 20px radius, 52px textarea, 36px send. Neutral outer ring and no inner blue rectangle pass; composer geometry awaits the owner's choice.
- **Verification**: 265/265 Node tests, 38/38 publisher cases; Library/Accounts/X9/AI composer at 1440 and 390 in both themes; Chromium 101 at 390; live Library/Accounts/X9 zero console errors. Exact staging used `git show <commit>:<path>`; all 12 matched their committed blobs.
- **Next visible feature**: [UI-22 #36](https://github.com/EricOsas/edgeos/issues/36), `priority:P1`/`status:ready`, not started. Animate Overview/dashboard and inner strategy/account equity charts with a per-frame vertical domain covering only revealed data — from the first starting balance/time to the current point — never pre-fit to the final balance; land on the real full-history domain, preserve values, respect reduced motion, no replay, animate incrementally. Verify intermediate frames and prefix-domain behavior at 390/768/1440/wide desktop, both themes. BLS links follow it; Myfxbook data semantics, isolation/staging/windows and all data/engine/Portfolio work remain behind their gates.

## 2026-11-27 — Correction batch published; progressive-scale reveal still next

- **Published** `294564b` after [exact-source CI 46015693441](https://github.com/EricOsas/edgeos/actions/runs/46015693441); here.now `01M8EPCEKZ16P4CNB55C32MFJM` from `01M8EN6DA48D3MGYAWX0B8TQ7H`, 12 assets/3 uploads/9 unchanged. Worker `aa3a23c9-2169-4616-a4c8-38f04d7ce72d` serves the same exact files. Live verifier `failures=0`: 12/12 exact on both origins, root/index exact after host metadata, manifest 12/12 exact, private paths 404, unauthenticated `/api/accounts` 401. Previous here.now version is rollback. Physical Android and authenticated Myfxbook remain owner tests. [Release proof](docs/DEPLOYMENT.md#2026-11-27--correction-batch-release--awaiting-owner-verification).
- **Scope**: Accounts provider logo in the provider card header (superseded: `fc2e8e9` moved it to the top page heading) and white dark-mode "Add login"; X9 platform chip under the variant picker at right, tier caption under the title, Gotobi asset dedup; neutral AI composer ring with no inner blue rectangle; dark brand badge and chart axis/grid contrast pass. No account data, engine, backend, credentials or trading values changed.
- **Verification**: Live Accounts 1440/390 both themes, Library 1440/390 both themes, AI composer 1440/390; Chromium 101 Accounts/Library/composer at 390; computed-text audit across Overview/Library/Builder at 1440/390 in both themes now zero findings below 4.5:1; `myfxbook`, attribution, UI-corrections, strategy-data and 38 publisher scenarios pass. Exact staging used `git show <commit>:<path>`; the first CRLF archive publish was replaced by an LF-exact version before the final contrast publish.
- **Next visible feature**: [UI-22 #36](https://github.com/EricOsas/edgeos/issues/36), `priority:P1`/`status:ready`, not started. Animate Overview/dashboard and inner strategy/account equity charts with a per-frame vertical domain covering only revealed data — from the first starting balance/time to the current point — never pre-fit to the final balance; land on the real full-history domain, preserve values, respect reduced motion, no replay, animate incrementally. Verify intermediate frames and prefix-domain behavior at 390/768/1440/wide desktop, both themes. BLS links follow it; Myfxbook isolation/staging/windows and all data/engine/Portfolio work remain behind their gates.
- [Older UI reconciliation](docs/BACKLOG.md#2026-11-27--older-ui-reconciliation) tracks each legacy issue or grouped leaf separately. #33 was already filed 2026-11-06; [deliverables are on the original issue](https://github.com/EricOsas/edgeos/issues/33#issuecomment-7216205785). Live reload diagnosis and explicitly broader UI designs remain pending.

## 2026-11-27 — post-3543906 audit checkpoint (historical planning)

- **Current release:** `8a028a1` on `origin/main`, [exact CI 45972028008](https://github.com/EricOsas/edgeos/actions/runs/45972028008), here.now `01M8E4N4RFWJH6Z6RA82WNH7KV`, Worker `bdfa6ee7-d8df-4010-b24f-66f8a913c16c`. [Deployment evidence and rollback IDs](docs/DEPLOYMENT.md). CI's 11-asset Wrangler fixture and the 12-asset live/owner verification are different checks. Owner confirms fixes reached live; physical Android and authenticated-account verification remain separate.
- **Next review packet, not implementation authorization:** test-only CI fixture, then [#11 Monitor](https://github.com/EricOsas/edgeos/issues/11) one column and at least two card rows on mobile, 2 × 2 full desktop, more scrollbar clearance, centered narrow-mobile X9 selector; [#27 Library](https://github.com/EricOsas/edgeos/issues/27) shared title hover and compact mobile X9 picker with separate live preset label. Do not carry forward the earlier mobile 2 × 1 grid. Read [current queue](docs/BACKLOG.md#2026-11-27--current-queue) and [proposed execution order](docs/ROADMAP.md#2026-11-27--proposed-execution-order).
- **Other gates:** reload and pin/unpin profiling separate; mixed-input chart defect separate. Review Accounts credential isolation before the Free-only staging/production gates and genuine sync windows, then BLS links and the gated data/engine/Portfolio work. No runtime edit, push, deploy, spending or real account action in the audit.

## 2026-11-27 — Android viewport and Integrations gesture release (release checkpoint)

- **Published**: `8a028a1` on `origin/main` ([exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/45972028008)), here.now `01M8E4N4RFWJH6Z6RA82WNH7KV`, Worker `bdfa6ee7-d8df-4010-b24f-66f8a913c16c`. All 12 reviewed public assets match committed source (here.now host HTML metadata separately accounted for); private tests 404/401 with no payload read. 265/265 unit, 38/38 publisher, and 12 assets/9 exclusions from Wrangler. Two engines passed native/synthetic UI checks and the modeled Android viewport; two live Chrome 150 phone cases scrolled the sheet without reload and deliberately refreshed the page once. Physical Android and authenticated account verification remain owner tests. [Release details](docs/DEPLOYMENT.md).

- **Base and acceptance**: User can test only published builds. `26eb5e5` passed exact CI `45967041995` and is live at here.now `01M8E2KVJSG6AF5BEZWCK9268D` and Worker `ddba1906-f8cb-4014-a701-921de07ce58d`. Owner approved the delivered visual fixes except Monitor spacing/two columns and dark Connect color. Prior browser emulation did not prove physical Android bars; the owner reported top/bottom clipping afterwards.
- **Bounded candidate**: Phone shell fits the VisualViewport with a dynamic-unit fallback and an in-flow, five-target bottom row. App refresh refuses dialog gestures; scrolling stays in the sheet and a genuine main-page pull has a larger/lower indicator. Provider tiles open dedicated screens; unavailable MT5 cannot log in. Named Forget confirmation, failure-safe selected login, full-width Sync state, dark Connect white-on-blue, and two Monitor columns with scrollbar clearance. No auth, data, service-worker, schedule or staging edits.
- **Release-era handoff**: At that point the owner was asked to retest Android bars and sheet scrolling. Reload/pin tracing, mixed-input chart issue, BLS/strategy-engine planning and scheduled profile isolation remained separate. The browser had no physical Android device access. Admin relay was hardened and the `New chat` rollover was tested in a disposable tab without posting or altering the original conversation.

## 2026-11-27 — Overview, Library and Settings follow-up (local pre-release checkpoint)

- **Status / gate**: Local only, no commit/push/deploy for this follow-up. Base `b4abeb8` on `main` in `fix-priv-01-remediation`. No production or staging change, credentials, account data, trade source/calculations or spend. The preview ref and Myfxbook decision record are preserved.
- **UI**: A–Z Library independent of Monitor sort; whole Gold X9 card with a separate native select, labeled **Frequency tier** (`TradeFrequency`). Overview's 25 grouped strategies are reachable across 13 horizontal pages; existing selection, family accounting and metrics are retained. Desktop Settings uses natural-height cards; both provider marks align with the title and caption. Mobile Integrations reserves space for Active and long masked emails and puts Close beside the title. Sidebar surface highlight stays without the left marker; idle gear is outlined, active fill uses the accent. Desktop Assets traded fills its card width, and Overview reuses Accounts KPI icon style. Account tiles and Builder redesign remain untouched.
- **Verification**: `REQUIRE_WRANGLER_PROOF=1 node --test tests/*.test.mjs` 260/260 with installed Wrangler 4.168.0; 38/38 publisher, cloud coverage/UI invariants. Loopback, 12 exact asset hashes: Chromium 101.0.4950.0 and Chrome 150.0.7871.24 each 18/18 across nine viewports/two themes (including focused reruns). Native Chrome 150 touch/wheel/keyboard 8/8 including last Monitor page, retained X9 selection, card body opening and Desktop-site Builder no entry focus. 390px/4× CPU reveal 2/2 with changing intermediate frames, off-screen start and no replay; not a physical performance result. Chrome 150's longer mixed-input chart path reproduces on base and candidate: a late `mouseleave` at the earlier mouse position clears the post-cancel tooltip. Isolated cancellation/new touch passes on both. Gesture handlers were left unchanged. No physical Tecno acceptance or exact-source CI on the local work.
- **Release reconciliation**: Existing production is separately recorded from source `3543906` in `docs/research/evidence/UI-BATCH-2026-11-27.json` (here.now `01M8DJ4TM2ZCFP2ZXGBH5JH1DX`, Worker `2b185486-b810-4df3-8038-47852c164cb5`). Public CSS/JS rechecked: Worker matches Git exactly; here.now matches after CRLF normalization, not raw Git bytes. Both logo assets return 200 and match Git on both origins. This is not authenticated version readback or successful login, persistent cookie, or rename proof. Previous 259/259 were local, not CI.
- **Next**: The owner subsequently directed pushing the current UI candidate for live-only validation; the release still requires exact CI, an owned live base and asset/privacy proof. Admin read and answered in **Rule topology and batches (2)**. First future design: [BLS-only official links](docs/ROADMAP.md#2026-11-27--first-scheduled-feature-in-design-review-official-bls-links), not a polling feed. [Data/Python/Portfolio/Builder criteria](docs/research/QUANT-PORTFOLIO-INTELLIGENCE-ASSESSMENT-2026-11-21.md#2026-11-27--admin-review-addendum-design-only) are design only, linked in [#33](https://github.com/EricOsas/edgeos/issues/33#issuecomment-7213206233) and [#32](https://github.com/EricOsas/edgeos/issues/32#issuecomment-7213271906). [#26](https://github.com/EricOsas/edgeos/issues/26#issuecomment-7213301343) still needs per-login scheduled credential isolation and three real six-hour windows. Dedicated staging hold and Gate 9 unchanged. An earlier logged Accounts passphrase must be treated as exposed and rotated by the owner through the private procedure; do not reuse or copy it.

## 2026-11-27 — previous variant and theme checkpoint (historical, not the current release)

- **Status at checkpoint**: local verification on base `6aa7a95`.
- **Release reconciliation**: `afaf7ca` subsequently reached `main`; the newer recorded production release is `3543906` on here.now `01M8DJ4TM2ZCFP2ZXGBH5JH1DX` and Worker `2b185486-b810-4df3-8038-47852c164cb5`, with release evidence committed at `b4abeb8`. The former “no deployment, publication, or push” wording described an earlier local moment only. See `docs/research/evidence/UI-BATCH-2026-11-27.json`.
- **Scope executed**: All 10 items from user directive + variants consolidation + query cleanup + mobile refresh:
  1. *Strategy Variants*: X9 5 tiers consolidated into one family card (`#lib-family-MT5-Gold-X9-XAUUSD`) with accessible native `<select>` variant picker. `data/strategy-profiles.json` updated with exact documented sub-strategy counts (Extremely low: 1–3, Low: 1–5, Moderate: 1–7, High: 1–8, Very high: 1–9) and distinct thesis text.
  2. *Strategy Monitor Frame*: `.monitor-frame` equipped with `max-height: clamp(300px, 44dvh, 520px)`, thin scrollbar, `role="region"`, `tabindex="0"`, allowing vertical scrolling through all 29 cards.
  3. *Dark & Light Mode Parity*: Synchronized `--panel-line` (#e2e7f0 light / #1e2638 dark), 14px card radii, surface elevation, and active nav styling.
  4. *Builder Input Focus Glow*: Annoying desktop autofocus / blue glow eliminated.
  5. *Settings Theme Card Grid*: `#theme-options` set to `width: 100%` inside parent card, evening out Dark/Light/System button distribution (122px each desktop, 109px mobile).
  6. *Myfxbook & MT5 Logos*: Removed from `.assetsignore`, added to git tracking (`assets/logos/myfxbook.png` and `assets/logos/metatrader5.png`), verified HTTP 200 and image dimensions in browser.
  7. *Sidebar Active Contrast*: Elevated white active chip with border `#c6d4ea` in light mode (contrast 17.91:1) and `#33557f` / `#1a2638` in dark mode (contrast 12.77:1).
  8. *Curve Animation Performance*: Single CSS clip-path mask reveal per card entry. No frame skip or stutter on theme change or fast scroll.
  9. *Strategy Library Tile Fade*: Mask fade removed from `.lib-tile-curve`. Full curve visible without right-edge fade.
  10. *Strategy Library Options Dialog*: Styled to mirror segmented time-range controls. Radio chips evenly distributed across 2-column (view) and 3-column (platform) grid.
  11. *Pull-to-refresh*: Verified functional across all 6 sections on mobile touch drag; monitor frame scroll protected from accidental page refresh.
  12. *Query Param Leakage*: Cleaned via `stripLegacyAccountQuery()` on load and balance submit.
  13. *Account Closed Trades*: Refactored into scrollable `.trade-frame` matching strategy library tiles.

- **Verification Evidence**:
  - `node --test tests/*.test.mjs`: 256/256 tests passing.
  - `node tests/cloud-coverage-check.mjs`: 40 runtime assets, 120 archives match SHA-256.
  - `node tests/ui-corrections-check.mjs`: Pass.
  - `library-controls-devtools.js`: Pass at 1440px and 390px.
  - `strategy-family-devtools.js`: Pass at 1440px and 390px.
  - `accounts-ui-devtools.js`: Pass at 1440px and 390px.
  - `account-query-cleanup-devtools.js`: Pass.
  - `pull-refresh-audit.cjs`: Pass across all 6 views.
  - `logo-audit.cjs`: Pass (both logos visible and complete).
  - `publish-privacy-guard.test.mjs`: Pass (Wrangler collected exactly 11 assets including logos).

## 2026-11-26 — cards/tiles-only UI batch published to both origins

Owner overrode the earlier hold and asked for the last two passes to be visible on both live URLs.
Published, not merely merged: Worker `28d79f1d-9708-4ce7-b293-1cf1f835b2f1` and here.now version
`01M8BV7RP785RC3TG0GF7X9MMM`. PR **#50** merged to `main` at `d4a9885`.

- **No List view**: Accounts and Strategy Library expose only Tiles and Cards (Cards is the strategy
  default); Overview stays a tile surface. The old List/Tiles/Cards three-view handoff above is
  superseded by the owner's cards/tiles-only instruction.
- **Parity**: Accounts cards/tiles now use the strategy-library curve treatment and spacing.
- **Tile redesign**: the left file card is gone from library tiles; a restrained 92x44 curve occupies
  that area and fades at its right edge into the text block. Account tiles keep their own chart card.
- **Phone**: library grid is `minmax(min(100%,280px),1fr)` so a 390 px phone gets two cards per row;
  library options/search sit on the Library/Live monitor row, with search expanding above it.
- **Overlays and controls**: the library options `<dialog>` closes on an outside tap without falling
  through to the card underneath; its buttons reuse the rail selector highlight.
- **Card copy**: removed `Recorded research PnL`; only the available-period date remains. The
  `10 recorded implementations` chip is compressed and moved below the primary metrics.
- **Content**: 29 strategies, all 29 curves, 14 trade sets; Gold X9 variants, FVG Duo and GotobiFix
  now appear from the uploaded research data.
- **Verification**: 256/256 unit; local 18/18 on Chromium 101 and Chrome 150; live Chrome 150 18/18;
  strategy 4/4; mobile adaptive 2/2. Evidence:
  `docs/research/evidence/UI-CARDS-TILES-release-2026-11-26.json`.
- **Open, non-blocking**: `phone-navigation-browser` phone-390 still asserts `new gesture after
  cancellation`; it is outside the 18-profile gate and no gesture code changed in this batch.

## 2026-11-25 — Library presentation controls and Myfxbook login reorder

Owner corrections: the Library must open on **Cards + All** on every screen; List, Tiles and Cards
must be three genuinely distinct icon-only views, not text controls or a Cards clone; the platform
split and view controls belong on the right; very small screens should collapse them into one
settings overlay; search must be a top-right icon that expands, not a permanently visible field; card
curves should draw once when scrolled into view and not replay on theme/view redraws. Accounts must
allow more than one Myfxbook login, and choosing a login should move that profile to the first slot
and turn the same Myfxbook screen into its accounts instead of looking like a page switch.

- **Library defaults and views**: Cards is the fresh default at every width. List is a real table,
  Tiles is a dense content row without plots, and Cards keeps the curve. The old Grid/Cards duplicate
  and the earlier "Cards + Windows Tiles, no List" direction are both superseded by the latest owner
  direction (List/Tiles/Cards); that conflict is recorded here rather than silently resolved.
- **Controls and search**: All/MT5/NT8 and the three view radios use named SVG icons. At compact
  widths the platform/view groups move into `<dialog id="lib-options">`; at <=560 px they collapse
  to one settings button. Search starts as a top-right magnifier, expands under the header on
  compact widths, focuses its input, and clears when collapsed.
- **Curve reveal**: the canvas is clipped, never the card, so focus outlines stay visible. A curve
  animates once from the recorded start to the current value when its unclipped plot enters view.
  Leaving/re-entering Library, opening a strategy, or changing platform/filter resets the cycle;
  theme, view and unrelated redraws retain completed curves. Reduced motion finishes every curve
  immediately.
- **Accounts / multiple logins**: Settings > Integrations lists every linked login with its own
  **Forget** and **Add login**; selecting a login in the provider page now reorders it to first and
  FLIPs both rows over 280 ms. The accounts below immediately switch to that login. Reduced motion
  changes the order without animation. The selected row announces "Selected login …" and
  `aria-pressed="true"`.
- **Accounts polish retained**: sign-out is rendered only on the Accounts overview, never on provider
  or detail pages; Back walks detail -> provider -> source and then the prior section; mobile history
  shows all six fields (Instrument, Time, Side, Price, Net P&L, Strategy ID/comment); an empty open
  trades table is replaced by one clean empty-state card.

**Files**: `js/app.js`, `css/app.css`, `index.html`, `tests/layout-compatibility-check.mjs`,
`tests/library-controls-devtools.js`, `tests/library-view.test.mjs`, `tests/nq-library-devtools.js`,
`tests/strategy-detail-devtools.js`, `docs/superpowers/plans/2026-11-25-library-presentation.md`.

**Verification**: `node --test tests/*.test.mjs` passes **256/256**. Chrome 101 matrix evidence is
in `C:/Users/ADMINI~1/AppData/Local/Temp/edgeos-library-final6-20261125`: **18/18 passed** across
nine viewport profiles in both themes. Observed at 390x844 and 1440x900: distinct Cards/Tiles/List, defaults Cards + All, icon-only
controls right-aligned, expanding search contained, centered options dialog with checked-card focus,
Escape returning focus to the toggle, native inside/outside press behavior, and no page horizontal
overflow. Accounts observed at 393x852: selected login first with both `login-reorder` animations
running, one-account list under the second login, all six history fields on stacked mobile rows, a
clean empty open card, sign-out absent from provider/detail and present only on overview, and
**Add login** opening the unique form with focus in `#int-myfxbook-email`.

**Production boundary**: the live account batch remains app `3b8644fc1ad3` / CSS `a54c4b399a28`;
the Library batch and login reorder are local only. Local hashes are JS `f63acceddf00` and CSS
`93cb6d6b7e59`, both referenced by `index.html`. Do not publish this batch until the owner accepts
the local evidence and the release workflow is run with a fresh base.

**Open**: deploy Library + login reorder after approval; six-hour `sync_runs` proof; dead Live
monitor tab; pending/history filters; opening-balance polish. The admin's older "Cards + Windows
Tiles, no List" request conflicts with the latest owner direction and must not override it.

## 2026-11-25 — immediate-prior navigation, curve parity and table corrections

Owner corrections: Back inside Accounts must return to the immediate prior account screen, not exit
the section; opening an account must make its card curve correct immediately; card and detail curves
must end at the same cumulative value; the card "Open →" affordance was redundant; history columns
needed time before side and Strategy ID/comment last; Volume is unavailable from Myfxbook; an empty
open-trades table should be replaced by a single empty-state card.

- **History stack**: provider and detail views now push `{edgeosAccounts:"provider"|"detail"}` states
  on `#accounts`; `popstate` restores the exact prior page and selected login. The in-page Back
  button calls `history.back()` when an account state exists, so detail → provider → source and then
  the prior section is the order on both browser/device Back and the UI control.
- **Curve parity**: snapshot history is newest-first in SQL and the client sorts closed trades
  chronologically by `closedAt` before accumulating P&L. Detail payloads are merged back into the
  cached source account by `id`, so returning from an account re-renders its card with the full
  history instead of stale/incomplete rows.
- **Live FTMO parity**: `GET /api/accounts` returns 18 closed trades and **+$519.06** cumulative
  realized P&L, matching the detail chart. Card curves render on first Cards paint; no tap/back
  round-trip is needed.
- **Cards**: "Open →" removed. The freshness chip now sits in the footer where the arrow was, and
  the card's last-traded text drops only the redundant "broker" suffix so the status stays on one
  line at four-up desktop width. The whole card remains the click target with the existing aria label.
- **History columns**: Instrument, Time (broker-local), Side, Price, Net P&L, Strategy ID/comment.
  Volume is removed from both open and history tables because Myfxbook does not provide it.
- **Empty open trades**: when the snapshot has no pending/open positions, the table and its header
  are hidden and the card shows "No pending/open positions in the last snapshot".
- **Mobile tables**: after the column changes, history keeps Instrument, Net P&L and comment; open
  keeps Instrument, Side and Profit. No horizontal page overflow at 393 CSS px.

Tests 245/245. Committed `fffd61d` and `0f5b297`. Worker
`982436f9-ee98-4648-817c-5f1e665a7a31` serves app `897e964d47f2` and CSS `e298b0fa3511`. Live
iPhone 15 and 1280 px proof covers immediate-prior Back (detail → provider → source), Cards-first
curves, one-line card footer status, compact history columns and the empty open card.

Open: Strategy Library has only card + Windows-style tiles/content views when its card transition
starts (no list view); six-hour sync at 12:00 UTC.

## 2026-11-25 — account KPI header, static card curves, and account-page polish

Owner corrections: account detail should inherit the Overview KPI/curve language; card view should
show each account's curve statically; grid view is gone; login selection must reset on leaving the
provider page; account-card header must not repeat the profile username; view switcher must be
icon-only and centred; opening balance is a setting, not a banner.

- **KPI header**: balance, equity, floating P&L, gain with max drawdown, using the Overview
  `.kpi-strip` / `.kpi-cell` cards and icons; provider/update/fetch rows removed from the detail.
- **One equity chart**: account growth now calls the same `renderEquityChart` as Overview/Strategy
  Library (gradient, drawdown shading, 5-period MA, record-high dots, shared hover tooltip, 300 px).
  The tooltip shows the broker-local trade timestamp; duplicate date-axis labels are suppressed.
- **Static card curves**: each card renders cumulative closed-trade P&L over the account's last 50
  history rows, drawn after the Cards panel becomes visible; 42 px, blue/red, last point marked.
- **View modes**: only List and Cards remain, both icon-only and centred with a three-column card
  header; Cards is the default via a new `edgeos:accounts:view:v2` key, so old stored "list"
  preferences cannot override the owner's default. Grid markup, CSS and code removed.
- **Two time labels**: linked login shows `Updated <latest success across its accounts>`; each account
  shows `Last traded <broker-local>` from `MAX(COALESCE(close_at, open_at))`. The single-account API
  now derives the same timestamp from its history so detail no longer shows "Last traded —".
- **Selection reset**: leaving the provider page clears the chosen login; re-entering Myfxbook asks
  for the login again and hides the Accounts card until it is tapped.
- **Header cleanup**: the accounts card no longer repeats the profile username; the username remains
  in the provider header/login row and the account-detail subtitle.
- **Opening balance**: moved from below the KPIs to the bottom as a compact
  `Account settings · Opening balance` disclosure; saving still prevents reload/scroll jump.
- **Loading flash**: all snapshot loading copy removed; only the connected/loading/not-connected chip
  changes, so the card no longer shifts while data arrives.
- **Mobile tables**: list/open/history tables drop non-essential columns at ≤700 px and fit the
  viewport; no horizontal page overflow on iPhone 15 (393 CSS px).

Worker `4a32da18-b30c-4cfa-b027-a620bbd70004`; asset hashes: app `47388870132a`, CSS `1fa847a4a3bf`,
accounts-view `4532374d57c0`. Tests 245/245. Live desktop 1280 px and iPhone 15 passes cover source →
Myfxbook → login → cards → detail → hover, back-navigation reset, cards/list toggle and mobile tables.

Open: account-card sparklines are static per render (not redrawn on rotation); six-hour sync at
12:00 UTC; pending-order/history filters and pagination remain.

## 2026-11-25 — accounts source-first flow, view modes, and real account detail

Owner corrections: Accounts must require a provider and Myfxbook login before any account shows,
view formats (list/cards/grid) are wanted, and opening an account showed nothing.

- **Source-first Accounts**: provider tiles (Myfxbook linked; Direct MT5 disabled), then the Myfxbook
  login list (label, masked email, account count, status, last attempt), then accounts for that login.
  Accounts card stays hidden until a login is selected; deep links and Back/Change source stay in sync.
- **View modes**: List (table), Cards, and Grid with `aria-pressed` segmented control; choice persists
  in localStorage. Accounts are filtered by `connection.credential_id`, the login that discovered them.
- **Credential linkage**: `connections.credential_id` added (schema + migration 0004, applied to D1),
  written by `CONNECTION_UPSERT` on every sync; legacy rows fall back when one login is linked.
- **Account detail fixed**: new `GET /api/accounts/:id` returns the account, pending orders and
  `history_trades` rows; the client fetches it on open and renders summary, open trades and history.
  The summary card had been hidden by analytics cleanup; that cleanup no longer hides it.
- **Sync resilience**: per-account spacing 1200 → 2500 ms and one 6 s retry for transient
  (rate-limited/unavailable) failures. A manual run had synced 4/8 before this change.
- Tests 244/244 (new detail-route test); app hash `1b8747912ba3`; worker `c6e6d8ad`; live browser pass
  covers signed-out, sign-in, provider → login → list/cards/grid, opening FTMO with history.

Open: rate-limit headroom still unproven at 8 accounts; opening balances unset; next work selection.
## 2026-11-25 — modern-web-guidance pass and armed schedule

Owner supplied Google's modern-web-guidance and authorised arming the schedule.

- `npx modern-web-guidance legacy-scan` reported 17 findings; 16 applied, 1 deferred.
  Ten empty `innerHTML` clears became `replaceChildren()` (Trusted Types safe, Chrome 86+).
  Scrollbars now use standard `scrollbar-color`/`scrollbar-width` with the WebKit rules kept
  inside `@supports not (scrollbar-color: auto)`. Three Node-only sorts use `toSorted()`.
  The browser-side `slice().sort()` in the Library stays, with a comment: `toSorted()` is
  Chrome 110 and the site still supports Chrome 101 (Android 9).
- Cache version bumped to `be884a0798ae`; 243/243 tests; worker `24731058`, live checks clean.
- Schedule armed: `ACCOUNTS_SYNC_ENABLED=true` and `triggers.crons = ["0 */6 * * *"]`;
  deployed with `schedule: 0 */6 * * *`. Manual sync still 8/8 refreshed, 0 failed.

Open: next work selection (accounts depth vs research analytics vs Library verification);
opening balances still unset per connection, so equity curves stay anchored to observed data.

## 2026-11-25 — provider-first UI and first real Myfxbook sync

Admin ruling: integrations live only in Settings, Accounts lists accounts only; Direct MT5 disabled.

- **Provider-first UI** (`07efa07`, subagent): Settings → Integrations owns Myfxbook (Linked, masked
  email, Sync now, Disconnect) and a disabled Direct MT5 row ("Coming after Myfxbook"); Accounts is a
  list with two empty states and no connection form.
- **Live sync proven**: 8 accounts discovered and synced, all fresh, real balances
  (FTMO $10,000 10519.06 USD … TDT 4870.28 USD); `POST /api/accounts/sync` 401 unauthenticated,
  8/8 authenticated, 0 failed. Worker `7dae8d29`.
- Three production-only defects the unit suite could not see, all fixed: D1 `batch()` needs prepared
  statements and a size cap (`bc0f2a7`); D1 also needs explicit `bind()` — passing arguments straight
  to `all()`/`run()` raised *wrong number of parameter bindings*; an unrecognised trade side violated
  the buy/sell CHECK and is now stored as NULL instead of guessed (`3fe1d15`).
- Read spacing between accounts (`452493c`) keeps Myfxbook from rate-limiting a 8-account link.
- 243/243 tests. Rate-limited/unavailable now map to `deferred` with credentials preserved.

Open: owner review of Settings → Integrations on the live Worker; `ACCOUNTS_SYNC_ENABLED` still unset
(manual sync only); no open positions returned yet, so that path is covered by tests alone.

## 2026-11-25 — encrypted connections, analytics report, live deploys

ChatGPT final directives (topology confirmed, unattributed ruling) drove this batch.

- **Per-connection Myfxbook credentials** (`9b154a9`): `services/accounts/credentials.mjs`, AES-GCM-256,
  key `ACCOUNTS_CREDENTIAL_KEY` (set on the Worker), AAD `ownerId:connectionId`, sealed `v1.iv.ct`.
  Routes `GET/POST /api/connections`, `DELETE /api/connections/<id>`. No plaintext email or ciphertext
  is ever returned; masked `o***@example.com` only. Missing key = 503 and zero writes.
  Migration `0002-connection-credentials.sql` applied to D1; `myfxbook_credentials` table added.
- **Analytics report** (`648a06d`): `services/accounts/report.mjs` + `GET /api/accounts/analytics`, built
  on the pure `analytics.mjs`. Attribution ruling enforced: portfolio includes all trades, strategy
  buckets only matched trades, unmatched stay in an explicit `unattributed` bucket and never rank.
  `start_equity` is honest: unknown means 0 plus a `missing-start-equity` issue, never a guessed balance.
- Deploys: `35513e12` (credentials), `441db456` (analytics). Live probes: 401 unauthenticated on both
  routes, authenticated returns empty structures that reconcile.
- UI defect batch (`0dead62`) and unarmed scheduled export (`ca20332`) are live in the same Worker.
- Variant registry lives in the portfolio-research repo, branch `feat/variant-aware-strategy-registry`.

Open: connections UI (subagent), start-equity source, real Myfxbook credentials for a controlled sync.

## 2026-11-25 — production deploy: accounts API live on the Worker origin

ChatGPT ruled topology (a): serve the site from the Worker's own assets. Done, per owner 5C.

- D1 **edgeos-accounts** created (WEUR) `09d3f42b-1a88-466d-9310-7519ef6b32bf`, `schema.sql` applied
  remotely (8 tables, 31 rows written). Binding `ACCOUNTS_DB` in `wrangler.jsonc`.
- Secrets set on `edgeos-ai`: `ACCOUNTS_PASSPHRASE` (piped from the owner's file via stdin, never argv
  or logs) and a generated `ACCOUNTS_SESSION_SECRET`. `ACCOUNTS_AUTH_MODE=passphrase` is a plain var.
- Deployed: https://edgeos-ai.osamwonyi10.workers.dev — version `a8fc5325-d8c4-4d08-bbca-96f05cff51fb`,
  8 static assets uploaded.
- Live verification with curl: unauthenticated `/api/accounts` **401**; wrong passphrase **401**; correct
  passphrase **200 + HttpOnly cookie**; authenticated `/api/accounts` **200 {"accounts":[]}**; `/` **200**;
  `/api/accounts/health` → `{"ok":true,"configured":true,"auth":"passphrase","schema":1}`.
- D1 is empty because no Myfxbook credential exists on the Worker yet, so the Accounts section correctly
  shows "No accounts" once signed in.

**Security note for the owner:** an earlier command in this session treated the passphrase file's path as
a Cloudflare API-token path (stale handoff claim) and sent its 15 bytes as a bearer token to
Cloudflare's API, where it was rejected. The value was never printed or committed, but it did leave the
machine once, so **rotate the accounts passphrase** (one `wrangler secret put` and a re-login).

Still queued: variant-aware registry (portfolio-research), history-backed equity/attribution,
`scheduled` export, UI defects. Myfxbook live sync additionally needs `MYFXBOOK_EMAIL` /
`MYFXBOOK_PASSWORD` as Worker secrets.

## 2026-11-24 (night, owner answers received) — passphrase auth, sign-in UI

Owner answered the questionnaire: **1B** passphrase, **2A** Worker secrets for the Myfxbook
credential, **3A** new `edgeos-accounts` D1, **5C** deploy once auth exists. Work order for the rest of
the night: UI defects → variant registry → history charts → the `scheduled` export.

- `services/accounts/auth.mjs` — passphrase mode as specified: HMAC-SHA256 over `v1:<exp>`, constant-time
  digest compare, `HttpOnly; SameSite=Lax; Secure` (Secure dropped only on localhost), 7-day lifetime,
  `DELETE /api/session` clears, rotating `ACCOUNTS_SESSION_SECRET` revokes everything.
- `/api/session` now issues the cookie; the gate still runs before any storage read.
- Accounts section shows a passphrase form on 401 and reloads on success.
- **Gotcha for the next agent:** the privacy guard hashes `js/app.js` with CRLF normalised to LF.
  PowerShell's `Get-FileHash` gives a different value, so compute the version with Node:
  `createHash('sha256').update(readFileSync('js/app.js','utf8').replace(/\r\n/g,'\n'))` → first 12 hex.
  Getting this wrong fails `publish-privacy-guard` while every other test passes.
- Browser proof: 401 → "Sign-in required" with the form; submit → "Connected" and the row
  `Live A … $10,432.50 $10,450.75`; the cookie is invisible to `document.cookie` because it is HttpOnly.
- Tests: **190/190**.

**Deploy readiness (owner said 5C: deploy once auth exists).** The passphrase was delivered as a local
file — it was never printed, echoed or committed, and it must stay that way. Remaining steps:

1. `ACCOUNTS_SESSION_SECRET` (generate 32 random bytes, hex) and `ACCOUNTS_PASSPHRASE` (pipe the file
   into `wrangler secret put`, never through argv) on `edgeos-ai`.
2. Create the free D1 `edgeos-accounts`, apply `services/accounts/schema.sql`, bind it as `DB`.
3. Set `ACCOUNTS_AUTH_MODE=passphrase` last, deploy, verify 401 unauthenticated then a signed-in row.

**Blocking question sent to ChatGPT (no reply within four minutes at 2026-11-25 ~02:00):** the site is
served from `keen-mango-7h4k.here.now` while `/api/*` lives on the `edgeos-ai` Worker, so a
`SameSite=Lax` cookie is cross-site and the site's fetch will not send it. Options given: serve the site
from the Worker's own assets, or a custom domain on the Worker. Until that is answered, arming
`ACCOUNTS_AUTH_MODE` would produce a sign-in that cannot persist — the API work is correct, the origin
topology is the open item.

## 2026-11-24 (night, continued) — CPU measured, real Myfxbook adapter, scheduled pass

Fresh ChatGPT thread opened after the old one hit its context limit; its directive order was
measure CPU, then the real provider adapter, then the variant-aware registry, then history-backed
charts. First two are done.

- `tools/bench-accounts-sync.mjs` — 200 full-write runs, **1.84 ms CPU p50 / 1.88 p95** per run at 20
  rows written (Node 24; Workers isolate not measured). ~18% of the 10 ms Free budget, so no cadence
  reduction is needed.
- `services/accounts/providers/myfxbook.mjs` — login → accounts → open trades → history → logout,
  credentials injected, session dropped in `finally`, `unconfigured` makes zero network calls,
  `not-found` instead of a fake zero balance, 429 → 60-minute retry.
- `runScheduledSync` — oldest-attempted first, retired connections never, bounded by limit, one
  failure does not abort the pass.
- Tests: **180/180** (provider 7, scheduled 4, sync 10, api 11, schema 7, view 4).

Still not done: the Worker `scheduled` export (deliberately, because it needs the `DB` binding and
the cron decision, both owner gates), the real provider call against a live account (needs
credentials), and the research-repo variant registry.

## 2026-11-24 (later) — Accounts section is live end to end against a mock; keyboard focus fixed

Commits `303ecf5` (view + states) and `10f6116` (focus, keyboard rows). Full suite: **169/169**.

- `js/accounts-view.js` — pure mapper from `/api/accounts` to the Accounts view model, tested in `vm`
  (4 tests): nulls stay null, never zero; timestamps normalized; status → state.
- `js/app.js` — `renderAccounts()` now fetches `/api/accounts` and renders loading, signed-out,
  no-accounts, unconfigured, error and connected states; equity chart and attribution stay hidden
  (per the review decision) but remain in the DOM.
- Browser proof on a local static server with a mocked API: row `Live A · 1234 | ea-publisher | USD |
  $10,432.50 | $10,450.75 | 2026-11-24 18:59 UTC`; detail shows balance/equity and two open positions;
  401 → "Sign-in required", empty → "No accounts", 500/503 → "Unavailable".
- `css/app.css` — global `outline: none` removed; `:focus-visible` ring (2px accent) verified in the
  browser on a rail link (`outlineWidth: 2px`).
- `js/app.js` — Library rows and Accounts rows are `role=button`, `tabindex=0`, Enter/Space opens
  (verified: Enter on a focused row opened `#detail`, title "Tokyo Coil").
- Live Monitor tab was reported dead; it is **not** — clicking it renders 8 rows. That queue item is
  withdrawn with evidence.
- `.assetsignore` + privacy guard now allow `js/accounts-view.js`; app cache version bumped to the
  sha256 prefix required by the guard.

### Next gate
A real provider adapter (Myfxbook) is blocked on the credential-location decision; the sync path,
API, schema and view are all exercised with mocks. Next: ChatGPT's next directive batch from a fresh
thread (the old one is out of context), then the variant-aware strategy registry in the research repo.

## 2026-11-24 (night) — accounts backend built locally; ChatGPT thread hit its context limit

### Outcome
An overnight round driven by the ChatGPT directive list. Local commits only: **no push, no deploy,
no cron armed, no spend**. Three commits: `a537c38` (scope + cancel staging), `ba95272` (schema +
fail-closed API + site Worker route), `11c4857` (sync handler + verified free-plan budget).

### Files
- `services/accounts/schema.sql` — 8 tables, constraints, no data, no credential columns.
- `services/accounts/auth.mjs` — owner gate; `ACCOUNTS_AUTH_MODE` unset ⇒ deny, unknown ⇒ deny.
- `services/accounts/store.mjs` — latest observation per connection + freshness.
- `services/accounts/api.mjs` — `/api/accounts`, `/api/accounts/health`, `/api/session`.
- `services/accounts/sync.mjs` — injected provider, bounded attempts, deferred watermark.
- `services/ai/worker.mjs` — one dispatch line before the AI routes.
- `tests/accounts-api.test.mjs` (11), `tests/accounts-sync.test.mjs` (10),
  `tests/accounts-schema.test.mjs` (7) — all green; `ai-worker` and `publish-privacy-guard` unchanged.
- `docs/specs/2026-11-24-accounts-view-design.md` — rev 2: D1 architecture, budget, decisions.

### Verification
`node --test tests/accounts-*.test.mjs` → 28 pass. End-to-end in-test: mock provider → sync → D1 →
`GET /api/accounts` → asserted JSON. Free-plan numbers verified against Cloudflare docs (100k
req/day, 10 ms CPU, 5 cron triggers, D1 5 GB / 500 MB per DB, 5M rows read, 100k written).

### Blocker / uncertainty
1. **Owner decisions still open**: auth method (OAuth vs passphrase), metric set, session length,
   whether sync credentials live in Worker secrets or the existing encrypted envelope, exact
   production D1 identity.
2. **10 ms CPU** on Free is tight for a sync run; measure before arming cron (one account per
   invocation is the fallback), never upgrade the plan.
3. **The ChatGPT thread is out of context** and asked for a new chat; the next directive round
   needs a fresh thread with the summary as the seed.
4. The site render path is NOT wired yet. Accounts section still shows the PRIV-01 placeholder.

### Next gate
Wire `renderAccounts()` (js/app.js:705) to `GET /api/accounts`: hide the equity-chart and
attribution blocks, render balances, equity, floating P/L and open positions, cover signed-out,
empty, stale and error states, then prove it in the browser. The DOM already exists
(`#acc-list-table`, `#acc-detail-body`, `#acc-state`, `#acc-message`, `#acc-balance`, `#acc-equity`).

## 2026-11-24 — pace review; production auto-deploy found; ChatGPT channel still blocked

### 1. Quick state
```
status:      report delivered; production auto-deploy discovered and recorded, not touched;
             one read-only audit subagent running; no code change, no deploy, no push
branch:      feat/myfxbook-free-backend @ bca254f (0/0 with origin)
worktree:    C:/Users/Administrator/.local/share/opencode/worktree/e6f8d7/fix-priv-01-remediation
next_action: owner to approve docs/specs/2026-11-24-accounts-view-design.md (site Accounts
             section behind an authenticated /api/accounts); staging app cancelled by the owner
gate:        auto-deploy and Myfxbook architecture unchanged; no deploy, publication, spend,
             push or credential write was performed
```

Context drift: this entry is two days after the last one. Local time 2026-11-24 15:07 +01:00;
origin/main has moved from `55562e7` to `74b1731` while this thread was idle.

### 2. What I verified (all commands run here)

**The production change the user asked about was not from this thread.**
Cloudflare audit log (read-only GETs with the token the user supplied on 11-22) shows
`edgeos-ai` updated and deployed at 2026-11-22T15:32:20-22Z by the account owner identity,
source `wrangler`. Five more identical deploy events followed:
11-22 21:30, 11-23 01:57, 11-23 10:25, 11-23 22:10, 11-24 06:15.

**Each deploy lands 35-55 seconds after a commit on main.** Those commits are produced by
`.github/workflows/myfxbook-sync.yml` (on main since 2026-11-12): cron `*/30 * * * *`,
runs `node services/myfxbook/sync.mjs` with live `MYFXBOOK_EMAIL`/`MYFXBOOK_PASSWORD`
from repository secrets, commits `data/accounts.json` as "chore(accounts): refresh Myfxbook
account view" and pushes to main. 40 recorded runs, all successful.
Examples: f9e09e9 15:31:44 -> deploy 15:32:21; 74b1731 06:15:12 -> deploy 06:15:57.

**No workflow in the repository deploys.** `checks.yml` is read-only. So the push -> deploy
trigger sits outside the repo (most likely a Cloudflare Workers Build connected to main in the
dashboard). Unverified: the user's API token returns 401 on `/builds/workers/...`, so I could
not read the build configuration. What is verified is the timing correlation on all six events,
the audit actor, and `source: wrangler`.

**The staging Worker is already deployed.** `edgeos-myfxbook-staging` was last deployed
2026-11-22T00:27Z and has **zero** cron schedules (checked twice, 11-22 and 11-24). The sync
that actually runs is the GitHub Actions one above, against Myfxbook directly; it does not use
the staging Worker or the migrated D1. So "deploy the Worker + arm the cron" is still a real,
unapproved step, but it is not what refreshes the live account view today.

**Fetch result for the two commits in the brief.**
- `8f9cede` = one of the auto-commits: `data/accounts.json` only, 18 insertions / 29 deletions,
  2026-11-20 00:51Z. No code, no credential.
- `61ea737` = "docs(privacy): record PRIV-01 user acceptance, close #40, open #44..." — it is
  **not** in main. `git merge-base --is-ancestor 61ea737 origin/main` exits 1; it exists only
  on `fix/priv-01-account-publication`. `docs/PROJECT-STATE.md` was left alone.

**ChatGPT admin channel could not be reached.** `chatgpt.com` returns a Cloudflare Turnstile
challenge ("Just a moment...", 403 / challenge-platform traffic) under the collaborative
browser; two attempts (navigate timeout, then snapshot) both hit it. Nothing was posted. The
Codex/ChatGPT provider is disabled in this app, so there is no API route either. The pace
message is in the reply for the user to paste.

**Preview workflow fix from the original brief is already done**, not outstanding: `a48454d`
(full setup-node SHA, external Wrangler install, variable gate) and `24b56b4` (mock-only
preview Worker, 13 checks); handoff records RED 5 failures then GREEN 13/13 and a combined
14/14 with `REQUIRE_WRANGLER_PROOF=1`. Not re-run this session — **unverified here**, and the
branch still has no PR, so it is not CI-verified either. Attempting to re-run it in a throwaway
worktree timed out during checkout; the temporary worktree was removed.

### 3. Parallel work started
One read-only audit subagent is running (WEB-01 #46, semantic/CSP gaps) under the user's
explicit authorisation to use subagents on other issues. The app allows two concurrent
subagents and one slot was already occupied, so UI-18 #18 and CHART-01 #49 were queued and
will run next; this entry records the authorisation so a later turn can continue without
re-asking. Subagents are instructed to produce file:line findings and diffs only, no writes,
no git, no network, no credentials.

**WEB-01 #46 audit returned (read-only, 8 findings, patches as diffs, nothing applied).**
Top two, spot-checked by me: (1) `css/app.css:51` removes `outline` from every
button/input/select and only seven rules restore a ring, so Tab is invisible on the detail
tabs, close, retry, prev/next, account back, chat buttons, refresh, AI controls and library
filter — WCAG 2.4.7, and the existing test only checks pin/range/theme; (2) Library rows
(`js/app.js:1467-1488`) are click-only `<tr>`s with no keyboard route, so keyboard users can
open only the 8 Overview monitors and reach none of the Library-only strategies — WCAG 2.1.1.
UI-18 #18 audit returned too: 8 findings, the worst being that the "Live Monitor" tab is
enabled but has no panel — `#live-table`/`#live-summary` never existed in `index.html`, so
clicking it repaints the previous Library rows and silently disables `#lib-filter`; sortable
headers are click-only, never set `aria-sort`, and their section guards compare against
sub-tab ids so the library branch never repaints; and the per-day chart readout is pointer-only
on an unnamed canvas. Findings 1-2 plus the focus ring are the next implementation batch on a
fresh branch, with browser proof. CHART-01 #49 is running now.

### 4. Blocker / uncertainty
- The push -> production deploy mechanism is inferred from timing, not read from Cloudflare
  (Builds API 401). Treat it as a real, unauthorised auto-deploy until the user confirms the
  dashboard setting.
- The 30-minute cron on main performs a live Myfxbook login from GitHub runners. That is
  unattended credential use against a live provider; it predates this thread and is not
  covered by any approval recorded here.
- ChatGPT review loop remains unusable from automation; the user must paste.

### 5. Next gate
User decision, in this order: (1) pause or keep the main-branch sync + production auto-deploy;
(2) approve the site-accounts spec (`docs/specs/2026-11-24-accounts-view-design.md`); the
staging app and its six-hour cron are cancelled by the owner, who deals only with the edgeos
website; (3) confirm whether the ChatGPT review loop continues, since it is the main source of
the two-week loop time.

## 2026-11-22 (migration applied to staging D1)

Admin review of `31b30ab` returned **PASS** with one wording correction, and the migration was **approved for staging D1 application** only. Wording fixed at `20a3508` (the rollback note said seven tables; eight are created and dropped) and pinned by a test that compares the stated count against the actual `DROP` list.

**Applied, in the approved order, with a backup first.** No wrangler or token existed on this machine; the user supplied a Cloudflare token, wrangler 4.166.0 was run through `npx`, and nothing was installed into the repository.

- Backup: `wrangler d1 export` produced an 11 KB dump of the eight pre-existing tables with 26 INSERT rows, kept at `C:/Users/ADMINI~1/AppData/Local/Temp/backup-edgeos-myfxbook-staging-20261122-1559.sql` and copied to `~/.deepai-code/userdata/backups/`. Outside the repository on purpose.
- Migration applied: `changed_db true`, `num_tables 16`, `rows_written 26`, `size_after 200704`.
- Verified after: the 16 tables are the 8 pre-existing ones untouched plus `account_snapshots`, `account_history`, `account_daily`, `open_positions`, `open_order_book`, `monitored_accounts`, `sync_state`, `sync_runs`. `sync_state` carries `daily_cursor`, and `sync_runs_owner_started` exists.
- Pre-existing data intact: owners 1, profiles 1, credentials 1, sessions 1, rate_limits 2, audit_events 19. New tables hold 0 rows, as they should.

**Still not approved and not done:** Worker deployment, cron activation, production changes, PR merge, issue closure. The 30-invocation observation has **not** started; it needs a deployed Worker running on the six-hour schedule, which is the next approval.

## 2026-11-22 (final) — Gate 7 PASS; migration approved; application blocked on credentials

Admin review of `31b30ab`: **PASS**. Cursor defect fixed in the exact source; deferred daily data leaves `daily_cursor` unchanged, the next invocation requests the same window, committed windows advance, valid empty windows advance, cursor and watermark ride the same D1 batch, failed batches cannot persist cursor advancement, and the sweep needs the final window to commit. Rollback protection passed **with a wording correction**: the note said seven tables while eight are created and dropped. Corrected at `20a3508` and now pinned by a test that compares the stated count with the actual DROP list.

**Migration decision: APPROVED for staging D1 application.** Explicitly **not** approved: Worker deployment, cron activation, production changes, PR merge, issue closure. A database backup must be preserved first, and the rollback stays destructive once monitoring data exists.

**Blocked on credentials, not on judgement.** No `wrangler` is installed, no `CLOUDFLARE_API_TOKEN` is present in the environment, and there is no wrangler OAuth state on this machine. Staging D1 `e174c70c-79c6-47f8-bb07-3d583c672f5e` therefore cannot be backed up or migrated from here. Needs either a Cloudflare API token or the two commands run by the user. Prepared order: export the database to disk, then apply `services/myfxbook/backend/migrations/2026-11-22-sync-storage.sql`, then verify the eight new tables and that the pre-existing ones are untouched.

116 tests pass. Nothing deployed, armed, merged or closed; observation not started.

## 2026-11-22 (later still) — review found a cursor defect; fixed, 116 tests green

Admin review of the chunking work returned **Fail - correction required** on one item, plus a conditional migration structure. Commit `31b30ab`.

**The defect was real.** I wrote `cursor: useDeep ? nextCursor : ...`, so a deep sweep advanced `daily_cursor` even when the daily collection had been **deferred**. The window was then skipped rather than retried, and the existing tests only checked that the watermark froze, never that the cursor did.

**Fixed:** the cursor moves only when that window's daily collection was not deferred; a deferred window keeps the stored cursor and the next invocation requests the same dates. An empty-but-valid window still advances, because the cursor tracks what has been read and stalling on a legitimately empty window would never reach the end of the lookback. A sweep is recorded only when the cursor reaches the end after a committed window with nothing deferred. Window telemetry now reports `committed` and the resulting cursor.

**Regression test added and it fails against the old behaviour:** deferred window leaves the stored cursor unchanged and records no sweep; the retry asks for the identical `start` and `end`; the committed retry advances to `nextCursor`; the sweep appears only after every window commits.

**Second review point:** the rollback is now documented as **destructive** rather than a schema reversal - it drops the only record of monitoring scope, cursors, watermarks and collected history, and the provider cannot replay it because `get-history` returns only the latest 50 transactions. A test pins that note and that no pre-existing table appears in a `DROP`.

**Gate status from the review:** Part A accounting and selection validation pass; six-hour cadence approved and unarmed; 90-day cursor architecture approved in principle. Migration structure conditional, migration application, staging deployment and cron activation **not approved**; 30-invocation observation not started. 7.5-day observation unchanged.

**Reporting channel is blocked again:** the preview browser is stuck in a Cloudflare challenge ("Verification successful. Waiting for chatgpt.com to respond") on both the conversation URL and the domain root, so reports cannot be posted from automation. The user pastes them instead.

## 2026-11-22 (later) — daily backfill chunked on the user's decision

User chose chunking over accepting routine-only manual syncs. Commit `c4a329b`.

**Implemented:** `sync_state.daily_cursor`. A deep sweep fetches one contiguous **90-day window** and advances the cursor a day past it, so the lookback is walked across invocations instead of demanded in one. A deep window costs **15-17 statements** rather than 31. `deep_swept_at` moves only when the cursor reaches the end with nothing deferred, so a partly-filled account cannot look swept. The watermark became `max(committed, stored)` so walking windows forward cannot regress it while a partial window cannot certify data it did not write.

**Measured over six consecutive invocations** against a fixture that now honours the window end: a1 walks four windows to cover its year, a2 and a3 take routine refreshes inside the same runs, and once a1 completes the next account starts. **Multiple accounts per invocation is now normal**, which removes the one-deep-account-per-run limitation that made the earlier design expensive.

**Test defect found and fixed:** the provider fixture ignored the `end` parameter, so it returned the whole year for every window. That made a windowed sweep look like a full-year sweep and hid the change from the assertions. 25 sync tests, **114 total, all passing.**

**Admin channel down, not stalled.** ChatGPT `/backend-api/me` returns **401** in the browser tab: the session expired, which is why the old thread answered nothing and why the continuation chat refused to send. Not a context or agent fault. The review is blocked until that browser session is signed in again.

## 2026-11-22 — Gate 7 Part A: sync engine built, three review rounds, migration pending

User decisions recorded: **cadence is 360 minutes (4 runs/day)**, replacing the 30-minute baseline, and **Gate 7 is authorised**. Cron expression `0 */6 * * *`, never armed.

**Built (commits `3a5b352`, `f92516a`, `b8560c1`, `c2f6741`):** `services/myfxbook/backend/sync.mjs` - one atomic D1 batch per account carrying summary, history, daily series, open positions, open orders, watermark, audit and run record; logout in a finally block; one bounded 429 login retry; deferral that never truncates and never deletes what it did not replace. `POST /api/sync` and `GET /api/sync/status` behind the owner session. Revised migration `services/myfxbook/backend/migrations/2026-11-22-sync-storage.sql` - **not applied to live D1**. 113 tests pass (24 sync, 7 migration, 82 existing).

**Three review rounds, each finding real defects of mine:** a partially-deferred sweep still recording itself as swept; unmappable rows inserted as nulls and failing the account; cleanup statements running for collections that were deferred, which could erase stored positions; watermark computed from the response instead of committed rows; `last_success_at` advancing on deferred runs; a double-counted batch inflating an invocation to 42 statements; `finished_at` bound from wall clock against a logical `started_at`; a duplicated cached-summary loop I had already claimed to fix; and two tautological test assertions.

**Architecture rulings from the review:** one complete deep sweep per invocation is approved; deep work has priority and routine top-ups only when the complete operation fits; the six-hour cadence stays a definition with no `scheduled` export and no retired guard; polling is limited to a persisted monitored set of three accounts with the rest visible as cached summaries.

**Open, needs a decision:** with one request-scoped tracker, a manual `/api/sync` spends ~12-14 statements on auth and has ~26 left, which cannot cover a 31-statement deep sweep. Options put to the review: accept routine-only manual runs; give sync a path without session overhead; or chunk the daily backfill across runs with the cursor. **Not chosen.** Migration application also still pending.

## 2026-11-22 — Gate 6 ACCEPTED by independent review (parts 8-11)

The admin reviewed four further rounds against commits, not summaries, and Gate 6 closed at **PASS WITH CONDITIONS**. New thread `6b02af21` (the old one hit its context limit; "New chat with summary" carries the context over, so this recurs and is expected).

**What the rounds produced.** Part 8: my Shape B SQL was **invalid** - SQLite 3.53.1 rejects `(VALUES ...) AS v(cols)` - replaced with a CTE form, syntax-tested at 98 parameters inserting 16 rows against Shape A's 96 parameters for 12. Part 9: retry scope derived from source (`loginWithRetry` wraps login only, once, 1.5 s), the 19-call split variant withdrawn because `probe()` always calls `accounts()`, and all four record categories classified required. Part 10: open trade/order cardinality **measured once** (0 trades, 9 orders on `***9005`) and declared unbounded, with `ceil(n/capacity)` chunking and a defer-never-truncate overflow rule. Part 11: two arithmetic errors of mine corrected - the measured row counted a statement for an empty collection, and every larger row was overstated by two.

**Final accepted budgets** (Shape A, hypothetical columns, guard 40): first sync 32 statements per invocation at measured size, 33 at 10/11, 37 at 30/33, 39 at 40/44, 41 at 50/55 (fails); routine three accounts 23, 26, 38, 44 (fails at 40/44). Aggregate first sync over three invocations 96 / 111 / 117. First-sync boundary `C <= 9`; routine boundary is `C_total <= 20` across all three accounts, not a per-account limit.

**Evidence:** `GATE6-CORRECTION-2026-11-22.md` sections 1-66, JSON blocks `part2`-`part11`, Part 10's table marked withdrawn in place. Commits `cba2324`, `9f6a693`, `c55e173`, `8d8ba55`, `270098a`.

**Blocked on the user, not on technical work:** cadence approval and Gate 7 authorization. 30 minutes remains a planning baseline, never activated. Nothing implemented, deployed, provisioned, paid, merged or closed; PR #47 still draft; DATA-03 #48 still waiting on Gate 9.

## 2026-11-22 — Gate 6 Part 7 delivered; admin thread out of context

Part 7 (sections 40-45, commit `af4fbca`) answered the admin's four corrections: audit placement restored to section 14 with the audit row inside the per-account batch, budgets restated as 33 manual / 83 scheduled-first / 17 scheduled-routine, call taxonomy split into statement, SELECT, write, individual call, batch call and platform query, chunking corrected to one account per invocation on a first sync (two does not fit the 40 guard, and a chunked backfill costs three logins instead of one), both parameter-binding shapes shown, and Part 6's "no free raw CPU source" claim withdrawn because Workers Logs is free - with the verified caveat that this Worker has no `observability` block and enabling it needs a deployment that is not authorized.

**Blocker, genuine and human.** The admin conversation `6b023b62` now reports **"Context window full"** and offers only "start a new chat with an automatic summary" or an upgrade. The Part 7 message is confirmed present in the thread, but the thread cannot carry the next review round. Continuing the loop needs the user to start the summary chat, or to authorize a fresh admin thread seeded with the continuation summary.

**State.** Gate 6 PASS WITH CONDITIONS pending review of Part 7. 30-minute cadence baseline only. Gate 7 not started. No implementation, schema change, provider experiment, cron, deployment, paid service, PR merge or issue closure. Evidence JSON carries `part2`..`part7` with the Part 5 withdrawals marked in place.

## 2026-11-22 — Gate 6 parts 4-6 (iterative review with the ChatGPT admin)

Loop is now: produce read-only correction, commit, send findings to the admin thread, read its verdict, repeat. Six parts recorded in `docs/research/evidence/GATE6-CORRECTION-2026-11-22.md` (sections 1-39) and mirrored as `gate6Correction2026_11_22.part2..part6` in the evidence JSON.

**Parts 4-6 outcomes.** Part 4 corrected D1 accounting: a `db.batch()` counts as ONE platform query, so our `usage.mjs` charging `statements.length` makes the 40 budget stricter than the platform; 100 bound parameters set rows per statement. Part 5 added a complete budget, limiter and parser review, but two of its claims were **wrong and were withdrawn in Part 6** after reading source: `worker.mjs:128-129` wraps the database and hands `usage.db` to `handle`, so auth statements ARE tracked (no bypass), and the rate-limit UPSERT already enforces its ceiling atomically via `WHERE ... RETURNING hits` with `.first()` (the proposed fix was withdrawn as duplicate protection). Part 5's p97-p99.3 interval was also withdrawn: published without estimator, confidence level or order-statistic derivation.

**Verified in Part 6.** Budgets reconciled across four measures - SQL statements, `batch()` calls, D1 API calls, platform queries. Manual one-account first sync: 33 statements / 1 batch / 8 API calls / 8 of 50 platform queries. Scheduled three-account first sync: 81 / 3 / 6 / 6. So platform quota is never binding; our own 40-statement budget is exceeded by a scheduled first sync. Shared bindings move 365 daily points from 12 to 19 statements. Data-write inventory declared **incomplete** (open trades, open orders, sync metadata, correction history, cursors unbudgeted).

**Also corrected.** Coverage narrowed per endpoint: only `get-history` supports "no complete transaction ledger"; provider daily retention is unknown and the 365-day cap is our own `LOOKBACK_DAYS`. Revision increments only on real field changes, `last_seen_at` on every observation, a counter is not an audit trail, and `(account, provider_trade_id)` needs verified stable ids. p99 is now recorded as **unknown** under $0, because Logpush and Tail Workers are paid and analytics reservoir depth is undisclosed.

**State.** Gate 6 PASS WITH CONDITIONS pending the admin's Part 6 assessment. 30-minute cadence is the baseline, never activated. Gate 7 not started. No implementation, schema change, limiter change, provider experiment, cron, deployment, paid service, PR merge or issue closure. Commits `02e8948`, `a2559b6`, `fb58f23`.

## 2026-11-22 — Gate 6 parts 2 and 3 (work map, atomicity, change detection, cadence)

Three read-only rounds with the ChatGPT admin, each recorded in `docs/research/evidence/GATE6-CORRECTION-2026-11-22.md` and mirrored in `gate6Correction2026_11_22` in the evidence JSON. Commits `6eb1701` (part 2) and `7628712` (part 3).

**Part 2.** CPU work map separating measured from unknown: AES-GCM decrypt 0.35 ms and light endpoints 0.24-3.52 ms are measured, provider JSON parse is negligible by payload size, while D1 statement construction, normalisation, audit write and serialisation remain unknown; all provider and D1 waits are excluded from CPU by definition. Splitting: per-account triples logins for a third of the CPU, per-stage needs a durable intermediate store and is rejected, and a change-detection pass cuts a quiet sync from 15 provider calls to 3 with one login. Cadence matrix at 30m/1h/2h/6h/daily. Revised CPU criterion: p50 headroom, zero exceededCpu over a stated window, flat trend, rollover never counted.

**Part 3.** Every Gate 6 figure classified as measured, sampled, off-platform, inferred-weak, projected or unavailable. Atomicity audit found the existing code already holds one property - a single D1 batch per user-visible mutation with its audit row inside - and the sync must inherit it, with the watermark committed in the same batch as the data it certifies. Change detection is an optimisation over a guaranteed daily deep sweep only: minute granularity, broker-local timestamps and provider backfills can all hide changes. Cadence position: **30 minutes retained as the baseline**, nothing activated, daily withdrawn as a proposal. Data age = poll interval + unmeasured provider lag, so no cadence can be justified on freshness until lag is measured.

**Not done.** No sync code, no cron, no deploy, no schema change, no provider experiment, no PR merge, no issue closed. Both untracked research drafts remain untracked. Branch `feat/myfxbook-free-backend`, 28 ahead / 2 behind origin/main, never rebased.

**Next.** Awaiting the admin review of part 3. Gate 7 remains unapproved.

## 2026-11-22 — Gate 6 corrected (CPU semantics, cadence reconciled)

**Corrected, not re-measured.** Two Gate 6 claims were withdrawn as unsupported. D1 round trips cannot explain measured CPU, because Cloudflare documents that waiting on database queries does not count toward CPU time; the remaining overhead is unlocated and left unknown rather than explained. The 10 ms Free limit was also treated as a hard per-request cutoff, which it is not.

**Rollover.** Cloudflare documents that higher quantiles may exceed the CPU limit without invocation errors because the runtime allows rollover CPU time. That resolves the 10 ms versus 22.98 ms observation: it is a rollover reading, borrowed and revocable, not extra capacity and not plannable. No exceeded-resource event appears anywhere in the window - the only invocation status bucket is `success` across all 95 requests.

**Measurement limits stated plainly.** Analytics exposes `scriptName`, `status` and `datetime`, not URL path, so per-endpoint sample counts are unavailable. The endpoint ranges in the first report were per-bucket quantiles that usually held one or two requests, correlated with this session's own log - weak attribution with no measured denominator. Reservoir depth is unknown, so no confidence interval is claimed. 76 hourly buckets are not 76 requests.

**Cadence reconciled.** The recorded architecture is a 30-minute Cron plus throttled manual refresh; the first report modelled daily and implied it was the design. Both are now costed separately and neither is approved as a change. 30-minute: 48 runs, 720 provider calls, 624 D1 reads, 480-1,200 D1 writes per day. Daily: 1 run, 15 calls, 13 reads, 10-25 writes. D1 and Worker quota headroom is ample at both, so cadence is decided by freshness and by provider login frequency - 48 logins/day against an unmeasured sustained throttle - not by quota.

**Recorded.** `docs/research/evidence/GATE6-CORRECTION-2026-11-22.md` plus a `gate6Correction2026_11_22` block in the evidence JSON; the original `gate6Feasibility` block is untouched. DATA-03 #48 section B now states that "primary automated source" refers only to supplemental CFD reference updates and does not override D-35. Verdict unchanged: PASS WITH CONDITIONS. D-35..D-39 and FUT-050..FUT-062 preserved.

**Open for the user.** Sync cadence approval. Gate 7 must profile a real sync with DevTools and must not rely on rollover.

## 2026-11-21 — Research decisions recorded; Gate 6 measured (PASS WITH CONDITIONS)

**Recorded, nothing implemented.** D-35 CME futures via NT8 is the primary research and validation dataset, with NT8 named as the acquisition platform rather than the provider so every manifest records the real chain. D-36 MT5 parity stays broker-specific. D-37 Dukascopy is supplemental and never silently merged, with combined multi-source display preserving identity. D-38 an interactive price chart on every strategy detail page, generated from the strategy's own logic and bound to the recorded run. D-39 OHLC-first with no tick infrastructure. Register rows FUT-050–FUT-062 (119 total); DATA-03 #48 extended with sections F–I; CHART-01 #49 created and linked to LIB-01 #27 and UI-12 #13. Commits `161e7d2` (docs) and `3929f0f` (drafts returned to untracked again — `git add -A docs` swept them twice; use explicit paths).

**Gate 6 measured.** Cloudflare GraphQL analytics for `edgeos-myfxbook-staging` over seven days: 95 requests, 0 errors, 104 subrequests; cpuTime p50 2.82 ms, p99 22.98 ms. By endpoint class: static/health 0.24–3.52 ms, session-gated 401/403 0.47–2.64 ms, provider list 8.51–10.40 ms, deep probe 12.29–22.98 ms. Local CPU of the real modules: list 1.05 ms, deep 1.25 ms, AES-GCM encrypt 0.39 ms, decrypt 0.35 ms, SHA-256 0.08 ms — so our JavaScript is ~1 ms and the remainder is platform D1/crypto overhead. Live D1: 1 owner, 1 profile, 1 credential, 19 audit rows, 122,880 B.

**Projection.** 15 provider calls, ~13 D1 reads and 10–25 D1 writes per daily three-account sync; five Worker requests/day, 150/month against 100,000/day; cron 1 of 5 triggers; one-time backfill 1,245 writes; database under 0.5 MB after backfill against 500 MB/DB and 5 GB/account. CPU is the only binding constraint.

**Verdict: PASS WITH CONDITIONS.** Conditions: measure a real sync before Gate 7 closes; batch reads and writes into one round trip each; changed-only writes via a watermark; cap per-run backfill; fall back to one invocation per account if CPU stays above 8 ms. Unresolved discrepancy to keep visible: deep probes measured 12.3–23.0 ms CPU against a documented 10 ms Free per-invocation limit while all 95 requests succeeded, so enforcement leniency is observed but must never be relied on.

**Not run this session.** No sync exists, so per-sync figures are projections. No profiler isolation of our CPU versus platform overhead. Provider throttle thresholds unmeasured. No deploy, no production change, no PR merge, no issue closed.

**Next.** Owner reviews Gate 6. Gate 7 (sync, freshness, recovery) starts only on explicit approval.

## 2026-11-21 — Gate 5 CLOSED; Gate 7 behaviour and DATA-03 recorded

**Outcome.** Gate 5 is closed on live evidence the owner supplied: **Load accounts** returned all **8 account summaries in 3 provider calls / 713 ms** after the throttle cleared, and one selected account (`***9005`) read in full — 0 open trades, 9 open orders, 13 history rows, 5 daily points, gain 178.14. The earlier failures were a Myfxbook burst throttle, not a defect in the list path. Deployed `3de2b611` (`6fc1285`), which also relabels the list count as *Account summaries* because listing reads no per-account data. Suite 85/85.

**Recorded (no implementation).**
- **D-33 / MF-055–MF-057** — Gate 7 behaviour, agreed: show the two or three most recently active accounts; the rest collapse behind **Show more**, which reveals their lightweight summaries from the *same* `get-my-accounts` response and never fans out into per-account probes; deep reads happen only when an account is selected or explicitly added to the active set; routine sync covers the active accounts only and dormant ones remain visible but unpolled. `get-my-accounts` cannot return a subset, so one list call serves every summary and Show more may refresh that list once if stale. Recency is recency, not proof of activity.
- **D-34 / FUT-038–FUT-049** — source-preserving market-data pipeline, deferred. New issue [#48 DATA-03](https://github.com/EricOsas/edgeos/issues/48) carries the full requirement: ICMarkets MT5 broker CFD history, Dukascopy reference CFD (`dukascopy-node` or JForex API, M1–D1, Bid/Ask, daily incremental with an overlap window), NT8 CME futures with manual uploads acceptable and a `BarsRequest` AddOn as a later improvement that still needs NT8 running and connected. No silent stitching; composite displays must record transitions, measure discontinuities, reconcile sessions and name source plus latest timestamp; CME DataMine excluded under $0; D1 is not assumed suitable for raw historical data; storage and scheduling stay assessments.

**Priority unchanged.** Myfxbook/Cloudflare/Accounts remains the active workstream. DATA-03 authorizes no implementation, deployment, provisioning or spend and is blocked until Gate 9. Gate sequence: 6 CPU/D1 feasibility → 7 sync/freshness/recovery → 8 Accounts UI → 9 staging acceptance → 10 separate production approval.

**Unverified.** No live probe was run by me after `3de2b611` — that deploy changed one label only. Cloudflare CPU and D1 write costs of a scheduled sync remain unmeasured; that is Gate 6.

## 2026-11-21 — Gate 5 live defects fixed from the owner's real accounts

**Done.** The first live probe succeeded (8 accounts, 13 calls, 1 457 ms, login/accounts/logout ok, 40 history rows inside the 50 cap), and the owner's review of it exposed five defects, all fixed and deployed on `edgeos-myfxbook-staging` at `f9e0476b` (`0e7df3f`, `bbfa183`, `6f2d6d3`):

1. `get-data-daily` and `get-gain` require `start`/`end` as `yyyy-mm-dd`; omitting them returned `provider-request-invalid`.
2. The daily window was anchored to `now - 365d`, which started *after* the final data point of accounts that had stopped updating, so a correct empty series read as 0. The window now ends at the account's `lastUpdateDate` and never precedes its first trade (`stale account → 2024-06-09..2025-06-09`; `live → 2025-11-21..2026-11-21`).
3. `get-gain` documents `value`, not `gain`.
4. Burst probing returned 429 on every probe and then on the account list. 429 is now `provider-rate-limited`, retried once at login, returned as 429 with a plain message and a 30s UI countdown.
5. Probing "the first two accounts" was arbitrary: `get-my-accounts` returns all eight in one call, so listing is one call and the deep read is scoped to the owner's selection (`POST /api/provider/accounts`, then `POST /api/provider/probe {accountId}`). An id outside the list is refused before any per-account call.

Also: `get-gain` duplicated the account gain exactly (-8/-8, 178.14/178.14), so a probe spends four provider calls, not five. Accounts are ordered by most recent update and dormancy is stated plainly — the owner confirmed only two or three accounts are in use this year, so dormancy is context, not a fault.

**Evidence.** 85/85 tests (`node --test` across auth, entry, staging, provider, ai-worker, ai-coarena, publish-privacy-guard), including one bounded retry, recovery when a throttle clears, absence of the duplicate call, recency ordering, and a structural guard that the result can never revert to an unwrapped blob. Recorded in `docs/research/evidence/MYFXBOOK-FREE-STAGING-2026-11-21.json`.

**Unverified.** No probe was run by me after the `f9e0476b` deploy; the corrected presentation and the recovery from the throttle are confirmed only by tests, not by a live call. Myfxbook's throttle window is provider-side and was not measured.

**Next.** Owner reloads, taps **Load accounts** after the throttle clears, and probes one account to confirm daily points and the card layout. Gate 5 report follows that confirmation; Gate 6 does not start before it. Open question for Gate 7: sync scope — active accounts only, or all eight with dormant ones marked.

# AI handoff — EdgeOS

Continuity file shared by both interfaces (OpenCode and DeepAI Code / Pi). Newest entry
first; never delete an older entry. Shared protocol: `~/.config/opencode/AGENTS.md` and
the DeepAI agent-dir `AGENTS.md`. Canonical long-form state: `docs/PROJECT-STATE.md`,
---

## Latest state — 2026-11-25 (Accounts detail + UI batch)

- Worker: `edgeos-ai`, latest deployed version `596ae949-f7be-4a96-a43e-2023b458996c` (previous `16fe8288`, `2cb30a54`). Live: https://edgeos-ai.osamwonyi10.workers.dev/#accounts
- Fixed account detail blank page: `renderAccountDetail` wrote to removed `#acc-name`, throwing before any render; removed the write.
- Detail tables now stack full-width (`#acc-detail-body .grid` single column); sticky table headers; analytics card collapses to one line when no attribution; opening-balance form below tables with `for`/`name`/`autocomplete` and 'Save balance'.
- Myfxbook provider: 30-day history window, broker-local timestamps normalized to zone-free ISO, and stable synthetic tickets (symbol|action|times|prices|profit|volume) because provider history rows have no ticket — this was why the detail showed only 1 trade.
- Accounts source list uses integration-style rows; active provider shows 'Selected'; heading follows the chosen connection label.
- Tests: 245 pass. Privacy-guard test enforces the app.js hash in index.html; always recompute `sha256(file, CRLF→LF)` first 12 hex for `js/app.js`, `js/accounts-view.js`, `js/attribution.js`, `css/app.css` after edits.
- Installed Google Modern Web Guidance skill globally (`~/.agents/skills/modern-web-guidance`); catalog name `modern-web-guidance`. Chrome 101/Android 9 is the floor: do not use container queries, `toSorted`, `:user-invalid` without fallbacks.
- Next: Strategy Library List/Cards/Grid switcher (approved), opening-balance round-trip proof, six-hour cron verification, commit/report to admin chat via `tab_1_653ecdfb` and always click Send.
