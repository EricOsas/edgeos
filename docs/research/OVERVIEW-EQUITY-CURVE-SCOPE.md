# Overview equity curve, selection and comparison contract

Revised 2026-11-07. Latest user requirement: Overview observations are daily; every strategy curve observation, including Library previews when available, is a completed trade. Daily changes follow the selected Currency / R / % measurement. Account data is optional for research and strategy comparison.

## Selection owns the view

A production selection identifies domain, immutable result/run IDs or execution/import IDs, implementation/version/parameters, platform, instrument, interval, timezone/session, coverage, equity basis and display unit. Research selections do not require deployment/account IDs. Execution selections may have no strategy mapping. Separate query identities are retained for the two sides of a forward-test comparison.

The same selection and result revision drive curve, legend, metrics and matching trades. A unit change changes presentation only when its basis exists. A time-range change retains the preceding observation needed for the first daily delta; it never invents a new starting balance. Empty selections, incompatible units, missing records and stale sources remain explicit states.

## Separate curves are the default

Selecting multiple strategies produces one labelled series per strategy/run. It does not sum their equity, balances or dollar P&L. Each retains platform, instrument, capital/risk basis, costs and coverage. Native-currency overlays are descriptive and must identify differing position/risk sizes; normalised comparisons require valid denominators.

Portfolio aggregation is a different query with recorded allocations, initial capital, sizing/rebalancing, instrument specifications and FX policy. Build portfolio equity from allocated trades/exposures; do not sum percentages, R values or raw differently-sized curves. Portfolio implementation belongs to PORT-01.

## Granularity and daily changes

| View/unit | Observation and change | Required basis |
|---|---|---|
| Overview, Currency | Daily close of declared equity basis; change is current minus preceding close, adjusted for external flows in account equity | Currency, equity/cashflow records, session boundary |
| Overview, R | Daily cumulative sum of completed-trade net R; daily change is the sum of recorded net trade R closed that day | Original recorded trade risk amount/method and net P&L |
| Overview, % | Cumulative return with a declared denominator/method; daily change is the difference in displayed cumulative return, labelled percentage points | Recorded capital/allocation and cashflow-aware return method |
| Strategy, Currency | Initial baseline plus one point per completed trade in close-time/stable-ID order | Full closed-trade records, net fees/costs and baseline |
| Strategy, R | One point per completed trade's cumulative recorded net R | Recorded original risk basis |
| Strategy, % | One point per completed trade's cumulative return under the declared capital policy | Recorded capital/return policy |

For a fixed research allocation B, percentage curve is 100 * cumulative net P&L / B. Its daily difference is percentage points; daily return as a percent of preceding equity is a different statistic and must be named separately. Flow-adjusted execution returns require reconciled equity/cashflow observations and a versioned calculation method. Never infer B, FX, trade risk or cashflows from summary P&L.

A completed trade can contain multiple entry/exit fills. Preserve raw fills and aggregate the closed-trade lifecycle once using native IDs/explicit reconciliation. Do not treat every MT5 deal event or partial exit as a distinct completed trade. A count is not a trade ledger.

## Missing days and chart correctness

- Preserve source timestamps, UTC instants and original session/timezone metadata. Normalise DST, holidays and futures rolls before comparative statistics.
- Missing coverage is not a zero return. A known covered no-trade day can have zero realised change. Do not forward-fill unknown equity or extrapolate beyond a run's coverage.
- Strategy curves retain every completed trade and stable equal-time ordering. Pixel drawing never changes the stored observations, totals or drilldown.
- Overview hover/focus shows date, each selected series' level and daily change in the active valid unit. Keyboard-accessible day selection offers the same values.
- Series have direct labels plus distinguishable line styles. Units/denominators are visible. Preserve native UI-01 peak selection and UI-02 theme timing when production rendering is implemented.
- Time pill: available/all coverage, last year/quarter/month/week/day and explicit custom dates in production. Relative ranges anchor to the selected source's available end, with that date visible.
- Currency pill supports USD, EUR, GBP, CHF, CAD, AUD, JPY and NGN. Conversion needs FX pair/source, rate, timestamp and policy; it is blocked when those are missing.

## Strategy comparison versus forward testing

Strategy comparison is research-to-research exploration. Useful comparable outputs include returns, drawdown/recovery, frequency, expectancy, win/loss distribution, exposure, consistency and daily-return correlation. Align compatible units and common covered periods; do not correlate unrelated trade indexes or call unlike feeds/rolls/risk policies equivalent.

Forward testing additionally requires a specific strategy, validated platform implementation/version mapping, matching parameters/instrument specification, sizing/risk policy, causally aligned market/session/period/cost contracts, mapped actual executions, deduplication and reconciliation, adequate coverage and source freshness. A version or parameter mismatch, unknown attribution, missing run or stale source blocks a claimed forward-test comparison. Market/feed differences remain labelled; comparison starts with bars/signals/order lifecycle/exits before P&L.

A passing mapping fixture is not execution evidence. The prototype can demonstrate those eligibility checks but cannot manufacture fills, differences or a parity result. Account-only monitoring remains usable while comparison is blocked.

## Current source and implementation boundary

The legacy export supplies cumulative daily USD P&L, summary counts and quality metadata. It supplies no full closed-trade array, market bars, recorded per-trade R, percentage capital basis, FX history or actual account executions. A later prototype can show unchanged daily values and adjacent-snapshot Currency/USD changes; unsupported units and absent trade curves must remain unavailable. Existing review prototype predates this design; revised rendering is queued.

Future ENG-01 output replaces static presentation arrays with immutable result manifests: closed trades, equity/trade points, daily views/deltas, metrics, provenance and validation artifacts. UI-21/UI-10/UI-11 consume the same validated result selection. No engine calculation or source export is changed in this pass.
