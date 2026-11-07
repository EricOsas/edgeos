# EdgeOS changelog and evidence history

Git history records source changes; Issues record acceptance. This chronology does not confer user verification.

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
