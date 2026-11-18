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
| `js/app.js`: Accounts fetch failure now renders "No account connection" with an explicit statement that snapshots are never public files | Honest unavailable state instead of a raw error or zeroed figures |
| `index.html`: `js/app.js` cache version advanced to match the new bytes | Prevents a stale cached frontend |
| `tests/publish-privacy-guard.test.mjs`: new | Proves nine forbidden-path cases are rejected locally, the allowlist is explicit, and `.assetsignore` no longer allows all of `data/` |
| `tests/publish-check.mjs`: fixture no longer contains `data/accounts.json`; new `private-account-asset` scenario | Locks the account asset out of every publish scenario |
| `.github/workflows/checks.yml`: syntax check plus privacy guard in the publisher gate | CI blocks a regression on any push or PR; the workflow performs no deployment |

The Myfxbook sync workflow still writes `data/accounts.json` in this private repository. That is intended: the snapshot remains private source data for the future authenticated service, and is simply never published.

## 4. Containment that is still outstanding

**here.now route-level restriction is not available.** The platform exposes site-level password protection, TTL, SPA routing and metadata through `PATCH /api/v1/publish/{slug}/metadata`, and whole-site deletion; there is no per-path access rule and no cache-purge endpoint. Suppressing one path therefore means publishing a replacement version of the site that omits the file, which the new allowlist now guarantees.

**That publish is currently blocked:** every `here.now/api/v1` call from this host returns `403 region_blocked` with `country: NG`, including the authenticated site read. No VPN or proxy is running on this machine and no local proxy port is listening. Publishing, base-version reconciliation and post-release verification therefore require the user to enable the VPN, as was done for D-35.

**The Worker exposure cannot be contained by configuration alone.** Removing the asset from the Worker bundle requires `.assetsignore` (already fixed on this branch) plus a Worker deployment. Deployment is explicitly excluded from this task, and the six uncommitted DeepSeek runtime files also mean a deploy from this checkout would publish unrelated, unreviewed AI changes. The exact containment is: merge this branch, deploy `edgeos-ai` from the merged commit only, then confirm the Worker path returns a non-200. That needs a separate explicit approval.

## 4a. Deployment-trigger discovery (important)

The repository is connected to a Cloudflare **Workers Builds** pipeline named `Workers Builds: edgeos-ai`. It built and failed on every push to this branch (builds `206b1547`, `da46e062`). If its production trigger targets `main`, then **merging this branch is itself a Worker deployment**, which would both contain the Worker exposure and ship whatever is on `main`.

The local Cloudflare API token in `C:\Users\Administrator\Documents\Codex\cloudflare.txt` now fails `/user/tokens/verify` with `Invalid API Token`, so the trigger configuration and build log could not be read from here, and the dashboard requires an interactive login. Confirm before merge whether the pipeline deploys on `main`; if it does, treat the merge as the Worker containment release and verify the Worker path immediately afterwards, or disable the trigger first if the deployment must stay separate.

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
| Deployment workflows | No workflow deploys the site or the Worker; both are manual. No accidental deployment trigger is introduced by this branch. |
| Cloudflare Worker static assets | **Confirmed exposed** — see section 1; containment above. |
| Alternate here.now path variants | Doubled-slash variant returns 404; query-string variant returns the same public asset. |

## 7. Verification performed on this branch

- `node --check publish-here-now.mjs`, `node --check js/app.js`: pass.
- `node tests/publish-privacy-guard.test.mjs`: 9 forbidden-path cases rejected, allowlist policy verified.
- `node tests/publish-check.mjs`: 36 scenarios pass, including the new `private-account-asset` rejection.
- `node tests/cloud-coverage-check.mjs`, `tests/strategy-data-check.mjs`, `tests/ui-corrections-check.mjs`, `tests/myfxbook-attribution-check.mjs`, `tests/myfxbook.test.mjs`: pass.
- `git diff --check`: pass.
- Independent read-only review of the full diff: verdict SAFE TO MERGE; two advisories addressed before merge — the Worker allowlist assertion now rejects any unapproved negation or wildcard rule, and the Accounts copy was neutralised to "Account data unavailable" so transient failures are not misreported as a missing connection.
- CI on the branch: `check` (Static checks, including the new guard) pass.
- No account payload was opened at any point.

Local-only note: this Windows checkout stores CRLF for some tracked text, which makes raw-byte hash assertions fail locally until the working copy is normalized to LF. CI checks out LF and is authoritative; no content change was committed for those files.

## 8. Required approvals and sequence

1. **Merge this branch** after CI (non-deploying) passes and a read-only review of the privacy diff completes.
2. **here.now containment**: user enables VPN; publish the privacy-only release from the merged commit with a freshly verified base version; confirm `/data/accounts.json` and its query variant stop returning 200, that the root still loads, and observe the cache window; record evidence.
3. **Worker containment**: separate approval to deploy `edgeos-ai` from the merged commit and verify the Worker account path is no longer served.
4. Account views stay in the honest unavailable state until the authenticated private service exists.

Nothing in steps 2–3 is authorized by this branch alone.

**OpenCode — EdgeOS implementation agent**
