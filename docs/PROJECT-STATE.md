# EdgeOS project state

## 2026-11-27 — Correction batch published; progressive-scale chart reveal still next

Source `294564b` passed [exact-source CI 46015693441](https://github.com/EricOsas/edgeos/actions/runs/46015693441) and is published to the existing site at here.now `01M8EPCEKZ16P4CNB55C32MFJM` from `01M8EN6DA48D3MGYAWX0B8TQ7H`; 12 assets, 3 uploaded and 9 unchanged. Worker `edgeos-ai` auto-updated to `aa3a23c9-2169-4616-a4c8-38f04d7ce72d` and serves the same exact public assets. Live readback is `failures=0`: 12/12 exact on both origins, root/index exact after host metadata, manifest 12/12 exact, private paths 404, unauthenticated `/api/accounts` 401. [Release proof](DEPLOYMENT.md#2026-11-27--correction-batch-release--awaiting-owner-verification); [changelog](CHANGELOG.md#2026-11-27--correction-batch-release-294564b).

The batch delivers the Accounts provider logo, dark "Add login" label, X9/Gotobi hierarchy and asset dedup, the neutral AI composer focus boundary, and a deep light/dark contrast pass. It changes no account data, engine, backend or trading values. Physical Android, authenticated Myfxbook login and nickname persistence remain owner tests.

## 2026-11-27 — UI corrections published; progressive-scale chart reveal scheduled next

Source `158b5a5` passed [exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/45993233856) and is published to the existing site at here.now `01M8EDC81VPET2HBMV4SPK8PQY`; 12 assets, 9 unchanged, and the previous `01M8E4N4RFWJH6Z6RA82WNH7KV` is the rollback base. Live checks are byte-exact on both origins, the owner manifest is 12/12 exact, private account paths return 404 and unauthenticated `/api/accounts` returns 401. [Release proof](DEPLOYMENT.md#2026-11-27--ui-corrections-release--awaiting-owner-verification); [changelog](CHANGELOG.md#2026-11-27--ui-corrections-release-158b5a5-published).

The batch covers the Assets traded layout and provider back icon, compact Myfxbook actions, X9 hover/picker, Monitor phone/desktop paging and tiny-width pager, mixed-input tooltip recovery, cached chart geometry during pin/unpin, and centered collapsed-rail icons. The live native Chrome 150 phone matrix passed 30/30; live synthetic Accounts and X9 fixtures passed at desktop and 390px. It changes no account data, engine, backend or trading values. The owner has explicitly required future fixes to be published for live review without a separate approval wait; that changes delivery, not the privacy/CI/exact-byte gates.

Next visible feature is [UI-22 #36](https://github.com/EricOsas/edgeos/issues/36): animate Overview/dashboard and inner strategy/account equity charts with a frame-by-frame vertical domain covering only the data revealed so far, starting at the first balance/time and growing to the current point, then landing on the real full-history domain. It must never pre-fit early history to the final balance, invent values or replay on interaction; reduced motion ends immediately. The issue is `priority:P1`, `status:ready`, not started. BLS links, Myfxbook isolation/staging/windows, data/engine work and evidence-backed Portfolio/Builder remain behind it as recorded in the [roadmap](ROADMAP.md#2026-11-27--proposed-execution-order) and [current queue](BACKLOG.md#2026-11-27--current-queue).

Physical Android, successful authenticated Myfxbook login and nickname persistence are still owner tests, not implied by the published build. [Older and pending UI reconciliation](BACKLOG.md#2026-11-27--older-ui-reconciliation) remains open.

## 2026-11-27 — current published release and post-3543906 planning gate

`8a028a1` passed [exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/45972028008) and was published to [the existing site](https://keen-mango-7h4k.here.now/) at `01M8E4N4RFWJH6Z6RA82WNH7KV`; Worker `bdfa6ee7-d8df-4014-a701-921de07ce58d` serves the matching public runtime. [Release and rollback proof](DEPLOYMENT.md). The owner confirms delivery; that does not separately establish physical Android or authenticated-account verification. The latest Monitor and Gold X9/Library requests are open in the [current queue](BACKLOG.md#2026-11-27--current-queue). The [proposed order](ROADMAP.md#2026-11-27--proposed-execution-order) retains release assurance, measured reload/pin work, Myfxbook-first gates, and later calendar/engine work. No runtime implementation was started in the audit.

## 2026-11-27 — owner accepted `26eb5e5` with two UI corrections; Android scroll is priority

The verified live base is `26eb5e5`, here.now `01M8E2KVJSG6AF5BEZWCK9268D`, Worker `ddba1906-f8cb-4014-a701-921de07ce58d` ([exact CI and privacy proof](DEPLOYMENT.md)). The owner accepted the bounded visual fixes except Monitor scrollbar spacing/two-column layout and dark Connect label color. They asked to proceed now and reported Integrations scroll triggering refresh, then top/bottom Android browser chrome covering the app. The scoped candidate addresses those plus provider tiles, Forget confirmation and full-width Sync empty state. Keep physical-phone acceptance, reload/pin performance, mixed-input chart issue and calendar/engine separate. No authenticated test, scheduler proof or staging change. [Current issue index](BACKLOG.md).

## 2026-11-27 — local pre-release checkpoint superseded by `26eb5e5`

`main`/`origin/main` start at documentation checkpoint `b4abeb8`; previous production source `3543906` and environment evidence are below. The owner-directed Library/Gold X9, Monitor, Settings, Accounts assets and icon corrections are local only. No backend, trade data, production, staging or preview change. The admin reviewed the feature direction; [OVW-01's BLS link-only slice](ROADMAP.md#2026-11-27--first-scheduled-feature-in-design-review-official-bls-links) is next for owner review, not a synchronized calendar. Data/Python, Portfolio ranking and Builder remain separately gated. Scheduled multi-login credential isolation and three genuine six-hour production windows are unproved. The owner now requires a pushed, live candidate to validate fixes and directed pushing this batch after the admin notice. Live delivery remains subject to exact-source CI, fresh-base and package/privacy gates and is not acceptance. The admin's local-only review is historical, preceding this clarification. [Next-batch feedback](BACKLOG.md#2026-11-27--owner-additions-for-the-next-batch-queued-no-runtime-changes) stays queued.

## 2026-11-27 — accounts/auth and UI batch live; awaiting user verification

Source `3543906fe6684667e9f7976f50b32c97942b31b4` is published to the existing here.now site at `01M8DJ4TM2ZCFP2ZXGBH5JH1DX` (12 assets) and Worker `edgeos-ai` at `2b185486-b810-4df3-8038-47852c164cb5`. The batch restores cross-site credentialed login, partitioned session cookies, optional Myfxbook nicknames and rename, the wide Library toolbar, floating/on-accent Settings controls, sidebar/phone outside-tap behavior, and one-per-family Overview variant accounting.

Verification: 259/259 unit, 38/38 publisher, 9/9 privacy, local Chrome 150/Chromium 101, live desktop Chrome 150/101 and 390px mobile emulation. A live wrong passphrase reaches `/api/session`, returns 401 and shows no CORS error. Owner manifest is 12/12 exact; `data/accounts.json` and variants are 404. Successful authenticated login and nickname rename remain **Awaiting User Verification** because no owner passphrase was entered. [Evidence](research/evidence/UI-BATCH-2026-11-27.json).

The separate Myfxbook staging security hold below is unchanged; this release did not deploy staging, enter provider credentials or apply the staging D1 schema.

## 2026-11-21 — owner-auth draft: SECURITY HOLD before deployment

User-added `GITHUB_CLIENT_SECRET` was verified by binding name/type only; value not read. A separate random versioned `EDGEOS_ROOT_KEY_V1` was generated directly in Cloudflare and stored without returning its value. Current authenticated metadata confirms both secret bindings. No paid service/upgrade, production write or private account JSON read.

Local, uncommitted owner-auth/crypto/UI/schema/usage work passes 34 targeted tests (including 14 unchanged AI regressions), but independent review **HOLDs deployment**. Under the user's security/data-integrity stop rule, no remediation or new auth/schema deployment proceeds in this checkpoint. Findings: (P1) credential form lacks POST/action and starts enabled, so failed/deferred JS could cause native GET/query credential exposure; (P2) abandoned auth/rate state is not bounded/cleaned and denied requests still write counters; (P2) eight-profile cap is checked outside the insertion transaction; (P2) failed SQL without metadata is falsely reported as measured zero rows. The form risk is source/standard-browser analysis, not an observed live leak; the reviewer reproduced the three other cases using synthetic in-memory probes.

**Remediation, verified 2026-11-21T12:16:35Z:** all four findings are fixed locally and covered by regressions. The entry form is `method="post" action="/api/profiles"` with the fieldset and save button disabled until a valid CSRF session exists, plus a `noscript` refusal; OAuth admission is a single global budget with a guarded upsert, hard transient-table triggers and indexed cleanup of at most 16 expired rows per table per admitted start; the eight-profile cap is a database trigger inside the profile+credential+audit batch; and failed statements/batches report row counters as unmeasured, never zero. Targeted `node --test tests/myfxbook-auth.test.mjs tests/myfxbook-entry.test.mjs tests/myfxbook-staging.test.mjs` → 38 tests, 38 pass, 0 fail (6590.8296ms). Combined with the unchanged production AI regressions → 52 tests, 52 pass, 0 fail (2252.6053ms). Runtime provider suite `node tests/myfxbook.test.mjs` → 11 pass, 0 fail. This is self-verification, **not** a second independent review.

No real Myfxbook credential was entered, no Myfxbook request or OAuth user authorization performed and no D1 auth schema applied. The remediated draft is now committed **locally only** on `feat/myfxbook-free-backend` (one commit on `92464f4`), unpushed and undeployed. After the user restored the tab, read-only metadata returned 200: dedicated D1 has zero user tables; staging module ETag remains `5b96b4cbece5a6f508fb73f4e41b88f46258878c4a30d68ed0ba88fe587e5252` (the original closed boundary). Access restoration does not clear the security hold.

HEAD was `92464f4` when the review HOLD was recorded; the remediated batch is `90e9eff` on top of it, local and unpushed, followed by this documentation checkpoint. Preview ref/proposal hash preserved. Production files were not edited and no production API mutation occurred. Current production metadata differs from the previous batch's dated snapshot (now modified `2026-11-21T07:46:40.711699Z`); cause/current bytes were not re-probed, so no new claim of exact live production metadata equality. Do not reopen PRIV-01/#44 from a metadata change alone.

Next gate: a second, independent review round carrying the full original brief, all four findings and the unresolved live CPU/OAuth/provider uncertainties, before any staging deployment or credential entry. Deployment, OAuth user authorization, D1 schema application and real provider connectivity remain unauthorized; CPU/D1 live metrics, full synchronization/UI/recovery and production approval/acceptance remain outstanding. No secret needs to be supplied in chat; no further Cloudflare sign-in is requested while the restored session is available.

## 2026-11-21 — actual Free plan verified; closed staging runtime provisioned

Cloudflare authentication is now available. Selected account Workers plans explicitly shows **Free / $0 / Current plan**, with D1 Free allowances; subscriptions API 200/empty. Before provisioning, inventory had only production `edgeos-ai`, no D1 databases and no Cron schedules. Rechecked plan/bindings around resource writes. No plan change or paid resource/fallback.

Created dedicated D1 `edgeos-myfxbook-staging` (`e174c70c-79c6-47f8-bb07-3d583c672f5e`, WEUR; zero user tables; readback storage 12,288 bytes) and separate Worker `edgeos-myfxbook-staging`. Staging URL: `https://edgeos-myfxbook-staging.osamwonyi10.workers.dev`. Worker has no assets, provider secrets, Cron or observability; only staging flag/new D1 binding. Remote module readback matches local 859-byte SHA-256 `b271f35faea6daebb128d09788e2f8d459fbbacb73d8fde4267562b0e315b803`. Production Worker ETag/modification time and source/config are unchanged; here.now untouched.

TDD: staging tests RED 0/5, GREEN 5/5, zero skips; syntax passes. Production AI regressions 14/14. Actual staging HTTP health is 200/read-only/configured:false; six account/connect/sync/order/private-source requests return 401, bodies discarded. This is live verification of the **closed staging boundary only**, not authenticated Myfxbook connectivity, monitoring, CPU/D1 row usage, CI or user acceptance. Seven HTTP test requests initiated, zero SQL/provider calls; actual CPU/row metrics remain unmeasured. [Sanitized evidence](research/evidence/MYFXBOOK-FREE-STAGING-2026-11-21.json), [bounded plan](superpowers/plans/2026-11-21-myfxbook-free-staging-boundary.md).

Current branch remains `feat/myfxbook-free-backend`, base `55562e7`; latest fetch main is `5b946fd` (two private snapshot-only refreshes), with runtime/config unchanged. No account contents read; do not combine these refreshes or preview work with this batch. Preview ref/proposal hash preserved. Local requirement/governance checkpoint is not yet on a remote branch; canonical latest-directive snapshot is on #26. #40/#44 accepted closures remain untouched.

GitHub OAuth app is now registered under EricOsas: application `4040723`, public client ID `Ov23lic1ug6nD0i8lZzD`, exact staging callback `/auth/callback`, wildcard/device flow disabled. Registration is not user authorization. No client secret was generated/read by DeepAI or installed. Next unavoidable action is direct secret setup as `GITHUB_CLIENT_SECRET` on the dedicated staging Worker only; never chat. Then implement the thin owner-authenticated entry for `90114746`, have the user enter Myfxbook credentials directly in protected staging and prove login/list/details/daily/open/history/logout in one invocation. Do not substitute health for that proof. Full sync/schema/UI/recovery tests and final production approval/monitoring acceptance remain outstanding. No research audit/engine/unrelated work.

## 2026-11-20 — Myfxbook Free-only priority; plan verification blocked (resolved by authenticated plan read above)

User approved dedicated Workers Free + D1 Free staging and delegated remaining secure technical choices; ZERO spending and no production deployment/production Worker/here.now changes. Latest instruction supersedes earlier Paid/VPS recommendations. Report signature is **DeepAI**, not OpenCode. [Current decisions](DECISIONS.md) and [requirement register](requirements/REQUIREMENT-REGISTER.md).

Fresh base: `origin/main` `55562e7bfeda1563d831ba570283336955a6131a`. Created separate `feat/myfxbook-free-backend` at that commit, with no preview history mixed in. Preserved `feat/cloudflare-preview-env` at `24b56b409e7b7ba5befd1d88e27def56438c74d9`; no gate activation. Original untracked Myfxbook proposal stays byte-identical (SHA-256 `73a0c2ffe0f032cd4f7d68e7a3f210cab6f0bbb9df63c3bbab3538fd555b12c3`), unstaged/uncommitted. Account snapshot contents were not inspected. Other worktrees untouched.

Official Workers/D1 limits were freshly retrieved and match the user's requested ceilings, including 10ms Cron CPU and seven-day Time Travel. **The actual account plan is not verified**: shared browser reaches Cloudflare Sign in, dashboard IAM read returns 403; standard local Wrangler auth files and Cloudflare env credentials are absent. The user reported sign-in complete; reopening the dashboard still redirects to login with "There was a problem with verification. Please reload and try again.", Turnstile error 600010 and IAM 403. No authenticated account/plan is accessible to these tools yet. Never request secrets in chat. No resource provisioning, Myfxbook login, live endpoint/egress test or CPU/D1 usage measurement has occurred.

Local preparation only: requirement register and dated decision/priority checkpoints. The latest-directive register snapshot is posted on [INT-02 #26](https://github.com/EricOsas/edgeos/issues/26#issuecomment-7052140180); Free-only authorization/access blocker on [INF-01 #24](https://github.com/EricOsas/edgeos/issues/24#issuecomment-7052134961). Local files remain uncommitted/unpushed. No backend/API/DB/frontend implementation yet; no tests claimed for implementation that does not exist. Current GitHub status after preflight updates: #24 and #26 remain OPEN with a single `status:blocked` label for the tool-accessible Cloudflare authentication/plan check. Earlier backlog/in-progress labels are preserved as dated history, not current statuses. #40/#44 remain closed as verified in preceding review; unpushed `61ea737` and evidence-JSON discrepancy are preserved unresolved reconciliation work, not a reason to reopen incidents.

Next authorized action: after direct Cloudflare sign-in, read selected Workers/D1 plan plus existing Cron/database capacity. Stop if paid. Only when Free is verified: provision isolated staging Worker/D1 and run bounded real read-only compatibility tests through secure credential entry. Full integration follows proven feasibility. Production deploy and actual monitoring acceptance remain later explicit gates. No paid fallback, preview correction, Portfolio-Research audit, engine run or unrelated feature starts now.

## 2026-11-19 — PRIV-01 containment live on both origins (historical acceptance/architecture wording superseded by current checkpoint)

Source `870d752` merged as `58ef33d07f51466344950bd3cca51b46f1d34d23` (PR #41) after independent review (`SAFE TO MERGE`) and passing static checks including a real Wrangler asset-ignore proof.

- **here.now**: version `01M7SDW75A9S0WEH8BBYK3AN6F` (base `01M7G3DDV41THVAKF110TYNZSN`), 28 assets, `data/accounts.json` withdrawn. Every probed account path returns 404; root and the 28 allowlisted assets return 200; `js/app.js` and `sw.js` bytes equal the merge commit.
- **Worker `edgeos-ai`**: the merge was the production deploy. Account paths return 404, source/config paths return 404, the six served text assets are byte-identical to `origin/main`, `sw.js` is now served, and `/api/ai/health` still reports the three free-tier models.
- **Accounts UI**: honest unavailable state at both origins in a real browser, zero account-asset requests, no console errors.
- **New source finding**: the live manifest still carried `data/accounts.json`, and the publisher rejected any live path outside the new allowlist, so the withdrawal release could not have run. `OBSOLETE_LIVE_FILES` now names exactly that withdrawn path as an accepted baseline; the new manifest omits it, the post-finalize completeness check fails if it survives, and unknown live extras still abort. Publisher scenarios are now 38.

Residual risk: here.now has no cache purge, so a copy cached before this release may persist until `max-age=3600` plus `stale-while-revalidate=86400` elapse; anything already downloaded cannot be recalled. The deployed Worker version tag was not read back (saved Cloudflare token fails `/user/tokens/verify`); deploy success is inferred from live behaviour and byte-identical assets. PRIV-01 #40 stays open for user acceptance. Myfxbook Tasks 1–8 remain behind the architecture decision gate.

See [PRIV-01 containment](research/PRIV-01-CONTAINMENT-2026-11-18.md) and [sanitized evidence](research/evidence/PRIV-01-containment-2026-11-18.json).

## 2026-11-18 — PRIV-01 containment branch; public/private boundary made structural

Branch `fix/priv-01-account-publication` (base `origin/main` `1cf2be0`) fixes the account-publication defect: `publish-here-now.mjs` now carries an explicit public allowlist with fail-closed private-path patterns, `.assetsignore` names the three approved data files instead of all of `data/**`, Accounts renders an honest "No account connection" state, and `tests/publish-privacy-guard.test.mjs` plus a new `publish-check` scenario block regressions. Details: [PRIV-01 containment](research/PRIV-01-CONTAINMENT-2026-11-18.md), [sanitized evidence](research/evidence/PRIV-01-containment-2026-11-18.json).

Live exposure is **not yet contained**: `here.now` offers only site-level access control and no cache purge, every `here.now/api/v1` call from this host still returns `403 region_blocked`/NG with no VPN active, and the Cloudflare Worker static bundle independently serves `/data/accounts.json`. Containment therefore needs (1) merge, (2) a privacy-only here.now publish with VPN on, (3) a separately approved `edgeos-ai` deploy. Publication hold stays active until then.

Data handling: no account payload, value or identifier was read, parsed, printed or committed at any point; HTTP bodies were discarded unread. The 2026-11-12 "public account snapshot" permission in `docs/DECISIONS.md` is superseded by this boundary. Myfxbook architecture moved to a formal [decision gate](research/MYFXBOOK-ARCHITECTURE-DECISION-GATE-2026-11-18.md) with recommendations explicitly unapproved; Tasks 1–8 stay blocked behind it. The local `main` worktree keeps six uncommitted DeepSeek runtime/test files untouched.


## 2026-11-15 (three gates cleared) — D-35 mobile verified, Coarena key renewed, Myfxbook Task 0 approved

Current repository base fetched from `origin/main`: HEAD `6db4e3f11438dd2e5414bd66cdad6e1bce9857cd`.

**Cleared Gates Summary:**
1. **D-35 Mobile Verification:** User explicitly confirmed mobile verification of live D-35 release `01M7G3DDV41THVAKF110TYNZSN` at `https://keen-mango-7h4k.here.now/`. Physical Tecno Camon 12 / Android 9 device acceptance remains separate unless specifically verified on that physical hardware.
2. **Coarena Key Renewal & Secret-Safe Smoke Test:** User renewed the Coarena API key and it is now saved in the Cloudflare Worker secret store. Verified live: `GET /api/ai/health` → 200 `configured:true`; `GET /api/ai/models` → 200; `POST /api/ai/thesis` → **402 `payment_required`**, not 401. The key works; the remaining defect is the model allowlist — `claude-sonnet-5-5`, `claude-haiku-5-5` and `glm-5-3-flash` are paid models. Free-tier confirmed by live probe: `gpt-6-luna`, `deepseek-v4-1-flash-1017`, `gemini-3-8-flash` all return 200. Source corrected (`services/ai/coarena.mjs`, `services/ai/worker.mjs`, `js/app.js` default, `tests/ai-coarena.test.mjs`); the Worker must be redeployed for the fix to reach production.
3. **Myfxbook Task 0 Approved & Tasks 1–8 Implementation Plan:** User approved Task 0, clearing the gate to prepare/reconcile the Tasks 1–8 plan at `docs/superpowers/plans/2026-11-11-myfxbook-account-linkage.md` against the approved boundary and still-open service choices.

**Explicit Architectural Boundary (Recorded Authority):**
- **Confirmed & Approved:** Encrypted Myfxbook site credential/session storage in private backend storage for unattended reconnection. Primary compatibility path is the 5-minute EA Publisher; MT5 native connector is optional where investor credentials exist. EdgeOS never requests, retains, or accepts broker master/investor passwords. Read-only account sync.
- **Candidate Options (NOT final decisions):** GitHub App OAuth (vs alternative owner auth), EU Node 24 runtime, SQLite database (vs alternative storage), hosting provider/platform, egress IP stability policy, region, cost limits, backups, and retention schedule. These candidates remain open to be locked in during Task 1 / INF-01 implementation planning before any hosting spend or live service deployment.

**Canonical tracker reconciliation:** GitHub Issues updated. #13, #15, #27, #35 carry D-35 mobile verification confirmation; #26 (INT-02) and #24 (INF-01) reflect Task 0 approved to prepare Tasks 1–8; #30 carries the corrected Coarena state (key valid in the Worker; free-tier `402 payment_required` for paid models; allowlist corrected in source, Worker redeploy pending).

## 2026-11-15 (second-pass governance reconciliation) — Myfxbook Task 0 pending (SUPERSEDED by the section above)

Current repository base fetched from `origin/main`: HEAD `6db4e3f11438dd2e5414bd66cdad6e1bce9857cd` (`Merge remote Myfxbook refresh after D-35 evidence`), clean before this documentation batch. Local governance edits below remain uncommitted pending review. History: `fe6ba67` governance docs; `bb416de` account snapshot refresh; `51fb275` merge of that refresh; `a2ed9db` timestamp-only account refresh; `ed8fd72` D-35 publication record; `6db4e3f` merge of that record and refresh. Historical `d0f29ef` remains the local UI/provider correction commit, not repository HEAD.

**Snapshot diff classification:** no runtime source-code, strategy-logic, or deployment change in the governance reconciliation. The `bb416de` snapshot added `price`, `magic`, and `comment` fields across existing 229 history rows: `price` changed null→number; `magic` absent→null; `comment` absent→string. Account count and history row counts stayed the same. Latest `a2ed9db` changed only `generatedAtUtc`, `fetchedAtUtc`, and `lastSuccessfulSyncUtc`. Current data still has zero non-null magic and zero non-null volume; `price` semantics remain unresolved. No account data was edited as part of this governance batch.

**Source coverage:** prior audit inspected 68/68 messages, then this second pass inspected all 71 user messages in parent session `ses_e3967c0e9ffe13mgJpbTK1qSce`. This is not all EdgeOS history: inaccessible subagent/session material remains missing. GitHub, commits and evidence corroborate, but do not prove every conversation was recovered. Myfxbook architecture information comes from user's separate ChatGPT project conversation, not an OpenCode transcript search.

**Myfxbook gate:** EA Publisher remains primary; optional MT5 native only with existing investor credentials; site credentials/session only in encrypted custody; never retain broker passwords. No paid update product, broker changes, order execution, Python engine run, second site, or credentials in chat. GitHub App OAuth/pinned numeric user ID/private repository/Actions are candidates; Actions API/storage/egress limits and EU Node.js service are evaluation topics, not approved choices. Complete outstanding decisions and obtain explicit Task 0 approval before discussing implementation Tasks 1–8. INF-01 #24 owns private auth/storage/jobs; INT-02 #26 owns provider scope/current sync architecture.

**Next order (superseded above):** at the time of this pass D-35 awaited live verification, Myfxbook Task 0 approval was outstanding and the Worker key was believed expired. All three later cleared; the section above records the current state. VPN confirmation applies to D-35 publication only; further publication requires normal fresh-base and release gates.

**Canonical tracker reconciliation:** GitHub Issues remain authority. #13, #15, #27, and #26 carry D-35 publication comments; #13/#15/#27 have `status:awaiting-user-verification`, #26 remains `status:in-progress`, #24 and #30 remain `status:backlog`. D-35 user acceptance is distinct from local correction acceptance. #22 retains completed research/design approval history; #39 remains separate-session scope.

## 2026-11-15 (release) — VPN confirmed; D-35 published / awaiting user verification

User confirmed VPN is on. After fresh owner GET verified base `01M7AMWSMDAYVRGB0A33591Q77`, published source `51fb2751abae34513265360be3b48c41d0ba8632` to existing site `https://keen-mango-7h4k.here.now/` as version `01M7G3DDV41THVAKF110TYNZSN`. Exact-owner manifest verified all 29 assets (23 unchanged); exact-source CI passed ([Static checks](https://github.com/EricOsas/edgeos/actions/runs/43737243737), [Myfxbook sync](https://github.com/EricOsas/edgeos/actions/runs/43737371369)). Live browser loaded Overview, Library, Builder and Accounts with no console errors; no-cache and service-worker registration present. [Release evidence](research/evidence/UI-ACC-ANALYTICS-2026-11-15.json). Awaiting user live verification; physical Tecno acceptance remains pending. No code/data files changed in this release batch.

VPN confirmation supersedes publishing-paused state. Future publishing follows normal base/version and release gates.

## 2026-11-15 (reconciliation & ledger) — P0 governance audit complete

Completed comprehensive progress audit, user feedback reconstruction, and tracking reconciliation. Created [Master User Report and Fix Ledger](USER-REPORT-AND-FIX-LEDGER.md) mapping all 68 user messages from session history, 70 evidence files, 39 GitHub issues, and commit log (`d0f29ef` on `main`).

- **HEAD**: `d0f29ef091a0c3854d050594f7b16e26f957c8a9` on `main`.
- **Publishing Status**: **PAUSED** per explicit user instruction until VPN readiness is confirmed (`OBS-2026-11-15-012`). Production site `https://keen-mango-7h4k.here.now/` serves pre-batch build `js/app.js?v=feb8a38bd813`.
- **Local Fixes Verified (`d0f29ef`)**: Single time-range selector (`selectRange`), rail hover icon alignment at x=19, parameters summary 1px height jump fix, mobile backdrop tap shield, `openPrice` alias & field-name logging.
- **Active Unresolved Reports**: 15 open items catalogued in `USER-REPORT-AND-FIX-LEDGER.md` (light-mode parameters border, accounts layout restructure, human-readable UTC timestamp, AI key expiration, chat history persistence, Claude-style chat layout).
- **Design Spec Gate**: Accounts section restructure and Claude-style Builder chat layout paused pending design specifications and user approval.
- **Next Gate**: Present design specs for Accounts sub-page layout & Claude-style AI Builder; update Coarena API key on Cloudflare Worker secret store.

Checkpoint date: 2026-11-15

## 2026-11-15 (later) — follow-up corrections after the user phone test

The current batch supersedes the checkpoint below while keeping its evidence as history. Five defects are fixed and locally verified: one shared time-range selection (`selectRange`) so tapping another range stops leaving `All` active; identical `padding: 9px; margin: 0 10px` on the base and collapsed rail link so icons stay at x=19 when the hover-open animation starts; a reserved transparent 1px bottom border on the Parameters summary so opening it no longer moves content up; the phone backdrop closing on `click` rather than `pointerdown`, since hiding it during pointerdown let the tap's synthesized click reach the content revealed underneath; and an `openPrice` provider alias plus values-free field-name logging in `services/myfxbook/sync.mjs`. [Proof](research/evidence/UI-ACC-ANALYTICS-2026-11-15.json). Browser cases: one active range for every tap, rail icon x=19 collapsed and expanded, Parameters top/height/label constant, phone 390x844 Android emulation with the backdrop on top at 300x400, canvas inert, closing on click, zero library row activations.

Account curves still cannot render: `data/accounts.json` has no magic/comment attribution for any history row. Publication remains blocked: `HERENOW_API_KEY` is absent (an opaque token exists at `~/.herenow/credentials` but every `here.now/api/v1` call returns `403 region_blocked`/NG), so the graceful production decision stays "do not publish". Production still serves the pre-batch build (`js/app.js?v=feb8a38bd813`, `sw.js` 404), which is why the accounts redesign and the service-worker auto-update have never appeared live. Next: publish from a network here.now accepts, verify live bytes/behaviour, then user test; separately learn the real Myfxbook history field names from the sync log.

## 2026-11-15 — UI corrections and sub-account strategy analytics

Current batch supersedes the dated gates below while keeping their evidence as history. Seven approved corrections are locally verified: Read more detail card typography/inset, time-range reset to All on section change, Accounts detail reset when leaving Accounts, no-cache meta plus `sw.js` auto-update, phone sidebar backdrop tap shield, read-only realized-P&L curves per provider magic/comment with a sum line and explicit exclusion note, and `magic`/`comment` extraction in `services/myfxbook/contracts.mjs`. [Proof](research/evidence/UI-ACC-ANALYTICS-2026-11-15.json): browser cases on 1440x900 and 390x844 in both themes, backdrop hit-test and zero click-through, service-worker control after one normal reload, plus syntax, attribution, UI, Myfxbook, publisher, cloud-coverage and strategy-data gates. `data/accounts.json` carries the provider refresh from `dca0444` and still has no magic/comment attribution, so the account chart stays empty and says attribution is unavailable rather than inferring strategies from symbols.

Publication blocked: no owner credential in this session and the last authenticated GET returned `403 region_blocked`; the production base stays unverified, so no publish was attempted. Last recorded production `01M7AMWSMDAYVRGB0A33591Q77` remains historical until a fresh owner read. Next: exact-source CI, restore owner API access, reconcile the base, publish to the existing slug, verify live bytes/behavior, then user test. Accounts auto-refresh, physical Tecno acceptance and Graphify refresh remain open.

Checkpoint date: 2026-11-15

## 2026-11-14 — approved UI regression correction

Current batch supersedes the dated gates below. Five corrections after `ca67dec` are locally verified: Overview null-label crash, nested Parameters reset/indicators/gap, desktop chart stretch, Read more typography, nested surfaces. Builder changes preserved. [Proof](research/evidence/PROFILE-REGRESSION-2026-11-14.json): 10/10 browser viewport/theme cases, native disclosure keyboard/focus, syntax/adaptive/data/publisher/cloud gates pass. Inherited static-check defects corrected without changing formulas or datasets.

Publication blocked: saved owner credential exists, authenticated GET returns `403 region_blocked`; current base unverified. No publication attempted. Last recorded production `01M7AMWSMDAYVRGB0A33591Q77` remains historical until fresh owner read. Next: exact-source CI, restore owner API access, reconcile base, publish existing slug, verify live bytes/behavior, user test. UI issues remain open; Accounts auto-refresh and physical Tecno acceptance unresolved. Graphify stale; no structural health claim or CTX work.

Checkpoint date: 2026-11-11

Current authority: [latest user corrections/approvals](research/evidence/USER-CORRECTIONS-2026-11-11.json), then `docs/research/ACCOUNT-FIRST-DIRECTION-2026-11-11.md`. The NQ/content slice retains its exact-source authority in `docs/research/ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md`; only the shortened mobile label is superseded.

Current tooling review authority: `docs/superpowers/plans/2026-11-11-project-isolated-shared-continuity.md` (12-task plan complete; repository-code Tasks 1–9 approved for a separate session only; global installation remains a later separate authorization). The product session does not execute or delegate CTX work.

Current recorded release: **D-34 full-label correction**, version `01M75DXVYWC8RH9YXKC9TNSBCQ`, source `389febe7c7cd2881d40dfa946b88a65e4c4b45fc`; [exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/43032365988) and [owner/public/live proof](research/evidence/FULL-LABEL-release-2026-11-11.json) pass. D-33 is the release base/history. Physical Tecno acceptance is pending.

Active issue: [UI-14 #15](https://github.com/EricOsas/edgeos/issues/15) and bounded [LIB-01 #27](https://github.com/EricOsas/edgeos/issues/27): full-label correction Published / Awaiting User Verification under the approved wider-slot/shared-scale design, linked to UI-12 #13. [INT-02 #26](https://github.com/EricOsas/edgeos/issues/26) is P1 / approved design, implementation planning next, with INF-01 #24 dependency. CTX-02 #39's repository-code authorization is recorded for a separate session; CTX-01 #38 stays closed/user-verified. Earlier settled answers remain settled except the explicitly superseded shortened label.

Current gate: the user's live test of the published full-label correction. Myfxbook design is approved with EA Publisher/password context; its bounded plan and concrete private-service/authentication/hosting/cost/code approvals remain next. No connector/account connection is implied. CTX Tasks 1–9 belong to a separate session; global installation remains separately gated.

Next authorized action: wait for the user's live verification of D-34, then continue the approved [Myfxbook design](research/MYFXBOOK-FIRST-SLICE-2026-11-11.md) into bounded implementation planning. The separate-session CTX prompt has been supplied; no CTX execution starts here. Account/deployment linkage precedes further Library/Overview. Future in-site Python/OHLCV generation remains research-pipeline planning. Do not repeat answered questions or impose a wait-for-installation dependency.

Last verified checkpoint: live navigation 16/16 (phone 280-390-landscape + tablet-portrait + wide-desktop reruns resolving network-idle timeouts), live NQ 4/4; owner 26/26 and public non-HTML 25/25 exact; root/index exact after only the five recorded host tags. [Release proof](research/evidence/FULL-LABEL-release-2026-11-11.json) links the unchanged local gates. CTX-02 plan structural audit is 16/16; fresh native loaders retain all 310 nodes / 535 complete records. [Plan-stage health](research/evidence/CTX-02-plan-health-2026-11-11.json) preserves unresolved D5 timing failures at 59ms then 54ms against 40ms. Earlier all-PASS 309/535 evidence remains dated history.

Explicitly unauthorized: CTX-02 execution/delegation in the product session, global installation without its later approval, drive-root indexing/configuration, runtime work beyond the approved full-label slice, trading/account actions, paid engine jobs, source export, new site creation, force-push, and publication for documentation/tooling-only changes. Myfxbook design approval permits planning, not connector implementation or host selection.

## Immediate schedule

1. CTX-01 fresh-chat verification completed by the user on 2026-11-11.
2. CTX-02 plan complete; next code authorization precedes implementation, with a separate global-installation gate.
3. Exact NQ exemplar and first slice are released; standalone market workspace remains deferred.
4. User tests D-33 under UI-14 + bounded LIB-01 with UI-12 linkage; automated verification does not close these issues.
5. Review/plan Myfxbook account/deployment linkage under INT-02/INF-01; encrypted credential custody is chosen.
6. Plan ENG-01/DATA-02/RPT-01's future Python/OHLCV research producer, then resume later Library/Overview/AI scopes.

## Pending verification and known limits

- The user confirmed both CTX-01 bootstrap messages succeeded and recovered the expected six fields. Clear natural-language confirmation satisfies this gate; no special acceptance phrase is required.
- Continuity loads automatically for any opening message. The exact bootstrap is a tested AgentRouter fallback, not a trigger; arbitrary opening wording has not been systematically provider-tested.
- Native Graphify loaders preserve the two reviewed self-loops and 47 distinct same-endpoint extras; these counts are not observed native loss. The persisted EdgeOS report still misclassifies them. Reporting correction, current-source hash certification, extract/update round-trips and installed project/worktree isolation remain pending CTX-02 review/verification.
- Shared global continuity has not been installed. V2 effective-config merging and per-session root ownership must be verified before installation acceptance.
- Previously exposed AgentRouter key rotation remains pending before further provider probes; protected-file storage alone did not invalidate it. No credential/provider probe belongs to this design batch.
- D-32 physical Tecno Camon 12 / Android 9 / Chrome 101 acceptance remains pending; automated Chromium 101 is separate.
- Fresh here.now owner access now succeeds; each release must still reconcile its live version/manifest before updating.
- LIB-01's first slice is approved and active; full Library foundations, AI-01, UI-21 and BUILD-01 retain separate scopes. CTX-01 closure is recorded in its canonical issue.

## Resume instruction

Read `AGENTS.md` and `docs/CONTEXT-CONTINUITY.md`, then run Context-mode resume/search, fresh Git status and relevant GitHub issue checks. Treat this file as a compact pointer; canonical source documents and direct user instructions win on conflict.

No exact opening phrase is required by the continuity layer. If AgentRouter blocks a request, the known-working fallback starts with `Continue EdgeOS. Reply exactly OK; do not call tools.`, followed after `OK` by a no-tool summary of the injected Authority, HEAD, Files, Graphify, Gate and Next fields. Provider acceptance of other wording is not guaranteed.
