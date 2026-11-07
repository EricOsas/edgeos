# EdgeOS cloud coverage and reviewed-fix release

Production target: [keen-mango-7h4k](https://keen-mango-7h4k.here.now/). Batch covers reviewed TASK-02 compact-logo collapse and UI-01/UI-02 peak/theme fixes, publisher safeguards and cloud record coverage. It implements no new queued product task.

## Cloud coverage

The bridge specification was already on [GitHub](https://github.com/EricOsas/edgeos/blob/main/docs/research/GITHUB-DATA-BRIDGE.md); an earlier local-only link obscured that destination. Audit verified all 262 previously tracked files on private GitHub. Missing records were 19 ignored runtime chart PNGs and local site reports/evidence, design model and reference attachments. Their cloud copies are included in this release batch.

[Manifest](CLOUD-COVERAGE.json) records 120 archived records totaling 6,943,180 bytes: 119 verbatim, one credential-redacted copy (`site/Here API.txt`). Fresh checks matched every cloud checksum and all 120 original-source hashes; 119 verbatim copies match their source bytes. Credential review covered text records and decompressed trace payloads without finding archived credential values. Original local files remain unchanged. [Archive](../archive/local-history/2026-11-07/README.md) includes seven RoboQuant references and latest release request. CI checks tracking and SHA-256 integrity. Public deployment contains exactly 24 runtime assets and excludes these private archives.

Raw NT8/MT5 broker datasets remain local pending the separate ingestion task. Credentials/private state and general reference libraries/tool caches remain local. GitHub bridge, upload engine, Library and queued theme work remain specifications/backlog entries.

## Release safeguards and proof

Publisher rejects extra/missing files, unsafe paths, symbolic links, stale bases, wrong site responses, incomplete/duplicate upload targets, credential redirects, access changes and failed uploads/finalization. A missing upload target requires matching base hash, size and content type. Success requires an owner readback matching exact returned version and submitted manifest.

Before repair, the unexpected-file fixture returned success and reproduced the documented leak. After repair, all 28 isolated cases pass. Fixtures never contact a real service. Reviewed behavior changes against rollback source `74bb8fb321015500c29ce942f305cde496981fdc` belong to `index.html`, `css/app.css` and `js/app.js`; original dataset bytes are restored in Git as detailed below. No trading data is regenerated.

Exact packaging audit found dataset line endings differed between Git's normalized blob and original live/local bytes. Dataset attributes preserve original CRLF in Git, so committed release packages reproduce live data SHA-256 `08702cd474613a831b10ffd39c272e96fb59b53aa1f8b8ca5b5d0d207ac4656a`. Values and content remain unchanged. JS cache reference now matches reviewed script hash `12d53bfa47a9`; stale CSS/JS tokens fail the cloud check.

Published source `311a95711987082e154ce655fcb7418ba4fc6696` after [successful CI](https://github.com/EricOsas/edgeos/actions/runs/42386247154). Owner readback records publication at `2026-11-07T15:31:05.294Z` (`currentVersionCreatedAt`, source `publish-finalize`). Live version `01M6VA4ND2T2G32S8TWSGA26T6` exactly matches all 24 committed assets; 21 unchanged. Only `index.html`, `css/app.css` and `js/app.js` were uploaded. [Full manifest/proof](evidence/DEP-01-live-release-2026-11-07.json) records each path, size, content type and SHA-256, owner readback, saved base-version comparison, unchanged dataset bytes and exact user confirmations. Windows archive conversion was disabled and all staging bytes compared with commit blobs before publication.

User explicitly accepted mobile Desktop-mode logo compression, equity-high dots and Theme sync. UI-01/UI-02 are closed/user-verified. TASK-02 stays open/awaiting physical Android Chrome touch-dismissal verification; accepted logo behavior is preserved. DEP-01 stays open/awaiting user acceptance of the delivered deployment work. Automated Chrome verification hit DNS failure and CUA timeout. Owner version/manifest verification and direct user acceptance are confirmed; no new automated motion proof is claimed.

Access/expiry/folder settings remain unchanged. here.now derives root description from HTML; viewer metadata PATCH does not override root HTML. Rollback version stays `01M6REW6B7WSZ9CKZV7RC7QTRJ`. This final coordination batch performs no deployment. Next implementation waits for the user-forwarded coordinator directive; reports use manual relay.
