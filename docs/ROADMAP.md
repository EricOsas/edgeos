# EdgeOS roadmap

Current authorized implementation, 2026-11-09: UI-14/UI-19, two UI-05 carry-overs, one bounded UI-18 criterion and one bounded UI-20/rail-fit criterion are in progress for a gated release to the existing site. UI-05 owns the complete pin-button focus outline and the pinned-only `3px × 18px` centered rounded selection marker; the collapsed/unpinned comparison remains a private specimen. UI-18 retains details after normal lift, then dismisses both tooltip and marker on a later touch outside the equity chart; an inside tap still selects. UI-20 hides only forced WebKit scrollbar buttons, retains native tracks/thumbs, uses a `6px` rail track and centers collapsed links in `34px` boxes at the logo's `10px` left alignment, excluding drag so labels still expand normally. Broader UI-18/UI-20 audits remain queued; calculations/data remain unchanged. Dedicated mobile has no pin. After mobile classification, viewport width below `600px` uses overlay/collapse-on-destination behavior; `600px` and above shifts content and stays open until dismissal, resetting on reload. Content fit uses container queries. Preserve 980px Chrome Desktop-site and narrow desktop behavior. Production remains `01M6ZNS3ZSDJHAY2BKCBT1DBT4` until release gates pass. [Review contract](research/MOBILE-ADAPTIVE-REVIEW-2026-11-09.md).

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

Research/strategy comparison needs no accounts. Adaptive mobile implementation is the active bounded batch described above. UI-22 waits for implemented, explicitly user-verified Library redesign. Every next slice has its own review checkpoint; no second website.

Historical scope record: the [UI-14/UI-19 proposal](research/MOBILE-IMPLEMENTATION-SCOPE-2026-11-09.md) originally required revised-prototype review before implementation. The later user directive explicitly authorized the bounded live candidate; [current review contract](research/MOBILE-ADAPTIVE-REVIEW-2026-11-09.md).
