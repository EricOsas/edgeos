# EdgeOS route review — 2026-12-06

Read-only capture. Branch `fix/accent-ring-mobile-meta`, HEAD `6a6db0f`. Served from `http://127.0.0.1:8162/index.html` (200). Chrome 150.0.7871.24, Playwright, `reducedMotion: 'reduce'`, deviceScaleFactor 1. Every navigation carried `?r=<timestamp>`; theme set before load via `localStorage['edgeos:theme']`. Readiness waited on `document.documentElement.dataset.startup` cleared plus route root visible, no fixed sleeps.

52 screenshots, 2 helper scripts, `facts.json` (raw measurements), this manifest.

## Files

| file | route | viewport | theme | scope | proves |
|---|---|---|---|---|---|
| `detail-full-1440-light.png` | `#detail/NT8/NQ%20Precision%20Bot` | 1440x900 | light | full page | Full detail page: profile / equity / showcase cards, tab positions |
| `detail-top-1440-light.png` | `#detail/NT8/NQ%20Precision%20Bot` | 1440x900 | light | viewport | Top region: title row, Strategy profile card, Strategy equity card head |
| `detail-full-1440-dark.png` | `#detail/NT8/NQ%20Precision%20Bot` | 1440x900 | dark | full page | Full detail page: profile / equity / showcase cards, tab positions |
| `detail-top-1440-dark.png` | `#detail/NT8/NQ%20Precision%20Bot` | 1440x900 | dark | viewport | Top region: title row, Strategy profile card, Strategy equity card head |
| `detail-full-390-light.png` | `#detail/NT8/NQ%20Precision%20Bot` | 390x844 | light | full page | Full detail page: profile / equity / showcase cards, tab positions |
| `detail-top-390-light.png` | `#detail/NT8/NQ%20Precision%20Bot` | 390x844 | light | viewport | Top region: title row, Strategy profile card, Strategy equity card head |
| `detail-full-390-dark.png` | `#detail/NT8/NQ%20Precision%20Bot` | 390x844 | dark | full page | Full detail page: profile / equity / showcase cards, tab positions |
| `detail-top-390-dark.png` | `#detail/NT8/NQ%20Precision%20Bot` | 390x844 | dark | viewport | Top region: title row, Strategy profile card, Strategy equity card head |
| `detail-tab-results-1440-light.png` | `#detail/NT8/NQ%20Precision%20Bot` | 1440x900 | light | viewport | Showcase card with Results tab selected (metrics + monthly/distribution/breakdown sections) |
| `detail-tab-chart-1440-light.png` | `#detail/NT8/NQ%20Precision%20Bot` | 1440x900 | light | viewport | Showcase card with Chart tab selected (chart unavailable note; no market bars) |
| `detail-tab-risk-1440-light.png` | `#detail/NT8/NQ%20Precision%20Bot` | 1440x900 | light | viewport | Showcase card with Risk tab selected (risk status, drawdown periods, Monte Carlo controls) |
| `detail-tab-results-1440-dark.png` | `#detail/NT8/NQ%20Precision%20Bot` | 1440x900 | dark | viewport | Showcase card with Results tab selected (metrics + monthly/distribution/breakdown sections) |
| `detail-tab-chart-1440-dark.png` | `#detail/NT8/NQ%20Precision%20Bot` | 1440x900 | dark | viewport | Showcase card with Chart tab selected (chart unavailable note; no market bars) |
| `detail-tab-risk-1440-dark.png` | `#detail/NT8/NQ%20Precision%20Bot` | 1440x900 | dark | viewport | Showcase card with Risk tab selected (risk status, drawdown periods, Monte Carlo controls) |
| `accounts-source-1440-light.png` | `#accounts` | 1440x900 | light | full page | Accounts source page: title row, Connect account action, provider tiles, How linking works disclosure |
| `accounts-top-1440-light.png` | `#accounts` | 1440x900 | light | viewport | Accounts top region: page title row and title-actions at this width |
| `accounts-disclosure-closed-1440-light.png` | `#accounts` | 1440x900 | light | viewport | How linking works disclosure collapsed (shrink control = native summary) |
| `accounts-disclosure-open-1440-light.png` | `#accounts` | 1440x900 | light | viewport | How linking works disclosure expanded with steps and note |
| `accounts-provider-1440-light.png` | `#accounts (provider view, MT5)` | 1440x900 | light | viewport | Provider/source view: title row now MT5, Back to sources action, provider card |
| `accounts-source-1440-dark.png` | `#accounts` | 1440x900 | dark | full page | Accounts source page: title row, Connect account action, provider tiles, How linking works disclosure |
| `accounts-top-1440-dark.png` | `#accounts` | 1440x900 | dark | viewport | Accounts top region: page title row and title-actions at this width |
| `accounts-disclosure-closed-1440-dark.png` | `#accounts` | 1440x900 | dark | viewport | How linking works disclosure collapsed (shrink control = native summary) |
| `accounts-disclosure-open-1440-dark.png` | `#accounts` | 1440x900 | dark | viewport | How linking works disclosure expanded with steps and note |
| `accounts-provider-1440-dark.png` | `#accounts (provider view, MT5)` | 1440x900 | dark | viewport | Provider/source view: title row now MT5, Back to sources action, provider card |
| `accounts-source-390-light.png` | `#accounts` | 390x844 | light | full page | Accounts source page: title row, Connect account action, provider tiles, How linking works disclosure |
| `accounts-top-390-light.png` | `#accounts` | 390x844 | light | viewport | Accounts top region: page title row and title-actions at this width |
| `accounts-disclosure-closed-390-light.png` | `#accounts` | 390x844 | light | viewport | How linking works disclosure collapsed (shrink control = native summary) |
| `accounts-disclosure-open-390-light.png` | `#accounts` | 390x844 | light | viewport | How linking works disclosure expanded with steps and note |
| `accounts-provider-390-light.png` | `#accounts (provider view, MT5)` | 390x844 | light | viewport | Provider/source view: title row now MT5, Back to sources action, provider card |
| `accounts-source-390-dark.png` | `#accounts` | 390x844 | dark | full page | Accounts source page: title row, Connect account action, provider tiles, How linking works disclosure |
| `accounts-top-390-dark.png` | `#accounts` | 390x844 | dark | viewport | Accounts top region: page title row and title-actions at this width |
| `accounts-disclosure-closed-390-dark.png` | `#accounts` | 390x844 | dark | viewport | How linking works disclosure collapsed (shrink control = native summary) |
| `accounts-disclosure-open-390-dark.png` | `#accounts` | 390x844 | dark | viewport | How linking works disclosure expanded with steps and note |
| `accounts-provider-390-dark.png` | `#accounts (provider view, MT5)` | 390x844 | dark | viewport | Provider/source view: title row now MT5, Back to sources action, provider card |
| `library-toolbar-1440-light.png` | `#strategy-library` | 1440x900 | light | viewport | Library toolbar idle: magnifier icon button and options button on title row |
| `library-search-open-1440-light.png` | `#strategy-library` | 1440x900 | light | viewport | Library search expanded: does input sit on same row as magnifier icon or below it |
| `library-options-dialog-1440-light.png` | `#strategy-library + Library options dialog` | 1440x900 | light | viewport | Library options dialog: Sort by select, Platform fieldset, Tiles/Card view radios |
| `library-toolbar-1440-dark.png` | `#strategy-library` | 1440x900 | dark | viewport | Library toolbar idle: magnifier icon button and options button on title row |
| `library-search-open-1440-dark.png` | `#strategy-library` | 1440x900 | dark | viewport | Library search expanded: does input sit on same row as magnifier icon or below it |
| `library-options-dialog-1440-dark.png` | `#strategy-library + Library options dialog` | 1440x900 | dark | viewport | Library options dialog: Sort by select, Platform fieldset, Tiles/Card view radios |
| `library-toolbar-390-light.png` | `#strategy-library` | 390x844 | light | viewport | Library toolbar idle: magnifier icon button and options button on title row |
| `library-search-open-390-light.png` | `#strategy-library` | 390x844 | light | viewport | Library search expanded: does input sit on same row as magnifier icon or below it |
| `library-toolbar-390-dark.png` | `#strategy-library` | 390x844 | dark | viewport | Library toolbar idle: magnifier icon button and options button on title row |
| `library-search-open-390-dark.png` | `#strategy-library` | 390x844 | dark | viewport | Library search expanded: does input sit on same row as magnifier icon or below it |
| `research-1440-light.png` | `#research` | 1440x900 | light | viewport | Strategy Research route (separate workspace from Library; index list or empty state) |
| `research-1440-dark.png` | `#research` | 1440x900 | dark | viewport | Strategy Research route (separate workspace from Library; index list or empty state) |
| `research-390-light.png` | `#research` | 390x844 | light | viewport | Strategy Research route (separate workspace from Library; index list or empty state) |
| `research-390-dark.png` | `#research` | 390x844 | dark | viewport | Strategy Research route (separate workspace from Library; index list or empty state) |
| `settings-1440-light.png` | `#settings` | 1440x900 | light | viewport | Settings page: Integrations row and its open control |
| `settings-integrations-dialog-1440-light.png` | `#integrations dialog` | 1440x900 | light | viewport | Integrations settings dialog opened from Settings route |
| `settings-1440-dark.png` | `#settings` | 1440x900 | dark | viewport | Settings page: Integrations row and its open control |
| `settings-integrations-dialog-1440-dark.png` | `#integrations dialog` | 1440x900 | dark | viewport | Integrations settings dialog opened from Settings route |

Scripts and raw data:

- `capture.cjs` — full capture run (all rows above).
- `probe-facts-390.cjs` — 390/1440 geometry re-measure for detail grid, Library search, Accounts disclosure.
- `probe-404.cjs` — 404 re-probe (result: no failing local responses).
- `facts.json` — raw DOM facts + all console/request errors.

## DOM facts — HEAD 6a6db0f (live DOM, 2026-12-06)

### Detail route `#detail/NT8/NQ%20Precision%20Bot`

`#detail-grid` is `display:grid`, one column: `1316px` at 1440x900, `308px` at 390x844.
Three direct children, each its own card. No nested grid wrapper.

| # | selector | classes | heading | tablist | 1440 top/h | 390 top/h |
|---|---|---|---|---|---|---|
| 1 | `#strategy-profile` | `section.card.strategy-identity` | "Strategy profile" | none | 96.4 / 316 | 95.3 / 471.4 |
| 2 | `#detail-equity-card` | `section.card.detail-equity-card` | "NQ Precision Bot · NT8 equity" | none | 436.4 / 466 | 590.7 / 465.7 |
| 3 | `#detail-showcase` | `section.card.detail-showcase` | — | `#detail-tabs` | 926.4 / 3807.2 | 1080.3 / 4651.5 |

Answer to the owner question: **Strategy profile, Strategy equity and the showcase are three separate cards.** There is no separate "Showcase chart" card. Chart is a panel inside card 3.

Tablists on the detail page: exactly one.

- `#detail-tabs` — owner card `#detail-showcase`, `aria-label="Showcase run"`, `role="tablist"`.
- Tab order: `Results` (`#detail-results-tab`, `aria-selected="true"` on load), `Chart` (`#detail-chart-tab`), `Trades` (`#detail-trades-tab`), `Risk` (`#detail-risk-tab`), `Prop Firm` (`#detail-prop-tab`).
- Panels: `#detail-results` (visible), `#detail-chart` / `#detail-trades` / `#detail-risk` / `#detail-prop` (hidden on load). Each `role="tabpanel"`, `aria-labelledby` its tab.
- After clicking Risk, only `detail-risk-tab` reports `aria-selected="true"` in both themes.

### Library route `#strategy-library`

- Title row `#lib-header` holds only the `h1` + subtitle. No controls in it.
- Controls live in `.lib-commandbar` → `.lib-actions`, order: `#lib-options-toggle` (sliders icon) then `#lib-search-toggle` (magnifier icon).
- 1440: options x=1310 y=98.6 44x38, magnifier x=1360 y=98.6 44x38.
- 390: options x=67 y=189.9 44x38, magnifier x=113 y=189.9 44x38.
- Search open at 1440: `#lib-search-panel` x=960 y=95.6 340x44, `#lib-filter` occupies the same box. **Input is on the same row as the magnifier** (`inputSameRowAsToggle: true`); panel sits left of the icon pair.
- Search open at 390: panel/input x=67 y=133.9 308x44; magnifier y=189.9. **Input drops to a row ABOVE the icon row** (`sameRow: false`). Input does not cover the toggle.
- Sorting control in use: `#lib-sort`, value `name-asc` ("Name · A–Z"), 6 options (name asc/desc, recorded net P&L high/low, trade count high/low). It lives **inside the `#lib-options` dialog**, not the toolbar (`toolbarSortVisible: false`).
- `#lib-options` dialog at 1440: open, x=560 y=319.4 320x261.2, initial focus `#lib-sort`, view radio `cards` checked, `#lib-options-platform` fieldset hidden.

### Accounts route `#accounts`

- Title row: `#accounts .title-row`. `#acc-title` = "Accounts", `#acc-subtitle` = "Read-only accounts from connected providers". 390: box y=50.1 h=56.5.
- Actions `.title-actions` in order: `#acc-connect` "Connect account" (visible, h=32.6 at 1440), `#acc-signout` "Sign out" (hidden), `#acc-back` "Back to accounts" (hidden on source page).
- Provider list = `#acc-provider-grid` with two `button.src-tile`:
  - Myfxbook — aria "Open Myfxbook accounts", **disabled**, text "Myfxbook Sign in to load Unavailable Open →".
  - MetaTrader 5 — aria "Open direct MetaTrader 5 source", enabled, text "MetaTrader 5 Direct MT5 connector Unavailable Details →".
- "How linking works" = `<details id="acc-how-card">`; expand/shrink control is the **native `<summary>`** ("How linking works"); body `#acc-how-card .acc-disclosure-body`. Closed card h=52 (summary h=50); open card h=258.4. Identical at 390 and 1440.
- Provider/source view after opening MT5 tile: `#acc-source-view` hidden, `#acc-provider-view` visible. Title becomes "MetaTrader 5", subtitle "Direct connection to a MetaTrader 5 account."; `#acc-back` becomes visible with text "Back to sources"; `#acc-connect` and `#acc-signout` hidden. Provider note: "Direct MT5 is not available on this deployment. Accounts are read through a Myfxbook login."

### Research route `#research`

- `#research-workspace` hidden; `#research-index` visible; `#research-index-grid` has 0 cards → `#research-index-empty` empty state shown.
- Index toolbar `.sr-index-tools`: `#research-index-search` (search input, placeholder "Search your research") + `#research-index-platform` select ("All implementations" / "NinjaTrader 8" / "MetaTrader 5"). **No sort control** on Research; the select is an implementation filter only.
- Research toolbar search input + filter select sit in the same `.sr-index-tools` row at both widths (source markup; same-row geometry not separately measured this run).

### Settings route `#settings`

- Settings page carries the `#open-integrations` trigger. Dialog `#integrations` opens from it.
- `#int-myfxbook-view` hidden on open; `#int-session-state` stuck on "Checking session…" because the Worker session probe is CORS-blocked from `127.0.0.1:8162`.

## Console / page errors (reported, not fixed)

85 entries total, all from the remote Worker origin. No `pageerror`; zero JS exceptions on the local page.

| kind | text | count |
|---|---|---|
| console.error | fetch `https://edgeos-ai.osamwonyi10.workers.dev/api/ai/models` blocked by CORS | 20 |
| requestfailed | `.../api/ai/models` :: `net::ERR_FAILED` | 20 |
| console.error | "Failed to load resource: net::ERR_FAILED" | 28 |
| console.error | fetch `.../api/accounts` blocked by CORS | 4 |
| requestfailed | `.../api/accounts` :: `net::ERR_FAILED` | 4 |
| console.error | fetch `.../api/connections` blocked by CORS | 4 |
| requestfailed | `.../api/connections` :: `net::ERR_FAILED` | 4 |
| console.error | "Failed to load resource: the server responded with a status of 404 (File not found)" | 1 |

The single 404 appeared once on `detail 1440x900 light`. Re-probe of the same route recorded **zero** `>=400` responses from `127.0.0.1:8162`; not reproduced. `sw.js`, `data/accounts.json`, `data/strategy-trades.json` all exist on disk.

## Gaps / limits

- Research toolbar same-row geometry not measured; statement is from markup only.
- Worker-dependent UI (Integrations session state, models list, Accounts sync) cannot be fully reviewed locally — CORS blocks all three endpoints from `127.0.0.1`.
- Myfxbook provider view not reachable: its tile is disabled when no session exists. Only the MT5 provider view was captured.
- Screenshots are viewport/full-page only; no intermediate motion frames (not requested).
- Detail page is very tall (3807px at 1440); full-page capture scaled accordingly.


## Pre-existing files in this directory

\`logs/review-1206/\` already contained screenshots and JSON from an earlier run (\`detail-1440-*-full.png\`, \`accounts-*-sources.png\`, \`errors.json\`, \`shots.json\`, \`accounts-research.cjs\`, \`library-1440-*-toolbar.png\`, etc.). They are **not** part of this 52-shot run and are not listed above. Left untouched.
