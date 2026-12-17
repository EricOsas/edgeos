# EdgeOS Admins Journal

**Journal status:** Canonical admin record; append-only  
**Initial record:** AJ-2026-12-16-001  
**Date:** 2026-12-16  
**Owner:** Eric  
**Admin:** ChatGPT project administrator  
**Repository:** EricOsas/edgeos (private)  
**Scope:** Governance record only. This file does not authorize runtime, data, engine, account, credential, spending, deployment or irreversible changes.

---

## 1. Journal rules and authority

This file is the durable record of owner directives, admin decisions, project state, unresolved dependencies and work sequencing.

1. Append new dated entries. Never silently rewrite or delete an earlier decision. Corrections and supersessions are new entries that link to the old entry.
2. Every record carries a stable ID, date, source, authority, status, decision, dependencies and next action.
3. Status vocabulary: ACCEPTED; BACKLOG; PLANNING ONLY; BLOCKED; IN PROGRESS; NOT AUTHORIZED; SUPERSEDED.
4. Authority order: direct owner instruction; explicit owner acceptance; accepted admin decision within delegated authority; governing project specification; agent report. Agent claims remain claims until evidence is inspected.
5. Agents may resolve mechanical choices only inside approved scope. They must not infer missing data, change constants, widen scope, spend money, expose credentials, promote datasets, merge, deploy or trade without applicable authority.
6. SOP constants are immutable within a version. A change requires a new version, a dated record and owner authorization. Old verdicts remain bound to the old version.
7. This is a consolidated decision ledger based on the active project context, saved continuity, supplied admin brief, available conversations and repository records. It is not a claim that every historic chat message has been reproduced verbatim. Source records remain authoritative where exact wording or evidence matters.

## 2. Project constitution

### 2.1 Product purpose

EdgeOS is a strategy research, validation, analytics, portfolio and monitoring product. It should support falsifiable hypotheses, deterministic tests, genuine strategy ownership, versioned runs, deep trade analytics, platform parity, portfolio analysis and prop-firm compatibility.

EdgeOS is not a trading terminal or execution venue. It must not fabricate OHLC bars, equity, trades, metrics, runs, coverage, prop compliance, balances, AI tool access, cloud persistence, optimizer/compiler output or platform capabilities.

AI-assisted research must make no unsupported claims. The target is controlled hypothesis testing, traceable inputs, repeatable calculations, explicit uncertainty and visible provenance.

### 2.2 Non-negotiable safety and release rules

- No live trading, order placement, broker routing or automatic EA disable from EdgeOS.
- MT5/NT8/account integrations are read-only ingestion and reconciliation unless a future owner-approved specification changes this.
- No paid feed, API, hosting, service, subscription, top-up or spend without explicit authorization.
- No secrets, passwords, account identifiers, 2FA material or private account payloads in code, logs, commits, screenshots or reports.
- No strategy source, proprietary rules, MODEL instances, private constants, set files, compiled binaries or raw account/trade data on public/showcase surfaces.
- Missing, stale, ambiguous, unauthorized or unreproducible values display Unavailable/Insufficient with the reason.
- No source blending. CME futures, broker CFDs, IC Markets and Dukascopy remain separate feeds. A CFD proxy is never silently substituted for its futures reference.
- Preserve original uploads, raw ledgers and source revisions. Derived/normalized records are versioned and reversible.
- No second public site. No here.now publication while paused. No staging Worker, alternate site, paid operation or production resource creation without authorization.
- No merge, main push or deployment unless separately authorized and exact-source CI/evidence gates pass.
- A local pass, agent statement, release artifact or rendered UI is not owner acceptance.

### 2.3 Repository and release state recorded 2026-12-16

- EricOsas/edgeos is confirmed private.
- Default branch main is at 4a8ca0f5273ed63bb4ea630d810e9983d555340b.
- GitHub reports main as unprotected; no required status checks are enforced by branch protection. This is an open governance risk. Do not use direct pushes to main.
- Z.ai is retired. Main contains its documented commits b1ec40f, cd45ad5 and 4a8ca0f. The heading-outline test, workflow file and Z.ai provenance/revert document are present on main. Presence is not proof that the test is correctly wired or the work accepted; exact diff and CI review remain required.
- PR #53, Batch 1 CI correction, is open and unmerged; branch fix/batch1-detail-basis-ci; accepted head 9b93519d8056f407e58a3923ae2ee3e4c1276251.
- PR #54, Apex Segment 0, is open and unmerged; branch fix/apex-segment0-dates; accepted head 89fbd99e382d6f2cd13be5889164eaced856765d. It is stacked on PR #53. Acceptance does not authorize merge or deployment.
- Do not merge either PR, push to main, configure Wrangler preview, alter Worker/D1/schema/scheduler/auth or deploy without separate explicit instruction.

## 3. Canonical research identity and lifecycle

The unit of governance is not just a strategy name:

**Strategy → Implementation → Version → Run → Feed/Data version → Validation verdict → Sleeve → Book → Deployment → Monitoring → Retirement.**

- Strategy: research idea and canonical hypothesis.
- Implementation: one platform/instrument execution of that strategy (for example MT5/CFD versus NT8/CME futures). Implementations are separately identified and tested.
- Version: frozen signal/risk/exit logic and source hash. Any logic change creates a new version.
- Run: one reproducible execution with a full immutable run manifest.
- Feed/Data version: one provider, instrument/contract, resolution, timezone/session map, roll/adjustment rule, coverage, source hash and transformation revision.
- Sleeve: one validated implementation deployed on one account under one sizing contract.
- Book: the set of sleeves traded together in a particular account/package.
- Deployment: a separate, explicitly owner-confirmed operational event. VALIDATED does not mean deployed.

A shared hypothesis may have a parent Strategy ID, but different platform implementations cannot share a validation verdict unless identity, data, execution semantics and parity prove equivalence. No cross-platform PASS inheritance.

## 4. Validation SOP v2.0 review and EdgeOS resolution

### 4.1 Decision

The supplied VALIDATION-SOP v2.0, MODEL-TEMPLATE and RUNLOG-TEMPLATE are accepted as the base design, not unchanged. This entry is the EdgeOS-specific admin addendum. Where it is more specific or conflicts with v2.0, this addendum governs EdgeOS planning and future implementation. The source files remain preserved; no SOP or template was silently edited.

Retain the autonomy contract. Agents do not ask the owner to choose metrics, thresholds, grids, seeds, block lengths, objectives or verdicts. Owner questions are limited to:
1. Stage 5b book/account event inputs (firm/package/profile, or live account size and risk tolerance).
2. Separate deployment confirmations (whether to deploy, which account and stage switch).

Unknown facts are not guessed. The conservative branch is Unavailable/blocked/no promotion. Record the exact SOP-GAP and continue safe independent work.

### 4.2 Mandatory data-eligibility gate before Stage 1

Add Stage 0D — Feed eligibility — between specification and environment freeze. A strategy cannot pass Stage 1 or any performance gate using a candidate dataset.

The feed must have:
- one source/provider and exact asset/contract identity;
- timeframe/resolution, source timezone, UTC conversion, DST behavior, session calendar and declared trading-day boundary;
- symbol/contract mapping, roll and adjustment rule where relevant;
- first/last timestamps, coverage, gaps, duplicates, malformed records and volume semantics;
- immutable source revision, size, row count and SHA-256;
- provenance and permitted use/storage/redistribution limits;
- six validation layers: L1 manifest/schema, L2 byte integrity, L3 reproducibility, L4 clock/schema, L5 roll-rule evidence, L6 research eligibility.

The validator is read-only and root-scoped: reject symlinks/junctions/path escape; do not write, extract, repair, regenerate or promote. Reports are immutable and identify validator version/hash, contract version, timestamp, dataset identity and source hashes. Exact and semantic reproduction are separate; research-authoritative requires exact reproduction where the builder/source exists unless a documented exception is owner-approved. Row count alone is insufficient. The validator never auto-promotes.

Current status: no dataset is research-authoritative. NQ 1m, USTEC 1m, 6J 1m, NQ ticks and USTEC ticks remain candidates; GC Chicago 1m is the candidate explicitly designated by the owner as the intended GC source; NT8 GC canonical is blocked_missing_source. The Databento six-session spot-check is sampled evidence only and promoted no dataset. The read-only discrepancy investigation is active; see §7.2.

Segment C's revised data-contract proposal, including these validation and evidence requirements, is PLANNING ONLY. No Stage 0, 1, 2, 3A, 3B or 4 implementation is authorized.

### 4.3 Feed and clock policy

- One strategy validation run uses exactly one feed. Never join CME, CFD, IC Markets or Dukascopy bars inside one run.
- UTC instants are canonical. Preserve original source timestamps, timezone, UTC offset and DST rule. ET (America/New_York) is the primary display; native market clock is secondary when different.
- Trading-day boundaries are declared per feed and firm. Broker rollover, 17:00 ET futures session roll, exchange session and prop reset are distinct. Daily P&L, drawdown, attempts and parity use the declared boundary, not the display timezone.
- Futures contracts and CFD proxies are distinct assets. A CFD index proxy does not validate a futures strategy.
- A continuous futures series records its continuous selection rule and native contract/roll evidence separately. NT8 native rollover metadata is not proof of the continuous series' volume/calendar selection algorithm.
- Every refresh/upload creates a new data version. It never rewrites inputs to a prior run. An upload may supersede an active interval but retains the old revision, audit trail and reversal path.
- Dukascopy is a forward extension only from the first bar after the last uploaded historical bar, and not before 2026-11-01 00:00 UTC under accepted v2.4 source boundary. Keep its feed identity separate. Refresh on the approved six-hour cadence; stale means >12 hours during an open market.
- Asset registry is extensible without code changes. Initial CFD assets: XAUUSD, USTEC, USDJPY, EURJPY, DE40/GER40; S&P 500 later. Futures are separate NQ, MNQ, GC, MGC and 6J contract identities, not aliases to CFD proxies.

### 4.4 Eras, legacy intake and one-shot exams

Retain fixed eras:
- IS: each feed's eligible start through 2021-12-31.
- OOS: 2022-01-01 through 2025-12-31.
- HOLDOUT: 2026-01-01 through 2026-12-31.

Feed start is per feed; do not assume every instrument begins in 2012. Require at least five calendar years of valid IS for a full verdict. Two to under five years caps the verdict at LIMITED. Under two years is INSUFFICIENT.

For every strategy/config existing before this SOP intake, OOS and HOLDOUT default to CONSUMED unless a contemporaneous RUNLOG proves the config did not see them. Stage 4/4b are INFO only for consumed eras. A legacy/consumed-era backtest can be shown as historical evidence with a clear label; it cannot be relabeled a clean one-shot verdict. The next clean exam is forward evidence.

For a new config, OOS is opened once, after freeze and Stage 3 (and Stage 6 where applicable). At Stage 4, count trades first. If <100, log INSUFFICIENT and do not inspect performance; this does not burn the performance read. Once performance is inspected, it is one-shot. HOLDOUT is touched exactly once, only after OOS passes.

As of 2026-12-16, 2026 is not complete. Stage 4b cannot run until the calendar year ends and the complete eligible 2026 feed is finalized and passes Stage 0D. It must never be sampled or previewed early.

### 4.5 Tester and execution model

- Validation gate runs use 1-minute OHLC bars only: MT5 1 minute OHLC and NT8 1-minute bars. Tick-model runs are outside this pipeline and cannot pass a gate. Tick data is not required for the current 1m strategy validation process.
- This does not mean MT5 and NT8 bar-fill semantics are automatically identical. MODEL must state intrabar ordering and tie-break. If one 1m bar can touch both stop and target and true order is unknowable, use conservative stop-first for risk gates and label the path ambiguous. Do not claim exact fill truth from OHLC alone.
- Record bid/ask/spread basis, slippage, commissions, swaps, gaps, session, order handling and tester/platform build. Same-feed and same-cost comparisons only.
- Tick-dependent strategy logic is outside scope. A strategy whose validity depends on tick order must be redesigned as an explicit 1m-bar strategy or remain outside this SOP; do not silently approximate it.

### 4.6 Run identity and immutable evidence

The v2.0 identity tuple (commit + set + cost + feed) is insufficient. Freeze and hash:
- Strategy ID, Implementation ID and immutable Version ID;
- source commit and source hash;
- MODEL/spec version and content hash;
- exact preset/set hash, or explicit shipped-default identity;
- cost-model hash and broker/account currency basis;
- feed ID, data revision/hash, source manifest, transformation/roll revision and validated coverage;
- symbol/contract mapping, tick size, point value, multiplier and currency-conversion source where applicable;
- platform/tester build, 1m OHLC mode and all relevant execution settings;
- engine version/hash if a Python/other port is used;
- SOP version and stage-code version.

Each run emits an immutable structured manifest containing these values, run timestamp, derived seed, sample counts, warnings, metrics, verdict, output artifact hashes and input references. The manifest is the reproducibility record. A human-readable RUNLOG line points to the manifest and its hash; it is not the only record.

RUNLOG remains append-only. A rerun adds a line. Corrections use VOID/CORRECTS; never rewrite old runs. PASS is valid only for its exact full identity. Changing code, MODEL, preset, costs, feed/data revision, symbol mapping, platform/tester settings or engine version voids affected downstream validation layers. Book-level runs list each sleeve run/feed separately; they do not use a fake single feed called mixed.

### 4.7 Stage gates

Keep v2.0 stages, with one sequencing correction: Stage 6 walk-forward is executed before Stage 4 OOS for refit systems.

| Stage | EdgeOS rule |
|---|---|
| 0 | MODEL specification complete; signal, exit, risk, clock, execution assumptions and tunables trace to implementation. No tests until the spec and implementation agree. |
| 0D | Feed passes L1-L6 and is research-authoritative. Candidate/blocked feed = STOP; no performance verdict. |
| 1 | Freeze full identity and immutable data window; test mode is 1m OHLC. |
| 2 | IS only; >=300 closed trades, PF >1.3, positive net expectancy after pinned costs. Fewer trades = INSUFFICIENT. |
| 3 | IS-only type-aware parameter sensitivity. Continuous numeric inputs use -30/-20/-10/0/+10/+20/+30%, snapped to declared legal steps. Boolean/categorical inputs use every explicitly allowed value; time inputs use declared time steps. Paired interactions follow MODEL. No unlisted parameter can change. Across ±20%, retain >=60% base expectancy, PF >=1.0, no sign flips; 1.5x spread/slippage/commission stress remains positive. SPIKE rejects; plateau passes; boundary optimum expands the same grid once, then rejects if it keeps running away. |
| 6 | Refit systems only, before Stage 4. Anchored folds: each test year Y from 2015 through 2021 (or first year with required training history) trains on feed start through Y-1 and tests once on Y. Minimum train 3 years, or 5 years when training activity averages <40 trades/year. Candidate eligibility: >=100 train trades, positive after-cost expectancy, PF >1 and positive Ulcer denominator. Pick by smoothed UPI using training only; exact tie-breaks remain in SOP §6.1. >=70% profitable folds, WF efficiency >=0.5, parameter dispersion <=0.5 of allowed range, <=40% boundary picks. Fixed systems skip Stage 6. |
| 4 | Frozen-config OOS one-shot; >=100 trades, positive after-cost expectancy, PF >= max(1.0, 0.6 × IS PF). Count first; <100 is INSUFFICIENT with performance sealed. |
| 4b | 2026 holdout one-shot after full-year closure and data finalization; same gates as Stage 4. No tuning or follow-up run. |
| 5 | Sleeve Monte Carlo and sizing from OOS only. 5,000 paths; one year of trading activity; 5/10/20-block resampling, most conservative DD result; deterministic seed. DD95* is the 90th percentile of 500 outer bootstrap estimates. Use daily grouping for daily-breach calculations; do not split trades from the same day into independent days. Preserve thin-tail warnings. |
| 5b | Per-book event only: firm/package or live-account change, book composition change, or sleeve add/remove. Research official venue rules and date/source them. Joint calendar-day book Monte Carlo uses 5,000 paths and 5/10/20-day blocks; each sleeve retains its own feed and immutable run. |
| 7 | External platform build vs platform tester replay on same feed/config, minimum one recent live/demo week. >=95% entry+direction reproduction and zero unexplained mismatches. A fix is versioned and replayed. |
| 7P | Python/engine parity against authoritative platform run. Six independent measures in §4.10; no blended score. Build change voids parity for that version. |
| 8 | Forward demo evidence: >=100 trades AND >=6 weeks (whichever completes later), non-negative expectancy, PF >=0.7 × OOS PF, win rate within ±10 percentage points of OOS, zero strategy-logic changes. EdgeOS only reads/imports externally run evidence. |
| 9 | Deployment and monitoring. Deployment is external and owner-confirmed; EdgeOS is advisory/read-only and cannot route orders or disable an EA. |

N_trials is the count of all distinct configurations inspected on IS, including AI candidates and walk-forward grid points, counted once per unique configuration. Keep it cumulative for that Strategy lineage and report for Deflated Sharpe. No OOS/HOLDOUT visibility for generation, optimization or debugging. Stage 6 candidate grids over 5,000 are reduced by the fixed rule in SOP §6.1. No genetic/random optimizer.

### 4.8 R basis and standardized risk

Keep two different R values:
- R_loss: mean absolute losing-trade net P&L per unit size on IS, frozen for the exact strategy/feed/version. It normalizes FORM, Monte Carlo, drawdown and monitoring. It is not the initial stop.
- R_plan: planned initial stop risk including modeled costs, only where a protective stop exists. A deliberate no-stop design has no R_plan and displays “Risk undefined: no protective stop”; do not label it defective. A missing stop that should exist is a data/spec defect. Never infer a stop, contract spec or risk value.

Fixed standardized research basis:
- CFDs: $100 planned stop-risk per trade on a $10,000 reference balance (1% reference risk), only with verified protective stop, tick/point value and cost model. For another account, deployment solver and explicit account risk budget apply; $100 is a standardized comparison basis, not permission to override the solver.
- Futures: one standard mini contract per trade for standardized futures research; calculate dollar stop-risk from the real contract's verified tick size and point value. Do not use micros to normalize futures research. MNQ/MGC and other micros are distinct contract assets. Tradeify micro deployment is a separate deployment sizing contract and must be labeled separately.
- Alternative research views (1% equity, fixed dollar, fixed lots/contracts) are reported only with explicit labels; never silently replace the standard basis.
- Effective deployed size is the smaller of standardized position basis, Stage 5/5b solver result and stricter venue/account limit. If the minimum unit exceeds solved risk, mark NOT PLACEABLE / skip; never round up.
- The proposed 4–50% per-trade live-account ladder is REJECTED. No 1–5 live appetite band maps to a mechanically safe position size. For a standard live book event, ask account size/currency, maximum tolerated drawdown and daily loss limit. The solver applies the smaller feasible risk. The owner does not choose a hidden per-trade percentage.
- Prop profiles remain the single three-position control: conservative P(daily breach) <=2%, P(DD breach) <=5%; normal <=5%/10%; aggressive <=10%/20%. Default normal. These are simulation constraints, not promises of funded success.
- Stage 5 generic reference budget (10% DD / 5% daily loss; DD_tol 8%) is only a pre-ingestion research placeholder. It cannot be treated as a real account or prop limit. Stage 5b must bind the actual firm/account.

The 20% margin below a prop drawdown budget, rho adjustment and DD95* uncertainty procedure remain from SOP v2.0. If rho cannot be measured, use 1.25 and flag RHO-UNMEASURED. Never conceal a minimum-lot infeasibility.

### 4.9 Prop and portfolio policy

- Strategy-level evaluation and book-level evaluation are distinct. A sleeve passing alone does not prove the joint book is safe.
- Each firm/package profile is versioned with official source URLs and access dates. Unverified rules are excluded from compliance/ranking claims and display Unverified/Unavailable. Terms older than 30 days are flagged for refresh; material firm-rule change triggers Stage 5b re-ingestion.
- Daily-start attempts are independent: one attempt starts per eligible trading day with later data; each gets fresh equity and is replayed chronologically. Attempts may overlap. Never restart an attempt within the same day. Outcomes are PASS / FAIL / UNRESOLVED; resolved-only pass statistics and unresolved attempts are reported separately. Do not imply independence between overlapping attempts.
- Joint book Monte Carlo resamples calendar days jointly, preserving same-day sleeve co-movement. Each sleeve keeps its own OOS trades and source/run identity; no blended feed.
- Solver objective remains lexicographic: maximize probability of first payout; ties minimize median days to first payout; ties minimize drawdown-breach probability. No payout probability is shown if firm payout rules are unresolved.
- Portfolio allocation never follows a strategy ranking automatically. Owner must approve book creation, account, risk tolerance and any deployment.

### 4.10 Stage 7P — six separate EdgeOS parity gates

Reference is the authoritative native MT5/NT8 platform run on the exact same feed, window, strategy version, costs and 1m OHLC settings.

1. Entry match: one-to-one match on same asset/direction with entry within ±1 bar. Minimize total absolute entry-time difference. Jaccard = matched / (platform trades + engine trades − matched); threshold >=95%.
2. Exit match: among matched entries, same asset/direction and exit within ±1 bar; threshold >=95%.
3. Per-trade P&L: at least 95% of matched trades have absolute difference <= max(5% of absolute platform-trade P&L, 0.05 R_loss). Report mean, median, p95 and maximum error; do not hide outliers.
4. Trade count: absolute engine/platform count difference divided by platform count <=3%. Report boundary-open/truncated exclusions separately.
5. Aggregate P&L: absolute engine/platform net P&L difference <=3% of max(abs(platform net P&L), one platform R_loss in account currency).
6. Equity deviation: maximum absolute difference between aligned closed-trade equity curves <=1 R_loss, using same start balance and currency basis.

All six gates must pass; no blended percentage compensates for a failed measure. Matching is one-to-one only. Trades truncated by the data-window boundary are excluded from the match denominator and separately counted on both sides. Missing feed bars, timezone ambiguity and unmatched trades are explicit discrepancies, never silently repaired.

A port remains UNVERIFIED PORT until all six pass for that exact version. When the complete parity gate passes at >=95%, EdgeOS may use engine-generated trades for the exact uploaded-data interval validated by that parity run; preserve the original uploaded ledger and hash. Dukascopy forward extension remains separately labeled and is not covered by historical parity. If any parity metric falls below its threshold on two consecutive refreshes, revert the affected display interval to the original uploaded trade history and log the event. A rebuild creates a new version and requires new parity before regenerated history is shown as validated.

Stage 7 live-build parity and Stage 7P engine parity are separate. Neither authorizes live execution.

### 4.11 FORM, reporting and monitoring

FORM retains exactly two controls:
- Window: 100 or 200 trades (default 100).
- Source: Historical or Live.
- Per-trade Sharpe only; never call it annualized. Daily Sharpe (252) and daily PF remain separate diagnostics and are not compared as the same measure.
- Loss-normalized P&L uses frozen R_loss. Fewer than 10 losing trades makes the metric Unavailable.
- Historical uses at least 3× the selected window; Live uses at least 2×. Never blend historical and live samples.
- Circular block bootstrap: 5,000 draws, block length round(N^(1/3)), fixed seed derived from strategy/code identity, evaluation window excluded. E/D percentiles and Critical/Warning/Good thresholds remain as previously accepted. Advisory only; does not automatically pause a sleeve.
- Leave-one-out portfolio attribution reports Carrying / Dragging / Neutral; missing attribution is Unavailable, not zero.

Stage 5/5b Monte Carlo, FORM confidence bands, Deflated Sharpe and live-percentile monitoring answer different questions and retain their own sample, block, seed and annualization rules. Never merge them into one risk score.

Monitoring retains the v2.0 252-trading-day kill window; WATCH at 1.0× DD95*, KILL at 1.5× DD95* capped by DD_tol; 21-trading-day monthly blocks and p25/p5 R/day and p75/p95 DD bands; PULL after 3 consecutive R/day months below p5; 3-trade/8-trade sample rules; 6 insufficient months => DORMANT; 0.5× probation until >=30 trades and >=63 trading days. EdgeOS alerts and records. It does not flatten or disable an account.

### 4.12 Maintenance and retirement

- Every run and data refresh is immutable and auditable.
- Every EA/engine build change requires exact-version parity before its results replace the previously validated display.
- Quarterly: audit actual spread/commission/slippage/swap against available fills; refresh provider/venue licensing notes; check broker/platform contract specs and firm rules; validate account-to-sleeve attribution; review data gaps and stale-feed incidents.
- Monthly: calculate the prescribed live/OOS percentile block and state transitions; log insufficiency.
- January: only after prior calendar year is complete and its feed finalized, roll the completed holdout year into OOS and open the new holdout. Recompute envelopes under a new version; do not rerun a previously consumed holdout. If DD95* moves >10%, rerun affected Stage 5b sizing.
- Annually: review policy constants against prior 12 months of live/forward evidence. A change is a new SOP version; never rewrite old verdicts.
- Any strategy logic change is a new Version and restarts at Stage 2. Execution bug fix is separately versioned and requires affected parity re-run. Cost/feed/platform/symbol changes invalidate affected stages per dependency matrix and are not signal improvements.
- Implementation states: LIVE → WATCH → SUSPENDED → PROBATION → LIVE, or RETIRED. Failed probation retires that implementation version. Three suspensions in any rolling 12 months retires that implementation version. Permanent loss of platform, broker or required feed retires that implementation. No trades for six insufficient months is DORMANT, not proof the edge died; DORMANT is excluded from ranking until valid activity returns. Retiring an implementation does not retire the parent Strategy if another independently validated implementation exists.
- Manual override is an auditable event with actor/date/reason and does not erase the state trigger.

### 4.13 Showcase, ranking and AI variant boundaries

Showcase states:
- RESEARCH / IN-VALIDATION: hypothesis and scope only; no performance claim.
- INSUFFICIENT: show state and exact missing sample/data reason; no pass-like performance summary.
- LIMITED: display limited-history qualification and exact feed span; keep out of full VALIDATED tier.
- VALIDATED: derived statistics from exact validated implementation/version/run only; disclose instrument, provider/feed, data era, sample size, R basis, costs, tester mode and hypothetical nature. No source, private parameter values, set files or execution secrets.
- UNVERIFIED PORT: never present Python-generated results as platform strategy results.
- CONSUMED OOS/HOLDOUT and CONTAMINATED-BASELINE: display wherever relevant.
- SUSPENDED / RETIRED / DORMANT: preserve historical evidence but remove active recommendation/ranking eligibility.

Every backtest/showcase result is labeled STANDARDIZED HYPOTHETICAL. Uploaded live/demo results are labeled RECORDED EXECUTION with account scope, source and coverage. Never blend them into one equity curve without explicit scope separation.

Ranking is a separate backlog item, not a validation gate and never capital allocation. Retain proposal for later spec: hard gates (VALIDATED, >=300 trades, not suspended); equal-weight percentile rank of OOS UPI, lower confidence bound of OOS expectancy, WF efficiency where applicable, and live monitor state where present. LIMITED/consumed/insufficient samples are separate tiers, not hidden zeroes. Show rank uncertainty; prop compatibility is separate. Do not implement ranking as part of the active data investigation.

AI variants may change only MODEL §8 tunables within declared ranges. Structural signal/exit/risk changes are a new Strategy/Version and restart at Stage 2. Every distinct candidate counts toward N_trials. No OOS/HOLDOUT access. No automatic promotion. Variant generation is backlog until a separate implementation plan is authorized.

Framework self-validation is backlog: negative/no-edge controls, overfit controls, planted-edge positive controls and calibration of DD95*/monthly envelopes against later realized outcomes. Do not claim the validation framework is empirically calibrated until these tests are built and evidenced.

## 5. MODEL and RUNLOG template decisions

The retrieved Library files are the agreed source templates:
- MODEL-TEMPLATE.md — per-strategy specification.
- RUNLOG-TEMPLATE.md — append-only run ledger.

Decisions:
1. MODEL is private and specific to one implementation/version. The canonical Strategy record may link multiple implementation records; one shared MODEL must not conceal MT5/NT8 differences.
2. Retain hypothesis, falsification, instruments, clocks, entry/exit, execution guards, forbidden behaviors, intentional design properties, tunables, historical evidence, change log, monitoring and engine-port sections.
3. MODEL instances, exact rules, source, set files and binaries stay in a confirmed private strategy store. Do not copy them into EdgeOS app code, public surfaces, public issues or screenshots. EdgeOS repository is private today, but it is the product/application repo, not the default home for proprietary strategy payloads.
4. Do not edit MODEL and strategy code in the same commit. MODEL/spec hash is part of run identity.
5. Keep RUNLOG append-only. Use a structured run manifest as the full reproduction record; RUNLOG is the index.
6. Book run manifests reference each sleeve's exact prior run/feed separately. Never call a multi-sleeve book a single blended feed.

Templates remain in the Library; this journal records decisions and does not move or mutate those files.

## 6. EdgeOS product and analytics decisions consolidated from prior sessions

### 6.1 Strategy and research product

- Strategy Library owns the strategy family. Strategy detail preserves separate cards and the Results, Chart, Trades, Risk and Prop Firm surfaces; no shrink to one giant comparison card or cloned RoboQuant layout.
- Identity is Strategy → Implementation → Version → Run. Named parameter configs are distinct from source and results. Result, run, config and version must not be conflated.
- Research cases/folders are local, per case/strategy/chat and explicitly linked. Artifacts belong to a real chat and/or strategy/case; no implied global cloud persistence.
- Builder strategy generation, code export and backtesting are future capabilities gated by a real engine, reproducible run contract, test controls, privacy and validation. Do not show fake Run/Replay/Optimize/Compile/Deploy controls.
- AI does not silently change code or improve parameters from OOS/HOLDOUT. It may explain and propose; exact candidate/version/test trace remains.
- RoboQuant is a capability reference, not an authority on strategy validity/profitability. Claude and RoboQuant adaptations require a written petition with exact behavior, sequence, dependencies, privacy and acceptance criteria before structural implementation. No wholesale copy of brand/layout.
- Actual result analytics require real completed trades and real source data. Missing ledger inputs produce unavailable cards. Never infer attribution from account name, P&L or visual proximity.

### 6.2 Metrics and charts

- Overview equity is risk-normalized by default because contracts and risk units differ; raw equity is an explicit alternative.
- Preserve per-trade and daily metric distinctions. Daily PF / daily Sharpe (252) are not FORM per-trade Sharpe.
- Trade paths, excursions, heatmaps, benchmarks, regime breakdown and confidence intervals require matching source data and known denominators. A chart without its underlying series is Unavailable, not synthesized.
- Preserve real source period, costs, currency and sample size. Incomplete periods and incomplete Myfxbook history are explicitly labelled.
- Myfxbook snapshots are limited to the provider's last 50 trades; never represent them as a complete account ledger.

### 6.3 Accounts and integration

- Current account integrations are read-only. Direct MT5 ingest-only EA every five minutes is the prioritized route; it must not contain order execution. Myfxbook remains read-only and is not a complete history source. NT8 ingestion follows later.
- Account-to-strategy attribution uses exact magic IDs and/or comment tokens (examples C1, X9, OD), never guessed attribution. Unmatched activity remains unmatched.
- Multi-strategy account curves use actual matched strategy ledgers plus total; account names or balance changes alone do not prove ownership.
- Myfxbook API/read-only and account sync scope must preserve 8-account use and approved cadence. Credential vault, 2FA, audit logging, privacy and independent review precede any investor-storage/access change.
- Accounts are a child of Portfolio, not a separate rail-level product. No fabricated zero starting balances, book totals or prop compliance.

### 6.4 Strategy engine architecture

- One authoritative implementation per formula. Heavy statistical calculations run in the Python engine or approved deterministic service; browser renders versioned result bundles and does not recalculate the same formulas independently.
- Native MT5/NT8 tester feasibility, licenses/terms, headless capability and local runtime constraints must be checked before committing to a Python-only path.
- If native automation is unavailable, Python and code generation may support testing in the owner's own terminal. Code translation is not platform parity; each implementation requires compile, run, parity and validation evidence.
- Backtest retirement is allowed only after parity for the exact tested version. Preserve raw OHLC, immutable result identity, reference export hash and individual parity metrics. A later rebuild is a new version and parity run.
- USTEC index CFD and NQ futures are distinct assets. A CFD proxy trade must be labelled as such and cannot be described as a live futures trade.

### 6.5 Data, risk and prop details

- Existing uploaded history is the historical base. Dukascopy is a separate forward extension under accepted v2.4 boundary, not a history-primary replacement.
- Uploads replace the active Dukascopy interval by default but preserve old revision, provenance, run history and rollback. New engine run is recorded; old result is marked superseded, not erased.
- Data tiers are NATIVE / LIVE / ENGINE-SIM / ENGINE-VALIDATED. ENGINE-SIM or unverified port is not a validated platform result.
- Existing NQ standardization is one mini; Tradeify micro deployment is a separate size. Never apply undocumented /10 or per-micro label. Raw contract and tick-value evidence decides.
- Prop rules are versioned by firm/package and effective date. Strategy and account prop views are distinct; unknown/stale rule details are Unavailable and excluded from verified ranking.
- Prop simulation reports stage-specific pass probability, days, breach causes, survival/payout estimates and sizing under actual rules. Do not imply independent attempts when calendar overlap exists.

## 7. Historical project decisions and active status

| Workstream | Status at 2026-12-16 | Binding boundary / next action |
|---|---|---|
| PR #53 Batch 1 | ACCEPTED, open, unmerged | No merge/deploy. Acceptance limited to narrow detail-basis CI correction. |
| PR #54 Apex Segment 0 | ACCEPTED, open, unmerged | No merge/deploy. Explicit purchase and official Passed clocks; no Wrangler preview fix. |
| Segment B data reconciliation | ACCEPTED | Read-only report; four discrepancies reconciled. |
| Segment C data contract | PLANNING ONLY | Three pre-Stage-1 additions accepted: strict read-only root guard; immutable evidence; exact-vs-semantic reproduction. No implementation. |
| Databento six-session spot-check | COMPLETE / report received | Six sessions only, no ticks, credits-only; reported cost $0.02953119576, remaining credits $119.45, nine originals unchanged. No dataset promotion. |
| Databento discrepancy analysis | IN PROGRESS | OpenCode authorized for read-only investigation of saved NQ/GC/6J samples and local lineage only; no network, API, spend, extraction or source edits. Stop after report. |
| Z.ai | RETIRED | No further Z.ai tasks. Review landed commits and outstanding CI/test issues through existing issue register; do not accept claims without evidence. |
| EdgeOS runtime/product | Existing branch/PR gates apply | Do not bundle validation-policy work into runtime UI, API, account, Worker, D1, scheduler or engine implementation. |
| HostBrr / Data Scout | Placement not approved | Do not co-locate Data Scout/HOST-0 with live trading VPS. Host quality metrics not independently established. |
| Portfolio-Research private payload store | SECURITY CHECK REQUIRED | Verify repository visibility/access before storing MODEL/source/set/binary/ledger material. If unsure, keep payload local/private; no move or purge without authorization. |

### 7.1 Segment B findings preserved

- NQ 1m canonical and manifest are the existing research base, but its native 94-entry rollover record and later 95th future metadata entry are separate from the declared 18:00 ET volume-based continuous roll. Actual implementation evidence remains required.
- Owner designated CME Data/OHLC/GC/Chicago time 1m.7z as intended GC dataset. It remains candidate; NT8 GC canonical is blocked_missing_source. Friend-purchase claim is owner-provided provenance, not independently verified chain of custody or license.
- USTEC's 19,904-row increase is an appended update after overlap verification; prior audit is predecessor evidence. Historical backup files were absent.
- NQminute.7z was not present in the scoped local tree; only an old external path/reference exists.
- Nine baseline files were reported unchanged in Segment B; no originals were edited.

### 7.2 Databento results preserved

- NQ 2015-05-12 / NQM5 and 2023-01-17 / NQH3: timestamps/counts align; partial OHLCV differences. Samples do not test a roll switch.
- GC 2013-03-14 / GCJ3 and 2019-11-13 / GCZ9: timestamps/counts align; partial OHLCV and volume differences. Chicago timezone interpretation remains provisional; archive ends 2026-07-01 local and has a reported 121.666-day tail gap against missing NT8 record.
- 6J 2022-03-17 / 6JM2 and 2025-12-16 / 6JH6: timestamps/counts and much volume align, but nearly all OHLC rows differ by small systematic offsets; cause unresolved.
- Billing portal readback: $0.00 current balance, $119.45 remaining credits, usage-based enabled/no limit at both readings. Reported historical-data request estimate total $0.02953119576. No further requests authorized.
- All nine baseline originals were reported size/SHA unchanged; downloaded samples and report remain under the Windows external-verification directory, not in this repo.

## 8. Backlog register and sequencing

No duplicate feature IDs are created. Extend canonical GitHub issues and existing register rather than create competing trackers.

| Priority | Existing ID / Issue | Work to backlog | Dependency / acceptance |
|---|---|---|---|
| P0 | GOV-01 / #1 | Finish governance consolidation; maintain this append-only journal; investigate branch protection / required CI. | Main currently unprotected. Do not change repo settings without owner authorization. |
| P0 | DATA-01 / #23 | Canonical feed/data contracts, source/time/roll provenance, L1-L6 eligibility and immutable dataset versions. | Segment C remains planning-only. Stage 0D implementation requires separate authorization. |
| P1 | ENG-01 / #28 | Python research/backtesting engine, immutable run manifests, OOS-only envelope rebuild, Monte Carlo, reproducible analytics and negative/positive controls. | Requires approved datasets, data contract, native reference exports and authorized stage. |
| P1 | PLAT-01 / #45 | MT5/NT8/Python platform capability and exact parity contract. | Native tester/license feasibility; six independent 7P measures; no portability claim from code translation. |
| P1 | DATA-02 / #37 | Upload/source replacement, revision history, rollback, source labels and rerun records. | Preserve originals and feed segregation. |
| P1 | DATA-03 / #48 | Dukascopy six-hour refresh and NT8 CME export/source-preserving storage. | Respect v2.4 boundary and stale >12-hour open-market flag. No data blending. |
| P1 | RPT-01 / #29 | Backtest reporting, research-vs-recorded execution comparison, immutable artifact links and drawdown/period analysis. | DATA-01 ledger/metric contracts and exact run identity. |
| P1 | INT-01 / #25 | Direct MT5 ingest-only EA, Myfxbook reconciliation, magic/comment attribution and unmatched trades. | Read-only/security review; Myfxbook last-50 limit; NT8 later. |
| P2 | PORT-01 / #32 | Strategy/account Prop Firm simulator and joint book MC. | Official dated rules, OOS-only sleeves, calendar-day bootstrap, profile solver; no compliance inference. |
| P1 | LIB-01 / #27 | Strategy Library ownership and detail surfaces. | Strategy/Implementation/Version/Run identity and honest unavailable states. |
| P1 | UI-09 / #10 | KPI and Max Drawdown definitions. | Shared metric definitions from DATA-01/FORM; no duplicated browser formulas. |
| P2 | M1 | Ranking and showcase standard. | Backlog only; validated gates, separate LIMITED/legacy tiers, rank uncertainty, never automatic allocation. |
| P2 | M2 | Live-vs-OOS monitoring and drift. | Envelope artifacts, read-only ingest, 21-day percentile and 252-day kill rules. |
| P2 | M3 | Strategy lifecycle state machine. | M2 first; alerts only, manual operational actions. |
| P2 | M4 | Framework self-validation/calibration. | Negative controls, overfit controls, planted-edge controls and prospective coverage tracking. |
| P2 | M5 | AI variant-generation and experiment-budget protocol. | MODEL §8 tunables only, N_trials tracking, no OOS/HOLDOUT visibility; separate design. |
| P2 | M6 | Maintenance calendar, source licensing watch and implementation retirement automation. | After data registry, account attribution and monitoring exist. |

No backlog row authorizes implementation by itself. Immediate authorized work remains the read-only Databento discrepancy analysis only.

## 9. Immediate operating order

1. Let OpenCode finish the already-authorized read-only Databento discrepancy investigation. Do not send another task or widen scope before its report.
2. Review that report against saved samples and lineage. Do not promote NQ, GC or 6J.
3. Keep Segment C planning-only until owner separately authorizes Stage 0. The three pre-Stage-1 requirements remain mandatory.
4. Keep PR #53 and #54 accepted but unmerged. No main push, merge, release, deploy or Wrangler preview change.
5. Treat this journal branch as documentation-only. Review exact diff and CI separately. Do not write validation engine/data/runtime code in this work.
6. After the read-only investigation closes, prepare a separately scoped implementation petition for formal SOP v2.1 / MODEL / RUNLOG changes. Do not place proprietary strategy models or test artifacts in this repository.

## 10. Source references

- Owner-supplied VALIDATION-SOP.md v2.0, dated 2026-12-14.
- Library MODEL-TEMPLATE.md, aligned to SOP v2.0.
- Library RUNLOG-TEMPLATE.md, aligned to SOP v2.0.
- Library EDGEOS-ADMIN-BRIEF(1).md, updated 2026-12-14.
- docs/BACKLOG.md, docs/PROJECT-STATE.md, docs/CHANGELOG.md and docs/research/CLAUDE-ROBOQUANT-PETITION-2026-12-01.md.
- GitHub repository/branch readback and PR #53/#54 readback on 2026-12-16.

---

## 11. Append-only journal entries

### AJ-2026-12-16-001 — Validation SOP and templates reviewed; EdgeOS policy resolutions recorded

**Source:** Owner's request; supplied VALIDATION-SOP v2.0; retrieved MODEL and RUNLOG Library templates; EDGEOS-ADMIN-BRIEF; existing EdgeOS decisions and repository state.  
**Authority:** Owner delegated project-admin review and resolution of open process questions.  
**Status:** ACCEPTED as an EdgeOS admin policy addendum for planning. Formal SOP/template implementation remains BACKLOG and requires its own approved work stage.

**Decisions:** Adopt Strategy/Implementation/Version/Run identity; add Stage 0D data eligibility; require L1-L6 and immutable source/run evidence; retain 1m OHLC-only testing but explicitly label OHLC intrabar uncertainty; preserve consumed-era and one-shot rules; execute Stage 6 before Stage 4; add full identity hashes; retain R_loss/R_plan distinction; adopt established CFD $100-per-$10,000 reference and one-mini futures standard; reject the 4–50% live risk ladder; preserve prop profiles and joint book MC; align 7P to six independent EdgeOS parity measures; keep read-only monitoring and owner-confirmed external deployment; adopt human RUNLOG plus immutable structured run manifest; preserve source privacy; define maintenance, dormancy and retirement behavior.

**No implementation performed:** no SOP, template, strategy, data, engine, site, account, Worker, D1, schema or runtime file changed. Current OpenCode Databento discrepancy investigation remains untouched.

**Backlog mapping:** GOV-01 #1, DATA-01 #23, ENG-01 #28, PLAT-01 #45, DATA-02 #37, DATA-03 #48, RPT-01 #29, INT-01 #25, PORT-01 #32, LIB-01 #27, UI-09 #10 and M1–M6 in §8.

**Next action:** preserve this record; after current read-only task closes, submit a separately authorized SOP v2.1 implementation petition. End of entry.


### AJ-2026-12-16-002 — Owner clarification: merge SOP; Python live-forward; deployment; showcase and private-data boundaries

**Source:** Owner's explicit correction and acceptance, 2026-12-16.  
**Authority:** Direct owner instruction.  
**Status:** ACCEPTED. This entry supersedes conflicting statements in AJ-2026-12-16-001 and the earlier sections identified below. It does not alter the underlying SOP v2.0 source or any historical run verdict.

#### A. Validation SOP relationship — merge and improve, do not wholesale replace

The admin addendum is a set of EdgeOS-specific clarifications and improvements to the agreed SOP v2.0, MODEL and RUNLOG templates. It is not a replacement SOP and must not discard sound existing provisions merely because a more detailed EdgeOS treatment is needed.

For SOP v2.1 drafting:
- Preserve every compatible v2.0 rule, section, rationale, field and control.
- Integrate EdgeOS-specific rules into the appropriate existing section; avoid parallel duplicate rulebooks.
- Where an existing rule is incomplete, refine it while preserving its intent.
- Where a genuine conflict exists, state the exact conflict, retain the source rule in change history, and document the narrow EdgeOS amendment and reason.
- Keep original source documents and old run verdicts immutable. Version the merged SOP and templates; map old fields to new fields rather than silently deleting them.
- Stage 0D, immutable evidence, exact/semantic reproducibility, complete run identity and other addenda remain requirements, but must be integrated into the existing process rather than used to erase compatible SOP content.

#### B. Execution and forward evidence — corrected EdgeOS capability model

The statements in AJ-001 §§2.1–2.2, 3, 4.7 Stage 8/9, 6.3 and 6.4 that imply EdgeOS cannot execute or deploy Python strategies are superseded.

EdgeOS has three distinct execution/evidence lanes:

1. **EdgeOS Python live-forward lane.** EdgeOS can deploy and execute Python strategy signals on command within its own Python runtime. This is not broker execution: it does not connect to a live/demo broker to place orders. It is a genuine live-forward signal test, not a historical backtest, and must be labelled **PYTHON LIVE-FORWARD**. Its data is updated by the accepted direct six-hour stream cadence, so observations are delayed/stale by up to the refresh interval plus processing delay. Every signal/run records source feed, last data timestamp, observation timestamp, lag, runtime/version/config hashes, errors, restarts and gaps. It must never be described as tick-live or broker-filled execution.

2. **Native platform forward lane.** An MT5 or NT8 implementation may be deployed to a VPS/host with the corresponding terminal and run there. The terminal/platform becomes the source of platform-specific forward trades and fills, imported into EdgeOS through read-only ingestion/reconciliation. MT5 evidence and NT8 evidence are separate implementation records. This is distinct from Python live-forward evidence; neither automatically proves the other.

3. **Broker/account execution lane.** Native MT5/NT8 terminals may connect to broker or prop accounts outside EdgeOS. EdgeOS may prepare, package, command or monitor deployments and ingest resulting evidence, but it does not itself hold broker credentials for order routing or place broker orders. Native account execution remains in the terminal/broker environment. No direct EdgeOS-to-broker execution is authorized by this clarification.

**Deployment semantics:** “Deploy” in EdgeOS means publish/activate a selected strategy implementation/configuration in a specified runtime target (Python runtime, MT5 terminal or NT8 terminal) after an explicit command and recorded authorization. It does not mean “send orders to a broker.” Deployment is a real product capability, not a fake button. Command-triggered Python execution is permitted within its isolated non-broker runtime. Platform terminal deployment is permitted only through a defined, audited adapter/agent and target confirmation. A deployment record must identify target, host/terminal/runtime, implementation/version/config, data source, command actor/time, artifact hashes, state and rollback version. Secrets are handled by a vault/secure session, never journaled or exposed.

**Forward evidence taxonomy:** PYTHON LIVE-FORWARD, MT5 LIVE/DEMO FORWARD, NT8 LIVE/DEMO FORWARD, and BROKER RECORDED EXECUTION are distinct. Each has its own source, fill semantics, clock, costs, gaps, sample count and confidence. Stage 8 must be expanded to evaluate each lane separately. Python forward results cannot be called MT5/NT8 results; platform results cannot be inferred from Python signals; broker fills cannot be inferred from terminal signals alone. A no-broker Python run is not a failed or lesser form of forward test; it answers a different question.

#### C. Data source and publication — separate validation from intake

The owner's existing PC datasets are the source material EdgeOS must work with. CME and other validation processes exist to measure and document data quality, lineage, consistency and limitations; they are not a veto that causes the owner's datasets to be discarded or omitted from the product.

Adopt two separate decisions:

- **Intake/standardization eligibility:** after source-preserving cleaning, normalization and standardization, the owner's dataset can be registered and stored in EdgeOS with its actual status, provenance, coverage, gaps, mismatches and confidence. Candidate or partially consistent data can be present and usable for explicitly labelled display, exploration or additional testing where the user accepts the limitation. Do not silently substitute Databento or another vendor as canonical.
- **Research verdict eligibility:** a dataset that has not passed the required validation layers cannot support a RESEARCH-AUTHORITATIVE claim or a full SOP performance pass. It can still support diagnostic/experimental runs labelled with exact data-quality limitations. Stage 0D governs the strength of claims, not whether the owner's data is allowed to exist in EdgeOS.

The standardized, cleaned owner datasets are intended to be registered in the site. Preserve original uploads, raw data, transformations, hashes, revisions and provenance. Never rewrite source files in place. Databento spot checks remain external validation evidence, not replacement data. No extra Databento download or spend is authorized.

#### D. Product access and privacy — owner-approved tiered visibility

The earlier blanket rule that showcase set files and all strategy material must be private is superseded. EdgeOS is a private-use product for the owner and a small number of invited friends, not a public marketing site. That does not mean every feature must require login.

Adopt these access classes:

| Asset / capability | Access policy |
|---|---|
| Strategy showcase/detail pages and strategy visuals | Sitewide, no login required. |
| Showcase set files/presets explicitly designated shareable | Sitewide, no login required. |
| Strategy source files, source exports and protected implementation internals | Login required. |
| Chart visuals embedded in strategy detail/showcase pages | Sitewide, no login required. |
| Raw chart/history data, data downloads, extra backtests and optimization using stored chart data | Authenticated user only; enforce authorization server-side. |
| Account data, account history, balances, trade records and private portfolio details | Authenticated, per-user/per-account authorization. |
| Broker passwords, investor passwords, API keys, 2FA and private signing credentials | Never displayed or stored as readable user-facing data; use secret vault/secure credential handling. |
| Runtime/deployment controls | Authenticated and permission-checked; command and target recorded. |

Sitewide means available within the EdgeOS application to its intended viewers; it does not authorize publishing data to GitHub, search engines, a separate marketing site or an unapproved public artifact store. Publicly viewable showcase assets must be deliberately classified as shareable. Do not expose source code, account payloads, raw historical data or secrets through page source, API responses, static assets or predictable storage URLs.

**Security requirements:** implement user/session authentication, per-user ownership/ACL checks, secure session handling, least privilege, CSRF protection where applicable, server-side authorization for every protected data/API/download action, secure secret vault, no credential echo, audit events for access and deployment, safe logout/revocation, session expiry and device/session management. UI hiding is not authorization. Sitewide assets must be explicitly allowlisted. Account isolation must be tested across users, devices and API routes. No security weakening is authorized; this entry defines intended product access, not permission to implement auth/schema/Worker changes in the active batch.

#### E. Corrected policy mapping and superseded wording

Apply this entry as the controlling interpretation when drafting SOP v2.1 and product specifications:
- AJ-001 §2.1: EdgeOS is a research, validation, analytics, portfolio, monitoring **and strategy deployment/runtime orchestration** product. It can execute Python signals in its own non-broker runtime.
- AJ-001 §2.2: replace “no live trading/order placement/broker routing” with the precise boundary: no direct EdgeOS broker order routing or broker order placement. Python signal execution and command-triggered runtime deployment are allowed. MT5/NT8 terminal deployments may execute in their own platform/broker environment; EdgeOS ingests resulting evidence read-only.
- AJ-001 §3: deployment is not merely an external owner-confirmed event. EdgeOS supports command-triggered deployment to defined runtime targets. Broker/account execution remains outside EdgeOS. Owner confirmation is required for consequential target/account changes and first deployment; authorized routine redeploy/restart can follow a separately approved policy.
- AJ-001 §4.7 Stage 8/9: split forward evidence into Python, MT5, NT8 and broker-recorded lanes; define lane-specific thresholds and no cross-lane inheritance. Deployment is an EdgeOS capability with explicit target, permissions, audit and rollback.
- AJ-001 §4.13 and §5: sitewide showcase visuals and designated shareable set files are allowed. Source and account data remain protected according to the access matrix above.
- AJ-001 §6.3–6.4: preserve read-only account ingestion, but permit EdgeOS Python runtime execution and command-triggered deployments; permit MT5/NT8 terminal deployment through controlled adapters, without direct broker order routing by EdgeOS.
- AJ-001 §8: update issue descriptions/backlog acceptance criteria to reflect Python runtime, six-hour live-forward feed, platform-specific forward lanes, deployment orchestration and tiered data access. Do not create duplicate feature IDs.

**No implementation authorized by this clarification:** this is a binding product/policy decision for future specifications. It does not authorize changes to current OpenCode batch, runtime, Worker, D1, schema, auth, deployment, data ingestion, engine, VPS or account state.

**Next action:** append this entry to the Admins Journal and link it from PR #55. After the current OpenCode report is received and reviewed, revise the SOP v2.1 implementation petition and relevant backlog descriptions to integrate—not replace—the accepted source SOP. Until then, do not issue new agent work.


### AJ-2026-12-16-003 — Owner corrections: unified validation standard, Python-first research, portfolio sizing and separate EdgeOS operations

**Source:** Owner's direct instructions in the 2026-12-16 admin conversation.  
**Authority:** Direct owner instruction.  
**Status:** ACCEPTED for Validation SOP v2.1 and the three templates. This entry supersedes conflicting planning language in AJ-001/AJ-002. It does not authorize deployment or implementation of the future EdgeOS Operations system.

#### A. One validation standard, wherever execution occurs

There is one Validation SOP governing local PC work, other off-site/local machines and EdgeOS. No separate on-site and off-site validation standards. Execution runners and artifact storage may differ, but stage definitions, formulas, evidence requirements, thresholds and verdicts must remain the same.

The current private Library copies of `VALIDATION-SOP.md`, `MODEL-TEMPLATE.md` and `RUNLOG-TEMPLATE.md` have been updated to v2.1. The previous file contents remain in Library version history. v2.1 is the single current working standard; v2.0 remains historical provenance for old runs and is not an alternative operating procedure.

Do not place completed MODEL files, strategy rules, private constants, tester exports or account records in the public `EricOsas/Portfolio-Research` repository. The current validation documents remain in private storage. Any future repository copy must be in a confirmed private repository.

#### B. Python-first research and later platform ports

- Python is the first/reference research implementation. The initial strategy MODEL, historical tests, robustness and research verdict are created against the feed appropriate to that strategy's actual market. CME is the reference for the applicable futures strategies; it is not mandatory for CFDs or every other market.
- A strategy may proceed to a platform port only after it reaches the owner's selected research-readiness threshold. A port gets a separate Implementation ID and version; it does not force an unchanged Python research implementation to repeat its historical tests.
- NT8/C# futures ports can be compared directly with Python when they consume the exact same standardized NQ/GC data revision. The necessary check is trade/logic parity on the same inputs, not a second research campaign.
- MT5 parity typically uses the selected broker/server's CFD history and tester. The user runs Strategy Tester on their PC and uploads the exported results to EdgeOS. If the bars differ from Python's original research feed, first isolate data differences; where bars are exportable, replay Python on the exact same exported bars before assessing implementation parity.
- Every platform repair/retest is a new version/run. Prior attempts remain available while the parity case is unresolved. Temporary raw tester exports are deleted when the parity case closes; hashes, summaries, mismatch classifications and deletion evidence remain.

#### C. Data source and vocabulary corrections

Retire `CANDIDATE` as a general dataset status. Use the descriptive states `RAW`, `STANDARDIZED`, `READY`, `LIMITED` and `BLOCKED`, with the exact reason. Data intake/standardization and the strength of the claim supported by a run remain separate.

- Owner's NQ 1-minute dataset is the designated primary NQ source and standardization reference. Preserve it and its source hash.
- Owner's GC Chicago-time dataset is the intended GC source; normalize it to the NQ reference schema while preserving raw records and original time basis.
- USTEC is considered close to ready and must not be rebuilt unnecessarily; apply the same documented checks.
- IC Markets is the first MT5 broker feed to benchmark, symbol by symbol. It is not automatically selected as the final default until coverage, gaps, clocks, symbol specifications and reproducibility are measured.
- “MetaQuotes data” must mean a particular connected server/feed. MetaTrader history is requested from the connected trade server; do not assume one universal MetaQuotes history set or claim it is deeper than IC Markets without a comparison.
- Dukascopy is only for Python live-forward signal testing on the approved six-hour refresh cadence. It is not a historical backtest source and cannot validate historical strategy performance.

The earlier Stage 0D quality checks remain useful, but the validator must not reject or exclude owner datasets merely because another vendor differs. Clean and standardized owner datasets remain intended EdgeOS research inputs with their true limits recorded.

#### D. Stage 5 / 5b corrections

Stage 5 characterizes a strategy's own risk using its actual native sizing method and historical behavior. Supported methods include fixed lots/contracts, fixed dollars, fixed balance, balance percentage, compounding, stop/range/volatility-variable sizing and intentional no-stop designs. `R_loss` is a normalization measure where meaningful; `R_plan` exists only where a protective stop exists. No-stop, wide-stop, historical-loss and variable-risk systems are not automatically defective or unplaceable.

Stage 5b is a standard book allocation/sizing solver. It replaces the old live risk ladder, the 1–5 risk appetite scale and the simplistic rule that any minimum lot above one theoretical risk number is automatically NOT PLACEABLE. It must combine actual strategy sizing behavior, account equity/currency, daily and overall loss limits, official firm rules, margin, contract economics, legal increments, daily co-movement, tail losses and marginal contribution to book risk. The proposed size must be feasible under the actual account/package constraints.

- Standard live accounts use owner-provided account constraints; no generic live percentage ladder.
- Prop books use verified current official rules and chronological attempt/reset handling; no prefilled conservative/normal/aggressive substitute for the actual rules.
- A strategy's actual fixed-balance, fixed-lot, range-based or no-stop behavior is preserved and simulated. A minimum size only becomes unplaceable when the full account/firm/margin model shows that it violates a binding constraint.
- NQ/GC signal data may be mapped to MNQ/MGC execution economics. One mini is not a mandatory risk basis for execution. Contract tick/point value, multiplier, fees, margin and increments remain explicit.

#### E. EdgeOS operations are outside the Validation SOP

The owner clarified that the future EdgeOS Operations system is separate and has not yet been fully specified. Stage 9-style terminal/deployment operations are removed from Validation SOP v2.1. The validation SOP continues to provide research, parity, forward evidence and risk envelopes that the Operations system can consume.

Owner-intended future capability:
- A companion EA/probe on each registered terminal provides telemetry, health checks, deployment reports and a control channel.
- The on-site AI can monitor multiple terminals/accounts, inspect daily issues, diagnose faults, coordinate approved fixes and report per-deployment/per-terminal/book metrics.
- Monitoring states and exposure policies are intended to drive actual configured exposure actions, not merely static/read-only display or advisory hints.
- Under objectively defined thresholds and permissions, the probe is intended to support deployment management, reduce/restore exposure, disable managed strategy instances and flatten positions within its authorized scope.
- The owner also wants the AI to diagnose, fix and publish strategy updates. The detailed release/approval boundary remains unresolved and must be set in the separate Operations specification.

Safe design boundary for that future specification: terminal actions must be scoped to registered EdgeOS-managed strategy instances/accounts and reliably attributed positions; do not affect unrelated/manual trades. Separate operational remediation from strategy-logic changes. Until the owner defines unattended strategy-change release authority, the safe default is to create a tested/validated release candidate and request authorization before replacing live strategy logic.

This decision supersedes AJ-001/AJ-002 wording that limited monitoring to read-only alerts or prohibited all automated terminal disable/flatten actions. It does not authorize building or activating the probe, granting account/terminal permissions, changing exposure, disabling or flattening any current position, or publishing a strategy update.

#### F. Keep EdgeOS grading systems separate

Do not merge the following into one score or let one imply another:
1. SOP research/validation gate results.
2. Strategy ranking/showcase grade.
3. FORM historical/live rolling analytics.
4. PROP/account fit and book allocation.
5. Per-lane forward evidence.
6. Operational monitoring state and exposure/action policy.

FORM retains its approved two controls: Window 100/200 (default 100) and Source Historical/Live. Ranking, PROP, monitoring and operational state use their own rules and identities. An SOP PASS is not automatically a high rank, prop fit, live health state or permission to deploy.

#### G. Existing backlog mapping — descriptions/acceptance criteria to reflect this entry

Reuse existing IDs; do not create duplicate trackers:
- **DATA-01 #23 / DATA-02 #37 / DATA-03 #48:** owner data standardization and version preservation; specific server/feed identities; Dukascopy live-forward only.
- **ENG-01 #28:** Python-first reference research, strategy-native sizing, immutable manifests and deterministic risk profiles.
- **PLAT-01 #45:** per-platform Implementation IDs, same-data parity first, MT5 broker-feed comparison, export version chain and temporary retention.
- **INT-01 #25:** companion EA/probe, terminal health telemetry, trade attribution by magic/comment and unmatched-trade workflow.
- **PORT-01 #32:** standard book allocation and actual firm/account constraints; no generic live-risk ladder.
- **RPT-01 #29 / UI-09 #10:** preserve metric definitions and separate validation, ranking, FORM and PROP outputs.
- **M2 / M3:** monitoring-driven exposure actions and operational lifecycle, not alerts-only; detailed thresholds/actions belong to the future Operations specification.
- **GOV-01 #1:** maintain the append-only decision journal and review release/authorization boundaries.

**No implementation performed:** no terminal probe, EA, site automation, exposure change, account action, deployment, strategy logic change, public repository change or data-source switch was made. Current OpenCode read-only Databento discrepancy work remains undisturbed. This journal entry is not a new instruction to interrupt that batch.

**Open owner decision for the future Operations specification:** whether the AI may autonomously publish and activate a strategy-logic update in a live terminal after automated tests/parity, or must always stage it for owner approval. Until decided, owner approval is required for live strategy-logic replacement.


### AJ-2026-12-16-004 — Stage 5 legacy risk evidence and deterministic book solver detail

**Source:** Admin consistency review of Validation SOP v2.1 following AJ-003 and the owner's requirement for a conventional but strategy-aware Stage 5b allocation process.  
**Authority:** Admin implementation detail within the owner-approved scope for Stage 5/5b; exact account/firm limits remain owner-supplied or sourced from official rules.  
**Status:** ACCEPTED into the current v2.1 documents. No new terminal/site automation authority.

#### A. Separate clean validation evidence from usable risk evidence

A strategy's OOS history may be consumed for research validation while still containing real observations useful for estimating book risk. Stage 5 therefore has separate evidence classes:

- CLEAN-OOS: eligible unconsumed OOS evidence.
- LEGACY-RISK-EVIDENCE: actual legacy/consumed strategy history, usable for risk characterization only.
- RECORDED-EXECUTION: attributed broker/terminal trade records, usable as a separate empirical risk source.
- LIMITED: evidence with known sample/data limitations.

Legacy or recorded history may inform Stage 5b allocation when it is the best actual evidence available. It never becomes a clean OOS validation pass and must not be relabelled or mixed across unrelated feeds/implementations to inflate sample size. State source, date range, completeness, missing periods, floating/MAE coverage and limitations.

#### B. Stage 5b deterministic book allocation

The current v2.1 documents specify:

- 5,000 joint paths over 252 trading days, using calendar-day block lengths 5, 10 and 20 days.
- Preserve same-day co-movement across sleeves and attempts.
- Calculate book DD95* from the 95th percentile path max drawdown, with 500 outer joint-calendar-day block-bootstrap samples of 10 days and the 90th percentile of those estimates.
- Daily loss uses the 95th percentile of the maximum one-day loss per simulated path; p99/worst observed results remain visible as stress information.
- Standard-account constraints use owner-supplied daily-loss and overall-drawdown ceilings, plus margin, legal size and instrument limits. No generic risk-appetite ladder or percentage is invented.
- Prop books use the actual current firm rules, with the existing 80% drawdown working ceiling. The solver may not relax firm restrictions to improve payout probability.
- Standard-account objective: maximize expected net book return over the 252-day horizon within constraints; if expected returns are within one bootstrap standard error, tie-break by lower DD95*, lower expected shortfall of worst 5% daily outcomes, lower margin, then lower concentration.
- Prop objective: maximize probability of first eligible payout only after all actual constraints are met; tie-break by median time to payout, then lower DD95*, daily-loss expected shortfall and margin.
- Deterministic sizing: common scaling of permitted portfolio overlays, bisection with rounding down to legal increments, then coordinate ascent in stable sleeve-ID order by one legal size increment. Accept only changes preserving all constraints and improving the objective; repeat until no improvement or 200 sweeps. A native sizing formula is not altered unless the MODEL explicitly permits an allocation overlay.
- Minimum lot/contract is not a blanket rejection. It is infeasible only when the complete account/firm/contract model breaches a binding restriction.

The solver is a risk/allocation calculation, not a universal strategy grade or operating state. Allocation changes do not rewrite the underlying research verdict.

**No operations implementation authorized:** This entry does not authorize a probe/EA, terminal control, automatic exposure change, deployment, flattening, disabling, strategy update or account change. Those belong to the separate EdgeOS Operations specification.

### AJ-2026-12-16-004 — Validation v2.1 parity and port-readiness rules made explicit

**Source:** Admin consistency pass applying owner decisions recorded in AJ-003.  
**Authority:** Admin clarification within the owner's approved documentation scope.  
**Status:** RECORDED IN VALIDATION SOP v2.1 and supporting templates.

#### A. Port-readiness gate

A Python strategy is PORT-ELIGIBLE after Stages 0, 0D, 1, 2 and 3 pass; Stage 6 also passes where the MODEL declares refitting; and Stage 4 passes on an eligible OOS window. A LIMITED result may proceed only with its LIMITED label retained. Stage 4b is completed after the holdout year closes and is eligible; it must not be opened early just to authorize a port. This removes the undefined phrase “owner's chosen readiness threshold”.

#### B. Same instrument versus different instrument parity

The SOP now separates:
- exact same-data parity;
- different provider/feed for the same instrument, requiring data comparison and, where bars are available, Python replay on the exact platform-exported bars;
- different instrument/proxy adaptations (for example NQ futures to USTEC CFD), which cannot be judged by exact trade matching against the original instrument. These require a separately identified target-instrument Python reference before native platform parity.

All six parity measures remain independent and apply only after the data relationship is established. Different instruments cannot receive a same-data parity PASS.

#### C. Stage 5b record

Book allocation reports now explicitly include expected net return, return-to-drawdown and P&L-to-drawdown ratios, alongside DD95*, daily-loss tails, breach probabilities, margin, concentration and sleeve marginal-risk contributions. Appendix A records Stage 5b's separate joint-calendar-day bootstrap blocks and outer-bootstrap constants.

#### D. Artifacts

The private Library copies of VALIDATION-SOP.md, MODEL-TEMPLATE.md and RUNLOG-TEMPLATE.md were updated in place to the coordinated v2.1 set. OPENCODE-VALIDATION-HANDOFF-v2.1.md was added as the execution handoff. The original v2.0 contents remain available in Library version history. No copy was placed in the public Portfolio-Research repository.

No code, data, engine, EdgeOS runtime, terminal, account, probe, deployment, exposure, live position or broker setting was changed. The active read-only Databento discrepancy investigation remains undisturbed.


### AJ-2026-12-16-005 — Statistical research integration and Validation SOP v2.2

**Source:** Direct owner decisions dated 2026-12-16 on integrating the Claude Trading Lab statistical research into Validation SOP v2.1.  
**Authority:** Direct owner instruction; explicit choices recorded in the active conversation.  
**Status:** ACCEPTED. Coordinated v2.2 artifacts generated and consistency-checked. Private Library upload is currently throttled by the file-service upload limit; the generated artifacts are supplied directly for access. This storage limitation does not change the policy decision.

#### A. Statistical selection gate

Add mandatory Stage 3S before the one-shot OOS exam, after Stage 3 and after Stage 6 for refit systems. Required IS-only gates:

- Deflated Sharpe Ratio probability >=0.95, using daily net returns, return-distribution skew/kurtosis and cumulative Strategy-lineage N_trials.
- Probability of Backtest Overfitting <=0.05 using CSCV, 16 contiguous as-nearly-equal partitions and all 12,870 half/half assignments where a multi-configuration selection process exists. PBO is NOT APPLICABLE only for a genuinely single-configuration/no-selection process with evidence; incomplete candidate coverage is INSUFFICIENT. The threshold follows the original Bailey et al. customary rejection approach and is an EdgeOS policy threshold, not a universal constant.
- Hansen SPA p<0.05 against the predeclared no-trade/zero-net-return benchmark.
- Newey-West HAC dependence-adjusted t-statistic >=3.0 using the deterministic SOP bandwidth rule.
- Weakest evaluated Stage 3 neighbour within ±20% retains >=70% of base net expectancy, remains positive and has PF>=1.0. The prior Stage 3 >=60% requirement remains in force.
- Up to ten largest positive net trades after costs contribute no more than 25% of total net P&L after costs.
- No proven look-ahead, survivorship, timestamp, execution-order or data leakage; feed, cost and execution assumptions remain verified and pinned.

N_trials includes every distinct IS configuration in the Strategy lineage, including manual/AI, failed/discarded and optimizer configurations, and walk-forward grid points, once per unique configuration. Candidate comparisons use paired 20-trading-day block bootstrap with 1,000 replications on aligned daily returns; this remains IS-only and does not replace Stage 6 or OOS.

#### B. OOS and HOLDOUT

All prior Stage 2, Stage 3, Stage 6 and Stage 4 OOS thresholds remain unchanged. The HOLDOUT floor remains **at least 100 closed trades**. Stage 4b additionally requires positive net P&L at 2x pinned spread/slippage/commission and Holdout/Search annualized daily Sharpe retention >=0.50. The existing Stage 4 expectancy/PF gates and one-shot 2026 closure/data-finalization protections remain unchanged.

#### C. Stage 5 Monte Carlo and diagnostics

Keep the existing 5,000-path dependence-preserving block bootstrap (5/10/20-trade blocks), existing 500-sample outer DD95* estimate, 252-trading-day horizon and separate Stage 5b joint-calendar-day book method. Add 10,000 trade-order permutations without replacement as a separate sequence-sensitivity diagnostic.

For fixed-size systems, reorder realized net P&L records. For balance-dependent/compounding systems, permute normalized outcomes and reapply the frozen native sizing formula; otherwise mark the permutation result unavailable. Permutations report cumulative drawdown-limit sensitivity, not daily-loss-limit probabilities. Daily-loss calculations remain with day-preserving bootstrap methods.

Add reporting for DD percentiles and verified limits, losing streaks, trough/recovery, mean versus median, gross/1x/2x-cost results, break-even cost multiple at PF=1, rolling 63/126-day Sharpe and daily-return standard deviation against a frozen full-OOS baseline, MAE/MFE and MFE capture where supported, result versus duration, exit-reason P&L, and hour/weekday/month 95% block-bootstrap confidence intervals for mean net expectancy. Buckets below 30 trades are greyed/de-emphasized and excluded from automatic filter suggestions.

Rolling deviation/recovery remains diagnostic only. No automatic kill, suspension, exposure, deployment or terminal action is authorized; those remain in the separate EdgeOS Operations specification.

#### D. Coordinated documents and boundaries

The coordinated v2.2 set was generated from the v2.1 baseline:
- VALIDATION-SOP-v2.2.md
- MODEL-TEMPLATE-v2.2.md
- RUNLOG-TEMPLATE-v2.2.md
- OPENCODE-VALIDATION-HANDOFF-v2.2.md

The v2.1 source files remain intact for historical runs. The v2.2 handoff is for the next authorized new validation task only. Do not send it to OpenCode or interrupt the currently active read-only Databento discrepancy investigation until its report has been delivered and reviewed.

The documents specify methodology only. No validation engine, statistical implementation, strategy, dataset, account, terminal, runtime, EdgeOS site, Worker, D1, schema, credential, deployment or live position was changed. No spend, merge, main push or deployment was authorized.


### AJ-2026-12-16-006 — Validation SOP v2.3 reporting and showcase contract

**Source:** Owner-supplied gap analysis of the v2.2 Validation SOP against the screenshot report requirements, dated 2026-12-16.  
**Authority:** Documentation integration within the existing owner-approved validation scope. This entry records report requirements; it does not authorize website implementation.  
**Status:** Documentation specification prepared as v2.3. Existing validation gates are preserved; added metrics and display elements are reporting requirements unless explicitly identified below as existing SOP rules.

#### A. Added standardized reporting metrics

The coordinated v2.3 SOP, MODEL and RUNLOG add:

- SQN calculated from the per-trade R series, with its R basis and sample shown. SQN is descriptive, not a new pass/fail gate.
- Average and median trade result in currency, points and R where a predeclared valid R unit exists. Do not invent stop risk for no-stop systems or substitute R_loss for the per-trade risk denominator.
- ROI and explicitly labelled simple annualized ROI, with CAGR/TWR reported only where the declared capital/equity basis supports them. No capital base is inferred from margin or notional.
- Separate trade, active trading-day and active calendar-month hit rates, including numerators/denominators, break-even trade win rate and average-win/average-loss ratio.
- A year-by-month signed net P&L matrix with trade counts and distinct no-trade, zero-P&L and incomplete-period states.
- A standardized Gross / After 1x / After 2x cost-layer summary.

These metrics are reporting outputs. They do not create extra Stage 2/3/3S/4/4b/5/5b/6/7/8 acceptance thresholds.

#### B. Comparative reporting and proposal testing

After the one-shot 2026 HOLDOUT is eligible and completed, render a side-by-side Search/IS versus HOLDOUT table for the same frozen configuration. Keep OOS separate. Show cost layers separately. Never pool Search, OOS or HOLDOUT, and never feed HOLDOUT into Search results, rankings, optimization, the IS trial universe or model selection.

The existing paired 20-trading-day, 1,000-replication IS comparison is extended to a separately defined rule-based/heuristic proposal versus a selected grid configuration. Both candidates must be frozen and aligned on the same IS dates/feed/cost/sizing basis. Report paired difference, 95% interval and probability of superiority. Post-hoc proposals count as new IS trials and update N_trials. A probability such as 0.80 is not a gate unless declared before results are inspected.

#### C. Era and warning safeguards

- Search/IS ends no later than 2021-12-31 under the current era split. The supplied example Search window extending into 2023 is not eligible for Search selection in this SOP because it includes OOS data.
- The 2026 HOLDOUT remains sealed until year-end closure, feed finalization and Stage 4 pass; it cannot be previewed early.
- Reports require explicit CONSUMED — INFORMATIONAL ONLY, POST-HOC FILTER / SPLIT = NEW TRIAL, LOW SAMPLE — n < 30 and HOLDOUT ISOLATED warnings.
- Existing Stage 5 low-sample bucketing, MAE/MFE, mean-versus-median, break-even cost multiple, rolling 63/126-day baseline diagnostics and 100-trade OOS/HOLDOUT floors are retained and made more explicit in the report contract.

#### D. Coordinated v2.3 artifacts

The v2.3 documentation set comprises:

- VALIDATION-SOP-v2.3.md
- MODEL-TEMPLATE-v2.3.md
- RUNLOG-TEMPLATE-v2.3.md
- OPENCODE-VALIDATION-HANDOFF-v2.3.md
- STRATEGY-SHOWCASE-REPORT-DESIGN-v1.md

The separate design document defines report information hierarchy, comparison table, heatmap, warning placement and responsive behavior. It is based only on the textual requirements supplied in this turn. The referenced original screenshots and the promised separate Part 2 visual/design guide were not present, so pixel-perfect replication is not claimed.

#### E. Preserved authority boundaries

The active read-only Databento discrepancy investigation remains undisturbed; the v2.3 OpenCode handoff is not sent until that report is received and reviewed. No strategy engine, statistical implementation, data, account, terminal, EdgeOS website code, backend, API, database, auth, Worker, runtime or deployment was changed. No merge, main push, release, live action or spend was authorized.


### AJ-2026-12-17-007 — VideoMind capability and IC Markets CFD data-feed queue

**Source:** Direct owner instruction dated 2026-12-17, plus the owner's supplied VideoMind v0.5.0 implementation report.  
**Authority:** Direct owner instruction for backlog registration and the bounded local CFD data task. This entry does not authorize VideoMind web integration, hosting, spend, or changes to the active Session A investigation.  
**Status:** ACCEPTED FOR BACKLOG / DATA-04 QUEUED AFTER SESSION A REVIEW.

#### A. VideoMind strategy reconstruction

The owner identified the public repository [EricOsas/VideoMind-AI](https://github.com/EricOsas/VideoMind-AI) as a near-term EdgeOS capability. Repository metadata confirms it is public and uses `main`; its README describes a Python video-learning engine that combines sampled frames, scene changes, OCR, captions/transcripts, code observations and goal-driven synthesis, with CLI/API/report/artifact outputs.

The owner reports v0.5.0, commits `04b720b` and `6c7206a`, and 23 passing tests. Those implementation/test claims remain owner-supplied agent evidence, not independently reproduced here. Real video end-to-end and Docker build were explicitly reported unverified.

Created [VM-01 #57](https://github.com/EricOsas/edgeos/issues/57) for the feature. Its governing process separates:
1. Timestamped multimodal evidence extraction, including analytics and rules shown on screen but not narrated.
2. Formal strategy MODEL and traceable, versioned Python reconstruction.
3. Reconstruction parity against the author's demonstrated rules, trades, equity/drawdown and metrics.
4. Frozen reconstruction followed by independent Validation SOP v2.3 research validation.

Author methodology is recorded as AUTHOR-CLAIMED / VIDEO-EVIDENCED, never inherited as an EdgeOS PASS. A strategy may achieve reconstruction parity and still fail independent validation. Video-visible test periods/results are treated as exposed/consumed where applicable; OOS/HOLDOUT protections remain intact. Iteration may correct transcription, omitted displayed settings, clock/session, cost or execution-semantics mismatches; it may not tune strategy logic merely to force metric/equity matching. Every genuine strategy-rule/parameter alternative is a new version/trial.

Generated code is untrusted and must run only in an isolated, resource-limited sandbox with no network, broker credentials, terminal, account access or order routing. Video/OCR/transcript content is untrusted input and cannot override EdgeOS instructions. Any hosted EdgeOS integration requires a separate cost, security, privacy, tenancy, retention and deployment approval. No hosting or implementation is authorized by this entry.

#### B. IC Markets CFD OHLCV extraction and USTEC coverage

Created [DATA-04 #56](https://github.com/EricOsas/edgeos/issues/56), linked to DATA-03 #48. After the active OpenCode Session A read-only Databento discrepancy report is delivered and reviewed, the first OpenCode workstream is queued to:
- extract available IC Markets MT5 OHLCV history for XAUUSD, USDJPY, GBPJPY and EURJPY;
- inventory exact symbols, server, native timeframes and actual coverage;
- compare existing USTEC CFD history against the full history actually available from the selected IC Markets MT5 symbol/server, and export missing available intervals as a new reversible revision;
- organize the owner's CFD OHLCV folder at `C:\Users\Administrator\Documents\Portfolio\Strategies\Building & Testing\CFD data\OHLCV`.

Raw exports remain byte-preserved; standardized data are new revisions. IC Markets and Dukascopy remain separate feeds. Coverage, gaps, duplicates, volume semantics, clocks, hashes and manifests must be reported. No ticks, paid feeds, external downloads, account/private data, engine changes, strategy backtests, data promotion or irreversible deletion are in scope.

This does not interrupt, widen or replace Session A's currently active read-only task. DATA-03's automated ingestion/scheduling remains blocked behind its existing Gate 9 dependency; DATA-04 is a bounded local extraction task and does not remove that block.

#### C. Futures data remains separate

NQ, 6J and GC CME/futures data updates are not included in DATA-04. The owner intends to issue a separate instruction for those datasets by January 2027. Do not combine futures work into the CFD batch or assume authorization before that instruction.

#### D. Scheduling and authority

The queue is dependency-based, not a calendar booking:
1. Session A completes and submits its existing read-only report.
2. ChatGPT admin reviews the evidence and resolves any blockers.
3. DATA-04 is issued to the first OpenCode workstream as the next local CFD data-feed batch.
4. NQ/6J/GC CME work waits for the separate owner instruction.
5. VM-01 remains backlog/planning until the owner selects an implementation window and separately approves integration, cost and security gates.

No timed automation, paid resource, data download, code change, merge, main push, release or deployment was created or authorized by this journal entry.


### AJ-2026-12-17-008 — Video reconstruction parity is not EdgeOS research consumption

**Source:** Direct owner correction dated 2026-12-17.  
**Status:** ACCEPTED; supersedes the conflicting consumption wording in AJ-007 / VM-01.

The earlier blanket rule that a period shown in a strategy video becomes consumed for EdgeOS research is withdrawn.

**Author-demo reconstruction parity is an engineering lane.** Historical data, trades, equity curves and published metrics may be used solely to reproduce the author's demonstrated system and compare the recreated implementation with those targets. This activity:
- is not EdgeOS strategy search, selection or validation;
- does not by itself consume EdgeOS IS/OOS/HOLDOUT;
- does not increment EdgeOS cumulative `N_trials`;
- does not grant an EdgeOS validation verdict or credit for the author's published results.

After the reconstructed rules, implementation, configuration and parity evidence are frozen, EdgeOS begins its own full research lifecycle under the current SOP: specification, data readiness, freeze, IS, robustness, walk-forward where applicable, statistical selection, one-shot OOS, eligible one-shot HOLDOUT, risk and later platform/forward stages.

**Boundary:** Only faithful reproduction corrections are permitted in the parity-only lane (transcription/code recovery, missing displayed settings, clock/session, data mapping, costs and execution semantics). Strategy-rule/parameter exploration, optimization, selection, filtering or debugging intended to improve strategy performance is EdgeOS research. Record it as a new IS trial, increment `N_trials`, and apply all relevant SOP gates. If a period/configuration was independently used for EdgeOS research/selection/validation, its consumption status follows that actual use; mere parity viewing is not sufficient.

VM-01 #57 has been corrected. SOP v2.4, MODEL v2.4 and RUNLOG v2.4 revised artifacts have been prepared locally. Library upload was throttled for three hours, so the persistent Library copies remain at their prior version until upload can be retried. No existing v2.3 Library file was overwritten. No code, data, strategy or deployment changes were made.
