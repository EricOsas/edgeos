# EdgeOS deployment and rollback policy

2026-11-09 UI-05/UI-07 follow-up: published source `7bbe5a4cf6344edbe202e36345c3a62a29de6bb2` after [exact-commit CI success](https://github.com/EricOsas/edgeos/actions/runs/42583776733) at `01M6ZNS3ZSDJHAY2BKCBT1DBT4`. [Owner release proof](research/evidence/UI-05-07-controls-release-2026-11-09.json) verifies all 24 hashes/sizes/types against reviewed commit blobs, with 21 unchanged assets and a fresh unchanged prior base. Existing site only; source data and chart PNGs preserved. [Follow-up report](research/UI-05-07-CONTROL-FOLLOWUP-2026-11-09.md). UI-04 surfaces are user verified; new UI-05/UI-07 fixes await personal verification. Re-read the actual live version before any later release.

Canonical production: [keen-mango-7h4k](https://keen-mango-7h4k.here.now/). Slug: `keen-mango-7h4k`. **Never create a second site or change slug.** The user approved publication of `8263aa3`; their later 2026-11-08 TASK-02 refinement directive authorizes production-first publication after browser tests, exact-commit CI and all publisher/cloud safeguards. This supersedes earlier commit-scoped approval requirements only for the bounded sidebar refinement. Bridge, uploads, engines, Library redesign and other queued theme work remain excluded. Historical Cloudflare directions are superseded.

## Baseline and safe checks

Latest authorization, 2026-11-09: the user accepted UI-18's published chart fix and instructed proceeding with the next batch. The roadmap identifies UI-04/UI-05 as the next bounded theme pair. Continue the standing production-first workflow for that pair: focused browser checks, full exact-commit CI, reviewed committed manifest and fresh owner base/readback gates, only at the existing slug. Preserve accepted sidebar/chart behavior and all data; other queued work remains excluded. Leave this pair Awaiting User Verification after release and stop.

Current production, UI-04/UI-05: source `0ac266b102da6048b8000e7b1c053771bba8b695`, [exact-commit CI success](https://github.com/EricOsas/edgeos/actions/runs/42536210049), version `01M6YRJY253650Y5W6ZKSY16E2`, created `2026-11-08T23:41:12.701Z` (2026-11-09 Africa/Lagos). [Release proof](research/evidence/UI-04-05-theme-release-2026-11-09.json) records the fresh accepted UI-18 base, exact 24 committed assets and independent owner readback at `2026-11-08T23:41:16.608Z`. Only HTML/CSS changed; 22 assets remain unchanged. Thirty local and 30 production Chrome/CDP cases passed. [Report](research/UI-04-05-THEME-REFINEMENT-2026-11-09.md). Both issues remain open Awaiting User Verification; emulation is not physical-device acceptance. Final evidence/docs commits do not republish.

Accepted UI-18 release: source `992dd97ab2ab5738b4a8204af592af70d45de794`, [successful exact-commit CI](https://github.com/EricOsas/edgeos/actions/runs/42531074877), published `2026-11-08T22:38:28.792Z` at version `01M6YN00W1E9M7YK1SKT58VRCM`. [Release proof](research/evidence/UI-18-equity-touch-release-2026-11-08.json) records the verified prior base, all 24 committed runtime assets and independent owner readback at `2026-11-08T22:38:33.463Z`. Twenty-one assets remain unchanged; six local and six production Chrome/CDP cases passed across three layouts and both themes. [Report](research/UI-18-EQUITY-TOUCH-2026-11-08.md) distinguishes browser emulation from pending physical Android verification. The delivered UI-18 chart criterion is now user verified; its broader audit remains queued.

Accepted TASK-02 refinement: source `9f06d519af8adc4d2365c044a2ff683e928c1fdf`, [successful exact-commit CI](https://github.com/EricOsas/edgeos/actions/runs/42522824335), published `2026-11-08T21:00:24.792Z` at version `01M6YFCEE7VJ5TQ6EX00DYE41W`. [Release proof](research/evidence/TASK-02-sidebar-refinement-release-2026-11-08.json) records fresh baseline verification and independent owner readback of all 24 hashes, sizes and types. Only HTML, app CSS and app JS changed; 21 assets, including data and charts, are unchanged. The user physically confirmed the full refinement; TASK-02 is closed/user verified. Its sidebar implementation remains unchanged in UI-18.

Rollback baseline: `74bb8fb321015500c29ce942f305cde496981fdc`; here.now version `01M6REW6B7WSZ9CKZV7RC7QTRJ`. Previously accepted release: source `311a95711987082e154ce655fcb7418ba4fc6696`, version `01M6VA4ND2T2G32S8TWSGA26T6`; [exact proof](research/evidence/DEP-01-live-release-2026-11-07.json). The approved `8263aa3` follow-up was published at `2026-11-08T19:13:13.943Z`, version `01M6Y9871W5RXNK227XRPYKR7N`; [owner proof](research/evidence/TASK-02-first-followup-release-2026-11-08.json) confirms all 24 assets. Re-read actual live version before future release; this record does not authorize reusing a stale base.

`publish-here-now.mjs` rejects other slugs, extra/missing assets, unsafe paths and symbolic links. It checks the current live base before an in-place PUT, validates every upload target, and skips a file only when the base manifest proves unchanged SHA-256, size and content type. Failed upload/finalization and wrong version/manifest cannot report success. `node tests/publish-check.mjs` covers 28 isolated safety cases without publishing fixtures. Syntax checks/AST parsing do not regenerate data or run engines.

Publisher scans its current working directory and enforces five core files plus exactly the chart paths declared by existing strategy records. Current runtime has 24 assets; all 19 chart PNGs are now included in Git. [Cloud coverage](research/CLOUD-COVERAGE.json) tracks 120 archived local records, including user directives/references, prior reports/evidence and design model: 119 verbatim, one credential-redacted copy. Archives stay private on GitHub and never enter the public runtime package. Unrelated tracked dependency cleanup remains excluded.

## Release gates

1. Finish the authorized scoped change and browser proof locally. Record expected production behavior, source commit, reviewed manifest and rollback baseline.
2. Commit and push to `main` normally. Run non-deploying CI and relevant browser/data checks. A docs push is not a production deployment.
3. Build a reviewed temporary asset directory from committed `index.html`, `css/app.css`, `css/design-tokens.css`, `js/app.js`, `data/strategies.json` and each declared `chart_png`. Copy bytes without regenerating trading data. Verify exact manifest and all local HTML asset references. Exclude engines, docs, tests, logs, node_modules, raw statements and credentials. Run cloud checksum/tracking checks.
   On Windows, use `git -c core.autocrlf=false archive` and compare extracted bytes with commit blobs. Default archive conversion changed CSS line endings and was rejected before publication; dataset `-text` retains its original CRLF.
4. Resolve the current live version with an authenticated read-only check and reconcile runtime differences against the approved fixes. Supply that exact value through `HERENOW_BASE_VERSION_ID`; do not refresh merely to overwrite another writer. Securely supply existing account credentials through child environment; never print them or request chat tokens. Keep `HERENOW_PASSWORD` unset to preserve access. Missing/invalid secret or base must fail closed.
5. From the reviewed asset directory, invoke the existing publisher with `keen-mango-7h4k`. No create-site fallback, alternate slug or anonymous publish. Duplicate/unexpected/incomplete upload manifests and failed uploads prevent finalization; missing targets require verified unchanged base assets. Finalize URL must belong to this site on here.now.
6. Require owner readback of the returned version and exact manifest before reporting publication success. Reopen the exact production URL in Chrome. Verify live asset hashes and relevant desktop/mobile/both-theme behavior, including intermediate motion evidence when required. Record commit, CI, version, manifest and proof in GitHub. Implementation remains Awaiting User Verification; emulation does not establish physical Android acceptance.

Existing local invocation, **only after all gates and release authorization are satisfied**:

```powershell
# Working directory must be the reviewed asset directory, never repository root.
node 'C:\Users\Administrator\Documents\Websites\edgeos\publish-here-now.mjs' keen-mango-7h4k
```

## CI and remaining blockers

CI remains non-deploying: no deploy job, site-creation call, new secrets or scheduled publishing. The authorized manual release follows successful CI and uses privately loaded owner credentials. GitHub `HERENOW_API_KEY` was absent at the earlier audit; that does not block this reviewed manual path when valid local credentials exist. No email authentication code is needed during preparation.

Projects scope and private-branch protection limitations are documented in INTEGRATIONS. These are not imaginary UI approvals; current check results must be inspected before any authorized release.

## 2026-11-07 release and user acceptance

[CI passed](https://github.com/EricOsas/edgeos/actions/runs/42386247154). Publisher finalized only three changed assets; owner readback matched all 24 paths, sizes, types and hashes at `01M6VA4ND2T2G32S8TWSGA26T6`. Twenty-one assets and original dataset bytes remain unchanged. Access, expiry and folder settings remain unchanged; here.now derives root description from uploaded HTML.

User explicitly accepted mobile Desktop-mode logo compression, equity-high dots and theme sync. UI-01/UI-02 are closed/user-verified. TASK-02 stays open/awaiting physical Android Chrome touch-dismissal verification; logo acceptance does not satisfy that separate criterion. DEP-01 stays open/awaiting user acceptance of the delivered deployment work. Automated live Chrome verification encountered DNS failure and CUA timeout; no new motion assertions are claimed. Earlier proof and current user acceptance remain separate in the release record. Final evidence/coordination sync does not authorize another deployment.

## Rollback

Use `git revert <bad-commit>` and push normally; run checks and the same reviewed single-site release gates. Never force-push/reset shared history. A published rollback is a new deployment version and needs live verification/evidence. Do not deploy a rollback during Phase 0 merely to validate the workflow.
