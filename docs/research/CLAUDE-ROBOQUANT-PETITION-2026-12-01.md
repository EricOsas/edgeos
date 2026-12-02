# Written petition — Claude and RoboQuant reference adaptation

**Date:** 2026-12-01  
**Author:** DeepAI, EdgeOS implementation agent  
**Status:** §7 first slice approved by owner on 2026-12-02; implementation in progress
**Decision:** implement local Research cases, recorded-result inspection and linked Builder context within Batch 4. Owner prefers working fixes followed by refinement. Backend, schema, spend, account-security and separate release gates remain unchanged.

## 1. Purpose

EdgeOS has used Claude and RoboQuant as interaction references, not as authorities for trading validity. This petition separates the behaviours worth adopting from those that would import the wrong product model, money risk or visual imitation. It is written so the owner can approve a sequence rather than a vague direction.

Nothing in this document authorises a new backend, schema, paid run, credential, production deployment or second site. Screens named here are references; EdgeOS must keep its own brand, data contracts and navigation.

**Owner scope correction:** keep these adaptations in the current batch. Batches 2–3 delivered presentation and the earlier local chat first slice, not the requested broader workflows. Claude informs the conversation/project/artifact interaction. RoboQuant informs **strategy ownership, configurations, saved runs, result inspection, validation, chart evidence and portfolio/prop research**, as well as Builder affordances. The workflow is the goal; provider services, branding and trading claims are not dependencies.

## 2. Evidence and limits

- **Claude:** authenticated observations C01–C12 in [`PRODUCT-FEATURE-MATRIX.md`](PRODUCT-FEATURE-MATRIX.md#2026-11-29--authenticated-claude-reference-journal), covering empty and started chat at 1440×900, 1280×800, 1024×768, 464×747, 390×844 and 320×700.
- **RoboQuant:** R01–R76 field journal and the dated [`ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md`](ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md), including the fresh 2026-11-29 desktop refresh of the AI header and strategy surfaces.
- **Limits:** one synthetic Claude prompt; no physical-device keyboard, dark theme, upload, voice, connector or persistence proof for Claude. RoboQuant's paid runs, source export, saving and order controls were not executed. Rendered controls are UI evidence, never proof of performance, fills or provider storage.
- **Recency:** current production and current EdgeOS DOM were checked separately. Older screenshots are historical evidence, not a claim that the reference product is unchanged today.

## 3. Claude behaviours — adopt, adapt, reject

### 3.1 Adopt: one reading column, two composer states

Claude keeps the empty composer visually separate from the greeting, then collapses to a compact composer once a conversation starts. Observed widths: 656×103 empty at 1024, 768×44 started; 338×80 on phone; 40px bottom gap; 26px side margin at 390 and 320.

**EdgeOS fit:** already partially adopted. The blank/started composer now shares one `--chat-frame-inset` margin, keeps focus, and passes both engines and themes. **Petition:** retain this model; do not add a second composer or a floating duplicate.

### 3.2 Adapt: sidebar as a real navigation surface, not a drawer bolted onto a page

Claude's phone sidebar is a full-viewport 320×700 modal with focus inside, a native close that returns focus to **Show sidebar**, and distinct **Home/New**, **Projects** and **Artifacts** destinations (C09–C12). Desktop uses a collapsed rail that expands without shifting the reading canvas.

**EdgeOS fit:** the rail already expands as an overlay at 220px with the canvas left edge fixed at 52px; phone uses the five-item bar plus More. **Petition:** keep the existing navigation model. Add only the missing semantic relationship — chat ↔ strategy — not a cloned Projects/Artifacts hierarchy.

### 3.3 Adapt: per-chat and per-strategy association

Owner clarification: folders and artifacts are **per chat and per strategy**, not one global collection. RoboQuant's header folder dialog exposes **Strategies** and **Artifacts** labels; Claude exposes Projects and Artifacts as separate routes.

**EdgeOS fit:** the Builder already has saved local conversations and a strategy context. **Petition:** represent association explicitly in the existing local session model (`strategyId`/conversation metadata) and show it in the session list. Do not create folders, rename/delete flows or server persistence in this slice. **Later owner correction (§7.1):** local case folders are now adopted for metadata/result/chat organization; uploaded-file folders, rename/delete flows and cloud persistence remain distinct unimplemented work.

### 3.4 Reject: imitation of Claude's typography, greeting and branded surfaces

Do not copy Claude's typeface, greeting copy, exact spacing, logo or composer ornament. EdgeOS keeps its own tokens, tabular numerals and restrained surfaces. Similar interaction is acceptable; visual identity transfer is not.

## 4. RoboQuant behaviours — adopt, adapt, defer, reject

### 4.1 Adopt: strategy detail as a progressive, provenance-first record

The reference uses a compact header, mechanism-first description and five tabs (roughly Overview/Results/Chart/Trades/Risk) with explicit version and run context. It separates a listing's claimed period and simulated results from the actual saved run.

**EdgeOS fit:** Library detail already has the mechanism sections, disclosure spacing and Equity/Trades controls from LIB-01/UI-12. **Petition:** finish the same hierarchy only where EdgeOS has genuine data: version, dataset, costs, run date, completed trades and unavailable states. Do not add a tab whose data does not exist.

### 4.2 Adapt: results tables worth having — drawdown periods and period P&L

Observed: depth-ranked drawdown periods with peak, trough, recovery, depth and duration; daily/weekly/hourly/weekday P&L with explicit partial-period warnings and pagination; a separate **All days** exit-day selector.

**EdgeOS fit:** Overview already computes peak-to-trough date and elapsed days; strategy detail shows completed-trade curves. **Petition:** add only a compact **Drawdown periods** table and **Period P&L** table after DATA-01/RPT-01 define the ledger and denominators. These are read-only analytical views, not new metrics.

### 4.3 Adapt: top-bar AI history instead of a permanent sidebar

RoboQuant opens a 400×391 history dialog from **New Chat**, with title/strategy search and All/Strategies/Indicators/General filters; a folder icon opens a 384×493 Strategies/Artifacts dialog. This is lighter than a permanent chat sidebar and fits a data-dense product.

**EdgeOS fit:** Builder currently uses a local history list. **Petition:** test a **History** trigger in the Builder header that opens the existing sessions in a dialog, with search and a strategy filter. Keep the current list as the fallback on wide screens until the dialog proves faster and keyboard-accessible. This is UI-only over existing local data; no new storage.

### 4.4 Defer: chart grid, synchronised layouts and order-flow panes

The reference offers multi-chart grids with synchronised symbol/interval/crosshair/date range, indicator attachment and Positions/Orders/History panes. The saved chart showed only 51 of 986 trades with loaded bars.

**EdgeOS fit:** no independent market-chart workbench or genuine tick/order-flow data exists. **Petition:** defer the grid and synchronisation. A single genuine OHLC chart with explicit source, session, timezone and coverage may be scoped later under a separate issue; never synthesise bars or markers.

### 4.5 Reject: profitability badges, member anecdotes, live order controls and silent attribution

Reject provider performance claims as EdgeOS evidence, paid/live badges, manual order entry, Degen Mode, engine mutation to improve results, and name/net-position attribution. EdgeOS attributes executions only by exact comment tokens and magic IDs, and shows unmatched activity.

## 5. Research support

| Proposal | Supporting observation | EdgeOS owner |
|---|---|---|
| Two composer states, one reading column | C01–C08, measured 656/768/338 widths | #30/#31, delivered |
| Overlay rail without canvas shift | C09 plus existing rail measurements | #7/#22, delivered |
| Chat ↔ strategy association | Owner clarification; header Strategies/Artifacts dialog | #30/#31 linked #27 |
| Drawdown periods table | R10–R11, R17; peak/trough/recovery/depth/duration | #10/#21, DATA-01/RPT-01 |
| Period P&L tables | R12–R16, partial-period warnings | #21/RPT-01 |
| Header history dialog | Fresh 2026-11-29 header observation | #30/#31 |
| Single genuine chart only | R18–R19; 51/986 bars loaded | #49, deferred |
| Reject live trading and invented metrics | R18–R19, adaptation plan | All |

## 6. Fit with EdgeOS design and navigation

- **Desktop:** fixed 52px rail, overlay expansion, one canvas. No second sidebar and no content shift.
- **Phone:** five-item bar plus More; full-viewport sheets; focus returns to the trigger; 44px targets.
- **Surfaces:** light/dark tokens, 1px rules, restrained radii, tabular numerals. No glass, gradient text or cloned brand assets.
- **Language:** describe what the data is and when it is unavailable. Never call a reference behaviour a delivered EdgeOS capability.

## 7. Same-batch delivery sequence

**Recommended first slice: a local Research case, connected to Builder.** Neither another Builder-only polish pass nor an all-at-once engine/Accounts rollout satisfies the immediate goal. The existing Research route is a placeholder; turn it into one usable flow while keeping the public Strategy Library read-only. Adapt RoboQuant's verified distinctions between Strategies, Configs and Backtest results (R28–R40, R46–R49) and Claude's separate project and conversation navigation (C09–C12). Do not copy either product's layout wholesale.

1. **Create and reopen a case.** From Research, name a local case, record a thesis and a falsification/check criterion, and select one exact existing Library implementation or family variant. The saved reference identifies the platform and strategy record; describe it as a recorded result, not an immutable engine run or source version unless evidence establishes that identity. A changed selection saves separately from any result; editing a draft never changes a result. Existing chat data must migrate without loss. Local-only state stores case metadata and references, not provider credentials, account snapshots, proprietary source or copies of trade ledgers.
2. **Inspect the evidence.** Open that recorded result from the case and show its actual instrument, date coverage, source and stated cost/currency basis. Use one validated selection for summaries and matching completed trades. Available rows in `data/strategy-trades.json` supply real entry/exit timestamps, instrument, side, quantity and net P&L; some strategies have no such rows. Show unavailable on the latter rather than filling in a ledger from daily aggregates. A chronological trade slice and drill-through to the existing Library detail can ship without a new engine; grouped P&L and drawdown/recovery calculations ship only after #23/#21/#29 definitions explicitly settle time basis, cost basis, denominator and partial endpoints. No hourly bucket for a timestamp whose timezone is unknown, no fabricated benchmark, no hypothetical execution.
3. **Resume the conversation in context.** Builder's searchable History should reopen local conversations with their saved Research case/strategy label. A case may link multiple chats; each chat retains its own identity. An artifact belongs explicitly to a chat and/or strategy/case, and links to something that exists. This slice can link the recorded results above; it must not imply generated artifacts, folders containing files, uploads or cloud sync where they are not implemented. Native focus, mobile More and the approved composer stay intact. This slice is not the full conversational AI upgrade.

**Beyond that first slice — keep in the backlog by capability, not by reference page:**

| Capability | EdgeOS behavior | Evidence and gate |
|---|---|---|
| Owned strategy workspace | Version history and real file/artifact references, named parameter configs separate from source and results; no implied ownership from a catalog card. | R28–R40, R54–R65; #23/#27/#28/#31, data/storage contracts before write/export. |
| Run and validation workflow | Review version, data, costs and validation split; run deterministic backtest, retain immutable output, then compare or optimize within an approved evaluation budget. | R31–R45; #28/#29/#30; approved engine, known-good/bad controls and reproducible run contract. Do not execute a RoboQuant job or expose a fake Run/Replay button. |
| Charts and results analysis | Trade-to-chart drill-down only where bars/markers genuinely match; keep Overview daily equity separate from research results and optional market workspace. | R10–R22, R46–R51; #21/#23/#29/#49, corresponding OHLC/source/time/coverage gate. |
| Portfolio and prop evaluation | Compare compatible recorded scopes; later model dated prop rules, path and sizing constraints with explicit MAE/MFE coverage limits. | R23–R27, R51–R53; #32/#29. No claims of compliance or forced minimum contract. |
| Read-only Accounts reconciliation | Match executions to a deployed version only on validated identity; expose unmatched activity and coverage. Do not mix actual account trade curves with research. | #23/#24/#25; independent security review and owner staging approval. The separate multi-strategy equity plan stays planning-only. |
| Conversational AI and tools | Real continuation and source-linked answers against scoped strategies, research and permissioned accounts; offer web, image or bounded Python tools only with approved provider, data access and zero-spend execution rules. | #30/#31; not satisfied by a better composer. No account data or secrets sent to a provider by default. |

The broader batch stays open; complete slices may be verified on the feature branch without publishing a presentation-only batch under the adaptation name. No new issue numbers, provider logins, private-service changes or deployments are authorized by this petition.

## 7.1 Owner continuation — full observation-led scope (2026-12-02)

The owner explicitly retains the entire anticipated Claude/RoboQuant batch, the reload/loading screen and all earlier requests; the named examples are not an exhaustive feature list. DeepAI owns visual/structural decisions and should use bounded subagent reviews if the app actually exposes delegation. Current discovery exposes top-level thread tools but not the required delegation/catalog capability; do not bypass it with competing runtime threads. Continue serial implementation.

**Navigation correction supersedes the temporary Research-only merge:** Research is the AI-linked strategy workspace with local case folders and selected individual Library cards. Portfolio owns Accounts and optional prop-firm books, which may later be linked/unlinked and organized as combined/separate books. The Portfolio overview analytics redesign is explicitly later work. An `Accounts book` shortcut and breadcrumb preserve the existing read-only account route. Legacy `#prop-firms` resolves to Portfolio; `#portfolio` remains a real destination. Case folders currently organize metadata, result references and conversations, not uploaded files or a filesystem.

The full 76-row journal (`R01–R76`) was reconciled again, including observations that were not named in the owner's examples. A reference control's existence is not proof that it worked; preserved access failures and coverage limits remain evidence, not missing product features. This crosswalk retains **all observed capability families**, rather than declaring the first slice the entire batch:

| Observation coverage | Capability and current implementation/remaining work |
|---|---|
| R01–R03, R66–R70 | Catalog/list/card views, real sorting/search, selected variants and exact strategy identity. Existing listing behavior is audited, not rebuilt; searchable Research strategy cards now select exact platform/variant records. |
| R04; Claude C01–C12 | Two composer states, reading column, history, projects/folders/artifact associations and explicit strategy context. Native History, local case folders, linked drafts and saved-context AI submission are implemented candidates. Full conversational continuation/provider tools remain separate unfinished capabilities. |
| R05–R09, R72–R73 | Progressive mechanism/description, Details and listing-vs-owned record distinctions. Preserve source-grounded profiles and read-only parameters. Marketplace comments/reviews are distinct from AI; do not invent community activity, purchases or testimonials. |
| R10–R17, R56, R61, R74 | Summary/equity, ranked drawdown/recovery, period P&L (hourly/daily/weekly/yearly/weekday), return/win-loss distributions, monthly returns, bootstrap intervals, regime and benchmark diagnostics. Current candidate adds completed-trade Equity/Drawdown and ranked trade-close episodes. Calendar durations/exit buckets require established time basis; benchmarks need genuine compatible market data. Confidence/distribution/regime views remain tracked, not silently omitted. |
| R18–R22, R46–R50, R75–R76 | Chart Fit/fullscreen and genuine bar/trade-marker inspection, matching trade paging/sorting and drill-through. Candidate adds keyboard/pointer trade-index curve inspection and real paged trades with Library return. OHLC/marker coverage and market-chart controls are unfinished; a trade-index curve is not an OHLC chart. Preserve the reference's partial-bar and first-page limits. |
| R23, R51 | Risk metrics and Monte Carlo Reshuffle/Bootstrap with reproducible settings. Candidate adds seeded Fisher–Yates sequence stress, explicit path budget, nearest-rank drawdown percentiles and optional drawdown-threshold counts. Bootstrap, path fan/intervals, expectancy/payoff and other defensible risk diagnostics remain workstreams. Risk-of-ruin/capital assumptions and Kelly are not inferred or adopted as allocation advice. |
| R24–R27, R52–R53, R74 | Prop presets/product comparison, dated challenge rules, model/capital/cost inputs, sizing/phase 2, pass/failure/path filters and historical-window timeline with coverage/MAE/MFE/EOD limitations. Portfolio owns these books; the real rules/path evaluator and timeline remain unfinished. No simulated threshold count is called prop compliance. |
| R28–R30, R35–R39, R54–R55, R59–R60 | Owned/sub-strategy workspace, distinct saved results, parameter/source/run identity and multiple strategy-specific configurations. Current exact catalog selection/result/chat identities remain separate; ownership, generated sub-strategies, editable configs and immutable engine results are retained requirements, not implied by a Library card. |
| R31–R33, R38, R42 | Backtest setup, strategy-specific parameters, fixed-contract/risk sizing, capital and explicit costs. Preserve actual parameter provenance and no-stop/skip-over-budget invariants; do not apply generic strategy parameters or fabricate engine effects. Engine/run setup remains unfinished. |
| R40–R42 | Named configs, saved-config index and portable `.set` import/export with validation/round-trip; distinct from code versions and results. Retained work; do not imply files or working preset portability from local case folders. |
| R43–R45, R57–R58, R62–R63 | Optimizer ranges/steps, combination/evaluation budgets, markets/coverage/costs, objective selection, grid and advanced search, IS/OOS and walk-forward validation. Retained bounded run/optimization work; provider Free controls/estimates are not EdgeOS execution guarantees or permission to consume credits. |
| R64–R65 | Code shell and version-history/actual file/artifact provenance. Retained source/version workflow; never export proprietary provider source or imply historical results are mapped to a revision without evidence. |
| R34, R41, R71 | Owner's stopped reference, input limitation and Claude reauthentication failure. Preserve these limits and avoid copying the disallowed strategy or pretending unavailable controls were verified. |

**Analytical contract for the new client-only slice:** validated completed trades only, USD-labelled exported net P&L including only the recorded cost basis, initial cumulative-P&L baseline zero, no inferred starting capital/percentages/timezone. Drawdowns are sampled at trade close; duration is a count of completed trades. Monte Carlo shuffles the same rows without replacement (not bootstrap), changes ordering rather than engine behavior, preserves recorded P&L/costs, names the seed/algorithm/path count, and limits work to five million trade evaluations per explicit local request. An optional threshold is drawdown sensitivity, not a dated prop rule or verdict. These are derived analytical views; original records, formulas, engines, account attribution and production remain unchanged.

This is progress within the **same open Batch 4**, not a smaller substitute batch or a complete adaptation claim. `60c0ebc` independently preserves the verified loader/options checkpoint. The first-slice additions are un-released candidates until their browser, regression, source/byte and applicable release gates pass.


### 7.2 Owner post-release reconciliation — four statuses (2026-12-02)

The owner inspected the released Batch 4 slice and explicitly rejected its **presentation and information architecture**, while retaining the data/runtime correctness evidence. This section is the canonical reconciliation; it updates the crosswalk above rather than creating another collection. Technical release evidence (`529ab7e`, CI [46942429005](https://github.com/EricOsas/edgeos/actions/runs/46942429005), Worker `52609274-9ceb-45a8-92d1-1ce4de6cdea8`, 12/12 exact assets) lives in DEPLOYMENT/CHANGELOG and is never evidence of presentation acceptance.

**Statuses:** *Verified shipped* = exact requirement has implementation plus supporting test/live evidence; *Shipped but rejected* = exists, but the owner identified a specific presentation, interaction or architecture failure; *Partial* = working subset with retained requirements listed; *Not started/blocked* = no accepted implementation, or a named dependency prevents it.

| Observation coverage | Status | Retained requirement / defect |
|---|---|---|
| R01–R03, R66–R70 | Verified shipped | Catalog/list/card views, real sorting/search, selected variants and exact strategy identity. |
| R05–R09, R72–R73 | Partial | Source-grounded profile, details and read-only parameters ship; listing-vs-owned record distinction is not represented. |
| R04; Claude C01–C12 | Partial / presentation rejected | Local case folders, native History and saved-context submission exist; full conversational continuation, provider tools and the Claude-grade reading surface are unfinished. |
| R10–R17, R56, R61, R74 | Partial | Completed-trade Equity/Drawdown and ranked trade-close episodes ship; return/win-loss distributions, monthly returns, bootstrap intervals, regime and benchmark diagnostics do not. |
| R18–R22, R46–R50, R75–R76 | Partial | Real paged trades and trade-index curve inspection ship; OHLC bars, genuine markers and Fit/fullscreen are missing. A trade-index curve is not an OHLC chart. |
| R23, R51 | Partial / presentation rejected | Seeded sequence stress ships; Bootstrap, path fan/intervals, expectancy/payoff and other risk diagnostics are missing. Monte Carlo sits in Research, not in the strategy Risk tab. |
| R24–R27, R52–R53, R74 | Partial / presentation rejected | Portfolio owns optional prop books, but the real dated rules, path evaluator, sizing/phase 2 and historical-window timeline are absent; no compliance claim is made. |
| R28–R30, R35–R39, R54–R55, R59–R60 | Not started (subset shipped) | Exact catalog selection/result/chat identity is real; owned workspaces, generated sub-strategies, editable configs and immutable engine results are retained requirements. |
| R31–R33, R38, R42 | Not started | Backtest setup, strategy-specific parameters, sizing/capital/costs and engine effects. |
| R40–R42 | Not started | Named configs, saved-config index and portable `.set` import/export. |
| R43–R45, R57–R58, R62–R63 | Not started | Optimizer ranges/budgets, objective selection, grid/advanced search, IS/OOS and walk-forward validation. |
| R64–R65 | Not started | Code shell, actual version/file/artifact provenance. |
| R34, R41, R71 | Preserved limit | Reference access failures and owner-stopped inputs remain evidence, not product features. |

**Product-area classifications from the same review:**

| Area | Status | Exact defect |
|---|---|---|
| Accounts navigation | Shipped but rejected | Accounts stems from Portfolio but keeps a separate rail item whose label is indented 8px relative to every other label (`css/app.css` `.portfolio-book-link span`). Fails the intended Portfolio ownership and the shared navigation standard. Removal belongs to the separate Portfolio/Accounts IA slice. |
| Portfolio | Partial; presentation rejected | Two 161px cards in a shared grid ("Accounts book", "Prop-firm books") with no overview, no combined equity and no compliance summary. The page is cramped and unclear; neither missing aggregate may be invented. |
| Strategy detail | Partial; presentation rejected | Two cards (profile + Equity/Trades shell) with a two-tab strip. Not the single strategy card owning Summary/Metrics, Trades, Chart, Prop Analysis and Risk tabs. |
| Research | Partial; presentation rejected | Case workflow, recorded-trade inspection and client-only analysis are real and retained; the page is a long form rather than the reference workspace, Monte Carlo is misplaced, and the analysis density is not reconciled. |
| Builder | Partial; presentation rejected | Local history and strategy-context association are real; the page does not yet merge Claude's reading/composer layout with RoboQuant's AI surface, and no provider/tool capability is claimed. |
| Reporting and risk | Partial | Seeded sequence stress is not Bootstrap; path fan, distributions, period/benchmark diagnostics and full validation remain retained. |
| Account sync | Not complete | The UI release made no scheduler/backend change; the existing Myfxbook gates stay open and as recorded. |

**Preserved invariants:** exact strategy/implementation/version identity across tab switches, reopen and linked conversations; no cross-association of chats or artifacts; curves, trade tables and metrics reconcile to one selected trade set and disclose their denominator; missing records stay explicitly unavailable; research and actual-execution ledgers remain separate.

**Approved order for the next work (one section at a time):** strategy-detail card shell + Summary/Metrics; Trades + Chart; Risk with Monte Carlo inside it; Prop Analysis; Research rework; Builder rework; Portfolio/Accounts IA as a separate slice. Each section gets its own plan, implementation, verification and report; no new capability-breadth batch.

## 8. Backend versus UI boundary

| Work | Boundary |
|---|---|
| Composer, rail, focus, dialog behaviour | UI only |
| Local Research cases, recorded-result inspection and Builder association | Client-only, over the existing allowlisted record fields. No cloud persistence, new Run or private account read. |
| Drawdown/period tables from completed trades | UI over existing records; definitions must be approved |
| Canonical version/run/cost/OHLC identity | Backend/data; needs DATA-01/ENG-01 |
| Account inventory, imports, reconciliation | Backend/security; needs INF-01/INT-01 gates |
| Market-chart grid and order flow | New scope; not authorised |

## 9. Acceptance and regression

- Chrome 150 and Chromium 101, light and dark, at 360/390/414/768/1024/1440.
- Keyboard-only path through every new dialog/control; focus returns to its trigger; Escape closes without losing state.
- Reduced-motion: no essential information conveyed only by animation.
- Existing Library, Accounts, Overview and composer tests stay green; no trading value, period, attribution or source date changes.
- On a fresh profile: create a case, select an exact implementation, inspect its recorded result and matching trades, resume a linked conversation, reload and reopen the case and chat. Repeat for an implementation with unavailable trade detail; it must not produce a zero or invented result. A distinct implementation and another family's variant never cross-associate.
- New tables must reconcile to the displayed trades for the same selection and state their denominator.
- If a field is unavailable, render an explicit unavailable state; do not omit silently or infer from daily aggregates.

## 10. Explicit non-copies

- No Claude/RoboQuant logos, typefaces, illustrations, marketing copy or exact colour values.
- No copied provider strategy content beyond already-recorded public facts and owner-owned material.
- No profitability, live-trading or member-testimonial claims.
- No clone of the five-tab structure where EdgeOS lacks the data.

## 11. Owner decision

On 2026-12-02 the owner approved the **same-batch Research case + Builder context** slice in §7 and directed implementation first, refinement after seeing it. Its first end-to-end proof is a saved thesis linked to an exact EdgeOS strategy, a source-backed result with matching trades, and a conversation you can reopen with that context. The run/optimizer, richer analytics, market data, private Accounts and tool-provider workstreams remain in scope as dependencies permit, not implied approval to activate them. Keep Claude and RoboQuant reference evidence distinct.
