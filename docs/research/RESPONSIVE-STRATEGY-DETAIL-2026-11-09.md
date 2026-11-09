# Responsive overview and strategy-detail follow-up

Status: **Published / Awaiting User Verification** at `01M70M93BEK4A2C5C68ZRXKMSH`, source `aafedb06d11db085c73d93bc0156a87a4fc77aae`. [Exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/42660519526) passed. [Release proof](evidence/RESPONSIVE-STRATEGY-DETAIL-release-2026-11-09.json) verifies all 26 owner/public assets, 21 unchanged, plus [22/22 live Chrome DevTools cases](evidence/strategy-detail-live-2026-11-09/devtools-results.json), native keyboard and persisted-period checks. D-30 `01M704D04PR1NNQ79M9FVAP21D` is the verified release base/history. Physical-device acceptance remains pending.

## User acceptance and current scope

The user accepted the five-item phone bottom bar; the More-only full-logo overlay, dismissal, drag and no-shift behavior; and the quieter centered selection pills with tablet/Desktop-site sidebar preservation. These criteria are User Verified.

The remaining reported defects are oversized/one-column phone KPIs, wrapped range controls, and the monitor table leaving unused card width on shrunken desktop. The user also requested dynamic per-strategy charts, a shared Equity/Trades card, Builder in both sidebars, consistent sidebar icons, chart dates beneath headings, and removal of the redundant top-level Overview period.

## Findings and implementation choice

- At 600px and 750px phone widths, the previous 560px compact-container rule no longer applied while the old viewport rule forced one KPI column. Six native Chrome cases reproduced the phone-column and pinned-desktop table-width failures before changes. Extend the existing compact container rule through 780px; retain the existing smaller-than-240px exceptional fallback.
- `width: max-content` made the monitor table stop before the card's right edge. Use the table's normal 100% width and keep native contained overflow where its content cannot fit.
- Every strategy already has a real cumulative daily net-P&L series. The old detail renderer always preferred its PNG. Use one shared equity renderer for overview and strategy details, preserving per-canvas data, resize, hover, touch retention/cancellation, and outside dismissal. Keep all original curve values and overview calculations unchanged.
- The latest user correction places a source-grounded profile card first, with an essence/thesis, base asset, recorded period and platform-parameter subcards, capped by native Read more. Period and parameters are read-only until the Python/AI engines arrive. Recorded inputs and implementation defaults must be distinguished; missing information is explicit.
- One results card follows: equity above a Metrics subcard in the same Equity pane on every layout. Trades is the alternate tab in that shared results card. Both chart date ranges are smaller text beneath their headings; Overview has no duplicate top period.
- Builder sidebar entries open the existing labelled preview. Home and Portfolio reuse the bottom-bar SVG geometry; Settings uses a conventional filled gear. No Builder backend is introduced.
- Strategy monitor selection changes the Overview KPI cards and chart in place for the exact strategy/platform and existing selected period. The heading identifies that selection; All strategies restores the portfolio. Selection is keyboard accessible and survives period changes. Account and comparison selection remain future work.
- Strategy detail now has the same six range controls. They recalculate the metrics and filter completed trades by exit date. The profile's recorded period and parameters remain read-only. Range choice is shared across Overview and detail; All time restores the original recorded curves and metrics.

## Real trade rows and evidence boundaries

`build_strategy_trades.py` reads existing normalized reports, never runs a strategy engine, and emits one lazy-loaded `data/strategy-trades.json` asset. Its composite identity is `platform::strategy` because names repeat across platforms.

`data/strategy-profiles.json` is the second lazy-loaded runtime asset. It stores source-grounded summary, thesis, rules, parameters, parameter basis, variant, source note and parameter note fields; the private [provenance record](STRATEGY-PROFILES-PROVENANCE-2026-11-09.json) records its evidence boundary.

All nine NT8 strategies have 9,192 true closed-trade rows; MT5 NQ Precision has 796 completed-trade rows. These 9,988 rows reconcile to each eligible strategy's existing trade counts and net P&L to the cent. Other MT5 reports contain deal cashflows without reconstructed completed trades; their Trades pane says so explicitly and shows no invented rows.

Completed rows export only entry/exit timestamps, instrument, side, quantity and net P&L. Source filenames, account identifiers, deal IDs, balances and private metadata are excluded. The private [provenance record](STRATEGY-TRADES-PROVENANCE-2026-11-09.json) records source hashes and reconciliation. Timestamps retain their exported values; timezone conversion is not implied. The chart is labelled daily net P&L rather than a completed-trade sequence.

The same asset includes 33,752 daily activity records with date, net P&L, source-event count and closed-row count. Each uses its strategy's original business-day calendar plus actual event dates. Daily sample standard deviation, Sharpe, profit factor, active days, drawdown and counts reconcile across all 19 original records at their recorded precision. Detail drawdown retains the source's first-observation baseline; Overview keeps its original zero-baseline formula. These definitions are preserved rather than silently unified in this UI batch.

Detail metrics use neutral source-event and closed-trade/exit-row labels; they do not advertise MT5 deal counts as completed trades. Chart tooltip values are labelled cumulative P&L. Existing overview/library source-count definitions remain part of UI-10/DATA-01's separate metric-definition work.

Trade/activity data loads on first Trades use or first filtered detail-metrics request, is cached across strategy switches, paginates trades in groups of 50, and provides retry states after loading errors. This bounded read-only presentation does not implement account comparisons, engine runs, UI-21's broader query model or DATA-01's broader data architecture.

## Verification and release

Fresh takeover verification passed 18/18 detailed layout/browser cases and all 19 original curve identities, plus the separate 6/6 native mouse/touch cases. Direct Chrome DevTools checks passed [22/22 cases](evidence/strategy-detail-local-2026-11-09/devtools-results.json), covering 280–767px phones, tablet, pinned narrow desktop, Desktop-site and wide desktop in both themes. [Native keyboard input](evidence/strategy-detail-local-2026-11-09/native-keyboard.json) verifies shared range selection, monitor selection, and More opening/Escape dismissal without shifting the phone canvas. Original-value/data reconciliation, publisher safety and cloud coverage passed. Older range fixtures are scoped to Overview because the strategy chart now has its own controls.

The supplemental 30-case Playwright navigation run timed out without returning a result; no new pass is claimed from it. The completed original 18-case and native 6-case results are retained. All subsequent browser verification uses Chrome DevTools. Direct DevTools DOM/data assertions and browser-native input are recorded separately; physical-device acceptance remains pending.

Required: responsive/detail Chrome cases across both themes, all 19 original curve identities, true-row and unavailable states, tab keyboard behavior, pagination, loading retry, existing overview native-touch regressions, unchanged original data/calculations, sanitized-data/provenance tests, and publisher safety tests.

The reviewed runtime package grows from 24 to 26 assets by adding the sanitized trade and source-grounded profile JSON files; 21 existing assets remain unchanged. Original strategy aggregates and 19 chart image files remain byte-identical. Publisher preflight supports adding both required assets to the existing site's verified base; every new upload and the complete final manifest must be verified. Exact-source CI, fresh existing-site baseline, owner/public readback and live browser evidence remain release gates. Physical-device acceptance remains separate.

Tracking: [UI-12](https://github.com/EricOsas/edgeos/issues/13) and [UI-13](https://github.com/EricOsas/edgeos/issues/14) are Published / Awaiting User Verification for this bounded layout/detail batch. UI-05/UI-14/UI-19 retain that status. The delivered sidebar icon, monitor-selection and existing-record filter subsets are linked to UI-03/UI-10/UI-21; their broader scopes remain Backlog. Full Library gallery tabs remain LIB-01. [D-31](../DECISIONS.md) supersedes the older side-by-side detail layout.

After this fix release and the user's review, outline the logged-in mobile RoboQuant read-only investigation. Do not perform or implement that future investigation before review.

Review this release on phone, Desktop-site and desktop: confirm two phone KPI columns and one compact range row; monitor fill; monitor selection with exact strategy/platform headings and All strategies reset; sidebar Builder and icons; capped thesis/profile and read-only parameter basis; interactive equity above selected-period metrics; shared Trades with genuine rows or explicit unavailable state. Account/comparison scopes, editable parameters, engines, broader Library views and the RoboQuant investigation remain later work.
