# EdgeOS issue index

[GitHub Issues](https://github.com/EricOsas/edgeos/issues) are canonical. TASK-02, UI-18's delivered retained-scrub criterion, UI-04 surfaces and UI-07 warning contrast are user verified. The bounded UI-14/UI-19/UI-05/UI-18/UI-20 candidate is Published / Awaiting User Verification at `01M6ZW5PA9ESRC2PSYZW1MS1XY`, source `c603621`; [release proof](research/evidence/UI-14-19-mobile-release-2026-11-09.json). Owner readback verified all 24 assets, 21 unchanged; only HTML/CSS/JS changed. Local 28 adaptive + two fixture + six legacy chart cases passed; the final production browser matrix passed 28/28 with 0 failures, with [live results and screenshots](research/evidence/mobile-adaptive-live-2026-11-09/results.json). Physical user verification remains pending. Broader UI-18/UI-20 audits and other audits remain queued; earlier acceptance and failed-attempt history remain preserved.

Status labels: backlog, ready, in-progress, blocked, awaiting-user-verification. Priority labels: P0, P1, P2. Read actual issue status before starting work.

| ID | Priority | Current status | Scope/dependency |
|---|---|---|---|
| [GOV-01](https://github.com/EricOsas/edgeos/issues/1) | P0 | Awaiting User Verification | Consolidate instructions, tracker, materials, architecture and safe checks |
| [TASK-02](https://github.com/EricOsas/edgeos/issues/2) | P0 | Closed — User Verified | User physically confirmed the full refinement at `01M6YFCEE7VJ5TQ6EX00DYE41W`, including hold, hover, touch, logos and navigation; chart defect is separate UI-18 |
| [UI-01](https://github.com/EricOsas/edgeos/issues/3) | P1 | Closed — User Verified | User confirmed new equity-high dots on released version; `c73796e` behavior retained |
| [UI-02](https://github.com/EricOsas/edgeos/issues/4) | P1 | Closed — User Verified | User selected Theme sync and confirmed fixed on released version |
| [UI-03](https://github.com/EricOsas/edgeos/issues/5) | P2 | Backlog | Professional icons; researched design-system direction |
| [UI-04](https://github.com/EricOsas/edgeos/issues/6) | P1 | Closed — User Verified | User accepted light page/card/sidebar surfaces at `01M6YRJY253650Y5W6ZKSY16E2` on 2026-11-09 |
| [UI-05](https://github.com/EricOsas/edgeos/issues/7) | P1 | Awaiting User Verification | Published focus outline and pinned-only `3px × 18px` marker; accepted unpinned appearance unchanged; includes former UI-06 |
| [UI-22](https://github.com/EricOsas/edgeos/issues/36) | P2 | Backlog | Reveal only after implemented, user-verified Library redesign; reduced motion/no replay |
| [UI-07](https://github.com/EricOsas/edgeos/issues/8) | P1 | Closed — User Verified | User accepted the released warning title/supporting-text and badge contrast at `01M6ZNS3ZSDJHAY2BKCBT1DBT4` on 2026-11-09 |
| [UI-08](https://github.com/EricOsas/edgeos/issues/9) | P2 | Backlog | System-accent-aware theme; browser-chrome color stays separately queued from TASK-02 |
| [UI-09](https://github.com/EricOsas/edgeos/issues/10) | P1 | Backlog | KPI definitions/Max Drawdown; DATA-01 metric/provenance contracts |
| [UI-10](https://github.com/EricOsas/edgeos/issues/11) | P1 | Backlog | Research, Account / Execution and Strategy Comparison modes; accounts only for execution; DATA-01, UI-21 |
| [UI-11](https://github.com/EricOsas/edgeos/issues/12) | P1 | Backlog | Currency/R/%; USD/EUR/GBP/CHF/CAD/AUD/JPY/NGN; explicit bases/daily change; DATA-01, UI-21 |
| [UI-12](https://github.com/EricOsas/edgeos/issues/13) | P2 | Backlog | Completed-trade detail curves; Results/Chart/Trades/Risk/Prop Firm tabs; LIB-01 |
| [UI-13](https://github.com/EricOsas/edgeos/issues/14) | P1 | Backlog | Narrow desktop layout; researched blueprint, preserve accepted motion |
| [UI-14](https://github.com/EricOsas/edgeos/issues/15) | P1 | Awaiting User Verification | Published dedicated mobile adaptive sidebar; no pin; narrow overlay, wider shift/persistence and mode compatibility |
| [UI-15](https://github.com/EricOsas/edgeos/issues/16) | P2 | Backlog | Pull-to-refresh; native behavior investigation, UI-14 |
| [UI-16](https://github.com/EricOsas/edgeos/issues/17) | P2 | Backlog | Accessible sorting, metrics and data integrity |
| [UI-18](https://github.com/EricOsas/edgeos/issues/18) | P1 | Awaiting User Verification — bounded criterion | Published outside-touch tooltip/marker dismissal; retained scrub accepted; broader audit remains Backlog |
| [UI-19](https://github.com/EricOsas/edgeos/issues/19) | P1 | Awaiting User Verification | Published mobile safe areas/browser viewport and content fit; UI-14 |
| [UI-20](https://github.com/EricOsas/edgeos/issues/20) | P2 | Awaiting User Verification — bounded criterion | Published scrollbar-button/rail-fit correction; broader audit remains Backlog |
| [UI-21](https://github.com/EricOsas/edgeos/issues/21) | P1 | Backlog | Independent overlays, daily Overview/change, same-query trades; strict forward comparison separate; DATA-01 |
| [DISC-01](https://github.com/EricOsas/edgeos/issues/22) | P1 | Awaiting User Verification | Corrected architecture/data review; bounded mobile contract linked, broader protected workflows unverified |
| [DATA-01](https://github.com/EricOsas/edgeos/issues/23) | P0 | Backlog | Separate ledgers, canonical identities, compatible metric/query contracts |
| [DATA-02](https://github.com/EricOsas/edgeos/issues/37) | P1 | Backlog | OHLC Settings/uploads and exact interval replacement; one active broker per platform/instrument interval; later ticks/derived OHLC |
| [INF-01](https://github.com/EricOsas/edgeos/issues/24) | P1 | Backlog | Private GitHub Release-asset bridge/Git manifests; auth/streams; reviewed read path then upload slice |
| [INT-01](https://github.com/EricOsas/edgeos/issues/25) | P1 | Backlog | Native MT5/NT8 imports, attribution, deduplication/reconciliation |
| [INT-02](https://github.com/EricOsas/edgeos/issues/26) | P2 | Backlog | Myfxbook evaluation and history/granularity limits |
| [LIB-01](https://github.com/EricOsas/edgeos/issues/27) | P1 | Backlog | Platform gallery, research without accounts, five detail tabs; verified redesign before UI-22 |
| [ENG-01](https://github.com/EricOsas/edgeos/issues/28) | P1 | Backlog | Uploaded OHLC first; later causal tick-to-OHLC/replay type; no engine edits now |
| [RPT-01](https://github.com/EricOsas/edgeos/issues/29) | P1 | Backlog | Trade analytics, daily Overview change, broker/run provenance and strict forward comparison |
| [AI-01](https://github.com/EricOsas/edgeos/issues/30) | P2 | Backlog | All 17 AI workbench safeguards; human thesis approval |
| [BUILD-01](https://github.com/EricOsas/edgeos/issues/31) | P2 | Backlog | Approved-spec platform code generation and native gates |
| [PORT-01](https://github.com/EricOsas/edgeos/issues/32) | P2 | Backlog | Portfolio/prop modeling; costs, drawdown, dependence and risk limits |
| [OVW-01](https://github.com/EricOsas/edgeos/issues/33) | P2 | Backlog | Overview intelligence/calendar; provenance/freshness |
| [OPS-01](https://github.com/EricOsas/edgeos/issues/34) | P1 | Backlog | Private production hardening, backup/recovery and evidence |
| [DEP-01](https://github.com/EricOsas/edgeos/issues/35) | P1 | Closed / User Verified | Earlier 24-asset release and deployment work explicitly accepted in the final 2026-11-07 continuation |

UI-06 is merged into UI-05; no duplicate issue exists. UI-17 was not specified; no invented task exists. UI-21 is the next available stable UI ID and owns dynamic scope/trade drilldown. TASK-02 retains its original identity and failed-attempt history.

The master roadmap phases are represented by stable future IDs. Research/blueprints do not authorize backend, trading-engine, paid or live-order changes. Current index has 37 canonical issues; DATA-02 was created/read back for the distinct market-data requirement. TASK-02 and UI-18's delivered chart criterion are user verified; UI-18's broader audit remains queued.

Historical batch record: the user accepted UI-18's chart fix and then authorized UI-04/UI-05. The delivered theme/control work is now user verified except UI-05's two bounded active refinements. [Theme report](research/UI-04-05-THEME-REFINEMENT-2026-11-09.md).

Current 2026-11-09 release: UI-14/UI-19, the two UI-05 refinements and bounded UI-18/UI-20 criteria are Published / Awaiting User Verification. [Mobile scope](research/MOBILE-IMPLEMENTATION-SCOPE-2026-11-09.md), [review contract](research/MOBILE-ADAPTIVE-REVIEW-2026-11-09.md), [release proof](research/evidence/UI-14-19-mobile-release-2026-11-09.json) and [Chrome baseline](research/evidence/UI-14-19-mobile-scope-browser-2026-11-09.json). UI-13 compatibility is included; UI-15 and broader UI-18/UI-20 audits remain later work.
