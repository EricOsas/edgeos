# EdgeOS roadmap

Current release, 2026-11-09: the bounded UI-14/UI-19, UI-05, UI-18 and UI-20/rail-fit criteria are Published / Awaiting User Verification at `01M6ZW5PA9ESRC2PSYZW1MS1XY`, source `c60362123d3544611608ade04051ad1bbbff3dc7`, after [CI success](https://github.com/EricOsas/edgeos/actions/runs/42597803168). [Owner proof](research/evidence/UI-14-19-mobile-release-2026-11-09.json) verified 24 assets, 21 unchanged; only HTML/CSS/JS changed. Final local 28 adaptive + two fixture + six legacy chart cases passed. The final production browser matrix passed 28/28 with 0 failures; [live results and screenshots](research/evidence/mobile-adaptive-live-2026-11-09/results.json). Physical user verification remains pending. The accepted baseline `01M6ZNS3ZSDJHAY2BKCBT1DBT4` is history. Broader UI-18/UI-20 audits remain queued; calculations/data remain unchanged. [Review contract](research/MOBILE-ADAPTIVE-REVIEW-2026-11-09.md).

Active follow-up: UI-14/UI-19/UI-05 are In Progress under [D-30](DECISIONS.md) and the [phone navigation/density contract](research/PHONE-NAV-DENSITY-2026-11-09.md). PHONE replaces the rail with the five-item bottom bar and More-only overlay; regular tablets retain adaptive rail and Desktop-site retains desktop sidebar. UI-19 safe areas and UI-18 outside-chart dismissal are user verified. UI-21's dynamic range/query redesign and BUILD-01 backend remain future phases.

Pre-release state: final local phone/browser coverage passed 30/30 after the label/keyboard refinements, with a focused 280/320/narrow-desktop amount-fit rerun; private fixtures passed 2/2, D-30 legacy chart regressions 6/6 and all static/publisher gates passed. Exact-commit CI, production publication and live proof remain gates; D-29 stays production meanwhile.

Authority: [revised directive](requirements/REVISED-PRODUCT-ARCHITECTURE-2026-11-07.md), later [decisions](DECISIONS.md), then preserved [master](requirements/MASTER-DIRECTIVE-2026-11-06.md). Tracker: [GitHub Issues](https://github.com/EricOsas/edgeos/issues), indexed in [BACKLOG](BACKLOG.md). Audit baseline: `74bb8fb` on 2026-11-06. No phase is accepted by an agent's completion claim.

| Order | Phase | Primary IDs | Entry/exit gate |
|---|---|---|---|
| 0 | GitHub governance and consolidation | GOV-01, DEP-01 | Earlier release at source `311a957` / version `01M6VA4ND2T2G32S8TWSGA26T6` and DEP-01 deployment work user accepted; governance remains separately tracked |
| 1 | Focused UI stabilization | TASK-02, UI-01–05, UI-07–09, UI-13–20 | Preserve accepted behavior; one/two scoped issues; observed browser evidence and user verification |
| 2 | Product-reference research and UX architecture | DISC-01 | Actual reference-page interactions, evidence/limits, scope/IA alternatives, reviewable prototypes |
| 3 | Design system and module blueprints | DISC-01, UI-03–05, UI-10–14, UI-21, LIB-01 | User reviews major design direction before implementation |
| 4 | Secure market-data foundation | DATA-01, DATA-02, INF-01 | Private GitHub bridge, broker interval provenance, OHLC validation/replacement; review read path before upload slice |
| 5 | Research Library and strategy comparison | LIB-01, UI-10–12, UI-21 | Platform gallery, genuine trade curves, five detail tabs and independent overlays without accounts |
| 6 | Python research and backtesting engine | ENG-01 | Causal OHLC runs first; later ticks/derived OHLC and explicit replay type; reproducible snapshots |
| 7 | Account monitoring and platform synchronization | INT-01, INT-02, UI-10, UI-21 | Optional separate workflow; attribution/reconciliation; never a prerequisite for research |
| 8 | Backtest reporting and forward comparison | RPT-01 | Trade analytics, daily Overview changes, provenance and strict mapped research/execution comparison |
| 9 | AI Research Workbench | AI-01 | Human-approved thesis, structured research, falsification and rejection gates |
| 10 | Strategy Builder/code generation | BUILD-01 | Approved specifications, platform contracts, native validation; no automatic live deployment |
| 11 | Portfolio Lab and Prop Firm Simulator | PORT-01 | Compatible inputs, realistic rules/costs, dependence-aware risk and labeled model outcomes |
| 12 | Overview intelligence and Economic Calendar | OVW-01 | Actual data/event sources, freshness and honest uncertainty |
| 13 | Production hardening | OPS-01, DEP-01 | Privacy, backup/recovery, observability, release/rollback proof |

Historical batch record: the user accepted UI-18's Overview touch-scrubbing criterion and then authorized UI-04/UI-05. That theme release at `01M6YRJY253650Y5W6ZKSY16E2` was later superseded by the accepted `01M6ZNS3ZSDJHAY2BKCBT1DBT4` follow-up. UI-18's broader audit remains queued; TASK-02, UI-01/UI-02 and DEP-01 remain user verified. [Theme report](research/UI-04-05-THEME-REFINEMENT-2026-11-09.md).

Research/strategy comparison needs no accounts. The D-30 phone navigation/density follow-up is the active bounded batch described above. UI-22 waits for implemented, explicitly user-verified Library redesign. Every next slice has its own review checkpoint; no second website.

Historical scope record: the [UI-14/UI-19 proposal](research/MOBILE-IMPLEMENTATION-SCOPE-2026-11-09.md) originally required revised-prototype review before implementation. The later user directive authorized the published D-29 candidate; D-30 now owns the current [phone navigation/density follow-up](research/PHONE-NAV-DENSITY-2026-11-09.md).
