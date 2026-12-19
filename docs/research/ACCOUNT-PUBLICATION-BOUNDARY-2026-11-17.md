# Historical account-publication boundary audit — 2026-11-17 (contained and accepted 2026-11-19)

**Canonical issue:** [PRIV-01 #40](https://github.com/EricOsas/edgeos/issues/40). **Historical status:** unauthenticated public exposure confirmed on 2026-11-17; containment later completed on both origins and explicitly owner-accepted on 2026-11-19. This file preserves the original audit snapshot; it is not a current publication hold. Audit/documentation only.

## Verified repository state

Fresh `git fetch origin main` established `origin/main` at `353cee917f0bd09600f0b1e09dc5e689741e53b6`. Local `main` remains `20ee31fd222a5c6dee4b088e051fd34f69e53cd9`, five commits behind. All five fetched commits after `20ee31f` change only `data/accounts.json`: `3cd1f7b`, `cb57f8a`, `221c6e3`, `ca8cbae`, `353cee9`. No account payload was printed, copied into evidence or altered by this audit.

Six pre-existing uncommitted files remain user work: `index.html`, `js/app.js`, `services/ai/coarena.mjs`, `services/ai/worker.mjs`, `tests/ai-coarena.test.mjs`, `tests/ai-worker.test.mjs`. Their DeepSeek changes remain uncommitted. Separate CTX worktree/branch at `b8163b086253cd09135a6d77ccd76bff64930ac3` was listed only; no CTX work delegated or executed. The older `6db4e3f` PROJECT-STATE checkpoint is historical, not fresh HEAD.

## D-35 source and publication evidence

At exact D-35 source `51fb2751abae34513265360be3b48c41d0ba8632`, `publish-here-now.mjs` includes `data/accounts.json` in `CORE_FILES`; `.assetsignore` permits all `/data/**`. Saved `UI-ACC-ANALYTICS-2026-11-15.json` records release `01M7G3DDV41THVAKF110TYNZSN`, 29 assets and exact owner path/size/content-type/SHA-256 equality. It does not contain an enumerated owner manifest, so source-required account inclusion plus saved successful publication is supported, but an individual manifest-entry readback is not independently recoverable from that JSON. No fresh owner API call occurred.

Historical `releaseSurface.runtimeAssets: 27` and blocked `publication` fields refer to earlier stages, not the successful 29-asset release. Their original values remain intact; `auditAddendum2026_11_17` dates and explains the conflict. Publisher success, mobile acceptance and privacy safety are distinct facts.

## Unauthenticated live finding

At `2026-11-17T11:55:05.941Z`, an HTTPS GET to `https://keen-mango-7h4k.here.now/data/accounts.json` returned **200** and valid account JSON. No Authorization header or cookies were sent; redirects were disabled. Payload was parsed only in memory to detect field categories, then discarded. No raw JSON, actual financial values or identifiers were saved or logged.

Affected categories: balance, equity, profit, open trades, open orders, recent history, daily observations.

Sanitized response metadata:

| Header | Observed value |
| --- | --- |
| Content-Type | `application/json; charset=utf-8` |
| Cache-Control | `public, max-age=3600, stale-while-revalidate=86400` |
| Access-Control-Allow-Origin | `*` |
| WWW-Authenticate | absent |
| Location | absent |
| Vary | absent |
| Last-Modified | absent |
| Age | absent |
| X-Robots-Tag | absent |

Root returned unauthenticated HTTP 200 at `2026-11-17T11:55:04.484Z`, `Content-Type: text/html; charset=utf-8`, `Cache-Control: no-cache`. No challenge or authentication requirement blocked these requests. These observations do not establish every configured host-level control. CORS controls browser cross-origin reads, not authorization; robots metadata is not access control.

**Classification:** potential public-data exposure with confirmed unauthenticated retrieval. User's stop rule activated immediately. First publication/exposure time, readership, cached copies, current owner version and Cloudflare static-asset exposure remain unverified. Historical November 15 release date does not prove continuous exposure since then. No financial values or source/live account-byte comparison was retained.

## Remediation proposal — not approved

1. Obtain explicit authorization for containment on existing site. Review protection of account asset route and cache invalidation together; denying only future origin reads may leave cached responses available. Do not create a second site.
2. Separately audit `edgeos-ai` static assets. Local Wrangler configuration permits static data paths, but this audit does not claim their public retrieval. Authorize containment separately if needed; no Worker deployment in this batch.
3. Remove private account observations from future public packages only after approved runtime scope. Preserve public UI honesty with an explicit unavailable state until owner-authenticated service exists. Never fabricate account curves or merge research and execution ledgers.
4. Enforce exact public-data allowlists in both publication paths; account observations are denied by default. Add negative unauthenticated retrieval tests and checks for accidental inclusion before later releases.
5. Restore account views only through authenticated owner/account-authorized API, with approved route/TLS/proxy/cache policy. CORS and hidden navigation are not substitutes for authentication.
6. After user approval, follow fresh-base, exact-source CI, manifest, live and cache-path verification. Record that origin removal cannot recall prior downloads. No claim of historical-copy eradication.

**Restriction at the time of this 2026-11-17 audit:** no further here.now publication until the boundary was resolved. The later containment and owner-acceptance record is in PRIV-01 #40 and docs/research/PRIV-01-CONTAINMENT-2026-11-18.md. No deletion, account-data change, site-access change, hosting spend, service deployment, real credential storage or authenticated Myfxbook request authorized here.

## Other work paused by stop rule

D-35 mobile acceptance is confirmed; physical Tecno Camon 12 / Android 9 acceptance remains pending. #13/#15/#27 already record mobile acceptance and stay open. #35 remains closed for DEP-01; its stale mobile wording is corrected by an incident/acceptance addendum, not reopening. #24/#26 already record Task 0 approval; no redundant comments added.

Coarena source: fetched Worker/frontend default remains `gpt-6-luna`; local uncommitted Worker/frontend changes select `deepseek-v4-1-flash-1017`. Both retain approved three-model free allowlist. Earlier handoff reports deployed DeepSeek and HTTP 200; **not freshly verified in this audit**, because privacy stop preceded Worker checks. No key file opened, key printed, provider request or Worker deployment performed. #30's deployment wording remains stale pending separate live verification.

Myfxbook Task 0 design boundary remains approved. Exact architecture/infrastructure approval and bounded code/live-service/authenticated-provider approvals remain separate and pending. Architecture decision gate must be placed **before Task 1 implementation**, not inside or after implementation. Existing sequence stays: (1) request/source/time contracts, (2) persistence/encrypted custody, (3) provider/bounded reconnection, (4) atomic observations/freshness, (5) explicit deployment/account mapping, (6) protected owner API/readiness, (7) Accounts UI, (8) evidence/acceptance. All depend on architecture approval plus bounded code authorization; live actions need separate live authorization. Plan finalization and official option/pricing research are deferred, not claimed complete.

All host/provider/region, authentication, Node 24, storage, egress/IP-bound session, route/TLS/proxy, external encryption-key custody, backups/access, retention/deletion/cancellation, sync cadence and cost/cap choices remain candidates. No choice recommended or approved by inference in this stopped batch.

Builder remains separate: Markdown, Enter submit/Shift+Enter newline, strategy/platform context, thread persistence/controls and clear/delete history; reuse existing requirements, no redundant spec. No Python execution, MT5 access or NT8 execution capability asserted. No implementation performed.

**OpenCode — EdgeOS implementation agent**
