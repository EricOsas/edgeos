# Risk Stage 5 follow-up — trading-day denominator, drawdown wording, seed zero

Tested commit: `2581e49e5a526b46f5246dbb358ebb8e2b98ee52` on `main` (runtime source; Worker `edgeos-ai` serves the same bytes).
CI Static checks [50692185967](https://github.com/EricOsas/edgeos/actions/runs/50692185967) success on `2581e49`.

## Data semantics (source of `daily_activity`)

`data/strategy-trades.json` comes from `build_strategy_trades.py` (L66–72): for each strategy `daily_activity` enumerates **every Monday–Friday** date from the first to the last event date, unioned with actual event dates (weekends kept when events exist), and carries `date`, `net_pnl`, `source_events`, `closed_rows`. Its own proof string says "Per-strategy business-day calendar unioned with actual event dates". Upstream `portfolio-research/analysis/build_equity_reports.py` `daily_series()` (L339–343) uses the same `pd.bdate_range(...).union(d.index)`. Source ledgers declare no timezone (`As exported by NinjaTrader; no timezone conversion applied` / `Broker/server timestamps as exported`), and no platform session boundary, holiday calendar or timezone rule exists in this repo or Portfolio-Research (`PLATFORM-STANDARDS-REVIEW-2026-11-21.md` L111 lists clock/timezone as open).

So `daily_activity` length is a **generic weekday calendar count** active/zero-trade rows included, not a platform trading-day count. Runtime therefore treats D as unavailable unless a verified per-platform `trading_calendar` is present.

## D / L rule implemented

`rk5SessionDate(timestamp, calendar)` maps a timestamp in the export clock to its session date: dates/times `>= boundary` roll to the next session when `boundary != "00:00"` (`"00:00"` = timestamp's own date). `rk5TradingDayBasis(platform, timestamps, calendar)` requires `calendar.platform === platform`, a declared `boundary` and sorted `sessions` list (includes zero-trade and partial sessions; excludes weekends/holidays). It counts sessions from first to last scope exit-session inclusive and rejects any timestamp that falls on a non-session date. `rk5ActivityDayCounts(activity)` only reports active vs zero-trade recorded rows; it never feeds D. `rk5Analyse` runs Method A only when `ctx.trading.available && ctx.length > 0`, else emits the exact UNAVAILABLE reason; Method B and historical metrics are unaffected. `rk5PathLength(N, D) = round(N * 252 / D)`.

## Live N / D / L examples (current data, no verified calendar)

| Scope | N rows | daily_activity rows (active / zero-trade) | Range | D | L | Method A |
|---|---|---|---|---|---|---|
| `NT8::Sigma ORB` | 1,066 | 1,783 (1,040 / 743) | 2020-01-08..2026-10-30 | UNAVAILABLE | UNAVAILABLE | UNAVAILABLE |
| `NT8::Flash ORB` | 1,207 | 1,783 (1,207 / 576) | 2020-01-02..2026-10-29 | UNAVAILABLE | UNAVAILABLE | UNAVAILABLE |
| `MT5::NQ Precision Bot` | 796 | 1,780 (795 / 985) | 2020-01-06..2026-10-30 | UNAVAILABLE | UNAVAILABLE | UNAVAILABLE (and Method B UNAVAILABLE: 78 distinct quantities) |
| `NT8::Open Drive` | 1,760 | 1,786 (1,760 / 26) | 2020-01-02..2026-10-30 | UNAVAILABLE | UNAVAILABLE | UNAVAILABLE |

Every `data/strategy-trades.json` entry has no `trading_calendar` key. Reason shown: "no verified <PLATFORM> trading-day calendar is recorded for this scope. The exported daily_activity is a generic Monday–Friday calendar unioned with event dates (build_strategy_trades.py), not platform session rules, so D cannot be established and Method A path length/results are not computed."

## Drawdown terminology

Panel/manifest row is **Drawdown basis**: "Absolute USD drawdown of cumulative recorded net trade P&L from a zero cumulative-P&L baseline — not account-equity drawdown, not percentage drawdown; no starting capital, margin or account balance is inferred." Result labels: `Conservative DD95 (P&L USD)`, `DD95* (P&L USD)`, `Historical max P&L drawdown (USD)`, `Shuffled max P&L drawdown · P50`; DD95 line and chart foot also say absolute USD P&L from zero, not account equity. RoR stays `—`; no percentage/account-level risk is invented.

## Seed zero

`rkStage5Seed` returns `int(sha256(...)[:8], 16) >>> 0` with no `|| 1`; `rk5Rng(seed)` starts from `seed >>> 0` with no zero→one remap. Test `Zero SHA-256 prefix seed is preserved exactly and zero is a valid RNG state` overrides the hash to `00000000…` and asserts seed `0` for both stages and first RNG output `(0*1664525 + 0x3c6ef35f)/0x100000000`; the manifest/config print the exact computed seed.

## Tests

On the committed tree (`git archive 2581e49`):

```
node --test tests/*.test.mjs      # 293 tests, 293 pass, 0 fail
node tests/heading-outline-check.mjs   # CSP hashes verified
node tests/publish-check.mjs           # all PASS
node tests/strategy-data-check.mjs     # PASS
node tests/cloud-coverage-check.mjs    # PASS
```

Stage 5 suite `tests/risk-stage5.test.mjs` 14/14. New/updated tests: zero-prefix seed + zero RNG state; trading-day basis session boundary/holiday/weekend/zero-trade/selected-period/year-boundary/mismatched-platform; runtime data without calendar keeps Method A unavailable with reason while Method B runs.

## Browser evidence

Commands (Playwright; server `node serve-dir.cjs <archived-tree> <port>` for local):

```
node verify-rk-config.cjs <chrome150> http://127.0.0.1:8168/ local-chrome150
node verify-rk-config.cjs <chromium101> http://127.0.0.1:8168/ local-chromium101
node verify-s5.cjs <chrome150> s5d-local-chrome150 http://127.0.0.1:8168/
node verify-s5.cjs <chromium101> s5d-local-chromium101 http://127.0.0.1:8168/
node verify-rk-config.cjs <chrome150> https://edgeos-ai.osamwonyi10.workers.dev/ live-chrome150
node verify-rk-config.cjs <chromium101> https://edgeos-ai.osamwonyi10.workers.dev/ live-chromium101
node verify-s5.cjs <chrome150> s5d-live-chrome150 https://edgeos-ai.osamwonyi10.workers.dev/
node verify-s5.cjs <chromium101> s5d-live-chromium101 https://edgeos-ai.osamwonyi10.workers.dev/
```

Browsers: Chrome 150.0.7871.24 (`C:/Users/Administrator/.cache/puppeteer/chrome/win64-150.0.7871.24/chrome-win64/chrome.exe`), Chromium 101.0.4950.0 (`C:/Users/Administrator/Documents/site/chromium101/chrome-win/chrome.exe`).

- `s5-rk-config-{local,live}-{chrome150,chromium101}.json`: desktop 1440×900 + phone 390×844 × light/dark, 4 cases each, `errs=0`, `rows=14`, `maxOverflow=0`; rows include Sample size N, Trading days D (UNAVAILABLE + reason), Path length L (UNAVAILABLE), Drawdown basis (no "Capital basis" row), Recorded scope with `trading days D UNAVAILABLE`.
- `s5-s5d-{local,live}-{chrome150,chromium101}.json`: `ok:true, fails:[]` each; before Run config visible (14 rows), Run → progress → results, Method A UNAVAILABLE with precise reason, Method B permutations ran, manifest shows Drawdown basis / Path length UNAVAILABLE / Seeds, no fabricated chart, cancel keeps no partial result, MT5 NQ variable-sizing unavailable, zero page errors, zero overflow.
- Screenshots in `shots/`: before-Run config (`cfg-*.png`), post-Run (`results-s5d-*.png`), idle (`idle-s5d-*.png`), variable sizing (`variable-sizing-s5d-*.png`).

## Live Worker readback (LF-normalised sha256, first 16 hex)

- `index.html` `ba5baf0bee4a98e3` (committed `index.html`)
- `js/app.js` `97e815bfd4defdd8` (token `js/app.js?v=97e815bfd4de`)
- `css/app.css` `6487cff9c9794a11` (token `css/app.css?v=6487cff9c979`)

## Not tested / limits

No real platform session calendar exists for NT8 or MT5 scopes, so Method A stays UNAVAILABLE on live data by design; the boundary/zero-trade/holiday behaviour is proven on fixture calendars in the engine test. Physical phone acceptance, actual NT8/MT5 timezone/holiday calendars and Stage 5b/BOOK-01 are not included.

## RK5-FOLLOWUP-02 — strict trading-calendar validation (2026-12-21, `a46fc09`)

Admin review of RK5-FOLLOWUP-01 required one correction: the future trading-calendar path must fail closed instead of defaulting a missing boundary to midnight or repairing malformed session lists. `js/app.js` now requires:

- an explicit `calendar.boundary` (`HH:MM`, `00:00`–`23:59`); missing or empty boundaries are `UNAVAILABLE` and never default to midnight; explicit `00:00` stays valid;
- `calendar.sessions` as real `YYYY-MM-DD` dates in strictly ascending order; invalid dates, duplicates and unsorted entries are rejected with specific reasons and are not sorted or deduplicated;
- export timestamps matching `YYYY-MM-DD HH:MM[:SS]` (or `T` separator) with a real date and a valid clock time; missing or malformed times are rejected, never replaced with midnight;
- all failures reported as `UNAVAILABLE` with the exact reason, leaving D and L unavailable and Method A unexecuted; Method B and historical metrics are unchanged.

`tests/risk-stage5.test.mjs` grew from 14 to 16 tests, adding missing/empty boundary, extra invalid boundary formats (`17:60`, `17:00:00`), non-leap `2021-02-29`, adjacent and non-adjacent duplicate dates, unsorted sessions, and a dedicated timestamp-validation test (time-less, out-of-range, non-numeric, impossible-date and null timestamps, plus explicit `00:00` acceptance).

Verification on `a46fc09`: `node --test tests/*.test.mjs` 297/297; heading-outline/CSP, publish-check and strategy-data-check PASS; CI Static checks [50728730854](https://github.com/EricOsas/edgeos/actions/runs/50728730854) success. Browser matrix `verify-s5.cjs` (desktop 1440×900 + phone 390×844, light/dark, config-before-Run, Method A UNAVAILABLE, Method B ran, variable sizing) `ok:true, fails:[]` for local and live on Chrome 150.0.7871.24 and Chromium 101.0.4950.0: `s5-s5f-{local,live}-{chrome150,chromium101}.json`.

Live Worker `https://edgeos-ai.osamwonyi10.workers.dev/` version `ed034619-6b2a-4740-a2c4-c13517f2cc2c`; LF-normalised sha256 prefixes: `index.html` `3ebc96bd12e40d00`, `js/app.js` `8f894d0a90f2f048` (matches `index.html` token `8f894d0a90f2`), `css/app.css` `6487cff9c9794a11`.


## RK5-FOLLOWUP-03 — exact export-clock timestamp grammar (2026-12-21, `145bd73`)

Final strict-parser correction: `RK5_TIMESTAMP` now accepts exactly `YYYY-MM-DD HH:MM`, `YYYY-MM-DD HH:MM:SS`, and the same two formats with `T`, using an exact full-string match with no trailing line terminator allowed. It rejects `Z` suffixes, numeric timezone offsets, fractional seconds, leading/trailing whitespace, trailing newline/carriage-return characters and malformed clock components; date/clock range validation and explicit calendar boundary/sorted-unique session validation are unchanged. No UTC suffix is interpreted as an export-clock timestamp.

`tests/risk-stage5.test.mjs` grew from 16 to 18 tests, adding grammar rejection cases plus a real-data assertion that all 14,246 current `exit_timestamp` values across 29 strategies match the exact grammar and are valid under a session date parser.

Verification on `145bd73`: `node --test tests/*.test.mjs` 299/299; heading-outline/CSP, publish-check and strategy-data-check PASS; CI Static checks [50734576921](https://github.com/EricOsas/edgeos/actions/runs/50734576921) success. Browser matrix `verify-s5.cjs` `ok:true, fails:[]` for local and live on Chrome 150.0.7871.24 and Chromium 101.0.4950.0: `s5-s5f-{local,live}-{chrome150,chromium101}.json` plus refreshed shots.

Live Worker `https://edgeos-ai.osamwonyi10.workers.dev/` version `36daf5b3-69a5-4604-99ae-1cad146e1d7f`; LF-normalised sha256 prefixes: `index.html` `7b98f497004aae03`, `js/app.js` `169ffb9a48bd037f` (matches `index.html` token `169ffb9a48bd`), `css/app.css` `6487cff9c9794a11`.

Candle data publication/access status for separate owner review (unchanged by this task): 73 files / 67,036,580 bytes under `data/candles/` remain allowlisted in `.assetsignore`; live `data/candles/manifest.json` returns HTTP 200 listing 8 symbols and sample binaries return HTTP 200 (`NQ/2026.bin` 1,053,568 bytes, `XAUUSD/2024.bin` 1,026,845 bytes, `GC/2018.bin` 698,372 bytes). No candle files were modified, removed, expanded or reuploaded; DATA-04 provider-permission reconciliation remains an owner decision.
