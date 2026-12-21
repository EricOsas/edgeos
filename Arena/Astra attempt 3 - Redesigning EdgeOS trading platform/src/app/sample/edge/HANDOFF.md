# EdgeOS sample handoff

This isolated Next.js preview lives at `/sample/edge`. The separate sandbox starter re-exports it at `/`. It does not push to GitHub, modify the upstream web app or publish a replacement. When moving the sample, preserve the `/sample/edge/evidence` route or update its callers.

## Evidence

* [EdgeOS source](https://github.com/EricOsas/edgeos/tree/a0c0e743b9018a1f063a0c57f3ba2229585a841b/data): catalog from strategies.json and strategy-profiles.json, date-bounded curves and 74-point thumbnail selections; rows from strategy-trades.json. Order is fixed within this snapshot. All 29 final cumulative values reconcile to headline results. All 14 row-backed exports reconcile to the nearest cent. Other implementations have no constructed trades. Accounts are a masked subset of the November 24 snapshot, not current balances. Do not assume a connection between an account, preset and audited activity.
* [Portfolio Research](https://github.com/EricOsas/Portfolio-Research/tree/66f8e570e3819b74e0666ecefa14c45a839580e7): all ten MT5 stage manifests in set-files, Tradeify README settings, plus the separate December 6 week-one audit. Check the snapshot against current firm rules. Links to private upstream sources may require access later.
* Daily cumulative net results use exported sizing. Time windows zoom without resetting equity. A trade-close loss episode and a daily drawdown can differ. Sequence simulation is a deterministic 1,000-permutation sensitivity exercise, not a forecast. No order or broker endpoints exist.

## Operating limits

Keep the preview private. Masked financial data is still sensitive and shipped with this sample. Saved drafts, cases, books and self-reported deployments use local browser storage. Export them before clearing site data. No credentials belong in notes. Do not replace the snapshots without stable identity migration. AI is off by default. A private server with OPENAI_API_KEY and optional OPENAI_MODEL can request a review using the Responses API. Do not enable it on a public deployment without authentication and persistent per-owner usage controls. No generated content is verified evidence.

## Issue triage

Read-only mapping of open issue titles at review. Original backlog, user report ledger and append-only product journal remain authoritative. These are sample recommendations, not acceptance or closure. Prioritize #24, #34 and #23 before external access; #25, #45 and #28 before comparing or generating new results.

* [#70 [BOOK-01] Deployment Book Analytics — scope and reconcile with validation/live standards](https://github.com/EricOsas/edgeos/issues/70) — Keep: book sizing and a manual log exist, not deployment analytics.
* [#69 [AI-05] Claude integration and managed MCP/plugin/skill catalogue](https://github.com/EricOsas/edgeos/issues/69) — Defer: no external plugin runtime or Claude access.
* [#68 [UI-26] Keep mobile bottom navigation visible beneath the open sidebar](https://github.com/EricOsas/edgeos/issues/68) — Superseded here: mobile uses one horizontal navigation bar, not overlapping drawers.
* [#67 [UI-25] Strategy equity-chart controls, synchronized return/drawdown interaction and Overview drawdown](https://github.com/EricOsas/edgeos/issues/67) — Partial: coupled hover values, time windows and a drawdown toggle. No brush selection.
* [#66 [FAIL-01] Strategy Failure Analysis and diagnosis report](https://github.com/EricOsas/edgeos/issues/66) — Keep: drawdown episodes do not diagnose why a strategy failed.
* [#65 [BRAND-01] Remove external reference naming from shipped product and runtime](https://github.com/EricOsas/edgeos/issues/65) — Review: product uses EdgeOS branding; source and platform names remain where factual.
* [#64 [UI-24] Consistent startup/sidebar wordmark and refined fill animation](https://github.com/EricOsas/edgeos/issues/64) — Adapt: shared vector wordmark, no startup screen.
* [#63 [UI-23] Responsive charts, tables and monthly heatmap fit policy](https://github.com/EricOsas/edgeos/issues/63) — Partial: responsive charts and scrolling tables; heatmap still open.
* [#62 [AI-04] Full on-site AI agent harness and task automation runtime](https://github.com/EricOsas/edgeos/issues/62) — Defer: single-request review only; no autonomous tasks.
* [#61 [AI-03] Optional dual-loop model audit and revision workflow](https://github.com/EricOsas/edgeos/issues/61) — Defer until structured reviews and approval history exist.
* [#60 [AI-02] Multi-provider connections, credential pools and model-combo router](https://github.com/EricOsas/edgeos/issues/60) — Keep: optional single-provider server adapter only.
* [#59 [LIVE-01] Account-specific live strategy shortlist and eligibility view](https://github.com/EricOsas/edgeos/issues/59) — Keep: no live eligibility inference from backtest profit.
* [#57 [VM-01] VideoMind strategy reconstruction, evidence parity and independent validation](https://github.com/EricOsas/edgeos/issues/57) — Defer until source permissions and validation infrastructure exist.
* [#56 [DATA-04] IC Markets + MetaQuotes CFD history and NinjaTrader CME data consolidation](https://github.com/EricOsas/edgeos/issues/56) — Keep: never merge indices across providers by symbol similarity.
* [#49 [CHART-01] Interactive strategy price chart bound to recorded backtest evidence](https://github.com/EricOsas/edgeos/issues/49) — Blocked: need exact price, time, feed and configuration linkage.
* [#48 [DATA-03] Automated market-data ingestion: Dukascopy CFD updates, NT8 CME export, and source-preserving storage](https://github.com/EricOsas/edgeos/issues/48) — Keep: no automated ingestion in the snapshot.
* [#46 [WEB-01] Modern-web Baseline quality gates and recorded semantic/CSP gaps](https://github.com/EricOsas/edgeos/issues/46) — Keep: establish CSP, accessibility and browser baseline before publication.
* [#45 [PLAT-01] Platform portability contract and five-level verification hierarchy (NT8/MT5/Python)](https://github.com/EricOsas/edgeos/issues/45) — Keep: paired names link implementations, not proof of parity.
* [#39 [CTX-02] Project-isolated shared continuity and verified graph health](https://github.com/EricOsas/edgeos/issues/39) — Separate developer tooling; no runtime dependency.
* [#37 [DATA-02] Market-data Settings, uploads and broker-scoped interval replacement](https://github.com/EricOsas/edgeos/issues/37) — Keep after provider identity and replacement audit model.
* [#36 [UI-22] Progressive-scale equity-curve reveal across Overview and detail surfaces](https://github.com/EricOsas/edgeos/issues/36) — Adapt: reveal layout, never distort or interpolate recorded history.
* [#34 [OPS-01] Production hardening, privacy, backup and operational evidence](https://github.com/EricOsas/edgeos/issues/34) — Release gate: private storage, authorization, backups and AI quotas.
* [#33 [OVW-01] Overview intelligence and Economic Calendar blueprint](https://github.com/EricOsas/edgeos/issues/33) — Partial: implementation monitor and metrics, no calendar.
* [#32 [PORT-01] Portfolio Lab and Prop Firm Simulator blueprint](https://github.com/EricOsas/edgeos/issues/32) — Partial: preset sizing and budget check, not a rules simulator.
* [#31 [BUILD-01] Strategy Builder and code-generation workflow](https://github.com/EricOsas/edgeos/issues/31) — Partial: editable revisions with export, no compilation or code execution.
* [#30 [AI-01] Structured AI Research Workbench with human thesis gates](https://github.com/EricOsas/edgeos/issues/30) — Partial: case records and optional thesis review, no multi-step approval workflow.
* [#29 [RPT-01] Backtest reporting and research-versus-execution comparison](https://github.com/EricOsas/edgeos/issues/29) — Partial: exports and historical inspection. No automatic execution attribution.
* [#28 [ENG-01] Python research/backtesting engine contracts and validation blueprint](https://github.com/EricOsas/edgeos/issues/28) — Keep: engine and native validation needed before optimization.
* [#27 [LIB-01] Dedicated Strategy Library and strategy-detail product](https://github.com/EricOsas/edgeos/issues/27) — Partial: library, paired implementations, detail, risk and drilldown. Version graph still open.
* [#25 [INT-01] Native MT5/NT8 import, attribution and reconciliation](https://github.com/EricOsas/edgeos/issues/25) — Keep: reading previously parsed records is not native import.
* [#24 [INF-01] Private data foundation, authentication and scheduled processing blueprint](https://github.com/EricOsas/edgeos/issues/24) — Release gate: authentication, account isolation and sync jobs.
* [#23 [DATA-01] Canonical research and execution ledgers, scope and metric contracts](https://github.com/EricOsas/edgeos/issues/23) — Keep: replace snapshot indexes with persistent version and run IDs before refresh.
* [#22 [DISC-01] Inspect product references and propose EdgeOS UX/data architecture](https://github.com/EricOsas/edgeos/issues/22) — Revisit with owner after sample evaluation.
* [#21 [UI-21] Overview equity scope and matching trade drilldown](https://github.com/EricOsas/edgeos/issues/21) — Partial: strategy drilldown; chart time windows do not filter trades.
* [#18 [UI-18] General button and pointer interaction audit](https://github.com/EricOsas/edgeos/issues/18) — Keep browser, keyboard and touch testing as regression gates.
* [#16 [UI-15] Mobile pull-to-refresh](https://github.com/EricOsas/edgeos/issues/16) — Defer: refreshing a static export does not fetch new broker evidence.
* [#15 [UI-14] Dedicated mobile navigation and layout architecture](https://github.com/EricOsas/edgeos/issues/15) — Adapt: scrollable workspace navigation instead of drawers.
* [#12 [UI-11] Display controls](https://github.com/EricOsas/edgeos/issues/12) — Keep: preferences and density controls.
* [#11 [UI-10] Strategy Monitor expansion](https://github.com/EricOsas/edgeos/issues/11) — Partial: select from monitor or browse the entire library.
* [#10 [UI-09] KPI definitions and Max Drawdown information](https://github.com/EricOsas/edgeos/issues/10) — Partial: KPI hints, source notes and a drawdown view.
* [#9 [UI-08] Adaptive system-accent-aware theme](https://github.com/EricOsas/edgeos/issues/9) — Defer: light theme only.
* [#5 [UI-03] Professional icon redesign](https://github.com/EricOsas/edgeos/issues/5) — Review: bundled licensed icon set with custom brand mark.
