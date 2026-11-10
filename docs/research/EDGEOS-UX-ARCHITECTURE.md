# EdgeOS UX architecture proposal

## Current adaptation scope — 2026-11-10

The [dated plan](ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md) adds authenticated-tour evidence without replacing historical observations below. Review sequence: one source-grounded NQ Library detail, then Home/Overview, Accounts, AI and Charts.

Home is the existing Overview. It keeps concise portfolio KPIs, daily equity/date/unit scope, compact Monitor/Needs Attention and explicit navigation to Library detail. Selected-strategy second activation restores the portfolio; detail Close remains top-right and current chart data/calculations stay unchanged.

Library explains mechanism before asset metadata, removes header asset duplication and gives the native Read more/less control breathing room. UI-14's phone visible label should be Library with full accessible name Strategy Library; retain five items and More behavior. LIB-01 owns detail content/hierarchy, UI-12 only its appropriate layout.

Accounts is an optional read-only native inventory/equity/execution/deployment/reconciliation workspace, separate from account-free research. AI is the thesis/spec/source/approval/validation/research-log workflow with all 17 AI-01 safeguards. Charts have three owners: Overview daily equity, Library genuine OHLC/trade markers, and an optional independent market workbench. A market grid is not an equity chart or a trading ticket.

Saved authenticated catalog and partial market/account/AI controls are observations; provider workflow claims, missing responsive/NQ states and EdgeOS proposals are marked separately. The current chat's authenticated browser is unavailable. No runtime feature, backend, paid operation, account action or new publication follows from this design.

**Preserved earlier record follows.** Its original observations, proposals and release evidence remain dated history.

Historical proposal superseded on 2026-11-07 by [revised directive](../requirements/REVISED-PRODUCT-ARCHITECTURE-2026-11-07.md) and [current Monitor/Library architecture](STRATEGY-MONITOR-AND-LIBRARY-ARCHITECTURE.md). Research/main strategy comparison works without accounts; adaptive sidebar is selected. Preserve observations below; old account-first/drawer recommendations are not current requirements. Revised prototype queued after current review.

**Review candidate, not an approved design or implemented product.** Source: [actual reference audit](PRODUCT-REFERENCE-AUDIT.md), [feature matrix](PRODUCT-FEATURE-MATRIX.md), master §5–9/15. The user is signed in to RoboQuant in the app, but Chrome does not share that authenticated context; protected RoboQuant/report flows remain unverified.

## Visual thesis reflected in local review artifacts

EdgeOS should read as a private evidence workbench: identify source, scope and coverage before interpreting performance. A compact strategy table connects Overview to research and account records; dedicated detail/report views carry depth. Keep current neutral tokens, tight 6px geometry, readable type and tabular numerals. Accent marks focus/selection; red/green carry meaningful outcomes. Empty records remain empty. Desktop and mobile share data/state semantics while using deliberate layouts.

No gradient hero, glowing controls, decorative KPI grids, fake performance, filler copy or framework migration follows from this proposal. Accepted production sidebar/chart motion is frozen; the layout study does not replace it.

Local review artifacts are [Monitor/mobile review](../prototypes/review.html) and its [scope-state check](../prototypes/review-check.html). The prototype's dark canvas/card palette now matches accepted EdgeOS colors. They remain static, local-only proposals: no production Monitor, equity-scope query, Strategy Library, backend, account data or deployment is implemented, and no production file was changed by that palette correction.

## Information architecture

| Area | Primary question | Data/source ownership |
|---|---|---|
| Overview | What does this explicitly selected evidence set show? | Visible ledger/time/unit/scope; chart, totals and matching trades |
| Strategy Monitor | Which strategies/deployments need selection or attention? | Compact strategies by default; account/deployment worklist alternative |
| Accounts | What actually happened on this account? | Execution journal, equity/balance/cash flows, attribution, reconciliation |
| Strategy Library | What is this strategy and which implementations/versions/evidence exist? | Canonical identity, thesis/spec, research and explicit account-history entry points |
| Historical research/reports | What was tested, under which assumptions, with what results? | Immutable research runs, source coverage, validation stage and comparisons |
| Portfolio/prop models | What modeled risk/rule outcome follows from compatible inputs? | Labeled simulations/assumptions; never actual fills or guaranteed payouts |
| Settings/integrations | Which source, access and display contracts apply? | Authentication, account mappings, import/currency/risk preferences |

Platforms are identity/filter context beneath strategies/accounts, rather than duplicate standalone dashboards. This remains a navigation recommendation for review. Builder/AI/backtest/calendar modules follow roadmap gates and are not fabricated menu destinations in the current product.

Vela's observed empty Workspaces menu and Journal signup preview support separating navigation/empty states from protected account data. They do not establish real journaling, broker synchronisation, workspace creation/import or performance workflows.

```mermaid
flowchart LR
  Overview --> Scope[Ledger + time + unit + filters]
  Scope --> Query[Validated scoped result]
  Query --> Curve[Chart / defined measure]
  Query --> Trades[Matching trade records]
  Monitor[Strategy Monitor] --> Scope
  Monitor -->|explicit Open Library| Library[Strategy Library / detail]
  Library --> Research[Research runs / reports]
  Library --> Execution[Account executions]
  Accounts --> Execution
  Research -->|explicit aligned comparison| Compare[Comparison]
  Execution --> Compare
```

## Shared selection and navigation contract

Selection changes evidence scope; navigation changes destination. A Monitor strategy click focuses that strategy in Overview; multiselection uses explicit selection controls. A separate Open Library action navigates to detail. Back restores scope and scroll position. Library implementation/version browsing does not silently mutate Overview; explicit View in Overview does.

Three primary control groups:

1. **Time:** existing named windows/custom interval, with timezone and coverage. Backend uses documented half-open UTC intervals while preserving original source time/session.
2. **Unit:** USD/EUR/GBP/CHF/CAD/AUD/JPY, R, percentage. Unsupported conversion/risk/denominator remains unavailable with the missing prerequisite stated.
3. **Data scope:** Research, Account executions or explicit Compare; strategies/implementations/versions, platforms, accounts/deployments. Active selections remain visible and resettable.

Research mode disables account-only controls with an explanation. Account mode does not silently merge research. Incompatible selected platform/account/strategy combinations stay visible with an error/empty state until corrected; no quiet clearing or inferred implementation. Unattributed executions remain an explicit bucket in account-wide views.

One canonical scope/query identity drives chart, totals and trade-list responses. A filter change cancels or discards stale results and updates all regions atomically. Different measures are labeled: broker equity needs equity observations/marks; trade net P&L needs trades/costs; balance includes cash flows. A reconciliation bridge explains differences rather than changing data to force agreement.

Compare holds two labeled scopes, not one merged ledger. Require instrument/feed/session/time/risk/cost/coverage alignment for interpretation; show mismatches and unavailable metrics. No backend/query engine is implemented in the prototype.

## Desktop/mobile ownership

Shared: canonical identities, scope state, validation, permissions, query and data formatting. Separate presentation: navigation shell, table/detail density, control grouping and view sequencing. This isolates layout debugging without duplicate data engines, routes or a second website.

Desktop keeps dense tables, visible source/scope and explicit detail actions. Mobile moves controls into native disclosures, preserves full identity text, keeps chart/trades in sequence and opens one detail region at a time. Horizontal scrolling belongs to wide data tables, never the whole page.

| Mobile alternative | Benefit | Cost / fit |
|---|---|---|
| Top-down/drawer navigation | Full content width, clear touch targets, ordinary mobile mental model | Adds a navigation open/close step; recommendation for Overview-heavy use |
| Adaptive compact sidebar | Desktop continuity, persistent destinations, faster frequent switching | Consumes narrow width and needs careful labels/safe-area/scroll behavior; viable alternative to test |

Neither alternative is approved. Browser Desktop-site mode remains desktop behavior; ordinary touch mobile is designed separately. Accepted desktop hover/pin/unpin/logo/reduced-motion code is not changed by this study.

## Data and technical gates

DATA-01: canonical entities, immutable source/run/import identities, FX/risk/percentage/curve contracts. INF-01: protected API/storage/auth before private accounts; static here.now alone cannot authorize data access. INT-01: native MT5/NT8 imports, attribution, idempotency/corrections and reconciliation. INT-02: Myfxbook evaluated as supplemental monitoring, not complete history/strategy identity.

UI-10/UI-21 own presentation and shared scope after review; LIB-01 owns dedicated depth; charting retains existing accepted resizing behavior and receives validated data. RPT-01/ENG-01 keep engine/research/native/runtime gates distinct. No raw statements, credentials, proprietary source, paid service or live-order action is introduced here.

UI-01/UI-02 candidate `c73796e0e19e182bf772aab50650180cac113048` is pushed without deployment and still awaits user verification. Latest queued presentation work is UI-04/UI-05 plus curve reveal UI-22 ([issue #36](https://github.com/EricOsas/edgeos/issues/36)); QuantLab's [measured SVG reveal](evidence/quantlab-curve-motion-1440.json) is reference evidence, and no EdgeOS reveal is implemented. This document does not schedule those tasks. Major Monitor/scope/Library/backend work still waits for reviewed direction, explicit approval and truthful data/security contracts. RoboQuant protected-page research requires browser access to the user's authenticated context, not credentials supplied through chat.
