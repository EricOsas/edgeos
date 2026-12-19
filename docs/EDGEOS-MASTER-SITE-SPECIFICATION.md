# EdgeOS Master Site Specification and Capability Register

**Version:** 1.9  
**Baseline date:** 2026-12-17  
**Last updated:** 2026-12-19  
**Owner:** Eric  
**Repository:** `EricOsas/edgeos`  
**Purpose:** the single product-level definition of the entire EdgeOS site: what it is, what it currently contains, what each surface owns, the complete planned capability set, how the systems connect, and the evidence required to move a capability from planned to implemented.

This is not just a roadmap or a list of new ideas. It covers the existing site, accepted product decisions, partial implementations, outstanding requirements and future capabilities. New planned capabilities are added here before implementation. As work is completed and verified, this register is updated to reflect the actual site state.

**Companion authority:** [Historical Validation SOP v2.4](https://github.com/EricOsas/Portfolio-Research/blob/main/research-standard/VALIDATION-SOP-v2.4.md) is on Portfolio-Research `main` via PR #4 merge commit [`36f6603`](https://github.com/EricOsas/Portfolio-Research/commit/36f6603f67b3296020b6a9b5c16d658b95c8cd88). [Live Validation and Maintenance v1.0](https://github.com/EricOsas/Portfolio-Research/blob/main/research-standard/LIVE-VALIDATION-AND-MAINTENANCE-v1.0.md) and its [runlog template](https://github.com/EricOsas/Portfolio-Research/blob/main/research-standard/LIVE-RUNLOG-TEMPLATE-v1.0.md) are on `main` via PR #5 merge commit [`09fe94e`](https://github.com/EricOsas/Portfolio-Research/commit/09fe94ee63f2e9498c92962831bb5e0f9cdf4ce2). README numbering correction PR #7 merged as [`8636247`](https://github.com/EricOsas/Portfolio-Research/commit/86362477d4eaab377e362627125c10c879aa2b92). These standards define reusable research and post-backtest operating methodology. This document defines how EdgeOS presents, orchestrates, stores, protects and consumes that methodology. The separate build-workflow trigger change merged in PR #6 as [`0a004e3`](https://github.com/EricOsas/Portfolio-Research/commit/0a004e3b44c808d924613032a638edc2df6ce6ce); it narrows expensive report rebuilds to declared engine inputs and retains manual `workflow_dispatch`.

---

## 1. Authority, scope and document roles

### 1.1 What this document owns

This is the master definition of the EdgeOS product. It owns:
- whole-site information architecture and module responsibilities;
- the complete capability inventory, including implemented and planned features;
- relationships between UI surfaces, AI workflows, Python engines, data services, accounts, books and deployment records;
- cross-module contracts and required provenance;
- product-level status, dependencies, ownership and acceptance criteria;
- EdgeOS-specific on-site/local actions and orchestration that are outside the two reusable validation standards;
- the current product baseline and forward implementation sequence.

A feature does not become part of EdgeOS merely because it appears in a reference product, an agent suggestion or an issue. The owner must approve its place in this specification or explicitly authorize the scoped work.

### 1.2 What the companion documents own

| Document | Authority | Does not own |
|---|---|---|
| Historical Validation SOP v2.4 | Strategy hypothesis specification, data eligibility, trials, historical gates, IS/OOS/HOLDOUT separation, statistical selection, strategy risk, book simulation and platform parity | EdgeOS page layout, authentication, website permissions, VPS control or deployment automation |
| Live Validation and Maintenance v1.0 | Demo/forward/live evidence, exact deployment identity, daily reconciliation, weekly replay, runtime health, live ranking evidence, account/firm maintenance, incident and retirement procedure | Historical pass thresholds, site architecture or permission to control accounts |
| This EdgeOS Master Site Specification | Whole-site product, UI, AI/Python capability definitions, data/service contracts, user flows, local/on-site actions, security boundaries and product status | Rewriting the two companion standards or claiming unbuilt functionality exists |
| EdgeOS issues/backlogs | Executable work packages, dependencies, owners, approval gates and acceptance tests | The full product definition |
| EdgeOS Product Change Journal | Append-only implementation/review history with exact evidence and status transitions | Replacing the current capability register or deleting old decisions |
| EdgeOS admin/user-report journal | User feedback, reported defects, corrections and traceability | Duplicating the feature architecture |

When the same subject appears in more than one document, keep one clear authority. This master spec links to the historical/live standards rather than copying their thresholds and detailed procedures.

### 1.3 Status vocabulary

Each capability has both an implementation state and an acceptance state. Do not compress them.

| State | Meaning |
|---|---|
| `SHIPPED — VERIFIED` | Exact behavior exists and its applicable automated/manual/release evidence is recorded. |
| `SHIPPED — AWAITING OWNER VERIFICATION` | Implementation and engineering evidence exist, but Eric has not accepted the delivered user-facing behavior. |
| `PARTIAL` | A real subset exists; the missing behavior is stated. |
| `PLANNED` | Product requirement/design exists; capability is not implemented. |
| `BLOCKED` | A named prerequisite, authorization or external gate prevents the next stage. |
| `UNVERIFIED` | An agent/user report exists but the capability or claim has not been independently checked. |
| `REJECTED / SUPERSEDED` | The proposal is not the current target. Keep the decision history; do not silently revive it. |
| `RETIRED` | Previously shipped capability is intentionally removed or replaced. Preserve migration and rollback evidence. |

A Git commit, local test, issue closure, deployment, screenshot or agent report is not automatically owner acceptance. Record what each piece of evidence proves.

### 1.4 Update rule

Whenever an implementation batch completes:
1. Update the relevant capability row(s) here.
2. Record implementation state and owner-acceptance state separately.
3. Add a dated journal entry with stable IDs, scope, commit/PR, CI/test results, desktop/phone evidence, deployment/release evidence and remaining gaps.
4. Update linked issue/backlog state without deleting historical decisions.
5. Update dependencies and implementation sequence if the work changed them.
6. Do not claim live-site completion from local-only evidence.

New capabilities first enter this register as `PLANNED` with a stable ID, purpose, data/engine dependency, acceptance criteria and authority boundary. They then receive a linked issue. Existing features do not need duplicate issues just because their description is expanded here.

---

## 2. Product purpose and governing principles

EdgeOS is a systematic trading research, strategy intelligence, portfolio/book analysis and read-only trading operations platform. It should connect the lifecycle from hypothesis to evidence to strategy library to account/deployment monitoring without presenting different kinds of evidence as though they were the same thing.

The site must help the owner answer:
- What strategies and platform implementations exist?
- What exactly does each strategy do, and which version/configuration is being discussed?
- What data and assumptions support each result?
- Is the result historical, OOS, holdout, simulated-forward, demo or actual broker execution?
- How stable is the system, how does it behave under risk and what uncertainty remains?
- Which strategies complement one another in a particular account/book?
- Which account or prop product can support the proposed book under verified rules?
- What is running now, what changed, what is stale or divergent, and what needs human review?
- What can AI explain or propose, what can Python calculate deterministically, and what requires owner approval?

### 2.1 Non-negotiable product principles

1. **No invented evidence.** No fabricated bars, trades, fills, equity, balances, account records, metrics, Monte Carlo paths or validation status.
2. **One identity chain.** Strategy, implementation, version, configuration, run, dataset, deployment and account identities must remain explicit.
3. **Two ledgers.** Research/engine records and actual account/execution records stay separate. Link them only when matching evidence supports it.
4. **One analytical engine contract.** Library, Research, Portfolio, Prop Firm and Monitor must consume the same deterministic result and run identities. No page-local competing math.
5. **AI does not calculate authoritative metrics.** AI invokes approved deterministic tools, cites their outputs and explains them. It cannot invent numeric claims or alter the engine to improve a result.
6. **Human thesis and promotion gates.** AI may generate hypotheses, MODEL proposals and code candidates; the owner approves the thesis, research scope and any consequential promotion.
7. **Historical protection.** Search/IS, OOS and HOLDOUT protections come from SOP v2.4. Never tune against OOS/HOLDOUT or use live profit to reopen them.
8. **Live is read-only in EdgeOS.** No direct live order placement, modification or closing. No autonomous terminal restarts, EA attachment, input changes, deployment, flattening or capital movement.
9. **Source identity matters.** Futures, broker CFDs, different brokers and data revisions are not silently interchangeable.
10. **Missing data stays visible.** `UNAVAILABLE`, `PARTIAL`, `STALE`, `UNMATCHED`, `INSUFFICIENT`, `UNRESOLVED` and `BLOCKED` are real outcomes, not errors to hide.
11. **Portfolio logic is joint.** Book risk uses same-account time-aligned outcomes and the Stage 5b joint calendar-day method, not sums of standalone Monte Carlo probabilities.
12. **Simple site, deep evidence.** Keep the public-facing structure understandable. Put complex analysis behind clear progressive disclosure, not a confusing collection of disconnected dashboards.
13. **Reference-neutral product identity.** The shipped site, visible help, production assets, runtime code/comments/identifiers and generated user-facing text describe EdgeOS in its own terms. Do not name external inspiration products, reproduce their branding or imply affiliation. Historical source provenance may remain in private, non-shipping research records where required; it must not leak into the product bundle or UI.

---

## 3. Whole-site information architecture

### 3.1 Product navigation and ownership

| Surface | Product responsibility | Account required? | Current recorded state |
|---|---|---:|---|
| **Overview** | Portfolio-level daily observations, high-level strategy monitoring, selection, period and measurement scope, intelligence/event context | No for research; yes for actual account scope | Existing route/chart/selection partially implemented; broader dynamic monitor and multi-scope contract remain open |
| **Strategy Monitor** | Compact operational view of strategies, platforms, accounts, deployments, evidence state and attention items | Only for Account/Execution mode | A selected-strategy Overview subset exists; full three-mode monitor remains planned/partial |
| **Strategy Library** | Canonical catalogue of strategies, platform implementations, versions, configs, research runs and deep analytical detail | No | Gallery/profile/detail exists partially; deeper data-backed tabs remain incomplete |
| **Research** | Strategy hypothesis workspace, research cases, datasets, reproducible Python runs, validation and experiment history | No | Local case/result/conversation slice exists; full engine, uploads, run store and optimizer remain planned |
| **Builder / AI Workbench** | Thesis critique, evidence-grounded research assistant, strategy specification, variable construction, tool orchestration and code generation | No; private source access requires authorization | Narrow AI thesis endpoint and some UI/context scaffolding exist; full workbench/agent orchestration is planned |
| **Portfolio** | Parent space for standard accounts and optional prop-firm books, book sorting/building, joint risk and allocation comparison | No for hypothetical books; yes for actual accounts | Page shell/ownership decision exists; complete book analytics and allocation engine remain planned |
| **Accounts** | Child workspace under Portfolio for read-only connected/imported accounts, account history, open exposure, reconciliation and deployments | Yes | Static/private data and account shell exist in limited form; authenticated account experience is incomplete/blocked |
| **Prop Firm** | Firm/product rule registry, account-specific challenge/funded/payout state models and book fit | No for hypothetical simulation; yes for actual account monitoring | Legacy route resolves into Portfolio; product simulator/rules registry not complete |
| **Settings** | Display units/currency, timezone, preferences, data/source settings, approved AI provider/model and account/integration settings | Depends on setting | Existing display controls/settings shell; data uploads, private connections and advanced controls remain planned |
| **Strategy OHLC workspace** | Optional historical market-price exploration with source-aware charts and indicators | No | Separate chart concept remains planned/deferred; not a trading terminal |
| **Local/on-site runner** | Approved local data preparation, Python research, native compile/parity probes and artifact handoff | Depends on local permissions | Design only; it is not a live execution bridge |

Ownership corrections:
- **Portfolio owns Accounts and optional prop-firm books.** Accounts is a child of Portfolio, not a competing top-level portfolio system.
- The legacy `Prop Firm` route remains a compatibility path into the Portfolio area. It must not create a second independent account/book model.
- Research is the AI-linked research workspace; Portfolio is the parent for account portfolios and modeled prop books. Portfolio overview redesign remains later work.
- Strategy Monitor is a compact view into the Strategy Library and account/deployment records, not a second Library.
- Strategy Library is research-first and must work without an account connection.

### 3.2 Three distinct chart surfaces

| Chart | Owns | Data |
|---|---|---|
| **Overview equity** | Daily portfolio/strategy/account observations; selection and period scope | Daily research observations or account snapshots, selected explicitly |
| **Strategy detail price chart** | Historical OHLC with exact run-linked strategy overlays and entry/exit events | Exact dataset revision, implementation/version/config, execution model and stored run events |
| **Standalone market chart** | Independent market-price exploration, if later approved | Source-aware OHLC series and indicators; no strategy fills or trading controls unless separately specified |

Never use a trade-index curve as a substitute for a candle chart. Never reconstruct trade markers independently when the run event ledger is missing.

---

## 4. Canonical identity and data architecture

### 4.1 Research identity

`Strategy → Implementation → Version → Config/Parameter Set → Research Run → Dataset Revision → Generated Trades/Results`

- A strategy is the canonical hypothesis/mechanism.
- An implementation is a platform-specific realization: Python, MT5, NT8 or another explicitly named target.
- A version is immutable code/logic identity.
- A config is a named parameter set and settings hash; it is not a code version.
- A run is an immutable execution with manifest, seed, engine build, data, costs and outputs.
- A dataset revision is a versioned source/coverage/time/contract record.

**MODEL and RUNLOG control**
- Each completed MODEL is the private, versioned specification for one canonical strategy and one exact implementation/version. It records the hypothesis/falsification, instrument and clock, decision and exit rules, execution constraints, native sizing, intentional design properties, tunables, forbidden behaviors and relevant research assumptions. A shared MODEL must not hide differences between Python, MT5, NT8 or different instruments.
- The MODEL revision/hash is pinned into every run manifest. A MODEL/specification change and a strategy-code change are reviewed and committed separately; never change both in the same change set.
- Completed MODEL instances, proprietary rules/source, set files, binaries, private tester exports and account records remain in the approved private strategy store. Generic blank templates may live in the standards repository; private strategy instances must not enter public artifacts or browser assets.
- The human RUNLOG is append-only and indexes runs. The machine-readable immutable run manifest is the full reproduction record: identity, input hashes, settings, seed, metrics, warnings, verdict and artifact hashes. A run without both its required manifest and RUNLOG entry is not an accepted validation run.
- A book manifest references every sleeve's own Strategy/Implementation/Version/Config/Feed/Run identity, plus the account/firm rule revision, contract economics, allocation grid and solver version. Never describe a book as one blended feed or one strategy verdict.
- Trades and analytics derive from the run, not from the display layer.

### 4.2 Execution identity

`Strategy → Implementation → Version → Config → Deployment → Terminal → Account → Orders/Deals → Reconciliation`

- A deployment binds a specific implementation/version/config to an account over a recorded interval.
- An execution references an account and deployment only where its identifiers support the mapping.
- A strategy name, symbol, direction, size, P&L, chart position or visual similarity is not ownership proof.
- Actual account totals remain account totals. Unmatched executions stay visible and are excluded from strategy-specific curves until resolved.
- A deployment update creates a new deployment revision, preserving what ran before.

### 4.3 Separate ledgers

**Research/engine ledger**
- Historical backtests, walk-forward folds, OOS, HOLDOUT, Monte Carlo, Python live-forward signals and modeled books.
- Exact source, feed, coverage, version, config, costs, session and engine identity.
- Simulated trade events and analytics.

**Execution/account ledger**
- Actual broker/terminal fills, orders, deals, positions, balance/equity observations, costs, external cash flows, imports and reconciliation.
- Account, broker/server, terminal and deployment identity.
- Source completeness, timestamps and attribution decisions.

Allowed links:
- Exact research run to exact platform parity run.
- Exact strategy implementation/version/config to a deployment.
- Exact deployment to actual broker order/deal records.
- Research baseline to matched actual forward sample where source, instrument, session, units and execution scope are compatible.

Forbidden:
- Filling missing actual trades from a backtest.
- Treating Myfxbook account snapshots as a complete trade ledger.
- Adding CFD and futures P&L as if their contracts and currencies were identical.
- Merging Search, OOS and HOLDOUT into one selection sample.
- Pooling demo-forward and live execution as one sample.

### 4.4 Market-data source policy

| Data type | Role | Product rule |
|---|---|---|
| CME futures via NT8 connected provider | Primary futures research/validation source | NT8 is the acquisition platform; actual provider, contract, expiry, roll, session and hash are recorded |
| Broker-specific MT5 CFD history (first IC Markets benchmark) | MT5 research and broker-specific parity | Separate feed identity per broker/server/symbol; an MT5 CFD is not CME futures |
| Dukascopy | Approved forward/reference role under current SOP | No historical backtest or silent splice into IC Markets/CME history; use only the approved live-forward cadence and label |
| Other sources | Explicitly evaluated per asset and purpose | Never silently promote a source to canonical |

Data rules:
- OHLC first; tick data is not an initial dependency.
- Preserve raw bytes and hashes; standardization creates a new revision.
- One active source owns each platform/instrument interval.
- Exact interval replacement is atomic, reversible and idempotent. Identical uploads are no-ops.
- Missing selected-type coverage blocks a run; no silent fallback from tick to OHLC or from one broker to another.
- Multi-source display is permitted only when each source remains visually and semantically distinct; it is not a merged dataset.
- Each chart and report identifies provider, broker/server, instrument, timeframe, timezone, session, timestamp semantics and latest observation.

### 4.5 Shared metric/query contract

A single validated analytical scope contains:
- ledger (`RESEARCH` or `EXECUTION`);
- source/feed and dataset revision;
- instrument and platform;
- strategy/implementation/version/config;
- run or deployment/account;
- timeframe, date interval and timezone/session;
- cost model, currency and capital/risk basis;
- coverage, freshness and status;
- unit (`CURRENCY`, `R`, `%`, points/contracts only where explicitly supported).

The curve, KPI cards, trade list, charts, drill-down and exports must share the same scope/query identity. If a requested aggregation is incompatible, EdgeOS explains why and refuses it.

Currency conversion needs a declared FX source, rate timestamp and conversion method. R needs a verified risk basis per trade or a declared compatible convention. Percentage needs a capital denominator and external cash-flow treatment. No conversion is guessed from notional exposure or a current balance snapshot.

---

## 5. Strategy Library and Strategy Monitor

### 5.1 Strategy catalogue

The Library is the canonical strategy catalogue:
- searchable and sortable strategy cards;
- platform-specific implementations and explicit variant relationships;
- stable IDs, version and configuration history;
- source reference and evidence provenance;
- strategy thesis, mechanism, instrument and session;
- read-only parameters and the basis/source for each parameter;
- tags, categories and lifecycle state;
- owned strategy records separated from public/reference listings;
- related research cases, runs, reports, trades and deployments.

Do not treat a free-text `variant` label as a canonical entity. Do not imply that marketplace comments, reviews, purchases, performance testimonials or member activity exist unless genuine source records support them.

### 5.2 Strategy detail structure

The intended deep detail is a progressive, provenance-first page:
1. Header: name, platform/implementation, exact version and current validation/evidence status.
2. Mechanism-first summary and source-backed strategy definition.
3. Instrument/base asset metadata in its own section, without repeating it in the header.
4. Read-only parameters and input provenance.
5. A single strategy detail surface with the five analytical areas:
   - **Results**
   - **Chart**
   - **Trades**
   - **Risk**
   - **Prop Firm**
6. Version/config/run history and evidence links around the analytical view.
7. Optional deployment/account context; the account is not a prerequisite for the Library.

The five-tab hierarchy is an intended product structure. A tab must not display fake completeness if its underlying data or engine output is unavailable.

### 5.3 Results capabilities

Target Results content:
- summary metric grid: net/gross P&L, expectancy, PF, trade and active-day counts, average trade, win/loss, drawdown and return ratios;
- equity and drawdown chart with a shared basis selector where supported;
- drawdown episodes ranked by depth/duration/recovery;
- period P&L by hour/day/week/month/year/weekday where time basis and sample are valid;
- monthly net-return matrix with explicit no-trade, zero and incomplete cells;
- trade-return histogram and win/loss distribution;
- MAE/MFE and MFE capture where intratrade source bars exist;
- exit-reason and trade-duration diagnostics;
- alpha/beta and benchmark comparisons only with a genuine compatible benchmark;
- bootstrap confidence intervals and regime breakdown only when the input data supports them;
- separate cost layers: gross, base after-cost and 2x scalable-cost view;
- separate Search/IS, OOS and HOLDOUT blocks and warnings.

Every metric carries units, sample count, period, source, run ID and limitations. SQN uses a valid per-trade `R_trade` series only; ROI needs a predeclared capital denominator. No R or capital basis is invented.

### 5.4 Trades capabilities

- Full paged/sortable completed-trade ledger where available.
- Exact entry/exit time, direction, price, volume, costs, reason and P&L where exported.
- Stable trade/event identifiers and link to the run/implementation/config.
- Trade selection drives the corresponding chart detail and row highlight.
- Preserve MT5 source events separately from completed round trips where pairings are unavailable.
- Partial fills and order/deal relationships are preserved.
- Unmatched trades remain visible in an attribution worklist.
- If only daily aggregates exist, trade-level distribution/streak/MAE/MFE fields remain unavailable.

### 5.5 Strategy price chart

- Candlestick OHLC with pan, zoom, crosshair, fit and fullscreen.
- Timeframe and session controls with exact coverage disclosure.
- Exact recorded historical entry/exit markers and trade detail on selection.
- Strategy-specific overlays only: OR levels, FVGs, zones, stops, targets, support/resistance or any other elements actually defined by the strategy.
- Visual distinction between recorded execution events and explanatory annotations.
- Same dataset revision, strategy version, parameter/config, execution model and run event ledger as Results/Trades.
- If an event or bar is missing, show the gap. Never independently reconstruct an approximate signal or marker.

### 5.6 Risk tab

Risk content consumes SOP v2.4 Stage 5 outputs:
- drawdown and return distributions;
- tail-loss and losing-streak distributions;
- DD percentiles, DD95* and uncertainty;
- block-bootstrap path fan/bands and path summaries;
- separate trade-order permutation/sequence sensitivity;
- historical vs modeled drawdown;
- 63/126-day rolling diagnostics against a frozen baseline where eligible;
- MAE/MFE, trade duration, exits and bucket confidence intervals where data exists;
- risk limitations and evidence class.

The Risk tab must not call a browser-side random shuffle “Monte Carlo” when it is only a sequence permutation. The initial local client-only sequence-stress slice is not the full Stage 5 engine.

### 5.7 Prop Firm tab

- Exact firm/product/account-type selector and dated rules.
- Rule source/provenance, effective date and verification state.
- Strategy sizing and legal lot/contract constraints.
- Challenge/funded phase state machine and drawdown/reset behavior.
- Monte Carlo pass/payout/ruin analysis using the rule-accurate joint book methods.
- Challenge equity paths and historical attempt timeline.
- Failure reasons and probability breakdowns.
- Historical pass-rate evidence and account-specific fit.
- Clear `UNVERIFIED`, `INSUFFICIENT`, `LIMITED` and `NOT APPLICABLE` states.

A pass-rate estimate is not a firm guarantee and never certifies actual account compliance.

### 5.8 Current Library/Monitor status

| Capability | Status at baseline | Missing/limit |
|---|---|---|
| Strategy cards, search/sort and exact platform selection | `PARTIAL / IMPLEMENTED` | Canonical version/config lineage and full owned-record distinction remain incomplete |
| Source-grounded mechanism profiles and read-only parameters | `PARTIAL` | Full source/version/run mapping not available for every record |
| Overview selected-strategy/platform scope | `SHIPPED — AWAITING OWNER VERIFICATION` in recorded D-31 evidence | Broader query contract and live account scopes remain unbuilt |
| Results | `PARTIAL` | A prior Results presentation batch is recorded in the repository; other diagnostics need source/engine coverage and owner acceptance |
| Chart | `PARTIAL / PLANNED` | Equity curve exists; exact OHLC chart and run-bound event overlay remain planned |
| Trades | `PARTIAL` | Trade rows exist only for supported strategies and platforms; several ledgers remain empty or event-only |
| Risk | `PARTIAL` | Current main has seeded client-only sequence stress. An unmerged RoboQuant branch adds advanced metrics and a second client-side IID resampling model, but it does not implement SOP v2.4 Stage 5 block bootstrap and is not accepted. |
| Prop Firm | `PLANNED` | Rule registry, full simulation and historical challenge timeline not complete |
| Deployment/account context in Library | `PLANNED` | Depends on canonical identity and execution attribution |

**Unmerged strategy-detail candidate — `feat/roboquant-port-v2` (2026-12-19):** the five Strategy Detail tab labels already exist in the current product, but this branch's refreshed Results panels and additional Chart/Risk content/interactions are not present on `main` or the live site. Chart plots completed-trade net P&L at exported exit timestamps; without OHLC source bars it explicitly cannot render price candles, price markers or contract-roll history. The branch Risk prototype exposes useful presentation ideas, but its per-trade with-replacement bootstrap and without-replacement reshuffle are not the required SOP v2.4 Stage 5 dependence-preserving 5/10/20-trade block bootstrap plus 10,000 order permutations. Its branch journal records browser tests, but the referenced self-check/evidence files are not included in the branch's tracked change set. Do not merge or accept it over the active Agent B implementation; first reconcile requirements, calculation ownership and reproducible evidence.

---

## 6. Overview, Strategy Monitor and portfolio views

### 6.1 Overview curve

The Overview curve is a daily observation view. Its controls are:
- date/time range;
- measurement: currency, R or percentage where a valid basis exists;
- display currency where FX provenance exists;
- data scope: historical research or actual accounts/execution;
- platform, strategy, account and deployment filters as compatible with the selected ledger.

The curve, period changes, KPI cards, Monitor selection and matching trade list must share the same filtered scope. The selection must not discard the selected period when the user opens and returns from a strategy detail.

### 6.2 Strategy Monitor modes

The compact Monitor has three primary modes:

**Research**
- available strategies/runs, platform/instrument, data coverage and historical validation state;
- select one or more compatible strategies;
- maintain independent curves for comparison;
- open exact Library strategy on selection;
- no account required.

**Account / Execution**
- accounts, deployments and real imported observations;
- account totals remain account totals;
- matched strategy activity is shown separately;
- unmatched activity remains visible;
- no backtest fills an actual-history gap.

**Strategy Comparison**
- two or more selected research strategies/runs;
- separate equity curves and comparable metrics;
- identical account mapping is not required for historical research comparison;
- incompatible units/coverage disable the affected comparison with a reason.

Forward testing is a separate, stricter comparison because it requires compatible implementation, execution, platform, feed and account/deployment mapping.

### 6.2.1 Account-specific live candidate selection — LIVE-01

This is the operator-facing selection workflow for a named account or hypothetical account scenario. It operationalizes the Live Validation and Maintenance standard; it does not invent a second ranking formula, health model or risk engine.

- Start with an exact account/product, account size and currency, platform/broker where relevant, and a distinct phase such as evaluation or funded. Use the effective, source-verified rule version for that exact product and phase.
- Candidate strategies originate from the owner (created/imported) or are generated by EdgeOS AI. The owner may select a Library set or saved research group for a particular analysis, but every strategy remains an individually identified research candidate. EdgeOS analyzes, compares and ranks candidates only on compatible evidence, validation state, execution quality, health, risk and declared account/book constraints. There is no community submission contest, monthly winner/award, popularity vote or competition-based eligibility mechanism.
- Show independent dimensions rather than one blended badge: historical validation, OOS evidence, implementation parity, demo/forward status, reconciled live performance, operational/runtime health, account/prop suitability and contribution to the selected joint book.
- For each live sample, show the selected 100/200 completed-trade window, actual sample count, date span, exact deployment/version/config, source coverage, costs and reconciliation status. A calendar-day view is a separate view, never silently substituted for a trade-count window.
- FORM exposes exactly two controls from the governing standards: `Window 100/200` (default 100 completed trades) and `Source Historical/Live`. Keep FORM's rolling analytics separate from research validation verdicts, strategy ranking, PROP/account fit and operational state.
- Where supported by the existing frozen reference distribution, compare the observed live rolling statistic and drawdown with its expected distribution. Keep the reference sample and live sample distinct; display method, horizon, percentile/interval, seed, sample sufficiency and calibration limitations. Do not copy fixed horizons or percentile cutoffs from an external demonstration into policy.
- Use existing lifecycle states such as `LIVE-ELIGIBLE`, `LIVE-STABLE`, `WATCH`, `RESTRICTED`, `PAUSED`, `RECOVERY` and `INSUFFICIENT`, plus precise unranked reasons. A warning is a review trigger, not proof of alpha decay; no single percentile automatically suspends a strategy.
- Compute account-specific legal sizing, combined exposure, breach/payout scenarios and marginal book contribution through the existing Stage 5b joint-book solver and verified product rules. Evaluation and funded phases remain separate. Do not sum standalone strategy probabilities or assign a size using a generic account ladder.
- Present an ordered shortlist only within a declared account, phase, instrument, evidence lane and objective. Show why every candidate is included, excluded, restricted or unranked. Preserve alternatives and uncertainty; a top rank is not a universal winner.
- Distinguish a hypothetical account-fit candidate from an actually `LIVE-ELIGIBLE` deployment. Actual live deployment still requires the exact historical, parity, forward, account and owner-authorization gates in the Live Validation and Maintenance standard.
- The output is a recommendation and review surface. The owner selects and configures strategies in the native platform. EdgeOS does not enable/disable an EA, attach a strategy, change sizing, submit orders or automatically alter a running account.

### 6.3 Portfolio overview

Portfolio is the parent of standard Accounts and Prop Firm Books. Target capabilities:
- multiple named books and account groupings;
- combined account equity and realized/unrealized P&L where source coverage supports it;
- combined book risk and drawdown under the true joint-day model;
- strategy sleeve contribution, overlap, correlation and concentration;
- standard account vs prop account views;
- book selection, compare, sort, create, duplicate-as-scenario, archive and maintain;
- explicit allocation and sizing decisions with constraints;
- account/deployment mapping;
- rule-aware prop books and payout scenarios;
- history of book composition and risk revisions.

### 6.3.1 Deployment Book Analytics — BOOK-01

This is a planned Portfolio capability, not a second validation engine or a separate risk methodology. The candidate `feat/analytics-handout` branch is an early prototype/reference only; it is not accepted implementation.

A Book is a versioned composition of sleeves. Each sleeve retains its exact Strategy ID, Implementation ID, Version, Config, Run or Deployment ID, feed/dataset revision, native sizing method, execution contract, cost basis, currency and declared trading-day boundary. Save book composition, allocation/overlay and account/firm rule revisions independently. A changed sleeve, allocation, instrument/contract, account constraint or rule revision creates a new book revision and triggers the applicable Stage 5b review; it does not rewrite the strategy's historical verdict.

Keep three evidence views distinct:
- **Research book:** hypothetical combination of qualifying frozen research sleeves. It does not imply a real account or live deployment.
- **Forward/demo book:** combined forward observations from the declared demo/simulation lane. It is not actual broker execution.
- **Actual account book:** reconciled, attributed broker/prop observations for one exact account. It requires the private account and attribution controls owned by DATA-01, INF-01 and INT-01. Do not combine separate accounts into one firm's drawdown calculation.

The analytics view should expose, where inputs genuinely support them: joint daily net P&L/equity and drawdown; return-to-drawdown; worst daily loss and expected shortfall; sleeve contribution; concurrent exposure/overlap; concentration; correlation on aligned, comparable daily series; marginal risk contribution; and binding constraints. Every figure carries its scope, units, denominator, period, source/evidence lane, costs and data coverage. Correlation is unavailable where dates, trading-day boundaries, currencies or evidence lanes cannot be reconciled. Do not infer missing R or capital denominators, FX rates, actual account balances or attribution.

**Stage 5b owns sizing and joint simulation.** Reuse Validation SOP v2.4 §13 exactly: actual account/firm constraints and native sleeve sizing; joint calendar-day series; dependent 5/10/20-day blocks; the prescribed 5,000 joint paths over 252 trading days; 500 outer joint-block samples for DD95* uncertainty; deterministic manifest-derived seed; legal contract increments, margin and product rules; and the documented feasibility/objective/tie-break sequence. A legal size that exceeds an owner-stated standard-account risk ceiling is not rounded up to force a result: skip that candidate and retain its exclusion reason. For prop products, use the exact verified hard constraints and legal increments; a simulated working reserve never authorizes breaching a hard rule. If no candidate is feasible, return no feasible allocation rather than a risk-budget breach.

Do not generate a portfolio claim by combining independent per-strategy Monte Carlo paths. A small or incomplete source sample remains limited/unavailable; more paths do not manufacture evidence.

The live book view must reuse Live Validation and Maintenance v1.0 §§2, 10 and 12: independent historical, parity, forward, broker-recorded and operational/account evidence; exact account rules; book maintenance triggers; weekly review and monthly cadence. EdgeOS remains a read-only monitoring/review surface. It does not place orders, change sizing, enable/disable a sleeve, alter a terminal or mutate an account.

A book handout/export is a presentation of an immutable Book/Run/Deployment result. It carries book revision, sleeve identities, data/rule revisions, horizon, assumptions, sample, cost basis and limitations. It is not an independent source of truth.

Research books and hypothetical allocations do not require an account. Actual account views require authenticated account data. Do not sum multiple accounts and present the result as one firm's drawdown.

### 6.4 Book ranking and sorting

Books can be sorted by a declared objective:
- expected net return;
- return-to-drawdown;
- DD95*/tail loss;
- breach probability;
- probability/time to first payout for a verified prop product;
- margin use;
- concentration and marginal risk contribution;
- data quality/coverage and evidence maturity.

Each sort must name the sample, horizon, cost basis, risk model and binding constraints. Do not use a hidden generic conservative/normal/aggressive risk profile. No single strategy score is a substitute for the joint book solver.

### 6.5 Current Overview/Portfolio state

| Capability | Status | Limit |
|---|---|---|
| Daily equity curve and all-strategy aggregate | `IMPLEMENTED — PARTIAL` | Existing aggregates are source/export-derived and not a full account/strategy ledger |
| Single strategy/platform Monitor selection | `SHIPPED — AWAITING OWNER VERIFICATION` | Full Research/Account/Comparison modes remain incomplete |
| Currency/R/% display controls | `PARTIAL / AWAITING VERIFICATION` | R and % require exact denominators; FX conversion needs provenance |
| Multi-account and deployment scope | `PLANNED / BLOCKED` | DATA-01, INF-01 and INT-01 dependencies |
| Joint Portfolio analytics and book builder | `PLANNED` | Depends on Python engine, execution ledger, rule registry and Stage 5b |
| Deployment Book Analytics (BOOK-01) | `PLANNED — SPEC RECONCILIATION` | Candidate prototype is not accepted; requires ENG-01, DATA-01, PORT-01, RPT-01 and exact Stage 5b/Live Validation reuse |
| Prop Firm Books | `PARTIAL SHELL / PLANNED ENGINE` | Rules and simulator incomplete |
| Economic calendar/Overview intelligence | `PLANNED` | OVW-01 source/freshness requirements remain open |

---

## 7. Research workspace and Python engine

### 7.1 Research workspace

Research is the controlled workbench for strategy hypotheses and reproducible experiments:
- local research case folders;
- exact selected Library strategy/implementation/version context;
- linked conversation, evidence and research draft;
- dataset selection and data-readiness summary;
- MODEL and variable construction;
- named parameter configs and presets;
- run submission/history/status;
- results linked to immutable run records;
- research journal, rejected hypotheses and next tests;
- saved artifacts and export references.

The currently recorded case-folder slice organizes metadata, result references and conversations; it is not a complete upload filesystem, persistent job store or real backtesting engine.

### 7.2 Python engine architecture

Python is the reference research implementation. Heavy analytics and simulations run in a deterministic offline/local engine or approved compute runner. The Worker should be thin: authentication, orchestration, job/result access and precomputed artifact delivery. It should not run thousands of heavy paths in a request handler.

The engine must expose one versioned contract to Research, Library, Risk, Portfolio, Prop Firm and AI. A single Run ID produces the same numbers on every surface.

### 7.3 Core engine capabilities

| Engine family | Required capability |
|---|---|
| Data adapters | Load validated OHLC first; identify futures/CFD/FX source, instrument, contract, timeframe, price basis, clock, session, rollover and coverage |
| Causal replay | Deterministic event order, no lookahead, explicit signal timing, order semantics, gap behavior and intrabar ambiguity |
| Execution model | Bid/ask, spread, commission, slippage, swap/funding, exchange fees, order types, partial fills and cost revision |
| Risk/sizing | Strategy-native sizing, fixed/variable lots, fixed cash/balance/percentage, stop/range/volatility formulas and legal increments |
| Backtest | Immutable run, trade ledger, daily series, equity, drawdown, metrics and source manifest |
| Research validation | SOP stage runner, gates, known-good/bad fixtures, verdicts, N_trials and protected eras |
| Robustness/optimizer | Declared ranges/steps, bounded search budget, grid/advanced search, objective and exclusion reasons |
| Walk-forward | Anchored/rolling training folds, per-fold selection, test results and selected production configuration |
| Statistics | DSR, PBO/CSCV, Hansen SPA, Newey-West/HAC, dependence-aware intervals and parameter stability |
| Risk simulation | Stage 5 block bootstrap, outer DD95* uncertainty, trade-order permutations, percentiles and streak/recovery diagnostics |
| Book solver | Stage 5b joint calendar-day sleeve simulation, constraints, legal sizing, objective, deterministic constrained search and marginal risk |
| Prop simulator | Versioned product-specific rule state machines, evaluation/funded transitions, drawdown/reset, consistency and payout states |
| Forward signals | Idempotent signal generation as fresh validated bars arrive; separate simulated signal ledger from broker execution |
| Reports | Deterministic report payloads, compressed distribution summaries and provenance artifacts |
| Parity | Python reference vs native platform at named evidence levels; named residual classes and exact diffs |

### 7.4 Optimizer and research controls

- Parameters must be declared in MODEL and registered in the variable marketplace.
- The agent can autonomously propose routine stops, exits, filters, sessions, sizing, execution and management variables using reusable templates.
- **Sigma exception:** Sigma's no-stop baseline is intentional. Stop-proposal generation must exclude Sigma; do not add or propose a stop while evaluating its unchanged baseline.
- Missing variable families can be added with stable IDs, semantics, applicability, units, defaults, candidate ranges, dependencies, interactions, data requirements, evidence and maturity status.
- Variable expansion is additive. Validation gates, thresholds, trial accounting, protected periods, risk limits and owner hard constraints remain owner-controlled.
- Search spaces must be bounded and justified. No blind Cartesian-product explosion.
- Track every distinct configuration in cumulative N_trials, including discarded/failed/manual/AI/optimizer candidates.
- Separate screening, ablation, pair interactions, robustness and final evaluation.
- Never optimize on OOS/HOLDOUT. Do not re-run a consumed OOS config to shop for a better result.
- An AI-generated variant is still a research trial; its source and rationale are logged.

### 7.5 Python-to-platform portability

Target deterministic supported-subset translation:
- Python reference → MQL5 for MT5;
- Python reference → NinjaScript C# for NT8;
- native strategy → supported Python representation for research where feasible.

Keep strategy logic and platform shell separate:
- platform-free decision core receives completed bars/clock and returns declared actions;
- thin platform adapter owns native orders, clocks, protection, state, recovery and visuals;
- fills/actual events are mirrored back into a run/forward evidence contract;
- source, generated code, compiler/toolchain, native build and binary hashes are pinned.

Compilation, semantic translation and live execution are separate gates. Unsupported callbacks, order semantics or data behavior block parity instead of being approximated. No automatic compile/deploy into a live terminal.

---

## 8. Statistical analytics, Monte Carlo and strategy grading

### 8.1 Metric registry

The metric layer is centralized and versioned. At minimum it supports where data allow:
- trade count and active days;
- gross/net P&L, expectancy and profit factor;
- trade hit rate, active-day hit rate and active-month hit rate;
- average/median win and loss; average-win/average-loss ratio; break-even win rate;
- per-trade Sharpe vs daily annualized Sharpe;
- SQN on valid R_trade only;
- ROI/simple annualized ROI/CAGR/TWR with correct capital denominator;
- max drawdown, duration, recovery and top drawdown episodes;
- loss streaks, tail losses, worst day/week/month;
- exposure, time in market, overlapping positions and average/max size;
- cost contribution and break-even cost multiple;
- MAE/MFE, MFE capture, exit-reason and trade-duration metrics when exact source bars/events exist;
- daily/monthly/yearly period matrices;
- 63/126-day rolling diagnostics and confidence bands;
- alpha/beta and benchmark/regime diagnostics only with genuine compatible market data.

Unavailable metrics are `N/A` with reason. R and capital denominators are never inferred.

### 8.2 Historical validation and analytics boundaries

The Validation SOP v2.4 controls:
- Search/IS, OOS and HOLDOUT windows;
- data status/provenance and era consumption;
- stage 2, stage 3, stage 3S, stage 3X adversarial falsification, stage 6, stage 4/4b;
- Stage 5 strategy risk and Stage 5b joint book sizing;
- Stage 7 platform parity and Stage 8 forward evidence.

Stage 3X evidence includes causal-input timing audits, signal-versus-risk-overlay isolation, evidence-tiered execution realism, matched null/control experiments and regime/concentration diagnosis. EdgeOS must preserve each test's predeclared method, evidence tier, verdict and artifact identity; diagnostic controls cannot be presented as proof of an edge. The EdgeOS engine executes/records these contracts. The website presents them but does not create its own policy or silently waive gates.

### 8.3 Monte Carlo and uncertainty

Required distinct methods:
- dependence-preserving block bootstrap of trade or calendar-day outcomes as defined by SOP v2.4;
- outer bootstrap uncertainty for DD95*;
- 10,000 trade-order permutations as sequence sensitivity, not forward forecast;
- paired 20-trading-day block comparison of candidates where Stage 3S requires it;
- joint book calendar-day bootstrap for portfolio/firm breach analysis.

Never combine independent per-strategy paths to claim a portfolio result. Keep IS, OOS, HOLDOUT, demo, actual live and joint-book Monte Carlo populations separate. A 5,000-path simulation on a 20-trade live sample does not create a reliable tail estimate; sample sufficiency and source completeness remain visible.

### 8.4 Strategy rankings and grades

Maintain separate labels:
- historical validation status;
- historical research quality/rank;
- OOS evidence;
- demo-forward status;
- live strategy performance;
- operational reliability;
- account/prop suitability;
- book quality and allocation.

A high score never overrides a failed SOP gate or an account constraint. Ranking requires compatible instrument, data, units, costs, sample, sizing and evidence lane. Stale, small-sample, unmatched and incomplete strategies remain unranked with a specific reason.

The account-specific shortlist is a presentation/orchestration of these existing dimensions, not a new composite grade. Its authoritative performance and risk methods remain in the current validation standards and Stage 5b engine. The UI must expose the basis and failure reason, not conceal them behind a Good/Warning/Critical label or a single score.

### 8.5 Strategy Failure Analysis — FAIL-01

Strategy Failure Analysis is a diagnostic report for an individual owner-created or EdgeOS AI-generated strategy that underperforms, degrades, fails validation or diverges from expected behavior.

It must separate symptoms from supported causes and evaluate applicable dimensions:
- structural edge decay or thesis failure;
- regime, session, instrument or sample concentration;
- execution mismatch, including costs, spread, slippage, latency and fill behavior;
- data quality, coverage, timestamps, source and revision defects;
- risk-overlay, stop, sizing or exposure effects, isolated from the original signal logic;
- implementation, platform, compiler, configuration or parity mismatch;
- deployment, terminal, account or operational-state mismatch;
- account/prop constraints that make a strategy unsuitable despite valid research evidence;
- insufficient or conflicting evidence.

The report must bind every diagnosis to exact strategy, implementation/version, config, run, dataset/feed and immutable evidence artifacts. Show the preserved baseline, sample boundaries, cost assumptions, evidence tier, confidence/uncertainty, limitations and plausible alternative explanations. Return an explicit insufficient-evidence result rather than guessing.

Recommendations are isolated, falsifiable experiment proposals with required inputs, controls and success/failure criteria. Use the existing Validation SOP, deterministic research engine, execution evidence and live-maintenance contract; do not create a parallel validation or ranking method. Preserve frozen versions and trial accounting. Never edit, repair, optimize, replace or promote a strategy automatically. Any owner-approved change becomes a separately versioned candidate and must pass the existing gates; OOS/HOLDOUT protections remain unchanged.

All strategies are owner-created/imported or generated by EdgeOS AI and are individually available for analysis, comparison and evidence-based ranking. No community contest, monthly winner, award, popularity vote or community leaderboard is part of EdgeOS.

---

## 9. AI capabilities and Builder workflow

### 9.1 AI role

EdgeOS AI is a research assistant and workflow orchestrator, not an autonomous profit generator and not the source of truth for numeric metrics.

The AI layer should:
- read the user's stated goal and approved context;
- distinguish observed facts, source claims, owner preferences, hypotheses and unknowns;
- ask for only genuinely missing information that materially blocks safe work;
- construct a structured hypothesis and falsification statement;
- use the Research Standard's autonomous variable construction to complete the MODEL;
- identify relevant dataset, validation, optimizer and portfolio tools;
- invoke deterministic Python/analytics functions;
- explain results with direct citations to Run IDs and source evidence;
- draft a new experiment or code change separately from the currently accepted version;
- preserve conversation, case, strategy, implementation and run association;
- reject a strategy honestly when the evidence fails or is insufficient.

### 9.2 The 17 research-workbench safeguards

1. Establish a clear trading thesis before code generation.
2. Separate source facts, author interpretation, EdgeOS inference and hypotheses.
3. AI proposes; a human approves the thesis.
4. Convert approved ideas into structured strategy specifications.
5. AI cannot alter the core research engine to improve the result.
6. Protect against lookahead and data leakage.
7. Use known-good and known-bad controls for the research pipeline.
8. Use meaningful benchmarks and mechanism-preserving null models.
9. Examine candidate distributions, not only the single best run.
10. Model realistic costs, slippage and execution assumptions.
11. Separate IS, walk-forward, OOS and final HOLDOUT.
12. Preregister pass/fail criteria and falsification tests.
13. Assess statistical power and parameter stability.
14. Control multiple testing and optimization overfit.
15. Use dependence-aware bootstrap/resampling, not simplistic IID assumptions.
16. Keep source, hypothesis, experiment, result and rejected path in a research log.
17. Permit the engine/AI to reject a strategy honestly.

These are hard product requirements, not optional prompt suggestions.

### 9.3 Builder and conversation workflow

Target workflow:
1. User opens Builder with an optional exact strategy, implementation, run, account or case context.
2. AI identifies which evidence it can actually access and what remains unknown.
3. AI critiques/refines the thesis; owner approves it.
4. AI constructs the candidate MODEL and registers the proposed variable space.
5. User reviews hard constraints/preferences and approves the research plan.
   
The agent applies the fixed methodology and constants in Validation SOP v2.4. It must not ask the owner to choose metrics, thresholds, parameter grids, seeds, block sizes, optimization objectives or verdicts. Ask the owner only for facts that cannot be inferred safely (strategy intent where source evidence is ambiguous; account/book constraints when Stage 5b requires them) and explicit authorization for consequential platform testing or deployment outside the SOP. Unknowns remain explicit; they are not guessed.
6. AI invokes bounded deterministic tools; each action gets an immutable Run ID.
7. AI explains results, gaps and next experiments with source/run citations.
8. User may accept a candidate into the strategy lineage, reject it or request a new trial.
9. Saved conversations remain linked to the exact case and strategy context; reopening restores the same context.

The current thesis endpoint is a narrow critique request, not a complete Builder. No repository or private account access is implied unless an explicit, authorized tool is present.

### 9.4 AI tool system

Planned tool categories:
- strategy/catalog/source retrieval;
- dataset inventory, coverage and readiness;
- MODEL creation/check;
- deterministic backtest/replay;
- optimization and validation orchestration;
- report/metric/Monte Carlo retrieval;
- strategy comparison and book construction;
- deployment/account observation and reconciliation retrieval;
- prop-firm rule lookup and evidence fetch;
- VideoMind/video evidence extraction;
- local export/compile/parity status.

All tools:
- have explicit schemas and permission scopes;
- log input, output, tool version, source IDs and actor;
- use immutable run/artifact IDs;
- enforce user/account ownership and secret isolation;
- fail closed on missing authorization/data;
- never silently mutate a strategy, account or live terminal.

### 9.5 Numeric-claim validator

Every AI numeric claim must be supported by a deterministic result or source record with:
- Run ID / deployment / account scope;
- metric definition and units;
- input period and sample size;
- source/data revision and costs;
- confidence interval/limitations where relevant.

If the tool output is unavailable or incomplete, the AI says so. It cannot invent a ranking, pass probability, risk figure or account balance.

### 9.6 Provider, API connection and model registry

The owner-facing Settings area must expose a provider registry and model-routing controls. This is a first-class EdgeOS capability, not a hidden server allowlist.

Canonical structure:

`Provider → API Connection → Credential Pool → Provider Model → Saved Model Combo → Task Route`

- Support multiple providers and multiple API connections per provider. An API connection records its endpoint/API protocol, provider identity, supported authentication method, permitted data classes and connection health.
- A connection may hold multiple independently managed API credentials. Credentials rotate round-robin within that connection; this is a separate routing layer from choosing a model. Support per-key health, rate-limit/backoff, invalid/revoked-key quarantine, circuit breaking, manual disable/re-enable, usage accounting and safe recovery. Never expose secret values to the browser or logs.
- Discover and refresh provider models through the relevant connection where supported. Store a provider-scoped model identity, not just a display name. Identically named models from different providers remain distinct and appear under their own provider group in selectors.
- Preserve verified model metadata: context/output limits, reasoning support, tool calling, structured output, vision, streaming and other capabilities. Unknown or unsupported features remain unavailable; the router must not assume that a model supports a feature because another provider's similarly named model does.
- Provide two independently configured model combos: **Main** and **Sub / Audit**. The Main combo contains the primary model candidates. The Sub / Audit combo contains independent reviewer candidates. The exact provider-connection/model identity selected as Main cannot be selected as its own auditor. Where model lineage is known, flag or exclude the same underlying model family across different providers as non-independent unless the owner explicitly overrides the warning.
- For each combo, support `ROUND_ROBIN` across healthy selected model routes and `ORDERED_FALLBACK` through an owner-defined sequence when a route is unavailable. Unavailability includes provider outage, model removal, authentication failure, exhausted quota/rate limit, capability mismatch or circuit-open state. Routing order and fallback reason must be inspectable.
- Keep model routing, credential rotation and task suitability separate. A credential retry must not silently change the selected model; a model fallback must not silently change the task's required capability or privacy scope.
- Each request records provider, connection, model, credential alias (never the key), route decision, attempt order, latency, token/usage response, failure code and fallback result. Redact prompts and private payloads from operational logs unless a separately approved retention policy explicitly permits them.
- Provider connection controls are owner-authenticated and private. Revoke/disconnect, test connection, refresh model catalogue, edit aliases, set priority, inspect health and remove a credential without revealing its value.
- Apply per-provider data-egress rules. Account statements, credentials, private strategy source, private MODELs and other protected data are not sent to an external model unless the owner has explicitly enabled that data class for that provider and the connection's terms/security review permits it. Secrets are never prompt content.
- Free-only remains the default cost boundary. Paid endpoints, paid models, credits, usage tiers or overage must remain blocked unless the owner explicitly authorizes the provider and spend limit. No silent paid fallback.

### 9.7 Optional dual-loop verification

Dual-loop is an optional task policy, not a requirement to spend two model calls on every chat turn.

- Simple conversation, definitions, direct lookups and straightforward calculations use the selected Main model alone unless the owner explicitly requests an audit.
- When enabled, the task router sends advanced reasoning, research/validation, strategy or portfolio decisions, account/prop analysis, substantive web research, code/file changes and consequential tool workflows through a Main-plus-Sub review loop.
- The Main model first produces a task plan, claims/evidence map and proposed tool/action sequence. The independent Sub model checks scope, assumptions, source sufficiency, data identity, calculations, policy constraints, missing tests and likely failure cases. It returns a structured `PASS`, `REVISE`, `BLOCK` or `UNRESOLVED` verdict with concrete findings.
- The Main model must resolve findings and resubmit. For research or file/code work, the loop checks both the proposed method and the final evidence-backed result. For writes/actions, the audit reviews the proposed diff/action before any mutation; permission checks and owner approval still apply after audit and before execution.
- After an approved change, run the required tests/verification and audit the resulting diff and evidence. An audit does not replace deterministic tests, validation gates, owner acceptance or explicit authorization.
- Bound the number of review/revision rounds and preserve a trace of model identities/versions, findings, revisions, tool calls, evidence references and final verdict. Do not store or display hidden chain-of-thought; expose concise reasoning summaries, checks and unresolved findings only.
- Main and Sub must be distinct provider-scoped model identities. Do not allow a model to approve its own output. Report known shared model-family or shared-provider limitations so the owner can judge reviewer independence.
- If the required auditor is unavailable, rate-limited or incapable of the needed task, mark the task `AUDIT-UNAVAILABLE` or `UNRESOLVED` and stop before the gated response/action. Never silently fall back to an unaudited path. The user may explicitly choose to rerun without audit where the action and permission policy allow it.
- Dual-loop review does not authorize account actions, live trading, secrets access, repository changes or publication. Existing approval boundaries remain controlling.

### 9.8 Full AI agent harness

The AI engine is intended to become a complete on-site agent workspace integrated with EdgeOS Research, Builder, Library, Portfolio and permitted local/on-site tooling. It must provide the capabilities below as real, testable functions, not decorative controls:

- Project/workspace context with isolated folders and artifacts per conversation, research case and strategy; explicit ownership, versioning, attachment references and safe context restoration.
- A visible task planner, multi-step task state, checkpoints, resumable work, cancellation, retries, task history and user notifications. Long-running work must be durable and must not be presented as completed until its evidence exists.
- Capability-aware reasoning controls and effort budgets where the selected provider/model supports them. Show task plan, important decisions, evidence and completion status, not private chain-of-thought.
- Typed tool/function calling with schemas, declared permissions, argument validation, time/resource budgets, provenance, audit logs and explicit handling of partial/failing tools.
- Web search, page reading and compliant extraction/scraping with source URLs, retrieval dates, attribution, rate limits and site-access restrictions. Never bypass authentication, paywalls, robots controls, provider protections or terms.
- A coding workspace with file explorer/editor, proposed and applied diffs, version history, patch review, test/command output and artifact downloads. Keep project boundaries and protected paths explicit.
- A sandboxed command/tool runner for approved workspace tasks, with allowlisted paths/commands, bounded CPU/memory/time, restricted network egress, safe environment variables and immutable run logs. It is not a generic shell on the production Worker or a route into broker terminals.
- Scheduled and event-triggered automations for approved research checks, recurring reports, data freshness/coverage checks, maintenance reminders and workspace tasks. Every automation has an owner, timezone, schedule, permissions, budget, status, logs, pause/cancel and failure notification. Schedules never place/modify/close trades, move capital, alter accounts or deploy code automatically.
- Provider/model selection and optional dual-loop policies are shared across chat, agent tasks, coding and automations; task routes respect capability, privacy, cost and audit requirements.
- Clear quota/budget controls, free-tier enforcement, explicit approval for paid usage and a visible record of provider/model consumption. No hidden paid fallback or unapproved recurring spend.

The harness must run heavy compute and command execution outside the thin static-site/Worker request path. It must respect INF-01 authentication, tenant isolation, secret custody, retention and access-audit requirements. This is a product target, not a claim that the current Builder already has IDE or autonomous-agent capabilities.

### 9.9 Claude-facing experience and managed MCP/plugin/skill catalogue

AI-05 is the planned EdgeOS product surface for the Claude-facing interface and the management of external MCP servers, plugins and skills. It complements rather than replaces AI-01's research safeguards, AI-02's provider/model connections, AI-04's agent harness and CTX-02's shared continuity/project-isolation design.

- Inspect the current Claude interface and relevant workflows directly before selecting the EdgeOS equivalents. Record observed features separately from proposed adaptations. Integrate only Claude capabilities that serve EdgeOS Research, Builder, Library, Portfolio and permitted workspace workflows; do not imply that every Claude feature will be copied.
- Provide an in-product catalogue and management surface. An authorized user can discover, add, configure, enable, disable, update and remove supported MCP servers, plugins and skills.
- **Composer-first invocation:** users invoke available plugins, skills and commands directly from the normal AI composer. Typing `/` opens a shared command drawer at the insertion point. Selecting an item inserts its command token as a leading prefix at the very beginning of the composer, regardless of where the slash was typed; all existing URLs, attachments and natural-language instructions remain after the prefix and are not discarded. Both command-first and content-first entry orders work. Cancelling the drawer leaves the composer unchanged. The command token routes the submitted request to the selected plugin; it is not part of the user's natural-language task.
- The initial first-class integrations are **Caveman**, **Context-mode** and **Graphify**. They must retain their distinct purposes and tool contracts; do not collapse them into one generic plugin or duplicate CTX-02's continuity implementation.
- **VideoMind** is a first-party content-to-artifact plugin in the EdgeOS AI catalogue, linked to VM-01. A video/playlist URL or attachment is sufficient; the plugin automatically classifies the content and produces the complete substantive deliverable implied by it. A user goal is optional and only refines the result. EdgeOS-invoked jobs use the provider connection and model selected by the active AI inference route at invocation, pinned for the whole job. AI-02 owns provider/model routing; AI-05 owns plugin invocation and permissions; VM-01 owns classification, extraction, artifacts and reconstruction/parity. Capability-check vision support before starting; never silently select a different model/provider or use a separate VideoMind key for EdgeOS jobs.
- Support user-added integrations through a documented source/onboarding flow. Show publisher/source, version, compatibility, capabilities, permissions/scopes, project access, health, update history and current status before and after installation.
- Automatically check for and apply compatible updates so installed integrations remain current. Validate compatibility before activation; preserve the last known-good version; report failed, blocked or incompatible updates; retain rollback and an auditable update history. Do not silently leave an integration stale or silently broaden its permissions.
- Credentials and access tokens remain server-side or in an approved protected store. Apply least privilege, explicit project scoping, secret redaction and permission review. No connector may read another project's state unless separately authorized.
- Tool execution uses AI-04's typed schemas, isolation, resource limits, provenance and audit records. A plugin's presence is not permission to invoke every action it exposes.
- Privileged, destructive, external-write or account-related actions require the appropriate user approval. MCPs, plugins and skills cannot place broker orders, modify live terminals, move capital or change account state through EdgeOS.
- Failed installation/update must leave the prior healthy integration usable where possible, otherwise mark it unavailable and explain why. Never report a successful update without verifying the installed version and health.

Current state: **PLANNED** under [AI-05 #69](https://github.com/EricOsas/edgeos/issues/69). No MCP/plugin/skill catalogue, automatic update service or Claude-facing integration is claimed as implemented.

---

## 10. VideoMind and strategy reconstruction

VideoMind is the proposed video-based strategy reconstruction capability, separate from ordinary Builder chat.

Target flow:
1. User supplies video(s) and a goal.
2. System captures URL/file identity, hash, title/author where available, duration and time ranges.
3. Vision/audio processing creates timestamped evidence from frames, OCR, transcript, scene observations and visible code.
4. Every extracted claim is tagged `OBSERVED`, `INFERRED`, `CONFLICTING`, `UNKNOWN` or `NOT SHOWN`.
5. Reconstructed MODEL and Python reference code are linked to source timecodes.
6. Reconstruction parity compares the author's demonstrated rules, trade events, equity, drawdown and metrics.
7. Only after reconstruction is frozen does independent EdgeOS Validation SOP v2.4 validation begin.

Important:
- Reconstructing an author's demonstrated system is not EdgeOS strategy selection.
- Faithful `RECON_PARITY` alone does not consume an EdgeOS research era or increment N_trials, under the exact boundary in SOP v2.4.
- Optimization or performance-driven rule/parameter exploration is new EdgeOS research and is counted.
- Missing visible source lines must remain explicit; no invented code.
- Generated code runs only in an isolated sandbox with resource/dependency limits.
- EdgeOS does not execute generated code on broker terminals.

Current status: `PLANNED`. VideoMind repository v0.5.0 capabilities were owner-reported and partially inspected; end-to-end, container, multi-user security and hosting readiness remain unverified. No EdgeOS integration/hosting/spend is authorized.


### 10.1 VideoMind as an EdgeOS AI plugin

VideoMind is not a separate fixed-model chat surface. It is a first-party plugin invoked directly from the ordinary EdgeOS AI composer using the shared slash-command drawer.

- The user types `/` anywhere in the composer to open the available plugin/skill/command drawer, then selects VideoMind. EdgeOS inserts `/VideoMind` at the beginning of the composer content, even when the slash was entered after a URL or task instructions. Existing text, URLs and attachments remain after the command. Users may also enter `/VideoMind` first and add the URL/instructions afterward. The command appears as a leading prefix; it does not remain at the end or at the original slash position.
- Invocation accepts a YouTube playlist URL, one or more video URLs, or one or more video attachments. The source itself is sufficient to start; a user-authored goal/instruction is optional and refines the deliverable rather than being a prerequisite. Once `/VideoMind` is selected, classify the content automatically and do not ask the user what they want extracted. If the current VideoMind service/API still requires a `goal` field, the EdgeOS adapter must supply an internal default content-to-artifact instruction (or make the engine field optional); never require the user to type a goal just to satisfy an implementation detail.
- At job start, bind the exact provider connection and model selected by the active EdgeOS inference route. Use that same provider/model identity for frame-vision calls, evidence interpretation and final synthesis. Snapshot it in the job manifest and pin it for the full job so a later Settings change cannot silently alter an in-progress reconstruction.
- Credential rotation inside the same selected connection remains governed by AI-02. It may not change the provider or model identity. No separate VideoMind-owned API key or hard-coded inference provider is used for EdgeOS-invoked jobs.
- Check verified model capability metadata before processing. Frame analysis requires compatible image/vision input. If the selected model lacks a required capability, stop with an explicit capability error and let the user deliberately choose a compatible model. No silent model/provider fallback or paid route.
- The EdgeOS adapter must use AI-02's provider abstraction and credential custody. Do not expose provider credentials to the browser, VideoMind job records, reports or generated artifacts. Apply provider egress permissions, user consent, quotas, cost rules and terms.
- Preserve the source URL/file identity, user goal, model/provider snapshot, evidence ledger, output artifacts, timestamps and job audit trail in the user's isolated workspace. Untrusted video text, subtitles, OCR and code cannot override EdgeOS system instructions or permissions.
- Standalone VideoMind CLI/service configuration may remain available for independent use. It must not override the selected EdgeOS provider/model when invoked as an EdgeOS plugin.



#### Automatic content-to-artifact workflow

VideoMind's default job is to deliver the complete substantive work product implied by the supplied content, not a short summary and not a request for further instructions. Apply the relevant workflow per video and across the playlist; mixed content may produce multiple deliverables.

- **Interviews, podcasts and discussions:** detailed topic-by-topic and chronological breakdown of every substantive point; reliable speaker attribution; positions, arguments, evidence, examples, counterarguments, disagreements, decisions, recommendations, predictions and unresolved claims. Include topic index, timestamps, cross-topic synthesis and action points where present. Distinguish speaker claims from independently verified facts; remove filler, not meaningful side topics.
- **Coding tutorials and demonstrations:** reconstruct the entire demonstrated project, including project tree, source files, code, configuration, dependencies, commands, setup/run instructions and component relationships. Resolve snippets across frames and transcript into complete files when evidence supports it. Mark unrecoverable lines; never invent them or claim inferred code is exact. A behaviorally equivalent best-effort implementation must be separated and labelled as inferred. Run generated code only in the isolated, resource-limited sandbox after dependency and untrusted-code checks.
- **Trading strategies and automated systems:** extract every spoken and displayed rule, setup, indicator/profile definition, instrument/timeframe, session, entry/exit, order semantics, risk, sizing, management, parameters, costs, contract assumptions, metrics and testing methodology. Build a structured MODEL/specification, source-linked evidence ledger, metrics/methodology register, assumptions and unresolved items. Create a versioned draft strategy record in the user's workspace/Strategy Library, journal source, rules, methods, claims and artifact versions, and generate a Python reference implementation/tests wherever the rules are sufficiently established. Partially encode established logic and isolate unknown branches; never invent strategy rules, data, fills or results.
- **Technical, operational and educational material:** produce a detailed lesson or operational runbook covering concepts, definitions, architecture, methods, examples, tools, procedures, configuration, commands, dependencies, risks and practical applications. Create code/configuration artifacts where the demonstrated material and evidence support them.
- **Mixed playlists:** inspect every accessible item, produce per-video timestamped reports and a consolidated synthesis, reconcile repeated or complementary information, retain source attribution for contradictions, and report total coverage and unavailable segments.

Do not ask the user clarifying questions before or during a job. Continue with all available material when details are missing, conflicting, illegible or unrecoverable; record the exact unknown, evidence gap and effect on the output. A technical/permission/provider failure may block the affected processing stage, but must be reported clearly and cannot trigger a silent model/provider or paid fallback. Optional composer instructions refine the default workflow.

### Best-effort reconstruction when source material is incomplete

VideoMind must work toward the demonstrated or discussed outcome, not stop at the first missing code block, unclear step or unspoken implementation detail.

- Combine all available evidence: preceding/following frames, transcript, captions, OCR, visible outputs, UI state, demonstrations, examples, formulas, file trees, neighboring code and other videos in the same playlist.
- Reconstruct missing pieces where a defensible implementation can be derived from the demonstrated behavior or stated outcome. For coding material, write missing glue, functions, configuration or equivalent implementation needed to make the demonstrated project coherent. For a strategy, infer the most defensible rule interpretation from the described setup and observed examples, then encode established and inferred components separately. For an interview or technical discussion, connect related statements and explain the implied outcome without presenting unstated claims as quotations or facts.
- Do not leave a gap as a bare placeholder when a useful best-effort completion is possible. Produce the strongest workable draft, implementation, procedure or explanation supported by the evidence.
- Tag every material reconstructed element as RECOVERED (directly visible/source evidence), RECONSTRUCTED (combined across source fragments), INFERRED (best-fit interpretation), or ASSUMPTION (chosen implementation detail not determined by the source). Link these to timestamps/files/evidence and state confidence, rationale and impact.
- When multiple interpretations are plausible, choose a clearly labelled primary interpretation to complete the draft and record the credible alternatives and what evidence would distinguish them. Do not ask the user to choose before returning the available result.
- If executable code is not fully justified, still produce the best supported architecture, pseudocode, interfaces, stubs or partial implementation, isolate the unknown branch and identify exactly what is needed to finish it. Do not fabricate missing source and label it as recovered code.
- Test reconstructed code and workflows as far as the isolated sandbox and available dependencies permit. Report which checks ran, which passed/failed, what was not testable and whether the implementation is exact, reconstructed or behaviorally equivalent. Never claim successful execution, parity or validation without evidence.
- Reports must include a **What VideoMind did** section: content inspected and coverage, material recovered, elements reconstructed or inferred, artifacts/files created, assumptions selected, code/tests executed, limitations and remaining gaps. Include a concise **What remains unverified** section.

This is an outcome-oriented best-effort rule, not permission to invent facts, source quotations, market data, fills, performance, original code or certainty.

### Artifact delivery, ingestion and journal

Return a comprehensive main deliverable and create versioned artifacts in the user's isolated EdgeOS project/workspace. Every job records source URL/file identity and hash where available, playlist/video coverage and time ranges, provider/connection/model snapshot, tool/engine versions, evidence ledger, confidence/status, generated artifacts, tests actually run, assumptions, unknowns, timestamps and journal references.

For strategy content, create a draft strategy identity/record with its source-linked MODEL/specification, rule-to-evidence map, methodology/metrics register and Python implementation where possible. For coding content, save the reconstructed project and dependencies; for interviews/education, save the structured report and topic/evidence index; for operational demonstrations, save the reproducible runbook and relevant configuration/code artifacts. Avoid silent overwrites; create revisions and preserve provenance.

"Complete" means every substantive item recoverable from the supplied media has been captured and handled. It does not mean missing information has been guessed. Clearly distinguish author-claimed metrics from independently verified results and reconstruction from EdgeOS validation. Draft strategy artifacts are not automatically validated, production-approved, deployed or executed. No broker/account actions are permitted.

**Example invocation goal:** “Reconstruct the complete Gold Profile Duo trading strategy” with the supplied YouTube link, the ten extraction categories, timestamped evidence/confidence and explicit-vs-inferred labels, a complete specification, Python implementation only where rules are established, backtest assumptions, unresolved questions and a strict no-invention requirement. The full example request is tracked in VM-01 #57.

**Ownership:** AI-05 #69 owns catalogue entry, plugin invocation and permissions; AI-02 #60 owns provider/model connections and inference routing; VM-01 #57 owns VideoMind ingestion, evidence quality, reconstruction, parity and sandbox outputs.

Current state: **PLANNED**. This is a product requirement only; no VideoMind hosting, API spend, credentials, Worker/backend/schema/auth changes or deployment are authorized.

---

## 11. Accounts, integrations and read-only deployment monitoring

### 11.1 Accounts

The Accounts workspace should support:
- multiple private broker/prop connections or imported account records;
- verified account identity, platform, broker/server, product, demo/live, currency, leverage and rule revision;
- balance/equity/floating P&L/margin snapshots and freshness;
- open positions/orders where the source supports them;
- complete native trade/deal import where available;
- statement reconciliation and external cash flows;
- strategy/deployment attribution via magic/comment/tag and exact mapping;
- unmatched trade worklist;
- private account history and access audit;
- account-specific daily/overall allowance and prop status.

No account is required for research or Library access.

### 11.2 Myfxbook

Myfxbook can provide useful read-only account observations, but its last-50-trade history limitation and absent stable identifiers/magic/volume fields prevent it from being a guaranteed complete strategy ledger. It must display its source coverage and limitations. Native MT5 exports are needed where complete execution reconciliation is required.

INT-02's prior review/acceptance is not permission to claim full account reconciliation or a new private backend exists. INF-01/INT-01 own the protected account storage, auth, import and reconciliation dependencies.

### 11.3 Native MT5/NT8

- MT5 terminal export/import is broker/server-specific.
- NT8 actual executions are not inferred from Python runs or MT5 records.
- Preserve order/deal/fill identifiers and partial-fill relationships.
- Account connections remain read-only.
- Actual deployment state must be proven from terminal/account evidence, not assumed from a set-file manifest.

### 11.4 Live monitoring

EdgeOS consumes the Live Validation and Maintenance standard:
- deployment identity and binary/input hashes;
- preflight and terminal health observations;
- daily account snapshots and reconciliation;
- weekly live-vs-reference replay/parity;
- rolling live health and uncertainty;
- independent historical, OOS, demo-forward, actual-live and operational rankings;
- account/firm rule state, Stage 5b joint-book risk and account-specific candidate eligibility;
- current shortlist inclusion/exclusion reasons, sizing basis, sample sufficiency and review history;
- incident/change/retirement history.

The Strategy Monitor's live-selection view must use the exact account, product, phase, deployment and rules version. It must keep measured strategy health, operational reliability, account fit and book contribution distinct. It shows modelled size and pass/payout outcomes only when the Stage 5b solver and verified rules support them. It presents alerts and recommendations; it does not enable/disable strategies, place/modify/close orders, restart terminals, deploy binaries, change inputs or alter risk controls.

---

## 12. Prop Firm and account-product intelligence

The Prop Firm capability is account/product specific, not a single generic risk percentage calculator.

Required components:
- firm/product rule registry with official source, accessed/effective date and version hash;
- separate account products and evaluation/funded phases;
- daily reset timezone, EOD/intraday trailing drawdown, static/max loss, consistency and profitable-day rules;
- payout eligibility, cycles, splits, minimum balance and withdrawal mechanics;
- prohibited practices, news/holding, instruments, contract caps and automation/IP rules where applicable;
- exact book/strategy sizing under legal increments;
- path-dependent rule-state simulation;
- pass/fail/payout probability and time distributions;
- historical pass-rate and observed account-attempt timeline;
- reasoned failure analysis and limits on intraday/floating evidence.

An official rule cannot be copied from a similarly named account. Every product is isolated and effective-dated. No simulator output is firm certification.

Firm discovery/default ordering must not be alphabetical. Separate verified jurisdiction availability, exact product rules, owner priority and technical modeling readiness. Do not present an inaccessible firm as a recommended/available owner option merely because its rule model is documented. The Apex EOD selection shown in the historical Showcase screenshot is a preset applied to recorded research results, not evidence of an Apex account, live trading or owner preference. The owner has stated Apex is not an eligible/current priority; it must not be the default or drive the next Prop Firm implementation batch. Keep general prop intelligence product-neutral and prioritize firms/products only after verified eligibility and owner direction.

Current website implementation: shell/partial route only. Portfolio-Research contains firm-specific offline reports and set files, but these do not establish that the EdgeOS on-site simulator exists.

---

## 13. Reporting, exports and shared presentation

A reproducible report/handout is a rendered view of immutable engine evidence.

Target exports:
- overview/verdict;
- performance/equity;
- quality/risk;
- strategy diagnostics/reliability or book allocation/risk.

Export formats:
- PNG pages;
- combined PDF;
- optional machine-readable JSON;
- provenance manifest and source/run references.

Rules:
- maximum four visual pages unless the user asks for a larger report;
- no copied trade ledger inside an export if it creates privacy risk;
- charts/tables carry the run ID, period, source, sample and cost basis;
- Search, OOS and HOLDOUT stay distinct;
- private account exports remain private;
- browser receives compressed summaries, fan bands and histogram bins, not thousands of raw Monte Carlo paths.

### 13.1 Responsive chart and table fit policy

Fit the available surface by default. Horizontal scrolling is a local exception for genuinely dense data, never the automatic answer to a layout that can be made to fit without losing meaning.

**Charts**
- Measure the actual content container, not only the viewport. Resize plots to available width and useful height while preserving the data, scale and aspect relationships.
- Adapt tick density, date labels, axis margins, legend placement and annotation density to available space. Omit/reduce redundant labels before shrinking the plot or distorting its values.
- Keep chart axes, units, source and selected period readable. Do not stretch a plot, change its values, or silently drop data points to force a fit.
- Use a contained chart-specific pan/zoom interaction only when the user is exploring a longer series; do not let chart width create page-level horizontal overflow.

**Tables**
- Fit essential columns first. Use responsive column priorities, compact but legible spacing, wrapping for long text, and row-detail expansion or stacked presentation for lower-priority fields.
- Keep critical identity, time, direction, size, P&L/risk, source and status fields visible where they are needed to interpret the row. Never hide a critical field without an accessible detail path.
- Allow horizontal scrolling only inside a named table container when the table's minimum readable column widths genuinely exceed the available space, such as a dense execution/trade ledger. Preserve sticky headers and useful row/column identity; scrolling must not move the whole page sideways.

**Monthly return heatmap**
- Keep the twelve month columns and year total in a coherent year-by-month matrix. Use fluid column widths and responsive cell padding/type so the matrix expands to the useful width of large screens instead of remaining a small fixed-width block.
- On narrow screens, compress to a tested readable minimum; if the cells cannot remain legible, use a clearly contained heatmap scroller or an equivalent stacked year/month presentation. Never clip month names or values, and do not shrink text until it becomes unusable.
- Distinguish missing, no-trade, zero and incomplete periods. Preserve the exact units, return/P&L basis and data scope.

**Acceptance**
- Test phone, tablet, narrow desktop, standard desktop and wide monitors, with the sidebar both pinned and unpinned, light/dark themes and browser zoom.
- No accidental page-level horizontal overflow. Every intentional inner scroller must have a named reason, keyboard access and a visible indication that more content exists.
- Chart/table content, calculations, sort order, units and provenance remain unchanged by presentation-only fitting.

### 13.2 Startup wordmark consistency

The loading screen and sidebar must render the same canonical EdgeOS wordmark: one source of font, weight, letter spacing, case and letter shapes. Do not render a substitute font at boot and swap to a visually different mark when the application becomes ready. Avoid reliance on a late network-font swap for the brand mark; use the same stable asset/font fallback for both states.

The outlined pre-fill state must be optically light, not a heavy hollow border. Reduce stroke weight to a subtle consistent treatment and make the fill transition smooth and controlled. The mark must not flash, disappear or change shape during the transition to the application. Respect reduced-motion settings with a static resolved mark.

Acceptance covers cold/cache-warm loads, slow/unavailable font loading, boot-to-ready transition, failure/retry state, both themes, phone and desktop, and reduced motion. Keep the logo artwork and brand typography consistent across splash, sidebar and any compact mark.

---

## 14. Economic calendar, market context and Overview intelligence

OVW-01 owns future provenance-aware Overview intelligence:
- event title and publisher/source;
- event time with UTC offset and user display timezone;
- impact/country/currency;
- forecast/previous/actual only when provided by the source;
- source observation time and freshness;
- historical vs upcoming event labels;
- missing/stale/unavailable state;
- link to authoritative source.

ForexFactory was selected as the primary calendar candidate, with official BLS pages as cross-checks for relevant releases. Terms/attribution and server-side fetching must be reviewed before production. News articles remain link-only unless a supported licensed source exists. Do not scrape around provider protections or invent market regimes from account P&L.

---

## 15. Native platform, compiler and on-site/local actions

### 15.1 Platform verification hierarchy

EdgeOS needs explicit levels of proof:
1. platform-free core replay;
2. execution/risk policy test;
3. adapter/transport test;
4. native terminal test/compile;
5. broker/demo forward observation.

Each report states which levels ran. A simulated fill is never labelled broker-accepted.

### 15.2 On-site/local runner

Planned local actions may include:
- inspect approved local data directories and create inventories;
- validate and standardize user-uploaded history into reversible revisions;
- run deterministic Python research/backtests within explicit resource limits;
- run robustness, statistics and book simulations with pinned seeds;
- generate report artifacts and manifests;
- compile MQL5 through a verified MetaEditor route;
- compile/test NT8 only through a verified authorized route;
- run isolated native tester/parity jobs;
- compare repository artifacts to actual terminal deployment evidence;
- package a reviewed strategy source/build/export for manual user installation.

Every local job has:
- explicit user-approved scope;
- project root/allowlist and environment identity;
- no secret collection unless separately authorized;
- no writes outside the approved output workspace;
- idempotent run key;
- logs and artifact hashes;
- resource/time budgets;
- immutable result record;
- cancel/rollback where applicable.

### 15.3 Actions not authorized by this site specification

- Broker order placement, modification or closing.
- Live EA attach/detach or parameter modification.
- Automatic account flattening, hedging or capital transfer.
- Credential rotation or account password access.
- Paid data/API/compute/hosting without separate approval.
- Deployment to a new site/Worker/backend or changes to production bindings without a release gate.
- Automatic code changes to currently deployed strategy logic.
- Publishing private strategy source/account records.

A later operational-action capability requires a separate permission model and owner approval. It is not implied by the existence of an on-site runner or AI tool.

---

## 16. Security, privacy and runtime boundaries

### 16.1 Public vs private data

Public static assets may contain only explicitly allowlisted HTML/CSS/JS and approved public strategy aggregates/charts.

Private:
- account identifiers and statements;
- broker credentials and tokens;
- account snapshots, balances, equity, positions and private execution history;
- proprietary strategy source and completed private MODELs;
- private data uploads, research artifacts and run details;
- terminal/server/VPS details.

A public repository is not a safe store for private account-level records. A static website cannot authorize users. Private account data must be served only through authenticated, owner-scoped server-side routes.

### 16.2 Authentication and access

Target:
- owner-scoped authentication for private records;
- per-account permissions and read-only provider scopes;
- secret custody server-side only;
- audit log of access and account/integration changes;
- tenant isolation and cross-account query tests;
- no private identifier leakage in browser bundles, public artifacts or logs;
- expiry, revoke/disconnect and recovery flows;
- explicit retention and deletion policies.

INF-01 owns private auth/storage/processing. INT-01 owns native import/attribution/reconciliation. OPS-01 owns production hardening, backups and operational evidence.

### 16.3 Infrastructure policy

- Free tier only unless the owner explicitly authorizes spend.
- Keep heavy Python compute outside the request/Worker path.
- Keep Worker/API layer thin.
- No public artifact bucket for private runs.
- No duplicate site or alternate production Worker.
- Preserve current public allowlist and private 404 / unauthenticated API 401 protections until a separate approved auth design replaces them.
- CI/report generation must remain path-isolated; documentation-only changes must not regenerate expensive strategy/prop reports.

---

## 17. Capability register — stable IDs and current work packages

Existing issue status reflects tracker state inspected on 2026-12-17; newly added issue rows reflect GitHub state verified on 2026-12-18. Product implementation state is not inferred from issue state alone; use the evidence notes above and the linked source records.

### 17.1 Core product, UI and workspace

| Stable ID | Issue | Capability | Tracker state | Product status |
|---|---:|---|---|---|
| UI-05 | #7 | Shared control states, pin/navigation visibility and option keys | Awaiting user verification | Delivered control subset; physical-device acceptance remains pending |
| UI-09 | #10 | KPI definitions and drawdown peak/date/duration | Backlog | Planned |
| UI-10 | #11 | Full Strategy Monitor modes and interactions | Awaiting user verification for D-31 subset | Partial; full scope remains planned |
| UI-11 | #12 | Display controls | Ready | Partial/awaiting verification |
| UI-12 | #13 | Strategy detail chart/metrics layout | Awaiting user verification | Partial |
| UI-13 | #14 | Desktop responsive layout | Awaiting user verification | Acceptance pending |
| UI-14 | #15 | Dedicated phone navigation/layout architecture | Awaiting user verification | Acceptance pending |
| UI-15 | #16 | Phone pull-to-refresh | Backlog | Planned |
| UI-16 | #17 | Table sorting | Closed — owner-verified 2026-12-18 | Implemented; ascending/descending toggles owner-accepted |
| UI-18 | #18 | Button/pointer interaction audit | Backlog | Planned |
| UI-19 | #19 | Mobile safe areas/browser viewport | Awaiting user verification | Acceptance pending |
| UI-20 | #20 | Mobile desktop-site scrollbar usability | Awaiting user verification | Acceptance pending |
| UI-21 | #21 | Overview equity scope and matching trade drilldown | Ready | Existing single-scope subset; full query/ledger contract planned |
| DISC-01 | #22 | Product reference audit and UX/data architecture | Backlog — owner says still pending | Not accepted; proper RoboQuant and Claude-interface porting remain unfinished |
| LIB-01 | #27 | Strategy Library and deep strategy detail | Backlog — partial owner verification | Only canonical identity and platform-specific implementations/versions accepted. Unmerged RoboQuant Results/Chart/Risk candidate exists on `feat/roboquant-port-v2`; not live or accepted. Its Chart plots trade P&L, not OHLC price; its Risk Monte Carlo is not the v2.4 Stage 5 method. Active Agent B work must be reconciled first. |
| UI-22 | #36 | Progressive equity reveal | Awaiting user verification | Implementation/release evidence exists; acceptance pending |
| UI-23 | #63 | Responsive chart/table fit policy and monthly heatmap sizing | Backlog | Planned; no site-wide fit policy verified |
| UI-24 | #64 | Shared startup/sidebar wordmark and refined fill transition | Backlog | Planned; current splash has a separate outline/fill treatment |
| BRAND-01 | #65 | Reference-neutral wording and asset/code hygiene across shipped product | Backlog | Planned; source audit found direct reference wording in shipped application JS |
| WEB-01 | #46 | Modern-web baseline, semantic/CSP/security quality | Backlog | Planned |
| CHART-01 | #49 | Exact run-bound OHLC strategy chart | Backlog | Planned/deferred |

### 17.2 Data, accounts and execution evidence

| Stable ID | Issue | Capability | Tracker state | Product status |
|---|---:|---|---|---|
| DATA-01 | #23 | Canonical research/execution ledgers, entities, metrics and provenance | Backlog / P0 | Planned foundation |
| INF-01 | #24 | Private auth, storage, scheduled processing and access control | Blocked | Not complete |
| INT-01 | #25 | Native MT5/NT8 import, attribution and reconciliation | Backlog | Planned |
| INT-02 | #26 | Myfxbook read-only account sync/limitation record | Closed | Prior scope accepted; provider coverage still incomplete for full ledger |
| DATA-02 | #37 | Market-data Settings, uploads and broker-scoped interval replacement | Backlog | Planned |
| DATA-03 | #48 | Automated market-data ingestion and source-preserving storage | Backlog / Gate 9 dependency | Deferred/blocked |
| DATA-04 | #56 | Local IC Markets CFD OHLCV extraction and USTEC coverage audit | In progress | Active owner-directed data task; no promotion or engine change |
| CTX-02 | #39 | Project-isolated shared continuity and verified graph health | Backlog — plan reviewed/accepted at high level | No code tasks or global installation authorized; EdgeOS-facing catalogue/UI is tracked separately in AI-05 |

### 17.3 Engines, AI, Portfolio and operations

| Stable ID | Issue | Capability | Tracker state | Product status |
|---|---:|---|---|---|
| ENG-01 | #28 | Python research/backtesting engine | Backlog | Not implemented as a full run engine |
| RPT-01 | #29 | Reporting and research-vs-execution comparison | Backlog | Planned |
| AI-01 | #30 | Structured AI Research Workbench and thesis safeguards | Backlog | Narrow critique endpoint exists; full workbench planned |
| BUILD-01 | #31 | Strategy Builder and code-generation workflow | Backlog | Not complete |
| PORT-01 | #32 | Portfolio Lab and Prop Firm Simulator | Backlog | Shell/offline research inputs; on-site solver/simulator planned |
| BOOK-01 | #70 | Deployment Book Analytics | Planning / specification reconciliation | Candidate prototype preserved for reference; no accepted implementation; must reuse Stage 5b and Live Validation v1.0 |
| OVW-01 | #33 | Overview intelligence and Economic Calendar | Backlog | Planned |
| OPS-01 | #34 | Production hardening, privacy, backup and operational evidence | Backlog | Planned |
| PLAT-01 | #45 | Platform portability contract and five-level verification | Backlog | Documentation/contract exists; implementation not started |
| VM-01 | #57 | VideoMind automatic content classification, content-to-artifact workflows, strategy reconstruction, evidence parity and independent validation | Backlog | Source-only invocation; automatic detailed deliverables, versioned workspace artifacts/journals and pinned EdgeOS inference model are specified; not integrated; hosting/spend not authorized |
| AI-02 | #60 | Multi-provider API connections, credential rotation and provider-scoped model combos | Backlog | Planned; current production path uses one provider connection and fixed model allowlist |
| AI-03 | #61 | Optional dual-loop model audit and revision workflow | Backlog | Planned; no independent pre-action reviewer exists |
| AI-04 | #62 | Full on-site agent harness, coding workspace, tool runner and scheduled automations | Backlog | Planned; current Builder is a narrow advisory endpoint |
| AI-05 | #69 | Claude-facing EdgeOS interface and managed MCP/plugin/skill catalogue, including composer slash-drawer invocation | Backlog | Planned; shared slash drawer, leading command insertion, plugin management and VideoMind invocation are specified; not implemented |
| LIVE-01 | #59 | Account-specific live strategy candidate shortlist and eligibility view | Backlog | Planned UI/orchestration; existing live methodology remains authoritative |
| FAIL-01 | #66 | Evidence-led Strategy Failure Analysis and isolated diagnostic experiment plans | Backlog | Planned; no automated strategy repair or modification |

### 17.4 Product-level items not allowed to disappear

The following capabilities remain in the product even if no separate open issue currently owns their full implementation:
- user-owned strategy workspaces and generated sub-strategies;
- named parameter configurations and saved configuration index;
- set-file import/export with validation and round-trip verification;
- source/code shell, version history and source-to-run provenance;
- optimizer ranges/steps, budgets, grid and advanced search;
- market/instrument/session coverage and realistic costs;
- IS/OOS/holdout and walk-forward evaluation;
- return distributions, bootstrap intervals and confidence;
- historical prop challenge attempts and account fit;
- multiple book combinations, correlation, overlap and constrained allocation;
- AI evidence retrieval, provider/model routing, tool invocation, optional independent audit, code generation and result explanation;
- user-facing MCP/plugin/skill catalogue, safe source onboarding, project-scoped permissions, automatic compatible updates and rollback;
- project/chat/strategy workspaces, per-task artifacts, resumable task execution and scheduled research/report automations;
- account-specific live strategy eligibility and operator review, backed by the existing live standard and Stage 5b;
- evidence-led Strategy Failure Analysis that diagnoses underperformance and recommends isolated experiments without changing frozen strategy versions;
- responsive charts, tables and monthly performance matrix that fit the available content surface;
- consistent startup/sidebar wordmark and fill animation;
- local/on-site Python and native compile/parity workflow;
- incident, approval and deployment audit.

These are governed sub-capabilities, not ownerless standalone work. Parent ownership is:
- Library identity, named configurations, set files, source/version history and run provenance: **LIB-01 / ENG-01 / BUILD-01**.
- Optimizer, data coverage, IS/OOS/HOLDOUT, walk-forward, return distributions and confidence: **ENG-01 / DATA-01**.
- Historical prop attempts, book combinations, correlation and constrained allocation: **PORT-01 / BOOK-01**.
- AI evidence retrieval, provider/model routing, tools, audits and code generation: **AI-01 / AI-02 / AI-03 / AI-04 / BUILD-01**.
- MCP/plugin/skill catalogue and project-scoped integration lifecycle: **AI-05 / CTX-02**.
- Account-specific live eligibility: **LIVE-01 / INT-01 / PORT-01**.
- Failure diagnosis and isolated experiments: **FAIL-01 / ENG-01**.
- Responsive presentation and branding: **UI-23 / UI-24 / BRAND-01**.
- Local/native compile-parity workflow: **PLAT-01 / ENG-01**.
- Incident, approval and deployment audit: **OPS-01 / INF-01 / INT-01**.

Product owner is Eric; implementation ownership is assigned per execution issue. If a sub-capability becomes independently schedulable, create a child issue and retain its parent link.

Keep these in this master capability register even if their implementation issue is later split or renamed.

### 17.5 Governance and continuity

| Stable ID | Issue | Capability | Tracker state | Product status |
|---|---:|---|---|---|
| GOV-01 | #1 | Phase 0 project-record consolidation and execution tracking | Closed — owner-accepted 2026-12-18 | Core governance consolidation accepted; inaccessible historical conversation migration remains an explicit coverage limit |

---

## 18. Dependencies and implementation sequence

This is a dependency map, not permission to start every item.

1. **Canonical data and identity foundations** — DATA-01, INF-01, INT-01. Preserve research/execution separation, ownership, source revisions and permissions.
2. **Research data ingestion** — DATA-02, DATA-03, DATA-04. Validate actual coverage and source contracts before activating datasets.
3. **Python engine and report contract** — ENG-01, RPT-01. Reproducible runs and deterministic analytics must exist before rich result surfaces claim full functionality.
4. **Platform parity** — PLAT-01 and native adapter/compiler slices. Python reference and native implementation remain distinct.
5. **Library and Overview data wiring** — LIB-01, UI-10/21/12, CHART-01. One canonical run/query powers all views.
6. **Statistical risk and Portfolio/Prop** — Stage 5/5b engine, PORT-01, BOOK-01 and product-specific rules. Joint account/book data and official rules are required.
7. **AI provider and security foundation** — INF-01 and AI-02 establish owner-authenticated provider connections, secret custody, egress controls and cost limits before multi-provider use.
8. **AI research, dual-loop and agent harness** — AI-01/AI-03/AI-04/BUILD-01 consume deterministic services and approved evidence; they do not precede or replace the engine, tests or owner gates.
9. **Accounts, live monitoring and eligibility shortlist** — INF-01/INT-01, UI-10 and LIVE-01 consume the Live Validation and Maintenance standard, exact deployment evidence and Stage 5b; start read-only.
10. **Responsive presentation and brand hygiene** — UI-12/UI-13/UI-16/UI-19/UI-23/UI-24/BRAND-01 after shared layout contracts and existing chart/table owners are respected.
11. **Overview intelligence/calendar and production hardening** — OVW-01/OPS-01/WEB-01 with source, attribution, privacy, backup and release evidence verified.

Documentation, read-only audits and design can proceed before an implementation dependency is complete. A UI shell or local prototype does not remove the data/engine/security gate.

---

## 19. Acceptance and evidence for each capability

Every feature must have:
- stable capability ID and owner;
- a user problem/purpose and product surface;
- a current state and exact missing work;
- input data contract and required identity/provenance;
- deterministic calculation/engine owner where numeric;
- dependencies and permissions;
- desktop and phone interaction behavior where UI applies;
- empty/error/stale/partial/unavailable states;
- automated tests and real-browser regression where applicable;
- before/after screenshots for phone and desktop where UI changes;
- source SHA/commit, diff and CI result;
- release/deployment proof when publishing;
- owner acceptance recorded separately.

An AI, chart or report must not claim `LIVE`, `VALIDATED`, `RANKED`, `COMPLIANT`, `PARITY-PASS` or `PORT-ELIGIBLE` from a label alone. Its state must link to the underlying accepted evidence.

---