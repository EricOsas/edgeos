# Product-reference audit

## Authenticated-tour layer — 2026-11-10

The [adaptation plan and complete individual image ledger](ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md) add the saved authenticated evidence. The earlier sign-in/public observations below retain their original browser-context limits; they do not describe the later authenticated Templates tour.

The current requested collections are separate: Guides 48 PNGs (38 RoboQuant, 10 QuantLab), saved tour 127 PNGs, zero cross-collection exact hashes. The reported 116-artifact handoff predates the 288-file directory inventory. Each original is reviewed separately, including raw/prepared variants, duplicates and unusable states; no proprietary image or private account artifact is copied into Git.

Protected catalog/filter/search/sort and five-tab presentation were observed historically. NQ Precision's template ID is `2f358fd1-cfbc-49c7-b6e7-45fdc4fb7587`; most generic five-tab captures instead identify London Liquidity / IFVG `fdfb9229-a14f-40d5-92f4-5fabd4b2dfc2`. Identical/blank light phone/tablet images and stale selected-tab metadata do not fill responsive gaps. The source-grounded NQ exemplar keeps version-specific parameters and result provenance separate.

Saved RoboCharts grouped indicators, market-chart/grid/display controls and read-only pane affordances, account/provider choices and AI entry points are partial evidence. Menus, provider claims and executed interactions are labeled separately. The current chat has no attached authenticated tab; substantive account, AI and layout persistence workflows remain unobserved. DISC-01 remains open for review; no new runs, exports, account actions, implementation or publication.

**Preserved earlier record follows.** Its original observations, proposals and release evidence remain dated history.

2026-11-06, updated 2026-11-07. Governance was committed/pushed as `03acf6168f8d5263183b01bdd8841320d01b9591` before reference browsing; non-deploying [CI passed](https://github.com/EricOsas/edgeos/actions/runs/42261446649). UI-01/UI-02 candidate `c73796e0e19e182bf772aab50650180cac113048` was later pushed without deployment. This audit distinguishes **observed UI**, **provider claims**, **interpretation** and **proposed EdgeOS behavior**. The research browser submitted no credentials, account connection, purchase, backtest/optimizer run or strategy generation. The user is signed in to RoboQuant in the app, but Chrome does not share that authenticated context, so protected workflows remain unobserved.

## Primary pages actually inspected

| Page | Actual interaction/observation | Limit and evidence |
|---|---|---|
| [Requested RoboQuant dashboard](https://roboquant.dev/dashboard?section=templates&conversationId=20d45de0-382c-45a2-8bc9-e2a4c1b115ff) | Chrome displayed “You need to be signed in to view the dashboard.” Cookie dialog was rejected; actual Go to sign in link opened login. | This records Chrome's unauthenticated context, not a failed user login. The user is signed in in the app, but protected templates/conversation/workflows were not available to Chrome and were not inspected. [Screenshot](evidence/roboquant-initial-1440.jpg), [snapshot](evidence/roboquant-initial-1440.txt). |
| [RoboQuant login](https://roboquant.dev/auth/login) | Google, GitHub and email sign-in choices; account onboarding boundary visible. | No credentials were entered through the research browser. The app authentication context was not shared with Chrome. Logos/marketing language do not prove working integrations. [Screenshot](evidence/roboquant-login-1440.jpg), [snapshot](evidence/roboquant-login-1440.txt). |
| [RoboQuant public homepage](https://roboquant.dev/) | Browser exposed separate AI/backtest/optimizer/deployment/MT5/order-book/indicator/MCP modules and public tabbed illustrations. | All engine/live/AI/tool capability statements here are marketing claims. Attempt to select the broker-symbols MT5 illustration timed out; selected Connect tab remained unchanged. No successful tab interaction claimed. |
| [QuantLab algorithms](https://api-quantlab.com/algorithmen) | Four algorithm cards; platform/instrument/timeframe, free/premium labels, chart/metrics, detail/download actions. Monthly-return disclosure on Session Open Momentum expanded through an actual click. | “LIVE,” prop suitability and forward-test labels are provider assertions; original data/calculations were not validated. Disclosure is a visual grid rather than an exposed HTML data table. [Screenshot](evidence/quantlab-initial-1440.jpg), [snapshot](evidence/quantlab-initial-1440.txt). |
| [QuantLab Session Open Momentum detail](https://api-quantlab.com/algorithmen/session-open-momentum) | Actual View details navigation; summary metrics, capital curve, strategy/prop information, separate deep-dive and download actions. Tester file is described separately from live/demo use. | File was not downloaded/tested. Chart caption explicitly gates axis/values/time windows/forward test behind subscription. [Screenshot](evidence/quantlab-detail-1440.jpg), [snapshot](evidence/quantlab-detail-1440.txt). |
| [QuantLab deep dive](https://api-quantlab.com/algorithmen/session-open-momentum/analyse) | Actual deep-dive navigation; public backtest trade illustration, rule headings, Backtest & forward test heading and locked sections. | Full rule detail, reports/trades/Monte Carlo and downloads remain access-gated. Public example is labeled from a backtest; it is not account-execution evidence. |
| QuantLab curve-load motion | Four visible SVG curves used normalized `pathLength="1"`; stroke dash offset moved from `1` to `0` over 1.4 seconds after a 0.1-second delay with `cubic-bezier(0.35, 0.7, 0.2, 1)`, followed by an area fade. | 210 sampled frames describe presentation motion only, not result validity or an EdgeOS implementation. [Motion evidence](evidence/quantlab-curve-motion-1440.json). |
| [EdgeOS production Overview](https://keen-mango-7h4k.here.now/) | Actual 1440×1000 light page: research aggregate curve, time controls, eight Monitor rows and Needs Attention list. Native click selected Tokyo Coil; pointer hover exercised existing navigation. | No execution ledger/trade-list/unit controls observed. No production changes were made. Current row-click evidence below confirms scope gap. |

All primary captures were made after checking actual viewport. New tabs initially returned 800×600 despite launch configuration; explicit resizing reached 1440×1000 before evidence capture. Requested screenshot/snapshot output paths were rejected by the browser export guard in both workspace roots. Default native artifacts worked; authorized native file writes saved them into this repository. Large image data was split into bounded byte-copy calls after a 64,000-byte code-size rejection. This was export handling, not a browser-connection failure or user approval requirement.

## Current EdgeOS behavior: observed, not assumed

Native Monitor click changed first row class to `clickable selected`, kept Overview open and left rendered chart path unchanged. SHA-256 before and after: `0a2d62c57a68a1b34756c85eb7af97e9d0cc62f048707cbf4a1d507b46ff7016`. One rendered plot path was measured. This corroborates source audit: selection styling exists, dynamic chart scope does not. It does not claim native account attribution or a successful filtered query.

No console error/warning was found in the observed Overview session. Browser-computed light tokens include `--text: #172033`, `--muted: #596579`, `--surface: #f7f8fa`, `--border: #d8dee8`, `--accent: #3b82f6`, radius 6px; body font declares Public Sans/Inter/system fallback. Prototypes retain these neutral roles and restrict accent use to focus/selection.

Local-only review artifacts are [Monitor/mobile review](../prototypes/review.html) and its [scope-state check](../prototypes/review-check.html). They do not implement or deploy a new Monitor, equity-scope query, Strategy Library or backend.

| Impact | Finding | Existing issue |
|---|---|---|
| High | Research cumulative P&L is presented as portfolio equity; source/account/metric contracts must be explicit before dynamic aggregation. | DATA-01, UI-09, UI-21 |
| High | Monitor selection does not change chart; no matching trade list exists. | UI-10, UI-21 |
| High | Current daily aggregates cannot reconstruct individual trades or account/deployment/version history. | DATA-01, INT-01 |
| High | Source “30-day P&L” calculation is total net divided by active days. This is a source finding, not a new independent calculation. | UI-09 |
| Medium | Light Needs Attention content has visibly weak contrast; risk warnings must distinguish missing documentation from intentional no-stop design. | UI-07, UI-09; preserve Sigma guardrail |
| Medium | Current narrow/mobile complaints remain valid queued requirements; this pass does not repair production responsive behavior. | UI-13–15, UI-19–20 |
| Medium | QuantLab's measured curve reveal is reference evidence only; no EdgeOS curve reveal is implemented. | UI-22, [issue #36](https://github.com/EricOsas/edgeos/issues/36) |

## Secondary references: exact evidence boundary

Secondary investigation observed the public LuxAlgo/Vela chart, Quant entry points, model picker, watchlist and Workspaces navigation. The Workspaces menu showed `No workspaces yet`, `Show all`, `New workspace` and `Import layout`; these controls were observed, not executed. [Screenshot](evidence/vela-workspaces-1440.jpeg), [snapshot](evidence/vela-workspaces-1440.txt). Opening Journal displayed a `Journal every trade` dialog, promotional preview and free-account signup gate. This proves the public entry/gate only, not real journaling. [Screenshot](evidence/vela-journal-1440.jpeg), [snapshot](evidence/vela-journal-1440.txt). Investigation also browser-opened/read [LuxAlgo Vela charts](https://www.luxalgo.com/features/charts/) and [Strategies documentation](https://docs.luxalgo.com/platform/charts/strategies), then fetched/read [Journal dashboard](https://docs.luxalgo.com/platform/workspaces/journal/dashboard), [Journal compare](https://docs.luxalgo.com/platform/workspaces/journal/compare), [Trades log](https://docs.luxalgo.com/platform/charts/strategies/trades-log) and [Vela core](https://velacharts.dev/). Public `velacharts.dev/demo/` timed out and was not inspected.

The user confirmed that the requested Vela reference is LuxAlgo's charting platform. Official LuxAlgo documentation identifies Vela as that platform and the marketing page links to `https://vela.luxalgo.com/chart`. Vela Trading Systems/Exegy and Vela Exchange are distinct institutional/crypto products and outside this research target.

Observed public UI includes the chart, Quant entry points, model picker, watchlist, the empty Workspaces menu and the Journal signup preview. Documentation separates Strategies, Quant, Workspaces/Journal and Alerts, with Performance, Trades Analysis, Trades Log, Simulation and Prop Firms subviews. Provider docs describe account/date-scoped journal, explicit comparison, saved-run/cost settings and trade-log fields. Docs warn headline and trade totals may differ by cost treatment and screenshots use illustrative data. Protected journal records, workspace creation/import, broker synchronisation, performance workflows, strategy runs and provider performance claims remain unverified.

## Adopt / adapt / improve / defer / reject

- **Adopt:** explicit strategy-detail action; compact summary followed by dedicated performance/trades/analysis views; source/account/date context kept visible.
- **Adapt:** catalog identities/tags for EdgeOS canonical strategy → implementation → version → deployment/account records, with original metrics retained and unavailable values marked.
- **Improve:** one validated scope/query for chart and trade list; clear research versus execution separation; explicit equity/P&L/cost reconciliation and coverage gaps.
- **Defer:** RoboQuant protected workflows unavailable to Chrome, full QuantLab reports/downloads, protected Vela journaling/workspace creation/broker-sync/performance and strategy-run interactions, broker/AI/optimizer integration and advanced order-flow features.
- **Reject:** adopting provider profitability/live badges as evidence, silent backtest/account merging, automatic live deployment, marketing glow/gradient conventions or fake metrics to fill layouts.

Actual root browser tools: `mcp__chrome_devtools__list_pages`, `new_page`, `resize_page`, `take_snapshot`, `take_screenshot`, `evaluate_script`, `click`, `hover`, `list_console_messages`. UI Skills connection/guidance used `mcp__ui_skills__list_skills`, `get_skill`. No Inspo design-research call or Playwright run is claimed. Remaining protected research stays open in DISC-01; these limitations must survive design review.
