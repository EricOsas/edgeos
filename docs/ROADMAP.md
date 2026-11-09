# EdgeOS roadmap

Current production, 2026-11-09: **D-31 Published / Awaiting User Verification** at `01M70M93BEK4A2C5C68ZRXKMSH`, source `aafedb06d11db085c73d93bc0156a87a4fc77aae`; [exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/42660519526) and [release proof](research/evidence/RESPONSIVE-STRATEGY-DETAIL-release-2026-11-09.json). All 26 owner/public assets verified; 25 match byte-for-byte and full committed HTML matches after removing only five exact host metadata tags recorded for each URL. Direct Chrome DevTools passed 22 local and 22 live cases, plus live native keyboard and saved-period checks. The 18-case detailed local matrix, six native mouse/touch cases, data reconciliation and publisher gates passed. Original strategy aggregates and chart files remain unchanged. D-30 is the verified release base/history; its earlier current-release wording below is superseded. The next gate is user review, followed by outlining the logged-in RoboQuant read-only investigation.


Current release, 2026-11-09: D-30 is Published / Awaiting User Verification at `01M704D04PR1NNQ79M9FVAP21D`, source `987a8d92e5d232cac94416b0c59a3f6601183af3`, after [CI success](https://github.com/EricOsas/edgeos/actions/runs/42616944184). [Owner proof](research/evidence/UI-14-19-phone-release-2026-11-09.json) verified 24 assets, 21 unchanged; public verification matched 23 assets byte-for-byte and normalized only five recorded here.now metadata tags from HTML. The [live 30-case matrix](research/evidence/phone-navigation-live-2026-11-09/results.json) passed 30/30. D-29 `01M6ZW5PA9ESRC2PSYZW1MS1XY` is rollback/history; calculations/data remain unchanged.

Published candidate: UI-14/UI-19/UI-05 are Awaiting User Verification under [D-30](DECISIONS.md) and the [phone navigation/density contract](research/PHONE-NAV-DENSITY-2026-11-09.md). PHONE replaces the rail with the five-item bottom bar and More-only overlay; regular tablets retain adaptive rail and Desktop-site retains desktop sidebar. UI-19 safe areas and UI-18 outside-chart dismissal are user verified. UI-21's dynamic range/query redesign and BUILD-01 backend remain future phases.

Release state: final local phone/browser coverage passed 30/30 after the label/keyboard refinements, with a focused 280/320/narrow-desktop amount-fit rerun; private fixtures passed 2/2, D-30 legacy chart regressions 6/6, static/publisher gates, exact-source CI and publication proof passed. The live 30-case production matrix and personal verification remain gates.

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
