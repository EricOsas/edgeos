# Written petition — Claude and RoboQuant reference adaptation

**Date:** 2026-12-01  
**Author:** DeepAI, EdgeOS implementation agent  
**Status:** For owner decision; planning only  
**Requested decision:** approve, amend or reject the bounded adaptations below before any structural Builder, Library, Accounts or AI work begins.

## 1. Purpose

EdgeOS has used Claude and RoboQuant as interaction references, not as authorities for trading validity. This petition separates the behaviours worth adopting from those that would import the wrong product model, money risk or visual imitation. It is written so the owner can approve a sequence rather than a vague direction.

Nothing in this document authorises a new backend, schema, paid run, credential, production deployment or second site. Screens named here are references; EdgeOS must keep its own brand, data contracts and navigation.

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

## 7. Sequence, dependencies and data

1. **UI-only, existing data:** chat ↔ strategy association in the local session model; Builder header History dialog over current sessions. Depends on #30/#31 only. No schema.
2. **UI-only, existing ledger:** compact drawdown-period and period-P&L tables for surfaces that already have completed trades. Depends on #23/#29 definitions and #21 query semantics.
3. **Data-dependent:** full five-tab Library and any account/comparison scope. Depends on DATA-01 canonical IDs, immutable run context, genuine costs/OHLC and same-query reconciliation.
4. **Deferred:** market-chart grid, synchronised layouts, order flow. Requires genuine data rights and a separately approved issue.

## 8. Backend versus UI boundary

| Work | Boundary |
|---|---|
| Composer, rail, focus, dialog behaviour | UI only |
| Chat ↔ strategy association, History dialog | UI over existing local session data |
| Drawdown/period tables from completed trades | UI over existing records; definitions must be approved |
| Canonical version/run/cost/OHLC identity | Backend/data; needs DATA-01/ENG-01 |
| Account inventory, imports, reconciliation | Backend/security; needs INF-01/INT-01 gates |
| Market-chart grid and order flow | New scope; not authorised |

## 9. Acceptance and regression

- Chrome 150 and Chromium 101, light and dark, at 360/390/414/768/1024/1440.
- Keyboard-only path through every new dialog/control; focus returns to its trigger; Escape closes without losing state.
- Reduced-motion: no essential information conveyed only by animation.
- Existing Library, Accounts, Overview and composer tests stay green; no trading value, period, attribution or source date changes.
- New tables must reconcile to the displayed trades for the same selection and state their denominator.
- If a field is unavailable, render an explicit unavailable state; do not omit silently or infer from daily aggregates.

## 10. Explicit non-copies

- No Claude/RoboQuant logos, typefaces, illustrations, marketing copy or exact colour values.
- No copied provider strategy content beyond already-recorded public facts and owner-owned material.
- No profitability, live-trading or member-testimonial claims.
- No clone of the five-tab structure where EdgeOS lacks the data.

## 11. Decision requested

1. Approve the **UI-only** items in sequence step 1 (chat ↔ strategy association, header History dialog) for the next Builder batch.
2. Approve in principle the **read-only drawdown/period tables** in step 2, gated on #23/#29 definitions and #21 query semantics.
3. Defer the market-chart grid and order-flow work; do not create a new issue until the owner reviews a separate scope.
4. Confirm that Claude/RoboQuant remain interaction references only; EdgeOS data and trading validity stay independently evidenced.
