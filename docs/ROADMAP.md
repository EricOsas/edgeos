# EdgeOS roadmap

Current user verification, 2026-11-09: all delivered UI-05/UI-07 changes at `01M6ZNS3ZSDJHAY2BKCBT1DBT4` are accepted except the pin-button keyboard focus outline clipping at the top. UI-07 is closed/user verified; UI-05 remains ready only for that bounded defect. The user explicitly defers its fix to the next authorized batch; no standalone implementation or release now. Include it when defining that batch's acceptance checks. The saved [mobile scope](research/MOBILE-IMPLEMENTATION-SCOPE-2026-11-09.md) remains available for the proposed UI-14/UI-19 batch after revised-prototype review. [Follow-up record](research/UI-05-07-CONTROL-FOLLOWUP-2026-11-09.md).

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

The user accepted UI-18's published Overview touch-scrubbing criterion on 2026-11-09 and authorized the next batch. The delivered criterion is Closed / User Verified; UI-18's broader audit remains queued. TASK-02, UI-01/UI-02 and DEP-01 remain user verified. UI-04/UI-05 is published at `01M6YRJY253650Y5W6ZKSY16E2` and awaits user verification. [Theme report](research/UI-04-05-THEME-REFINEMENT-2026-11-09.md). Preserve accepted chart/sidebar behavior, follow production-first checks and stop for verification after this pair. Other roadmap issues remain separate tasks.

Research/strategy comparison needs no accounts. Adaptive mobile sidebar is selected; verify its later prototype before implementation. UI-04/UI-05 remain a focused theme pair. UI-22 waits for implemented, explicitly user-verified Library redesign. Every next slice has its own review checkpoint; no second website.

Mobile scoping is now prepared at the user's request: [UI-14/UI-19 proposal](research/MOBILE-IMPLEMENTATION-SCOPE-2026-11-09.md). No mobile implementation or release starts from this document. The current theme release remains awaiting morning live verification; the revised mobile prototype must resolve presentation-mode/persistence details before implementation.
