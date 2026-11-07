# EdgeOS issue index

[GitHub Issues](https://github.com/EricOsas/edgeos/issues) are canonical. This index preserves stable IDs, intent and dependencies; issue bodies contain full acceptance criteria copied from the master. Baseline audit found no pre-existing issues/closures. UI-01/UI-02 now have explicit user acceptance. TASK-02's accepted logo sub-behavior does not close its outstanding physical Android touch-dismissal criterion.

Status labels: backlog, ready, in-progress, blocked, awaiting-user-verification. Priority labels: P0, P1, P2. Read actual issue status before starting work.

| ID | Priority | Current status | Scope/dependency |
|---|---|---|---|
| [GOV-01](https://github.com/EricOsas/edgeos/issues/1) | P0 | Awaiting User Verification | Consolidate instructions, tracker, materials, architecture and safe checks |
| [TASK-02](https://github.com/EricOsas/edgeos/issues/2) | P0 | Awaiting User Verification | Mobile Desktop-mode logo compression accepted on `01M6VA4ND2T2G32S8TWSGA26T6`; physical Android Chrome touch-dismissal remains unverified |
| [UI-01](https://github.com/EricOsas/edgeos/issues/3) | P1 | Closed — User Verified | User confirmed new equity-high dots on released version; `c73796e` behavior retained |
| [UI-02](https://github.com/EricOsas/edgeos/issues/4) | P1 | Closed — User Verified | User selected Theme sync and confirmed fixed on released version |
| [UI-03](https://github.com/EricOsas/edgeos/issues/5) | P2 | Backlog | Professional icons; researched design-system direction |
| [UI-04](https://github.com/EricOsas/edgeos/issues/6) | P1 | Backlog | Light page brighter than cards; pinned sidebar darker, collapsed/hover sidebar matches page; preserve dark surfaces |
| [UI-05](https://github.com/EricOsas/edgeos/issues/7) | P1 | Backlog | Light controls and constant selected-nav highlight across sidebar states; dark compact eos/expanded os text white; includes former UI-06 |
| [UI-22](https://github.com/EricOsas/edgeos/issues/36) | P2 | Backlog | Reveal only after implemented, user-verified Library redesign; reduced motion/no replay |
| [UI-07](https://github.com/EricOsas/edgeos/issues/8) | P1 | Backlog | Needs Attention whole-row contrast and readable controls |
| [UI-08](https://github.com/EricOsas/edgeos/issues/9) | P2 | Backlog | System-accent-aware theme; browser-chrome color stays separately queued from TASK-02 |
| [UI-09](https://github.com/EricOsas/edgeos/issues/10) | P1 | Backlog | KPI definitions/Max Drawdown; DATA-01 metric/provenance contracts |
| [UI-10](https://github.com/EricOsas/edgeos/issues/11) | P1 | Backlog | Research, Account / Execution and Strategy Comparison modes; accounts only for execution; DATA-01, UI-21 |
| [UI-11](https://github.com/EricOsas/edgeos/issues/12) | P1 | Backlog | Currency/R/%; USD/EUR/GBP/CHF/CAD/AUD/JPY/NGN; explicit bases/daily change; DATA-01, UI-21 |
| [UI-12](https://github.com/EricOsas/edgeos/issues/13) | P2 | Backlog | Completed-trade detail curves; Results/Chart/Trades/Risk/Prop Firm tabs; LIB-01 |
| [UI-13](https://github.com/EricOsas/edgeos/issues/14) | P1 | Backlog | Narrow desktop layout; researched blueprint, preserve accepted motion |
| [UI-14](https://github.com/EricOsas/edgeos/issues/15) | P1 | Backlog | Selected adaptive sidebar; touch, keyboard and dismissal proof; revised prototype pending |
| [UI-15](https://github.com/EricOsas/edgeos/issues/16) | P2 | Backlog | Pull-to-refresh; native behavior investigation, UI-14 |
| [UI-16](https://github.com/EricOsas/edgeos/issues/17) | P2 | Backlog | Accessible sorting, metrics and data integrity |
| [UI-18](https://github.com/EricOsas/edgeos/issues/18) | P1 | Backlog | General button/pointer audit; preserve accepted TASK-02 mouse behavior |
| [UI-19](https://github.com/EricOsas/edgeos/issues/19) | P1 | Backlog | Mobile safe areas/browser viewport; UI-14 |
| [UI-20](https://github.com/EricOsas/edgeos/issues/20) | P2 | Backlog | Mobile Desktop-site scrollbar usability; UI-14/UI-19, physical Android |
| [UI-21](https://github.com/EricOsas/edgeos/issues/21) | P1 | Backlog | Independent overlays, daily Overview/change, same-query trades; strict forward comparison separate; DATA-01 |
| [DISC-01](https://github.com/EricOsas/edgeos/issues/22) | P1 | Awaiting User Verification | Corrected architecture/data review; old prototype superseded, revised prototype next batch; protected workflows unverified |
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
| [DEP-01](https://github.com/EricOsas/edgeos/issues/35) | P1 | Awaiting User Verification | Delivered 24-asset existing-site release, 120-record cloud archive and 28 publisher gates; exact owner version/manifest evidence reconciled; deployment-work user acceptance pending |

UI-06 is merged into UI-05; no duplicate issue exists. UI-17 was not specified; no invented task exists. UI-21 is the next available stable UI ID and owns dynamic scope/trade drilldown. TASK-02 retains its original identity and failed-attempt history.

The master roadmap phases are represented by stable future IDs. Research/blueprints do not authorize backend, trading-engine, paid or live-order changes. Current index has 37 canonical issues; DATA-02 was created/read back for the distinct market-data requirement. No issue closes in this batch.

Current batch ends at review after logo proof, dataset/storage design and record updates. Revised prototype, theme pair, bridge and uploads remain separate queued slices; do not start them automatically.
