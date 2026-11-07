# EdgeOS deployment and rollback policy

Canonical production: [keen-mango-7h4k](https://keen-mango-7h4k.here.now/). Slug: `keen-mango-7h4k`. **Never create a second site or change slug.** Latest 2026-11-07 authorization supersedes the consolidation/research deployment restriction only for reviewed TASK-02 (`8c7bf02`) and UI-01/UI-02 (`c73796e`) fixes after publisher/cloud safeguards pass. Bridge, uploads, engines, Library redesign and other queued theme work remain excluded. Historical Cloudflare directions are superseded.

## Baseline and safe checks

Recorded release: `74bb8fb321015500c29ce942f305cde496981fdc`; here.now version `01M6REW6B7WSZ9CKZV7RC7QTRJ`. Source: TASK-02 cumulative report. Re-read actual live version immediately before any future release; this record is not authorization to reuse a stale base version.

`publish-here-now.mjs` rejects other slugs, extra/missing assets, unsafe paths and symbolic links. It checks the current live base before an in-place PUT, validates every upload target, and skips a file only when the base manifest proves unchanged SHA-256, size and content type. Failed upload/finalization and wrong version/manifest cannot report success. `node tests/publish-check.mjs` covers 28 isolated safety cases without publishing fixtures. Syntax checks/AST parsing do not regenerate data or run engines.

Publisher scans its current working directory and enforces five core files plus exactly the chart paths declared by existing strategy records. Current runtime has 24 assets; all 19 chart PNGs are now included in Git. [Cloud coverage](research/CLOUD-COVERAGE.json) tracks 120 archived local records, including user directives/references, prior reports/evidence and design model: 119 verbatim, one credential-redacted copy. Archives stay private on GitHub and never enter the public runtime package. Unrelated tracked dependency cleanup remains excluded.

## Release gates

1. Finish the authorized scoped change and browser proof locally. Record expected production behavior, source commit, reviewed manifest and rollback baseline.
2. Commit and push to `main` normally. Run non-deploying CI and relevant browser/data checks. A docs push is not a production deployment.
3. Build a reviewed temporary asset directory from committed `index.html`, `css/app.css`, `css/design-tokens.css`, `js/app.js`, `data/strategies.json` and each declared `chart_png`. Copy bytes without regenerating trading data. Verify exact manifest and all local HTML asset references. Exclude engines, docs, tests, logs, node_modules, raw statements and credentials. Run cloud checksum/tracking checks.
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

## Rollback

Use `git revert <bad-commit>` and push normally; run checks and the same reviewed single-site release gates. Never force-push/reset shared history. A published rollback is a new deployment version and needs live verification/evidence. Do not deploy a rollback during Phase 0 merely to validate the workflow.
