# Strategy Monitor and Library architecture

Revised 2026-11-07 from the corrected and revised user directives. This replaces the account-centric and drawer recommendations in delivery 8668232; that delivery remains in Git history. Implementation of the production Monitor, Library, data service and research engine is deferred.

## Product ownership

| Area | Job | Account required? |
|---|---|---|
| Overview | Select strategies, inspect separate curves and daily changes, compare concise results | No |
| Strategy Monitor | Compact selector/worklist below the Overview curve, with Research, Account / Execution and Strategy Comparison modes | Only for actual execution data |
| Strategy Library | Platform-separated gallery and deep investigation of one implementation/version/run | No |
| Research | Dataset validation, versioned parameters, causal Python runs, OOS/holdout and diagnostics | No |
| Accounts | Read-only native imports/connections, execution attribution and reconciliation | Yes |
| Forward-test comparison | Compare a specific research baseline with mapped actual observations | Both compatible sources required |
| Portfolio / Prop Firm | Explicit allocations and rule-versioned model outcomes | No for research models |

Account monitoring extends research. It never gates research-only visibility, selection, Library access, strategy-to-strategy comparison or research execution. An execution-first user can import and inspect an account without a research run or known strategy; unknown attribution remains visible.

## Three Monitor modes

**Research:** available strategies and research runs, platform/instrument, coverage, validation state and concise metrics. Checkboxes select one or more series. A strategy name opens its Library detail. Missing accounts are irrelevant.

**Account / Execution:** accounts, deployments and actual imported observations. Research runs are optional. Account totals remain account totals; unmatched activity stays in a visible reconciliation worklist. Engine trades never fill an execution-data gap.

**Strategy Comparison:** two or more selected research strategies/runs, their separate curves and comparable statistics. Different strategies do not need account mappings, identical code, or live deployments. Incompatible units/coverage disable the affected comparison with a specific reason. Forward-testing is a separate action with stricter identity, execution and coverage checks.

The mode control sits below the curve. Time and measurement controls are compact pills above it. This replaces the previous large shared evidence-scope form. Selection, mode, dates, units and visible records stay synchronized.

## Detail, context and navigation

Monitor stays compact; Library owns the gallery and deeper Results, Chart, Trades, Risk and Prop Firm tabs. Strategy definition, implementation/version, parameter set, run history, validation and permitted artifacts surround those tabs. Deployment/account information is optional context, never a Library prerequisite.

Use stable identities throughout production: strategy -> implementation -> immutable version -> parameter set -> research run/dataset. Deployment -> account -> execution identities form the execution branch. A repeated strategy name or different platform implementation is not an identity match.

A later prototype may use row indexes as local selection keys inside the unchanged legacy export; they are not production strategy IDs or forward-test mappings. Existing daily values live in data/strategies.json. Revised prototype is queued; no trade-level or account observations are reconstructed.

## Detailed contracts

- [Overview curve, comparison and unit contract](OVERVIEW-EQUITY-CURVE-SCOPE.md).
- [Library, detail, research analytics and validation](STRATEGY-LIBRARY-DESIGN.md).
- [Adaptive mobile sidebar](MOBILE-ADAPTIVE-SIDEBAR.md).
- [Data model and infrastructure](../ARCHITECTURE.md).
- [Roadmap and canonical issue index](../ROADMAP.md).

## Release gates

Review design/prototype first. Production Library implementation is LIB-01; Overview selection/query/curves are UI-21 with UI-10/UI-11. DATA-01, INF-01 and ENG-01 own real data and execution boundaries. Account reconciliation is INT-01. No backend, Python engine or production Library is implemented by this design pass.

UI-22 curve reveal waits for implemented, explicitly user-verified live Library redesign. No reveal implementation occurs in this batch. TASK-02 compact-logo collapse repair stays a separate candidate; accepted expansion and sidebar behavior remain protected.
