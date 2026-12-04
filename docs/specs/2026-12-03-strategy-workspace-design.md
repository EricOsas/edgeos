# Strategy Research — design proposal and shipped reconciliation

Date: 2026-12-03 (proposal) · 2026-12-04 (implemented slice)

Status: **implemented in the working tree, awaiting owner review.** The name is **Strategy Research**,
not "Strategies". Membership is explicit: a strategy exists in the Library, and appears here only after
the owner adds it. See §9 for the final behaviour that supersedes the earlier draft wording.

Owner request: "The research page in EdgeOS needs to become the 'strategy' page in Roboquant. The
sub-strategy system that works by adding the strategy from the strategy library to the research page,
the per-strategy 'code/backtest/optimize/deployments/settings/AI project folders/files' and everything."

Status: **proposal only**. Nav restructure + new per-strategy surfaces require owner approval before
any runtime edit (governance: written design proposal, no approval assumed).

---

## 1. Reference evidence (Roboquant, observed 2026-12-02/03, signed-in)

Strategy page URL: `?section=strategies&strategyId=<uuid>`

Header: strategy name, `Learn`, `List on marketplace`, `Deploy`.
Tab bar (single tablist, 5 items): **Code | Backtest | Optimize | Deployments | Settings**.

| Tab | Observed content |
|---|---|
| Code | Toolbar `New file`, `New folder`, `Upload files`, `Import from indicator`, `Synced`, `Version history`. File tree (`noise_band_momentum.rq`, `noise_band_momentum.rqc`, `README`), dated version line (`Nov 29`), code/README editor pane. |
| Backtest | `Backtest Runs` header, `Select` / `New Run`, run rows: `Showcase v1`, `noise_band_momentum.rq`, `MNQ`, `· 5 ·`, `ET`, `+1384.29%`, `DD 18.4%`, `4 days ago`. |
| Optimize | `Configure optimizer`, optimizer selector, quota line ("1 free optimization today — pick one parameter"), `Configure optimizer` action. |
| Deployments | `Deployments (0)`, `0 of 0 bots running · Add slot`, `Dedicated IP · $19/mo`, `New Deployment`, empty state "Deploy this strategy to start demo or live trading." |
| Settings | `General` (name, description, timezone picker with ET/CT/UTC + DST note, `Save changes`), `Metadata` (Strategy ID, Files 2), `Danger zone` (delete strategy, files, all backtests/optimizations). |

Roboquant AI Chat is a global surface with per-strategy context (strategy chip in the composer), not a
sixth tab inside the strategy workspace. Its strategy context is what the owner described as "AI project
folders/files".

Top-level Roboquant nav (for IA comparison): Dashboard, Learn, AI Chat, Strategies, Indicators,
RoboCharts, Marketplace, Deployments, Performance, Accounts, Webhooks, Settings, Billing.

## 2. Current EdgeOS inventory (verified in this worktree)

- Sections: `#overview`, `#strategy-library`, `#builder`, `#portfolio`, `#accounts`, `#research`,
  `#settings`, `#detail` (Library strategy detail; **owned by another agent — do not touch**).
- `#research` today: "Research" title, "Research with AI" + "New case", local note, `Research folders`
  sidebar, `Case draft` form (title, implementation select, thesis, falsification criterion),
  `Recorded evidence` (saved records, provenance, result analysis with Equity/Drawdown canvas,
  drawdown periods, seeded Monte Carlo sequence stress, completed trades table, conversation list).
- Persistence: `localStorage` `edgeos:research:cases:v1` — `{ version, activeCaseId, cases[] }`;
  case = `{ id, title, thesis, criterion, strategyKey, updatedAt, results[], chats[] }`.
  Chat store `edgeos:builder:chats:v1`. No backend, no engine, no source custody.
- Recorded data assets: `data/strategies.json` (4.0 MB), `strategy-trades.json` (5.9 MB),
  `strategy-profiles.json` (59 KB). These are real recorded NT8/MT5 research exports, not simulated.
- Strategy detail (`#detail`, other agent): Results/Risk style content, exact-source curves and trades.

## 3. What "becomes the strategy page" means here, precisely

`#research` is renamed and restructured into **Strategies**: a workspace list plus a per-strategy
workspace whose tab set mirrors Roboquant: `Code | Backtest | Optimize | Deployments | Settings`,
with AI conversations attached to the strategy instead of a sixth tab.

A "strategy" in EdgeOS is a project bound to exactly one **exact Library record**
(`strategyKey`, e.g. `NT8::X9::...` / `MT5::...`) — the same identity already required by a research
case. Adding from the Library creates the project; it never invents a variant or a copy of the ledger.

## 4. Honesty contract (non-negotiable)

| Roboquant affordance | EdgeOS equivalent | Not allowed |
|---|---|---|
| Code editor + files, upload, version history, sync | Project file list of what actually exists for this record: `strategy.json` (metadata/version), `thesis.md`, `evidence.md`, plus **owner-written local notes** stored in localStorage | Fake `.rq`/`.mq5` source, fake version history, upload of proprietary source into browser storage |
| Backtest runs (`New Run`, performance rows) | List of **recorded** results already attached to the case (date, symbol, timeframe, net P&L, drawdown, provenance). `New run` present but disabled with the explicit reason (no engine/backend connected) | Synthetic runs, invented metrics, "Run" that does nothing silently |
| Optimize (quota, parameter picks) | Explicit not-implemented boundary panel; no quota, no fake configurator | Fake optimization output |
| Deployments (slots, bots running) | Read-only statement of the account/prop book surface in Portfolio + link; no deploy action | Fake running bots or slot counts |
| Settings (name, description, timezone, metadata, delete) | Fully implementable: title, thesis, criterion, timezone (real: recorded timestamps are broker/local), exact record identity, version list, delete project (local only) | Timezone relabeling of provider timestamps |
| AI context per strategy | Existing linked conversations already attach to a case; reuse them, scoped to the strategy | Sending private data to a paid provider without explicit submit |

## 5. Proposed IA change

Top-level nav (desktop rail, phone bottom bar, More overlay):

`Overview | Strategy Library | Strategy Builder | Strategies | Portfolio | Settings`

- `#research` → `#strategies`, label **Strategies**, icon reuse of the current research icon.
- Legacy `#research` URLs alias to `#strategies` (same pattern as the existing `#prop-firms` alias).
- `#detail` (Library detail) is untouched; it gains one link "Open in Strategies" that creates or opens
  the project for that exact record.
- Phone bottom bar keeps five slots; Strategies lives in **More** exactly like other secondary items,
  so no new crowding and no six-item bar.

## 6. Page composition

**Strategies index (no project open)**
- Title `Strategies`, sub "One workspace per exact Library record".
- `New strategy` (opens the existing picker, now titled "Add a strategy from the Library").
- Project list: record name, platform, variant, last updated, linked result count, unread/AI count.
- Empty state: "No strategies yet. Add one from the Library."
- Existing "Saved in this browser" honesty note retained (projects are local).

**Strategy workspace (project open)**
- Breadcrumb `Strategies / <name>`, actions: `Open Library record`, `Back to strategies`.
- Identity line: platform · record key · version · last updated.
- Tab bar: `Code | Backtest | Optimize | Deployments | Settings`.
- Right/lower column continues to host the AI conversations for this strategy (same store, retitled
  "Conversations for this strategy").

Tab bodies (first slice):
1. **Code** — file list (fixed system files + owner notes), note editor (title + text, local), explanation
   that proprietary strategy source stays outside EdgeOS.
2. **Backtest** — existing "Recorded evidence / Result analysis / Completed trades" blocks moved here
   verbatim; `Run backtest` disabled with reason.
3. **Optimize** — boundary panel (what it would need: engine, dataset, cost basis, budget), no controls
   that pretend to work.
4. **Deployments** — link to Portfolio/Accounts book, statement that no deployment backend exists,
   zero fabricated slots.
5. **Settings** — title, thesis, criterion, timezone, exact record identity, delete project.

## 7. Phases (each a separate approved slice)

- **P1 (this proposal's build target):** rename + index + workspace shell + 5 tabs, with Backtest
  reusing the current evidence blocks, Settings functional, Code showing system files + local notes,
  Optimize/Deployments as honest boundaries. No new data, no engine, no backend.
- **P2:** Library-side "Add to Strategies" affordance on the Library card/detail link, variant
  duplication rules, folder grouping inside a project, note search.
- **P3:** Optimize/Backtest execution *requests* only if a real engine/Worker capability is approved
  later; Deployment slots only if a real deployment backend is approved.

## 8. Verification plan (P1)

- `node --check` on every touched JS file.
- Local browser (127.0.0.1:8162) at 390 and 1440, both themes: index empty state, add-from-Library,
  each of the five tabs, keyboard focus order, tab semantics (`role="tablist"`/`tab`/`tabpanel`,
  arrow keys), legacy `#research` alias, `#detail` untouched.
- Existing tests: `tests/research-*`, `tests/list-navigation-devtools.js`, `tests/accounts-*` unaffected.
- No publish. Production push only on explicit owner authorization.

## 9. Risks / coordination

- Same files as the other agent (`index.html`, `js/app.js`, `css/app.css`): edits stay inside
  `#research`→`#strategies` markup, research JS module, nav label/route table, and research CSS blocks.
  `#detail` region, detail tab functions, `STATE.detailTab` and `tests/strategy-detail-browser.js` stay
  untouched.
- Renaming the section changes deep links; alias keeps old bookmarks working.
- Owner-written notes are the only new persisted data, and they stay in localStorage.

## 10. Out of scope

Real code execution, compiler/engine integration, optimizer, deployment to brokers, marketplace
listing, uploads of proprietary source, any account or credential change, and any production publish.

## 11. Implemented reconciliation — 2026-12-04

This section records what shipped in the working tree and supersedes the draft IA details in §3, §5
and §6 where they differ.

**Naming and route.** The section stays `#research` and is labelled **Strategy Research**; the old
`#strategies` rename in §5 was not applied. No deep-link alias is needed because the hash did not
change. Title sub: "One research card per strategy · implementations, code, backtest, deployments and
AI sessions".

**Membership is explicit, like Roboquant "Add to my library".** A strategy never appears because it
exists in the Library. The owner uses **Add strategy** (page header or the empty state), sees one row
per strategy with its recorded builds, and chooses **Add to research**. Added strategies are stored in
`edgeos:research:added:v1`. A card states "In research" and offers **Open research**; it never creates
a project by being clicked. **Remove from research** (workspace header) removes the card, its
implementation projects, local files, parameter overrides and linked AI sessions, and says the Library
record is unchanged.

**One card per strategy, two implementations.** `data/strategies.json` can hold `NT8::<name>` and
`MT5::<name>` for the same strategy. The research card is keyed by strategy name, shows both platform
tags, and states "2 builds". Opening it with two builds shows a modal implementation chooser (platform,
instrument, recorded period, closed trades, net P&L); with one build it opens that build directly. A
**Implementation** selector in the workspace header switches builds without leaving the page. Each
build remains a separate project identity (`NT8::` or `MT5::`) referencing the exact Library record.

**Code tab, faithful to Roboquant's file tree.** The tab is a two-pane surface: a file tree with
**New file**, **New folder**, **Upload files**, and an editor/README pane. Generated files are
`README.md` (system overview, recorded rules, parameter basis, how the card works), `thesis.md`,
`criterion.md`, `record/strategy.json`, and, when the profile exists, `record/parameters.json`,
`record/spec.md`, `record/provenance.txt`. README renders as markdown rather than raw text. Local files,
folders and uploads are stored in `edgeos:research:tree:v1`; text-like files up to 300 KB, with binary
and control-character payloads rejected. Generated files are read-only references, local files are
editable in place, and nothing is published with the site.

**Other tabs.** **Backtest** opens the recorded showcase preset (`parameters` from
`data/strategy-profiles.json`) with per-parameter local overrides in `edgeos:research:params:v1`,
followed by the real recorded evidence, trades and risk analysis. **Optimize** and **Deployments**
remain explicit not-connected boundaries with no simulated sweep, quota or routing. **Settings** holds
project name, implementation, thesis and falsification criterion, read-only metadata and the danger
zone (delete project). Deleting a project keeps the research card; removing the strategy removes
everything for it.

**Local storage keys.** `edgeos:research:added:v1`, `edgeos:research:tree:v1`,
`edgeos:research:params:v1`, plus the existing `edgeos:research:cases:v1` project store and
`edgeos:builder:chats:v1` sessions. Nothing recorded is copied or invented: missing profiles, trades or
curves are shown as unavailable.

