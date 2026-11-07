# EdgeOS roadmap

Authority: [revised directive](requirements/REVISED-PRODUCT-ARCHITECTURE-2026-11-07.md), later [decisions](DECISIONS.md), then preserved [master](requirements/MASTER-DIRECTIVE-2026-11-06.md). Tracker: [GitHub Issues](https://github.com/EricOsas/edgeos/issues), indexed in [BACKLOG](BACKLOG.md). Audit baseline: `74bb8fb` on 2026-11-06. No phase is accepted by an agent's completion claim.

| Order | Phase | Primary IDs | Entry/exit gate |
|---|---|---|---|
| 0 | GitHub governance and consolidation | GOV-01, DEP-01 | Reviewed-fix publication delivered at source `311a957` / version `01M6VA4ND2T2G32S8TWSGA26T6`; final evidence/coordination sync and deployment-work user acceptance remain |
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

Reviewed-fix publication batch delivered: source `311a95711987082e154ce655fcb7418ba4fc6696`, version `01M6VA4ND2T2G32S8TWSGA26T6`. UI-01/UI-02 and TASK-02's Desktop-mode logo compression are user accepted; TASK-02's physical Android Chrome touch-dismissal remains unverified. DEP-01 is delivered/awaiting user verification. Current batch reconciles release evidence and coordination only; no deployment. Return the signed report here for manual user relay and await the entire forwarded directive. Uploader, bridge implementation, tick conversion, revised prototype, Library, engines, UI-04/UI-05 and UI-22 remain separate tasks.

Research/strategy comparison needs no accounts. Adaptive mobile sidebar is selected; verify its later prototype before implementation. UI-04/UI-05 remain a focused theme pair. UI-22 waits for implemented, explicitly user-verified Library redesign. Every next slice has its own review checkpoint; no second website.
