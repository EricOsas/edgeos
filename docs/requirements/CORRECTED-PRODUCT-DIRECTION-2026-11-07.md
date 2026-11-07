# EdgeOS — Corrected Product Direction and Design Review Directive

This directive corrects the latest Strategy Monitor, Overview equity curve, Strategy Library and mobile-navigation proposal.

It supplements the existing master project directive. It supersedes conflicting recommendations in the previous prototype and design report, but does not cancel the existing governance, data-integrity, security, deployment or implementation rules.

This is a product-direction correction. Do not treat it as permission to immediately implement the proposed major features.

The user has reviewed the previous proposal and provided more specific requirements. Preserve these requirements accurately. Do not simplify them into generic design tasks.

## 1. First: reconcile the current project state

The previous delivery report records:

- Governance and project documentation consolidated.
- 36 GitHub Issues created, all still open at the time of that report.
- GOV-01 and DISC-01 awaiting user verification.
- UI-06 merged into UI-05.
- UI-17 remains unspecified.
- UI-04/UI-05 scheduled together as the next theme implementation.
- UI-01/UI-02 candidate commit: `c73796e0e19e182bf772aab50650180cac113048`.
- Consolidation and research delivery commit: `8668232c4d58d34ad86e1f418dfa6e30de459303`.
- CI passed for the reported delivery.
- Last recorded production commit: `74bb8fb321015500c29ce942f305cde496981fdc`.
- Last recorded production version: `01M6REW6B7WSZ9CKZV7RC7QTRJ`.
- No deployment occurred during that delivery.
- Task 2 remains open pending live user verification.
- Physical Android dismissal remains unverified.
- UI-22 curve reveal remains queued.
- The prototype is available at `docs/prototypes/review.html`.

Verify these records against the current repository, GitHub and deployment state. Do not assume they are still current without checking.

Do not repeat completed governance or product-reference work unnecessarily. Read the existing reports, research documents, prototype, evidence and GitHub Issues before making changes.

In particular, inspect:

- `docs/research/CONSOLIDATION-AND-FIX-REPORT.md`
- `docs/CHANGELOG.md`
- `docs/ROADMAP.md`
- `docs/BACKLOG.md`
- `docs/DECISIONS.md`
- `docs/ARCHITECTURE.md`
- `docs/INTEGRATIONS.md`
- `docs/PROJECT-INDEX.md`
- `docs/prototypes/review.html`
- The relevant UI-04, UI-05, UI-10, UI-14, UI-22 and equity-curve issues.
- The UI-01/UI-02 browser evidence.

Preserve existing history and issue IDs. Update existing issues instead of creating duplicates.

Do not deploy production or create another here.now site.

## 2. Fundamental correction: research must not depend on live accounts

The previous Strategy Monitor proposal was too deployment-first.

That is incorrect for EdgeOS.

A user must be able to use EdgeOS entirely for Python research and historical strategy development without ever linking a real trading account.

A strategy can exist in the Strategy Library, be tested against historical market data, generate Python backtest trades, undergo optimisation and validation, and remain a research-only strategy indefinitely.

It must still be visible, selectable and analysable in EdgeOS.

**A linked account is not a prerequisite for a strategy to exist, appear in the Monitor or have an equity curve.**

The architecture must explicitly support two independent paths:

### Path A — Research-only

A user can:

1. Create or register a strategy.
2. Store its thesis, logic and configuration.
3. Select its research implementation or intended platform.
4. Run Python backtests against historical datasets.
5. Generate trades and equity curves.
6. Perform walk-forward and out-of-sample testing.
7. Review performance, drawdown, robustness and statistical evidence.
8. Compare research runs and strategy versions.
9. Keep the strategy in the Strategy Library.
10. Continue research without connecting any account.

This path must work even when no account, deployment or actual execution exists.

### Path B — Account monitoring

A user can separately:

1. Connect or import account information through supported integrations.
2. Import actual executions.
3. Attribute executions to strategies where evidence supports attribution.
4. Associate them with platform implementations, versions and deployments.
5. Monitor actual account performance.
6. Compare actual executions with relevant research results where valid.

This path must not be required for Path A.

### The relationship between the paths

The Strategy Library is the common catalogue of canonical strategies.

Research results and actual executions are related to that strategy through separate data relationships.

A research-only strategy remains valid even if it has no deployment.

A deployed strategy may have research history, actual execution history, both or neither.

Do not make account linkage the centre of the product architecture.

Do not hide research-only strategies simply because they are not deployed.

## 3. Corrected Overview architecture

The Overview page should retain its existing clean visual language.

The previous shared evidence-scope prototype is too bulky and visually different from the current production site. Do not implement it as-is.

The current site is the visual reference.

The prototype should demonstrate information architecture and interaction, not impose a new design system on the production application.

Avoid:

- Large unnecessary control panels.
- Excessive headings.
- Additional dropdowns where compact controls already exist.
- Repeated labels.
- Oversized section containers.
- New visual patterns that do not belong to EdgeOS.
- Redundant controls for the same selection.

Reuse the current application's design tokens, spacing, typography, button treatment, chart styling and interaction language.

The objective is to improve functionality while preserving the visual cleanliness of the current Overview.

## 4. Overview equity-curve controls

The equity curve must be dynamic and respond to the user's selected data.

Its controls should be compact, integrated into the chart area and visually consistent with the current site.

There should be two compact pill controls around the equity curve, plus the main Strategy Monitor mode selector below it.

### 4.1 Time-range pill

Replace the current separate time-range buttons with one coherent segmented pill:

`ALL | 1Y | 1Q | M | W | D`

The intended meanings are:

- ALL — all available history.
- 1Y — one year.
- 1Q — one quarter.
- M — one month.
- W — one week.
- D — one day.

Requirements:

- One continuous pill.
- Clearly separated options within that pill.
- Preserve the existing selected-option treatment where possible.
- Hover tooltips show the full meaning of each abbreviation.
- Keyboard accessible.
- Works on desktop and mobile.
- Does not become a dropdown on mobile.
- Does not create an additional heading or separate control section.

The selected range must filter the chart and its associated trade information consistently.

### 4.2 Measurement pill

Use a similarly compact pill for:

`Currency | R | %`

These options control how performance is displayed.

Do not use:

- A dropdown.
- A separate measurement section.
- An additional heading.
- A large settings panel.

Position the pill naturally around the equity curve, using the existing visual language.

Changing the measurement must not change stored calculations or source data.

Define the R calculation and percentage denominator explicitly. Never use inconsistent risk conventions.

### 4.3 Currency belongs in Settings

Remove currency selection from the Overview page.

The user wants the preferred display currency controlled through Settings.

Supported currencies must include:

- USD.
- EUR.
- GBP.
- CHF.
- CAD.
- AUD.
- JPY.
- NGN — Nigerian Naira.

Use the globally selected display currency whenever the equity curve is in Currency mode.

Do not add a second currency selector to the Overview.

Currency conversion must use a valid FX source and timestamp. If conversion is unavailable, show an honest fallback or warning rather than inventing converted values.

The Currency/R/% pill remains on the Overview. The currency choice itself belongs in Settings.

### 4.4 Responsive behaviour

The time and measurement pills must work at desktop, tablet and phone widths.

On narrow screens:

- Keep the controls compact.
- Preserve readable labels.
- Avoid clipping.
- Avoid accidental page overflow.
- Do not convert them into dropdowns merely to save space.
- Use a suitable responsive arrangement or controlled horizontal scrolling if necessary.

The existing visual language takes priority over inventing new controls.

## 5. Main Strategy Monitor selector: below the equity curve

The following selector must sit directly below the Overview equity curve:

`Research | Account / Execution | Comparison`

This is the primary control for the Strategy Monitor section.

It replaces the previous idea of a large, separate shared evidence-scope control area.

It should be a compact, integrated segmented control using the current EdgeOS visual style.

The selected mode determines what the Strategy Monitor displays.

The Monitor content then provides relevant filters and selections for the chosen mode.

The relationship must be clear:

- The mode selector chooses the data domain.
- The Monitor displays the relevant strategies, accounts or comparisons.
- Selecting a relevant Monitor item updates the equity curve.
- The time-range pill filters the displayed period.
- The measurement pill changes the displayed performance units.
- The chart and associated trade information use the same active selection.

Do not create two competing places where users must make the same selection.

### 5.1 Research mode

Research mode must display strategies and results from the research/engine side.

It must include:

- Python-generated research strategies.
- Strategies with completed backtests.
- Strategies with incomplete research.
- Strategies with multiple research runs.
- Strategies tested against different historical datasets.
- Research-only strategies that have never been deployed.
- Strategies that have no linked account.
- Relevant platform-specific implementations where they exist.

A research-only strategy must not disappear because it has no account.

The user must be able to select a research strategy and see its relevant historical equity curve and generated trades.

Where appropriate, allow filtering by:

- Strategy.
- Research implementation.
- Intended execution platform.
- Research run.
- Dataset.
- Instrument.
- Timeframe.
- Date range.
- Validation status.

Do not confuse the Python research environment with an actual NT8 or MT5 account.

A Python research result may investigate a strategy intended for NT8 or MT5. That does not mean it was executed on that platform.

Represent the research engine, intended implementation platform and actual execution platform as distinct concepts where necessary.

#### Research strategy links

Every research strategy shown in the Monitor should have a clear route to its canonical Strategy Library detail page.

If the strategy has an actual deployment or linked account, an additional relevant account/deployment link may be shown.

If it has no account, do not show a broken or misleading account link.

Use an honest label such as `Research only` or `Not deployed` where useful.

Research-only strategies must remain fully selectable.

### 5.2 Account / Execution mode

This mode displays actual account and execution information.

It should support:

- All accounts.
- A selected account.
- All relevant platforms.
- NT8.
- MT5.
- Strategy-specific actual executions.
- Actual closed trades.
- Open positions where supported.
- Account-level performance.
- Unattributed or ambiguous executions requiring review.

The user must be able to filter by platform, account and attributed strategy.

Only actual account/execution records belong in this mode.

Do not substitute backtest trades when actual account history is missing.

Each relevant row should provide a route to:

- The canonical Strategy Library entry, where attributed.
- The relevant account or deployment page.
- The relevant execution details.

Unattributed executions must remain visible in an appropriate review state. Do not silently assign them to a strategy.

### 5.3 Comparison mode

Comparison mode allows research results to be compared with actual account executions.

This is where the user can investigate how historical Python research compares with real execution.

Possible views include:

- Separate research and actual equity curves.
- A carefully designed overlay.
- Side-by-side performance summaries.
- Trade-level comparison where valid.
- A comparison table.
- Differences in drawdown, execution, slippage, costs and realised outcomes.

Do not assume an overlay is always statistically or visually appropriate. Research and recommend the best presentation.

Requirements:

- Research and execution data remain separate.
- Both sources are clearly labelled.
- The selected research strategy/run is identifiable.
- The relevant actual account/deployment is identifiable.
- Comparisons use defensible matching criteria.
- Missing actual execution history is explicitly shown.
- A research-only strategy remains represented, with a clear indication that no execution counterpart exists.
- Unmatched executions must not be falsely paired with research trades.

Only compare like with like where possible.

Matching should consider canonical strategy, implementation, version, instrument, timeframe, relevant deployment and account context.

If a reliable comparison cannot be established, explain why rather than producing a misleading comparison.

## 6. Strategy Monitor interaction and layout

The Overview Strategy Monitor may retain its table/list presentation.

The Strategy Library must not be forced into the same table layout.

These are different product components with different purposes.

### Overview Monitor

The Monitor should provide a compact operational view of the active mode.

It should support:

- Research strategies.
- Actual account strategies.
- Accounts.
- Platforms.
- Comparisons.
- Sorting.
- Filtering.
- Selection.
- Relevant links.
- Drilldown.
- Internal scrolling where required.

Do not turn it into a second full Strategy Library.

### Selection behaviour

When the user selects a strategy in Research mode:

- The equity curve changes to that strategy's selected research data.
- The trade information changes to only the matching research trades.
- The selected strategy is visibly identified.
- The time range is respected.
- The measurement mode is respected.

When the user selects a strategy in Account / Execution mode:

- The curve changes to the matching actual execution data.
- The trade information contains only matching actual executions.
- Account and platform selections are respected.

When the user selects a comparison:

- Both sources remain separately identifiable.
- The chart and trade information reflect the selected comparison.
- No unrelated strategy or account data is included.

### Links versus selection

Do not confuse selecting a Monitor row with navigating away from the Overview.

Use a clear interaction model:

- Selecting a row or its selection control updates the active chart scope.
- An explicit strategy link opens the Strategy Library detail page.
- An explicit account/deployment link opens the relevant account page.
- Comparison links open the relevant comparison or detail view.

Avoid ambiguous click behaviour.

### In-scope behaviour

If the prototype retains an `In scope` concept or control, define it precisely.

It must represent the items that match the currently active mode and filters.

It must not silently exclude research-only strategies.

Every displayed strategy should have a clear route to its Library page.

Where a real account/deployment exists, provide the relevant account route.

Where no account exists, show the research-only status without manufacturing an account relationship.

## 7. Strategy identity and attribution model

Preserve this relationship:

`Canonical Strategy → Implementation → Version → Deployment → Account → Executions`

Research runs and generated trades relate to the canonical strategy and relevant implementation/version, but do not require a deployment or account.

A strategy may have:

- Research history only.
- One or more platform implementations.
- Multiple versions.
- Multiple deployments.
- Multiple linked accounts.
- Actual executions on more than one account.

Do not duplicate canonical strategy identity merely because it has several platform implementations.

Keep the Engine ledger and Execution ledger separate.

The research side contains Python-generated backtest and validation trades.

The execution side contains actual NT8/MT5 executions and imported account activity.

Use native identifiers for attribution and deduplication wherever possible.

Handle partial fills.

Flag ambiguous mappings.

Do not manufacture trade-level history from daily account statistics.

Myfxbook is useful for account monitoring but is not a complete trade-history source. Use native platform exports where complete trade-level history and attribution are needed.

No live order placement, modification or closing.

## 8. Strategy Library redesign — bookshop/gallery presentation

The dedicated Strategy Library is a major product area.

The user prefers the RoboQuant-style presentation seen in its Templates section.

The Strategy Library should display strategies as a platform-separated gallery or bookshop-style collection.

It should not be a table.

The Overview Strategy Monitor may remain a table. Do not confuse the two requirements.

### 8.1 Platform-separated organisation

Organise the Library so that the user can browse strategies by platform or research environment.

Investigate a clear structure for sections such as:

- Python Research.
- NinjaTrader 8.
- MetaTrader 5.
- Other supported implementations, if applicable.

Do not assume every strategy is available on every platform.

Do not represent Python research as an actual live execution platform.

Clearly distinguish the research engine from the intended or available execution implementations.

Use platform sections, tabs or another clean organisation that resembles the clarity of RoboQuant Templates.

The user wants platform separation to be immediately understandable.

### 8.2 Gallery/grid presentation

Display strategies as individual cards in a deliberate gallery/grid.

Think of a well-designed bookshop:

- Each strategy has a recognisable visual identity.
- The name is immediately visible.
- The platform is obvious.
- The description communicates what the strategy does.
- Important metadata is presented consistently.
- Cards have a clear hierarchy.
- The user can browse the collection without reading dense tables.
- Selecting a card opens a dedicated detail page.

Do not make the design gimmicky or turn strategies into fictional book covers.

The bookshop analogy is about browsing, visual organisation and discoverability.

The result must look like a serious professional trading application.

### 8.3 Strategy cards

Research and propose an appropriate card information hierarchy.

Potential information includes:

- Strategy name.
- Short strategy description.
- Platform or research-environment badge.
- Strategy category.
- Instrument or market focus.
- Timeframe.
- Implementation availability.
- Version.
- Research status.
- Validation status.
- Deployment status where applicable.

Do not overcrowd cards with every possible performance metric.

Do not display fabricated performance figures.

A research-only strategy should look like a complete Library entry, not an incomplete or disabled card.

If a strategy has several platform implementations, preserve one canonical identity and provide clear implementation access.

Avoid creating unrelated duplicate strategies for NT8, MT5 and Python when they represent the same underlying strategy.

### 8.4 Strategy detail page

The detail page should provide the rigorous information that cannot fit on a gallery card.

Research the appropriate information architecture for:

- Strategy thesis.
- Logic summary.
- Market and instrument focus.
- Timeframe.
- Platform implementations.
- Versions.
- Parameters.
- Configuration.
- Source references.
- Research history.
- Backtest runs.
- Walk-forward results.
- Out-of-sample results.
- Drawdown and trade analysis.
- Validation evidence.
- Risk information.
- Deployment information.
- Linked accounts and actual executions where they exist.
- Related reports and comparisons.

The Library must work without account integrations.

Account and deployment information should be additional context, not a prerequisite for a complete strategy page.

### 8.5 Research the reference accurately

The user has identified RoboQuant Templates as the preferred presentation reference.

Inspect that section through a genuine authenticated browser session if available.

The previous research report recorded that the user's RoboQuant app login succeeded, but Chrome did not have that session and browser recovery failed.

Do not claim that the Templates section was inspected if it was not.

If the authenticated session is still unavailable:

- Use the user's explicit design preference as the direction.
- Inspect any accessible reference material.
- Document the access limitation.
- Ask the user to log in directly through the browser only if necessary.
- Never request passwords or session tokens in chat.

Do not copy proprietary code, branding or assets.

## 9. Mobile navigation — adaptive sidebar is the preferred direction

The previous proposal recommended a drawer.

The user prefers an adaptive sidebar.

Replace the drawer recommendation as the primary design direction.

Do not merely make the drawer narrower or rename it.

The mobile navigation should feel like a responsive version of EdgeOS's existing sidebar system.

### 9.1 Core model: permanently unpinned

The mobile sidebar should behave as a permanently unpinned sidebar.

Requirements:

- Default state is collapsed.
- Collapsed state shows navigation icons only.
- Expanded state shows navigation labels.
- The logo expands and contracts with the sidebar.
- There is no mobile pin/unpin control.
- There is no persistent mobile pinned preference.
- Existing desktop pin/unpin behaviour remains intact unless separately authorised to change it.

The user wants the compact sidebar to remain part of the mobile interface, rather than replacing it with a conventional drawer.

### 9.2 Navigation-item behaviour

When the sidebar is collapsed:

- Tapping a navigation item opens that page directly.
- Do not require the user to expand the sidebar before navigating.
- The icons must be recognisable and have accessible labels.

When the sidebar is expanded:

- Labels become visible.
- Tapping a navigation item opens the selected page.
- The transition and logo behaviour remain synchronised.

### 9.3 Expansion gestures

The user should be able to expand the sidebar through:

- Tapping an appropriate empty area of the sidebar.
- Tapping the sidebar edge.
- Dragging the sidebar open with a finger.
- Dragging it open with a mouse.

Investigate the most reliable gesture model.

Requirements:

- A drag threshold prevents accidental expansion.
- Pointer handling works for mouse and touch.
- Normal page scrolling is not hijacked.
- Charts and horizontal controls remain usable.
- Touch gestures do not cause unwanted navigation.
- The sidebar remains keyboard accessible.
- Reduced-motion preferences are respected.

Do not make the entire collapsed rail behave like an expansion button if that prevents direct navigation from its icons.

### 9.4 Responsive expansion behaviour

The sidebar should adapt to available viewport width.

**Wider mobile/tablet layouts**

When sufficient width is available:

- Expanding the sidebar should shift the main page content.
- It should behave like the expanded/pinned desktop presentation while it is open.
- It should not unnecessarily cover the page with a drawer overlay.
- Keep the interaction consistent with the desktop sidebar.

There is no mobile pin control or saved pinned state.

**Narrower desktop and narrow touch layouts**

When space is limited:

- Expansion should behave more like the existing desktop hover-expanded state.
- Avoid permanently consuming too much page width.
- The expanded sidebar may temporarily overlay the content where necessary.
- On smaller desktop layouts, selecting a navigation item should collapse the sidebar as the page loads.
- On narrow touch layouts, provide an equivalent temporary interaction without relying on hover.

Do not select arbitrary breakpoints without testing.

Use actual content-width requirements and representative viewport testing to determine when the sidebar should shift the page and when it should behave as a temporary expansion.

Document the exact interaction matrix.

Where behaviour is not fully specified, prototype the alternatives and explain the recommendation rather than silently guessing.

### 9.5 Logo and visual transitions

The EdgeOS logo must expand and contract with the sidebar state.

Use the existing logo assets and preserve their identity.

The transition must be synchronised with:

- Sidebar width.
- Navigation labels.
- Icon alignment.
- Selected state.
- Main content position.

Do not allow the logo or navigation labels to jump, clip or become misaligned.

### 9.6 Desktop compatibility

Do not break the already verified desktop sidebar behaviours.

The existing desktop behaviour includes:

- Hover expansion.
- Pinning.
- Unpinning.
- Logo positioning.
- Chart synchronisation.
- Reduced-motion support.

The mobile adaptive model must coexist with the desktop model without introducing regressions.

### 9.7 Prototype requirement

Update the mobile prototype to demonstrate the adaptive sidebar, not the drawer as the recommended direction.

Show at least:

- Narrow phone portrait.
- Wider phone or tablet portrait.
- Tablet landscape.
- Narrow desktop.
- Normal desktop.

Demonstrate:

- Collapsed navigation.
- Direct navigation from collapsed icons.
- Tap-to-expand.
- Edge expansion.
- Drag expansion.
- Wide-screen content shifting.
- Narrow-screen temporary expansion.
- Navigation-triggered collapse where specified.
- Logo transitions.
- Selected navigation highlight.
- Light and dark themes.

The user prefers adaptive sidebar navigation. Treat that as the selected design direction, but verify that the proposed interaction works at all relevant widths before implementation.

## 10. Theme requirements — preserve the latest approved direction

Do not lose the latest theme requests already recorded in the work log, consolidation report, UI-04 and UI-05.

The required light-theme surface relationships are:

| Surface/state | Required result |
|---|---|
| Light page | Brighter than cards |
| Light collapsed/unpinned sidebar | Matches page background |
| Light hover-expanded sidebar | Matches page background |
| Light pinned desktop sidebar | Darker than page background |
| Selected navigation highlight | Same colour across sidebar states |
| Dark compact `eos`, expanded `os` | White lettering |
| Light logos | Retain existing colours |

Additional requirements:

- Light-mode selected navigation highlight must be more visible than in the previous prototype.
- It must be easy to identify at a glance.
- Keep the same selected-state colour across collapsed, expanded, hover and pinned sidebar states.
- Preserve semantic trading colours.
- Do not make light mode excessively bright.
- Maintain adequate text/icon contrast.
- Keep the existing light logo colours.
- Synchronise the logo treatment with sidebar state.
- Do not change dark-mode behaviour unnecessarily.

UI-04 and UI-05 remain scheduled together as a focused theme implementation task.

Do not bury their requirements inside the mobile navigation redesign.

## 11. Curve reveal — explicit sequencing restriction

UI-22 is the equity-curve reveal animation task.

The user does not want it implemented yet.

**UI-22 must wait until after the Strategy Library redesign has been implemented and the user has verified that redesign.**

Keep UI-22 separate from:

- UI-01 peak-marker integrity.
- UI-02 theme-transition synchronisation.
- Other chart-resizing or rendering fixes.

The previous QuantLab curve-reveal observations may remain documented as research.

Do not treat the observed QuantLab animation as permission to implement the EdgeOS animation early.

The order is:

1. Strategy Library architecture and design.
2. User review and approval.
3. Strategy Library implementation.
4. User verification of the live Strategy Library.
5. Only then reconsider UI-22.

Do not bundle curve reveal into the Strategy Library work.

## 12. Corrected product architecture and interaction deliverables

Revise the existing research and prototype based on this directive.

Create or update the following documents:

### A. Strategy Monitor and Library architecture

`docs/research/STRATEGY-MONITOR-AND-LIBRARY-ARCHITECTURE.md`

It must explain:

- Research-only strategies.
- Account-linked strategies.
- The three Monitor modes.
- How the Monitor relates to the Library.
- Canonical strategy identity.
- Platform implementations.
- Research runs.
- Deployments.
- Accounts.
- Actual executions.
- Links between Monitor rows and detail pages.
- Empty and unmatched states.
- Filtering and selection behaviour.

### B. Overview equity-curve scope model

`docs/research/OVERVIEW-EQUITY-CURVE-SCOPE.md`

It must define:

- Time-range pill.
- Measurement pill.
- Settings-controlled display currency.
- Research mode.
- Account / Execution mode.
- Comparison mode.
- Strategy selection.
- Platform selection.
- Account selection.
- How chart and trade data remain synchronised.
- How aggregate views are calculated.
- How missing data is represented.
- Which selections change the chart and which change the Monitor.
- How the user can identify the active scope.

Include concrete examples:

1. All available research strategies.
2. One Python research strategy with no account.
3. All MT5 account executions.
4. One account.
5. Tokyo Coil research results.
6. Tokyo Coil actual MT5 executions.
7. Tokyo Coil research compared with a specific MT5 account.
8. A research-only strategy with no execution counterpart.

### C. Strategy Library design

`docs/research/STRATEGY-LIBRARY-DESIGN.md`

It must explain:

- Platform-separated organisation.
- Python Research versus execution platforms.
- Gallery/grid layout.
- Strategy card information hierarchy.
- Strategy discovery and filtering.
- Canonical identity.
- Multiple implementations.
- Strategy detail pages.
- Research-only entries.
- Account/deployment information where available.
- Responsive behaviour.

Include representative desktop and mobile screenshots.

### D. Mobile adaptive sidebar

`docs/research/MOBILE-ADAPTIVE-SIDEBAR.md`

It must define:

- Collapsed and expanded states.
- Direct navigation from collapsed icons.
- Expansion gestures.
- Wide-screen content shifting.
- Narrow-screen temporary expansion.
- Desktop hover and pin compatibility.
- Logo transitions.
- Breakpoint logic.
- Touch and mouse behaviour.
- Keyboard accessibility.
- Reduced-motion behaviour.
- Safe areas and viewport handling.

### E. Update project governance records

Update:

- `docs/ROADMAP.md`
- `docs/BACKLOG.md`
- `docs/DECISIONS.md`
- `docs/CHANGELOG.md`
- Relevant GitHub Issues.

Keep the existing issue IDs wherever possible.

Create a new issue only if a genuinely distinct requirement is missing.

Ensure UI-10 and the dedicated equity-curve scope issue reflect the corrected mode model.

Ensure UI-14 reflects adaptive sidebar navigation rather than the drawer recommendation.

Ensure the Strategy Library redesign has an explicit issue and acceptance criteria.

Keep UI-22 deferred until the required Library verification is complete.

Add Nigerian Naira to the existing display-currency requirements.

## 13. Correct the prototype without contaminating the production design

Update `docs/prototypes/review.html` or create a focused successor prototype.

Do not copy the previous shared evidence-scope presentation into production.

The prototype should demonstrate the correct interaction architecture using EdgeOS's existing visual language.

Required prototype areas:

1. Overview equity curve with compact time pill.
2. Overview equity curve with compact measurement pill.
3. Research / Account / Execution / Comparison selector below the curve.
4. Research-only strategies visible without accounts.
5. Account-linked strategy monitoring.
6. Comparison view with separate research and execution information.
7. Strategy selection driving the chart.
8. Strategy Monitor links to Library and account details where applicable.
9. Strategy Library platform-separated gallery.
10. Strategy detail entry point.
11. Adaptive mobile sidebar.
12. Corrected light and dark theme states.

Use representative data clearly labelled as prototype data.

Do not imply that prototype controls are connected to real accounts, real research runs or a production query system.

The previous prototype's main problem was visual inconsistency and unnecessary control complexity.

The revised prototype must feel like a natural extension of the current EdgeOS application.

The Overview should remain compact.

The Strategy Library may use a richer gallery presentation because it is a dedicated browsing page.

The mobile navigation should use the adaptive sidebar direction.

## 14. Data and chart correctness requirements

The corrected design must preserve the existing trading-data guardrails.

- Engine ledger and Execution ledger remain separate.
- Research-only strategies do not require accounts.
- Actual account executions are never fabricated from backtests.
- Backtest trades are never presented as actual executions.
- Do not merge datasets merely because they share a strategy name.
- Do not silently assign ambiguous executions.
- Use native identifiers for deduplication.
- Handle partial fills.
- Preserve platform, account, strategy, implementation, version and deployment provenance.
- Do not sum raw dollar P&L across incompatible instruments as if directly comparable.
- R and percentage denominators must be explicit.
- Currency conversion requires a valid FX source and timestamp.
- Account-level statistics must not be represented as complete trade-level history.
- Missing or stale data must be visible.
- Unsupported comparisons must have honest explanations.

The chart and trade list must use the same validated active scope.

When the user selects a strategy, the chart must not show other strategies' trades.

When the user selects a specific account, the chart must not include other accounts.

When the user selects Research, actual account executions must not silently enter the research curve.

When the user selects Comparison, the two sources must remain separately identifiable.

## 15. Required review and acceptance process

This task is a design and architecture correction, not a feature implementation task.

Complete the following:

1. Inspect the current production UI and existing prototype.
2. Inspect the relevant reports and research.
3. Reconcile the current GitHub Issues and task statuses.
4. Update the architecture documents.
5. Update the prototype.
6. Verify the prototype in an actual browser.
7. Capture representative screenshots.
8. Test the prototype at 375×1000, 768×1024 and 1440×1000, plus any additional widths needed for the sidebar transitions.
9. Test light and dark themes.
10. Test mouse, touch-style interactions and keyboard navigation where applicable.
11. Check page overflow and console errors.
12. Check reduced-motion behaviour.
13. Confirm that research-only strategies remain visible without accounts.
14. Confirm that Research, Account / Execution and Comparison show distinct data domains.
15. Confirm that selecting a Monitor item changes the correct chart scope.
16. Confirm that the Strategy Library is a gallery, not a table.
17. Confirm that mobile navigation uses the adaptive sidebar direction.
18. Present the revised architecture and screenshots for user review.

Do not implement the full Strategy Monitor, equity-curve scope system, Strategy Library or mobile navigation in production during this design-review task.

UI-04/UI-05 remain separate scheduled implementation work. Do not bundle unrelated changes into them.

Do not deploy production.

## 16. Final report

Report:

1. Which previous recommendations were corrected.
2. How research-only strategies are now represented.
3. How the three Monitor modes work.
4. How the Overview equity curve is controlled.
5. How the chart and trade list stay synchronised.
6. How the Strategy Monitor links to Library and account pages.
7. How the Strategy Library gallery is organised.
8. How canonical strategies and platform implementations relate.
9. How the adaptive sidebar works across viewport widths.
10. How the theme requirements are preserved.
11. Which GitHub Issues and documents were updated.
12. Which screenshots and prototypes were produced.
13. What was actually tested in the browser.
14. Any genuine unresolved product decisions.
15. The recommended implementation sequence.

Do not claim that prototype controls are production functionality.

Do not claim that protected reference pages were inspected unless they were.

Do not mark work user-verified.

Do not deploy.

The objective is a coherent EdgeOS product architecture in which research, actual account monitoring and comparison are all first-class workflows. A user must be able to research strategies without connecting accounts, monitor actual deployments when accounts are connected, and compare the two when valid data exists.

The design must feel like EdgeOS, not like a separate prototype bolted onto it.