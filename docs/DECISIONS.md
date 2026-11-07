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
| D-07 | Required | USD/EUR/GBP/CHF/CAD/AUD/JPY; R needs risk basis, percentage needs denominator and currency needs FX provenance. Incompatible aggregation is rejected. |
| D-08 | Required | No invented metrics/trades/curves; daily account summaries cannot substitute for execution history. Existing displayed numbers and data remain unchanged in this pass. |
| D-09 | Required | Monitor selection filters Overview; an explicit separate action opens Library/detail. UI-21 owns chart scope and links expanded UI-10. UI-06 is merged into UI-05; UI-17 is undefined. |
| D-10 | Required | Single `keen-mango-7h4k` production site; no consolidation/research deployment, create-site fallback or force-push. CI deployment remains blocked until secure/reproducible release gates exist. |
| D-11 | Required | Current static host does not provide a complete backend/auth/database/scheduler. Research/data proposals must state their missing dependencies. |
| D-12 | Required | Myfxbook is an evaluated monitoring source, not guaranteed complete strategy attribution/history. Native platform exports and reconciliation are required. |
| D-13 | Required | Tokyo Coil and Gold X9 are MT5-specific; VWAP Pullback is NT8-specific in the directive. Do not fabricate cross-platform implementations. Sigma's no-stop behavior is intentional; oversized one-contract risk means skip. |
| D-14 | Required | AI workbench: thesis first, fact/inference separation, human approval, engine integrity, causal controls, realistic costs, preregistration, holdout protection, robust statistics and honest rejection. |
| D-15 | Proposed | Share route/scope/data semantics across desktop and mobile while designing distinct navigation/layout presentations. Compare drawer/top-down and adaptive sidebar before user selects direction. Separate sites would duplicate fixes and state ownership. |
| D-16 | Proposed | Start Monitor with a compact strategy table and explicit platform/account grouping; compare a deployment-first view in DISC-01. No final expanded-view model is approved. |
| D-17 | Required | Research materials are evidence with review/provenance limits. Two files named deep research reports are prompts; transcript claims and promotional SPY examples are not validation. Metadata-only indexing protects embedded credentials. |
| D-18 | Required | User clarification, 2026-11-07: light-mode page background must be brighter than cards. Collapsed/unpinned and hover-expanded sidebar backgrounds match the page; pinned sidebar background is darker. Selected navigation highlight keeps the same color across these states. UI-04 owns surfaces; UI-05 owns control-state contrast. Existing dark surfaces remain accepted. |
| D-19 | Required | User clarification, 2026-11-07: dark compact `eos` lettering and expanded `os` lettering must be white; light logo colors stay as-is. This narrowly overrides the earlier instruction to freeze all dark-theme colors. Queue in UI-05; preserve logo visibility, positioning and motion. |
| D-20 | Required | User requested QuantLab-style load reveal for every EdgeOS equity curve. UI-22 queues reference motion/timing capture and all canvas/SVG/report-image surfaces; preserve data and reduced motion, avoid replay during hover/resize/pin/theme changes. No reveal implementation or deployment in this consolidation pass. |

Open decisions and recommended alternatives belong to DISC-01's focused design document. Do not ask the user technical questions that observation, docs or source investigation can answer.
