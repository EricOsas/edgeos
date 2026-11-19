# EdgeOS architecture: actual state and proposed foundation

## Privacy boundary and integration architecture — 2026-11-18
Public and private data are physically separated. Public deployments carry only an explicit allowlist of application assets (HTML, CSS, JS, service worker, and the three strategy JSON files plus charts). Account observations, exports, snapshots, credentials, sessions, tokens, databases and keys are private: they live in the private repository and, later, in an authenticated backend only. The static site can never authorize a user, so private account data must not be served by it. See [PRIV-01 containment](research/PRIV-01-CONTAINMENT-2026-11-18.md).

Proposed Accounts–Portfolio integration chain (design only, nothing implemented):

```text
EDGEOS → Accounts & Portfolio → Integrations → Myfxbook
      → server-side authentication → multiple Myfxbook profiles
      → account synchronization → canonical EdgeOS accounts
      → portfolio mapping → read-only monitoring
      → strategy/deployment links → private strategy source store
      → strategy access & review → separate execution bridge → trading terminal
```

Three capability levels, kept distinct:

- **Level 1 — monitoring (this plan):** Myfxbook read-only observations, portfolio mapping, freshness and connection state. No EA source required.
- **Level 2 — strategy access (future):** private, versioned EA/strategy source in the backend, AI analysis only under user authorization. Source never enters public assets or unapproved third parties.
- **Level 3 — live control (future, not designed):** authenticated execution bridge to the terminal with per-account permissions, versioned changes, human approval, deployment records and rollback. EdgeOS must not claim it can modify a running EA before that bridge exists.

Canonical execution model stays `Canonical Strategy → Implementation → Version → Parameter Set/Configuration → Deployment → Account → Executions`; the research model stays `Canonical Strategy → Implementation → Version → Parameter Set → Research Run → Dataset → Generated Trades and Results`. The two ledgers are never merged. Decisions still pending: owner authentication, host/region, runtime, storage, key custody, egress, retention, cost cap, rollback. [Decision gate](research/MYFXBOOK-ARCHITECTURE-DECISION-GATE-2026-11-18.md).

## Actual Architecture State — 2026-11-15
Reconciled against current codebase (HEAD `6db4e3f` on `main`) and [Master User Report and Fix Ledger](USER-REPORT-AND-FIX-LEDGER.md):

- **Frontend Core**: Vanilla HTML5, CSS custom properties (`css/app.css`, `css/design-tokens.css`), ES6 JavaScript (`js/app.js`, `js/attribution.js`), PWA Service Worker (`sw.js`). No build framework.
- **Account Ingestion & Integration**:
  - `services/myfxbook/provider.mjs`: Myfxbook API v1 HTTP client.
  - `services/myfxbook/contracts.mjs`: Account normalization, field aliasing, and validation rules (`magic`, `comment` extraction).
  - `services/myfxbook/sync.mjs`: Sync runner extracting account snapshot data and provider field logs.
  - `.github/workflows/myfxbook-sync.yml`: GitHub Actions scheduled workflow (cron `*/30 * * * *`) running unattended sync with repository secrets (`MYFXBOOK_EMAIL`, `MYFXBOOK_PASSWORD`).
  - `data/accounts.json`: **Private** repository snapshot produced by the sync workflow. It is never a public asset: since 2026-11-18 the publisher allowlist excludes it and Worker static assets name only the three approved data JSON files. Current snapshot contains 229 history rows with numeric `price` and comment strings, but `magic` and `volume` remain null.
- **AI Research Workbench Proxy**:
  - `services/ai/worker.mjs`: Cloudflare Worker proxy (`edgeos-ai.osamwonyi10.workers.dev`) connecting Builder thesis queries to Coarena API (`https://coarena.ai/api/v1`). Secret `COARENA_API_KEY` stored on Worker.
  - `services/ai/server.mjs`: Local development Node.js HTTP proxy (`127.0.0.1:8790`).
  - `services/ai/coarena.mjs`: Coarena API client module.
- **Deployment & Release**:
  - `publish-here-now.mjs`: Deployment script releasing an explicit nine-file public allowlist plus chart assets to `keen-mango-7h4k.here.now`, with fail-closed private-path patterns (`PRIVATE_PATTERNS`) and a matching negative test suite. D-35 is the current live release; account publications are blocked pending PRIV-01 containment.
  - `.github/workflows/checks.yml`: GitHub Actions static checks runner (`node --check`).

## Current slice and next data producer — 2026-11-11

The NQ/Library candidate extends the existing profile renderer with validated, escaped optional `source_reference` and `sections`; only inspected NT8 NQ supplies them. Identity guards and pre-fetch resets prevent stale cross-profile content. Native disclosure, chart owners and trading data remain intact. [Local implementation proof](research/evidence/NQ-LIBRARY-2026-11-11.json).

The [latest direction](research/ACCOUNT-FIRST-DIRECTION-2026-11-11.md) prioritizes read-only Myfxbook account/deployment mapping. Future research trades originate from in-site Python using versioned uploaded OHLCV, source and parameters; account executions remain a separate observed ledger. Existing broker exports currently fit/validate the interfaces. Private account storage/authentication and later compute are separate designs, not public static JSON additions.

## Approved bounded evolution — 2026-11-11

[Review approvals](research/evidence/REVIEW-APPROVALS-2026-11-11.json) authorize the existing vanilla profile/detail owners to add source-bound NQ mechanism text, header deduplication and disclosure spacing. NT8 remains separate from MT5 recorded inputs and unmapped historical results. Full identity/query/backend foundations retain separate scopes. CTX-02's architecture is accepted for planning only; no shared plugin is installed. The earlier written-review requirement below has been satisfied.

## Proposed shared continuity — 2026-11-11; not installed

[CTX-02 design](superpowers/specs/2026-11-11-project-isolated-shared-continuity-design.md) separates session/root resolution, bounded snapshots, project opt-in, native Context-mode storage, hash-bound Graphify verification and reversible installation. The user approved the high-level design for written-spec review, not implementation. The shared package will be explicitly registered outside auto-discovery folders; per-session actual worktree ownership and effective configuration must be tested. CTX-01's local owner remains in place and EdgeOS must emit exactly one snapshot.

[Fresh native graph proof](research/evidence/CTX-02-design-health-2026-11-11.json) retains all 309 nodes / 535 complete records. Reviewed recursion and distinct parallel edges are not corruption; prior uncertainty wording below is superseded for the tested loaders only. Reporting correction, source-hash freshness, extract/update and installed isolation remain pending. No runtime architecture changed.

## Local agent-continuity layer — 2026-11-10

CTX-01 adds a non-runtime project layer. `docs/PROJECT-STATE.md` and `docs/CONTEXT-CONTINUITY.md` load in every OpenCode location; `edgeos.context-continuity` injects only Git/path/state/graph metadata and marks it dirty after tool activity. Its context hook does not match or require an opening phrase; the exact bootstrap wording is only a tested provider fallback. Context-mode retains narrative progress and decisions. Graphify retains code ownership under ignored `graphify-out/` with zero-model code-only extraction and last-known-good rollback. None of these sources establishes execution or trading validity, and none enters the public runtime package.

Verified local state on 2026-11-11: the plugin is active, Context-mode doctor and allowlisted indexing pass, and Graphify has 309 nodes / 535 raw edges. Graphify diagnostics expose two self-loops and 47 directed same-endpoint collapses; these remain visible uncertainty, not execution proof.

## Current product-scope layer — 2026-11-10

[Authenticated adaptation plan](research/ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md) is research, not implemented architecture. Current recorded release/source is D-32/`7fc80d4` from saved proof; 26 public assets plus root freshly match. Exact current owner version is region-blocked and not freshly verified; earlier D-31 current-release text below is historical. [Release audit](research/evidence/D32-RELEASE-RECONCILIATION-2026-11-10.json). Physical Tecno acceptance remains pending.

| Owner | Scope / invariant |
|---|---|
| Overview / Monitor | Existing Home route; daily portfolio observations, compact selection/attention, second activation restores portfolio |
| Library | One NQ source/version-grounded mechanism page; five-tab target uses completed trades and per-run evidence, not Overview daily equity |
| Query / reporting | DATA-01/UI-21/RPT-01 validate canonical IDs, ledger/date/timezone/unit/coverage and one chart/totals/trades query |
| Accounts / integrations | INF-01/INT-01 protected read-only native equity/execution/cost/deployment/reconciliation; INT-02 separately evaluated; research needs no account |
| AI / engine | AI-01's 17 thesis/spec/approval/validation safeguards; ENG-01/RPT-01 immutable artifacts; no core-engine edits for better results |
| Market charts | Optional independent genuine OHLC workspace; no trading controls or new issue before review |

Graphify/source identified existing selection/detail/profile/trade owners. Current NQ ledgers are genuine available six-field rows but lack stable IDs, full version/run/source context, separate costs/prices and recorded brackets needed by the deeper target. Keep unknowns explicit. Future OHLC/fill/SL/TP data cannot be derived from an equity curve or current ATR. No backend, engine, database, integration or runtime renderer was changed.

**Preserved earlier record follows.** Its original observations, proposals and release evidence remain dated history.

Audit: 2026-11-06, commit `74bb8fb`; correction: 2026-11-07. Historical [DATA_ARCHITECTURE](DATA_ARCHITECTURE.md) remains a preserved proposal. Authority: [revised directive](requirements/REVISED-PRODUCT-ARCHITECTURE-2026-11-07.md), later [decisions](DECISIONS.md), then [master](requirements/MASTER-DIRECTIVE-2026-11-06.md).

## Actual runtime

D-31 is published at `01M70M93BEK4A2C5C68ZRXKMSH`, source `aafedb0`, and awaits user verification. Its [runtime scope and release evidence](research/RESPONSIVE-STRATEGY-DETAIL-2026-11-09.md) supersede older descriptions of monitor selection and static strategy-detail charts. Existing sidebar, chart-input and route owners remain in place.

Option selection stays at the existing button/event layer: `setButtonSelected` synchronizes active styling and `aria-pressed`; a scoped Left/Right handler focuses and clicks the adjacent enabled button in current time/theme/Library groups. Click handlers still own theme/range/view effects. `updateSidebar` owns pin labels/pressed state; shared CSS owns resting/hover/focus colors, the published pinned-navigation marker and the bounded rail-fit treatment. D-30 keeps the marker's `3px × 18px` geometry but shows it at 55% opacity in pinned and unpinned rail states. The rail treatment removes forced WebKit scrollbar buttons while retaining native tracks/thumbs, uses a `6px` track and aligns collapsed `34px` links with the logo, excluding active drag so label expansion keeps its owner. Needs attention rendering inherits theme text without changing alert conditions or data. UI-20's broader audit remains queued.

Overview equity uses the application's own canvas renderer, axes/series cache and tooltip; no external chart library owns interaction. UI-18's touch behavior belongs at this existing canvas event layer. Normal lift retains details; a later touch outside the equity chart dismisses both tooltip and marker, while an inside tap still selects. Both delivered criteria are user verified. Browser Pointer Events/capture and chart-scoped vertical pan ownership must preserve the existing calculations, cached geometry, desktop mouse path and native scrolling. The broader UI-18 audit remains queued.

Vanilla HTML/CSS/JS on static here.now hosting. `index.html`, `css/`, `js/app.js`, generated `data/` JSON and chart images supply the site. No framework or conventional build step. Python/export generation is separate and excluded from presentation/consolidation changes.

Current JSON supplies 19 strategy research/export aggregates and daily cumulative curves: nine MT5 Strategy Tester, nine NT8 Strategy Analyzer and one custom ledger. It has no complete account/deployment/version/execution/individual-trade/currency/R/percentage contract.

Overview defaults to cumulative raw-dollar daily research P&L across strategies. Monitor selection scopes its KPI cards and chart to one exact strategy/platform while retaining the selected range; All strategies restores the portfolio. Strategy detail renders interactive curves from the preserved recorded observations, with equity above selected-period metrics and shared Equity/Trades controls. `data/strategy-profiles.json` supplies source-grounded thesis and read-only recorded/default parameter context. `data/strategy-trades.json` supplies sanitized genuine available NT8 completed-trade rows and MT5 source-event data for supported metrics; missing MT5 completed-trade ledgers remain explicitly unavailable. Trade/activity data loads on first use, is cached and retains pagination/retry handling. Full Library completed-trade chart/tab redesign and broader account/comparison queries remain future work. Accounts/Research/Portfolio are placeholders; display settings remain USD.

The current “30-day P&L” implementation uses total net divided by active days (`756`), rather than a defined rolling 30-day sum. This is recorded for UI-09; no displayed value or calculation is corrected in this consolidation pass.

There is no implemented protected API/database, application authentication, account-sync scheduler, execution attribution, SQL filtering, encryption/reconciliation pipeline or multi-currency/R/% engine. Do not describe historical proposals as delivered features.

## Proposed domain ownership

Two ledgers share canonical identities but never silently combine observations:

- **Engine/Research ledger:** source dataset, engine/run/version, instrument/feed/session, cost assumptions, risk contract, IS/walk-forward/OOS/holdout, trades where exported and summary-only coverage when not.
- **Account/Execution ledger:** broker/platform account, deployment/version attribution, fills/partial closes/costs, cash flows, balances/equity observations, imports and reconciliation. Unknown identity stays Unattributed.

Canonical strategy links to one or more platform implementations. Each implementation has immutable versions; a deployment binds a version and risk/configuration contract to an account over a recorded interval. Executions reference account and deployment when attribution is supported. Strategy names, account net position, chart identity and generic order labels are insufficient ownership proof.

An import batch records source identity/hash, format/version, account/platform, timezone/session and coverage. Idempotency and source-specific fill/trade keys prevent duplicates. Corrections retain source provenance and reconciliation history. Granular fills/trades, daily equity snapshots and research aggregates remain different record types.

## Proposed shared scope/query contract

One validated scope contains ledger, interval/timezone, strategy/implementation/version, run/parameters/dataset, platform, optional account/deployment, coverage/status and presentation unit. Chart/totals/trades share filtered records/query identity. Main comparison retains independent strategy curves without accounts; strict mapped research/execution comparison is separate. Portfolio aggregation is explicit.

Examples: all compatible research strategies; NT8-only; MT5-only; one account; all compatible accounts; Tokyo Coil across available account executions; Tokyo Coil on MT5; Tokyo Coil on one MT5 account. Unsupported platform combinations return a clear empty state. “All” never authorizes silent conversion or mixing research/account ledgers.

Currency values require native currency and FX source/rate/as-of rule, including account cash-flow handling. R needs a recorded risk amount/basis per execution or approved compatible convention; no-stop Sigma cannot receive invented stop-risk R. Percentage needs an explicit initial/current/flow-adjusted capital denominator and documented cash-flow treatment. Reject incompatible units, incompatible risk conventions, missing conversion and overlapping/repeated observations.

Strategy/Library curves use completed trades; Overview uses daily observations/change in Currency/R/%. Current daily aggregates cannot supply matching trades or absent risk/capital/FX bases. Research binds version/parameters/dataset without an account. Library is a platform gallery with Results/Chart/Trades/Risk/Prop Firm tabs.

The D-30 architecture is published at `01M704D04PR1NNQ79M9FVAP21D`, source `987a8d92e5d232cac94416b0c59a3f6601183af3`; D-29 remains rollback/history. [D-30](DECISIONS.md) supersedes D-29's phone rail/shift behavior without changing the existing MOBILE signal. After MOBILE classification, PHONE applies when viewport width is below `768px` or physical screen shorter side is below `768px`; regular tablets require both dimensions at least `768px` and retain adaptive rail. Desktop-site remains desktop. PHONE uses the five-item bottom bar and More-only full-logo overlay of `min(280px, 75vw)`, retaining at least one quarter of the page, with no rail, pin or content shift and with shared-owner drag close/reverse plus outside/empty/Escape/destination dismissal. [Current contract](research/PHONE-NAV-DENSITY-2026-11-09.md).

UI-19 keeps the accepted safe-area/viewport behavior and adds presentation-only density: two KPI columns, one horizontal `All/1Y/1Q/1M/1W/1D` row, measured Y-axis margin, non-overlapping X dates, a larger plot with less waste and tighter Strategy/Trades columns. Only exceptional pinned-desktop remaining content below `240px` falls back to one KPI column and a contained horizontal range scroller; PHONE remains on the primary two-column/one-row contract. No chart calculation, dataset, query/range semantics or value changes. UI-21 owns the future dynamic range/data-scope query; the Builder page is read-only Preview / Coming Soon and BUILD-01 remains Backlog.

Final local evidence is 30/30 browser cases after the visible Strategy Library/keyboard refinements, including a focused 280/320/narrow-desktop amount-fit rerun, plus 2/2 private fixtures, 6/6 D-30 legacy chart regressions and passing static/publisher gates. Exact-source CI, publication and owner/public asset proof pass; [live production browser proof](research/evidence/phone-navigation-live-2026-11-09/results.json) passed 30/30.

## Market data and GitHub bridge

[Dataset contract](research/DATA-SETTINGS-AND-UPLOADS.md): one active broker/source per platform/instrument interval; replace only declared dates, preserve outside coverage/run snapshots. OHLC first; later raw ticks/derived OHLC share provenance and tests select type.

[GitHub bridge specification](research/GITHUB-DATA-BRIDGE.md): private Release assets for large chunks, small Git manifests outside public exports, authenticated streams/integrity/conflict-safe activation. Here.now remains static frontend; bridge/engine implementation has not begun.

## Technical boundaries and sequence

Frontend owns scope controls, accessible tables/navigation and honest availability states. Query/aggregation owns consistent selection and compatible metric results. Protected backend/storage owns authorization, raw statements, source provenance and scheduled imports. Native integrations own account/implementation attribution and reconciliation. Charting owns efficient geometry/layout updates without altering data.

INF-01 evaluates storage/API/auth and job hosting before account functions. Short-lived scheduled/manual jobs may suit ingestion; static hosting alone cannot hold private API credentials or enforce data authorization. Deployment/backend/public/billing choices require concrete review. No backend, database or live-account action is implemented by this document.

Research/native compile/tester/playback/broker/live readiness are distinct evidence gates. A source check or backtest cannot establish live trading edge.
