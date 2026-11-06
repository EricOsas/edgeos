# EdgeOS roadmap

Authority: [master directive](requirements/MASTER-DIRECTIVE-2026-11-06.md). Tracker: [GitHub Issues](https://github.com/EricOsas/edgeos/issues), indexed in [BACKLOG](BACKLOG.md). Audit baseline: `74bb8fb` on 2026-11-06. No phase is accepted by an agent's completion claim.

| Order | Phase | Primary IDs | Entry/exit gate |
|---|---|---|---|
| 0 | GitHub governance and consolidation | GOV-01, DEP-01 | Consistent records, complete issue index, materials register, safe CI/workflow proof or explicit blockers; no deployment |
| 1 | Focused UI stabilization | TASK-02, UI-01–05, UI-07–09, UI-13–20 | Preserve accepted behavior; one/two scoped issues; observed browser evidence and user verification |
| 2 | Product-reference research and UX architecture | DISC-01 | Actual reference-page interactions, evidence/limits, scope/IA alternatives, reviewable prototypes |
| 3 | Design system and module blueprints | DISC-01, UI-03–05, UI-10–14, UI-21, LIB-01 | User reviews major design direction before implementation |
| 4 | Secure dynamic data foundation | DATA-01, INF-01 | Separate ledgers, identity/provenance, compatible metric contracts, protected storage/auth |
| 5 | Account monitoring and platform synchronization | INT-01, INT-02, UI-10, UI-21 | Native attribution, idempotent imports/reconciliation; explicit API/history limits |
| 6 | Strategy Library and detail system | LIB-01, UI-12 | Canonical strategy/implementation/version pages and explicit research/account views |
| 7 | Python research and backtesting engine | ENG-01 | Causal, reproducible contracts and source/native validation; holdout protection |
| 8 | Backtest reporting and comparison | RPT-01 | Provenance, costs, coverage and separate research/actual comparisons |
| 9 | AI Research Workbench | AI-01 | Human-approved thesis, structured research, falsification and rejection gates |
| 10 | Strategy Builder/code generation | BUILD-01 | Approved specifications, platform contracts, native validation; no automatic live deployment |
| 11 | Portfolio Lab and Prop Firm Simulator | PORT-01 | Compatible inputs, realistic rules/costs, dependence-aware risk and labeled model outcomes |
| 12 | Overview intelligence and Economic Calendar | OVW-01 | Actual data/event sources, freshness and honest uncertainty |
| 13 | Production hardening | OPS-01, DEP-01 | Privacy, backup/recovery, observability, release/rollback proof |

Current work is GOV-01 followed by DISC-01 preparation and research. Major feature implementation is outside this pass. UI-01 and UI-02 are independently defined corrections and need not wait for DISC-01.

Overview scope/Monitor design proceeds alongside data/account architecture. Real account functionality cannot be bolted onto the current daily research aggregates. Mobile navigation and narrow-desktop corrections remain separately queued; neither needs a second website.
