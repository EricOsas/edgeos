# EdgeOS changelog and evidence history

Git history records source changes; Issues record acceptance. This chronology does not confer user verification.

## 2026-11-07 — handoff review batch: logo and market-data contract

Continued TASK-02 transcript history and applied the latest revised product directive plus subsequent upload/storage clarifications. Current batch ends for review; revised prototype, theme pair, uploader, bridge runtime and engine remain separate queued tasks.

TASK-02 candidate fixes compact `eos` collapse anchoring by extending existing touch container behavior to all rails and removing badge auto-centering. Wordmark remains at x=12px until actual panel closure; compact badge settles at x=10px. CSS cache hash `f3aed4dd752f`; app state/data/engines unchanged. Fresh native Chrome hover/pin/unpin/leave passes both root themes at 1440×1000. Trusted hover events have zero buttons held. Prior reduced-motion/touch-emulation proof remains; physical Android and user acceptance pending. [Native proof](research/evidence/TASK-02-logo-collapse-native.json) retains a direct-theme test setup failure and its chart-cache refresh correction; earlier timing failures also remain.

Architecture/decisions/backlog now require research without accounts, independent strategy overlays, separate strict forward comparison, completed-trade strategy/Library curves, daily Overview changes, five Library detail tabs, adaptive mobile sidebar and NGN. Old review prototype and drawer/account-first proposals are explicitly historical. UI-22 waits for implemented, user-verified Library redesign. UI-04/UI-05 retain queued light-sidebar/highlight and white dark-logo changes.

[DATA-02 #37](https://github.com/EricOsas/edgeos/issues/37) records one active broker/source per platform/instrument interval. Later uploads replace exact dates, preserve outside coverage, extend timelines and retain run snapshots. Broker segments appear in Settings/charts/reports. OHLC first; later ticks and derived OHLC share provenance, and tests select available type.

[GitHub bridge specification](research/GITHUB-DATA-BRIDGE.md) checks official limits: free LFS includes 10 GiB storage and download quota; Release assets are under 2 GiB, at most 1,000/release, with no stated total release-size/bandwidth limit. Proposed private Release assets plus small Git manifests through an authenticated bridge. Current Here.now Drive live usage: one empty Drive, 10 GiB ceiling. No dataset upload, Release, bridge host, credential or paid capacity created.

[Data Settings/source register](research/DATA-SETTINGS-AND-UPLOADS.md), core records and canonical issues updated. Source availability/format checks are separate from full validation. No issue closed, no production deployment and no next implementation task started.

Direct local inventory found NQ/GC/ES/YM minute `.ncd` histories in NT8 and XAUUSD/USTEC/US500/US30 `.hcc` histories in `ICMarketsSC-Demo`. NQ/GC filenames span 2009-12-28–2026-10-30; ES through 2026-09-16; YM 2025-01-01–2026-08-28. Measured native subset: 1,189,953,834 bytes. Known XAUUSD M1 CSV header/tail inspected; nearby Venom event log excluded. Archive members listed without extraction. Initial `.ntd` filter corrected to actual `.ncd`; no native-format decoder or full quality claim.

Verification: five JavaScript syntax gates, isolated publisher success/upload-failure/missing-base self-check and one tracked Python AST parse passed without engine execution. Relative record links resolve; preserved directive bytes match supplied attachments. Runtime diff is limited to CSS/cache reference/existing transition checks; `js/app.js`, research data and generator stay unchanged. Exact commit/CI identities are recorded in canonical issue delivery history after push.

TASK-02 source/evidence commit: `8c7bf026fb48a30d4b48d14be866b599d2fd055f`. Documentation/storage specification is a separate commit for review. Git attributes preserve both pasted directives byte-for-byte, including source CRLF; staged whitespace checks pass.

## 2026-11-06 — consolidation/research pass

GOV-01 establishes nine core documents, preserved master requirements, material inventory, canonical issue/backlog mapping, actual/proposed architecture boundaries and safe non-deploying CI. Prior architecture/deployment proposals are retained with supersession notices. DISC-01 follows governance and stops at research/design proposals.

No trading data/calculations, engines, execution logic or production UI are changed in this pass. No production deployment or second here.now site is authorized. New commit/check identities belong in final pass report after actual execution.

## 2026-11-07 work log — scoped fixes and queued theme additions

UI-01 and UI-02 are Awaiting User Verification. Candidate `c73796e0e19e182bf772aab50650180cac113048` removes viewport-dependent peak suppression and delayed sidebar palette transitions. Recorded checks retain all 409 strict record highs and show zero palette mismatches in both themes, including the visible chart. Candidate is pushed; production remains unchanged. Existing missing focus outline stays queued in UI-05.

Latest user additions are scheduled in UI-04/UI-05: light page brighter than cards; pinned sidebar darker than page; collapsed/unpinned and hover-expanded sidebar backgrounds match page; selected navigation highlight uses one constant color across these states. Dark compact `eos` and expanded `os` lettering must be white, with light logo colors unchanged. These requests are queued separately from the current two-issue patch and must appear in the finished fix report.

UI-22 (#36) records the requested QuantLab-style initial equity-curve reveal across every chart surface. Reference timing and reduced-motion/no-replay checks precede implementation. No curve reveal is implemented in this pass.

TASK-02 physical Android Chrome touch-dismissal acceptance remains pending. No issue is closed by this work log.

Research delivery: four reference/architecture documents, feature matrix, local Monitor/mobile alternatives and six 375/768/1440 screenshots in both themes. Prototype scope/empty-state assertions, keyboard selection, reduced motion and console checks passed. Four prototype-only dark tokens align with accepted page/card contrast; no production palette changed. Vela Workspaces and Journal signup preview observed; real journal/broker workflows and RoboQuant protected app context remain unverified. QuantLab reveal measured over 210 frames: 1.4s line draw, 0.1s delay, later area fade; UI-22 remains queued. [Detailed cumulative report](research/CONSOLIDATION-AND-FIX-REPORT.md) distinguishes delivered work, proposals, access limits and new theme schedule.

## TASK-02 corrective releases — still open

Latest release: `74bb8fb321015500c29ce942f305cde496981fdc` (`fix: start touch sidebar collapse on pointer input`), production version `01M6REW6B7WSZ9CKZV7RC7QTRJ`. Prior corrective chain: `c5bf753`, `5e29aeb`, `691ea70`, `a0887cc`. Original follow-up compared `e2b8aaf` and `23af875`; no blanket revert was authorized.

User accepted desktop hover/pin/unpin, mobile browser Desktop-site mouse hover and pinned expanded logos. Later chart-axis/grid correction and Android touch-dismissal candidates received browser checks. Latest touch emulation recorded collapse onset at 30.7 ms light / 23.5 ms dark. Physical Android Chrome touch-dismissal acceptance remains pending; TASK-02 stays Awaiting User Verification.

Original concerns included absent PC motion, reduced-motion override investigation, pinned compact-logo selectors, chart redraw timing, mobile touch dismissal causing early EOS/control changes and delayed collapse. These are preserved in [TASK-02 history](requirements/TASK-02-HISTORY.md) and indexed local evidence/report paths. Do not erase earlier failed attempts or mark accepted sub-behaviors as proof of the remaining physical-device result.

Task 2 also added design-source priority, learned personal design-guide guidance, verified real design MCP references, restored browser capability and established single-site publication knowledge. These preparatory additions did not authorize chart/sidebar redesign, a framework migration or the deferred UI backlog.

## 2026-11-07 — authorized cloud coverage and reviewed-fix release

Latest user authorization permits reviewed TASK-02/UI-01/UI-02 publication only to `keen-mango-7h4k`, superseding the earlier consolidation/research restriction for this batch. Release rules, roadmap and decisions now agree; queued theme, Library, bridge, upload and engine work remain separate review tasks.

Added the 19 existing chart PNGs to Git without regeneration. Archived 120 local site records (6,943,180 bytes): 119 verbatim and one credential-redacted file. Archive includes previous reports/browser evidence, design model, user directives and seven RoboQuant references. Cloud checksum/tracking check now runs in CI; original local files remain unchanged.

Publisher enforces exact core/chart assets, rejects unsafe paths/symbolic links, verifies current base and unchanged-file hashes, refuses access changes/credential redirects, validates unique complete upload targets and requires exact owner version/manifest readback. Red fixture reproduced accidental publication of an unexpected file; all 28 safety cases now pass. Production release and live evidence are recorded after actual execution; fixes stay Awaiting User Verification.

Packaging check found Git had normalized the existing dataset's CRLF and the JavaScript cache token still named the old build. Dataset attributes now preserve original production bytes; no values/content changed. Updated only the JS cache reference to `12d53bfa47a9`. Cloud check now rejects stale CSS/JS hash tokens; its pre-fix run failed on the old JS token.
