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

**EdgeOS fit:** the Builder already has saved local conversations and a strategy context. **Petition:** represent association explicitly in the existing local session model (`strategyId`/conversation metadata) and show it in the session list. Do not create folders, rename/delete flows or server persistence in this slice.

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
