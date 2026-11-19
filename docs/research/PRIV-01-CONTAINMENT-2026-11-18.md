# PRIV-01 containment and permanent publication boundary — 2026-11-18

**Canonical issue:** [PRIV-01 #40](https://github.com/EricOsas/edgeos/issues/40).
**Status:** source-level fix and negative tests complete on branch `fix/priv-01-account-publication`; **live containment not yet applied**. Publication hold remains active.

## 1. Confirmed exposure (re-verified 2026-11-18)

Unauthenticated HTTPS requests, no Authorization header, no cookies, redirects disabled, response bodies discarded without parsing:

| Target | Status | Content-Type | Cache-Control | CORS |
| --- | --- | --- | --- | --- |
| `https://keen-mango-7h4k.here.now/data/accounts.json` | 200 | `application/json; charset=utf-8` | `public, max-age=3600, stale-while-revalidate=86400` | `*` |
| `https://keen-mango-7h4k.here.now/data/accounts.json?v=1` | 200 | `application/json; charset=utf-8` | `public, max-age=3600, stale-while-revalidate=86400` | `*` |
| `https://keen-mango-7h4k.here.now//data//accounts.json` | 404 | `text/plain;charset=UTF-8` | — | — |
| `https://keen-mango-7h4k.here.now/` | 200 | `text/html; charset=utf-8` | `no-cache` | — |
| `https://edgeos-ai.osamwonyi10.workers.dev/data/accounts.json` | **200** | `application/json` | `public, max-age=0, must-revalidate` | — |
| `https://edgeos-ai.osamwonyi10.workers.dev/` | 200 | `text/html` | `public, max-age=0, must-revalidate` | — |

Two public origins serve the private account asset: the here.now site and the Cloudflare Worker's static asset bundle. The Worker path was previously undocumented and is a second confirmed exposure.

No account values, identifiers or raw payloads were read, printed, parsed, saved or committed. Field categories from the earlier audit stand: balance, equity, profit, open trades, open orders, recent history, daily observations. No credentials are involved.

## 2. Root cause

- `publish-here-now.mjs` listed `data/accounts.json` in `CORE_FILES`, so the site publisher actively required it.
- `.assetsignore` used `!/data` plus `!/data/**`, which exposed the whole data directory to the Cloudflare Worker's static asset serving.
- `docs/DECISIONS.md` recorded a 2026-11-12 decision permitting public account data. That decision is superseded by the privacy boundary below.

## 3. Source fix on this branch

| Change | Effect |
| --- | --- |
| `publish-here-now.mjs`: `CORE_FILES` reduced to the nine public runtime assets; `data/accounts.json` removed | The publisher cannot ship the account asset; its manifest must contain only approved files |
| `publish-here-now.mjs`: added `PRIVATE_PATTERNS` and `privatePath()` fail-closed checks in `collectFiles`, in the allowlist self-check and in the final unexpected-asset check | Any account, export, snapshot, private, credential, secret, session, token, database or key path aborts the release before any API call |
| `.assetsignore`: replaced `!/data/**` with explicit `!/data/strategies.json`, `!/data/strategy-trades.json`, `!/data/strategy-profiles.json` | Worker static assets default-deny everything else under `data/` |
| `.assetsignore`: replaced the broad `!/css/**` and `!/js/**` allowances with the exact referenced files (`css/app.css`, `css/design-tokens.css`, `js/app.js`, `js/attribution.js`) and added the missing `!/sw.js` | The Worker bundle can only carry assets the frontend actually requests. The `!/css`, `!/js`, `!/data` directory entries stay because Wrangler's ignore matcher (`ignore@5.3.1`) cannot re-include a file whose parent directory is excluded; the exact file entries then decide |
| `js/app.js`: `renderAccounts()` no longer fetches `data/accounts.json`; the `ACC_SNAPSHOT`/`ACC_UNAVAILABLE` state, snapshot labels and the refresh handler are gone | The static account asset is not consumed even if some origin still serves it; Accounts renders an honest unavailable state with no zeroed or invented balances |
| `index.html`: dead `Reload snapshot` control and the "Loading snapshot…" placeholders removed; the count shows `—`; `js/app.js` cache version advanced to match the new bytes | No control implies a snapshot exists |
| `tests/publish-privacy-guard.test.mjs`: extended | Proves nine forbidden-path cases are rejected locally, the allowlist is explicit, `js/accounts.json`, `js/credentials.json`, `js/private-data.json` and `css/private.css` are rejected, no wildcard allow rule survives, `js/app.js` cannot reference the static account asset, and the cache version matches the shipped bytes |
| `tests/publish-privacy-guard.test.mjs`: real Wrangler manifest proof | Runs Wrangler 4.164.0 `deploy --dry-run` on a synthetic tree carrying the real `.assetsignore`, and asserts the collected asset set from Wrangler's own `Ignoring asset:` log. Wrangler is not a project dependency, so CI installs it in `$RUNNER_TEMP` and passes `WRANGLER_BIN` with `REQUIRE_WRANGLER_PROOF=1`; the guard then fails rather than skipping silently |
| `tests/publish-check.mjs`: fixture no longer contains `data/accounts.json`; new `private-account-asset`, `live-obsolete-account-asset` and `live-unknown-asset` scenarios (38 total) | Locks the account asset out of every publish scenario, proves the withdrawal path works against a live baseline that still carries the file, and proves an unknown live extra still aborts |
| `publish-here-now.mjs`: `OBSOLETE_LIVE_FILES = ["data/accounts.json"]`, accepted only as a live baseline | Confirmed by the authenticated site read: the current published manifest still lists `data/accounts.json`, and the old safety check rejected any live file outside the new allowlist, so the withdrawal release could not have run. The one withdrawn path is now tolerated as baseline and is absent from the new manifest; the completeness check after finalize fails if it survives, and any other unknown live path still aborts with "Invalid server manifest" |
| `.github/workflows/checks.yml`: syntax check, privacy guard, Wrangler semantics step | CI blocks a regression on any push or PR; the workflow performs no deployment |

The Myfxbook sync workflow still writes `data/accounts.json` in this private repository. That is intended: the snapshot remains private source data for the future authenticated service, and is simply never published.

## 4. Containment approach and platform limits

**here.now route-level restriction is not available.** The platform exposes site-level password protection, TTL, SPA routing and metadata through `PATCH /api/v1/publish/{slug}/metadata`, and whole-site deletion; there is no per-path access rule and no cache-purge endpoint. Suppressing one path therefore means publishing a replacement version of the site that omits the file, which the new allowlist now guarantees.

**The authenticated site read now succeeds from this host.** On 2026-11-19 a read-only `GET https://here.now/api/v1/publish/keen-mango-7h4k` with the saved owner key returned 200: current version `01M7G3DDV41THVAKF110TYNZSN`, `currentVersionCreatedAt` `2026-11-15T17:17:39.863Z`, and a 29-entry manifest that includes `data/accounts.json`. Earlier `403 region_blocked`/NG responses are preserved as history; they reflected the network in use then. The consequence is important: the publisher's live-manifest reconciliation rejected any live path outside the new allowlist, so the withdrawal release could not have run until the single withdrawn path was named explicitly (section 3). Nothing was published during the read.

Previously cached copies are not affected by that read, and no cache-purge capability exists (section 5).

**That publish remains outstanding but is now unblocked:** every `here.now/api/v1` call from this host previously returned `403 region_blocked` with `country: NG`; the fresh authenticated read above now returns 200, so the withdrawal publish can run from the merged commit once review completes. Publishing still requires the reconciled base version and the normal post-release verification.

**The Worker exposure cannot be contained by configuration alone.** Removing the asset from the Worker bundle requires `.assetsignore` (fixed on this branch) plus a Worker deployment. User authorized the bounded privacy remediation and both containment deployments, but deployment must use the reviewed merged commit only. The six uncommitted DeepSeek changes remain in the separate audit checkout and must not enter this branch or deploy. Confirm the Worker asset path returns a non-200 after deployment.

## 4a. Deployment-trigger discovery (important)

The repository is connected to a Cloudflare **Workers Builds** pipeline named `Workers Builds: edgeos-ai`. Authenticated dashboard inspection confirmed repository `EricOsas/edgeos`, production branch `main`, production deploy command `npx wrangler deploy`, root `/`, automatic builds enabled, include paths `*`; previews enabled with preview deploy command `npx wrangler preview`, root `/`, include paths `*`. Therefore **merging this PR to `main` triggers a production Worker deploy**, not merely a source merge. This deploy is authorized only as the privacy containment release, after source/CI review; verify Worker account paths immediately after merge.

Three PR-branch builds (`206b1547`, `da46e062`, `dc7b36b5`) failed on the preview command, not production deployment: Wrangler reports `wrangler preview` requires a `previews` block in `wrangler.jsonc`. They did not change production.

Production build configuration has no build command and uses `npx wrangler deploy`; repository bindings and runtime secret names/values were not extracted. The runtime `COARENA_API_KEY` remained masked in dashboard; no secret was read. Live read-only `/api/ai/health` and `/api/ai/models` returned configured and the three free-tier models; the Worker static `/js/app.js` reports the production default `gpt-6-luna`, matching current `main` frontend source. This supports intended free-tier behavior, but does not independently prove the deployed Worker source bytes or all AI route behavior. No AI thesis request was sent.

The previously saved Cloudflare token still fails `/user/tokens/verify` with `Invalid API Token`; no token was used for dashboard access or deployment.

## 5. Cache and historical-exposure limits

- No cache-purge API exists on here.now. After a replacement version is published, previously cached copies may persist until `max-age=3600` plus `stale-while-revalidate=86400` elapse, and any copy already downloaded cannot be recalled. This is a limitation, not a claim of continued exposure.
- here.now analytics endpoints require a paid account and are region-blocked from this host; no request-log coverage, viewer count or download history could be established. Historical readership is unknown.
- Cloudflare Worker request logs were not queried in this batch.

## 6. Alternate public-path audit

| Path | Result |
| --- | --- |
| Repository visibility | Private (`isPrivate: true`), so Git history and the committed snapshot are not public. Account data in Git history is a retention question, not a public exposure. |
| GitHub Pages | Not configured (404 on the Pages API). |
| GitHub Releases | None. |
| Workflow artifacts | `checks.yml` is test-only; `myfxbook-sync.yml` commits to the private repository. Neither publishes assets. |
| Deployment workflows | No workflow deploys the site or the Worker. The Worker deploys through Cloudflare Workers Builds on `main` (section 4a), not through GitHub Actions. |
| Cloudflare Worker static assets | **Contained 2026-11-19** — every probed account path returns 404 (section 9). |
| Alternate here.now path variants | Query-string, case-variant, doubled-slash and trailing-slash account paths all return 404 after the containment release (section 9). |

## 7. Verification performed on this branch

- `node --check publish-here-now.mjs`, `node --check js/app.js`, `node --check tests/publish-privacy-guard.test.mjs`: pass.
- `node tests/publish-privacy-guard.test.mjs`: 9 forbidden-path cases rejected, allowlist policy verified, and the Wrangler asset-manifest proof collected exactly the 9 intended assets with `WRANGLER_BIN` set.
- Wrangler semantics, observed not assumed: with the old broad rules the same synthetic tree **also** collected `css/private.css`, `js/credentials.json` and `js/private-data.json`; with the corrected rules those three are excluded and the collected set equals the 9 referenced assets. Fixing this also removed a pre-existing silent omission: `sw.js` was never served by the Worker under the old rules, although `index.html` registers it.
- `node tests/publish-check.mjs`: 38 scenarios pass, including the `private-account-asset`, `live-obsolete-account-asset` and `live-unknown-asset` cases.
- `node tests/cloud-coverage-check.mjs`, `tests/strategy-data-check.mjs`, `tests/ui-corrections-check.mjs`, `tests/myfxbook-attribution-check.mjs`, `tests/myfxbook.test.mjs`: pass.
- Observed browser proof on the local checkout (Playwright, 1440x900): opening Accounts shows count `—` and "Account data unavailable. Private authenticated account service is not available yet.", the `Reload snapshot` control is gone, and **zero** network requests reference `accounts.json`. Evidence image: [priv-01-accounts-unavailable-2026-11-19.png](evidence/priv-01-accounts-unavailable-2026-11-19.png).
- `git diff --check`: pass.
- No account payload was opened at any point. The Playwright run only observed rendered text and request URLs.

Unresolved caveat: `css/design-tokens.css` is still published by `publish-here-now.mjs` although neither `index.html` nor `css/app.css` references it (no `@import`, no `url()`). It is deliberately kept in the Worker allowlist so this batch does not change the served asset set beyond removing private files; deleting it is a separate cleanup.

Local-only note: this Windows checkout stores CRLF for some tracked text, which makes raw-byte hash assertions fail locally until the working copy is normalized to LF. CI checks out LF and is authoritative; no content change was committed for those files.

## 8. Required approvals and sequence

1. **Merge this branch** to `main` after CI (non-deploying checks) passes and a read-only review of the privacy diff completes. In this repository that merge is also the Worker containment deploy. **Done 2026-11-19** (`58ef33d`).
2. **Here.now containment**: publish the privacy-only release from the merged commit with a freshly verified base version; confirm `/data/accounts.json` and its query variant stop returning 200, that the root still loads, and record the cache window. **Done** — version `01M7SDW75A9S0WEH8BBYK3AN6F`.
3. **Worker verification after merge**: confirm the Worker account path no longer returns 200 and that `/`, the three public data files and `/api/ai/*` still behave. **Done** — section 9.
4. Account views stay in the honest unavailable state until the authenticated private service exists. Unchanged.

## 9. Containment result — 2026-11-19

Released source `870d752`, merged as `58ef33d07f51466344950bd3cca51b46f1d34d23` (PR #41). Static checks passed on the branch, including the Wrangler asset proof.

**here.now** — version `01M7SDW75A9S0WEH8BBYK3AN6F`, created `2026-11-19T08:13:54.351Z`, base `01M7G3DDV41THVAKF110TYNZSN`, 28 assets, 23 unchanged. The release directory was built from the merge commit and every file was verified byte-identical to its commit blob before publishing; `data/accounts.json` was absent from it.

| Check (unauthenticated, bodies discarded) | Result |
| --- | --- |
| `/data/accounts.json`, `?v=2`, `?x=1`, `//data//accounts.json`, `/DATA/ACCOUNTS.JSON`, trailing slash | 404 |
| `/`, `/index.html` | 200, `no-cache` |
| `/js/app.js`, `/sw.js` | 200, bytes equal to the merge commit |
| `/data/strategies.json`, `/data/strategy-trades.json`, `/data/strategy-profiles.json` | 200, asset cache headers |
| Owner manifest | 28 entries, no `accounts` path |

Live `/index.html` equals the committed file after removing only the five recorded host metadata tags, matching the historical release convention.

**Cloudflare Worker `edgeos-ai`** — the merge triggered the production deploy. Account paths return 404 for `?v=1`, `?x=1`, `/DATA/ACCOUNTS.JSON`, `//data//accounts.json` and the trailing-slash form; `/wrangler.jsonc`, `/.assetsignore` and `/publish-here-now.mjs` return 404; `/`, `js/app.js`, `js/attribution.js`, `css/app.css`, `css/design-tokens.css`, `sw.js` and the three public JSON assets return 200, with the six served text assets byte-identical to the merge commit; `/api/ai/health` reports `configured:true` for the three free-tier models.

**Browser proof** (Playwright Chromium 1440x900, both origins): status 200, **zero** `accounts.json` requests, no console errors, count `—`, "Account data unavailable. Private authenticated account service is not available yet.", no `Reload snapshot` control. Images: [here.now](evidence/priv-01-live-accounts-here-now-2026-11-19.png), [Worker](evidence/priv-01-live-accounts-worker-2026-11-19.png).

**Residual risk**: here.now has no cache purge, so a copy cached before this release may persist until `max-age=3600` plus `stale-while-revalidate=86400` elapse; anything already downloaded cannot be recalled, and historical readership remains unknown. The deployed Worker version tag was not read back because the saved Cloudflare token no longer verifies; deploy success is inferred from the live 404 behaviour and six byte-identical served assets. Issue #40 stays open for user acceptance.

**OpenCode — EdgeOS implementation agent**
