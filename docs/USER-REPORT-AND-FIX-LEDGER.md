# EdgeOS User Report and Fix Ledger

## 2026-12-02 — full observation-led Research/Portfolio continuation

| ID | Owner direction | Canonical owner | State |
|---|---|---|---|
| OBS-2026-12-02-001 | Research links with AI, RoboQuant-style folders and selected Library cards; support ready-made strategy testing/optimization. | #27/#30/#31, linked #23/#28/#29 | **Released `529ab7e`, owner verification pending:** local case folders, searchable exact cards, separate result identity and linked chats; explicit AI send carries saved thesis/check and public metadata. Engine-backed configs/testing/optimization remain unfinished, not replaced by fake controls. |
| OBS-2026-12-02-002 | Portfolio contains Accounts and optional prop books, linked/unlinked and combined/separate; overview analytics later. | #24/#32, linked #23/#29 | **Released structure `529ab7e`, owner verification pending:** real Portfolio route, Accounts book shortcut/breadcrumb and prop-book boundary; old prop hash resolves to Portfolio. Supersedes the temporary Research-only merge. No invented aggregates/compliance. |
| OBS-2026-12-02-003 | Be creative/expansive and own coherent implementation decisions rather than requiring each detail. | #22/#27/#30/#31 | **Active direction:** working vertical slices, then observation/refinement; no new micro-design approval loop. Zero-spend/privacy/source/release boundaries remain. |
| OBS-2026-12-02-004 | Preserve the entire anticipated Claude/RoboQuant batch, sub-strategies, charts, drawdown, Monte Carlo, prop analysis, loader/reload and earlier requests; delegate if needed while owning visuals/structure. | #22/#23/#27/#28/#29/#30/#31/#32/#49, linked #15/#16 | **Batch open, slice released:** loader/options checkpoint `60c0ebc` and the completed-trade Equity/Drawdown, ranked episodes and seeded Monte Carlo reshuffle shipped in `529ab7e`. Broader config/run/analytics/prop work retained. Delegation/catalog is not advertised; no competing top-level writer created. |
| OBS-2026-12-02-005 | Work from all RoboQuant observations, not merely the named examples; continue without losing progress. | Same full-batch owners | **Reconciled:** all R01–R76 capability families in the [full crosswalk](research/CLAUDE-ROBOQUANT-PETITION-2026-12-01.md#71-owner-continuation--full-observation-led-scope-2026-12-02); Claude C01–C12 remain distinct. Period/distribution/benchmark analysis, bootstrap/path fan, configs/presets, objectives/validation, source/version and prop timeline/model/sizing work remain visible. No complete-adaptation or acceptance claim. |
| OBS-2026-12-02-006 | Accounts stems from Portfolio but keeps its own rail item; the label is indented 8px relative to every other nav label. | #24/#32 | **Shipped but rejected.** `css/app.css` `.portfolio-book-link span { padding-inline-start: 8px; }` breaks the shared nav standard. Removal belongs to the separate Portfolio/Accounts IA slice; direct route and breadcrumb stay. |
| OBS-2026-12-02-007 | Portfolio page is two cramped cards, with no overview, combined equity or compliance summary. | #24/#32 | **Partial; presentation rejected.** Nothing may be invented. Overview requires a bounded approved IA slice. |
| OBS-2026-12-02-008 | Strategy detail is a two-card Equity/Trades shell, not RoboQuant's single card with tabs; Monte Carlo belongs in the Risk tab, prop analysis in the strategy detail. | #27/#29/#30/#31 | **Partial; presentation rejected.** Next slice: card shell + tab navigation + Summary/Metrics only. Monte Carlo moves out of Research into Risk later. |
| OBS-2026-12-02-009 | Research and Builder are rushed capability lists, not reference UIs. | #27/#30/#32 | **Partial; presentation rejected.** Research rework follows Risk/Prop; Builder rework follows Research. Reference-first section loop, no capability-breadth batch. |
| OBS-2026-12-02-010 | Owner directive: view RoboQuant/Claude, plan one small section, implement exactly, verify, repeat; two subagents for strategy and accounts/research reference capture/port while the main agent owns the Builder AI/Claude merge. | #22/#24/#27/#30/#31/#32 | **Active direction / planning.** Subagents bounded and read-only during reference capture; no spend/credentials; no concurrent writes to one file; every structural slice plan is reviewed before implementation. |

**Four-status reconciliation:** [petition §7.2](research/CLAUDE-ROBOQUANT-PETITION-2026-12-01.md#72-owner-post-release-reconciliation--four-statuses-2026-12-02) marks Verified shipped, Shipped but rejected, Partial and Not started/blocked per family and per product area. Technical release evidence (`529ab7e`, CI 46942429005, Worker `52609274-9ceb-45a8-92d1-1ce4de6cdea8`, 12/12 exact assets) is deployment evidence, not product acceptance.

**Admin response (2026-12-02, "Rule topology and batches" rolled to new chat):** release supported, product acceptance not. Strategy detail first; submit the shell + Summary/Metrics plan before implementation. Accounts is a child of Portfolio; remove the rail item in a separate IA slice. Four statuses in the existing crosswalk; no new backlog collection. Order: shell+Summary/Metrics -> Trades/Chart -> Risk (Monte Carlo) -> Prop Analysis -> Research -> Builder -> Portfolio/Accounts IA. No spend, deployment, engine, Accounts-backend or schema change without explicit owner scope.

Latest checks, the CI run and the live readback are recorded in CHANGELOG/DEPLOYMENT; a release is not user acceptance. Account security/engines/source data and the separate multi-strategy plan are untouched. **DeepAI**

## 2026-12-01 — batch 4: loading screen and options controls

**2026-12-02 owner/tooling correction:** petition §7 is explicitly approved for implementation first and refinement after owner observation; preserve the older approval-pending record as history. `ctx_doctor` now passes all checks through the in-process Pi package; the missing `pi:ctx.cwd` was the duplicate standalone MCP bridge, not a lost DeepAI project/thread. The canonical worktree remains intact.

**Independent recovery check — 2026-12-02:** DeepAI retained this pre-existing candidate after diff reconciliation. Startup passes 4/4 per engine (Chrome 150 repeated), layout covers 20 unique cases per engine, and Node 271/271 / publisher 38/38 / Wrangler 12/9 pass. Prior Chrome 150 phone-light timeout did not reproduce; legacy full-layout timeout was followed by a passing final-profile rerun. These are local proofs only. No candidate deployment, physical acceptance, complete-Batch-4 claim or structural Research approval. See `docs/CHANGELOG.md` for recovery evidence and tooling limits.

The owner reported that the Library View choices occupy only a small block inside the options card at some widths and asked for the Accounts options to be checked too. The cause was a full-width rule scoped to `max-width: 700px`; above that width the native `.lib-radio-group` stayed `inline-flex` at its intrinsic 115px. Accounts already had an unconditional grid but had no width assertion.

| ID | Report | Canonical owner | State |
|---|---|---|---|
| OBS-2026-12-01-014 | Library options View buttons do not fill the available card width in some viewports; check Accounts too. | #27/#17 | **Locally verified; release pending.** Both dialogs share a full-width two-column View grid at all widths. Measured 278px available and two equal 133.5px controls at 360–1440px; small-width Platform uses three 88px controls in the same 278px band. Sorting and saved view behavior stay intact. |
| OBS-2026-12-01-015 | On load or refresh, the compact rail can flash before the phone bottom bar; show EdgeOS branding until the page is ready. | #15, linked #16/#34 | **Locally verified; release pending.** Startup masks the full shell while navigation and route data initialize, hands off without an artificial wait, and offers retry/reload on data/bundle failure. |
| OBS-2026-12-01-016 | Start the logo as an outline and fill it left to right, white `edge` followed by accent-colored `os`. | #15, linked OBS-2026-12-01-015 | **Locally verified; release pending.** The fill uses the live `--accent` token for `os`, leaves the existing header logo unchanged, and is static in reduced motion. Dynamic Material theme selection is not part of this change. |
| OBS-2026-12-01-017 | Library/Accounts options modal positioning appeared off-center on mobile. | #27/#17 | **Withdrawn by owner:** both appear centered now; overlay positioning was not changed. |
| OBS-2026-12-01-018 | Make the smooth loading screen site-wide, on desktop too. | #15/#14, linked OBS-2026-12-01-015 | **Locally verified; release pending.** The same full-document load/reload gate covers every route and presentation. Verified at 360px phone and 1440px desktop (including a pinned sidebar), both themes and both engine versions. In-app navigation does not replay the splash. |
| OBS-2026-12-01-019 | Keep the Claude/RoboQuant adaptations in this batch; RoboQuant must add real product workflows beyond Builder and the strategy/account showcase. | #22/#30/#31, linked #23/#27/#28/#29/#32/#49 | **Approved 2026-12-02; implementation in progress.** The owner approved petition §7: local Research cases, real recorded-result inspection and linked Builder conversations. The [revised petition](research/CLAUDE-ROBOQUANT-PETITION-2026-12-01.md#7-same-batch-delivery-sequence) proposes local Research cases, real recorded-result inspection and linked Builder conversations; tracks ownership/configs, run/validation, chart, portfolio and Accounts dependencies separately. Not shipped in batches 2–3. |

## 2026-12-01 — batch 3: composer margins, sidebar overlay, Library search/header, Accounts parity and card metrics

Seven owner corrections are implemented on `fix/accent-ring-mobile-meta`: the new-chat composer now uses the same page margins as an active session; the sidebar hover expands as an overlay with no reserved content track; Library search is collapsed until requested and gains an in-field clear control; Platform moves into the options card only on ordinary phones; Accounts adopts the Library option language; and the card equity chart loses its second separator so the x-axis and metrics are separated only by the shared gap. The tile template already carried the real source period, so that audit added fixture proof rather than a duplicate caption; the queued light-mode Parameters boundary moved into this batch because it was a one-rule fix. Implementation commit `e33abb5` passed exact-source CI `46659289229` and `46659468161`; the Worker release is version `e71e27b3-212e-40c2-ad86-e7f61b3ed69f`. Full verification is recorded in `docs/CHANGELOG.md` and `docs/DEPLOYMENT.md`; owner acceptance is still pending.

| ID | Report | Canonical owner | State |
|---|---|---|---|
| OBS-2026-12-01-007 | The new-chat composer is too wide; it must share the active-session composer's left and right page margins without changing behaviour or focus. | #30/#31 | **Delivered, awaiting owner check.** One `--chat-frame-inset` margin now applies to the dock in both states; measured 664px at 1440 in blank and session states, with the same centreline and no focus change. |
| OBS-2026-12-01-008 | Tile and card visual language varies too much between desktop and mobile; borders, surfaces, radii, spacing, metric hierarchy and the equity curve should feel like one component. | #27 | **Delivered, awaiting owner check.** Compact cards no longer stretch to an empty row height; metric values rose from 10.5px to 12px with 9.5px labels, chart-to-metric space is the shared gap, and cards and tiles keep the same borders, radii, surfaces, dots and figure semantics in both themes. |
| OBS-2026-12-01-009 | Hovering the sidebar at reduced desktop widths shifts the page as if the rail were pinned. | #7/#22 | **Delivered, awaiting owner check.** The obsolete 460–550px max-content band is deleted; hover now paints the 220px expanded rail above the canvas at every width, and pinning remains the only action that changes content width. |
| OBS-2026-12-01-010 | Library search should be vertically centred with the header buttons, hidden by default, opened by the magnifier, and show an X that clears text without closing the field. | #27 | **Delivered, awaiting owner check.** Search is a 36px icon at all widths; the panel starts hidden, the toggle owns `aria-expanded`, and the X clears the query and results while leaving the field open and focused. |
| OBS-2026-12-01-011 | On normal small phones Platform should sit inside the options card while options and search stay on one row; only expanding search may move the row. Desktop and larger mobiles keep Platform in the toolbar. | #27/#17 | **Delivered, awaiting owner check.** One Platform node moves between the toolbar and the options card at the 600px boundary; no duplicate control is created, and the header row stays intact until search expands. |
| OBS-2026-12-01-012 | Accounts view options must use the Library options treatment while keeping the current Accounts state. | #17/#7 | **Delivered, awaiting owner check.** Native radios in `.lib-radio-group` replace `.acc-view-switch`; the persisted `edgeos:accounts:view:v2` mode is resynced on open and after every render. |
| OBS-2026-12-01-013 | Card-mode equity chart has an extra separator line between the chart and metrics; keep the x-axis and make the metric spacing equal the old separator-to-metrics spacing. | #27 | **Delivered, awaiting owner check.** The metrics border and its light-theme override are gone; a card holds one 10px gap below the x-axis (8px compact) and the measured chart-to-metric gap is 10px on desktop. |
| OBS-2026-11-15-001 | Light-mode Parameters header/label borders are hardly visible compared with dark mode. | #13/#15 | **Delivered, awaiting owner check.** The light theme now uses `#c3cedf` for the Parameters frame and its open-header divider, measured at 1.59:1 on white; dark theme keeps `var(--rule)` and the 44px summary geometry is unchanged. |

## 2026-12-01 — late owner reports: Accounts options, advisory-note centring, sidebar frame and hover shift

Rows 002–005 and the follow-up Library options report (006) are implemented on `fix/accent-ring-mobile-meta`; implementation commit `7372649`. The build deployed as `c6934ae` does not contain them. Row 001 (Accounts options) stays queued for batch 3.

| ID | Report | Canonical owner | State |
|---|---|---|---|
| OBS-2026-12-01-001 | Accounts sorting button is not as clean as Strategy Library, especially the view options; new implementations must keep the site's established design language. | #17/#7 | **Delivered, awaiting owner check.** Accounts now uses the same native radios, `.lib-radio-group` geometry and icons as Library; Sort and View both sit inside the options card and the chosen view still survives close/reopen. |
| OBS-2026-12-01-002 | The Builder advisory note under the composer is not vertically centred; it looks anchored toward the bottom. | #30/#31 | **Delivered, awaiting owner check.** `.chat-note` now has an 8px top and bottom margin inside the band; measured 8px above and 8px below at 1440, 465, 390 and 320 px, with the 9px composer-to-navigation gap unchanged. |
| OBS-2026-12-01-003 | On larger phones and desktop the sidebar is not well centred in its frame; site padding makes it sit farther from the edge. | #7/#22 | **Delivered, awaiting owner check.** Plan §4.1 applied: 52px rail, 36×36 link box at an 8px inset, 36px brand at 8px, icon centre 26px, collapsed right gap 8px; the phone drawer link uses the same 36px box and 26px centre. |
| OBS-2026-12-01-004 | The small sidebar navigation item shifts when hover/expand starts. | #7 | **Delivered, awaiting owner check.** Collapsed and expanded link boxes are both 36px with a 9px padding, so the icon centre stays 26px; sampled at 0, 150 and 350 ms through an expansion with no measurable shift (limit 0.5px). |
| OBS-2026-12-01-005 | Library preview: period moved above the equity chart on mobile, but an empty frame remains at the bottom; desktop still shows a redundant "Closed-trade curve" sign there. | #27 | **Delivered, awaiting owner check.** The dead `<figcaption>` and its rules are gone; a card figure now holds only `.lib-curve-plot`, with no empty bottom strip and the 112px plot height kept. |
| OBS-2026-12-01-006 | "the view toggle option should be within the library options card, currently the view & platform options are still exposed, only the search & platform options should be available outside the library options card. Like in accounts, the sort & view options are within the Library options hover card." | #27/#17 | **Delivered, refined in batch 3.** The exposed view group stays removed and the options card holds Sort and View. Batch 3 moved the single Platform control into that card only on ordinary phones (≤600px); desktop and larger mobiles keep Platform in the toolbar beside Search, so the small-phone header keeps one action row. |

Prior-session check: the sidebar spacing/shift complaints were already traceable in this ledger (OBS-2026-11-28-023) and in the approved Builder next-slice plan §4.1. They were not lost; they were specified and never implemented. The Accounts and advisory-note reports are new here.
## 2026-11-28 — Owner composer frame/spacing corrections and Hybrid choice

Published from runtime `18e01b8` at here.now `01M8HHF5J3EZ203ST8M18CB6EC` and Worker `29e02ce2-2fae-49a1-9c45-dabd450aabe1` with [exact CI 46167372123](https://github.com/EricOsas/edgeos/actions/runs/46167372123). This is **Awaiting Owner Verification**; it does not close #31 or imply design acceptance. [Release evidence](DEPLOYMENT.md#2026-11-28--floating-composer-inner-hairline-and-locked-hybrid-18e01b8).

| ID | Report | Canonical owner | State |
|---|---|---|---|
| OBS-2026-11-28-025 | The composer border is cool but not padded; it needs a subtle ring inside, about half the outer ring's opacity, dimmer in-session | #30/#31 | Published: a 1px accent `::before` at `inset: 6px` sits at 50% opacity; a started session uses 20%. The outer frame remains the focus frame at full accent; no outline, glow, shadow or geometry shift. Awaits owner check |
| OBS-2026-11-28-026 | The gap above the phone bottom navigation is too wide, while the gap between the composer and the last transcript row is too narrow | #30/#31 | Published: phone composer-to-navigation gap is 8px; transcript-to-composer is 22px phone and 18px desktop, enforced by the reserved bottom padding and browser assertions. Awaits owner check |
| OBS-2026-11-28-027 | In-session the area behind the composer should be transparent like glass so scrolling text passes beneath and the composer appears to float | #30/#31 | Published: the started transcript spans behind the composer, the surround is transparent, the composer surface stays opaque, and the measured `--chat-composer-height` keeps the final row clear. The live phone screenshot shows text passing beneath the floating edge. Awaits owner check |
| OBS-2026-11-28-028 | Owner selected Hybrid from the temporary typeface audition | #30/#31 | Published: the card, pre-paint script, JS state and audition test are removed; Public Sans is fixed for UI and Source Serif 4 for reading; stale `edgeos:typeface` has no effect. Both fonts loaded live. Awaits owner check |
## 2026-11-28 — Owner correction: Builder design language, affordances, trade metadata and reconciliation

The owner rejected the warm Builder palette and reported 15 corrections across typography, navigation, composer behaviour, mobile refresh, Markdown, conversational replies, first paint, trade history and per-strategy attribution. The written response is the [next-slice plan](superpowers/plans/2026-11-28-builder-affordances-next-slice.md). Source `ae0cf46` published the explicit temporary typeface audition and the border-only composer focus; the other corrections remain planned, not accepted. That audition is now superseded by the owner's Hybrid choice in `18e01b8`. [Two-origin release](DEPLOYMENT.md#2026-11-28--typeface-audition-and-border-only-focus-release-ae0cf46-superseded).

| ID | Report | Canonical owner | State |
|---|---|---|---|
| OBS-2026-11-28-023 | Fifteen-point correction: font audition and oversized AI prose; pull-to-refresh arms inside the Builder scroller; remove Claude colours; move the AI warning; render Markdown; answer greetings normally; centre rail icons without hover shift; one shared-width sidebar with hamburger and pin; composer focus/border states; responsive composer positioning; remove New chat/History chrome; replace the normal rail while open; stop the Overview flash; separate trade comment/exit reason and show entry price; add Python magic/comment reconciliation | #30/#31/#26 | **Partially delivered.** Published `ae0cf46`: a temporary Settings **Typeface** card offers Hybrid/Public Sans/Source Serif 4, persists `edgeos:typeface`, and restores before paint; the composer no longer draws a separate focus ring, only its fixed padded border in the accent. The remaining thirteen corrections are specified, not implemented. No acceptance is implied |
| OBS-2026-11-28-024 | Owner refinements: remove the separate focus ring; both desktop and mobile use a top-left hamburger, and the opened mobile sidebar must not cover or remove the bottom navigation; remove trade exit price from the comment and show a dedicated exit price beside entry price, detailed but quiet | #30/#31/#26 | **Partially delivered.** The focus ring is removed in `ae0cf46` and the fixed 1px frame alone carries focus, including forced colors. The shared hamburger/sidebar and the entry/exit price row remain in the plan and are not live. No acceptance is implied |

## 2026-11-28 — Builder first slice, frame levels and popup/trade-chip corrections

This batch is published from `7d10932f15da77f79ba918a3ba79c64e56245cda` at here.now `01M8GVAKM4XHXFE2DF6KSBW94N` with [exact CI 46135468825](https://github.com/EricOsas/edgeos/actions/runs/46135468825). It does not close any issue; every row awaits owner verification. [Release evidence](DEPLOYMENT.md#2026-11-28--claude-informed-builder-first-slice-7d10932).

| ID | Report | Canonical owner | State |
|---|---|---|---|
| OBS-2026-11-28-016 | Sell/Buy chips on recent-history trade cards sit at the top instead of centered vertically | #26 | Published: `.trade-side` uses `align-self: center`, while phone metadata keeps its wrapped stack. Assertions require every chip center within 2px of the card center at 390, 768 and 1440. Awaits owner check |
| OBS-2026-11-28-017 | No history is visible, and New chat is wrongly nested inside the chat options/attachments button | #30/#31 | Published: standalone **New chat**, visible Recent rail and local sessions (30 sessions/80 messages), legacy migration, reload restore and a mobile History drawer. The old `#chat-tools` popup is removed. History is local and empty until the first message; cloud sync, delete and rename are not included. Awaits owner check |
| OBS-2026-11-28-018 | Owner asked to confirm that all Claude-like restructure/history/sidebar behavior is specified | #30/#31 | **Specified in the approved first-slice plan and implemented for that slice.** The plan defines the local session model, history rail/drawer, New chat, message presentation, two-level frame, typography, dialog dismissal and acceptance. Exact Claude branding, cloud history, rename/delete and a global retheme are explicitly out of scope, not silently missing. The remainder is a separate design gate |
| OBS-2026-11-28-019 | The AI composer accent frame is too heavy/bright; it should be as thin and quiet as navigation/sidebar borders | #30 | Published: permanent 1px frame, faint `#e3dbce`/`#3a342c` unstarted and stronger `#cfc3b2`/`#4a4237` started; focus adds only the low-opacity accent glow. No bright 2px border remains. Both themes, live theme switch and Chromium 101 pass. Awaits owner check |
| OBS-2026-11-28-020 | The send button looks brighter than the site-wide accent theme | #30 | Published: quiet selected surface with the site accent icon; it fills with the site accent on hover/focus instead of using an independent bright blue. Awaits owner check |
| OBS-2026-11-28-021 | Tapping outside **New chat** or another popup must close it | #30 | Published: native dialogs close when the pointer lands outside their bounds; clicks inside and Escape remain; an explicit `data-backdrop-static` opt-out remains available. Tested on the Builder, Library options and generic dialog path. Awaits owner check |
| OBS-2026-11-28-022 | A new/unstarted session needs an even dimmer frame, while a started session keeps the stronger frame | #30 | Published: unstarted keeps the faint 1px line **even while focused**; started uses the stronger navigation line. The live screenshot confirms the distinction. Awaits owner check |

## 2026-11-28 — owner correction batch: accent frame, Accounts header and refresh boundary

The owner's latest instruction supersedes OBS-2026-11-27-005's neutral-ring request for the AI composer; the old row remains as history. This batch is published from `10c1743` at here.now `01M8GPAH77FT5T3WPS5AP0TR38` with exact CI `46128395404`; it does not close any issue. [Release evidence](DEPLOYMENT.md#2026-11-28--accentheader-scroll-refresh-release-10c1743).

| ID | Report | Canonical owner | State |
|---|---|---|---|
| OBS-2026-11-28-009 | Pull-to-refresh fires after scrolling to the bottom and traps the following upward scroll; refresh should exist only at the extreme top | #30/#31 | Published: touchstart below top is rejected, scrolling away from top resets a pending pull, and `.canvas` uses `overscroll-behavior-y: contain`. Native bottom down-swipe stopped at `top=14` with no refresh; the next up-swipe scrolled normally. Awaits owner check |
| OBS-2026-11-28-010 | AI chat box needs a permanent thin accent ring, like padding around door frames | #30 | Published as a permanent `2px` accent frame at rest with a focus-only accent glow; inner outline stays removed; both themes, live theme switch, forced-colors fallback and Chromium 101 pass. Awaits owner check |
| OBS-2026-11-28-011 | Claude rebrand still feels absent; the pages only share a chat box | #30/#31 | **Partially addressed, not a structural redesign.** The permanent accent frame and existing typography/workspace are live; a Claude-like structure remains behind the written-spec and explicit-approval gate. No Claude branding was copied and no redesign is claimed |
| OBS-2026-11-28-012 | Mobile account trade-history cards clip comments and price below the time row | #26 | Published: phone metadata is a single-column grid, time/price/comment stack, dots are removed and cards keep their width. 390/768/1440 no-overflow assertions pass; awaits owner check |
| OBS-2026-11-28-013 | MT5 card in the Accounts integrations popup is square while other MT5 logos are a squircle | #26 | Published: transparent mark, `8px` radius with progressive `corner-shape: squircle`, `var(--raised)` surface in both themes; awaits owner check |
| OBS-2026-11-28-014 | Site-wide box surfaces must follow light/dark mode; there must be no white box in dark mode | #14 | Published for the reported surfaces: MT5 no longer paints white and a dark-mode scan of Overview, Builder, Accounts and Settings found no visible pure-white boxes. Awaits owner check |
| OBS-2026-11-28-015 | Mobile Sign out should share the page-title row, not the subtitle; Back to sources and Back to login should share the title row on mobile and desktop | #26 | Published: all three actions are in the title-row grid; the subtitle is on its own row. Geometry assertions pass at 390 and 1440; awaits owner check |

## 2026-11-28 — owner feedback and two-origin delivery

- The owner correctly observed the prior corrections had not landed. `3a5c26a` is now verified on both origins, with here.now at `01M8GH3NT96BNWJZKKF2WXAFEB` (3 uploads, 9 unchanged). The right-aligned platform chip is above the Gold X9 picker, Settings provider logos sit in the top title row, chart pacing is 1.3 seconds, and shared ranges are more compact. [Release evidence](DEPLOYMENT.md#2026-11-28--scoped-public-ui-published-to-both-origins).
- #14 retains the request to distinguish masked logins; the tested owner-only masking draft is not live. #12/#21 use the same compact treatment, with #48 Dukascopy FX freshness kept distinct from the risk/percentage basis.
- #30/#31 Builder design approval is recorded. The responsive shell and 100 stable greetings are live on both origins. The Owner clarified the three-model allowlist, requested separately owned Coarena allowance aggregation, provider-sized context and General chat, and expressed interest in optional dictation. Account keys remain private; the allowance candidate is local, no automatic quota switching or microphone feature was deployed. The obsolete PC-dependent proxy wording is corrected. [Current plan](research/AI-BUILDER-COARENA-PLAN-2026-11-13.md#current-hosting-and-owner-approval--2026-11-28).
- The older icon, input, scrollbar and pin fixes are preserved as shipped or bounded verification; no blanket rework is scheduled. Interactive table sorting remains distinct from an internal sort and must not be assumed incomplete on surfaces not inspected.

## 2026-11-27 — latest owner acceptance, design scope and local corrections

- **Accepted by the owner:** physical Android, successful Myfxbook authentication, and nickname persistence. Six-hour cadence already approved; observed isolated windows are a separate #24 evidence item, not permission to re-ask for the cadence.
- **Current correction IDs:** #27 X9 MT5 above native picker and tier below name; compact selector only at tight content widths; Cards and Tiles fit half-width desktop and roomy phones. #11 phone Monitor picker in the header without discarding the existing desktop placement. #14 Settings provider marks and dark Add login contrast. #36 initial progressive scale accepted; replay on re-entry, real strategy/account/range changes and Equity tab return. Local code and live baseline are distinct.
- **Recovered and prioritized:** #12/#21 chart display/scope (Currency/R/%, NGN, All-platform historical/Accounts, segmented ranges and matching trades); #9 OS/browser accent capability with contrast-safe fallback; #30/#31 complete Claude-informed Builder redesign after remaining UI/minimal work, neutral focus ring mandatory; #33 ForexFactory calendar and licensed/supported-only news. See the [current queue](BACKLOG.md#2026-11-27--current-queue) and existing [full requirements](requirements/REQUIREMENT-REGISTER.md). Coverage is the available owner/admin, issue and repository history, not all possible lost sessions.

## 2026-11-27 — owner correction batch and full backlog audit (historical)

The owner re-reported or confirmed the following items; every one remains attached to its canonical issue. This ledger records the report and current delivery state, not acceptance.

| ID | Report | Canonical owner | State |
|---|---|---|---|
| OBS-2026-11-27-001 | X9 platform chip must sit on the right under the variant picker; tier/variant text under the strategy name; mobile dark-mode label should align like light mode | #27 | Published in `01M8EPCEKZ16P4CNB55C32MFJM`; light/dark 390/768/1440 geometry and browser checks pass; awaits owner check |
| OBS-2026-11-27-002 | "Add login" text is black in dark mode | #26 | Published with a dark-mode white label; computed contrast checked in both themes; awaits owner check |
| OBS-2026-11-27-003 | Provider logo missing on the Myfxbook/MT5 login-page header, left of the heading | #26 | Published; real image load, 40×40 placement left of heading and both viewports checked; awaits owner check |
| OBS-2026-11-27-004 | Gotobi card/detail repeats the traded asset already present in the asset slot | #27 | Published for Library cards, Monitor and detail/equity headings; canonical data names remain unchanged; awaits owner check |
| OBS-2026-11-27-005 | Keep subtle AI composer ring; remove blue inner textarea highlight; preserve Claude format/position/scale | #30 | Published as a presentation-only focus correction; inner outline removed, one neutral boundary ring retained; awaits owner check |
| OBS-2026-11-27-006 | Overview missing Currency/R/% view buttons, All-platform-historical/Accounts split, ALL/1Y/1Q/M/W/D and related controls | #12/#21 | Previously under-specified. Both issues are now **ready** with explicit control scope; scheduled after UI-22 |
| OBS-2026-11-27-007 | ForexFactory should feed the economic calendar and, if possible, news | #33 | Registered as FUT-063. Weekly JSON calendar feed is feasible via a Worker proxy; news remains link-only unless a supported/licensed feed exists; source terms confirmation is the gate |
| OBS-2026-11-27-008 | Deep light-mode versus dark-mode review | #14 | Published: dark brand badge now 5.2:1 and chart axis/grid/label ink strengthened. Computed-text audit across Overview/Library/Builder at 1440/390 in both themes reports zero findings below 4.5:1; awaits owner check |

Owner also confirmed the Myfxbook integration works perfectly and that the six-hour windows were already approved. #26 is unblocked; #24 remains separately blocked for private credential isolation. The batch is published at `01M8EPCEKZ16P4CNB55C32MFJM` from source `294564b`; this record does not close any issue.

## 2026-11-20 — latest Free-only Myfxbook directive registered

User authorizes dedicated Myfxbook Workers Free + D1 Free staging implementation and delegates remaining secure technical choices, with ZERO spend/no paid fallback/no production deployment. Myfxbook is immediate priority; research remains architecturally independent but starts only after monitoring works and is accepted in the current execution schedule. DeepAI is the report signature.

[Requirement register](requirements/REQUIREMENT-REGISTER.md) maps the latest directive to parent issues, status, criteria and dependencies. Earlier observations/acceptance below remain preserved; a complete historical migration is not yet verified. Branch/proposal preservation and official free limits are verified; actual account Free plan, resource capacity, provider connectivity/egress and runtime quotas are not. After user reported sign-in, shared dashboard still redirects to login with verification failure/Turnstile 600010/IAM 403. No account payload, credential or fabricated monitoring result introduced. Existing preview/privacy reconciliation work is preserved separately, not merged or reopened.

## 2026-11-19 — PRIV-01 containment delivered and verified (historical acceptance wording superseded by user closure recorded in prior review)
- Source `870d752` merged as `58ef33d07f51466344950bd3cca51b46f1d34d23` (PR #41); docs/evidence follow-up `b929a825c64e0f42998913bdca75e4cf3c51e7a3` (PR #42).
- here.now version `01M7SDW75A9S0WEH8BBYK3AN6F`, 28 assets, `data/accounts.json` withdrawn; every probed account path returns 404 unauthenticated.
- The merge was the authorized `edgeos-ai` production deploy: account and source paths return 404, public assets and AI routes still work, six served text assets byte-identical to `origin/main`.
- Publisher discovery: the live manifest still carried the withdrawn asset and the new allowlist rejected it as a baseline, so `OBSOLETE_LIVE_FILES` now names exactly that path; unknown live extras still abort. Publisher scenarios 38.
- Browser proof on both origins: honest unavailable state, zero account-asset requests, no console errors.
- Still open: user acceptance of #40; here.now cache history cannot be purged or recalled; deployed Worker version tag not read back (saved Cloudflare token invalid).

## 2026-11-18 — PRIV-01 remediation batch
- User direction: contain the public account-data exposure, prevent recurrence structurally, then document the Myfxbook Accounts–Portfolio architecture. Security first; no Myfxbook implementation before the boundary is resolved.
- Delivered on branch `fix/priv-01-account-publication`: explicit publisher allowlist, private-path fail-closed patterns, Worker `.assetsignore` reduced to three named data files, honest Accounts unavailable state, nine new negative tests plus a publish scenario, CI wiring.
- Confirmed both public origins (`keen-mango-7h4k.here.now` and `edgeos-ai.osamwonyi10.workers.dev`) return 200 unauthenticated for the account asset; no payload read.
- Not delivered: live containment. here.now returns `403 region_blocked`/NG from this host with no VPN active, and the Worker deploy is out of scope. Both need explicit approval to proceed.
- Superseded user record: the 2026-11-12 permission for public account snapshots no longer applies.
- Outstanding for user decision: architecture gate recommendations (hosting ≈$5/month Workers Paid, GitHub OAuth, D1, key custody, retention) — none approved.

**Date**: 2026-11-15  
**Maintainer**: OpenCode — EdgeOS implementation agent  
**Scope**: Traceability ledger for user reports, defects, decisions, implementation, verification, publication, and acceptance across accessible EdgeOS history.
**Canonical Tracker**: GitHub Issues (`EricOsas/edgeos`). This document is a cross-referenced audit ledger.

---

## 1. Audit Coverage Statement

This ledger's history recovery inspected these sources:
1. **OpenCode Local Database**: SQLite parent session `ses_e3967c0e9ffe13mgJpbTK1qSce`, including 71 user-message records present at this audit. Exactly 68 records were inspected in the prior recovery; this second pass inspected all 71 records, including the later direct user feedback and this reconciliation request.
2. **Repository history**: fetched `origin/main`, refs, worktrees, and exact diffs for `fe6ba67`, `bb416de`, `51fb275`, `a2ed9db`, `ed8fd72`, `6db4e3f`, and historical UI commit `d0f29ef`.
3. **GitHub**: issues #1–#39, relevant bodies, labels, comments and workflow runs. Issues remain canonical execution tracker.
4. **Local evidence and specifications**: 70 JSON files in `docs/research/evidence/`, `docs/superpowers/specs/`, `docs/superpowers/plans/`, plus governance records.
5. **Related child sessions**: locally accessible child-session metadata and source prompts were checked. Some child outputs and other subagent/session materials remain inaccessible; the user's separate ChatGPT project conversation was not available to OpenCode and is identified separately below.

### Coverage & Gap Disclosures
- **Exact parent-session coverage**: 100% of the 71 user-message records in `ses_e3967c0e9ffe13mgJpbTK1qSce` were inspected, spanning 2026-11-10 through 2026-11-15. This is not 100% of all EdgeOS user history.
- **Other inaccessible material**: inaccessible subagent outputs and sessions not present in the local SQLite store remain a coverage limitation. GitHub issues/comments, repository commits and evidence corroborate parts of history but do not prove every conversation was recovered.
- **Separate ChatGPT project conversation**: Myfxbook architecture directions in this audit were supplied directly by the user from a separate ChatGPT project conversation; OpenCode did not search or recover that conversation transcript.
- **Privacy**: raw credentials, Myfxbook session tokens, API keys and sensitive paths are excluded.

---

## 2. Summary Status Categorization

The 15 November observations use source-backed IDs `OBS-2026-11-15-001` through `OBS-2026-11-15-024`. IDs 013–024 were assigned during this second-pass audit from distinct reports/acceptances in parent-session messages #65 and #70; no prior unsupported 016–019 cross-reference is retained. Session message numbering is local audit provenance, not a public identifier.

### A. Unresolved User Reports & Feature Requests (Active Backlog)
1. **Light-mode Parameters Header Border Contrast** (`OBS-2026-11-15-001`): Header/label borders in parameters details card are hardly visible in light mode compared with dark mode. *(UI | #13/#15)*
2. **Accounts Connection Card Placement and Analytics** (`OBS-2026-11-15-002`): Put connection card below trade logs; include per-account and per-strategy analytics cards. *(Accounts | #26)*
3. **Account Summary Styling** (`OBS-2026-11-15-003`): Style top account summary like Strategy Library strategy specs. *(Accounts | #26)*
4. **Readable Provider Timestamp** (`OBS-2026-11-15-004`): Replace raw ISO display with “Last provider update” and `YYYY-MM-DD HH:MM UTC`. *(Accounts | #26)*
5. **Desktop Account Analytics Layout** (`OBS-2026-11-15-005`, `OBS-2026-11-15-021`): Place account equity card beside metrics/open trades/recent history on desktop; improve curve presentation to match Overview/strategy curves. *(Accounts | #26)*
6. **Provider Field Semantics** (`OBS-2026-11-15-006`, `OBS-2026-11-15-020`): Initial report said volume/price/magic/comment were missing. Later refresh added `price`, `magic`, and `comment` fields, but `magic` and `volume` remain null and meaning of `price` remains unclear. *(Data/Accounts | #24/#26)*
7. **Hierarchical Back Gesture Navigation** (`OBS-2026-11-15-007`): Back should move Account detail → Accounts list → previous main section, not skip directly to previous section. *(UI | #15)*
8. **AI Worker Key Expiration** (`OBS-2026-11-15-008`): Builder AI calls fail with Coarena invalid-key response; operator must renew Worker secret. *(AI | #30)*
9. **Builder Chat History Persistence & Deletion** (`OBS-2026-11-15-009`): Threads should persist across section changes/reloads and support per-thread deletion. *(AI/UI | #30)*
10. **Claude-Style Builder Layout** (`OBS-2026-11-15-010`): Centered greeting, pinned responsive composer, small advisory disclaimer, send transition and API-generated title; design approval required. *(AI/UI | #30)*
11. **Mobile Builder Connection Indicator Parity** (`OBS-2026-11-15-011`): Mobile reports disconnected while desktop reports connected despite Worker key failure. *(AI/UI | #30)*
12. **Pause Publishing to Here.now** (`OBS-2026-11-15-012`): User paused publication until VPN confirmed; VPN was later confirmed and D-35 published. This confirmation authorizes no unrelated release. *(Deployment | #1/#35)*
13. **Creative Rework of Strategy Library Cards** (`OBS-2026-11-13-005`): Strategy cards need creative polish and structured content presentation. *(Area: UI | Issue: #27)*
14. **Mobile-Desktop Requested Scale Parity** (`OBS-2026-11-14-002`): Desktop-requested mode on mobile viewports shouldn't artificially enlarge text scales or jump to full mobile layout. *(Area: UI | Issue: #14)*
15. **Overview Metric & Equity Curve Side-by-Side on Desktop** (`OBS-2026-11-14-004`): Metrics and equity curve on Overview should sit side-by-side on wide desktop viewports. *(Area: UI | Issue: #13)*

---

### B. D-35 Published Fixes (`51fb275`)
*The reviewed runtime batch was published after user confirmed VPN readiness. Here.now returned version `01M7G3DDV41THVAKF110TYNZSN`; owner manifest matched all 29 submitted assets (23 unchanged), exact-source CI passed (`43737243737`, `43737371369`), and live browser loaded core sections without console errors. Awaiting user verification.*

- **Single Active Range Selector** (`d0f29ef`): `selectRange` helper ensures only one range button (`1m`, `3m`, `6m`, `1y`, `all`) is active at any time across Overview and Detail views.
- **Rail Link Hover Parity** (`d0f29ef`): Identical `padding: 9px; margin: 0 10px` on base `.rail-link` and collapsed state prevents x=19 icon shift during hover expansion.
- **Parameters Summary Height Stability** (`d0f29ef`): Reserved transparent 1px bottom border prevents 1px vertical layout shift on expand.
- **Mobile Sidebar Backdrop Touch Shield** (`d0f29ef`): Dismissal deferred from `pointerdown` to `click` at capture phase, preventing touch pass-through to underlying UI controls.
- **Provider Price Alias & Logging** (`d0f29ef`): Added `openPrice` alias in `services/myfxbook/sync.mjs` and values-free field-name logging to inspect Myfxbook provider response structure.
- **Strategy Detail "Read More" Formatting** (`bd69446`): Details card styled as single inset card (`padding: 16px 18px`, `--raised` surface, 1px rule border, 8px radius, 13px/1.6 text, disc bullets).
- **Time Range Reset on Navigation** (`bd69446`): Section switches reset active time range to `All` across all buttons and localStorage.
- **Sub-Account Navigation Reset** (`bd69446`): Leaving Accounts section closes account detail view and resets state to account list.
- **Anti-Caching & SW Auto-Update** (`bd69446`): Meta tags added (`no-cache`, `no-store`, `must-revalidate`) and `sw.js` registered for instant client claim/reload.
- **Read-Only Account Equity Curve Canvas** (`bd69446`): Canvas renders multi-strategy realized P&L curves by provider `magic`/`comment` with cumulative total line, legend key, and explicit attribution exclusion notice when fields are absent.

---

### C. Explicitly User-Accepted Fixes & Approvals
- **Mobile Sidebar Backdrop Tap Shield** (`2026-11-15 08:47`): *"The Backdrop closes well now, accepted."*
- **SW Auto-Update / Cache Refresh** (`2026-11-15 08:47`): *"The auto-update/refresh works well now too, verified."*
- **Time Range Selector Fix (`selectRange`)** (`2026-11-15 08:47`): *"The selectRange fix is verified too."*
- **Parameters Summary Height Jump Fix** (`2026-11-15 08:47`): *"All other fixes are in, the parameters fix is also verified."*
- **Full Visible Strategy Library Label (D-34)** (`2026-11-11`): Restored visible `Strategy Library` label with wider slot and 10–12px shared text scale (`389febe`).
- **Context Continuity Bootstrap (CTX-01)** (`2026-11-11`): Verified fresh-chat recovery of Authority, HEAD, Files, Graphify, Gate, and Next fields (`#38`).
- **Interactive Sidebar Hover & Dragging (TASK-02)** (`2026-11-08`): Physically accepted by user at release `01M6YFCEE7VJ5TQ6EX00DYE41W` (`9f06d51`).
- **UI-04 / UI-05 / UI-07 Theme & Control Refinements** (`2026-11-09`): Soft dark background with lighter cards, unpinned navigation, white dark-mode logo, and high-contrast control states (`0ac266b`).
- **Outside-Chart Tooltip Dismissal (UI-18 subset)** (`2026-11-09`): Single tap outside equity chart dismisses tooltips and markers (`992dd97`).

---

### D. Agent-Discovered Defects & Corrections (Regressions & Internal Fixes)
1. **Duplicate Greeting Declarations** (`4b6c0ce`): Removed extra `greeting.js` file that conflicted with `app.js` greeting declarations.
2. **Profile Disclosure Reset Regression** (`3843d7b`): Fixed parameter disclosure not resetting when collapsing "Read more".
3. **Overview Null-Label Render Crash** (`3843d7b`): Fixed Overview chart crash when rendering strategies with null labels.
4. **Desktop Equity Curve Stretch** (`3843d7b`): Fixed canvas vertical distortion on high-DPI desktop displays.
5. **Static Checks CI Failures**:
   - Run `43586145751` (commit `ca67dec`): Failed syntax check due to missing variable in mobile sidebar layout. Corrected in `3843d7b`.
   - Run `43442652060` (commit `4b6c0ce`): Failed due to missing greeting file reference. Corrected in `2dca001`.
   - Run `43429273420` (commit `2dca001`): Failed due to missing test file. Corrected in `00b3183`.
6. **Attribution & Curve Test Expectations** (`bd69446`): Fixed per-strategy running total starting at prior combined value during multi-curve aggregation test.
7. **Chart Renderer Undefined Time Guard** (`bd69446`): Added safety check for undefined timestamp rows before combined series calculation.

---

## 3. Master User Report Traceability Ledger

| Observation ID | Date | User Report / Feedback | Area | Issue | Auth State | Implementation Commit | Verification / Evidence | Release / Pub State | User Acceptance | Remaining Work |
|---|---|---|---|---|---|---|---|---|---|---|
| **OBS-2026-11-10-001** | 2026-11-10 | Resume D-32 RoboQuant audit and scope next EdgeOS architecture | Research | #22 | Approved | `402c61e` | RoboQuant adaptation plan | Local only | Accepted | Scope next product slice |
| **OBS-2026-11-11-001** | 2026-11-11 | Restore full "Strategy Library" text label on mobile bottom nav | UI | #15 | Approved | `389febe` (D-34) | CI `43032365988`, `FULL-LABEL-release-2026-11-11.json` | Published `01M75DXVYWC8RH9YXKC9TNSBCQ` | Pending live test | Verify on physical Tecno |
| **OBS-2026-11-11-002** | 2026-11-11 | Approve Myfxbook EA Publisher path & encrypted custody; MT5 native optional | Accounts | #26 | Approved | `f41c46d` | `2026-11-11-myfxbook-account-linkage.md` | Local / Actions sync | Accepted design | Full private service implementation |
| **OBS-2026-11-11-003** | 2026-11-11 | Keep CTX-02 shared continuity as a separate session prompt | Governance | #39 | Approved | Plan complete | `2026-11-11-project-isolated-shared-continuity.md` | Separate worktree | Accepted design | Code execution in separate session |
| **OBS-2026-11-11-004** | 2026-11-11 | Center Builder icon on 5-column grid with WhatsApp-style pill highlight | UI | #15 | Approved | `5cec9fd` | DevTools matrix | Published `01M75DXVYWC8RH9YXKC9TNSBCQ` | Accepted | None |
| **OBS-2026-11-12-001** | 2026-11-12 | Remove large focus highlight rectangle from bottom nav and buttons | UI | #18 | Approved | `3ab6e66` | Suppressed native touch highlight | Published `01M75DXVYWC8RH9YXKC9TNSBCQ` | Accepted | None |
| **OBS-2026-11-12-002** | 2026-11-12 | Unattended Myfxbook integration via EA Publisher (free workflow) | Accounts | #26 | Approved | `f41c46d`, `292a9b1` | `services/myfxbook/`, Actions cron | In repo / Actions | Accepted design | Extract trade magic/comment values |
| **OBS-2026-11-12-003** | 2026-11-12 | Public site account data acceptable; password can be added later | Accounts | #26 | User choice | `d9d0207` | `publish-here-now.mjs` CORE_FILES | In publish package | Accepted | Optional password protection later |
| **OBS-2026-11-12-004** | 2026-11-12 | Implement Coarena AI API connection for Builder | AI | #30 | Approved | `5fa3fa6` | `services/ai/coarena.mjs`, local proxy | Local proxy | Accepted design | Key expired on Worker store |
| **OBS-2026-11-13-001** | 2026-11-13 | Deploy AI proxy to Cloudflare Worker to avoid direct PC hosting | AI | #30 | Approved | `98016b2` | `services/ai/worker.mjs`, Worker endpoint | Deployed Worker | Accepted | Renew Coarena key on Worker |
| **OBS-2026-11-13-002** | 2026-11-13 | Builder page redesign to ChatGPT/Claude style | AI/UI | #30 | Approved | `50fa46e`, `98016b2` | Layout & composer update | Local | Partial | Detailed Claude spec approval |
| **OBS-2026-11-13-003** | 2026-11-13 | Accounts page selectable list/detail with static persistence | Accounts | #26 | Approved | `50fa46e` | Account list/detail view | Local | Partial | Sub-account analytics redesign |
| **OBS-2026-11-13-004** | 2026-11-13 | Refine theme contrast: dark background with lighter cards/panels | UI | #6/#8 | Approved | `50fa46e` | Surface token adjustments | Local | Accepted | None |
| **OBS-2026-11-13-005** | 2026-11-13 | Creative rework of Strategy Library cards & Read More overflow | UI | #27 | Approved | `2dca001` | Card restyling | Local | Unresolved | Further card layout polish |
| **OBS-2026-11-13-006** | 2026-11-13 | Randomize Builder greetings (15 variants) in middle of page | AI/UI | #30 | Approved | `2dca001`, `4b6c0ce` | `app.js` greeting array | Local | Accepted | None |
| **OBS-2026-11-13-007** | 2026-11-13 | Fix mobile sticky bottom nav visibility and full-page scrolling | UI | #15/#19 | Approved | `00b3183` | Flex/overflow correction | Local | Accepted | None |
| **OBS-2026-11-14-001** | 2026-11-14 | Mobile sidebar scaling & settings link covered by bottom bar | UI | #14/#19 | Approved | `ca67dec` | CSS safe-area/flex fix | Local | Accepted | None |
| **OBS-2026-11-14-002** | 2026-11-14 | Text scaling on Mobile (desktop-requested) mode | UI | #14 | Approved | Open | Investigation needed | Local | Unresolved | Scale adjustment for desktop mode |
| **OBS-2026-11-14-003** | 2026-11-14 | Parameters collapsible within Read More, center Read More button | UI | #13 | Approved | `3843d7b` | Disclosure summary component | Local | Accepted | Border contrast in light mode |
| **OBS-2026-11-14-004** | 2026-11-14 | Metrics & equity curve side-by-side on wide desktop | UI | #13 | Approved | `3843d7b` | Grid side-by-side layout | Local | Unresolved | Overview layout parity |
| **OBS-2026-11-14-005** | 2026-11-14 | Page scroll position reset on section switch | UI | #15 | Approved | `ca67dec` | `window.scrollTo(0,0)` in `setSection` | Local | Accepted | None |
| **OBS-2026-11-14-006** | 2026-11-14 | Overview Strategy Monitor unselect on leave | UI | #13 | Approved | `ca67dec` | `STATE.overviewStrategy = null` | Local | Accepted | None |
| **OBS-2026-11-14-007** | 2026-11-14 | Time range reset to "All" when switching sections | UI | #12/#13 | Approved | `bd69446`, `d0f29ef` | `STATE.timeRange = "all"`, `selectRange` | Local | **Accepted** | None |
| **OBS-2026-11-14-008** | 2026-11-14 | Parameter sub-tab state reset on Read More collapse | UI | #13 | Approved | `3843d7b` | Disclosure reset handler | Local | Accepted | None |
| **OBS-2026-11-14-009** | 2026-11-14 | Overview content loading fix | UI | #13 | Approved | `3843d7b` | Null guard in renderer | Local | Accepted | None |
| **OBS-2026-11-14-010** | 2026-11-14 | Equity curve canvas vertical stretch on desktop | UI | #13 | Approved | `3843d7b` | Canvas DPR / height scaling | Local | Accepted | None |
| **OBS-2026-11-14-011** | 2026-11-14 | Auto-update site without manual cache wiping (SW + meta) | PWA/UI | #13/#15 | Approved | `bd69446` | `sw.js`, anti-cache meta tags | Local | **Accepted** | None |
| **OBS-2026-11-14-012** | 2026-11-14 | Mobile sidebar backdrop shield to prevent touch pass-through | UI | #14/#19 | Approved | `bd69446`, `d0f29ef` | `#sidebar-backdrop` click capture | Local | **Accepted** | None |
| **OBS-2026-11-14-013** | 2026-11-14 | Account page reset to list view when leaving section | Accounts | #26 | Approved | `bd69446` | `closeAccount()` in `setSection` | Local | Accepted | None |
| **OBS-2026-11-14-014** | 2026-11-14 | Sub-account multi-strategy concurrent equity curve with legend | Accounts | #26 | Approved | `bd69446` | `renderAccountAnalytics` canvas | Local | Partial | Provider data lacks magic/comment |
| **OBS-2026-11-15-001** | 2026-11-15 | Light-mode Parameters header/label border contrast missable | UI | #13 | Approved | Open | CSS rule token tweak needed | Local | Unresolved | Increase light border contrast |
| **OBS-2026-11-15-002** | 2026-11-15 | Accounts connection card at bottom; analytics card per account/strategy | Accounts | #26 | Open | Spec needed | Account detail layout spec | Local | Unresolved | Presentation spec & approval |
| **OBS-2026-11-15-003** | 2026-11-15 | Account summary header styled like strategy library spec card | Accounts | #26 | Open | Spec needed | Account summary card spec | Local | Unresolved | Presentation spec & approval |
| **OBS-2026-11-15-004** | 2026-11-15 | Replace raw ISO UTC timestamp with formatted `YYYY-MM-DD HH:MM UTC` | Accounts | #26 | Approved | `ac992e0` | `utcText` / `fmtDate` formatters | Local + Chrome 150 | **Delivered, awaiting owner check.** `js/accounts-view.js:7-12` normalizes provider and snapshot timestamps to `YYYY-MM-DD HH:MM UTC`; `js/app.js:588-602` formats freshness data; invalid/missing values return `—`. Broker-local trade clocks stay labelled `broker` and are not converted. | Format timestamp in header |
| **OBS-2026-11-15-005** | 2026-11-15 | Full desktop equity curve card side-by-side with metrics | Accounts | #26 | Open | Spec needed | Accounts grid layout spec | Local | Unresolved | Desktop grid layout spec |
| **OBS-2026-11-15-006** | 2026-11-15 | Missing volume, price, magic/comment fields in Myfxbook snapshot | Accounts | #26/#24 | Open | `d0f29ef` logging | Added `openPrice` alias & field log | Local | Unresolved | Inspect Myfxbook API payload |
| **OBS-2026-11-15-007** | 2026-11-15 | Hierarchical back gesture (sub-page -> parent section -> previous) | UI | #15 | Open | Spec needed | Navigation stack helper | Local | Unresolved | History state pushState spec |
| **OBS-2026-11-15-008** | 2026-11-15 | AI chat failure: invalid Coarena API key on Worker | AI | #30 | Approved | Key renewed + Worker secret set | Free-tier allowlist corrected in source | Deployed Worker | Partially resolved | Redeploy Worker so the free-tier allowlist goes live |
| **OBS-2026-11-15-009** | 2026-11-15 | AI chat thread persistence, history view, and thread deletion | AI/UI | #30 | Open | Spec needed | localStorage / DB history spec | Local | Unresolved | Design spec for chat history |
| **OBS-2026-11-15-010** | 2026-11-15 | Claude-style chat layout, greeting, pinned composer, disclaimer placement | AI/UI | #30 | Open | Spec needed | Chat layout & animation spec | Local | Unresolved | Design spec for Claude layout |
| **OBS-2026-11-15-011** | 2026-11-15 | Mobile Builder shows "Not connected", Desktop shows "Connected" | AI/UI | #30 | Approved | Open | Parity check in `aiStatus()` | Local | Unresolved | Align mobile/desktop status |
| **OBS-2026-11-15-012** | 2026-11-15 | Stop publishing to Here.now until VPN setup is confirmed | Deployment | #1/#35 | User command; VPN later confirmed | Pause lifted for D-35 release | Release `01M7G3DDV41THVAKF110TYNZSN` | Published | Awaiting user verification | Future releases require standard release gates |
| **OBS-2026-11-15-013** | 2026-11-15 | User verified Strategy Detail “Read More” formatting | UI | #13 | Accepted | `bd69446` | Session #70 explicit user verification | D-35 published | User verified | None for this criterion |
| **OBS-2026-11-15-014** | 2026-11-15 | User verified time-range reset on section navigation | UI | #13/#15 | Accepted | `bd69446`, `d0f29ef` | Session #70 explicit user verification | D-35 published | User verified | None for this criterion |
| **OBS-2026-11-15-015** | 2026-11-15 | User verified account detail resets to account list on section exit | Accounts | #26 | Accepted | `bd69446` | Session #70 explicit user verification | D-35 published | User verified | None for this criterion |
| **OBS-2026-11-15-016** | 2026-11-15 | User explicitly accepted mobile sidebar backdrop tap shield | UI | #15/#19 | Accepted | `d0f29ef` | Session #65; acceptance exact text: “The Backdrop closes well now, accepted.” | D-35 published | User accepted | None for this criterion |
| **OBS-2026-11-15-017** | 2026-11-15 | User verified no-cache / service-worker auto-update behavior | UI | #13/#15 | Accepted | `bd69446` | Session #65; acceptance exact text: “The auto-update/refresh works well now too, verified.” | D-35 published | User verified | None for this criterion |
| **OBS-2026-11-15-018** | 2026-11-15 | User verified single active time-range selector | UI | #13 | Accepted | `d0f29ef` | Session #65 and #70; explicit `selectRange` verification | D-35 published | User verified | None for this criterion |
| **OBS-2026-11-15-019** | 2026-11-15 | User verified Parameters summary height stability | UI | #13 | Accepted | `d0f29ef` | Session #65; explicit Parameters fix verification | D-35 published | User verified | Light-mode border-contrast defect remains OBS-2026-11-001 |
| **OBS-2026-11-15-020** | 2026-11-15 | User says Myfxbook history “Price” field is vague; asks what it represents | Accounts/data | #26/#24 | Open | Provider semantics required | Session #70; `bb416de` snapshot diff adds numeric `price` for all 229 history rows | Current snapshot field present; value meaning not confirmed | Unresolved | Trace exact provider field/semantics; do not infer |
| **OBS-2026-11-15-021** | 2026-11-15 | User confirms provider comments/magic/price now appear; asks for cleaner account curve display and arrangement like Overview/strategy curves | Accounts | #26 | Partial confirmation + new request | Design spec required | Session #70; `bb416de` adds `comment` strings and `magic:null` for all 229 rows; current snapshot has 154 non-empty comments and 0 non-null magic | D-35 curve published; visual refinement not implemented | Unresolved | Include in Accounts spec; retain explicit attribution limits |
| **OBS-2026-11-15-022** | 2026-11-15 | User reports CTX-02 Tasks 1–10 installed and verified | Tooling | #39 | User report; separate from product Myfxbook work | Current user message #70 | User reports installation and 64/64 plus 61/61 checks | Reported installed; not independently reverified here | Await fresh-chat user verification | CTX work remains separate from EdgeOS product implementation |
| **OBS-2026-11-15-023** | 2026-11-15 | User reaffirms verification of five recent local corrections: range selection, rail hover alignment, Parameters height, backdrop shield, provider price alias/logging | UI/accounts | #13/#15/#26 | User verified | `d0f29ef` | Session #70 enumerated explicit verified items | D-35 published | User verified | Distinguish local/user verification from separate live-release acceptance |
| **OBS-2026-11-15-024** | 2026-11-15 | User reaffirms verification of Read More formatting, range reset, account-detail reset, cache/SW behavior and account curve implementation | UI/accounts | #13/#15/#26 | User verified implementation; requests curve refinement separately | `bd69446` | Session #70 enumerated explicit verified items | D-35 published | User verified implementation; no acceptance of requested refinement | Preserve chart calculations/data; handle curve visual refinement only in approved spec |


---

## 4. Governance & Decision Directives Log

1. **2026-11-10**: RoboQuant read-only UI investigation approved (`OBS-2026-11-10-001`).
2. **2026-11-11**: Restored visible `Strategy Library` bottom nav label under approved wider-slot design (`OBS-2026-11-11-001`).
3. **2026-11-11**: Myfxbook first-slice design approved (EA Publisher primary, MT5 native optional, encrypted site custody, no broker password custody) (`OBS-2026-11-11-002`).
4. **2026-11-11**: CTX-02 repository-code tasks approved for a **separate session only** (`OBS-2026-11-11-003`).
5. **2026-11-12**: Public site account data permitted by user; password protection deferred (`OBS-2026-11-12-003`).
6. **2026-11-13**: Cloudflare Worker host for AI proxy approved to avoid PC hosting (`OBS-2026-11-13-001`).
7. **2026-11-15**: Publishing pause lifted for D-35 after user confirmed VPN readiness; release awaits user verification (`OBS-2026-11-15-012`).
8. **2026-11-15**: Accounts page restructure and Claude-style chat redesign paused pending design specs (`OBS-2026-11-15-002`, `OBS-2026-11-15-010`).

---

## 5. Myfxbook Architecture — Task 0 Approved Boundary Plus Open Candidates

Source: the user supplied this direction from a separate ChatGPT project conversation. OpenCode did not search that conversation. Task 0 is now approved: the settled items below are decisions; the items still marked candidate are not. Tasks 1–8 planning may proceed, but no hosting spend, new authenticated connector or live provider probe is authorized until the candidates are chosen.

- **Existing implementation**: EA Publisher remains primary. Current read-only Myfxbook API v1 client and scheduled GitHub Actions sync already exist; they use GitHub secrets and write allowlisted `data/accounts.json`. Existing automation is not evidence that a complete private-service architecture was approved or completed.
- **Permitted credential boundary**: optional MT5 native path only if investor credentials already exist. EdgeOS must never request or retain broker master/investor passwords. Encrypted custody covers Myfxbook site email/password/session only.
- **Hard constraints**: no paid Myfxbook update product, broker-connection changes, order placement/modification/closure, Python research-engine runs, second website, or passwords/tokens in chat. Live read-only provider probing only through the approved interface after required approval gates.
- **GitHub candidates**: GitHub App OAuth for owner identity; after direct authentication, pin immutable numeric GitHub user ID; existing private repository as source of truth; GitHub Actions for CI, deployment automation, backups, and scheduled/batch jobs.
- **Limits to evaluate**: Actions alone may not provide continuously available private API, durable database, stable egress IP, or IP-bound Myfxbook session. GitHub Pages is not a general server-side runtime.
- **Optional hosting candidate**: small EU-hosted Node.js service with persistent storage and stable outbound IP remains under evaluation; no provider, purchase, service, or spend is approved. Existing here.now frontend remains the only site.
- **Status**: Task 0 approved, so Tasks 1–8 planning is unblocked. The candidates above (GitHub App OAuth vs alternative owner auth, EU Node 24 runtime, SQLite vs alternative storage, hosting provider/platform, egress IP stability, region, cost limits, backups, retention) must be locked in during Task 1 / INF-01 planning before any hosting purchase or deployment. INF-01 #24 owns private authentication/storage/jobs; INT-02 #26 owns monitoring scope/history limits and current architecture evaluation.

## 6. Active Blockers & Dependencies

1. **D-35 verification**: VPN readiness was confirmed, then D-35 `01M7G3DDV41THVAKF110TYNZSN` was published and owner manifest verified. User confirmed mobile verification of the live release; physical Tecno Camon 12 / Android 9 acceptance remains pending. See `docs/research/evidence/UI-ACC-ANALYTICS-2026-11-15.json`.
2. **Myfxbook field semantics and attribution**: `data/accounts.json` has 229 history rows; current snapshot has numeric `price` in all rows, comments in all rows (154 non-empty), `magic:null` in all rows, and `volume:null` in all rows. `price` provider meaning remains unconfirmed; strategy attribution remains unavailable without usable `magic` or provider-comment mapping.
3. **Coarena paid-model allowlist**: The renewed `COARENA_API_KEY` is valid in the Worker (`configured:true`). Builder calls still fail with `402 payment_required` because the deployed allowlist defaults to `claude-sonnet-5-5`. Source now lists only the three free-tier models and needs a Worker redeploy. No credential was read, printed or changed in this session.
4. **Physical device verification**: Physical Tecno Camon 12 / Android 9 / Chrome 101 acceptance remains pending for D-35.
5. **Myfxbook architecture**: Task 0 is approved. Confirmed: encrypted Myfxbook site credential/session storage, EA Publisher primary, optional MT5 native path only with existing investor credentials, no broker password custody, read-only sync. GitHub App OAuth, EU Node 24, SQLite, hosting provider, egress policy, region, cost limits, backups and retention remain candidates to lock in during Task 1 / INF-01 planning.
