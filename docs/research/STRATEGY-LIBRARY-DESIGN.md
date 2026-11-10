# Strategy Library, detail and research analytics design

## Single-template reference and content hierarchy — 2026-11-10

[Full NQ specification, panel contracts and evidence](ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md). LIB-01 remains Backlog until design approval. The exemplar is NQ Precision Bot, provider ID `2f358fd1-cfbc-49c7-b6e7-45fdc4fb7587`, with the exact user-owned NT8 source blob `08be567c146760e924a52a52a11f8ae3a6619eeb` inspected at Portfolio-Research `aaedab7ef29183d722e53377257de1443c38349a`. Its 0.8 ATR target / one-contract defaults differ from the provider's 0.3 / six-contract showcase and older description; versions/results must not be silently joined.

Header: name, platform/implementation/version and validation context; remove asset from the subtitle. The Base Asset card below owns contract/specification, timeframe/session, source and coverage. Explain thesis, setup/session, signal/trigger, entry conditions, filters, exits, risk/sizing and invalidation/limits using source facts; interpretations and missing evidence stay explicit.

The mechanism uses completed ETH-minute Wilder ATR/RVOL/regime snapshots and a fresh print beyond the opening range, configured trigger/window, ATR-derived protection and optional time close. Missing history, risk budget or unresolved execution/recovery can prevent entry. No edge or native/live readiness claim follows.

Disclosure: retain native keyboard/focus behavior, approximately 1.55–1.65 paragraph line-height, 12–16px text/control separation and a comfortable roughly 44px target across desktop/phone. LIB-01 owns content/hierarchy/spacing; UI-12 links the appropriate detail layout. UI-14 owns the separate visible Library/full accessible Strategy Library phone label.

Keep Results | Chart | Trades | Risk | Prop Firm as the target. Existing D-32 Equity/Trades and daily curves are unchanged. Future Results uses genuine completed trades; Chart needs versioned OHLC plus actual prices/timestamps/recorded brackets; Trades needs stable IDs/cost/provenance; Risk needs saved seeds/method/assumptions/intervals; Prop Firm needs dated rules/drawdown/min-days/consistency/sizing and modeled-outcome limits. NQ has 688 NT8 and 796 MT5 available completed rows; their public six-field shape lacks full version/run/cost/price/bracket identity. Other MT5 event-only records remain unavailable as completed trades.

Most complete provider five-tab images show London Liquidity / IFVG, not NQ. NQ-specific tab/responsive gaps and identical/blank light captures remain explicit. One exemplar is sufficient; no deep design of all 25 provider templates, source download or analysis run.

**Preserved earlier record follows.** Its original observations, proposals and release evidence remain dated history.

Revised 2026-11-07. A dedicated platform-separated gallery leads to one deep strategy environment. Research requires no account. The supplied RoboQuant screenshots inform structure and analytic depth; they are reference observations, not EdgeOS performance data.

## Gallery

Use a responsive card gallery, grouped by actual platform: MT5, NinjaTrader 8, and other platforms only when implementations exist. Preserve distinct implementations and versions of similarly named strategies. Search, platform filters and supported sort/metric filters narrow the gallery; do not invent creation dates or unsupported statistics.

Cards contain name, platform/instrument, version/run/validation state, short supplied definition, coverage, a completed-trade preview when available and a few valid metrics. Missing previews/definitions are explicit. Official/featured badges require genuine provenance; no copied reference badges or fake testimonials.

Open a card for Library detail. Monitor selection remains a separate checkbox/action. The Overview does not absorb the entire gallery.

## Detail structure

Definition/context identifies strategy, implementation, immutable version, parameter set, instrument specifications, dataset, run and costs. It includes permitted versioned source/config downloads, research history, validation and optional deployment/account references. Never publish proprietary code or raw statements through static assets. Access checks belong server-side.

| Tab | Contents | Source required |
|---|---|---|
| Results | Completed-trade equity, drawdown/recovery, net results, trade statistics, monthly/period returns, distributions, regime breakdown, valid benchmarks and bootstrap intervals | Closed trades, capital/risk/cost basis; market/benchmark data for relevant diagnostics |
| Chart | Candlesticks, trades/entry-exit markers, position size and recorded protection where actually used, timeframe/zoom/cursor | Versioned OHLC/ticks plus causally aligned trade/fill timestamps |
| Trades | Stable closed-trade IDs, direction, entry/exit time/price, size, net fees/P&L/R/return, provenance and pagination | Full ledger; preserve partial-fill lifecycle |
| Risk | Drawdown, risk of ruin, resampling/Monte Carlo paths and distributions, assumptions, seed and confidence intervals | Trade return sequence, risk/sizing policy and required equity path |
| Prop Firm | Versioned challenge rules, sizing, simulation assumptions, paths/outcomes and sensitivities | Validated returns/equity path, costs/slippage and dated rule set |

Strategy curves use one observation per completed trade, including equal-time stable ordering. Overview daily curves are a different projection. Do not use a daily export or a summary count to manufacture a trade curve or individual executions.

## Analytics and validity

- Net P&L includes declared commissions, fees, swap and slippage. Win/loss/frequency/expectancy and profit factor use explicitly defined closed trades; daily profit factor is labelled daily.
- Equity starts from recorded capital when required. Drawdown is measured against the running peak of that same equity basis; recovery includes ongoing/unrecovered periods and duration units. Closed-trade equity can miss intratrade losses and must be labelled.
- Sharpe/Sortino identify return frequency, annualisation, target/risk-free assumptions and zero-denominator rules. Do not annualise irregular trade-index observations as daily returns.
- Monthly/period P&L and distributions expose timezone, covered/no-trade days and net-cost policy. Missing periods remain missing.
- Regime tags come from causal market features and a versioned rule, not from realised P&L. Benchmarks/alpha/beta require compatible market returns, session and coverage; invalid statistics remain unavailable.
- Bootstrap confidence intervals disclose sampling unit, seed, repetitions and dependence assumptions. Dependent trades/regimes need a justified block/bootstrap method; shuffled IID trades do not prove robustness.
- Monte Carlo discloses return/sizing model, costs, sequence dependence, seed and uncertainty. Risk of ruin states floor, horizon and risk policy. Model probabilities are not broker, prop-firm approval or live-success probabilities.
- Prop rules distinguish realised balance, floating equity, intratrade drawdown, daily versus trailing thresholds, payout/holding restrictions and changing rules. Aggregate closed-trade snapshots cannot prove an intratrade-equity rule.
- Walk-forward/OOS/holdout artifacts preserve time ordering, fold boundaries, frozen parameters and the set of trials. Reused/inspected periods are not pristine holdout. Appendix reproduction and repaired variants stay separate.

## Dataset and Python research pipeline

1. A private authenticated ingestion boundary stores an immutable raw upload and checksum. Accept only declared formats, validate size/content/schema and quarantine failures.
2. Dataset manifests record source/rights, instrument/specification, timeframe, timestamps/timezone/session/DST, rolls, OHLC/tick/volume meaning, costs where relevant, coverage and parser revision.
3. Validate timestamps, stable ordering, duplicate/conflicting rows, OHLC relationships, gaps, completeness, suspicious prices and futures rolls. Never silently sort/drop/repair raw input; any approved transformed dataset has a new manifest and lineage.
4. A versioned Python implementation consumes dataset and frozen parameter/risk/cost/execution contracts in a reproducible job. Python does not directly execute MQL5 or NT8 strategy code; each port/adapter needs signal/order/exit parity evidence.
5. Output immutable run manifests, generated closed trades/fills, trade and daily equity, drawdown, metrics, diagnostics, seed/logs and validation status. Failed/partial jobs cannot replace the last successful artifact.
6. The frontend queries those artifacts. It renders results; it does not run the Python engine or fabricate observations from summary metrics.

Causality includes completed bars, time-safe joins/indicators, conservative or finer-data resolution of intrabar order ambiguity and realistic cost/sizing contracts. Sigma's intentional no-stop logic is preserved. An over-budget one-contract trade is skipped, never rounded up.

## Reference evidence and prototype ceiling

Seven user-supplied RoboQuant images were inspected: platform-filtered gallery; Results/P&L/drawdown/recovery; Trades; Risk/Monte Carlo; distribution/monthly/period P&L and artifacts; Prop Firm simulation; benchmark/bootstrap/regime diagnostics. Authenticated Templates interaction and protected workflows were not accessed in this browser session. Earlier QuantLab catalog/detail/reveal and Vela observations remain in PRODUCT-REFERENCE-AUDIT.md with their original limits.

A later prototype can use the existing daily export for Overview and valid summary fields. Genuine gallery/detail trade curves, market bars, Risk and Prop Firm outputs require their real records; missing sources stay unavailable. No synthetic performance/candles, reference statistics, source code or private screenshots are copied into EdgeOS results. Existing prototype predates this design; revised gallery/details remain queued.

LIB-01 owns gallery/detail design and later implementation, UI-12 layout, ENG-01 runs and RPT-01 analytics. UI-22 reveal is blocked until the live Library redesign is implemented and explicitly user-verified.
