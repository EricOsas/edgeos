# Reference capture — owned strategy, deployment/account linkage and research organization

Status: read-only reference capture and port-boundary planning. This document authorizes no runtime, navigation, account, credential, provider, engine or release change.

Date: 2026-12-02
Worktree: `C:/Users/Administrator/.local/share/opencode/worktree/e6f8d7/accent-release`
Inspected source: `c1dcfd1` (`fix/accent-ring-mobile-meta`)
Direction: OBS-2026-12-02-010 (two bounded, read-only subagents; the main agent owns the Builder AI/Claude merge); petition §7.1–7.2; ledger OBS-2026-12-02-006..010.

Evidence labels: **Observed** means read in the current interface; **Interaction verified** means a control was opened and its resulting state read; **Claim** means provider or owner wording that was not validated; **Not observed** means no evidence in this repository, and it must not be inferred. Journal rows are cited as `Rnn` from `docs/research/PRODUCT-FEATURE-MATRIX.md`. Private account IDs, emails, run names and trade values are omitted.

## 1. Owned strategy page and deployment/account-linking presentation

### 1.1 Owned route and chrome

| Element | Observed label / behavior | Evidence | Limit |
|---|---|---|---|
| Entry list | Strategies heading; New Strategy, search, Sort list, Row/Card; filters All/NinjaTrader/Roboquant; favorites; New section; Unsorted; separate Marketplace recommendation block | R28–R29 | List verified; the Marketplace block is not proof of ownership |
| Card → route | A card opens `section=strategies` with an account strategy ID, not a template listing | R35, R54, R59 | Interaction verified; private IDs omitted |
| Workspace header | Back to strategies; Learn; List on marketplace; Deploy (Pro or extra slot) | R30 | Labels observed on an owned strategy |
| Tab strip | Code, Backtest, Optimize, Deployments, Settings; Code is default | R30, R35 | Code, Backtest and Optimize verified; Deployments and Settings were not opened |
| Saved-run strip | Results, Chart, Trades, Risk, Prop Firm | R37, R55, R60 | Interaction verified as siblings under Backtest |
| Backtest index | Select, New Run; per-run Rename/Delete where rendered (NQ, Noise-Band) | R31, R36, R54, R59 | Interaction verified; the index needed no inner scroller |
| Code shell | One source file plus compiled counterpart (Noise-Band/Trend Day); Version history; a "Copied from template …" record | R35, R64, R65 | Observed; no source content, diff or restore |
| Optimize | 13 (MBT) / 26 (MNQ) selectable parameters; free bounds; Optimize free disabled | R57, R62 | Setup observed only; no selection or run |

**Bookmarked state.** R06 records "Free / Add to my library" and the claim that full source is copied into the library; no save was executed and no library/bookmark index was opened. **Not observed:** a bookmark list, a saved-to-library state, or the ownership transition itself. The owned workspace is proven by its route (R35), not by card appearance.

### 1.2 Deployment and account-linking presentation

What exists in evidence is two labels only:

- "Deploy (Pro or extra slot)" in the owned-strategy header (R30).
- "Deployments" as a sibling tab (R30, R35, R54).

Neither was opened. **Not observed:** deployment index, deployment status or state, target-account picker, account selector, connect/link/re-authenticate flow, empty or success state, linked/unlinked badge, card bounds, provider list, or any before/after linking presentation. No account, portfolio or account-linking surface appears anywhere in R01–R76.

Other account-adjacent evidence, all deliberately bounded:

- "Runs on Tradovate/Topstep" is public listing metadata (R06), not a connection.
- Prop-firm preset names (R24, R26) are rule presets, not accounts.
- Earlier saved-tour notes record demo/live/simulated account choices in chart/settings imagery (adaptation plan §3; T-06), but account connection was never executed; those are rendered controls, not verified integrations.
- The RoboQuant homepage "Connect" tab attempt timed out (`PRODUCT-REFERENCE-AUDIT.md`, homepage row).

Therefore **where account linking lives, what the user sees before and after linking, and the linking card's bounds are not observed.** Do not infer them from marketing illustrations, and do not present "Deploy"/"Deployments" as a delivered EdgeOS capability.

### 1.3 Current EdgeOS presentation (gap comparison, not reference)

Account linking currently lives in two places:

1. Settings → Accounts card → "Accounts integrations" entry → Integrations sheet (`index.html` 473–485, 520–591).
2. Accounts route → "Sources" card → provider page (`index.html` 357–413).

Observed labels and states (source read, not a fresh browser capture):

- Settings card: pill "Not connected" / "N linked" / "Sign in required" / "Unavailable"; entry "Accounts integrations"; subtitle "Myfxbook, Direct MT5".
- Integrations: provider tiles "Myfxbook — EA Publisher · read-only" and "Direct MT5 — Unavailable"; Myfxbook status "Available" or "Linked"; actions "Connect", or "Add login" + "Sync now"; masked email when linked; login rows with Rename/Forget; session pill "Checking session…", "Sign in required", "Owner session active".
- Connect form: Email, Password, optional Nickname; "Credentials are encrypted on the server and never shown again."
- Accounts page: breadcrumb "Portfolio / Accounts book"; title "Accounts"; pill "Unavailable"/"Loading"/"No accounts"/"Connected"; Myfxbook tile meta "No login linked", "N logins · M accounts", "Sign in to load", "Checking…", pill "Unavailable"/"Linked"; MetaTrader 5 tile "Unavailable".
- Empty states: "No providers linked yet. Connect Myfxbook in Settings > Integrations."; "Myfxbook is linked, but no accounts have been discovered yet."; sync line "Sync complete: linked · discovered · synced · failed" with error codes.
- Account detail: account growth, assets traded, open trades/orders, recent history, opening balance. No strategy, version or deployment field is rendered.

Card bounds: Portfolio renders two `research-block` cards at 161px high in a shared grid (petition §7.2), tracks `minmax(min(100%, 260px), 1fr)` (`css/app.css` 1633). Sources grid is `minmax(240px, 1fr)`; account cards are `minmax(300px, 1fr)` with 14px radius. These are EdgeOS measurements, not reference ones.

Rejected presentation to preserve as defect: OBS-2026-12-02-006 (Accounts rail label indented 8px via `.portfolio-book-link span`) and OBS-2026-12-02-007 (two cramped cards, no overview, combined equity or compliance summary).

## 2. Research and backtest workspace organization

### 2.1 Reference hierarchy

| Level | Grouping | Evidence | Limit |
|---|---|---|---|
| L0 | Strategies list: sections including Unsorted, favorites, platform filters, search, Row/Card, Marketplace block | R28–R29 | List behavior; no section creation |
| L1 | Strategy workspace: Code / Backtest / Optimize / Deployments / Settings | R30, R35 | Deployments and Settings unopened |
| L2 | Backtest index: saved runs per strategy | R31, R36, R54, R59 | No inner scroller; run counts differ (NQ two, alternatives one) |
| L3 | Opened run: editable config pane + saved-result tab strip | R37, R55, R60 | Two independent scrollers |
| L4 | Results tab: summary, equity/DD, recovery, CI, regime, monthly and period tables | R37, R39, R55, R60 | Tables read, not independently recomputed |
| L5 | Chart / Trades / Risk / Prop Firm | R46–R53 | Noise-Band only; Chart 51/986 loaded bars |
| L6 | Optimize sibling: parameter selection and free bounds | R57, R62 | Setup only; no saved optimization index observed |
| L7 | Code shell and version history | R64, R65 | No diff, restore or snapshot export |
| Chats | Separate AI dock history; All/Strategies/Indicators/General filters; folder dialog with Strategies/Artifacts | R04; matrix 2026-11-29 | Per-chat/per-strategy assignment is an owner requirement, lifecycle untested; no run association shown |

Grouping conclusions:

1. Saved results are grouped **per strategy → per saved run**. No cross-strategy Research or Backtests index was observed.
2. The run is the saved unit. Its header carries the scope and cost summary (MNQ 5m, 2021-10-30–2026-10-30, $10k / $0.61 per contract / 100×; R37); editable configuration sits on the left and the saved-result tab strip on the right.
3. Named configs and variants have no observed index. The Configs menu was present but untested (R38); `.set` import/export was not observed.
4. Chats are a separate global surface. Evidence does not show a chat attached to a run, strategy workspace or artifact; the owner's per-chat/per-strategy association remains a requirement, not a verified behavior.

Measured bounds:

- Noise-Band saved run: parameters 1268px / 677px, results 4021px / 677px (R37); results traversal reached 3344px (R39).
- Trades: 10112px / 677px, rows 1–200, Next → 201–400; a sort resets to page 1 (R46–R49).
- Chart: 733px / 677px, 51/986 loaded bars (R50).
- Risk: fits 677px; 1000 bootstrap paths over 986 trades (R51).
- Prop Firm: pane 3108px, expanded to 3344px / 677px; 612/1795 windows, first 365 shown (R52–R53).
- Saved-run index did not need an inner scroller (R36, R54).
- Chat dialogs: history 400×391; folder/artifacts 384×493; earlier artifacts dialog 384×525 (matrix 2026-11-29; R04).

### 2.2 EdgeOS currently

- Research is a 190px "Research folders" rail plus one long main column (`css/app.css` 1586): Case draft (name, implementation/variant, thesis, criterion) → Recorded evidence (attached references, provenance, Equity/Drawdown, Monte Carlo sequence stress, completed trades, conversations) → collapsed "Testing, optimization and validation" note.
- Storage is browser-local case metadata plus references to current Library records; no result values or trade ledgers are copied (index.html 296, 326; `js/app.js` 2835).
- There is no per-strategy saved-run index, no run/config pane, no result tab strip, no immutable run identity and no saved variants in Research. Monte Carlo is currently in Research (rejected placement, OBS-008 and §7.2).
- Library detail remains two cards with an Equity/Trades strip (petition §7.2), not the reference single-card tab shell.
- Portfolio and Accounts are separate routes as described in §1.3; the Accounts rail item and 8px indent are known rejected presentation.

### 2.3 Concrete section boundaries for a like-for-like port

Do not flatten Research into a longer form. Use these boundaries; each can ship independently, in the approved order (Research follows Prop Analysis; petition §7.2):

| ID | Section | Owns | Does not own |
|---|---|---|---|
| R-A | Research rail | Case/folder list, exact Library identity, counts of recorded references and chats, current selection | Global cross-strategy results; files; cloud sync |
| R-B | Case header | Case name, selected implementation, thesis/check, Open Library detail, Research with AI | Run execution; strategy ownership claims |
| R-C | Saved records index | One row per attached recorded selection: label, exact identity, scope, saved date, Select/Open | Rename/Delete until durable runs exist; New Run |
| R-D | Record pane | Read-only scope, provenance, cost/currency basis, parameter list in its own scroller | Editable configs; implied immutable engine version |
| R-E | Result card | One card, one tab strip (Summary/Metrics, Trades, Chart, Risk, Prop Analysis), shared scope/denominator, two independent scrollers | Unbacked engine tabs; a second card shell |
| R-F | Conversations | Chats linked to this case, each with its own identity and return | Global chat history (Builder); folders/artifacts not implemented |

Boundary rules: the reference's left parameter scroller and right result scroller map to R-D/R-E; the saved-run index maps to R-C; the reference's Code/Optimize/Deployments tabs do not belong in Research. Portfolio boundaries are separate: book header, Accounts book card, Prop-firm books card, then later analytics — no combined equity or compliance summary until definitions and data exist.

## 3. Dependency map

| Work | Classification | Dependency / limit |
|---|---|---|
| Research rail/header/index/section order; R-C/R-D/R-E shells; tab strip; two-pane scroll; empty/unavailable labels | Pure presentation | Existing local cases and Library records; no new data |
| Portfolio book-card re-layout; Accounts rail/crumb cleanup | Pure presentation | Separate Portfolio/Accounts IA slice; OBS-006/007; no aggregates |
| Rename/delete or durable attachment of recorded records beyond current local references | Presentation + persistence | Durable local schema and run identity; currently only attach references |
| Account-linking before/after UI, provider list, login rows, sync messages | Presentation over existing endpoints | Endpoints/session exist; credentials, storage and sync are backend/security |
| Account inventory, detail KPIs, history, freshness | Backend/data | INF-01/INT-01; provider imports; no invented values |
| Immutable runs, saved configs/variants, versions, `.set` round-trip | Backend/data | DATA-01/ENG-01; run identity and storage contracts |
| Deployment records and account↔strategy attribution | Backend/security | Durable deployment identity; names and net P&L do not prove ownership |
| Run/Replay/Optimize, prop evaluator/timeline, bootstrap intervals, OHLC bars | Engine/data | Approved engine, datasets and budgets; no fake controls |
| Combined portfolio equity, compliance summary, benchmark diagnostics | Data + approved definitions | RPT-01/DATA-01; do not infer |

**Non-goals (explicit):** no account execution or order controls; no provider calls, credential entry, spend or paid runs in this capture or port planning; no cloned reference branding/layout; no invented metrics, combined equity, compliance verdict or trade rows; no silent merging of research and execution ledgers; no new backend or schema in a presentation slice; no publishing.

## 4. What the two-subagent split must not do

1. **No account edits:** do not connect, link, unlink, rename, forget, sync or sign in to any provider; do not modify the Integrations form, account actions or credential copy.
2. **No cross-links before the Builder merge:** do not add account↔strategy, deployment↔version, research↔execution, chat↔artifact or chat↔run associations. The Builder AI/Claude merge stays with the main agent.
3. **No concurrent writes:** one writer per file. Do not edit `index.html`, `js/app.js`, `js/accounts-view.js`, `css/app.css` or tests while the other capture/port stream is active.
4. **No Portfolio/Accounts IA rewrite now:** the 8px label and rail item belong to the later separate IA slice; this capture does not remove them.
5. **No fake capability:** no Run, Replay, Optimize, Deploy, Deployments, Sync or "Connected" state without a backing implementation.
6. **No new aggregates** for Portfolio or Research: no combined equity, compliance summary or rank.
7. **No product-file changes:** this stream writes only its capture/plan documents; no backlog, ledger, handoff, test, schema or data change.
8. **No private evidence:** no provider/account IDs, emails, run labels, trade values, screenshots or proprietary source.

## 5. Open evidence gaps

- Deployments tab contents, deployment states, and account-linking location/states: **not observed**.
- Saved configs, `.set` behavior and any cross-strategy backtest index: **not observed**.
- Chat-to-run/strategy persistence and artifact lifecycle: owner requirement; lifecycle untested.
- Reference Portfolio/account-detail presentation and card bounds: **not observed**.
- Card-level deployment status and linked/unlinked presentation on the reference: **not observed**.

DeepAI — research capture, 2026-12-02.
