# RoboQuant to EdgeOS adaptation plan — 2026-11-10

Status: research delivery complete for user review; design and implementation await explicit approval. This document scopes work, records evidence and preserves unresolved limits. It authorizes no runtime feature, account action, engine run or publication.

Review order: **one NQ Precision Bot strategy detail → Home / Overview → Accounts → AI Research Workbench → Charts**. Home is the existing Overview, not a second route. Canonical issues: [DISC-01 #22](https://github.com/EricOsas/edgeos/issues/22) and [LIB-01 #27](https://github.com/EricOsas/edgeos/issues/27).

## 2026-11-29 — adaptation proposal after the desktop reference refresh

**Proposal for review; no runtime approval.** One read-only DeepSeek V4.1 planning child completed; DeepAI reconciled its result against [the journal](PRODUCT-FEATURE-MATRIX.md), the owner's scope and `tabs`, `dialog` and `toolbar` guidance. The 2026-11-10 order below is historical. The new RoboQuant audit excludes the broken NQ exemplar from new workspace comparisons.

**Keep three surfaces distinct.** Catalog/recorded public showcase; owned strategy workspace; AI Workbench. Listing Chat is discussion, not AI (R73). A strategy/version, parameter config, saved run and its data provenance are independent records (R36–R40, R54–R65). Do not adopt external returns, copied trades, MAE/MFE assumptions, risk-floor rounding, paid mechanics or proprietary source. Run/edit/engine features require their own existing #23/#28/#29/#37/#49 gates, not proof of UI availability.

| #22/#30/#31 design option | Benefit | Cost |
|---|---|---|
| **A — Builder-local History and Files/Artifacts controls opening a bounded dialog on desktop or a sheet on phone (recommended first)** | Discloses only the needed workspace, with clear current chat/strategy context and minimal layout disruption. | Needs explicit focus return, dismissal and permission/persistence design; less simultaneous space for preview. |
| **B — persistent workspace panel with a dedicated narrow-screen history view** | More simultaneous room for lists, metadata, previews and independent scrolling. | Larger routing/sidebar change and more layout/focus risk; defer unless measured use requires it. |

**Proposed sequence and acceptance**

1. **#27 separate Library Cards slice.** Move the visible date range beneath the asset text and above the curve, top-left, `YYYY-MM - YYYY-MM`. Derive from actual first/last dates of the displayed curve/selected variant, without timezone shifts or invented coverage. Full dates remain accessible without a duplicate visible caption. Tiles, Monitor, Accounts and strategy detail are outside this first proposal. Test the X9 selected tier, narrow and pinned desktop, both themes, native hit targets and both supported engines; source data and calculations unchanged.
2. **Review a Builder-local UI before replacing its history sidebar.** Use labelled actions and actual in-page tabs only where content panels share a view; don't make the global rail or phone nav into tabs. Preserve Hybrid and accepted navigation. Prefer native `<dialog>` and a tested completed-gesture dismissal with Escape/focus return; use established keyboard behavior at Chromium 101, not `focusgroup` or popover as baseline. Check 320/390/768/1440 in both themes and use honest empty states. Do not copy Claude pixel offsets: the attached authorized probe establishes a centered desktop empty composer, different mobile empty placement and a compact opaque sticky started desktop composer. Retain EdgeOS's approved spacing and solve its distinct neutral focus/inset/real glass requests in their own repair scope, using [measured reference entries C01 onward](PRODUCT-FEATURE-MATRIX.md#2026-11-29--authenticated-claude-reference-journal).
3. **Review artifact/ownership contracts separately.** The owner requires folders and artifacts **per chat and per strategy**. Make each association explicit; strategy/version, saved-run/config lineage and chat output must not be conflated. RoboQuant's History/search/filter and Strategies/Artifacts controls are observed, not proof of reference storage, access rights or lifecycle. Claude measurements are geometry/workflow evidence, not permission to copy account state or model behavior. Test that general chat cannot inherit another strategy's files; no export, cloud sync, backend or paid changes without a separate decision. No new module route, mock artifacts or fake model capability is implied by this proposal.

## Evidence authority and recovery

The starting checkout was `main` at `7fc80d4b360b3faf4c612ec0151edad01c5669e4`, matching authenticated GitHub main and the successful [Static checks run 42716181820](https://github.com/EricOsas/edgeos/actions/runs/42716181820). Seven existing documentation edits and untracked D-32 release/browser evidence were inherited from the interrupted task. They are retained and reconciled, not reset.

All requested starting documents, DISC-01, LIB-01, the revised product directive and all 17 AI-01 requirements were examined before scoping changes. The accessible prior chat is **Proceed/take over the work the prior was handling before it…**, ID `01a1c101-89a3-7970-9d52-d7b28849e518`. Its final request is the five-module order above. Large earlier turns were recovered from the exact local JSONL transcript; a minimal app snapshot confirmed the latest request. The later handoff in chat `01a1c565-c8ae-7943-bfcf-13817caec07e` and its supplied saved-tour transcript were also read. The workspace's `Transcript.txt` is a Portfolio Research report, not the interrupted EdgeOS tour, and was not substituted for that tour.

Evidence labels used throughout:

| Label | Meaning | Boundary |
|---|---|---|
| Observed image | An actual local image was opened individually at its original pixel dimensions | A screenshot proves its visible state, not financial correctness or a successful workflow |
| Saved interaction | A saved browser output records the resulting state after an interaction | Opening a menu/tab is distinct from executing an analysis, connecting an account or saving settings |
| Metadata / AX | Route, controls, accessibility text or geometry recorded in text/JSON | Offscreen nodes, stale selection and a blank screenshot can conflict; neither is silently promoted to visual proof |
| Provider claim | Descriptive, promotional or member text rendered by the provider | It is not an EdgeOS metric, tested integration, approved strategy or live-readiness finding |
| Source fact | Behavior read in the exact user-owned implementation revision | It does not bind an old result to that revision without provenance |
| Interpretation / hypothesis | Explanation or testable premise beyond a literal source fact | Explicitly separate from verified mechanism |
| EdgeOS proposal | Product behavior recommended for later review | Not implemented or approved by this research delivery |

### Evidence ledger

| ID | Source | What it supports | Limit / disposition |
|---|---|---|---|
| H-01 | [Historical product-reference audit](PRODUCT-REFERENCE-AUDIT.md) and its original public/unauthenticated artifacts | The earlier managed Chrome session reached the sign-in gate; public QuantLab/Vela observations retain their original boundaries | Preserve that dated history. It does not negate the later authenticated Templates tour |
| G-01 | `C:/Users/Administrator/Documents/site/Guides/Roboquant-QuantLab images` | 48 PNGs: 38 filed under RoboQuant and 10 under QuantLab; desktop/mobile reference crops | All 48 hashes are unique. A crop's pixel dimensions do not establish the CSS viewport |
| T-01 | Supplied authenticated-tour handoff | Reported 116 artifacts: 64 text/AX, 48 PNG, 4 JSON | This is a historical count, not the current directory inventory; the original 116-file membership was not supplied as an immutable manifest |
| T-02 | `C:/Users/Administrator/Documents/site/roboquant-audit-2026-11-10` at audit start | 288 files: 110 text captures, 127 PNGs, 50 JSON files and one image-preparation Python file; includes resumed, raw, prepared and exploratory states | Review all 127 PNGs, including duplicates and rejected/blank captures. Do not count filenames as distinct successful responsive states |
| I-01 | [Sanitized 175-image ledger](evidence/ROBOQUANT-IMAGE-LEDGER-2026-11-10.md) | 48 Guides rows plus 127 authenticated-tour/resumed rows; dimensions, full hashes, duplicate groups, module/state boundary and privacy limits | 175/175 originals reviewed, 153 unique hashes, zero cross-collection matches; NQ setup remains separate from London five-tab layout evidence |
| T-03 | `resume-captures.json`, `continued-captures.json`, `prepared-images.json`, companion controls/AX/UI JSON | Capture labels, routes, requested/recorded viewports, theme, tab state and image preparation | Respect metadata/pixel conflicts. Preparation masks personal areas; no raw binary or private discussion is copied into Git |
| T-04 | Saved NQ setup/loaded, `resume-current-safe` and private NQ-detail scratch evidence | NQ Precision Bot template ID `2f358fd1-cfbc-49c7-b6e7-45fdc4fb7587`, mechanism and setup/Parameters affordances | NQ images show setup/detail, not the five result tabs. Private AX shows Back/Discussion/download/save/copy/use-template controls; no operation executed. The external ID is not an EdgeOS version/run ID |
| T-05 | Generic `template-*` and resumed `resume-london-*` detail captures | Existing Results / Chart / Trades / Risk / Prop Firm presentation for **London Liquidity / IFVG**, ID `fdfb9229-a14f-40d5-92f4-5fabd4b2dfc2` | Borrow layout patterns only. Never label London's results, charts or trades as NQ Precision |
| T-06 | Prior chat direct browser outputs, notably JSONL records 3591, 3610, 3631, 3645, 3654, 3757, 3773, 3874, 3896 and later account metadata | Market-chart controls, grouped indicators, layout sync toggles, account choices, dashboard/AI/settings affordances | Partial workflow observations; account connection, analysis jobs and coordinated-chart/persisted-layout behavior were not executed |
| R-01 | [Saved D-32 release proof](evidence/ANDROID9-CHROME101-release-2026-11-09.json) | Exact recorded version/source, historical owner manifest, public asset proof and native browser evidence | Preserve original timestamps and D-31 proof; fresh owner access is region-blocked |
| R-02 | [Fresh release reconciliation](evidence/D32-RELEASE-RECONCILIATION-2026-11-10.json) | All 26 public assets and root HTML match the D-32 source/package after focused network retries | Exact current live version remains unverified in this audit; public source equality cannot prove the owner version ID |
| S-01 | Exact user-owned [NQPrecisionBot.cs](https://github.com/EricOsas/Portfolio-Research/blob/aaedab7ef29183d722e53377257de1443c38349a/Source%20Codes/NT8/6.%20NQPrecision_NT/NQPrecisionBot.cs) | Completed-minute signals, print trigger, ATR brackets, sizing, time close and entry/recovery constraints | Read-only source review; no compile, backtest, source export or broker acceptance claim |
| A-01 | Installed Graphify 0.9.105 AST extraction through context-mode | 51 nodes / 179 relationships from existing `js/app.js`; current Overview, selection, detail, profile and trade owners | Zero external model input/output tokens. Structural and inferred call edges are not browser behavior proof; no corpus rebuild or hook installation |

### Collection reconciliation and privacy

These are **separate collections**: Guides has 48 unique image hashes; the tour has 127 files and 105 unique image hashes. There are **zero shared SHA-256 hashes across the collections**. Combined inventory is 175 PNG files and 153 unique hashes. Duplicate images are still opened separately.

The tour has nine exact-hash duplicate groups and 22 duplicate files beyond the first copy. In particular, the five light phone London Results/Chart/Trades/Risk/Prop images share one hash; the analogous five tablet images also share one hash, with matching raw duplicate groups. Some filenames claim Chart, Risk or Prop while metadata still selects Trades and the pixels are blank or clipped. Those files do not fill five distinct tab gaps. Early desktop Trades/Risk/Prop captures also share a hash; later `*-valid` captures must be used where their pixels and state agree.

Raw screenshots can contain account/profile imagery and private community discussion. The committed ledger records presence and safe module metadata, never credentials, private messages or account identifiers. Raw and prepared PNGs, raw AX/account JSON, proprietary source and provider assets remain local. The image-preparation script is recorded as an artifact, not executed here. No OCR/contact sheet substitutes for individual original-resolution review.

### D-32 release reconciliation

- Recorded D-32 version: `01M718HTKYFFD59QP5NMVT03X8`; source `7fc80d4b360b3faf4c612ec0151edad01c5669e4`; exact-source CI above passed.
- Saved version creation: `2026-11-09T22:58:49.104Z`; saved owner proof: `2026-11-09T22:58:53.641Z`; saved public proof: `2026-11-10T00:03:00.507Z`.
- Fresh public verification completed by **2026-11-10 16:09:39 WAT** (`15:09:39.966638Z`): 26/26 assets plus root HTML matched, including 25 byte-exact non-HTML assets. The complete root and `/index.html` equal committed HTML after removing only each unique, recorded nine-tag host metadata block. Three initial read timeouts required focused retries; none was treated as a match before succeeding.
- Fresh established read-only owner request returned HTTP 403. The connected host interface gave `region_blocked`, country `NG`. No restriction bypass or credential inspection was attempted. **The exact current owner version cannot be freshly verified.** D-32 is the superseding release identified by the user and saved proof, with its public source freshly confirmed; it is not newly claimed as a fresh owner-version verification.
- D-31 `01M70M93BEK4A2C5C68ZRXKMSH`, source `aafedb06d11db085c73d93bc0156a87a4fc77aae`, remains historical evidence in [its release record](evidence/RESPONSIVE-STRATEGY-DETAIL-release-2026-11-09.json).
- Saved live native DevTools matrices: HeadlessChrome/101.0.4950.0 **18 passed / 0 failed**, Chrome/150.0.7871.24 **18 passed / 0 failed**. These are automated engine checks. **Physical Tecno Camon 12 / Android 9 / Chrome 101.0.4951.61 acceptance remains pending.** UI-13/UI-19 stay open.

### Authenticated evidence versus historical public findings

Protected Templates was reached in the historical authenticated tour. Its catalog, platform/type filters, search/sort and the five detail-tab structure are saved evidence. The historical managed Chrome sign-in gate remains a true observation of that earlier browser context.

Fresh access in this audit: managed Chrome listed only `about:blank`; the current chat's in-app browser inventory contained no tabs, and native app inventory timed out. No authenticated page was freshly inspected. The audit therefore uses the saved tour and original images. No new catalog tour, backtest, optimizer, Monte Carlo, paid model call, gated source download, account connection or save/post action was performed.

| Known gap | Evidence now available | Honest outcome |
|---|---|---|
| Phone/tablet catalog navigation | `resume-catalog-*`, phone navigation/More/options captures and companion controls | Catalog responsive navigation is supported where pixels agree with recorded state; desktop/tablet retain broad navigation, phones show compact actions and More |
| Light phone/tablet catalog | Both-theme catalog captures at intended 360/384/414 phone, 780 landscape, 768/1024 tablet and desktop sizes | Distinguish requested viewport, recorded CSS viewport, raw DPR and normalized PNG size in the index |
| Tablet Chart / Risk / Prop Firm | Resumed London captures and UI metadata | Filenames/selected nodes alone are insufficient; identical/blank or stale Trades images leave visual gaps |
| Responsive NQ detail/setup | NQ setup/loaded, `resume-current-safe` and private detail artifacts | A light 658×1408 recorded setup exists; no complete phone/tablet both-theme NQ setup matrix or NQ Results/Chart/Trades/Risk/Prop state is evidenced. London responsive states are not substitutes |
| Detail interactions | Saved tab changes, chart fullscreen/hover and trade pagination; menus/plan gates where recorded | They prove navigation/control states, not new model jobs, fill validity or reproducible exports |
| Accounts / AI / market chart workflows | Direct saved controls and partial prior tour | Substantive connected-account detail, AI-approved research lifecycle and market layout persistence remain unobserved |

## 1. Single Strategy Library detail reference: NQ Precision Bot

### Identity and version boundary

Use one NQ exemplar; do not deep-design all 25 provider templates.

| Identity | Verified value / boundary |
|---|---|
| EdgeOS current discovery key | `NT8::NQ Precision Bot`; canonical strategy → implementation → version IDs remain DATA-01's contract |
| Reference provider template | `2f358fd1-cfbc-49c7-b6e7-45fdc4fb7587`; external reference only |
| User-owned implementation | NinjaTrader 8, `Source Codes/NT8/6. NQPrecision_NT/NQPrecisionBot.cs` |
| Inspected repository revision | Portfolio-Research `aaedab7ef29183d722e53377257de1443c38349a` |
| Git blob / bytes / SHA-256 | `08be567c146760e924a52a52a11f8ae3a6619eeb`; 145,320 bytes; `2a9be5cadf668a77d37a6db01376c6caaa3441757dd931f37f8b1994e8b0a6f1` |
| Source model identity | `NQPrecision_ETH_M1_Tick_v2` appears in recovery identity; it is not a verified semantic release number or a backtest run ID |
| Existing EdgeOS NQ trade records | 688 NT8 NQ DEC26 and 796 MT5 USTEC rows have entry/exit timestamps and are marked available. NQ MT5 is an available completed-trade exception; other MT5 event-only reports remain unavailable as completed trades |
| Current artifact omissions | The six-field public rows have no stable trade ID, implementation/version/run/dataset IDs, separately recorded costs, entry/exit prices or recorded stop/target fields |
| Validation context | Export-derived recorded results and source inspection; exact historical result-to-source-version mapping is unverified. No new replay, native compile or live acceptance |

The current source defaults at lines 1503–1509 are **one fixed contract**, cash risk 500 when cash sizing is selected, ATR14/50, stop 2.2 ATR, target **0.8 ATR**, RVOL14 band 0.5–1.5, regime band 1–2.5, range 09:30–09:45 ET, trigger 09:59:55, trade-until 11:00 and optional eight-minute close enabled. Tick-history mode defaults on. These describe only this source revision.

The provider showcase describes **six contracts and 0.3 ATR target**. The inspected README and existing NT8 profile also retain an older 0.3 target description; the MT5 recorded-test variant uses 0.8 / 2.2. Do not copy one version's parameters onto another result or silently change a result's provenance. Source behavior wins when explaining the inspected implementation; a recorded result keeps its own recorded inputs and unknowns.

The provider name, NinjaTrader implementation label and described mechanism match the NQ strategy family. Exact provider source/build hash is unavailable and was not downloaded; byte parity with the inspected EdgeOS-owned revision is not claimed. NQ's available images/AX prove detail/setup, including Parameters and run-context controls, while all five NQ result tabs remain **unobserved**. The specification below is an EdgeOS proposal informed by the NQ mechanism and separately identified London tab-layout evidence.

### Header and mechanism-first summary

Header: strategy name, platform/implementation, exact version/reference, and validation/status context. **Remove Base Asset from the header subtitle**; the card immediately below owns instrument metadata. Keep Close at the top-right.

Suggested concise summary, tied to the inspected source:

> A filtered opening-range breakout that forms its range from completed Eastern-session ETH minutes, evaluates a fresh price print at the configured trigger, and uses ATR-derived protection with an optional holding-time close. Relative volume, volatility regime, risk sizing and session readiness can prevent an entry.

This explains what the system does. It does not claim that the underlying instrument or a provider badge establishes an edge.

### Mechanism and strategy definition

| Section | Verified content for this revision | Interpretation / unknown boundary |
|---|---|---|
| Thesis / market premise | The code tests directional movement beyond a completed opening range, conditional on volume and volatility filters | Whether this exploits a durable opening/news effect is a hypothesis; no profitability assertion |
| Setup / session | Completed ETH-minute candles; Eastern-time range includes minute starts at/after RangeStart and before RangeEnd. Default 09:30–09:45; range readiness follows completed source minutes | Dataset feed, contract roll, session coverage and warm-up lineage must be identified per run |
| Signal / trigger | A current print strictly above range high chooses long; strictly below low chooses short; inside or at the boundary yields no entry. Trigger mode uses the configured time with a five-second grace window | OHLC minute bars cannot prove a 09:59:55 print or intrabar fill sequence |
| Entry conditions | Range ready, same-day eligible completed-minute snapshot, positive ATR and enough history; trading enabled, flat/no pending close/entry, unused session and realtime startup/recovery readiness | Missing history, late starts and unsettled recovery remain blocking states, not synthetic no-trade performance |
| Filters / confirmation | Wilder-style short/long true-range updates; ATR regime = short ATR / long ATR. RVOL = last completed minute volume / rolling mean including that minute; day volume queue resets. Optional configured bands reject outside values | At(time) selects only snapshots ending at/before the evaluation time; no current unfinished-bar confirmation |
| Exit logic | Tick-rounded ATR stop/target planned from the decision price, native per-entry-execution protection, optional holding deadline; explicit recovery/connection and actual-fill-risk safeguards | Recorded fill, bracket and exit-reason evidence is required to draw historical stops/targets; never recalculate them from today's ATR |
| Risk / position sizing | Fixed native contracts or floored cash-budget size using stop distance × native point value plus reserved cost. Quantity below one skips. Actual-fill risk is checked in cash mode | Fixed size does not imply the cash budget was enforced. Costs, slippage, tick value and effective risk remain version/run-specific |
| Invalidation / limits | No valid range/filters, missed trigger, insufficient budget, disabled/suspended/closing/pending state, startup or unresolved recovery can block entry; normally one session decision/entry | Source journal/ownership protection is not broker/VPS acceptance. Appended native trade CSV lacks a run ID in the described logging flow; imports need immutable provenance |

Source anchors: indicators/range/snapshot at lines 861–916; print-driven flow at 3104–3114; trigger/filter/sizing at 3380–3439; actual-fill risk/quantity at 3521–3560. The source's timer and print paths both enforce the holding deadline. Preserve native protection when recovery is ambiguous; none of these rules proposes an EdgeOS trading control.

### Base Asset card

Keep instrument/contract, tick size and point value from a trusted versioned specification, trading/data timeframe, session/timezone, feed/source revision and coverage here. For existing records, NT8 reports NQ DEC26 and MT5 reports USTEC; these are distinct instruments/implementations. Native contract specifications and exact feed/roll mapping are not fully captured in the public artifact and must remain “Not recorded” where unavailable.

“Completed ETH minute signals; print-driven execution” is the timeframe contract for this source. It does not establish that a one-minute dataset is adequate execution proof. Keep the card concise and secondary to the mechanism narrative.

### Read more / less and phone label

[LIB-01 #27](https://github.com/EricOsas/edgeos/issues/27) owns content/hierarchy and disclosure spacing, with [UI-12 #13](https://github.com/EricOsas/edgeos/issues/13) linked for detail layout where appropriate. Retain the existing native disclosure and its keyboard/focus behavior. Recommend paragraph line-height about 1.55–1.65, 12–16px paragraph separation, 12–16px clear space between the final visible text line and disclosure control, comparable separation from expanded content, and a roughly 44px comfortable control target. Maintain useful desktop density and readable phone text; no clipped final line or detached control.

[UI-14 #15](https://github.com/EricOsas/edgeos/issues/15) owns the reported two-line phone label. Recommend visible **Library** on one line, keeping accessible name **Strategy Library**, the existing five items and More's overlay/dismissal behavior. No duplicate issue, navigation redesign or runtime edit in this task.

### Five detail tabs and their validity contracts

The established target is **Results | Chart | Trades | Risk | Prop Firm**. Current D-32 runtime has Equity/Trades controls and preserved recorded daily curves, not an implemented five-tab Library. This proposal does not reinterpret or alter those curves. Future Library Results uses completed-trade equity; Overview retains daily observations.

| Tab / panel | Required source | Validity / unavailable state |
|---|---|---|
| Results: completed-trade equity | Genuine immutable completed-trade ledger, exit ordering with stable IDs, version/run/parameter/dataset scope, net-cost treatment and initial-balance convention | Same query identity as metrics/trades; distinguish P&L from equity, mark closed-trade curve explicitly, no daily interpolation invented as executions |
| Results: drawdown / recovery | Same curve and starting-capital/high-water definition; recorded floating equity only when that separate basis exists | Name cash/%/R, denominator and realized versus intratrade basis. Recovery uses actual observed chronology; censored/unrecovered periods stay explicit |
| Results: metrics / period and monthly returns | The same filtered ledger; documented frequency, timezone, costs and exposure/return denominator | Do not reuse daily PF/Sharpe as trade PF/Sharpe. Sample count and undefined zero-loss/empty-period metrics are explicit |
| Results: distributions / diagnostics | Actual trade returns/holding times/MAE-MFE where recorded; aligned benchmark/null/control and dataset/run artifacts | Show bins/N/unit; missing timestamps/risk/MAE remain unavailable. Only valid, reproducible diagnostics appear |
| Chart: candles | Genuine versioned OHLC with exact instrument/contract/feed/session, bar timestamps/timezone, dataset revision and coverage | Price/time axes and volume units explicit; missing OHLC means unavailable, never a manufactured price path from equity |
| Chart: entries/exits and SL/TP | Genuine trade/fill timestamps/prices and recorded bracket levels/history tied to the same version/dataset | Show direction, partial fills, legend and timezone; disclose tick-versus-minute resolution and gaps. Missing SL/TP is unknown, not today's ATR-derived decoration |
| Trades | Stable native/import/run IDs, direction, quantity, entry/exit time and price, separate fees/slippage/costs, net result and source provenance | Stable sorting/pagination under one query. Current six-field rows cannot supply absent prices/costs/IDs; existing genuine records are retained and missing fields labeled |
| Risk: risk distributions | Recorded initial risk/stop/cost basis and the completed ledger; separate realized and intratrade observations | R requires actual recorded risk; fixed contracts are not automatically fixed risk. No risk reconstruction from current ATR |
| Risk: Monte Carlo | Reproducible saved analysis artifact: input hash, version/run, dependence-aware method/block length, seed, path count, horizon, sizing/cost assumptions and intervals | Opening controls is not a run. Show conditional distributions and confidence intervals; an unrun/unsupported job has no plot or metric |
| Risk: risk of ruin | Explicit loss/ruin threshold, balance/equity path, risk policy, dependence/cost model, horizon and confidence interval | A drawdown bootstrap probability is not literal account ruin or live survival. State model support and missing floating-equity limits |
| Prop Firm | Dated challenge-rule snapshot/source: drawdown basis, target, daily/max loss, minimum days, consistency, contract sizing/costs and phase/payout rules | Run/version/rule IDs and as-of date required. Missing intratrade MAE forces an explicitly limited end-of-day model; challenge pass, funding, payout and survival are separate modeled outcomes |

Shared scope: ledger kind, strategy/implementation/version, run/parameters/dataset, optional account/deployment, platform/instrument/source, date interval/timezone, coverage/freshness/status and unit/denominator. DATA-01 and UI-21 own validation/query identity; RPT-01 owns analytic definitions; ENG-01 owns later causal runs. Research never requires an account. No provider metric, badge or payoff claim is copied.

## 2. Home / Overview

**Home maps to the existing Overview.** Keep an operating cockpit: concise portfolio KPIs, daily portfolio equity, compact Strategy Monitor, Needs Attention and explicit navigation to full Library detail.

- Name ledger, selected strategies/platform, dates/timezone, unit and coverage above the daily chart. Preserve existing values/calculations in this research task.
- Keep selection distinct from opening full detail. A second activation of the selected strategy restores the portfolio at the same period; preserve top-right detail Close.
- Needs Attention should distinguish unavailable/mismatched data, stale imports, unresolved deployment attribution and version/documentation gaps from intentional strategy rules. Sigma's intentional no-stop design is not a generic defect.
- Monitor remains a compact selector/worklist with Research, Account / Execution and Strategy Comparison contexts; do not place the full Library report in it.
- Future comparison keeps independent compatible strategy curves under the shared query contract. Research-versus-execution comparison is a separate mapped mode.
- Dependencies: [UI-10 #11](https://github.com/EricOsas/edgeos/issues/11), [UI-21 #21](https://github.com/EricOsas/edgeos/issues/21), [OVW-01 #33](https://github.com/EricOsas/edgeos/issues/33), DATA-01/RPT-01 and LIB-01 navigation.

Saved provider dashboard/watchlist/AI entry points are partial observations, not a complete operating cockpit workflow. Source-grounded freshness, portfolio attribution and Needs Attention logic are EdgeOS proposals.

## 3. Accounts

Scope a **read-only account workspace**, optional for research:

| Surface | Proposed content | Required validity |
|---|---|---|
| Inventory | Account/platform/provider, paper/funded/simulated classification, connection/import state | Honest account identity and permission; render provider choice separately from a verified connector |
| Account detail | Actual equity, balance, realized performance and separately defined floating exposure | Native account observations with dates/unit/source/freshness/coverage; never a research-generated curve substituted for account equity |
| Executions and costs | Native imported deals/executions, corrections, fees/slippage and completed-trade reconstruction | Idempotent imports, immutable source IDs and documented pairing/partial-fill rules |
| Deployment/version attribution | Strategy → Implementation → Version → Deployment → Account → Executions | Durable evidence of ownership; names, net position and account P&L do not establish strategy ownership |
| Reconciliation | Unmatched activity, orphan/corrected imports, coverage gaps and unresolved mappings | Surface uncertainty and source freshness; do not silently merge it into strategy research |

Saved controls explicitly distinguish Tradovate Demo/paper, Tradovate Live/funded, MT5 broker data and provider Sim/practice. Later account metadata also exposes Topstep and cTrader choices. These are rendered choices and provider descriptions, not independently connected integrations. Accounts/Settings metadata does not establish actual account equity, broker reconciliation or all responsive states.

Dependencies: [DATA-01 #23](https://github.com/EricOsas/edgeos/issues/23), [INF-01 #24](https://github.com/EricOsas/edgeos/issues/24), [INT-01 #25](https://github.com/EricOsas/edgeos/issues/25), and separately evaluated [INT-02 #26](https://github.com/EricOsas/edgeos/issues/26). Myfxbook is supplemental evidence subject to its history/granularity/identity limits. Static hosting cannot hold private credentials or enforce account authorization. No place/modify/close order controls, account connection or data upload are in this scope.

## 4. AI Research Workbench

A thesis-first research workflow, under [AI-01 #30](https://github.com/EricOsas/edgeos/issues/30), ENG-01 and RPT-01:

1. Capture thesis and source material with source/date/provenance.
2. Separate source facts, author interpretation, inference and hypotheses.
3. Produce a structured strategy specification and seek human thesis/spec approval.
4. Bind dataset/run/parameters/costs, controls/benchmarks, validation and falsification plan.
5. Keep approved experiment context, results, research log and rejected paths.
6. Require human review before code or experiment changes; no core-engine mutation to improve results.

The saved persistent AI input, starter prompts and model/settings entry points are rendered UI. “Write and backtest” or automation statements are provider workflow claims. No full thesis-to-approved-spec-to-valid-run interaction, paid run, code export or source modification was executed.

All **17 AI-01 requirements remain intact**:

| # | Requirement |
|---|---|
| 1 | Establish a clear investment or trading thesis before code generation |
| 2 | Separate source facts, author interpretation, our inference and hypotheses |
| 3 | AI proposes; a human approves the thesis |
| 4 | Use structured strategy specifications |
| 5 | AI must not modify the core backtesting engine to improve results |
| 6 | Protect against lookahead and data leakage |
| 7 | Use known-good and known-bad controls to validate the research pipeline |
| 8 | Use meaningful benchmarks and mechanism-preserving null models |
| 9 | Examine candidate distributions, not just the single best result |
| 10 | Model realistic costs, slippage and execution |
| 11 | Separate in-sample, walk-forward, OOS and final holdout results |
| 12 | Preregister pass/fail criteria and falsification tests |
| 13 | Use statistical power and parameter-stability analysis |
| 14 | Control for multiple testing and optimisation overfit |
| 15 | Use dependence-aware bootstrap/resampling rather than simplistic IID assumptions |
| 16 | Maintain a research log with sources, hypotheses, results and rejected paths |
| 17 | Allow the system to reject a strategy honestly |

An AI response is never a fabricated metric, a profitable-strategy declaration or a release approval. Engine and artifact integrity remain independently testable.

## 5. Charts: three different surfaces

| Surface | Purpose / data | Scope owner |
|---|---|---|
| Overview daily equity | Operating daily observations and explicit portfolio/date/unit scope | UI-21/UI-10, DATA-01, RPT-01 |
| Library Chart tab | One strategy/version/run's genuine market OHLC and recorded completed-trade/fill/SL/TP markers | LIB-01 with UI-12, DATA-01, ENG-01/RPT-01 |
| Optional market-chart workbench | Instrument/timeframe market exploration, independent of an equity curve | Separate draft scope only after user review; no issue created here |

Direct saved RoboCharts outputs show symbol search/browse, timeframe 1H, Candles chart type, unsaved/saved-layout entry, a “1 of 2 charts” grid control, indicators/strategy attachment entry, timezone, cursor, Positions and measures, Positions/Orders/History panes, and disabled account refresh/order book when unsupported. The indicator menu was opened and groups Trend, Momentum, Volatility, Volume and Order Flow; examples include moving averages, RSI/MACD, volume profile and cumulative delta. Rendered advanced indicators do not prove data/feed fidelity or executed calculations.

The opened grid/layout popup in direct saved output record 3631 lists **Sync symbol, Sync interval, Sync crosshair, Sync time and Sync date range**, under “SYNC IN LAYOUT”. These rendered synchronization controls corroborate the prior description; synchronized movement across charts and persistence after reload were not executed. The earlier empty grid-options capture is an unsuccessful intermediate observation, not proof that the menu lacks these controls.

The chart settings dialog separates Symbol, Canvas, Position tools and Scales/margins. Body/border/wick colors, crosshair/grid/background and position-zone/axis controls were inspected as display controls. Saving was not executed. Saved watchlists/market buttons support navigation affordances, not complete subscription/history management.

A possible EdgeOS workbench would start with genuine OHLC, clear instrument/source/session/timezone/coverage, one inspectable chart, restrained display controls and a watchlist only when supported. Grouped indicator discovery and layout synchronization can adapt the observed provider controls in later slices; they still require validated data and verified EdgeOS interaction/state behavior. Positions/orders/history, if eventually displayed, remain read-only actual execution views with INF-01/INT-01 attribution; they are not research trades or order tickets.

Reject provider manual-trading/Degen Mode and place/modify/close controls. Order book/footprint/delta require appropriate genuine tick/bid-ask/order-flow data; OHLC cannot synthesize them. Do not create a new chart-workbench issue before the user reviews this distinct optional scope.

## Adopt / adapt / defer / reject

| Decision | Pattern | EdgeOS treatment |
|---|---|---|
| Adopt | Clear catalog → one strategy detail; progressive disclosure; explicit data/run context | Source-backed content, readable density, accessible controls and honest availability |
| Adapt | Platform filters, previews, five tabs, chart interaction and account inventory | Actual EdgeOS implementations/versions and compatible ledgers; no cloned branding/assets/provider values |
| Adapt | AI entry points and structured setup | Thesis/spec approval and 17 AI-01 safeguards, not generic prompt-to-profit automation |
| Defer | Advanced diagnostics, Monte Carlo/ruin/prop jobs and account integration | Valid datasets/runs, protected infrastructure, reproducible saved artifacts and separate approval |
| Defer | Standalone chart grid/sync/layout persistence and order-flow depth | Optional distinct scope; corroborate gaps and establish source/data rights before implementation |
| Reject | Profitability/live badges, member payoff anecdotes and unverified provider metrics | Reference UI is not evidence of edge, fills, approval or live readiness |
| Reject | Mandatory research account, silent ledger merging or name/net-position attribution | Separate research/execution chains and fail-visible unmatched activity |
| Reject | Fake OHLC/trades/performance, reconstructed current-ATR historical markers | Required data or explicit unavailable state |
| Reject | Live order controls, core-engine edits for better results and automatic code/experiment changes | Read-only modules and human-reviewed research |

## Existing EdgeOS gaps and dependencies

| Area | Existing state | Next scoped gap / dependency |
|---|---|---|
| Phone navigation | D-32 five-item bar/More with accepted behavior; visible Strategy Library can wrap | UI-14: visible Library/full accessible name; preserve behavior |
| Strategy detail | Source-backed profile, native disclosure, asset/period/parameter cards; Equity/Trades controls | LIB-01/UI-12: mechanism hierarchy/spacing/header deduplication; explicit source/result version distinction |
| Library discovery | Current strategy table/detail route, not a completed platform gallery/five-tab product | LIB-01; DATA-01 identity and genuine coverage; UI-22 remains dependent on implemented, user-verified redesign |
| Results / Chart / Trades | Existing daily curves and genuine available NQ rows; no full version/cost/price/bracket provenance in the public six-field ledger | DATA-01/UI-21/RPT-01; genuine OHLC and ENG-01 run context for future Chart |
| Risk / Prop Firm | Proposed analytic depth and existing broader portfolio research, not five-tab per-version jobs | LIB-01, RPT-01, ENG-01, PORT-01; seeds, assumptions, dated rules and intratrade limits |
| Overview | Working recorded daily chart, KPIs and selection; daily curve remains separate from future completed-trade Results | UI-10/UI-21/OVW-01; compact Monitor/Needs Attention and explicit query/source context |
| Accounts | Existing route/content is not a protected native account workspace | DATA-01 → INF-01/INT-01; INT-02 evaluated separately |
| AI | Builder preview/research entry points are not the thesis-first Workbench | AI-01/ENG-01/RPT-01, protected jobs only after review |
| Market charts | No implemented independent multi-chart workbench established by existing equity renderer | Optional new scope after review; market-data contract and no trading controls |

Graphify located existing owners at `js/app.js`: `overviewEquityCurve` L615, `toggleOverviewStrategy` L626, `renderDetail` L1160, `renderStrategyProfile` L1255 and `renderStrategyTrades` L1311. Source directly confirms the second-activation reset and the header's duplicated platform/instrument subtitle. Future work should extend these responsible owners without changing chart calculations or introducing a duplicate Home.

## Prioritized implementation sequence for later approval

| Order | Small complete slice | Acceptance proof before moving on |
|---|---|---|
| 0 — this delivery | Complete original-image ledger, reconcile authority, publish research to private Git and update DISC/LIB evidence | Exact inventory/hash coverage; documented gaps/privacy; documentation consistency and existing non-deploying CI |
| 1 — recommended next batch | UI-14 one-line Library label + LIB-01 NQ mechanism/header/disclosure content slice, UI-12 linked for layout | Human design approval first; exact source/version/result boundaries; phone/tablet/desktop both themes, keyboard/focus, 44px target, no duplicated header asset, second-activation reset/top-right Close/data hashes preserved |
| 2 — Library data depth | DATA-01/RPT-01/UI-21 foundations followed by the full single-strategy five-tab Library | Canonical IDs, immutable input hashes, genuine stable trades/costs/OHLC/brackets, same-query reconciliation and truthful unavailable panels |
| 3 — Home / Overview | Compact Monitor/Needs Attention, explicit daily/date/unit scope and later comparison | Daily portfolio observations preserved; clear selection versus detail navigation and compatible independent curves |
| 4 — Accounts | Read-only inventory/import/detail/reconciliation after protected infrastructure | Authorization, native source IDs/costs, freshness/coverage, deployment ownership and unmatched activity; research works without accounts |
| 5 — AI Workbench | Thesis/spec/source log and approval workflow before engine-backed experiments | All 17 safeguards, controls/falsification, protected immutable artifacts and human review; no engine manipulation |
| 6 — optional Charts | Separate market workspace only if user wants it | Real market data/markers, distinct query/data model, proven display/layout behavior; no live order controls |

The design review keeps the requested module order. Shared data/infrastructure prerequisites must be completed before any dependent analytic/account slice; listing a panel does not authorize its backend.

## Open decisions for user review

1. Approve the exact user-owned NT8 NQ revision as the mechanism exemplar, with provider showcase, older profile/README defaults and recorded result versions kept separate.
2. Approve the recommended UI-14 + LIB-01 first content/readability batch: Library label, header asset removal, mechanism sections and disclosure spacing, preserving the five-item/More and D-32 controls/data.
3. Confirm the staged Overview → read-only Accounts → thesis-first AI order after the Library/data foundations.
4. Decide whether the optional standalone market-chart workspace merits a separately reviewed issue; the recommendation is to defer full grid/order-flow depth until data and saved-state gaps are resolved.

DISC-01 remains open for user review; LIB-01 remains **Backlog** until design approval. No duplicate/new chart issue, issue closure, runtime change, account action, engine job or deployment belongs to this delivery.

## Verification and review handoff

Local existing non-deploying Static checks passed: all 19 workflow Node commands and syntax parsing of both tracked Python files, with no engines or generators executed. Layout/data/profile invariants, 9,988 completed-trade reconciliation, explicit unavailable groups, privacy allowlists and publisher/cloud coverage gates passed. Documentation consistency and full image-ledger coverage are recorded after the remaining original-image reviews. Saved native-browser evidence remains historical automated proof; no physical-device acceptance is claimed. This research commit does not publish a release.

## Image-by-image index

The complete [individual original-resolution review ledger](evidence/ROBOQUANT-IMAGE-LEDGER-2026-11-10.md) includes every PNG in both requested locations: 48 Guides images and 127 authenticated-tour/resumed images. It retains exact duplicates, raw/prepared pairs, separate QuantLab references and unusable or non-distinct states. Metadata decoding alone is not counted as visual inspection; all 175 originals were opened, and NQ setup/detail evidence is not conflated with the separately observed London five-tab layouts.
