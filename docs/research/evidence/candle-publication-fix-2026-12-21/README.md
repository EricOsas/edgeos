# CANDLE-PUBLICATION-FIX-01 — Disable public candle delivery

Owner approval: granted in CANDLE-PUBLICATION-FIX-01 after [CANDLE-PUBLICATION-REVIEW-01](../candle-publication-review-2026-12-21/README.md). Applied smallest reversible fix: candle assets removed from public Worker allowlist; local data intact.

## Changes
- `.assetsignore`: removed 82 candle allowlist negations (lines 15-96 of prior file).
- `tests/publish-privacy-guard.test.mjs`: `CANDLE_PATHS` now asserts Wrangler excludes all 73 candle files; negation allowlist must not include `/data/candles` or children.
- Commit `78cb354f6e519348d0a4ffdd07a9e6b438109805` pushed to `origin/main`. CI Static checks run 50762421112 success.
- No changes to chart runtime, strategy logic, `data/candles/**` (73 files / 67,036,580 bytes, git diff none), or unrelated files.

## Validation (before deploy)
- Focused `tests/publish-privacy-guard.test.mjs`: pass; Wrangler 4.176.0 collected 12 assets and excluded 73 candle assets.
- Full suite: 299/299 pass, 0 fail.
- Exact LF archive dry-run: Wrangler ignored `data/candles` + 82 candle paths.

## Deployment
- Exact LF git archive of `78cb354f6e519348d0a4ffdd07a9e6b438109805`; `wrangler deploy` from archive.
- Worker `edgeos-ai` version `d4a3064f-ff5e-4723-977d-91134a0ef19b`, deployed 2026-12-21T08:46:57Z.

## Exposure verification
| Probe | Files | Result |
| --- | --- | --- |
| Before (audit) | 73 | HEAD 200, `.bin` octet-stream, manifest JSON, public cache |
| After immediate HEAD | 73 | 73/73 HTTP 404, `application/json; charset=utf-8`, `Cache-Control: no-store`, no ETag/CF-Cache-Status |
| After +15 min GET (09:02:41Z) | 73 | 73/73 HTTP 404, 47-byte `{"error":"not-found","message":"Unknown route"}`, `no-store` |
| here.now manifest / sample `.bin` | 2 | 404 |

Manifest checked separately in every sweep: 404. No old URL returned candle content.
Worker preview URLs: `wrangler.jsonc` leaves `preview_urls` unset; `wrangler versions view` and `deployments list` advertise none; no preview URL found.
Unrelated functionality: root, `js/app.js`, `css/app.css` live bytes match pre-fix hashes; `data/strategies.json`, `data/strategy-trades.json`, `data/strategy-profiles.json` and `/api/ai/health` 200; browser loads EdgeOS Overview; candle manifest 404 expected. Console 503 on `/api/ai/models` observed (pre-existing upstream, unrelated).

## Pending
- 24h repeat probe due after 2026-12-22T08:46:57Z; check again then.
- Files already downloaded or independently cached by third parties cannot be recalled by this fix.

## Rollback
1. `git revert 78cb354f6e519348d0a4ffdd07a9e6b438109805`; push normally.
2. Deploy Worker from exact LF git archive of revert commit per `docs/DEPLOYMENT.md`.
3. Verify version and probes. Rollback restores public delivery — owner decision required.
