# EdgeOS cloud coverage and reviewed-fix release

Production target: [keen-mango-7h4k](https://keen-mango-7h4k.here.now/). Batch covers reviewed TASK-02 compact-logo collapse and UI-01/UI-02 peak/theme fixes, publisher safeguards and cloud record coverage. It implements no new queued product task.

## Cloud coverage

The bridge specification was already on [GitHub](https://github.com/EricOsas/edgeos/blob/main/docs/research/GITHUB-DATA-BRIDGE.md); an earlier local-only link obscured that destination. Audit verified all 262 previously tracked files on private GitHub. Missing records were 19 ignored runtime chart PNGs and local site reports/evidence, design model and reference attachments. Their cloud copies are included in this release batch.

[Manifest](CLOUD-COVERAGE.json) records 120 archived records totaling 6,943,180 bytes: 119 verbatim, one credential-redacted copy. Original local files remain unchanged. [Archive](../archive/local-history/2026-11-07/README.md) includes seven RoboQuant references and latest release request. CI checks tracking and SHA-256 integrity. Public deployment contains exactly 24 runtime assets and excludes these private archives.

Raw NT8/MT5 broker datasets remain local pending the separate ingestion task. Credentials/private state and general reference libraries/tool caches remain local. GitHub bridge, upload engine, Library and queued theme work remain specifications/backlog entries.

## Release safeguards and proof

Publisher rejects extra/missing files, unsafe paths, symbolic links, stale bases, wrong site responses, incomplete/duplicate upload targets, credential redirects, access changes and failed uploads/finalization. A missing upload target requires matching base hash, size and content type. Success requires an owner readback matching exact returned version and submitted manifest.

Before repair, the unexpected-file fixture returned success and reproduced the documented leak. After repair, all 28 isolated cases pass. Fixtures never contact a real service. Reviewed behavior changes against rollback source `74bb8fb321015500c29ce942f305cde496981fdc` belong to `index.html`, `css/app.css` and `js/app.js`; original dataset bytes are restored in Git as detailed below. No trading data is regenerated.

Exact packaging audit found dataset line endings differed between Git's normalized blob and original live/local bytes. Dataset attributes preserve original CRLF in Git, so committed release packages reproduce live data SHA-256 `08702cd474613a831b10ffd39c272e96fb59b53aa1f8b8ca5b5d0d207ac4656a`. Values and content remain unchanged. JS cache reference now matches reviewed script hash `12d53bfa47a9`; stale CSS/JS tokens fail the cloud check.

Publication commit, CI, live version/manifest and Chrome evidence will be added after actual release. Rollback version: `01M6REW6B7WSZ9CKZV7RC7QTRJ`. TASK-02, UI-01 and UI-02 stay Awaiting User Verification; physical Android acceptance remains pending.
