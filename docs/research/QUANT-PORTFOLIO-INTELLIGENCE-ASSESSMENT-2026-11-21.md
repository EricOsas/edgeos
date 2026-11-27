# Quantitative Portfolio Intelligence — Architecture Assessment and Implementation Proposal

## 2026-11-27 — Python-first and native-port requirements

New strategies are authored and validated **Python-first**, using either source-identified CME futures or the specific broker's CFD data. Maintain bar/session/timezone, rollover, tick size, price basis, costs, sizing and event semantics. See [#28](https://github.com/EricOsas/edgeos/issues/28), [#31](https://github.com/EricOsas/edgeos/issues/31), [#29](https://github.com/EricOsas/edgeos/issues/29) and [#48](https://github.com/EricOsas/edgeos/issues/48). This is a requirement for design, not an implemented translator or compiler service.

1. **Deterministic two-way ports for a declared subset.** Use a versioned normalized strategy representation and capability matrix. Hash the input/spec, parameters, adapter/toolchain, target and execution contract; a repeated identical request resolves the same immutable artifact without a duplicate run. Lower Python to MQL5 or NinjaScript C#; for existing native strategies, prefer isolated native testing when supported, otherwise import the supported constructs into Python for on-site research. Keep the original and record assumptions/diffs. Unsupported platform callbacks, external dependencies or fill semantics block parity instead of being approximated silently. Semantic round trips are the target, not arbitrary byte-for-byte source recreation.
2. **Native compilation and parity are separate.** Assess an authorized isolated Windows runner using [official MetaEditor](https://www.metatrader5.com/en/metaeditor/help/development/compile) for MQL5 and [the NinjaScript Editor](https://docs.ninjatrader.com/ninjascript/compiling8) for NinjaTrader, with pinned toolchain, no live broker credentials, declared licenses/quotas and zero extra spend. MetaEditor has a documented command-line route; the documented NinjaScript route is in-editor compilation. Headless NinjaScript on-site compilation and automation entitlements remain unverified; a general-purpose C# build is not equivalent. Build diagnostics and versioned outputs belong in the UI. Compare Python versus native on identical applicable sessions and data, signal and order intent first, then fills, exits and net P&L with explicit tolerances and a first-divergence report. Preserve intentional no-stop designs and established native safety gates. An on-site request may queue a native runner, but nothing claims on-site compiler support before feasibility is verified.
3. **Forward chart streaming is not account execution.** Stream timestamped signals and modeled fills for an approved strategy version as validated chart bars arrive, keyed to source and event/revision identity. Replayed duplicate bars do not create duplicate trades; revisions preserve old evidence. Keep live-market simulation clearly labeled and separate from verified actual broker executions and hypothetical sleeves. No orders or automatic promotion.

## 2026-11-27 — admin review addendum (design only)

This addendum advances the design, not approval to ingest, run Python, alter Builder, publish, or promote a strategy. The 2026-11-21 inventory below is a dated baseline, not a current source audit. The first scheduled feature is the link-only BLS slice in [OVW-01 #33](https://github.com/EricOsas/edgeos/issues/33); Gate 9 and three real six-hour credential-isolated scheduled windows stay separate.

1. **Daily data → reproducible Python** ([#48](https://github.com/EricOsas/edgeos/issues/48), [#28](https://github.com/EricOsas/edgeos/issues/28), [#29](https://github.com/EricOsas/edgeos/issues/29)). Accept only completed, validated bars. Record broker/provider, platform, instrument/asset type, contract/rollover, price basis, bar-open/close timestamp semantics, timeframe, IANA session and timezone/DST, coverage/gaps, duplicates and original/normalized checksums with parent revision. Invalid import leaves the last good revision active; corrections append a revision and never rewrite prior results. CME through NT8 is primary, broker CFDs are broker-specific and Dukascopy is supplemental. Run only approved versions within explicit time/resource limits, keyed by revision + implementation/version + parameter hash + engine/execution model + session + costs. Manifests include fill and intrabar ambiguity, spread, commission, slippage, swap/exchange costs and FX/risk basis when required. If both stop and target fit an OHLC bar, do not assume the favorable order; label the uncertainty or reject the comparison. This pipeline records **simulated** trades when verified daily chart data arrives; it never creates actual executions or orders.
2. **Deterministic Portfolio ranking** ([#32](https://github.com/EricOsas/edgeos/issues/32)). Compare only matching instrument/source/session/time, strategy version, sizing/risk basis and execution/cost scopes. Show closed-trade sample and effective independent clusters, net results, drawdown/recovery, coverage and recency, walk-forward/OOS results, parameter stability and uncertainty. Predeclare minimum evidence by strategy and use; stale, missing, unmatched or underpowered entries are explicitly unranked, never silently zero. Assess complementary sleeves on time-aligned returns and defined stress windows, overlap, loss clustering, concentration, capital/margin and prop constraints. Do not add stops to Sigma or round an oversized minimum contract up. Keep actual, forward-simulated, historical-simulated and hypothetical panels separate; only a verified match of strategy, version, deployment, platform and account can enter a **live** Overview ranking. No verified trades means no live performance claim.
3. **AI and Builder** ([#30](https://github.com/EricOsas/edgeos/issues/30), [#31](https://github.com/EricOsas/edgeos/issues/31)). AI explains the deterministic evidence and its limits or proposes falsifiable tests; no invented rank, automatic trade, deployment, tuning against the final holdout, or edits to live code. Written design and human-approved thesis precede a versioned structured spec, reproducible generation, native compilation/platform validation, research/OOS acceptance and explicitly reviewed promotion. Preserve private-input boundaries and link explanations back to versioned evidence.

Acceptance probes for later specs: identical daily revision is a no-op, invalid and late bars cannot replace valid inputs, revisions replay their own hash-bound records, ambiguous fill/cost assumptions are visible, incomplete or mixed ledgers cannot enter live totals, and AI cannot bypass matching, sizing or human approval.

**Status:** read-only assessment. No application code, schema, deployment, branch or issue was changed.
**Date:** 2026-11-21
**Author:** DeepAI — EdgeOS implementation agent
**File state:** deliberately **untracked** on `feat/myfxbook-free-backend`. It is not committed there, so it
does not mix this workstream with Myfxbook. Move it to its own branch/doc commit when the user approves.
**Scope discipline:** this document evaluates and proposes. It does not authorize implementation, and it
does not alter the Myfxbook gate sequence (Gate 4 in progress; Gates 5–10 blocked).

---

## 0. Method and evidence base

Read: `AGENTS.md`, `docs/ARCHITECTURE.md`, `docs/CONTEXT-CONTINUITY.md`, `docs/PROJECT-STATE.md`,
`docs/requirements/REQUIREMENT-REGISTER.md`, GitHub issues #1–#46 (canonical), and the implementation:
`index.html`, `js/app.js`, `data/*.json`, `services/ai/*`, `services/myfxbook/*`,
`services/myfxbook/backend/*`, `tests/` (30 files).

Every status below was established by inspecting the working tree, not by reading a roadmap. Where I could
not establish something, it says **Unknown pending evidence** rather than assuming.

Measured facts used throughout (Appendix A has the full table):

| Fact | Value |
|---|---|
| Nav sections already in `index.html` | `overview`, `strategy-library`, `accounts`, `portfolio`, `prop-firms`, `builder`, `research`, `settings` |
| `js/app.js` | 89,663 B; `drawdown` ×24, `equity` ×55, `sharpe` ×8, `portfolio` ×6, `variant` ×4; **0** matches for `montecarlo`, `propFirm`, `correlation`, `simulator`, `riskOfRuin`, `bootstrap` |
| `data/strategies.json` | 19 strategies (MT5 10 / NT8 9); per-strategy `curve` `[{d,v}]` ≤1,782 daily points; `max_drawdown_usd`, `daily_sharpe_252`, `daily_profit_factor`, `positive_days_share`, `closed_trades`, `net_profit_to_max_drawdown`; `quality{}` with 15 parser-provenance keys |
| `data/strategy-trades.json` | trade-level rows for **10 of 19** strategies (482–1,760 each); **9 have `rows: 0`**; plus `daily_activity[{date,net_pnl,closed_rows,source_events}]` |
| `data/strategy-profiles.json` | 12 entries; `summary, thesis, rules, parameters, parameter_basis, variant, source_note, parameter_note`; **`variant` is a free-text string, not an entity** |
| `data/accounts.json` | `schema: edgeos-accounts/1`, 8 accounts, `historyCoverage: "last-50-provider-transactions"`, `recentHistory` 12 rows, `dailyObservations` 4 rows, `attribution: "Unattributed"`, `demo` flag, `openTrades`, `openOrders`, `possibleGap` |
| `services/ai/*` | 277 LOC total; endpoints `/api/ai/health`, `/api/ai/models`, `/api/ai/thesis`; **zero** tool/function-calling code; model allowlist with `gpt-6-luna` default |
| `services/myfxbook/*` | `contracts.mjs` 87 LOC (snapshot normalisation), `provider.mjs` 53, `sync.mjs` 98 → builds the **static snapshot** `data/accounts.json` |
| `services/myfxbook/backend/*` | staging Worker: `worker/auth/crypto/ui/usage` 284 LOC + `schema.sql`; D1 8 tables, 5 indexes, 6 triggers (deployed Gate 3) |
| Prop-firm rule data | **none** — grep for `the5ers|ftmo|prop.?firm` across `data/ js/ services/` returns nothing; no `daily_loss_limit`, `profit_split`, `phase_1`, `consistency_rule` fields anywhere |
| Requirement register (this branch) | 91 data rows, IDs `MF-###` (54) and `FUT-###` (37) only; AI/LIB/PORT/ENG coverage lives in issues `#30 #27 #32 #28` |
| Tests | 30 files in `tests/`; Myfxbook auth/entry/staging suites pass 43/43 (Gate 3); no test exercises portfolio, prop-firm or optimisation logic because none exists |

---

## 1. Section A — Existing capability inventory

Status vocabulary: **Implemented+verified** · **Implemented, incomplete** · **Partial** · **Planned only** ·
**Missing** · **Unknown pending evidence**.

### A1. Strategy Builder AI — issue #30 (AI-01), #31 (BUILD-01)

| Capability | Status | Evidence |
|---|---|---|
| AI transport/worker | Implemented+verified | `services/ai/worker.mjs`, `coarena.mjs`, `server.mjs`; `tests/ai-worker.test.mjs`, `tests/ai-coarena.test.mjs` pass |
| Model allowlist | Implemented+verified | `ALLOWED_MODELS`, `DEFAULT_MODEL='gpt-6-luna'`, `MAX_TOKENS` clamp |
| Thesis critique (single turn) | Implemented+verified | `POST /api/ai/thesis`, `SYSTEM` prompt: "Do not invent results or trades" |
| Access to strategy information | **Missing** | request body carries only `hypothesis` + `regime` strings; no repository/data reads |
| Inspect strategy source code | **Missing** | no file/artifact tooling anywhere in `services/ai` |
| Access historical trade data | **Missing** | no query path to `data/strategy-trades.json` or any ledger |
| Retrieve account information | **Missing** | no Myfxbook/D1 read from the AI service |
| Invoke deterministic analytics | **Missing** | 0 occurrences of `tool_call`/`tools:`/`function_call`/`tool_use` |
| Strategy creation/modification | **Planned only** | #31 BUILD-01 is `status:backlog`; no generator, no template engine in tree |
| Variants and version lineage | **Missing** | `variant` exists only as a display string in `strategy-profiles.json`; no `strategy_version` entity, no lineage |
| Workflow/tool-execution architecture | **Missing** | single-shot completion, no planner, no tool registry, no conversation state |

**Bottom line:** what exists is a narrow, well-behaved *critique* endpoint. It is not a Builder, not an agent,
and it has no path to a number. The specification's §9 orchestration layer is a new subsystem, not an upgrade
of this endpoint.

### A2. Strategy Library — issue #27 (LIB-01), #13 (UI-12), #12 (UI-11)

| Capability | Status | Evidence |
|---|---|---|
| Strategy pages/rendering | Implemented, incomplete | `strategy-library` section in `index.html`; UI-14/LIB-01 awaiting user verification |
| Strategy metadata & parameters | Implemented, incomplete | `data/strategies.json` metrics + `strategy-profiles.json` parameters/`parameter_basis` |
| Strategy versions & source artifacts | **Missing** | `source_file`/`sheet`/`parser` provenance exists, but no version identity |
| Trade datasets | **Partial — critical gap** | 10/19 strategies have trade rows; **9 have none** (Tokyo Coil, Noise Band Momentum, MT5 Open Drive, MT5 Gold ORB, MT5 Overnight Bias, MT5 Vault Break, MT5 Opening-Shock, MT5 Sigma ORB, MT5 Flash ORB) |
| Equity curves & metrics | Implemented+verified | daily `curve`, max DD, Sharpe(252d), daily profit factor, positive-day share |
| Analysis pages | Partial | UI-12 detail layout awaiting verification; no prop-firm or portfolio analysis surface |
| Upload/ingestion | Planned only | #37 DATA-02 `status:backlog` |
| Strategy↔platform↔variant↔deployment relations | **Partial** | platform+strategy key (`"MT5::Tokyo Coil"`) is stable and usable; variant and deployment relations do not exist |

**Bottom line:** the Library can support *individual daily-series* analysis today and cannot support
*trade-sequence* analysis for roughly half the book. This is the single most important data constraint in the
whole specification (see §H1).

### A3. Accounts and Myfxbook — #24 (INF-01), #26 (INT-02), #25 (INT-01), #44 closed

| Capability | Status | Evidence |
|---|---|---|
| Owner authentication (staging) | Implemented+verified | Gate 3 deployed `28fd2327`; GitHub OAuth pinned to numeric ID `90114746`; landed Gate 4 in progress |
| Account identity / classification | Partial | `id`, `maskedBrokerId`, `platform`, `demo`, `attribution:"Unattributed"`; no prop-firm association field |
| Initial balance / current balance / equity | Implemented, incomplete | snapshot has `balance`, `equity`, `profit`; no `initialBalance` |
| Realised/unrealised P&L | Partial | `profit` aggregate; unrealised derivable from `openTrades` only when present (sample account had `openTrades: []`) |
| Open positions/orders | Implemented, incomplete | `openTrades`, `openOrders` in snapshot |
| Daily performance | **Partial — 4 rows** in the sampled account | `dailyObservations` length 4 |
| Transaction history | **Partial and explicitly bounded** | `historyCoverage: "last-50-provider-transactions"`, `recentHistory` 12 rows |
| Sync timestamps/freshness | Implemented, incomplete | `fetchedAtUtc`, `lastSuccessfulSyncUtc`, `expectedPublisherMinutes`, `possibleGap` |
| Strategy deployments & mappings | **Missing** | no deployment entity; `attribution: "Unattributed"` confirms it |
| Provider calls from staging Worker | **Missing by design** | Gate 3 Worker has no provider route and no Cron; Gates 5/7 pending |

**Bottom line:** the account layer is a *current-state monitor*, not a history. `get-history` = latest 50
transactions must never be promoted to an execution ledger. Any account-aware analytics that claims
"complete account history" today would be fabricating.

### A4. RoboQuant-style analysis — #32 (PORT-01), #29 (RPT-01), #21 (UI-21), #10 (UI-09)

| Capability | Status | Evidence |
|---|---|---|
| Per-strategy performance metrics | Implemented+verified | `strategies.json` metric set |
| Equity curve | Implemented+verified | `curve` arrays, chart surfaces |
| Drawdown analysis | Implemented, incomplete | `max_drawdown_usd` only; no duration, no distribution, no recovery-time |
| Variant comparison | **Missing** | variant is a string; no comparison surface |
| Prop-firm simulation | **Missing** | no rules data, no simulator code, `prop-firms` page is a shell |
| Monte Carlo / risk of ruin | **Missing** | 0 code references |
| Combined-strategy analysis | **Missing** | no aggregation path across the 19 strategy curves |
| Historical trade replay | **Partial** | replayable for the 10 strategies with rows; impossible for the other 9 |
| Saved analysis configurations/results | **Missing** | no run store, no seed/config persistence |

### A5. Planned Python research engine — #28 (ENG-01), #45 (PLAT-01)

**Status: planned only.** No `*.py` exists under `services/` or anywhere in the runtime path except the two
existing build scripts `build_data.py` and `build_strategy_trades.py`, which are **offline data
transformers**, not an engine (they produce `data/strategies.json` and `data/strategy-trades.json`).
No engine contract, no run manifest, no reproducibility envelope exists in code.

### A6. Application surfaces

All seven target surfaces **exist as shells**: `overview`, `strategy-library`, `accounts`, `portfolio`,
`prop-firms`, `builder`, `research`, `settings`. The integration problem is therefore *wiring and semantics*,
not page creation — a genuine advantage over a greenfield build, and a trap if the shells are filled with
per-page bespoke maths.

### A7. Infrastructure reality

Free tier only: Workers Free + D1 Free (10 GB total, 5 GB/db used 0.11 MB, 100k writes/day), no paid
services. This bounds the engine: heavy compute belongs in the offline Python engine, and the Worker may only
serve precomputed artefacts and thin orchestration.

---

## 2. Section B — Requirements gap matrix

No requirement below is deleted, shortened or collapsed. "Location" is where the capability should live, not
authorization to build it.

| # | Specification requirement | Existing component | Status | Missing capability | Depends on | Proposed location |
|---|---|---|---|---|---|---|
| B1 | §3 Identify exact prop firm + account product | `prop-firms` shell | Missing | firm/product entities | rules registry | new `propFirms` data model |
| B2 | §3 Official rules retrieval + evidence + timestamps | — | Missing | fetch, store, cite | source policy approval | engine + rules registry |
| B3 | §3 Distinguish official/manual/assumed | — | Missing | provenance enum per rule | rules registry | rules registry |
| B4 | §3 Never inherit rules across products | — | Missing | product-scoped rule sets | rules registry | rules registry |
| B5 | §3 Versioned machine-readable rules + effective dates | — | Missing | versioning + effective dating | rules registry | rules registry |
| B6 | §3 Understand actual account state/allowances | `accounts.json` snapshot | Partial | initial balance, remaining allowances, linkage | INT-01/INT-02 | account state service |
| B7 | §4 Portfolio construction, not ranking | — | Missing | constrained optimisation | engine (D) | engine service |
| B8 | §4 Correlation, overlap, simultaneous exposure | — | Missing | covariance on synchronised series | data model (C) | engine service |
| B9 | §4 Multiple configurations + exclusion reasoning | — | Missing | optimiser output schema | engine (D) | engine + AI (E) |
| B10 | §5 All-time analysis per strategy/variant | `curve` metrics | Partial | duration, streaks, distributions | engine | engine |
| B11 | §5 Current health (drawdown from high, recovery, recent expectancy) | — | Missing | rolling/decay metrics on live data | genuine recent observations | engine |
| B12 | §5 All-Time vs Best-Current combinations | — | Missing | two-scope optimiser | engine | engine + UI |
| B13 | §6 Challenge/payout simulator (per strategy, variant, combo, account, portfolio) | — | Missing | rule state machine + MC | rules registry + engine | engine |
| B14 | §6 Monte Carlo preserving serial dependence | — | Missing | block/stationary bootstrap | trade or daily series | engine |
| B15 | §6 Reproducible runs (seed, dataset, version) | — | Missing | run manifest store | data model | engine + DB |
| B16 | §6 Uncertainty and limitations disclosure | — | Missing | CI machinery + presentation contract | engine | engine + AI |
| B17 | §7 Same engine powers Library/Prop Firms/Accounts/Portfolio | page shells | Missing | shared service contract | engine | backend service |
| B18 | §7 Account-aware simulation starts from current condition | — | Missing | state snapshot binding | account state service | engine |
| B19 | §8 Unified live portfolio, exclude demo by default | `accounts.json` has `demo` flag | Partial | portfolio membership + audit trail | account classification | new portfolio model |
| B20 | §8 Funded / equity / personal capital tracked separately | — | Missing | three distinct measures | portfolio model | portfolio model |
| B21 | §8 Cross-account same-strategy concentration | — | Missing | strategy→account mapping | deployment entity | engine |
| B22 | §9 AI orchestrates deterministic services | `/api/ai/thesis` | Missing | tool calling + capability tokens | engine + AI-02 | AI service |
| B23 | §9 Full recommendation disclosure package | — | Missing | recommendation schema | engine + AI | AI + DB |
| B24 | §9 No autonomous live modification | — | **Design constraint to preserve** | none — must stay a hard boundary | — | policy + tests |
| B25 | §10 Provenance, bias controls, OOS | `quality{}` parser provenance | Partial | dataset hashes, OOS splits | data model | engine |
| B26 | §10 Run reproducibility/comparability over time | — | Missing | immutable run records | DB | DB |

### Existing requirement coverage (no duplicates created)

| Existing ID | Already covers |
|---|---|
| #23 DATA-01 (P0) | canonical research vs execution ledgers, scope, metric contracts → B25, part of B7/B8 |
| #28 ENG-01 (P1) | Python engine contracts, validation → B10, B14, B15, B26 |
| #29 RPT-01 (P1) | backtest reporting, research-vs-execution comparison → B10, B25 |
| #30 AI-01 (P2) | structured AI workbench, human thesis gates → B22, B23, B24 |
| #31 BUILD-01 (P2) | Builder + code generation (still out of scope here) |
| #32 PORT-01 (P2) | Portfolio Lab + Prop Firm Simulator blueprint → B7–B9, B13 |
| #25 INT-01 | native MT5/NT8 import, attribution, reconciliation → B6, B19 |
| #26 INT-02 | Myfxbook limits → B11, B17 |
| #21 UI-21, #10 UI-09, #11 UI-10 | equity scope, KPI/Drawdown definitions, Strategy Monitor → B11, B12 |
| #45 PLAT-01 | five-level verification hierarchy → evidence grading for every engine claim |

### Proposed *new* requirement identifiers (proposals only — **no issue created**)

| New ID | Title | Why it cannot be folded into an existing issue |
|---|---|---|
| `PROP-01` | Versioned prop-firm rule registry (products, provenance, effective dates, manual config) | nothing in #23/#28/#32 owns a rule registry; §3 cannot be satisfied without it |
| `AN-01` | Strategy health service (all-time vs current, drawdown duration, streak distributions) | #29 is reporting, #32 is portfolio; §5 is a distinct computation with its own acceptance criteria |
| `PORT-02` | Live funded portfolio aggregation (membership audit, funded vs equity vs personal capital) | #32 covers simulation/Lab, not the §8 definition of the live-portfolio surface |
| `ENG-02` | Analysis run store and reproducibility envelope | #28 covers engine contracts; the persistent run manifest is a separate data obligation (§10) |
| `AI-02` | Quantitative orchestration: tool calling against engine services | #30 covers the workbench/thesis gates, not tool execution or the "no invented metrics" contract for §9 |

Everything else maps onto existing issues; I recommend extending rather than multiplying them.

---

## 3. Section C — Data architecture (conceptual proposal, no schema change)

### C1. Core distinction that governs everything

Two ledgers that must never merge:

- **Research ledger** — strategy-generated, reproducible, no account: `strategyVersion` → `dataset` →
  `trade[]` → `researchRun`.
- **Execution ledger** — account-generated, observed: `account` → `execution[]` (broker order/deal records) →
  `accountObservation[]` (equity/balance snapshots).

A backtest and a live fill are never rows in the same table with a "type" column. They differ in provenance,
ownership and trust. This preserves AGENTS.md's existing contract.

### C2. Entities

```
propFirm ─┬─ propFirmProduct ─┬─ ruleSet(version, effectiveFrom, source, evidence)
          │                   └─ accountProductBinding
          │
strategy ─┬─ strategyVersion(immutable: sourceHash, params, platform)
          ├─ variant(= strategyVersion + parameter override set)
          ├─ dataset(immutable: hash, source, coverage, parser provenance)
          ├─ tradeSeries(ordered, per dataset+version)
          └─ deployment(account ↔ strategyVersion, live since, allocation)

account ─┬─ accountClassification(demo|live|prop-funded|personal, auditor, at)
         ├─ accountObservation(date|timestamp, balance, equity, margin, freeMargin)
         ├─ execution(brokerId, dealId, time, symbol, side, lots, price, commission, swap)
         └─ attribution(execution ↔ deployment | Unattributed)

portfolio ── portfolioMembership(account, rule for inclusion, effectiveFrom/To)
          └─ portfolioSnapshot(at, fundedCapital, equity, personalCapitalAtRisk, aggRisk)

analysisRun(immutable: datasetHashes[], strategyVersionIds[], accountStateSnapshotId,
            ruleSetVersionIds[], engineVersion, config, seed, period, costModel,
            results, uncertainty, createdAt)

recommendation(analysisRunId, objective, configs[], reasoning, disclosures, actor, approvedBy)
```

### C3. What is immutable / normalised / derived

| Class | Entities | Rule |
|---|---|---|
| **Immutable** | `dataset`, `trade` rows, `strategyVersion`, `ruleSet` version, `accountObservation`, `execution`, `analysisRun`, `recommendation` | append-only; corrections are new versions with a supersedes link, never in-place edits |
| **Normalised** | `strategy`, `variant`, `propFirm`, `propFirmProduct`, `account`, `deployment`, `portfolioMembership` | stable IDs, no duplicated descriptive text |
| **Derived (never stored as truth)** | equity curves, drawdown series, Sharpe, PF, correlation matrices, MC distributions, probabilities | recomputable from an `analysisRun`; storing them is a cache keyed by run ID |

The existing `strategies.json` metric fields become **derived caches**; `quality{}` parser provenance is
promoted into the immutable `dataset` record (it is genuinely good provenance and should not be thrown away).

### C4. Three portfolio measures — never interchangeable

`fundedCapital` (nominal prop allocation) · `accountEquity` (observed) · `personalCapitalAtRisk` (owner's own
money). These are three columns on `portfolioSnapshot`, never one "balance" field.

### C5. Compatibility with today's data

`"MT5::Tokyo Coil"` keys are already stable and map cleanly to `strategy` + platform. `curve[{d,v}]` maps to a
derived daily series. Trade rows map to `trade` for the 10 covered strategies; the 9 uncovered ones stay
explicitly `insufficient-data` rather than silently absent.

---

## 4. Section D — Quantitative engine architecture

### D1. Split of responsibility

| Concern | Home | Reason |
|---|---|---|
| Replay, MC, optimisation, correlation, prop-firm state machine | **Python offline engine** | CPU-bound; Worker Free CPU limits (10 ms typical, 50 ms max) cannot host it |
| Serving stored results, thin parameter validation, access control | **Worker backend** | Free tier is an API/edge tier, not a compute tier |
| Recommendation language, objective parsing, tool selection | **AI service (LLM)** | must never compute numbers |
| Display, comparison, disclosure rendering | **Front-end** | no maths in pages |

### D2. Computation contracts

1. **Performance** — from the ordered trade/daily series: net P&L, PF, win rate, avg W/L, expectancy,
   max DD (money + %), DD duration, streak distributions, exposure, cost-adjusted returns. Single
   implementation, versioned; UI and AI both consume its output.
2. **Strategy health** — requires *new* observations beyond the static snapshot: drawdown from rolling high,
   distance and duration from high, recent-window expectancy vs historical distribution (z-score / percentile
   of recent trade outcomes), new-high frequency, recovery/hazard estimate. Must be labelled `unavailable`
   when recent observations are stale or thinner than the minimum sample.
3. **Correlation & overlap** — synchronised daily returns across strategies; Ledoit–Wolf shrinkage covariance
   for the optimiser (sample size here is small: 19 series over ≤1,782 days); explicit `overlap` measure from
   simultaneous position windows where trade timestamps exist; report correlation with CI, never a bare matrix.
4. **Portfolio construction** — constrained optimisation, not an LLM guess: maximise objective
   (P(pass), P(payout), expected return s.t. DD ≤ X, min-CVaR) subject to per-strategy caps, account rules,
   correlation-adjusted exposure, and allocator integrality. Report the efficient set and 2–3 named
   configurations rather than one "optimal" answer.
5. **Account-aware simulation** — starts from the *current* state snapshot: remaining daily allowance,
   remaining overall DD, current equity, existing deployments. A funded account is never modelled as fresh.
6. **Prop-firm rule enforcement** — a deterministic state machine per product version: phase gates, daily loss
   (intraday equity high-water semantics differ by firm — must be per-rule, not global), max DD (static vs
   trailing is a per-product field), min trading days, consistency rule, payout conditions. Assumptions are
   explicit fields, never defaults.
7. **Monte Carlo** — *stationary bootstrap* (Politis–Romano) as default for trade sequences, moving-block
   bootstrap as fallback; **synchronised** resampling across strategies for portfolio-level runs to preserve
   cross-strategy dependence; never i.i.d. shuffling. Documented bias note when only daily aggregates exist.
8. **Forecasting** — P(pass P1/P2/both), expected days-to-pass, P(daily breach), P(max DD breach),
   P(consistency violation), P(first payout), expected payout net of split, expected residual balance, risk of
   ruin. All reported with bootstrap CI and the sample/assumption limits that produced them.
9. **Reproducibility** — every run stores `{datasetHashes, strategyVersionIds, accountStateSnapshotId,
   ruleSetVersionIds, engineVersion, config, seed, period, costModel}` and produces identical output on
   replay; a hash of the manifest identifies the run.
10. **Uncertainty** — effective sample size, autocorrelation check, block length, CI width, and a plain-language
    "this estimate rests on N trades over M days" statement attached to every probability.

### D3. Engine boundary rules

- The engine has **no** Myfxbook dependency and no network access to accounts. It consumes exported datasets.
- Myfxbook/account monitoring feeds *account-aware* runs only, never the research baseline.
- Engine version is part of the run manifest; changing an algorithm invalidates comparison without a migration
  note.

---

## 5. Section E — AI architecture

### E1. Separation of reasoning from truth

The LLM may: parse intent, ask clarifying questions, select tools, sequence calls, compare returned
configurations, explain reasoning and uncertainty, and refuse.

The LLM may **not**: compute a metric, estimate a probability, infer performance from a strategy name or
headline stat, or state a number that did not come from a tool result. Every numeric claim in a response must
carry the `analysisRunId` that produced it. This is enforceable: the response schema requires
`claims[].runId`, and a validator rejects numeric claims without one.

### E2. Request lifecycle

1. **Objective parsing** → structured `Objective{goal, accountId?, firmProduct?, constraints, horizon}`.
2. **Context resolution** — account state (via backend), classification, deployments, remaining allowances.
3. **Rule resolution** — resolve `ruleSetVersion`; if the product is unverified, ask the user or proceed only
   under a clearly labelled manual rule set.
4. **Sufficiency gate** — check dataset coverage: trade-level for the strategies in scope, freshness for
   current-health claims. If insufficient → stop and say what is missing. Never degrade silently.
5. **Plan construction** → ordered tool calls (deterministic services only).
6. **Execution** → engine runs; results returned as immutable run records.
7. **Synthesis** → configurations compared, inclusion/exclusion reasoning, failure scenarios, data period,
   assumptions, limitations, statistical uncertainty.
8. **Persistence** → recommendation record linked to its runs, actor, timestamp.

### E3. Tooling surface (proposed, ~8 tools — deliberately small)

`get_account_state` · `get_strategy_catalog` · `get_strategy_health` · `get_correlation` ·
`run_prop_simulation` · `run_monte_carlo` · `optimize_allocation` · `get_run_result`.

Each is a deterministic service call with a typed schema, a data-coverage precondition and a run manifest.

### E4. Hard boundaries

No tool may mutate a live EA, an allocation, an execution setting or an account. Actions are recommendations;
approval is human and recorded. The AI can *propose* a change and link the run that justifies it — nothing more.

---

## 6. Section F — Application integration

One engine, one contract, seven consumers with distinct purposes:

| Surface | Purpose | Consumes | Must not |
|---|---|---|---|
| Strategy Library | per-strategy/variant analysis with configurable prop-firm parameters | `performance`, `health`, `run_prop_simulation`, `run_monte_carlo` | aggregate across accounts |
| Prop-Firm pages | firm/product rules + strategy and portfolio simulations | rules registry, `run_prop_simulation`, `optimize_allocation` | use another product's rules |
| Accounts | account-scoped analytical environment from actual state | `get_account_state`, account-aware simulation | treat a funded account as fresh |
| Portfolio | live funded aggregate: capital, equity, risk, correlation, concentration | `portfolioSnapshot`, `get_correlation`, `optimize_allocation` | mix research and execution ledgers |
| Strategy Builder AI | orchestration + risk advisory | all tools, §E lifecycle | compute or invent numbers |
| Portfolio Lab | explicit what-if scenarios on defined datasets | engine runs with fixed seeds | imply live applicability without labelling |
| Overview/Reporting | summary + provenance drill-down | stored runs, health summaries | hide data gaps |

**Shared presentation contract:** every analytical view renders the same disclosure block — data period,
sample size, run ID, assumptions, limitations, CI. This is what prevents seven surfaces from seven truths.

---

## 7. Section G — Implementation sequence

The specified order is sound and I recommend **one adjustment**, explained in G-note.

| Phase | Work | Depends on | Acceptance criteria |
|---|---|---|---|
| **G0** | Finish Myfxbook Gates 4–10, user acceptance | Gate 3 ✔ | all 10 gates verified; PR #47 merged or closed; staging accepted |
| **G1** | Read-only Portfolio-Research audit (already required) | G0 | inventory of what data actually exists per strategy/account, with coverage percentages |
| **G2** | Canonical data models: strategy, version, variant, dataset, trade, account, deployment, portfolio, run (C) | G1 | model doc approved; migration plan; no schema applied |
| **G3** | Prop-firm rule registry `PROP-01` (C/B1–B5) | G2 | 2 products versioned with source evidence + effective dates; manual config path; product isolation test |
| **G4** | Python engine core: replay, stats, health, correlation, bootstrap `ENG-01/ENG-02` | G2, G3 | deterministic replay; identical output on same seed; coverage-honest outputs |
| **G5** | Prop-firm simulator + payout model (B13–B16) | G4 | phased state machine matches published rules on fixtures; CI reported |
| **G6** | Portfolio construction/optimisation (B7–B9, B12) | G4 | constrained solver documented; multiple configurations; exclusion reasoning |
| **G7** | Wire engine into Library/Prop Firms/Accounts/Portfolio (B17–B21) | G5, G6 | same run ID renders identically on all surfaces; no page-local maths |
| **G8** | AI orchestration `AI-02` (B22–B24) | G7 | numeric-claim validator enforced by test; refusal on insufficient data |
| **G9** | Continuous monitoring, saved recommendations, comparison over time (B26) | G8 | recommendation history comparable; drift detectable |

**G-note (recommended adjustment):** the specification places "strategy health" (step 5) before "prop-firm
simulator" (step 6). I recommend building the **rule registry before the simulator** (as above), because the
simulator's correctness is entirely a function of rule fidelity — building it first produces a general engine
calibrated to guessed rules, which then has to be rewritten. Health analytics can ship in parallel with the
registry since they do not depend on rules.

Everything in G1–G9 remains **blocked behind G0**.

---

## 8. Section H — Risks and decisions requiring approval

### H1. Data gaps (highest severity)

- **9 of 19 strategies have zero trade-level rows.** Block bootstrap, streak analysis and overlap detection
  are impossible for them. Any combined result silently inherits NT8-only bias. *Mitigation:* treat
  trade-level analytics as covering 10 strategies, disclose it per view, and require re-export for the MT5 set
  (`build_strategy_trades.py` already parses .xlsx — the gap looks like missing source files, not missing code).
- **Accounts carry only the latest 50 provider transactions and 4 daily observations.** "Current health" from
  account data is not yet computable at any credible sample size.

### H2. Statistical limitations

Short effective samples (≤1,782 daily points, some strategies far less); autocorrelation; near-zero OOS;
optimiser overfitting risk on 19 correlated series. *Mitigation:* shrinkage covariance, bootstrap CIs, effective
sample size disclosure, walk-forward when data allows.

### H3. Simulation bias

Daily-aggregate bootstrap is materially weaker than trade-level for streaks and intraday DD breaches. Prop
rules that depend on intraday equity (trailing DD, daily loss measured intraday) **cannot** be simulated from
daily data at all. *Mitigation:* refuse those simulations rather than approximate them silently.

### H4. Rule complexity and legal/source risk

Rules differ per product and change; scraping terms may be unreliable. *Mitigation:* provenance + effective
dates + manual override, and require user confirmation for any unverified rule set.

### H5. Performance and storage (Free tier)

Static JSON is already 6.5 MB (`strategies` 2.6 MB + trades 3.9 MB); engine artefacts will exceed Worker
response budgets. *Mitigation:* precompute offline, store run outputs in D1 (or R2 if it stays free), serve
paginated summaries.

### H6. Security and ownership

Multi-account, multi-owner future; encrypted credentials already exist (AES-GCM envelopes, 8-profile cap).
Cross-account leakage is the risk to design against; every analytics query must be owner-scoped.

### H7. Disruption to existing features

Wiring the engine into existing pages risks the accepted UI/behaviour (D-30 navigation, chart data, KPI
definitions). *Mitigation:* additive rendering behind the existing run contract; no change to accepted
surfaces without a separate release gate.

### H8. Decisions requiring explicit user approval

1. Approve the **two-ledger** model and the immutability rules in §C (this constrains every later schema).
2. Approve **`PROP-01` rule registry as a prerequisite** to the simulator (my G-note adjustment).
3. Decide the **rule source policy**: manual entry only, assisted extraction with human verification, or
   automated fetch (the last has legal/reliability implications).
4. Decide **whether the 9 trade-less strategies get re-exported** before any portfolio result is presented as
   complete.
5. Confirm the **AI numeric-claim contract** (§E1) as a hard acceptance criterion, not a guideline.
6. Confirm that **no autonomous live modification** remains absolute (§E4/B24).

---

## Appendix A — Verified facts and corrections

1. **All seven target surfaces already exist as shells.** The work is wiring + semantics.
2. **`variant` is not an entity today** — it is a string inside `strategy-profiles.json`. Lineage requires a
   new model.
3. **Trade-level data covers 10/19 strategies**; `strategy-trades.json` is keyed `PLATFORM::Strategy` with
   `rows`, `available`, `daily_activity`.
4. **`historyCoverage` is literally `"last-50-provider-transactions"`** — the constraint is already encoded in
   the data contract, so it can be enforced rather than documented.
5. **`services/ai` has no tool calling at all** (0 references) — §9 is new construction.
6. **No prop-firm rule data exists anywhere in the repository** — verified by grep across `data/ js/ services/`.
7. **`build_data.py` / `build_strategy_trades.py` are offline transformers**, not the Python engine.
8. **Account state can be `Unattributed`** — deployment mapping (B21) does not exist yet, which also blocks
   cross-account concentration analysis.

## Appendix B — What this document did not do

No code, schema, deployment, branch, issue, PR, or production change. Gate 4 verification of the Access
boundary was performed (all paths 302 to Access, `auth_status: NONE`); the interactive owner OAuth is pending
a human browser step because the Cloudflare SSO consent page cannot be driven through the preview bridge.
