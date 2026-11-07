# EdgeOS — Revised Product Architecture, Comparison Model and Strategy Research Design Directive

## 1. Mission

Reassess and update the EdgeOS product architecture, roadmap, interaction design and prototypes using this directive as the latest source of truth.

The previous design direction needs a significant correction. EdgeOS is not primarily an account-monitoring dashboard with a research mode added to it. It is a trading research, strategy analysis, comparison and account-monitoring platform.

The product must support two equally legitimate user workflows:

1. **Research-first:** A user uploads historical market data, develops or selects a strategy, runs Python backtests, studies its performance and compares it with other strategies. They may never connect a live trading account.
2. **Execution-first:** A user connects or imports account data, monitors actual executions, tracks deployed strategies and compares live performance with other accounts or implementations.

Both workflows must work independently. They can connect where valid data and identity mappings exist, but neither should depend on the other.

The latest screenshots supplied by the user are important product references. They show the depth of analysis expected inside a strategy: results, equity and drawdown curves, drawdown recovery, statistical analysis, regime breakdown, trade distributions, monthly returns, individual trades, risk analysis, Monte Carlo simulations and prop-firm evaluation.

The user will also provide these screenshots directly to Codex. Inspect them as part of this task. Use them to understand the expected functionality and information density. Do not copy proprietary branding, assets or exact styling. Adapt the useful concepts to EdgeOS's design system.

**This is a design and architecture reconciliation task, not permission to implement the entire product.** Do not deploy or modify the production site. Update the durable project documentation, architecture, backlog, issue definitions and design prototypes needed to establish the correct direction.

---

## 2. Required project procedure

Before making changes:

1. Read `AGENTS.md`.
2. Read the project index, roadmap, backlog, decisions, architecture, integrations and changelog.
3. Inspect the current GitHub issues and their relationships.
4. Inspect the existing application and design prototypes.
5. Check the current branch, working tree and latest commits.
6. Identify what has actually been implemented, what is only prototyped, what is documented and what remains an assumption.

GitHub remains the source of truth for project records.

Do not overwrite existing decisions or issue history. Reconcile the latest direction with existing records and document superseded assumptions.

Keep the work focused. Do not implement unrelated issues, redesign unrelated working features or silently discard earlier requirements.

The user's live-site verification remains the acceptance requirement. A Codex report or passing automated test does not constitute user acceptance.

---

# 3. Correct EdgeOS product model

EdgeOS should have three interconnected product areas:

### A. Overview — operating and comparison cockpit

The Overview is where the user sees the overall performance of selected strategies and accounts, selects what is in scope, overlays their equity curves and compares performance.

It must not become a static account summary.

It should support:
- Multiple strategies selected simultaneously.
- Multiple platform implementations.
- Different versions and parameter sets.
- Research results and actual execution data, clearly distinguished.
- Strategy-level performance comparisons.
- Correlation analysis.
- Combined visual inspection of equity and drawdown behaviour.
- Account monitoring where accounts are connected.
- Forward-testing analysis when matching research and execution data exists.

The Overview should be the main place to understand how selected strategies perform relative to one another.

### B. Strategy Monitor — filtered operational view

The Monitor is a functional view of strategies, research runs, accounts and executions relevant to the active mode.

It should remain a compact table/list experience. It is not a replacement for the Strategy Library.

### C. Strategy Library — strategy catalogue and research environment

The Library is a major product area.

It should present strategies as a gallery of reusable research and execution assets, then open a comprehensive detail environment for each strategy.

A strategy detail page should contain the charts, trades, performance statistics, risk analysis, validation and prop-firm analysis needed to understand and evaluate that strategy.

A user should be able to use the Library without ever connecting an account.

---

# 4. Strategy identity and data architecture

This distinction is fundamental. Design the product around it.

The canonical identity chain is:

**Canonical Strategy → Implementation → Version → Parameter Set / Configuration → Deployment → Account → Executions**

Research runs follow a separate relationship:

**Canonical Strategy → Implementation → Version → Parameter Set → Research Run → Dataset → Generated Trades and Results**

A research run does not require a deployment or account.

A strategy may have:
- One canonical identity.
- Multiple platform implementations.
- Multiple versions.
- Multiple parameter sets.
- Many research runs.
- Zero or more deployments.
- Zero or more connected accounts.
- Zero or more actual executions.

For example, a strategy may have a Python Research implementation and a separate NT8 or MT5 implementation. These are related implementations of one canonical strategy, not necessarily separate strategies.

Do not create duplicate Library entries just because a strategy has multiple platform implementations.

## Separate ledgers

Maintain two distinct data ledgers:

**Engine ledger**
- Trades generated by Python backtests and research runs.
- Simulated entries and exits.
- Backtest equity curves.
- Research performance and risk statistics.
- Dataset and run provenance.

**Execution ledger**
- Actual trades and fills imported from NT8, MT5 or other supported sources.
- Actual account balances and performance where available.
- Partial fills, fees, slippage and execution details.
- Strategy attribution and reconciliation status.

Never silently merge these ledgers.

A chart, table or statistic must identify which data source it represents.

A research-only strategy must remain visible even when it has no account, deployment or execution history.

Unmatched executions must remain visible and reviewable. Do not invent strategy attribution.

Do not substitute research trades for missing account executions or actual executions for missing research results.

---

# 5. Correct comparison model

This is the most important correction to the previous proposal.

The previous design treated comparison too much like comparing Python research with actual account executions. That is too narrow.

**The main comparison capability must compare strategies with other strategies.**

Research-versus-execution comparison is useful, but it is a specialised forward-testing function and must not define the entire Comparison experience.

## 5.1 Main strategy comparison

The Overview should support selecting and comparing:

- Different canonical strategies.
- Different strategies running on different platforms.
- The same strategy across Python, NT8 and MT5 implementations.
- Different versions of the same strategy.
- The same strategy with different parameter sets.
- Different instruments.
- Different timeframes.
- Different research runs.
- Different date ranges and datasets.

The user should be able to select several strategies and immediately see their individual equity curves together on the Overview chart.

Comparison should support meaningful analysis of:
- Net profit and percentage return.
- Risk-normalised return and R-multiples.
- Maximum drawdown.
- Drawdown duration and recovery.
- Sharpe and Sortino ratios.
- Profit factor.
- Expectancy.
- Win rate.
- Average win and loss.
- Trade count and trade frequency.
- Return distributions.
- Exposure and time in market where available.
- Correlation between strategy returns.
- Overlapping losing periods and drawdown behaviour.
- Performance consistency across instruments, regimes and time periods.

Metrics must have clear definitions and valid calculation inputs. Do not show a metric merely because a screenshot contains it.

Correlation analysis must use properly aligned return observations over a clearly defined common period. Missing data, different trading sessions and different sampling frequencies must be handled explicitly.

Do not imply that correlation establishes causation or guarantees diversification.

## 5.2 Comparison on the Overview

The Overview must be the main comparison cockpit, not merely a place that links to another page.

The user should be able to:
1. Select multiple strategies, implementations, versions or parameter sets.
2. See each selected strategy represented as its own chart series.
3. Change the chart measurement and date range.
4. Inspect individual and comparative metrics.
5. Identify overlapping profitable and losing periods.
6. Inspect drawdowns and recovery behaviour.
7. Open the relevant strategy detail page for deeper analysis.

Keep the interface usable. Do not place every available metric in one enormous panel. Use compact controls, progressive disclosure and appropriate drill-downs.

The main Overview should still feel like an operating dashboard, not a copy of the entire Strategy Library.

## 5.3 Separate overlays from portfolio aggregation

This distinction must be documented and respected.

**Strategy overlay:** Display each selected strategy's own equity curve as a separate series. This is the default multi-strategy comparison behaviour.

**Combined portfolio curve:** Only calculate this when the user has specified or approved the necessary capital allocation, risk sizing, position overlap and portfolio aggregation assumptions.

Never add unrelated dollar P&L figures together and present the result as a meaningful portfolio curve.

When comparing different instruments, account sizes or risk settings, provide appropriate normalised views such as percentage return or R-multiples.

Currency comparison must make the capital basis clear. Do not imply that a $10,000 gain from one risk allocation is automatically comparable to a $10,000 gain from another.

If the underlying data is insufficient for a defensible comparison, explain the limitation rather than manufacturing a result.

## 5.4 Research-versus-execution comparison: forward-testing mode

This is a specialised comparison, not the default comparison workflow.

It is useful when the user is forward-testing a strategy and wants to compare what Python research expected with what a live account actually executed.

Only present a direct research-versus-execution comparison when the relationship is defensible.

At minimum, establish:
- Same canonical strategy.
- Valid mapping between the relevant implementations and versions.
- Same parameter set, or an explicitly documented parameter mapping.
- Same instrument and contract specification.
- Same timeframe.
- Same market session and timezone.
- Same relevant trading dates and time window.
- Comparable underlying market data.
- Known commissions, fees, spreads and slippage assumptions.
- Clear distinction between simulated signals, simulated fills and actual fills.

Where appropriate, compare:
- Expected research signals versus actual entries.
- Trades expected but not executed.
- Actual trades without corresponding research signals.
- Entry and exit timing differences.
- Fill-price differences.
- Slippage and transaction costs.
- Missed, rejected or additional executions.
- Resulting performance differences.

Do not label two implementations as equivalent simply because they share a strategy name.

Distinguish signal parity from execution parity. A Python backtest and a live platform implementation may use different fill assumptions even when their strategy logic is intended to match.

If the required mapping or data is missing, show an honest unmatched or unavailable state. Do not force a comparison.

The user should be able to compare strategies broadly without needing to enter this forward-testing workflow.

---

# 6. Strategy Monitor modes

The three Monitor modes should remain directly below the Overview equity chart and act as the primary control for the Monitor.

Revise the modes to:

**Research | Account / Execution | Strategy Comparison**

This replaces the previous assumption that the Comparison mode is mainly a research-versus-account comparison.

### Research

Show Python research strategies and runs, including strategies with:
- No linked account.
- No deployment.
- No actual executions.

Provide suitable filters:
- Strategy.
- Research run.
- Dataset.
- Instrument.
- Timeframe.
- Date range.
- Implementation and version.
- Parameter set where relevant.

Selecting a research item should drive the Overview chart to the corresponding validated research result.

A Library link should open the canonical strategy detail page. An account link should only appear when a real account/deployment relationship exists.

### Account / Execution

Show actual account and execution information only.

Support:
- All accounts or a selected account.
- All platforms or a selected platform.
- NT8 and MT5 filters.
- Canonical strategy attribution.
- Implementation and version where known.
- Deployment selection.
- Unmatched executions for review.

Do not populate this view with backtest trades.

If an account has no imported executions, show an honest empty state.

### Strategy Comparison

Show strategies and implementations selected for comparison.

Support multiple strategies, platform implementations, versions and parameter sets. Selecting items should drive the Overview chart and comparative metrics.

Forward-testing comparison should be an additional capability within this area, not the definition of the whole mode.

### Selection behaviour

- Selecting a row or item updates the chart scope.
- The chart and associated trades must use the same validated selection and time range.
- Use explicit links to open Library details or account/deployment pages.
- Avoid ambiguous click behaviour where one click could unexpectedly navigate instead of changing chart scope.
- In-scope means matching the active mode and filters. It must not exclude research-only strategies.

The Overview Monitor can remain a table/list. Do not turn it into the Strategy Library gallery.

---

# 7. Data-driven charts and Python research engine

The existing fixed or hardcoded equity curves in GitHub are not the intended product architecture.

**The actual EdgeOS charts must be generated from real uploaded market data and validated research or execution records.**

The user expects to upload historical candle data for instruments such as:
- NQ.
- ES.
- GC.
- BTC.

The system should support additional instruments and datasets over time.

Python should use the uploaded candle data to run strategies and generate:
- Entries and exits.
- Generated trades.
- Equity curves.
- Drawdown curves.
- Trade-level results.
- Performance metrics.
- Risk statistics.
- Research reports.

A strategy should not depend on a manually inserted equity curve or a hardcoded GitHub chart dataset.

The strategy detail page should also support a candlestick chart, similar in purpose to the charting experience shown in RoboQuant. It should be able to display the relevant market data and generated trade markers, including entries and exits, where supported.

## Data pipeline requirements

Design for:
- Private market-data uploads.
- Dataset identification and provenance.
- Instrument and contract specifications.
- Timeframe and timestamp validation.
- Timezone and daylight-saving handling.
- Duplicate and missing candle detection.
- OHLCV integrity checks.
- Futures contract rolls where applicable.
- Dataset versioning and checksums.
- Reproducible research runs.
- Strategy version and parameter-set capture.
- Transaction cost and slippage assumptions.
- Clear separation of historical backtests, walk-forward results, OOS results, paper trading and actual executions.

A result must be traceable to its strategy version, parameter set, dataset, instrument, timeframe, date range and assumptions.

The same research run should be reproducible from its recorded inputs.

Do not silently change historical results when a dataset or strategy version changes.

## Infrastructure reality

The current here.now site is static hosting. It cannot, by itself, provide secure persistent storage, a database, a Python execution environment, job queues or a dynamic research API.

Do not pretend that a static frontend can run the full research engine.

Document the required future architecture for:
- Secure backend/API.
- Private dataset and file storage.
- Database and canonical records.
- Python research execution.
- Job scheduling and status.
- Result storage and caching.
- Authentication and authorisation.
- Data provenance and audit history.

GitHub Actions may be suitable for short-lived automation, but it is not a substitute for the interactive Python research engine.

Do not put proprietary strategy data, raw trades, account statements, credentials or private datasets in a public GitHub repository.

Do not implement this infrastructure in the current design-review task.

---

# 8. Strategy Library redesign

The user's preferred direction is the RoboQuant Templates-style gallery: platforms separated, strategies presented as cards in a browsable collection, like browsing a bookshop.

The Library must not be designed as a large spreadsheet or table.

## 8.1 Library gallery

Create distinct platform/research sections, including:
- Python Research.
- NinjaTrader 8.
- MetaTrader 5.

Allow one canonical strategy to appear in relevant platform sections without creating unnecessary duplicate identities.

Each strategy card should communicate:
- Strategy name and identity.
- Short description.
- Platform or research badge.
- Category.
- Supported instrument.
- Timeframe.
- Implementation/version information.
- Useful status or validation metadata where available.

Avoid overloading cards with performance statistics. Do not invent results or display metrics without a valid underlying research run.

Research-only strategies must be first-class Library entries.

## 8.2 Strategy detail environment

Opening a strategy should reveal a comprehensive strategy workspace.

The screenshots provide a useful reference for a tab structure such as:

**Results | Chart | Trades | Risk | Prop Firm**

Review this structure and recommend the best EdgeOS information architecture. Preserve the functional separation even if the final labels or layout need refinement.

The strategy detail environment should include the following capabilities.

### Strategy definition

- Investment/trading thesis.
- Strategy logic and entry/exit rules.
- Market and instrument.
- Timeframe and session.
- Supported platform implementations.
- Version history.
- Parameters and configuration.
- Source code or implementation reference where appropriate.
- Known limitations and assumptions.

### Results

Where valid results exist, provide:
- Equity curve.
- Drawdown curve.
- Key performance metrics.
- Drawdown periods and recovery analysis.
- Trade statistics.
- Monthly returns.
- Period-based P&L.
- Return distributions.
- Regime breakdown.
- Benchmark comparisons where meaningful.
- Alpha and beta only when the benchmark and calculation are valid.
- Bootstrap confidence intervals.
- Performance stability and robustness results.

Metrics should have definitions, calculation basis and sample size available. Avoid false precision.

### Chart

- Candlestick chart using the relevant uploaded dataset.
- Strategy-generated entry and exit markers.
- Relevant stop-loss and take-profit markers where available.
- Relevant indicators or overlays when actually calculated.
- Date-range controls.
- Clear distinction between market candles, research signals and actual executions.

### Trades

- Searchable and sortable trade table.
- Entry/exit dates and times.
- Direction.
- Size.
- Entry and exit prices.
- Stop loss and take profit where available.
- P&L.
- Fees and slippage.
- R-multiple.
- Trade duration.
- Trade-level provenance.

Engine-generated trades and actual execution trades must remain distinguishable.

### Risk

Include appropriate risk-analysis capabilities, such as:
- Advanced risk metrics.
- Maximum drawdown.
- Expected value per trade.
- Payoff ratio.
- Risk of ruin.
- Kelly fraction, with appropriate warnings and assumptions.
- Monte Carlo simulation.
- Return and drawdown distributions.
- Probability of breaching defined risk limits.
- Sensitivity to position sizing and risk settings.

Monte Carlo and bootstrap methods must account for trade dependence where appropriate. Do not assume IID observations without justification. Clearly state simulation assumptions, sample size and limitations.

### Prop Firm

Provide configurable prop-firm evaluation, including:
- Account size.
- Profit target.
- Daily drawdown limit.
- Maximum drawdown.
- Minimum trading days.
- Consistency rules.
- Trading-day and evaluation constraints.
- Fees and challenge costs.
- Relevant payout or funded-account rules where configured.

Show estimated pass/fail probabilities and challenge-path simulations only when the underlying assumptions and rules are defined.

Do not imply a guaranteed pass rate.

### Research history and validation

Show:
- Research runs.
- Parameter sets.
- Backtest history.
- Walk-forward testing.
- Out-of-sample testing.
- Final holdout results where applicable.
- Robustness analysis.
- Rejected and accepted candidates.
- Validation status.
- Known limitations.

The user must be able to understand not just the best result, but how reliable that result is.

### Deployment and account information

Where present, show:
- Deployments.
- Connected accounts.
- Platform implementation.
- Actual execution history.
- Reconciliation status.

Where absent, do not display empty or fake account relationships as if they were required.

A research-only strategy remains a complete strategy.

---

# 9. Research integrity and backtesting standards

The research engine and Strategy Library must follow the project's existing research principles.

Preserve and incorporate the following:

1. A clear trading thesis must precede strategy implementation.
2. Separate source facts, author interpretation, inference and hypothesis.
3. AI may propose research; the user approves the thesis.
4. Use structured strategy specifications.
5. Protect against lookahead bias and time-shifted input leakage.
6. Test the research pipeline with known-good and known-bad controls.
7. Use meaningful benchmarks and mechanism-preserving null tests.
8. Analyse candidate distributions rather than selecting one best result.
9. Include realistic costs, slippage and execution assumptions.
10. Separate in-sample, walk-forward, OOS and final holdout results.
11. Define pass/fail criteria before evaluating results.
12. Include statistical power and multiple-testing controls.
13. Use dependence-aware bootstrap/resampling where appropriate.
14. Maintain a research log with hypotheses, sources, results and rejected approaches.
15. Permit the correct outcome to be rejection of a strategy.

AI must never modify the core backtesting engine to make a strategy look better.

Do not optimise against the final holdout.

Do not confuse a high historical return with a robust edge.

Use the uploaded research materials and existing project index. Do not claim to have reviewed source material that is inaccessible or not actually inspected.

---

# 10. Overview equity chart and controls

The Overview chart must become data-driven and support multiple selected strategies.

It should display separate equity series for the strategies currently in scope.

The user must be able to see how their selected strategies' performance and drawdowns overlap over time.

Where appropriate, provide a corresponding drawdown view or a clear way to inspect drawdown behaviour without cluttering the main chart.

Each series must identify its strategy, implementation and data domain.

Research and execution series must not be visually conflated.

If a strategy has no valid data for the selected period, show that honestly.

## Time-range control

Use one compact segmented pill:

`ALL | 1Y | 1Q | M | W | D`

- Tooltips expand abbreviations.
- Preserve a clear selected state.
- Work on desktop and mobile.
- Do not convert it into a dropdown on mobile.

## Measurement control

Use a second compact segmented pill:

`Currency | R | %`

- No heading.
- No dropdown.
- No separate bulky section.
- Place naturally around the chart.
- Remain responsive.

Currency mode uses the globally configured display currency.

Currency selection belongs in Settings, not Overview.

Supported display currencies:
- USD.
- EUR.
- GBP.
- CHF.
- CAD.
- AUD.
- JPY.
- NGN.

Currency conversion requires a valid FX source and timestamp. Never fabricate a conversion or silently use stale rates.

## Chart correctness

The chart must remain consistent when:
- The sidebar is pinned or unpinned.
- The viewport changes.
- The theme changes.
- Multiple strategies are selected or deselected.
- The date range changes.
- The measurement changes.
- The chart is resized or expanded.

Preserve the existing UI-01 and UI-02 requirements. Do not conflate their fixes with the new multi-strategy data architecture.

---

# 11. Adaptive mobile navigation

The user explicitly rejected a mobile drawer as the preferred design.

The intended model is an adaptive sidebar.

Requirements:
- Mobile sidebar is permanently unpinned.
- No mobile pin toggle.
- Default state is a collapsed icon-only rail.
- Tapping a collapsed navigation icon navigates directly.
- Tapping empty sidebar space or its edge can expand it.
- Finger or mouse dragging may expand it, using appropriate thresholds.
- Gestures must not interfere with ordinary scrolling or chart interactions.
- Expanded state reveals labels.
- Logo expands and contracts with the sidebar.
- On wider mobile/tablet widths, expansion shifts page content while open, like the desktop expanded state.
- On narrow touch widths, expansion behaves like a temporary hover-style state.
- Selecting a page on narrower widths collapses the sidebar as navigation completes.
- Do not rely on hover on touch devices.
- Preserve existing desktop pin/hover behaviour.

Do not invent persistence behaviour for wider mobile widths where the user's intent remains ambiguous. Prototype and document the behaviour for review.

The selected navigation highlight must be clear and consistent across sidebar states.

---

# 12. Theme and existing UI requirements

Preserve the existing UI backlog and its issue IDs. Reconcile rather than duplicate.

### UI-01 — Equity chart peak-marker integrity

Investigate missing or clipped peak markers when the sidebar is pinned or the chart is resized. The same correct markers must render in all supported states.

### UI-02 — Theme transition synchronization

Synchronize theme transitions across the entire interface, including the sidebar.

### UI-03 — Professional icon redesign

Improve consistency of icon stroke, weight, size, alignment and visual quality, particularly KPI icons.

### UI-04 and UI-05 — Light-mode foundation and controls

Keep these scheduled together.

UI-04 establishes the light-mode page background, card separation, surface hierarchy, borders, opacity, shadows and text contrast.

UI-05 improves light-mode sidebar, selected time-range, theme selector and pin/unpin control states.

Preserve the user's theme matrix:
- Light page background brighter than cards.
- Light collapsed/unpinned sidebar matches the page background.
- Light hover-expanded sidebar matches the page background.
- Light pinned desktop sidebar is darker than the page background.
- Selected navigation highlight is consistent and clearly visible in every sidebar state.
- Dark compact logo uses white `eos`; expanded logo uses white `os`.
- Light-mode logos retain their existing colours.

### UI-07 — Needs Attention contrast

Improve the complete strategy row, including name, supporting text, metadata, values and status indicators.

### UI-08 — Adaptive system-accent-aware theme

Investigate whether the browser or operating system exposes a usable system accent or dynamic palette.

If available, use it as a controlled source for brand and theme accents across the logo, navigation, controls, panels, borders and subtle background tints.

Do not assume wallpaper-derived Material You colours are available to a web application.

Preserve readable text and semantic trading colours. Fall back to the default palette when system accent information is unavailable.

### UI-09 — KPI definitions

Keep KPI definitions concise. Max Drawdown should retain peak-to-trough date and elapsed duration.

### UI-10 — Strategy Monitor

Update its specification to reflect the three corrected modes and the distinction between research, actual executions and strategy comparison.

### UI-11 — Display controls

Currency, percentage and R display modes. Currency configured globally in Settings, including NGN.

### UI-12 — Strategy detail layout

Chart and metrics side by side at approximately 2:1 width on suitable screens, responsive on smaller screens.

### UI-13 — Desktop responsive layout

Preserve usable content at narrow desktop widths, including pinned sidebar behaviour.

### UI-14 — Adaptive mobile sidebar

Use the corrected adaptive-sidebar direction above, not a drawer.

### UI-15 — Mobile pull-to-refresh

Must not interfere with scrolling, charts or sidebar gestures.

### UI-16 — Table sorting

Correct sorting for text, numeric, date and missing values. Preserve filters and sort state.

### UI-18 — Interaction audit

Audit buttons, navigation, cards, tables, selectors, dropdowns, tabs and pointer/touch states. Ensure correct hover, focus, active, pressed and disabled behaviour.

### UI-19 — Mobile safe areas and browser viewport

Account for Android browser bars, iPhone safe areas, `viewport-fit=cover`, `env(safe-area-inset-*)`, `dvh` and `svh`, and fixed/sticky elements.

### UI-20 — Mobile desktop-site scrollbar usability

Improve usable hit areas and dragging without creating fake scrollbar behaviour. Preserve wheel, touch and keyboard support.

### UI-22 — Equity curve reveal animation

Do not implement UI-22 until the Strategy Library redesign is implemented and the user has verified it.

Keep UI-22 separate from UI-01 and UI-02.

---

# 13. Important product boundaries

Do not:
- Make account connection mandatory for Strategy Library or research.
- Make research-only strategies disappear from Monitor.
- Treat research trades as actual executions.
- Make research-versus-account comparison the primary comparison feature.
- Force unrelated strategies into a false one-to-one comparison.
- Combine unrelated dollar P&L values into a misleading portfolio curve.
- Use fixed or hardcoded GitHub equity curves as the actual product data source.
- Display fabricated metrics, FX conversions, fills, account links or strategy mappings.
- Treat different platform implementations as identical without validation.
- Confuse strategy overlay with portfolio aggregation.
- Put the entire Strategy Library into the Overview Monitor.
- Turn the Overview into an excessively crowded research report.
- Implement the Python research engine in the frontend.
- Claim that here.now provides backend capabilities it does not have.
- Modify strategy execution logic or the backtesting engine without explicit approval.
- Add live order placement, modification or closing functionality. Account monitoring remains read-only.
- Deploy, create another here.now site or change the production URL.

---

# 14. Required design and architecture deliverables

After reviewing the repository and screenshots, produce the following.

### A. Product architecture

Document the corrected relationship between:
- Overview.
- Strategy Monitor.
- Strategy Library.
- Research runs.
- Engine ledger.
- Execution ledger.
- Strategy comparison.
- Forward-testing comparison.
- Accounts and deployments.
- Uploaded datasets.
- Python research execution.

Show how research-first and execution-first users can use the product independently.

### B. Data model

Document the key entities, their relationships and the rules governing valid comparisons.

Include canonical strategy identity, implementations, versions, parameter sets, datasets, research runs, generated trades, deployments, accounts, executions and comparison selections.

Explicitly document the distinction between a strategy overlay and a portfolio aggregate.

### C. Interaction and information architecture

Document:
- Overview multi-strategy selection.
- Chart controls.
- The three Monitor modes.
- Strategy selection and navigation behaviour.
- Strategy Library gallery.
- Strategy detail tabs and content.
- Forward-testing comparison workflow.
- Adaptive mobile sidebar.

### D. Research and analytics specification

Document the required calculations, data dependencies, provenance and limitations for:
- Equity and drawdown.
- Performance metrics.
- Trade statistics.
- Correlation.
- Bootstrap confidence intervals.
- Regime analysis.
- Monte Carlo.
- Risk of ruin.
- Prop-firm simulations.
- Walk-forward and OOS validation.

Distinguish functionality that can be calculated from existing data from functionality requiring future infrastructure or additional data.

### E. Updated prototype

Update the existing design prototype to demonstrate the corrected product direction.

At minimum, demonstrate:
1. Overview with multiple selected strategy equity curves.
2. Compact time-range and measurement controls.
3. Research, Account / Execution and Strategy Comparison Monitor modes.
4. Strategy Library gallery with platform sections.
5. A strategy detail experience with the Results, Chart, Trades, Risk and Prop Firm structure.
6. A candlestick chart with strategy trade markers.
7. Adaptive sidebar behaviour at representative mobile and desktop widths.
8. Relevant light and dark theme states.

The prototype must distinguish real implemented functionality from illustrative presentation.

If synthetic data is needed for layout demonstration, label it clearly as prototype-only. Do not present it as actual strategy performance or use it as the production data architecture.

### F. Updated roadmap and GitHub issues

Reconcile the roadmap with the corrected direction.

Preserve existing issue IDs and history. Update descriptions, acceptance criteria and dependencies where necessary.

Create new issues only where the new requirements are genuinely distinct and not already represented.

The roadmap must make the dependencies clear:
- UI foundation and responsive behaviour.
- Product-reference research and architecture.
- Strategy Library gallery and detail design.
- Secure dynamic data foundation.
- Dataset ingestion and validation.
- Python research engine.
- Strategy results and analytics.
- Multi-strategy comparison.
- Forward-testing comparison.
- Account monitoring and reconciliation.
- AI research and strategy development.
- Portfolio and prop-firm simulation.
- Production hardening.

Do not collapse all these into one enormous implementation issue.

---

# 15. Review and verification requirements

Use actual browser inspection and screenshots when evaluating the existing site and prototypes.

Do not claim visual verification based only on CSS inspection, source code or HTTP responses.

Test representative desktop, narrow desktop, tablet and mobile widths.

Check:
- Light and dark themes.
- Sidebar collapsed, expanded, pinned and unpinned states where applicable.
- Multiple selected chart series.
- Research-only strategy behaviour.
- Account-only behaviour.
- Unmatched execution behaviour.
- Strategy comparison with valid and invalid mappings.
- Empty and stale-data states.
- Navigation between Overview, Monitor, Library and strategy detail.
- Responsive behaviour of the strategy detail tabs and charts.

Record evidence and limitations. If a reference application or authenticated page cannot be inspected, state exactly what could not be inspected. Do not claim RoboQuant Templates was reviewed unless it was actually accessible and inspected.

Do not ask the user for passwords, session tokens or browser credentials. If an authenticated reference requires access, ask the user to log in directly in the browser.

---

# 16. Final report required from Codex

Report:

1. What existing assumptions were corrected.
2. The final product architecture.
3. How research-only and execution-first workflows work independently.
4. How the new multi-strategy comparison model works.
5. The strict conditions for forward-testing comparison.
6. How uploaded market data and Python-generated results replace hardcoded equity curves.
7. The Strategy Library gallery and detail-page structure.
8. The proposed data model and infrastructure dependencies.
9. What changed in the prototype.
10. Which GitHub issues and roadmap documents were updated or created.
11. What remains unresolved or requires user approval.
12. What was actually tested, with evidence.
13. What was not implemented.

Do not close issues awaiting user verification.

Do not deploy.

Do not begin the full Python engine, database, backend or production Library implementation as part of this task.

The objective is to establish a coherent, technically credible product design before implementation begins.

**Final guiding principle:** EdgeOS must allow a user to research, test, understand and compare strategies without connecting an account. Account monitoring and forward-testing should extend that capability, not define or restrict it. The Overview should make comparing multiple strategies immediately useful, while the Strategy Library should provide the depth needed to investigate each strategy properly.