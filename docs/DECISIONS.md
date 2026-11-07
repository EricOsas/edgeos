# EdgeOS decisions

Recorded 2026-11-06 from explicit directives and baseline audit. **Required** means user constraint; **proposed** means reviewable recommendation, not approval. Research decisions must reference observed evidence, not inferred product features.

| ID | State | Decision and reason |
|---|---|---|
| D-01 | Required | GitHub `EricOsas/edgeos:main` is permanent record; Issues own execution status. Local workspace is not a competing source of truth. |
| D-02 | Required | Delivered candidates stay open Awaiting User Verification; preserve failures/history on the same issue. TASK-02's latest physical Android result remains unobserved. |
| D-03 | Required | Preserve accepted sidebar/mouse/pin/logo/theme/reduced-motion behavior. Browser-chrome color is a separate queued task, associated with UI-08. |
| D-04 | Required | Research/backtest and account/execution ledgers stay separate. Comparison is explicit and never silently merged. |
| D-05 | Required | Canonical Strategy → Implementation → Version → Deployment → Account → Executions identity. Platform versions and multiple deployments are not inferred from strategy names. |
| D-06 | Required | Three chart control groups: time, currency/R/percentage, data scope. One scope drives chart and matching trades; active scope is visible/resettable. |
| D-07 | Required | USD/EUR/GBP/CHF/CAD/AUD/JPY/NGN; R needs risk basis, percentage needs denominator and currency needs FX provenance. Incompatible aggregation is rejected. |
| D-08 | Required | No invented metrics/trades/curves; daily account summaries cannot substitute for execution history. Existing displayed numbers and data remain unchanged in this pass. |
| D-09 | Required | Monitor selection filters Overview; an explicit separate action opens Library/detail. UI-21 owns chart scope and links expanded UI-10. UI-06 is merged into UI-05; UI-17 is undefined. |
| D-10 | Required | Single `keen-mango-7h4k` production site; no create-site fallback or force-push. Latest 2026-11-07 authorization permits reviewed TASK-02/UI-01/UI-02 publication after publisher/cloud gates, superseding the earlier consolidation/research restriction only for this batch. Other implementations remain queued; CI itself does not deploy. |
| D-11 | Required | Current static host does not provide a complete backend/auth/database/scheduler. Research/data proposals must state their missing dependencies. |
| D-12 | Required | Myfxbook is an evaluated monitoring source, not guaranteed complete strategy attribution/history. Native platform exports and reconciliation are required. |
| D-13 | Required | Tokyo Coil and Gold X9 are MT5-specific; VWAP Pullback is NT8-specific in the directive. Do not fabricate cross-platform implementations. Sigma's no-stop behavior is intentional; oversized one-contract risk means skip. |
| D-14 | Required | AI workbench: thesis first, fact/inference separation, human approval, engine integrity, causal controls, realistic costs, preregistration, holdout protection, robust statistics and honest rejection. |
| D-15 | Required | Revised directive selects adaptive mobile sidebar with shared route/scope/data semantics. Earlier drawer recommendation is superseded; verify later prototype before implementation. |
| D-16 | Required | Monitor modes: Research, Account / Execution, Strategy Comparison. Research/main comparison work without accounts; execution retains account requirements. Earlier deployment-first proposal is superseded. |
| D-17 | Required | Research materials are evidence with review/provenance limits. Two files named deep research reports are prompts; transcript claims and promotional SPY examples are not validation. Metadata-only indexing protects embedded credentials. |
| D-18 | Required | User clarification, 2026-11-07: light-mode page background must be brighter than cards. Collapsed/unpinned and hover-expanded sidebar backgrounds match the page; pinned sidebar background is darker. Selected navigation highlight keeps the same color across these states. UI-04 owns surfaces; UI-05 owns control-state contrast. Existing dark surfaces remain accepted. |
| D-19 | Required | User clarification, 2026-11-07: dark compact `eos` lettering and expanded `os` lettering must be white; light logo colors stay as-is. This narrowly overrides the earlier instruction to freeze all dark-theme colors. Queue in UI-05; preserve logo visibility, positioning and motion. |
| D-20 | Required | UI-22 QuantLab-style reveal waits for implemented, explicitly user-verified Library redesign. Preserve data/reduced motion; no replay during hover/resize/pin/theme changes. Reference evidence retained; no early implementation. |
| D-21 | Required | Main comparison overlays independent strategies/implementations/versions/parameters/runs without accounts. Portfolio aggregation is explicit. Strict research/execution forward comparison separately validates mappings, feed/session, coverage, risk and costs. |
| D-22 | Required | Strategy/Library curves use completed trades; Overview uses daily observations/change in Currency/R/% with explicit bases. Daily exports cannot fabricate trades/risk/capital/FX. Library is platform gallery with Results/Chart/Trades/Risk/Prop Firm tabs. |
| D-23 | Required | One active broker/source per platform/instrument interval. Later uploads expand coverage or replace only declared dates, preserving outside dates/run snapshots; identical content is a no-op. OHLC first; later raw ticks/derived OHLC share source revision and tests select available type. Local CME reference/ICMarkets CFD designation remains source provenance, not interchangeable prices. |
| D-24 | Proposed | Private GitHub Release assets and small Git manifests fit larger-data storage better than 10 GiB free LFS/Here.now Drive. Authenticated server-side [bridge](research/GITHUB-DATA-BRIDGE.md); no backend, credential, Release or upload created. |
| D-25 | Required | Small review batches: update backlog/changelog/evidence, then stop before next task. Current batch is logo candidate plus corrected records/data inventory/storage specification; uploader and prototype redesign queued. |

Open decisions and recommended alternatives belong to DISC-01's focused design document. Do not ask the user technical questions that observation, docs or source investigation can answer.
