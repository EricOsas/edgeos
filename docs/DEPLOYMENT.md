# EdgeOS deployment and rollback policy

Canonical production: [keen-mango-7h4k](https://keen-mango-7h4k.here.now/). Slug: `keen-mango-7h4k`. **No production deployment during consolidation/research. Never create a second site or change slug.** Historical Cloudflare directions are superseded.

## Baseline and safe checks

Recorded release: `74bb8fb321015500c29ce942f305cde496981fdc`; here.now version `01M6REW6B7WSZ9CKZV7RC7QTRJ`. Source: TASK-02 cumulative report. Re-read actual live version immediately before any future release; this record is not authorization to reuse a stale base version.

`publish-here-now.mjs` is the existing Node publisher. It rejects other slugs, requires a base version for safe update and does not finalize after failed uploads. `node tests/publish-check.mjs` intercepts network for success/upload-failure/missing-base fixtures and never publishes fixtures. Syntax checks/AST parsing do not regenerate data or run engines.

The publisher scans its current working directory. It currently relies on manually preparing a clean asset directory; it does not enforce a complete asset allowlist itself. Baseline production uses 24 files. Nineteen chart PNGs exist locally but are ignored/untracked; GitHub alone cannot yet reproduce the exact manifest. Package manifests are ignored while 183 node_modules files are tracked. DEP-01 records packaging/reproducibility work; unrelated dependency cleanup is excluded from Phase 0.

## Future release gates

1. Finish the authorized scoped change and browser proof locally. Record expected production behavior, source commit, reviewed manifest and rollback baseline.
2. Commit and push to `main` normally. Run non-deploying CI and relevant browser/data checks. A docs push is not a production deployment.
3. Build a reviewed temporary asset directory containing only `index.html`, `css/`, `js/`, required `data/` and `charts/` assets. Copy existing data byte-for-byte; do not regenerate trading data for presentation work. Verify every HTML asset reference and manifest. Exclude engines, docs, tests, logs, node_modules, raw statements and credentials.
4. Resolve the current live version with a read-only check. Supply that exact value through `HERENOW_BASE_VERSION_ID`. Securely supply existing account credential through environment/secret storage; never print it or request chat tokens. Missing/invalid secret or base must fail closed.
5. From the reviewed asset directory, invoke the existing publisher with `keen-mango-7h4k`. No create-site fallback, alternate slug or anonymous publish. Failed upload must prevent finalization.
6. Reopen the exact production URL in Chrome. Verify deployed version and relevant desktop/mobile/both-theme behavior, including intermediate motion evidence when required. Record commit, version, manifest and proof. Implementation remains Awaiting User Verification.

Existing local invocation, **only after all gates and release authorization are satisfied**:

```powershell
# Working directory must be the reviewed asset directory, never repository root.
node 'C:\Users\Administrator\Documents\Websites\edgeos\publish-here-now.mjs' keen-mango-7h4k
```

## CI and remaining blockers

Phase 0 adds checks only; no deploy job, site-creation call, secrets or scheduled publishing. A future manually triggered, serialized release may follow successful CI once DEP-01 supplies reproducible assets and secure credentials. GitHub `HERENOW_API_KEY` was absent at audit. No email authentication code is needed during preparation.

Projects scope and private-branch protection limitations are documented in INTEGRATIONS. These are not imaginary UI approvals; current check results must be inspected before any authorized release.

## Rollback

Use `git revert <bad-commit>` and push normally; run checks and the same reviewed single-site release gates. Never force-push/reset shared history. A published rollback is a new deployment version and needs live verification/evidence. Do not deploy a rollback during Phase 0 merely to validate the workflow.
