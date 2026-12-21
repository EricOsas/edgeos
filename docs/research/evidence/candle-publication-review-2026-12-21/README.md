# CANDLE-PUBLICATION-REVIEW-01 — read-only candle exposure audit

Date: 2026-12-21 (UTC). Agent: Agent A — EdgeOS implementation agent.
Base: `origin/main` = `60fe5d7ae601b16de40b4d522a8fa14f16780ae6` (EdgeOS worktree `candles-chart`), clean.
Scope: read-only audit. No deploy, no asset removal, no permission/auth change, no data or `.assetsignore` edit, no local dataset deletion, no credential file read. Proposed changes below are **not** executed.

## 1. What is published and how

- Assets live in git under `data/candles/` and were committed in `dd36a6ca61509c60b59128ec4c5cbec7c45bbcc4` (`feat(chart): serve IC Markets/CME 5-minute candles and draw strategy-detail candlestick chart`) with chart code `js/app.js`, `index.html`, `tests/candles.test.mjs` and `tests/publish-privacy-guard.test.mjs`.
- `.assetsignore` is a closed allowlist (`*` first, then `!` negations). Lines 15–96 hold 82 candle negations: `!/data` tree plus `!/data/candles`, the 8 symbol directories (added in `54bf0bbeac30a1bcf5041fa9083adf9912e481d7`), the 72 `.bin` files and `manifest.json`.
- `wrangler.jsonc` (`name: edgeos-ai`, `assets.directory: "."`, `run_worker_first: ["/api/*"]`) makes those allowlisted files Cloudflare Workers Static Assets served publicly on `https://edgeos-ai.osamwonyi10.workers.dev/`. Last recorded production Worker version `36daf5b3-69a5-4604-99ae-1cad146e1d7f` (RK5-03 deploy reported no updated asset files). Current Worker serves 73/73 audited paths.
- `here.now` production (`https://keen-mango-7h4k.here.now/`) does **not** serve candles: `publish-here-now.mjs` `CORE_FILES` contains no `data/candles` path, and live manifest / `XAUUSD/2018.bin` / `NQ/2026.bin` / directory all return HTTP 404.
- `tests/publish-privacy-guard.test.mjs` explicitly classifies all 73 files as `PUBLIC_CANDLES` and asserts `.assetsignore` matches them (lines 18–92, 119–134).

## 2. Inventory (73 assets, 67,036,580 bytes)

Per-file metadata (size, bars, first/last bar, SHA-256, source, live status/headers/ETag) is in [`inventory.json`](inventory.json). No candle values or raw datasets are copied here.

Total: 72 gzip-EOC1 5-minute `.bin` files (67,031,665 bytes) + `manifest.json` (4,915 bytes local) = **73 files, 67,036,580 bytes, 5,160,539 bars**. 9 year files (2018–2026) per symbol.

| Symbol | Instrument | Source | Bytes | Bars | First bar (NY wall clock, stored pseudo-UTC) | Last bar |
| --- | --- | --- | ---: | ---: | --- | --- |
| DE40 | DAX 40 CFD | IC Markets `ICMarketsSC-Demo` M1, `CFD data/OHLCV/DE40/DE40_1m_icmarkets.csv` | 8,255,873 | 618,404 | 2018-01-02 02:00 | 2026-12-18 15:55 |
| EURJPY | EURJPY CFD | IC Markets `ICMarketsSC-Demo` M1, `CFD data/OHLCV/EURJPY/EURJPY_1m_icmarkets.csv` | 8,227,067 | 669,202 | 2018-01-01 17:00 | 2026-12-18 16:55 |
| GBPJPY | GBPJPY CFD | IC Markets `ICMarketsSC-Demo` M1, `CFD data/OHLCV/GBPJPY/GBPJPY_1m_icmarkets.csv` | 8,451,742 | 669,183 | 2018-01-01 17:00 | 2026-12-18 16:55 |
| USDJPY | USDJPY CFD | IC Markets `ICMarketsSC-Demo` M1, `CFD data/OHLCV/USDJPY/USDJPY_1m_icmarkets.csv` | 7,962,501 | 669,147 | 2018-01-01 17:00 | 2026-12-18 16:55 |
| USTEC | Nasdaq 100 CFD | IC Markets `ICMarketsSC-Demo` M1, `CFD data/OHLCV/USTEC/USTEC_1m_icmarkets.csv` | 9,209,757 | 631,223 | 2018-01-01 17:00 | 2026-12-18 16:55 |
| XAUUSD | Gold CFD | IC Markets `ICMarketsSC-Demo` M1, `CFD data/OHLCV/XAUUSD/XAUUSD_1m_icmarkets.csv` | 9,048,844 | 635,886 | 2018-01-01 18:00 | 2026-12-18 16:55 |
| NQ | CME NQ continuous | CME continuous NT8/NinjaTrader export, `CME Data/OHLC/NQ/NQ_1m_continuous.csv` | 8,688,427 | 632,932 | 2018-01-01 18:00 | 2026-12-18 16:55 |
| GC | CME GC continuous | CME continuous NT8/NinjaTrader export, `CME Data/OHLC/GC/GC_1m_continuous.csv` | 7,187,454 | 634,562 | 2018-01-01 18:00 | 2026-12-18 16:55 |

`manifest.json` stamps each symbol's attribution (IC Markets for the six CFDs, CME continuous for NQ/GC) and clock ("New York wall clock stored as pseudo-UTC minutes"). Source CSV paths are the `SOURCES` map in `scripts/build_candles.py`.

## 3. Unauthenticated access verification

Method: `curl -sS -I` with no cookies/auth against `https://edgeos-ai.osamwonyi10.workers.dev/<path>` for all 73 paths, 2026-12-21 ~07:50 UTC; targeted GET/header probes 06:26 UTC.

- **73/73 HTTP 200 OK** with no authentication: 72 `.bin` → `Content-Type: application/octet-stream`, `manifest.json` → `application/json`.
- All 73: `Cache-Control: public, max-age=0, must-revalidate`; `Server: cloudflare`; `CF-Cache-Status` HIT 68 / MISS 5; ETags recorded in `inventory.json`; **no** `Access-Control-Allow-Origin` header.
- `data/candles/` and `data/candles` directory paths: HTTP 404 (`application/json; charset=utf-8`, `Cache-Control: no-store`) — no directory listing.
- Range request (`curl -r 0-15`) is ignored: HTTP 200 with full `Content-Length` (e.g. `XAUUSD/2018.bin` 944,029 bytes, `NQ/2026.bin` 1,053,568 bytes). No dataset-wide download was performed.
- One full sample binary (`data/candles/GC/2018.bin`, 698,372 bytes) downloaded for byte check: SHA-256 `8fb81393bffc5f9f0c46f68942c73d40cf5afa8429f62888c74a2aebaa5408e9` matches the committed local file; gzip decodes to EOC1, 1 decimal, 70,910 bars.
- `manifest.json` live bytes are LF-normalised by the Worker deploy (4,723 bytes, SHA-256 `b09151d5a00eea8dbf4c56fd7e19368f36efdb4cacabcf25ab0f3cd1038c41e6`) vs committed CRLF local bytes (4,915 bytes, SHA-256 `19450f4a46abbefffb987b3750dfe6acbb9032323cd11eaa767421647555a3ff`); parsed JSON is identical.
- Cache probes on live `manifest.json`: plain HEAD, `Cache-Control: no-cache`, `Pragma: no-cache`, and `?probe=1` query all returned `HTTP 200`, `CF-Cache-Status: HIT`, ETag `8f30aa4d79600306a9a5c5ed11e38b56`.
- `here.now` origin: 404 for all probed candle paths (manifest, two sample `.bin`, directory); publisher allowlist excludes candles.

## 4. Written provider permission

**None found.** No written provider permission covering public redistribution of the candle data exists in the accessible record. Search covered:

- EdgeOS tracked files/docs in the worktree (`docs/`, `AI-HANDOFF.md`, tests/scripts, evidence);
- `C:\Users\Administrator\Documents\Websites\portfolio-research\data\DATA-04\` reports/scripts/docs;
- `C:\Users\Administrator\Documents\Portfolio\Strategies\` docs (excluding credential folders, which were not read);
- filename scan for permission/licence/terms/agreement/redistribution documents in those trees (0 hits).

Only related record: `C:\Users\Administrator\Documents\Websites\portfolio-research\data\DATA-04\reports\DATA-04-PERSISTENT-INGESTION-PROPOSAL.md` §9 ("Provider permission status (gate)", lines 174–183) records that IC Markets SCB terms §10.24 state market pricing/volume data may be proprietary and display/dissemination restricted, and requires written confirmation of data-use permission before hosting/downloads, with no public dataset access until settled. That is a restriction note, not a permission. Limits: local repositories/docs only; no provider portal, email, or correspondence outside these files was examined, and no credential access was used.

## 5. Smallest reversible change (proposal only — not executed)

Recommended: stop uploading candle files as Worker public assets by removing them from the `.assetsignore` allowlist, then deploy. Source files stay in git and on disk untouched.

Exact files:

1. `.assetsignore` — delete the 82 candle allow rules on lines 15–96 (`!/data/candles`, 8 `!/data/candles/<SYMBOL>`, 72 `!/data/candles/<SYMBOL>/<YYYY>.bin`, `!/data/candles/manifest.json`). Keep `*` and all non-candle rules. Result: Wrangler/Workers asset upload excludes all 73 candle files.
2. `tests/publish-privacy-guard.test.mjs` — update allowlist expectations: remove `PUBLIC_CANDLES` (lines 18–92) and `PUBLIC_CANDLE_DIRS` (line 122) from approved negations (lines 123–134) and assert candle negations are absent / candle paths excluded instead. Add candle paths to excluded decoys in the Wrangler proof if desired. `tests/candles.test.mjs` needs no change (reads committed local data files only).
3. Deploy step (no file edit): redeploy Worker `edgeos-ai` from an exact LF git archive per `docs/DEPLOYMENT.md` and record the new Worker version. No change needed to `js/app.js`, `index.html`, `wrangler.jsonc`, or `data/candles/**`.
4. Docs: this audit record + next `AI-HANDOFF.md` entry; release evidence after an authorized change.

Why chart/unrelated functionality survives: `detailChartCatalog()` (`js/app.js` lines 8104–8110) fetches `data/candles/manifest.json` and throws `catalog 404` when unavailable; `detailChartEnsureBars()` catch (lines 8391–8397) sets `Market bars could not load: catalog 404` in the chart/readout, leaving Overview, trades, equity and all other views on `data/strategies.json`, `data/strategy-trades.json`, `data/strategy-profiles.json` working. No fake bars are shown. `sw.js` holds no cache (fetch handler uses `cache: 'no-store'`).

Reversal: `git revert` the allowlist/test commit and redeploy — binaries remain in git at `dd36a6c` and canonical M1 CSVs remain local; no rebuild or data change needed. Re-enable only after written provider permission per DATA-04 §9.

Rejected alternatives (not smaller/safe): deleting or rewriting `data/candles/**` (data removal, history churn); `wrangler.jsonc` `run_worker_first` plus a Worker deny branch (adds runtime code; assets still uploaded in the deployment bundle); disabling the Worker (breaks `/api/*`, accounts, site); changing `here.now` (already 404, no candles in `CORE_FILES`).

## 6. Verification plan after an authorized change

1. **Pre-deploy local gates:** `node --test tests/publish-privacy-guard.test.mjs` and full `node --test tests/*.test.mjs`; confirm Wrangler dry-run/asset log prints `Ignoring asset: data/candles/...` for all 73 files and collects no candle assets.
2. **Deploy identity:** record new Worker version/deployment id (`wrangler deployments list` / release evidence); confirm production version advanced and `/api/ai/health` still returns 200.
3. **Old URLs:** unauthenticated `curl -sS -I https://edgeos-ai.osamwonyi10.workers.dev/data/candles/<each of 73>` expecting `HTTP 404`, `Cache-Control: no-store` (same shape as current missing path `data/candles/NOPE/2018.bin` and `data/candles/`). Also probe `/data/candles/`, `/data/candles/manifest.json?probe=1`, and sample `.bin` with `curl -r 0-15` (expect 404, not 200/206).
4. **Cached copies:** do not rely on `Cache-Control: no-cache` or query strings — while assets were live both still returned `CF-Cache-Status: HIT` with the same ETag. After deploy, if any URL still returns 200/HIT, purge the Cloudflare cache for the Worker host (dashboard Caching → Configuration → Purge, or API; requires owner credential, not used in this audit) and re-probe. Repeat probes from at least two networks/colos and over time (immediate, +15 min, +24 h). Confirm the new deployment's asset upload output no longer lists `data/candles`; check Workers version preview URLs (`wrangler.jsonc` does not set `preview_urls`, only the staging config sets `false`) so no preview version serves candle assets.
5. **Origin boundary:** re-check `https://keen-mango-7h4k.here.now/data/candles/manifest.json` remains 404; `publish-here-now.mjs` `CORE_FILES` has no candles.
6. **Client behaviour:** live browser hard reload/incognito; chart shows `Market bars could not load: catalog 404`; Overview/trades/equity still render; `sw.js` unchanged. Browser HTTP cache entries revalidate (`max-age=0, must-revalidate`).
7. **Regression guard:** updated privacy guard test fails if candle paths are re-added to `.assetsignore` without explicit reviewed approval.

No asset URL can be made private in place: files are currently static public assets, so public access ends only by removing them from the uploaded asset set (proposed) or blocking them at the Worker/edge layer; until the owner authorizes and executes one, the 73 URLs remain publicly retrievable.
