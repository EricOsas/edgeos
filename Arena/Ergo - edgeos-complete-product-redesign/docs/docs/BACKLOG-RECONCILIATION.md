# Backlog and issue reconciliation

Original records are preserved at [EricOsas/edgeos issues](https://github.com/EricOsas/edgeos/issues). This report classifies relevant items from the perspective of the rebuild. It does not edit or close any upstream issue.

Baseline inspected: `a51a90b139f27ab1b9ba45ffed137373dcdc667f` (21 Dec 2026), including 71 issues returned by the public API.

## Addressed by this implementation

| Issue | Classification | Notes |
|---|---|---|
| #27 LIB-01 | Satisfied | Canonical Library, filters, sorting, comparison and detail routes. |
| #49 CHART-01 | Partially addressed | Genuine OHLC and exact markers exist for 14 exports. Full archive and deeper chart interaction remain. |
| #52 Strategy detail / Research / Library / Accounts | Satisfied in new architecture | Rebuilt as shared routes rather than a port of the old runtime. |
| #67 UI-25 | Partially addressed | Equity/drawdown views and range controls exist. Synchronized cross-chart interaction can be extended. |
| #63 UI-23 | Partially addressed | Responsive SVG charts, tables and overflow policies are implemented; visual QA is recorded. |
| #9 UI-08 | Satisfied | System-aware theme, semantic accents and per-page themes. |
| #4 UI-02 | Satisfied | Pre-paint theme initialization and synchronized tokens. |
| #6 UI-04 | Satisfied | Light and dark foundations use deliberate surface separation. |
| #17 UI-16 | Satisfied | Library sorting is implemented. |
| #21 UI-21 | Partially addressed | Overview monitor drills into strategy detail. A matching trade drilldown remains. |
| #11 UI-10 | Partially addressed | Monitor has selection, basis and ranges; multi-series monitoring can be expanded. |
| #18 UI-18 | Partially addressed | Buttons and controls are functional; a full interaction audit remains a release gate. |
| #46 WEB-01 | Partially addressed | Semantic markup, focus states and reduced motion are present. CSP and baseline reporting remain. |
| #12 UI-11 | Satisfied | Display controls live in Settings. |
| #10 UI-09 | Partially addressed | KPI definitions and caveats are shown. A dedicated Max Drawdown explanation can be added. |

## Still relevant — proposed implementation order

### P0: data and engine contracts

- **#23 DATA-01** — canonical research and execution ledgers. Required before comparing backtest, demo and broker activity at scale.
- **#28 ENG-01** — Python research/backtesting contracts. The current book model is deliberately not presented as a replay engine.
- **#45 PLAT-01** — NT8/MT5/Python portability and verification hierarchy.
- **#29 RPT-01** — research-versus-execution comparison with explicit evidence types.

### P1: product depth

- **#49 CHART-01** — full-archive chart loading, zoom/pan, trade navigation and synchronized return/drawdown interaction.
- **#32 PORT-01** — Portfolio Lab and prop-firm simulator, including actual lot/micro sizing and the validated block-bootstrap methodology.
- **#31 BUILD-01** — deterministic strategy specification, code generation and native parity checks.
- **#30 AI-01** — structured AI research workbench with human thesis gates.
- **#66 FAIL-01** — strategy failure analysis and diagnosis reports.
- **#25 INT-01 / #59 LIVE-01** — native imports, attribution and account-specific live eligibility.
- **#56 DATA-04 / #48 DATA-03 / #37 DATA-02** — source-preserving ingestion, uploads and broker-scoped replacement.
- **#24 INF-01 / #34 OPS-01** — private data foundation, authentication, backups and operational evidence. Required before multi-user use.

### P2: controlled AI and integrations

- **#69 AI-05**, **#62 AI-04**, **#61 AI-03**, **#60 AI-02** — provider connections, audit loops and managed agent runtime. These should follow deterministic research contracts, not precede them.
- **#57 VM-01** — VideoMind reconstruction with independent parity checks.
- **#33 OVW-01** — Overview intelligence and economic calendar only where a verified data source exists.
- **#70 BOOK-01** — deployment book analytics reconciled with live and validation standards.

## Redundant, superseded or deferred

- **#64 UI-24**, **#68 UI-26**, **#15 UI-14**, **#2 UI-02/TASK-02** — superseded by the new responsive shell and mobile drawer. Reopen only if device testing finds a specific defect.
- **#36 UI-22** — progressive chart reveal is deferred; it adds motion without improving evidence comprehension.
- **#65 BRAND-01** — addressed in the new UI by using product-specific naming. Upstream references remain only in documentation and source links.
- **#16 UI-15** — pull-to-refresh is deferred. Explicit refresh actions are preferable for evidence snapshots with visible timestamps.
- **#5 UI-03** — the new interface uses a consistent Lucide icon system and an original EdgeOS mark. A bespoke icon set is optional.
- **#22 DISC-01**, **#39 CTX-02** — process/governance items. They remain useful upstream but are not website runtime features.
- **#71 QA-01** — source-sandbox check is specific to the old static implementation; this build uses route and API smoke tests instead.

## Proposed next backlog slice

1. Add authenticated workspaces and server-side authorization before storing private account or research data.
2. Implement a Python research service contract with reproducible dataset manifests and result hashes.
3. Extend candle delivery to the full multi-year archive with range loading and trade-to-chart navigation.
4. Add broker-specific lot/micro sizing and a verified prop-firm simulation runner.
5. Add native import reconciliation and explicit backtest/demo/live evidence comparison.
6. Only then connect an AI provider behind the existing structured research gates.
