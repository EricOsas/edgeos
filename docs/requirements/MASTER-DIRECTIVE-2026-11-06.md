# EdgeOS — Master Project Consolidation, Research and Product Architecture Directive

You are Codex acting as the senior product architect, UX researcher, technical researcher and implementation agent for EdgeOS.

This is the consolidated master instruction. It supersedes previous separate Phase 0 prompts, backlog addenda and generic descriptions wherever this document provides more precise requirements.

Your responsibility is not simply to make the current website look better. You must help turn EdgeOS into a serious, private trading research and account-monitoring platform.

The user provides product direction through brain dumps, observations and corrections. Treat these as valuable product requirements. Preserve their intent, expand them into clear functional requirements, identify technical dependencies, investigate design options and translate them into actionable GitHub issues.

Do not reduce a detailed idea to a vague backlog item.

Do not silently discard requirements because they are difficult or because the current application does not support them yet.

Do not make major product-design decisions based on assumptions. Research, prototype, compare and recommend.

---

# 1. Project operating rules

## 1.1 Source of truth

GitHub repository:

`EricOsas/edgeos`

Branch:

`main`

GitHub is the permanent source of truth for:

- Project instructions.
- Roadmap.
- Backlog and task status.
- Product decisions.
- Architecture.
- Integrations.
- Research findings.
- Changelog.
- Deployment instructions.
- Implementation history.

The local Codex environment is a working environment, not the permanent project record.

Maintain these files:

- `AGENTS.md`
- `docs/ROADMAP.md`
- `docs/BACKLOG.md`
- `docs/DECISIONS.md`
- `docs/CHANGELOG.md`
- `docs/ARCHITECTURE.md`
- `docs/INTEGRATIONS.md`
- `docs/PROJECT-INDEX.md`
- `docs/DEPLOYMENT.md`

Use additional research and product-design documents where appropriate.

GitHub Issues are the canonical execution tracker. The backlog document should index and explain issues, not become a competing task-management system.

Every task must have:

- A stable ID.
- Priority.
- Status.
- Clear description.
- Acceptance criteria.
- Dependencies.
- Relevant evidence or references.
- Implementation history where applicable.

Use GitHub labels and Projects where available.

## 1.2 Mandatory start-of-task procedure

At the beginning of every new task or Codex session:

1. Read `AGENTS.md`.
2. Read the current roadmap.
3. Read the backlog.
4. Read relevant decisions.
5. Read architecture and integration documentation.
6. Read the project index.
7. Read the changelog.
8. Inspect relevant GitHub Issues and their status.
9. Inspect the current Git state and recent commits.
10. Identify the correct next task before making changes.

Do not rely on memory of previous sessions.

If project records conflict, investigate the history and reconcile them without losing information.

## 1.3 Task management and acceptance

The user does not accept work because Codex says it is complete.

When implementation is finished:

- Update the relevant GitHub Issue.
- Record the implementation and commit.
- Set the issue to `Awaiting User Verification`.
- Do not close it.

The user must personally verify the live production site.

If verification fails:

- Reopen the same issue.
- Preserve the original requirements.
- Record the failed attempt and evidence.
- Refine the fix.
- Do not create a duplicate issue for the same defect.

Small observations and visual nitpicks must be recorded. Do not assume they are unimportant.

Work on only one or two closely related implementation issues at a time. Preserve unrelated observations for later.

## 1.4 Preserve working functionality

Do not redesign or rewrite working features without a reason.

Before changing existing behaviour:

- Identify what currently works.
- Identify the exact defect or missing functionality.
- Understand dependencies.
- Make the smallest coherent change.
- Test the affected behaviour.
- Check for regressions.

Avoid unrelated cleanup and scope creep.

---

# 2. Current environment and deployment restrictions

EdgeOS currently uses vanilla HTML, CSS and JavaScript. There is no conventional build step.

Production is hosted on here.now.

The only production site is:

`https://keen-mango-7h4k.here.now/`

The site slug is:

`keen-mango-7h4k`

Important restrictions:

- Never create another here.now site.
- Never deploy to a different slug.
- Never use deployment as a way to test a new site.
- Do not deploy during Phase 0.
- Do not expose API keys, authentication codes, browser tokens or session credentials.
- Do not ask the user for passwords or session tokens in chat.
- If browser authentication is required, the user logs in directly through their browser.

The intended future deployment workflow is:

1. Commit and push to GitHub `main`.
2. Run CI checks.
3. Deploy the same existing production site.
4. Validate the deployed URL and version.
5. Record the commit and deployment version.

The here.now API key must eventually be stored as the GitHub Actions secret:

`HERENOW_API_KEY`

Deployment must fail closed if the secret is missing or invalid.

Use normal Git history. Never force-push or rewrite history to roll back. Use `git revert` and push.

Do not request a here.now authentication email code until deployment is fully designed and genuinely ready.

The current static host does not provide a complete backend, database, account authentication or scheduled server-side processing. Do not pretend otherwise. Evaluate the backend and storage requirements before designing features that depend on them.

Prefer short-lived GitHub Actions jobs for scheduled or manual processing where appropriate. Do not create permanent local services or unnecessary background processes.

---

# 3. Immediate objective: consolidate the project before implementation

Start by auditing the repository and existing project records.

Do not begin by changing the UI.

First establish:

- What has already been implemented.
- What is working.
- What is incomplete.
- What has been reported but not recorded.
- Which issues are already closed.
- Which issues await user verification.
- What architecture exists.
- What integrations exist.
- What research materials are available.
- What deployment process exists.
- What is missing or unreliable.

Create or consolidate all required project documentation.

Preserve the history and intent of existing tasks. Do not erase older observations merely because they have been merged into a larger issue.

The GitHub Issues tracker must become sufficiently complete that a new Codex session can determine the correct next task without asking the user to repeat previous instructions.

Phase 0 acceptance criteria:

- All project instructions and core documents exist and are consistent.
- All known backlog items are represented.
- Research materials are indexed.
- Architecture and integration assumptions are documented.
- Relevant GitHub Issues exist and have correct statuses.
- Deployment instructions are safe and specific.
- CI/deployment workflow is validated or its blocker is documented.
- No production deployment has occurred.
- No second here.now site has been created.
- No unnecessary UI changes have been made.

Commit and push the documentation and safe configuration changes to GitHub without rewriting history.

---

# 4. Product vision

EdgeOS is intended to become a private trading research and operating platform.

It should eventually support:

- Monitoring live and historical trading accounts.
- Importing and reconciling NT8 and MT5 executions.
- Organising strategies, implementations and versions.
- Analysing actual account performance.
- Running Python-based research and backtests.
- Plotting equity curves, drawdowns and trades.
- Comparing strategies, versions, platforms, accounts and portfolios.
- Testing hypotheses and market regimes.
- Performing robust statistical validation.
- Generating and reviewing strategy code.
- Supporting an AI research workbench.
- Producing reports and portfolio analysis.
- Integrating relevant market information and economic-calendar data.

This is not intended to be a static collection of strategy cards and hardcoded performance figures.

It must become a dynamic application in which the displayed information responds to the selected strategy, account, platform, dataset, date range and measurement method.

The following sections explain one of the most important parts of that vision.

---

# 5. Critical product requirement: Overview equity curve and Strategy Monitor

This is a major product requirement. Do not treat it as a minor chart enhancement.

The Overview page currently displays an equity curve that effectively combines multiple strategies into one view.

That is insufficient.

A combined curve can show general performance, but it does not tell the user how an individual strategy, platform or account has performed.

For example:

The user wants to answer:

- How did Tokyo Coil perform in dollars over the previous quarter?
- How did Tokyo Coil perform specifically on MT5?
- How did Tokyo Coil perform on a particular account?
- How did all MT5 strategies perform together?
- How did all strategies perform across all connected accounts?
- How did a strategy's actual execution compare with its historical Python backtest?
- Which trades contributed to the selected equity curve?

The Overview equity curve must become a dynamic analytical view rather than a hardcoded, permanently aggregated chart.

## 5.1 Three primary control groups

The equity curve should have three distinct control groups.

**Control group 1 — Time range**

Allow the user to select the time period being analysed.

The chart and associated trade data must respond to the selected range.

**Control group 2 — Measurement and display mode**

Support:

- Currency.
- R-multiple.
- Percentage.

When currency is selected, support the display currencies defined in the display settings:

- USD.
- EUR.
- GBP.
- CHF.
- CAD.
- AUD.
- JPY.

Changing the display mode must not change stored trading calculations or source records.

The definition of R and percentage must be explicit. Do not use inconsistent denominators or silently mix different risk conventions.

**Control group 3 — Data scope**

This is the most important control.

The user must be able to choose what the equity curve represents.

At minimum, investigate and design the following scopes:

1. All strategies across all available sources and accounts.
2. All strategies on one selected platform, such as NT8 or MT5.
3. All strategies on all connected accounts.
4. All strategies on one specific account.
5. One specific strategy across available implementations and accounts.
6. One specific strategy on one selected platform.
7. One specific strategy on one selected account.
8. Where meaningful, a specific strategy, platform and account combination.

Do not simply put all these choices into one confusing dropdown.

Research the best interaction model. It may use a scope selector followed by contextual selectors, a hierarchy, tabs or another clear pattern.

The user must always be able to understand exactly what the chart currently represents.

Display the active scope clearly.

Provide an obvious way to reset or broaden the selection.

## 5.2 Example of the required behaviour

Suppose the user selects:

- Strategy: Tokyo Coil.
- Platform: MT5.
- Time range: Previous quarter.
- Display mode: USD.

The equity curve must show only the relevant Tokyo Coil MT5 performance within that period.

The associated trade list must show only the trades belonging to that same selection.

It must not include:

- Other strategies.
- NT8 trades.
- Unrelated accounts.
- Unrelated backtest results.
- Trades outside the selected date range.

If the user selects a specific account, the chart and trades must reflect that account.

If the user selects all MT5 strategies, the chart must reflect the relevant MT5 strategies, not all platforms.

If the user selects all strategies, the chart may show the consolidated view, but the aggregation must be transparent and technically valid.

This must be dynamic. It must not depend on hardcoded strategy-specific chart data.

## 5.3 Chart and trade-list synchronisation

The chart and trade list must be driven by the same selection and data query.

When the user changes:

- Time range.
- Strategy.
- Platform.
- Account.
- Data source.
- Measurement mode.

The relevant chart and trade information must update consistently.

Selecting a strategy in the Strategy Monitor should update the Overview equity curve to that strategy's relevant data.

For example:

The user selects Tokyo Coil under MT5 in the Strategy Monitor.

The Overview equity curve changes to Tokyo Coil's MT5 performance.

The trade list changes to Tokyo Coil's MT5 trades.

The active selection is made visible so the user knows what they are examining.

The interaction should not require manually navigating to a separate page just to isolate the strategy.

However, the user must also be able to open the dedicated strategy detail page when they want deeper analysis.

Research the best interaction pattern so selecting a row to filter the Overview is not confused with navigating to the Strategy Library.

## 5.4 Data correctness and aggregation

The chart must never imply that incompatible data is directly comparable.

Important requirements:

- Do not sum raw dollar P&L across instruments and present it as a universally comparable measure.
- Use risk-normalised measures where appropriate.
- Define the R calculation and source risk.
- Make percentage denominators explicit.
- Currency conversion requires a valid FX source and timestamp.
- Never change stored values just to change display currency.
- Do not combine backtest, OOS, paper, simulated, manual and actual execution records without an explicit and clearly labelled comparison model.
- Distinguish realised results from floating/open-position information.
- Distinguish account equity from cumulative trade P&L where both are available.
- Do not manufacture trade-level data from daily account statistics.
- Do not plot a fabricated curve when the source only provides aggregated account statistics.

Investigate whether the appropriate curve should be based on cumulative realised trade P&L, account balance, account equity or multiple selectable measures.

Document the advantages and limitations of each.

Missing data, stale data, incomplete history and unsupported combinations must have honest empty or warning states.

---

# 6. Strategy Monitor — expand it into a useful interactive monitoring component

The Strategy Monitor on the Overview page is intended to be an extension of the Strategy Library.

It is not supposed to remain a static, sortable list of strategy names.

The current card is too limited:

- It cannot be meaningfully interacted with.
- The user cannot select a strategy to inspect its performance.
- Its tags are unclear.
- Its information is not organised around useful monitoring workflows.
- It does not adequately distinguish historical strategy research from actual account executions.

The Strategy Monitor must be researched and redesigned as a functional monitoring interface.

## 6.1 Its relationship with Strategy Library

Keep these concepts distinct:

**Strategy Monitor**

An operational Overview component. It provides a useful summary of strategies, accounts, platforms, deployment status and performance.

It allows the user to select a strategy, account or platform and drive the Overview equity curve and trade information.

**Strategy Library**

A separate, dedicated application page.

It is the organised catalogue of canonical strategies, platform-specific implementations, versions, configurations, research history, backtests and related information.

The Monitor should provide a useful operational window into the strategies represented in the Library.

It should not become a second, inconsistent Strategy Library.

## 6.2 Investigate different monitoring views

The user has suggested several possible views. Treat them as design requirements to investigate, not as a final predetermined layout.

Potential views include:

- Strategy Overview.
- Accounts Overview.
- NT8.
- MT5.
- Historical/Research Data.
- Actual Account Executions.
- Strategy-specific monitoring.
- Platform-specific monitoring.

Determine whether these should be tabs, filters, nested views, expandable sections or another interface.

The design must make it obvious whether the user is looking at:

- A strategy's historical research.
- A backtest.
- An actual account's executions.
- A platform's aggregate performance.
- A specific strategy's live or historical account activity.

Do not force every possible dimension into one overcrowded card.

The component must remain usable and understandable.

## 6.3 Historical research versus actual account activity

This distinction is especially important.

The user has suggested a historical-data view that could compare Python-generated strategy trades with normalised closed trades from live accounts.

Explore this carefully.

The application should eventually support:

**Research / Engine data**

- Python-generated backtest trades.
- Walk-forward results.
- Out-of-sample results.
- Final holdout results.
- Other explicitly identified research runs.

**Account / Execution data**

- Actual NT8 executions.
- Actual MT5 executions.
- Closed trades.
- Open positions, where supported.
- Account-level performance.
- Platform-specific execution information.

**Comparison**

Where valid, allow the user to compare historical research results with actual account executions.

This might involve two clearly labelled equity curves, an overlay, a comparison table or another appropriate representation.

Do not silently merge the two datasets into one trade ledger.

Do not present a Python backtest as if it were an actual account execution.

Do not present actual execution history as if it were a backtest.

The design must preserve the distinction while still allowing meaningful comparison.

Research whether the best product structure is separate Research and Accounts views, with an explicit Comparison mode, or another model.

Make a recommendation and explain the trade-offs.

## 6.4 Strategy attribution from actual accounts

The user wants the account-monitoring side of EdgeOS to identify which actual trades belong to which strategies.

For example, a strategy deployed through EdgeOS should be identifiable through its platform implementation and deployment metadata.

Potential attribution sources include:

- NT8 strategy identifiers.
- MT5 magic numbers.
- MT5 order comments.
- Platform-native trade identifiers.
- Account mappings.
- Deployment IDs.
- Strategy implementation and version.
- Imported source metadata.
- Integration-specific identifiers.

Investigate how to map actual executions to the canonical strategy in the Strategy Library.

The intended relationship is:

Canonical strategy → platform implementation → version → deployment/instance → account → actual executions.

A strategy may have more than one implementation and more than one account deployment.

For example, Tokyo Coil may be an MT5 implementation deployed on one or more MT5 accounts.

The Monitor should be able to identify and display the relevant trades based on those relationships.

Do not assume that every integration supplies complete attribution information.

Myfxbook, for example, must not be treated as a complete trade-history source. Its available history can be limited and may not expose the identifiers needed for reliable strategy attribution. Native MT5 exports are required where complete trade-level history is needed.

Use native identifiers first for deduplication.

Handle partial fills correctly.

If attribution is ambiguous, flag it for review. Do not silently assign trades to a strategy.

## 6.5 Tags and labels

The current strategy tags are not self-explanatory.

Investigate:

- What each existing tag represents.
- Whether it describes platform, status, category, risk, deployment or something else.
- Whether it can be used as a filter.
- Whether it communicates useful information.
- Whether it is redundant.

Every tag must have a clear meaning and purpose.

If a tag does not help the user understand, filter, sort or monitor something, remove it or replace it.

Do not retain decorative labels that appear meaningful but have no defined semantics.

## 6.6 Interaction requirements

The Strategy Monitor must eventually support:

- Selecting a strategy.
- Selecting a platform.
- Selecting an account.
- Switching monitoring views.
- Filtering and sorting.
- Expanding or drilling into relevant information.
- Opening the relevant strategy detail or Library page.
- Synchronising selections with the Overview equity curve.
- Showing relevant trade information.
- Scrolling through a larger set of strategies without moving the whole page unexpectedly.

Support mouse, touch and keyboard interaction.

Keep the design responsive.

Do not make the user guess which elements are clickable.

## 6.7 Design before implementation

Do not immediately implement a speculative card layout.

First:

1. Inspect the current Overview page.
2. Inspect the existing Strategy Monitor.
3. Inspect the current equity curve and its data source.
4. Identify hardcoded and dynamic data.
5. Understand the current strategy/account/platform relationships.
6. Research external product references.
7. Produce proposed monitoring views.
8. Produce interaction flows.
9. Produce representative desktop and mobile prototypes or screenshots.
10. Explain the recommended information architecture.

The user wants a well-thought-out design, not a superficial visual refresh.

---

# 7. Strategy Library — dedicated product area

The Strategy Library is a separate page and a major future module.

It must be designed around canonical strategy identity, implementations, versions and research history.

One strategy should not become several unrelated entries merely because it has different platform implementations.

For example:

- One canonical strategy.
- An NT8 implementation.
- An MT5 implementation.
- Platform-specific configurations.
- Version history.
- Relevant backtests and research runs.
- Deployment/account relationships.

The page should eventually support:

- Strategy discovery and organisation.
- Categories and meaningful metadata.
- Strategy detail pages.
- Platform-specific implementation panels.
- Version selection and history.
- Configuration and parameters.
- Research and backtest results.
- Performance analysis.
- Related reports.
- Deployment/account information.
- Relevant source-code references.

Do not assume all strategies are available on every platform.

Known platform-specific distinctions include:

- Tokyo Coil: MT5-specific.
- Gold X9: MT5-specific.
- VWAP Pullback: NT8-specific.

The user expects this area to be researched and designed carefully before it is built.

Use RoboQuant and QuantLab as primary references for product structure and workflow. Do not copy proprietary code, branding or assets.

---

# 8. Mandatory product-reference research — DISC-01

This research must happen after the initial GitHub governance work and before detailed design and implementation of the Strategy Library, Backtesting, Reports and AI modules.

It does not block isolated UI bug fixes such as UI-01 or UI-02.

## Primary references

RoboQuant:

`https://roboquant.dev/dashboard?section=templates&conversationId=20d45de0-382c-45a2-8bc9-e2a4c1b115ff`

QuantLab:

`https://api-quantlab.com/algorithmen`

Secondary references:

- Vela.
- LuxAlgo.

## Research method

Use the available Chrome DevTools MCP or browser integration for genuine browser inspection.

Do not rely only on marketing pages, screenshots, API responses, source guesses or static DOM snapshots.

Actually navigate and interact with the applications.

Inspect:

- Main navigation.
- Dashboard sections.
- Tabs and menus.
- Strategy and template organisation.
- Strategy cards.
- Strategy details.
- Configuration and parameters.
- Backtesting workflows.
- Progress and loading states.
- Charts and metrics.
- Results and reports.
- Trade lists.
- Filters and sorting.
- Historical runs.
- AI sections.
- Editing and review workflows.
- Modals and controls.
- Hover, click and animation behaviour.
- Responsive layouts.
- Mobile behaviour.

Where useful, inspect computed styles, DOM structure and animation behaviour through DevTools.

Capture screenshots of meaningful states.

Record the browser, viewport and interaction being observed.

If authentication is required:

1. Inspect all accessible public sections first.
2. Identify exactly what is blocked.
3. Ask the user to log in directly through their browser when necessary.
4. Never ask for passwords or session tokens in chat.
5. Do not claim that inaccessible sections were inspected.

Use any official RoboQuant MCP capabilities only for read-only inspection.

Do not deploy strategies, place trades, modify accounts, execute paid operations or run expensive backtests/optimisations without explicit authorisation.

## Required research areas

### Application structure

- Overall information architecture.
- Navigation.
- Dashboard sections.
- Responsive behaviour.
- Relationship between major modules.

### Strategy and template organisation

- Categories.
- Cards.
- Detail pages.
- Parameters.
- Configurations.
- Versions.
- Platform support.
- Strategy discovery.

### Backtesting

- Strategy selection.
- Parameters.
- Instruments.
- Timeframes.
- Dates.
- Datasets.
- Progress.
- Equity curves.
- Drawdown.
- Trade results.
- Metrics.
- Comparisons.
- Run history.

### Reports

- Performance summaries.
- Equity and drawdown charts.
- Trade lists.
- Tables.
- Filters.
- Sorting.
- Exports.
- Detailed report navigation.

### AI

- Access and navigation.
- Projects and conversations.
- Strategy ideas.
- Proposals.
- Integration with templates and backtests.
- Editing and review.
- Iteration.
- Human approval.

### Visual and interaction design

- Colour.
- Typography.
- Icons.
- Spacing.
- Cards.
- Tables.
- Charts.
- Buttons.
- Hover and click behaviour.
- Loading.
- Animations.
- Transitions.
- Modals.
- Responsive and mobile layouts.

## Required research deliverables

Create:

- `docs/research/PRODUCT-REFERENCE-AUDIT.md`
- `docs/research/PRODUCT-FEATURE-MATRIX.md`
- `docs/research/EDGEOS-UX-ARCHITECTURE.md`

Also create or update a focused document for the Overview equity curve, Strategy Monitor and Strategy Library architecture if the findings warrant it.

For every significant feature, distinguish:

1. What was directly observed.
2. What is interpretation.
3. What is a proposed EdgeOS equivalent.
4. Technical dependencies.
5. Open questions.
6. Recommended action.

Classify proposed features as:

- Adopt.
- Adapt.
- Improve.
- Defer.
- Reject.

Do not present an inference as an observed fact.

---

# 9. Required architecture for trading data

The application must preserve clear data ownership and provenance.

## 9.1 Separate ledgers

Maintain two distinct conceptual ledgers.

**Engine ledger**

Contains trades generated by research and backtesting processes.

Examples:

- Python backtests.
- Walk-forward runs.
- Out-of-sample runs.
- Holdout runs.
- Paper and simulated research runs.

**Execution ledger**

Contains actual platform executions and imported account activity.

Examples:

- Actual NT8 executions.
- Actual MT5 executions.
- Imported closed trades.
- Open positions where supported.

The ledgers may be linked for comparison where justified.

They must never be silently merged.

## 9.2 Canonical entities

The architecture should account for:

- Strategy.
- Implementation.
- Version.
- Deployment.
- Account.
- Platform.
- Data source.
- Dataset.
- Research run.
- Trade.
- Execution.
- Instrument.
- Instrument specification.

Preserve provenance, source timestamps, timezones, daylight-saving transitions, instrument specifications, futures rolls, commissions, slippage and swap where relevant.

Deduplicate using native identifiers first.

Handle partial fills.

Flag ambiguous attribution.

Preserve the difference between actual, backtest, OOS, paper, simulated and manual activity.

## 9.3 Data source limitations

Myfxbook is useful for account-level monitoring but is not a complete trade-history source.

Its `get-history` data is limited and may not expose the magic number needed for strategy attribution.

Its daily statistics can be useful for monitoring:

- Date.
- Balance.
- Pips.
- Lots.
- Floating P&L.
- Profit.
- Growth/equity.
- Floating pips.

Use native MT5 exports where complete execution history is required.

MT5 EA Publisher updates at approximately five-minute intervals while the terminal is open. Myfxbook Auto/Live is server-side.

Keep integration credentials and tokens server-side.

Do not expose them in browser JavaScript or public repository files.

## 9.4 Execution restrictions

EdgeOS is read-only for account monitoring.

Do not implement live order placement, modification or closing.

Do not change strategy execution logic or source code without explicit approval.

Specific guardrails:

- Sigma's no-stop behaviour is intentional. Do not add a stop.
- If one contract exceeds the risk budget, skip the trade. Never round up.
- Do not infer market regimes from P&L alone. Use actual market data.
- Do not sum raw dollar P&L across instruments as if it were directly comparable.
- Python cannot directly execute `.mq5` or NinjaTrader `.cs` code. Faithful platform ports/adapters and parity tests are required.

---

# 10. Existing UI backlog — preserve the following requirements

Audit the existing GitHub Issues first. Update or merge existing issues rather than creating duplicates.

Keep the following IDs where they already exist.

## UI-01 — Equity chart peak-marker integrity

At non-fullscreen viewport sizes, pinning the sidebar causes some high/peak dots on the equity curve to disappear. Unpinning restores them.

Investigate chart geometry, rendering, resizing and clipping.

The chart must display the same correct data regardless of sidebar state or viewport.

## UI-02 — Theme transition synchronisation

The main page and cards change theme promptly, but the sidebar lags.

Synchronise the whole interface.

## UI-03 — Professional icon redesign

Redesign the Settings logo, navigation icons and especially KPI icons.

Use a coherent visual system for stroke, size, alignment and weight.

Avoid generic-looking icons.

## UI-04 — Light-mode foundation and card separation

Improve light mode through reusable design tokens.

Address:

- Page background.
- Card and panel separation.
- Surfaces.
- Borders.
- Opacity.
- Shadows.
- Text contrast.
- Overall brightness.

## UI-05 — Light-mode sidebar control states

Merge the previous UI-06 into UI-05.

Light mode only. Dark mode is already acceptable and should remain unchanged.

Address:

- Selected time-range control.
- Theme selector.
- Sidebar pin/unpin control.

Default and selected surfaces should use appropriate light-grey treatment.

Normal text and icons must remain readable.

Hover should provide a contrasting surface with white text/icons where appropriate.

Focus, pressed and selected states must be coherent.

Do not create a duplicate UI-06 issue.

## UI-07 — Needs Attention strategy-row contrast

Improve the entire strategy row, not just the strategy name.

Address:

- Strategy name.
- Supporting text.
- Metadata.
- Values.
- Status indicators.
- Status text.

Light mode currently lacks sufficient contrast.

Preserve meaningful profit, loss, risk and warning colours.

## UI-08 — Adaptive system-accent-aware theme

This is broader than changing the browser address-bar tint.

Research whether the browser or operating system actually exposes a usable system accent or dynamic palette.

If supported, investigate adapting:

- Brand colours.
- Logo.
- Sidebar.
- Navigation highlights.
- Buttons and controls.
- Cards and panels.
- Borders.
- Subtle page background hue.

Maintain consistent contrast relationships while adapting the hue.

Use controlled tint and opacity.

Preserve readable text and trading semantic colours.

Do not assume that wallpaper-derived Material You colours are available to ordinary websites.

If the browser does not expose a usable palette, retain the existing default brand palette.

Browser `theme-color` support is a minor part of this task.

Prototype and provide screenshots before final implementation.

Do not claim unsupported APIs exist.

## UI-09 — KPI definitions and Max Drawdown information

KPI definitions should be approximately three to four words.

Max Drawdown must retain its peak-to-trough date and elapsed duration.

## UI-10 — Strategy Monitor expansion

This is now a substantial product-design and functionality task.

Include all requirements in Sections 5, 6 and 7 of this directive.

The Monitor must support useful views, strategy/account/platform selection, interaction, scrolling, trade attribution and equity-curve synchronisation.

Do not treat it as merely a sortable list.

## UI-11 — Display controls

Support display currencies:

- USD.
- EUR.
- GBP.
- CHF.
- CAD.
- AUD.
- JPY.

Support currency, R and percentage display.

Changing display settings must not alter stored calculations.

## UI-12 — Strategy detail chart and metrics layout

Place the chart and metrics side by side at approximately a 2:1 width ratio.

Make the layout responsive.

## UI-13 — Desktop responsive layout

Address desktop responsiveness, especially narrow viewports with the sidebar pinned.

## UI-14 — Dedicated mobile navigation and layout architecture

Mobile must not simply be the desktop site squeezed into a smaller viewport.

Research and prototype at least:

- Top-down/drawer navigation.
- Adaptive sidebar navigation.

Evaluate:

- Navigation speed.
- Tap count.
- Screen space.
- Readability.
- Touch interaction.
- Nested pages.
- Strategy Library.
- Charts and tables.
- Portrait and landscape.
- Phones and tablets.

Produce screenshots and a recommendation.

The user has not approved a final mobile navigation model. Do not guess. Obtain approval before final implementation.

## UI-15 — Mobile pull-to-refresh

Implement only if it does not interfere with normal scrolling, charts or drawers.

## UI-16 — Table sorting

Support ascending and descending sorting.

Handle:

- Numeric values.
- Text.
- Dates.
- Missing values.

Sorting must respect active filters and work on desktop and mobile.

Do not sort every value as text.

Maintain visible sorting state.

## UI-18 — General button and pointer interaction audit

Audit:

- Buttons.
- Navigation.
- Sidebar.
- Table headers.
- Clickable cards.
- Dropdowns.
- Selectors.
- Tabs.
- Hover.
- Active.
- Pressed.
- Focus.
- Disabled states.
- Pointer cursors.
- Mouse clicks.
- Touch.

Create a consistent interaction system.

Avoid unnecessary animation.

## UI-19 — Mobile safe areas and browser viewport

Investigate:

- Android bottom navigation.
- Browser bottom URL bar.
- Settings being hidden.
- iPhone notch and Dynamic Island.
- Top and bottom background mismatch.
- `viewport-fit=cover`.
- `env(safe-area-inset-*)`.
- Dynamic viewport units such as `dvh` and `svh`.
- Fixed and sticky elements.
- Browser bars.
- Background extension.

Do not assume fixed `100vh` is sufficient.

Test dedicated mobile and desktop-site modes.

## UI-20 — Mobile desktop-site scrollbar usability

The current scrollbars are too small or difficult to use.

Investigate:

- Adequate hit area.
- Pointer dragging.
- Track interaction where supported.
- Wheel scrolling.
- Touch scrolling.
- Keyboard scrolling.

Do not implement a decorative scrollbar that does not actually work.

Do not break touch scrolling.

This is distinct from the Strategy Monitor's internal scrolling requirements.

## New equity-curve issue — create a stable ID

Create a dedicated issue for the Overview equity curve's dynamic scope and trade drilldown if this work is not already properly represented.

Use the next available stable UI issue ID, such as UI-21 if available.

Link it to UI-10.

Its acceptance criteria must cover:

- Time-range selection.
- Currency/R/percentage selection.
- Data-scope selection.
- Platform and account filtering.
- Strategy filtering.
- Strategy Monitor interaction.
- Matching trade-list filtering.
- Correct data provenance.
- Honest empty states.
- Valid aggregation.
- Responsive interaction.

Do not duplicate the same requirements across several disconnected issues.

---

# 11. AI Research Workbench requirements

The AI Workbench must not become a generic chatbot that produces strategies and declares them profitable.

It must follow a rigorous research process.

Requirements:

1. Establish a clear investment or trading thesis before code generation.
2. Separate source facts, author interpretation, our inference and hypotheses.
3. AI proposes; a human approves the thesis.
4. Use structured strategy specifications.
5. AI must not modify the core backtesting engine to improve results.
6. Protect against lookahead and data leakage.
7. Use known-good and known-bad controls to validate the research pipeline.
8. Use meaningful benchmarks and mechanism-preserving null models.
9. Examine candidate distributions, not just the single best result.
10. Model realistic costs, slippage and execution.
11. Separate in-sample, walk-forward, OOS and final holdout results.
12. Preregister pass/fail criteria and falsification tests.
13. Use statistical power and parameter-stability analysis.
14. Control for multiple testing and optimisation overfit.
15. Use dependence-aware bootstrap/resampling rather than simplistic IID assumptions.
16. Maintain a research log with sources, hypotheses, results and rejected paths.
17. Allow the system to reject a strategy honestly.

AI must not be allowed to manipulate the research engine to make a strategy look better.

Use the uploaded research materials as inputs where available.

---

# 12. Research materials and project index

Inventory and index the available project research materials.

Relevant sources include:

- `deep-research-report.md`
- `deep-market-research-report.md`
- `2026-09-07-conti-video-extraction.md`
- `4 Institutional Scalping Strategies Market Makers Keep HIDDEN (Automate Prop Firm Trading).txt`
- `Estimating Trading Strategy Returns Van Tharp's Expectancy Metric.txt`
- `1. Ways to Improve your Backtesting and Optimization Process Trading Strategy Development.txt`
- `I Found How a $60 Billion Hedge Fund Uses Machine Learning to Trade. I Tested It.txt`
- `1.2) Is your trading backtest a 'Stochastic Illusion' or a 'Real Edge' Algo Optimization Series.txt`
- `8.1) Using Optimization Profiles for Effective Parameter Value Selection Algorithmic Backtesting.txt`
- `1.1) Why a true trading edge is a scarce commodity Algorithmic Backtesting & Optimization Series.txt`
- `1.3) Random vs Long-Term Edge Example Algorithmic Backtesting & Optimization for Alphas.txt`
- `2.1) Using Statistical Power Analysis to improve Trading System Backtesting and Optimization Process.txt`
- `2.4) How to Extract Optimal Parameter Values in Optimizations using Statistical Power Analysis.txt`
- `9.1) The Importance of Choosing Robust Performance Metrics Criteria in Trading Optimizations.txt`
- `The 5 AI techniques behind a $60 Billion hedge fund's WINNING strategies.txt`
- `7.1) Best-Practice Walk Forward Design for Trading System Optimizations.txt`
- `3.3) Recognising 'Fake Edge' in Trading System Optimizations - Improve robustness in your backtests.txt`
- `3.1) Has your optimization overfitted your trading system Is it really making accurate predictions.txt`
- `Quantified-Strategies-E-Book.pdf`
- `Four Tips to Avoid Over-optimization.txt`

The uploaded archive `NQminute.7z` was previously marked inaccessible to one file-browsing tool. Verify actual availability before attempting to use or describe its contents.

Do not claim to have read a source that you could not access.

For each source, record:

- Availability.
- Subject.
- Relevant concepts.
- Which future EdgeOS modules it informs.
- Whether it has actually been reviewed.

Update `docs/PROJECT-INDEX.md`.

---

# 13. Corrected roadmap and execution order

Maintain this roadmap sequence.

1. Phase 0 — GitHub governance and project consolidation.
2. UI stabilisation — focused, small UI tasks.
3. DISC-01 — product-reference research and UX architecture.
4. Design system and module blueprints informed by research.
5. Secure dynamic data foundation.
6. Account monitoring and platform synchronisation.
7. Strategy Library and strategy detail system.
8. Python research and backtesting engine.
9. Backtest reporting and comparison.
10. AI Research Workbench.
11. Strategy Builder and code generation.
12. Portfolio Lab and Prop Firm Simulator.
13. Overview intelligence and Economic Calendar.
14. Production hardening.

The Overview equity curve and Strategy Monitor design must be considered alongside the dynamic data foundation and account-monitoring architecture.

Do not implement every phase at once.

Keep each implementation task small and testable.

Reference research must inform major modules before they are built.

UI-01 and UI-02 may proceed as isolated fixes while broader product research is being completed.

---

# 14. Additional product and trading guardrails

Known strategies include:

- Gold ORB (RBE).
- Vault Break.
- Overnight Bias ORB.
- Open Drive.
- NQ Precision Bot.
- Opening-Shock Continuation.
- Sigma ORB.
- Flash ORB.
- Tokyo Coil.
- Gold X9.
- Noise Band Momentum.

Do not assume all strategies have the same platform implementation.

Do not modify execution logic without explicit approval.

Preserve the distinction between canonical strategy identity and platform-specific implementations.

Do not use account P&L alone to infer market regimes.

Do not assume a backtest and live execution are interchangeable.

Do not expose private account data, proprietary strategy source code, credentials or raw statements publicly.

---

# 15. Required design and research output for the new Strategy Monitor direction

The Strategy Monitor and Overview equity curve require more than a backlog description.

After completing the initial governance work, investigate and document the product architecture.

Create a focused design document, for example:

`docs/research/STRATEGY-MONITOR-AND-LIBRARY-ARCHITECTURE.md`

It must cover:

### A. Information architecture

Show how the following relate:

- Overview.
- Overview equity curve.
- Strategy Monitor.
- Accounts.
- Platforms.
- Strategy Library.
- Strategy detail.
- Historical research.
- Actual execution history.
- Backtest reports.

### B. Data relationships

Show how a canonical strategy connects to implementations, versions, deployments, accounts and executions.

Explain how historical research data remains separate from actual execution data.

### C. Equity-curve scope model

Define all supported scope combinations and how users select them.

Include examples such as:

- All strategies.
- All NT8 strategies.
- All MT5 strategies.
- One account.
- All accounts.
- Tokyo Coil across all available executions.
- Tokyo Coil on MT5.
- Tokyo Coil on one MT5 account.

### D. Interaction flows

Show what happens when the user:

- Selects a strategy in Strategy Monitor.
- Selects a platform.
- Selects an account.
- Changes the time range.
- Changes currency/R/percentage.
- Opens a strategy detail page.
- Switches between research and account data.
- Compares backtest and actual execution.

### E. View and navigation alternatives

Compare at least two sensible approaches for the Strategy Monitor's expanded views.

Explain the advantages and disadvantages.

Do not assume the user's brainstorming has already decided the final design.

### F. Tags and metadata

Define each proposed tag, its purpose and whether it supports filtering or sorting.

### G. Desktop and mobile designs

Show how the same information architecture works on desktop and mobile.

The mobile layout must be designed intentionally, not squeezed into the desktop layout.

### H. Technical dependencies

Identify what requires:

- Frontend changes.
- Data-model changes.
- Backend services.
- Account integrations.
- Import/reconciliation.
- Query and aggregation logic.
- Charting changes.
- Authentication and permissions.

### I. Open decisions

List decisions that genuinely require user input.

Do not ask the user questions that research or technical investigation can answer.

Provide a recommended approach with reasons.

---

# 16. Implementation and evidence standards

For every future implementation:

- Inspect the existing code before changing it.
- Identify the responsible layer.
- Keep changes narrow.
- Preserve existing behaviour.
- Run relevant tests.
- Inspect browser behaviour.
- Check desktop and mobile where relevant.
- Capture screenshots for visual changes.
- Record the exact commit.
- Update GitHub Issues and documentation.
- Do not claim success without evidence.

For UI work, actual browser verification is required.

HTTP checks, source inspection and CSS reasoning do not replace visual verification.

Use the connected browser or Chrome DevTools MCP where available.

If browser access is unavailable, report the limitation accurately.

Do not claim that a live-site test occurred if it did not.

---

# 17. What to do now

Execute this directive in a controlled sequence.

**First: project consolidation.**

Complete Phase 0. Audit the repository and GitHub Issues. Create or update all required documentation. Preserve all existing requirements and task history. Validate the safe deployment workflow without deploying.

**Second: product research and architecture preparation.**

Begin DISC-01 after governance is established.

Inspect RoboQuant and QuantLab using genuine browser interaction.

Inspect the current EdgeOS Overview, equity curve and Strategy Monitor.

Produce the research deliverables.

Give special attention to the new Overview equity-curve scope model and the relationship between Strategy Monitor, Strategy Library, historical research and actual account executions.

**Third: backlog and roadmap integration.**

Create or update the relevant GitHub Issues.

Ensure the new equity-curve requirements are explicitly represented.

Ensure UI-10 contains the expanded Strategy Monitor requirements.

Ensure the dedicated Strategy Library design and implementation are sequenced after the relevant research.

Ensure all dependencies are recorded.

**Fourth: stop before major feature implementation.**

Do not implement the new Strategy Monitor, equity-curve scope system or Strategy Library based on guesses.

Present the research, proposed information architecture, design alternatives, screenshots and recommendation.

The user must be able to review the design before major implementation begins.

Isolated, already-defined UI fixes may continue separately.

---

# 18. Final report required from this task

When finished, report:

1. What was audited.
2. Which project documents were created or updated.
3. Which GitHub Issues were created, updated, merged or closed.
4. Which requirements were preserved.
5. Which research materials were accessible and reviewed.
6. Which product-reference pages were actually inspected.
7. Which sections were blocked by authentication or other limitations.
8. What was learned from RoboQuant and QuantLab.
9. The proposed Overview equity-curve scope model.
10. The proposed Strategy Monitor information architecture.
11. The proposed Strategy Library relationship.
12. The key data-model and integration dependencies.
13. The screenshots and prototypes produced.
14. Any decisions that genuinely require user input.
15. The commit hashes pushed to GitHub.
16. The recommended next implementation task.

Do not claim that a task is user-verified.

Do not deploy production.

Do not create another here.now site.

The final result should leave EdgeOS with a coherent project-management system, a properly researched product direction and a clear, evidence-based implementation sequence.

The goal is not to rush features into the website. The goal is to build the correct product, preserve data integrity and avoid expensive redesigns caused by poor early decisions.