# EdgeOS Product Change Journal

**Purpose:** append-only record of material product-specification, implementation, verification, acceptance and release changes.  
**Companion:** [EdgeOS Master Site Specification and Capability Register](EDGEOS-MASTER-SITE-SPECIFICATION.md)  
**Owner:** Eric  
**Repository:** `EricOsas/edgeos`

The Master Site Specification is the current description of the whole product. This journal records what changed and the evidence supporting each state transition. GitHub issues/backlogs remain the execution tracker; they do not replace either document.

---

## Journal rules

1. Append entries. Do not rewrite historical entries to make a later state look as if it always existed.
2. Update the Master Site Specification's current capability row when a status changes.
3. Record implementation state and owner-acceptance state separately.
4. A PR merge is not a live deployment. A deployment is not user acceptance. A test pass is only evidence for the tests actually run.
5. For UI changes, require phone and desktop evidence, light/dark and keyboard/reduced-motion checks where applicable, exact commit SHA, diff and CI.
6. For data/analytics, record input hashes, schema/engine version, run IDs, sample, units, provenance and deterministic reproduction.
7. For account/live behavior, record private deployment identity and use the Live Validation and Maintenance standard. Never place secrets or account statements in this public-facing journal.
8. For backend/security/runtime changes, record permission model, privacy tests, rollback and owner authorization.
9. Keep rejected/superseded work and the reason. Do not silently delete or revive it.
10. New feature proposals get a stable ID and entry in the Master Site Specification before an implementation issue is opened.

---

## Entry template

### YYYY-MM-DD — [stable ID] — [change title]

**Change type:** specification / implementation / verification / owner acceptance / release / correction / rejection  
**Capability IDs:**  
**Issue(s):**  
**Prior state:**  
**New state:**  
**Scope delivered:**  
**What did not change:**  
**Implementation:** repository / branch / commit / PR  
**Tests and exact results:**  
**Browser/device evidence:**  
**Data/run/source evidence:**  
**Deployment/release evidence:**  
**Owner acceptance:** accepted / pending / rejected / not requested  
**Remaining gaps:**  
**Rollback/recovery:**  
**Related decisions and prior entries:**

---

## 2026-12-17 — EDGEOS-MASTER-01 — Whole-site capability register established

**Change type:** specification  
**Capability IDs:** all current site/module IDs listed in `docs/EDGEOS-MASTER-SITE-SPECIFICATION.md`  
**Issue(s):** references existing tracker issues; no issue status was changed by this documentation entry  
**Prior state:** product requirements, design documents, issues, implementation journals and backlogs existed across multiple files. There was no single current document defining the entire site and the distinction between current implementation and planned scope.  
**New state:** `docs/EDGEOS-MASTER-SITE-SPECIFICATION.md` is the master whole-site specification and capability register. It includes the site map, research/execution identity model, UI surfaces, AI/Builder, Python engine, analytics/Monte Carlo, Portfolio/Prop Firm, Accounts/integrations, data policy, local/on-site actions, security and dependencies.  
**Scope delivered:** read-only consolidation of existing EdgeOS records and requirements. Added explicit update rules so new features enter the master register and implemented features change status only after evidence is verified.  
**What did not change:** no runtime code, site navigation, CSS/JS, database/schema, Worker, D1, credentials, account connection, research engine, datasets, trading logic, VPS deployment or site release. No issue/backlog was closed or reordered.  
**Implementation:** branch `docs/master-site-specification-2026-12-17`; commit `9364ae87f9c2fa0756ba81be27b11a573a4c2c3a`; [PR #58](https://github.com/EricOsas/edgeos/pull/58) (open, not merged).  
**Tests and exact results:** document and source cross-check only; no application tests are applicable because no application code changed.  
**Browser/device evidence:** none; no UI changed.  
**Data/run/source evidence:** source review included the current issues list and existing architecture, project-state, user-report ledger, feature matrix, RoboQuant adaptation, Claude/RoboQuant petition, Strategy Library and Monitor specs, data/portfolio plans and the Portfolio-Research Weeks 1–3 live reports.  
**Deployment/release evidence:** none.  
**Owner acceptance:** pending.  
**Remaining gaps:** FTMO and current Moneta 1-Phase account-specific evidence remain pending owner submission. Current live account data remains outside this repository document. Some older implementation status records need fresh code/release re-verification before promotion to `SHIPPED — VERIFIED`.  
**Rollback/recovery:** revert the documentation commit; no runtime rollback is needed.  
**Related decisions and prior entries:** `docs/PROJECT-STATE.md`, `docs/PROJECT-INDEX.md`, `docs/USER-REPORT-AND-FIX-LEDGER.md`, `docs/research/CLAUDE-ROBOQUANT-PETITION-2026-12-01.md`, `docs/research/ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md`, `docs/research/PRODUCT-FEATURE-MATRIX.md`, `docs/research/STRATEGY-MONITOR-AND-LIBRARY-ARCHITECTURE.md`, `docs/research/STRATEGY-LIBRARY-DESIGN.md`, `docs/ARCHITECTURE.md`, and linked GitHub issues.

---

## Future entries

No feature may move to an implemented/accepted status in this journal without the evidence required by its module. Add each later implementation below this line in reverse chronological order, preserving all previous entries.

---

## 2026-12-18 — EDGEOS-MASTER-02 — Live eligibility, AI platform and responsive presentation refinements

**Change type:** Product specification update  
**Master specification:** Version 1.1, updated 2026-12-18  
**PR:** https://github.com/EricOsas/edgeos/pull/58  
**Branch:** docs/master-site-specification-2026-12-17  
**Scope:** Requirements and backlog registration only. No runtime implementation.

### Added and refined

- **LIVE-01 (#59):** Account-specific live candidate shortlist. It operationalizes the existing Live Validation and Maintenance standard and Stage 5b. It does not add a competing ranking/Monte Carlo engine, use monthly competition results as eligibility proof, collapse independent health dimensions or create automated strategy suspension/execution.
- **AI-02 (#60):** Provider/API connection registry, multiple server-side credentials per connection, independent credential round-robin, provider-scoped model catalogue, Main and Sub/Audit combos, model round-robin or ordered fallback, explicit availability/fallback records, data-egress controls and free-only cost gate.
- **AI-03 (#61):** Optional Main/Sub dual-loop. Simple tasks may use one model. Relevant advanced tasks receive pre-action review, structured findings, bounded revision, fail-closed audit-unavailable behavior and post-change verification. Audit does not replace authorization or tests.
- **AI-04 (#62):** Full on-site agent harness target: isolated workspaces/artifacts, task planning and resumability, typed tool calling, search/extraction, code workspace, sandboxed command runner and scheduled research/report/data-health automation. No broker execution or automatic account changes.
- **UI-23 (#63):** Shared fit policy for charts, tables and monthly heatmap. Fit/reflow first; contained horizontal scrolling only for genuinely dense content; no calculation/provenance changes.
- **UI-24 (#64):** One canonical startup/sidebar wordmark, consistent typography, lighter hollow outline, stable fill transition and reduced-motion behavior.
- **BRAND-01 (#65):** Reference-neutral shipped product and runtime hygiene. The current JS source read found three direct external-reference name occurrences in comments/user-facing explanatory text; they require a bounded source cleanup and regression scan.

### Reconciliation with existing requirements

The live ranking methodology was already present in the companion standard and historic EdgeOS requirements audit: separate historical/OOS/demo/live/operational/account/book dimensions; 100/200 rolling windows; sample sufficiency; frozen reference distributions; dependence-preserving Monte Carlo; separate account and joint-book suitability. LIVE-01 adds the operator-facing account/phase shortlist and transparent inclusion/exclusion workflow, not a new formula or status system.

AI-01's 17 research safeguards, deterministic metrics, numeric-claim validator, human thesis gates and data/secret boundaries remain controlling. AI-02 through AI-04 fill missing provider infrastructure, independent auditing and agent-runtime layers.

### What did not change

- No code, UI, CSS, JS, HTML, model calls or provider credentials changed.
- No Worker, D1, database/schema, auth, egress, secret-storage or infrastructure change.
- No external provider was connected and no paid usage/spend authorized.
- No tests, screenshots, data imports, backtests, Monte Carlo runs or browser acceptance were claimed.
- No broker, terminal, VPS, account or live-trading operation.
- No merge, release or deployment.

### Evidence and acceptance state

The master specification is updated on the PR branch and linked to the seven open backlog issues above. PR #58 remains a documentation proposal pending owner review. Implementation status remains Planned/Backlog; owner acceptance is pending.


---

## 2026-12-18 — EDGEOS-MASTER-03 — Adversarial validation evidence contract

**Change type:** Product specification alignment  
**Master specification:** Version 1.1, updated 2026-12-18  
**PR:** https://github.com/EricOsas/edgeos/pull/58  
**Scope:** Documentation only. No runtime implementation.

### Added

- EdgeOS historical validation contract now explicitly includes Validation SOP Stage 3X.
- Research engine must preserve predeclared causal-timing audits, risk-overlay isolation, execution-evidence tiers, matched null/control tests and regime/concentration diagnostics.
- Each Stage 3X test retains its own method, evidence tier, verdict, limitations and immutable artifact identity.
- Randomization, permutation and noise tests must not be presented as standalone proof of a genuine trading edge.

### Reconciliation

This does not create a second validation engine or alter existing Stage 3/3S, Monte Carlo, OOS/HOLDOUT or live-maintenance rules. The Portfolio-Research SOP remains the methodology authority; EdgeOS consumes and presents its evidence.

### What did not change

- No code, schema, Worker, D1, auth, provider, account, data, VPS, broker or deployment change.
- No test or strategy result was run.
- No merge, release or deployment.
- Owner acceptance pending.


---

## 2026-12-18 — EDGEOS-MASTER-04 — Strategy Failure Analysis and candidate-origin correction

**Change type:** Approved planned capability and product-scope correction  
**Master specification:** Version 1.1, updated 2026-12-18  
**PR:** https://github.com/EricOsas/edgeos/pull/58  
**Tracker:** https://github.com/EricOsas/edgeos/issues/66  
**Scope:** Documentation and issue-tracker update only. No runtime implementation.

### Added

- Registered **FAIL-01 — Strategy Failure Analysis** as a planned capability.
- The diagnostic report separates structural decay, regime/sample concentration, execution mismatch, data defects, risk-overlay/sizing effects, implementation/parity mismatch, deployment/operational mismatch, account constraints and insufficient evidence.
- Reports must bind findings to exact strategy/version/config/run/data/evidence identities, preserve baselines and trial accounting, state uncertainty and limitations, and recommend isolated falsifiable experiments.
- FAIL-01 consumes the existing Validation SOP, research engine and live-maintenance evidence contracts. It cannot autonomously edit, repair, optimize, replace or promote a strategy.
- Clarified strategy origins and analysis: strategies are created/imported by the owner or generated by EdgeOS AI. They are individually analyzed, compared and ranked on compatible evidence.

### Product-scope correction

A prior LIVE-01 draft contained borrowed wording about monthly winners, popularity and competition placement as candidate-discovery signals. The owner clarified that this community-competition concept has no counterpart in EdgeOS. That wording is withdrawn and superseded in the current master specification and LIVE-01 issue. EdgeOS does not operate a community-submission contest, monthly winner/award or popularity-voting mechanism. Candidate eligibility and ranking are based on the strategy's own declared scope and evidence, not contest status or community popularity.

### What did not change

- No code, UI, CSS, JS, HTML, schema, Worker, D1, auth, provider, account, data, engine, VPS, broker or deployment change.
- No strategy was tested, modified, optimized, promoted or run.
- No test, screenshot, validation result or production capability is claimed.
- No merge, release or deployment.
- Owner acceptance of PR #58 remains pending; FAIL-01 implementation remains Planned/Backlog.
---

## 2026-12-18 — EDGEOS-MASTER-05 — Claude integration and managed MCP/plugin/skill catalogue; owner verification reconciliation

**Change type:** Planned capability addition and owner-verification status correction  
**Master specification:** Version 1.2, updated 2026-12-18  
**PR:** https://github.com/EricOsas/edgeos/pull/58  
**Tracker:** [AI-05 #69](https://github.com/EricOsas/edgeos/issues/69); related [CTX-02 #39](https://github.com/EricOsas/edgeos/issues/39), [AI-01 #30](https://github.com/EricOsas/edgeos/issues/30), [AI-02 #60](https://github.com/EricOsas/edgeos/issues/60), [DISC-01 #22](https://github.com/EricOsas/edgeos/issues/22), [LIB-01 #27](https://github.com/EricOsas/edgeos/issues/27), [UI-16 #17](https://github.com/EricOsas/edgeos/issues/17)  
**Scope:** Specification, issue tracking and review-status corrections only. No runtime implementation.

### Added

- Registered **AI-05 — Claude-facing EdgeOS interface and managed MCP/plugin/skill catalogue**.
- Initial first-class tools: Caveman, Context-mode and Graphify.
- Added a user-facing way to add/manage supported integrations, with source/version/compatibility/permission visibility, automatic compatible updates, verification, audit history and rollback.
- Linked AI-05 to CTX-02 project isolation, AI-01 research gates, AI-02 provider/model connections and DISC-01 reference/interface research. AI-05 does not replace those scopes.
- Required direct review of Claude's current relevant interface/features before selecting EdgeOS equivalents. No assumption that all Claude functionality should be copied.

### Owner verification and scope boundaries

- UI-16 #17: owner confirms table sorting is implemented and ascending/descending toggles work as intended; issue closed completed.
- DISC-01 #22: remains pending and unaccepted; proper RoboQuant and Claude-interface porting is unfinished.
- LIB-01 #27: only canonical strategy identity and platform-specific implementations/versions are accepted. Strategy detail, Chart, Prop Firm, Risk refinement and Research Strategy Backtest variant remain incomplete.
- CTX-02 #39: current plan is acceptable at a high level; this does not authorize code tasks, global installation, plugin installation, credential changes or deployment.
- GOV-01 #1: core governance consolidation accepted after the final documentation consistency corrections. Historical migration across inaccessible conversations remains an explicit, unverified coverage limitation.

### What did not change

- No code, UI, CSS, JS, HTML, data, schema, Worker, D1, auth, provider credential, account, engine, VPS, broker, integration installation or deployment changed.
- No tests, screenshots, backtests, trading runs or live capability are claimed.
- PR #58 remains open and unmerged; owner acceptance of the master specification itself remains pending.
- AI-05 implementation remains Planned/Backlog and requires separately reviewed design/security gates and explicit authorization.
---

## 2026-12-19 — EDGEOS-MASTER-06 — Portfolio-Research validation standards merged; report CI inputs narrowed

**Change type:** Companion-standard status and dependency update  
**Master specification:** Version 1.3, updated 2026-12-19  
**PR:** https://github.com/EricOsas/edgeos/pull/58  
**External repository:** https://github.com/EricOsas/Portfolio-Research  
**Scope:** Cross-repository documentation reconciliation. No EdgeOS runtime change.

### Companion standards now on main

- Portfolio-Research PR #4 merged as `36f6603`: `research-standard/VALIDATION-SOP-v2.4.md`, MODEL/RUNLOG v2.4 templates and associated research-standard materials now reside on `main`.
- PR #5 merged as `09fe94e`: Live Validation and Maintenance v1.0 plus its runlog template, README references and CHANGELOG are on `main`. The standard is additive and defers historical methodology, gates and thresholds to SOP v2.4.
- PR #7 merged as `8636247`: corrected duplicate README step numbering introduced by the live-standard insertion.
- EdgeOS now links to the canonical files on Portfolio-Research `main`, rather than describing PR #4 and PR #5 as open.

### Report-build workflow boundary

- PR #6 merged as `0a004e3`: `.github/workflows/build-equity-reports.yml` now uses six narrow `push.paths` entries: `trades/**`, `analysis/*.py`, `analysis/strategies.json`, `analysis/requirements.txt`, `strategies/mt5/**`, and the workflow file itself. `workflow_dispatch` remains available.
- Documentation, `research-standard/**`, `AI-HANDOFF.md`, methodology additions and unrelated workflow edits no longer trigger the 180-minute report rebuild.
- Repo-root-relative engine paths were checked; no analysis-engine path rewrite or repo rearrangement was needed.
- YAML parsing, AST parsing and the update-standard cache refresh were reported complete. One workflow run triggered by the workflow-file edit was still in progress at the time of the owner's report; this journal does not claim the report rebuild completed.

### Superseded PR

- PR #2 (`fix/reorganized-trade-inputs-and-monthly-metrics`) was closed without merge. It was based on the pre-reorganization folder layout, had hard conflicts, would have reverted the narrowed workflow triggers, and its material calculation features were already present on current `main`. This is a superseded historical branch, not an outstanding implementation request.

### What did not change

- No EdgeOS runtime, UI, account data, schemas, Worker, D1, credentials, trading engine, dataset or deployment changed.
- SOP v2.4's recorded SHA-256 remains `975729a1797b17682dff0d26afacb1777c8f033e03653ff5d08f87dedff8f9b4` according to the owner; it was not re-authored in this EdgeOS documentation update.
- No local execution of the 180-minute report rebuild is claimed. The GitHub-only rebuild result remains subject to its workflow run.
- Portfolio-Research reports zero open remote PRs after this batch.

### Post-report CI verification — 2026-12-19

The GitHub Actions push run for the PR #6 merge commit `0a004e3b44c808d924613032a638edc2df6ce6ce` has since completed successfully: [run 50490638133](https://github.com/EricOsas/Portfolio-Research/actions/runs/50490638133), conclusion `success`. This closes the outstanding in-progress status noted above. It is a GitHub workflow result; no local 180-minute rebuild was run or claimed.



## 2026-12-19 — EDGEOS-MASTER-07 — Owner reconciliation: canonical master, book analytics scope and Prop Firm priority

**Change type:** Product specification and governance reconciliation  
**Master specification:** Version 1.4  
**Scope:** Documentation, issue tracking and historical record preservation only. No EdgeOS runtime release.

### Canonical records

- `docs/EDGEOS-MASTER-SITE-SPECIFICATION.md` is the single current site/product capability specification.
- `docs/EDGEOS-PRODUCT-CHANGE-JOURNAL.md` is its append-only product decision, implementation, evidence and acceptance journal.
- `docs/PROJECT-INDEX.md` is the navigation/index only. `docs/CHANGELOG.md` remains the commit/batch implementation changelog.
- The separate `docs/admin/ADMINS-JOURNAL.md` proposal is discontinued. PR #55 is superseded. Its unique decisions were checked against the master spec, Validation SOP v2.4 and Live Validation and Maintenance v1.0. No distinct unsuperseded decision required a separate admin journal. Older v2.1/v2.2/v2.3 methodology notes are historical; the current companion authority is v2.4.
- Existing owner-approved rules retained include one validation standard across execution locations, Python as the reference research implementation, separately identified platform implementations, feed status/provenance rules, strategy-native risk, Stage 5b joint-book sizing, the separate grading dimensions and the `RECON_PARITY` exception. Where the current external standards carry exact methodology/thresholds, EdgeOS links to them rather than duplicating and drifting.

### Deployment Book Analytics — BOOK-01 #70

- Retained as an important planned Portfolio capability.
- Its candidate branch `feat/analytics-handout` is an early prototype only. It is not a complete specification, accepted product implementation or release candidate.
- The scope is now explicitly reconciled with Validation SOP v2.4 Stage 5/5b and Live Validation and Maintenance v1.0 book construction, review and maintenance. It must preserve strategy/sleeve/run/feed/account identities; separate research, demo/forward and actual-account evidence; use synchronized joint calendar-day series; reuse the mandated Stage 5b sizing and simulation rather than create a parallel method; retain read-only account boundaries; and export only immutable, provenance-bound results.
- No runtime/engine/account/backend/schema/Worker/D1/auth/deployment implementation was performed or authorized. A focused specification/acceptance delta is required before implementation.

### Prop Firm correction

- The screenshot reviewed on 2026-12-19 shows an Apex EOD preset applied to a recorded Showcase research run; it does not establish an Apex account or live trading.
- The owner states Apex is not jurisdiction-eligible/currently preferred and must not receive default or priority focus. Future firm discovery must distinguish jurisdiction eligibility, verified product rules and owner priority. The generic Prop Firm capability remains; Apex-specific clock enhancements are not prioritized.

### Agent B and CI sequencing

- Agent B owns the active Strategy Detail Chart/Risk integration sequence. No parallel edits to its active runtime files were made.
- PR #53's narrow source-sandbox test correction is retained as QA-01 #71 and deferred until Agent B reconciles its 2A/2B work to the latest `main`. Recheck the defect then and apply only the needed patch directly to current `main`.
- RoboQuant port branch work remains preserved; it is not merged or overwritten by this documentation pass.

### Historical privacy audit

- The 2026-11-17 account-publication audit is preserved under `docs/research/` as historical evidence. PRIV-01 #40 was later contained on both origins and explicitly owner-accepted on 2026-11-19. The old audit's November 17 stop/hold language is not current operating status.
- Historical limitations (possible prior downloads/cache, unknown readership/first exposure) remain disclosed; no claim of recall or historical-copy removal is made.

### What did not change

- No live site asset, runtime UI, trade/account data, schema, Worker, D1, authentication, broker/VPS, strategy engine or account was changed.
- No book analytics code was merged or deployed.
- No Apex-specific code was merged or deployed.
- No Agent B active worktree was touched.
- Owner acceptance of the current master specification still remains separate from this documentation commit and from future feature acceptance.


## 2026-12-19 — EDGEOS-MASTER-08 — Static-check repair and full non-main branch audit

**Change type:** Test correction, project-record reconciliation and branch disposition  
**Master specification:** Version 1.5  
**Scope:** Test-only code change and documentation/issue/branch audit. No feature UI merge or production deployment.

### Static Checks — investigated and resolved

- The failing `tests/strategy-data-check.mjs` check is relevant and was retained. It verifies the source-data hash/privacy allowlist, the published completed-trade records and their 29 strategy identities, daily metrics and edge cases, source profiles and unavailable states. Removing the test would remove real data-integrity/privacy protection.
- Root cause was the test's source extraction boundary: it evaluated all code from `strategyPeriodMetrics(` through `renderDetailMetrics(` in a Node VM. That broad slice included the browser-only `initDetailBasisControls` initializer, which needs the DOM and global `STATE`.
- Fixed at the test boundary only. The test now isolates the pure `strategyPeriodMetrics` function and asserts that both source boundaries exist. No production JS/HTML/CSS, calculation, assertion or privacy guard was changed.
- Main commit: [`cb04bdd68b952ceff6b939ba3f39bd21f48b7366`](https://github.com/EricOsas/edgeos/commit/cb04bdd68b952ceff6b939ba3f39bd21f48b7366).
- Exact-source Static Checks [run #50499576813](https://github.com/EricOsas/edgeos/actions/runs/50499576813) completed **successfully**; all workflow steps passed, including the repaired strategy-data test, publisher/privacy gates, Wrangler asset-ignore proof and cloud coverage. QA-01 #71 is closed as completed.
- PR #53 / `fix/batch1-detail-basis-ci` is redundant. Its production-code move and cache-token bump are not needed after the test-only repair.

### Additional still-valid Admins Journal decisions incorporated

The separate Admins Journal is not restored. Its remaining current product decisions have been folded into Master Site Specification v1.5 or point to their existing standard/issue:
- MODEL is private and implementation/version-specific; its revision/hash is pinned to the run; specification and strategy-code changes remain separate.
- RUNLOG is append-only; the immutable machine-readable run manifest is the full reproduction record. Each book sleeve retains its own run/feed/strategy identity.
- The FORM controls are exactly `Window 100/200` (default 100) and `Source Historical/Live`.
- The agent applies SOP v2.4 methodology and does not ask the owner to choose metrics, thresholds, grids, seeds, block sizes, optimization objectives or verdicts. Owner input is limited to facts that cannot be safely inferred and specific authorization events.
- The historical intent to let an Operations probe/AI autonomously change exposure, disable/flatten terminals or publish live strategy logic was **not** migrated as an approved capability. It is not authorized and conflicts with the current Live Validation and Maintenance v1.0 read-only EdgeOS boundary.

### Non-main branch audit — 2026-12-19

All 11 remote non-main refs were inspected against main at `6a709f621f658b2f7d71491637d8d813f1bc2be2`. The table records current branch tips and GitHub's compare result at that audit snapshot. Ahead/behind is commit history, not an acceptance or release status.

| Branch | Tip SHA | Compare with main | What it holds / relevance | Issue or record | Disposition |
|---|---|---:|---|---|---|
| `audit/account-publication-2026-11-17` | `642c5ecd8939` | 1 ahead / 241 behind | Historical account-publication exposure audit and dated edits to continuity/deployment/project records. Sanitized report and structured addendum are on main; old stop/hold wording is superseded. | PRIV-01 #40; historical report and audit-addendum JSON | Redundant after preservation. Do not merge its stale checkpoint edits. Safe to delete. |
| `docs/admins-journal-validation-policy-2026-12-16` | `60558056688b` | 10 ahead / 22 behind; no net file delta | Former Admins Journal; its file was removed from the branch tip. Current tree has no remaining file changes. Accepted decisions are in master v1.5 / SOP v2.4 / Live v1.0 / issues. | Master v1.5; SOP v2.4; Live v1.0; DATA-04 #56; VM-01 #57 | Superseded. Safe to delete. |
| `docs/master-site-specification-2026-12-17` | `1ba6fb4bd833` | 20 ahead / 22 behind | Earlier Master Spec v1.3 and Product Journal copy, now replaced by main's v1.5 and current journal. | Master v1.5; Product Change Journal | Superseded; do not merge stale divergent docs. Safe to delete. |
| `feat/analytics-handout` | `d5072baed81f` | 3 ahead / 8 behind | Portfolio book-analytics prototype, handout exporter, CSS/HTML/JS and branch-local browser proof. Latest commit is a merge of remote main into the feature branch; feature remains divergent. | BOOK-01 #70 / PORT-01 #32 | Keep as prototype reference. Not merge-ready; exact gaps are recorded in BOOK-01. |
| `feat/myfxbook-free-backend` | `bb0befad8fee` | 0 ahead / 103 behind | No unique commits or changed files ahead of main; content is contained in main. | Existing Myfxbook issues and main history | Redundant. Safe to delete. |
| `feat/roboquant-port-v2` | `a84182edd955` | 10 ahead / 8 behind | Results refresh plus Chart/Risk tab code and a running RoboQuant port journal. Latest commit merges remote main into this branch; branch remains divergent. Chart shows recorded-trade P&L by exit time, not OHLC price. Risk's per-trade IID bootstrap/reshuffle is not the v2.4 Stage 5 block-bootstrap/permutation contract. | LIB-01 #27; DISC-01 #22 | Keep as comparison source while Agent B owns overlapping Chart/Risk integration. Do not merge or deploy over the active work. |
| `feat/ui-light-panels-logos-curves` | `7353eb0dec00` | 0 ahead / 97 behind | No unique commits or changed files ahead of main. | Existing UI/main history | Redundant. Safe to delete. |
| `fix/accent-ring-mobile-meta` | `841571bd2f28` | 0 ahead / 25 behind | No unique commits or changed files ahead of main. | Existing UI/main history | Redundant. Safe to delete. |
| `fix/apex-segment0-dates` | `89fbd99e382d` | 9 ahead / 24 behind | Apex EOD purchase/pass clock and Apex-specific tests only. | PR #54 closed by owner disposition; generic prop work remains PORT-01 #32 | Owner de-prioritized Apex; no merge. Safe to delete. |
| `fix/batch1-detail-basis-ci` | `9b93519d8056` | 4 ahead / 24 behind | Proposed browser-initializer move and JS cache-token bump. | QA-01 #71 fixed directly in main by test-only commit `cb04bdd`; PR #53 closed | Superseded. Safe to delete. |
| `fix/priv-01-account-publication` | `fe69f4e2ceaa` | 0 ahead / 226 behind | No unique commits or changed files ahead of main; containment fix is already in main and owner-accepted. | PRIV-01 #40 | Redundant. Safe to delete. |

None of these branch refs is protected. The four PRs #53/#54/#55/#58 are closed; zero open EdgeOS PRs remain. The two branches with unique feature code that is still potentially useful are `feat/analytics-handout` and `feat/roboquant-port-v2`; both are deliberately retained. The analytics branch's latest tip `d5072baed81f` merged an older `origin/main` snapshot into the feature branch; it remains 3 commits ahead and 8 behind current main, so that merge did not make it safe to integrate. The other nine are marked safe for manual deletion after checking their exact names on the repository Branches page.

### Prototype-level findings recorded in issues

**BOOK-01 #70 — `feat/analytics-handout`:**
- Candidate has a Portfolio card, joint daily book calculations, contribution/correlation/overlap/concentration, optional limits, joint block-bootstrap prototype and PNG/PDF/JSON handouts.
- It derives the joint calendar from dates with activity in at least one sleeve and omits fully inactive trading days between observations, despite Stage 5b requiring no-trade days to be preserved.
- Book identity is derived from sleeve keys; the current payload does not bind complete Strategy/Implementation/Version/Config/Run/Feed/account/rule revisions. Dates, currencies and trading-day clocks are not validated before summation.
- It holds sleeves at exported P&L scale; no native sizing, allocation solver, legal increments, margin, contract economics or official firm rules are applied.
- Monte Carlo runs in browser JavaScript rather than the deterministic Python/local compute engine required by the master architecture.
- Keep the prototype; reconcile these gaps before implementation. Do not treat its informational report as an actual account book or Stage 5b verdict.

**LIB-01 #27 — `feat/roboquant-port-v2`:**
- Candidate's Results refresh and Chart/Risk UI are not in main/live.
- Chart has only completed-trade net P&L and exported exit timestamps; market OHLC, prices, entry/exit prices and contract-roll data remain unavailable.
- New Risk Monte Carlo uses individual P&L draws with/without replacement rather than the SOP v2.4 dependence-preserving 5/10/20-trade block bootstrap and 10,000 trade-order permutations.
- The branch remains useful as a UI reference. Agent B's active work takes precedence; compare and selectively reuse after that work is reconciled, and bind Risk to the authoritative Stage 5 engine.

### Historical audit preservation

The branch's structured `auditAddendum2026_11_17` was copied to a dedicated sanitized JSON file on main. The old UI-ACC D-35 evidence JSON was not rewritten. The preserved addendum explicitly marks its exposure finding and stop state as historical; PRIV-01 #40 remains the current closure/acceptance authority. No raw account payload or financial value was copied.

### Remote branch deletion

The available GitHub connection does not expose branch-ref deletion. This pass therefore did not claim to delete any remote branch. Manual deletion is appropriate for the nine branches marked “Safe to delete” above, after confirming the names and statuses on GitHub. Keep `feat/analytics-handout` and `feat/roboquant-port-v2` until their prototypes are explicitly integrated or superseded.

### What did not change

- No runtime feature from either prototype was merged or deployed.
- No Agent B active Strategy Detail worktree/runtime files were edited.
- No account data, strategy data, schema, Worker, D1, auth, broker, terminal, VPS or live trading action occurred.
- No remote branch was deleted, force-updated or rewritten.


## 2026-12-19 — VideoMind first-party AI plugin and inference binding

Owner clarification recorded in [AI-05 #69](https://github.com/EricOsas/edgeos/issues/69) and [VM-01 #57](https://github.com/EricOsas/edgeos/issues/57).

- VideoMind is to be exposed as a first-party plugin inside the EdgeOS AI infrastructure/catalogue. It accepts a playlist/video URL or video attachment plus a user-defined task goal.
- An EdgeOS-invoked VideoMind job must use the provider connection and model selected by the active EdgeOS inference route at invocation. That exact provider/model identity is pinned for frame analysis, evidence interpretation and synthesis throughout the job.
- Provider credential rotation may occur within the selected connection under AI-02, but provider/model changes, capability fallbacks and paid routes must never happen silently.
- Vision/image capability is checked before starting a frame-based analysis. If unsupported, the job stops with a clear capability message until the user selects a compatible model.
- EdgeOS plugin invocation reuses AI-02's provider credentials, egress permissions, consent, quotas and usage rules. Standalone VideoMind may retain its own provider configuration, but it cannot override EdgeOS routing when called as a plugin.
- The Gold Profile Duo YouTube request is retained in VM-01 as an example user goal, not a hard-coded strategy workflow. Its rule extraction requires timestamped evidence, confidence and explicit/inferred distinctions, a specification, justified Python implementation, assumptions and unresolved questions. Missing rules/performance remain missing.
- Authority split remains AI-05 (catalogue and invocation), AI-02 (provider/model routing), and VM-01 (video engine, evidence, reconstruction and parity).

Master Site Specification updated to v1.6 in commit `79721820932ddccad42149bc776fdc6892923c6c`. Documentation and issue records only: no VideoMind code, hosting, provider keys, Worker/backend/schema/auth, spend or deployment changed.

## 2026-12-19 — AI composer slash-drawer plugin invocation

Owner clarified that plugin invocation must occur directly in the ordinary AI composer, not through a separate plugin page or dedicated VideoMind screen.

- Typing `/` anywhere in the composer opens the shared plugins/skills/commands drawer at the insertion point.
- Selecting VideoMind inserts `/VideoMind` at the very beginning of the composer content, even if the slash was typed after a URL or instructions.
- Existing text, video/playlist URLs and attachments are preserved after the leading command token. Both command-first and content-first entry orders work.
- Cancelling the drawer leaves existing composer content unchanged.
- The leading token routes the submitted content to VideoMind; it is not part of the natural-language goal.
- This is shared composer behavior for available plugins, skills and commands, governed by enabled status and permissions. VideoMind remains bound to the active EdgeOS provider/model as already specified.

AI-05 #69 updated. Master Site Specification v1.7 records the shared composer interaction and VideoMind invocation details. UX specification only; no runtime implementation or deployment.


## 2026-12-19 — VideoMind automatic content-to-artifact workflow

Owner clarified that invoking `/VideoMind` with a source is sufficient. A task prompt is optional, not mandatory. VideoMind must infer the content type and produce the complete substantive deliverable implied by the source without preliminary questions.

- Interviews/discussions: detailed chronological and topic-indexed coverage of every substantive point, speaker positions, evidence, examples, counterarguments, disagreements, decisions, recommendations and action points.
- Coding tutorials/demonstrations: reconstruct the complete demonstrated project, files, dependencies, configuration and run instructions; distinguish exact recovered source from inferred equivalents and explicitly mark unrecoverable code.
- Trading strategies/automated systems: extract spoken and displayed logic, setups, all available rules/parameters/metrics/testing methodologies, create a source-linked structured MODEL/specification and methodology register, create a versioned draft strategy record in the user's EdgeOS workspace, journal provenance and generate Python reference code/tests where established.
- Technical/educational/process content: create detailed lessons, methods, architectures, runbooks, procedures and useful code/configuration artifacts. Mixed playlists receive per-video coverage and a combined synthesis.
- Continue despite missing/conflicting/illegible evidence and record gaps/impact instead of asking follow-up questions. Never invent missing logic, code, metrics, results or source facts.
- Save and journal versioned artifacts in the user's isolated EdgeOS workspace. Strategy drafts do not automatically pass validation, become production-approved, deploy or execute.

Master Site Specification advanced to v1.8. AI-05 #69 owns composer/plugin invocation; AI-02 #60 owns selected inference routing; VM-01 #57 owns content classification, evidence, artifact generation and reconstruction. No runtime code, provider credentials, hosting, spend, backend or deployment changed.


### Follow-up implementation detail — no user-required goal field

The current standalone VideoMind README documents a required analysis `goal` input. This must not leak into EdgeOS UX. The EdgeOS adapter supplies an internal default content-to-artifact instruction when the user only selects `/VideoMind` and provides media; alternatively the engine API makes the field optional with that same default. Users are not asked to enter a goal to make the service run.


## 2026-12-19 — VideoMind best-effort outcome reconstruction

Owner clarified that VideoMind may receive additional instructions but must remain intuitive and outcome-oriented. Missing code or an incomplete explanation must not cause an avoidable stop.

- Use all surrounding evidence to reconstruct missing glue/code/procedures where a defensible implementation can be inferred from demonstrated behaviour or outcomes.
- Return the strongest practical draft, implementation or explanation rather than only placeholders/gap lists. If full execution is not supported, deliver partial code/interfaces/pseudocode and isolate the remaining unknown.
- Distinguish RECOVERED, RECONSTRUCTED, INFERRED and ASSUMPTION elements, with evidence, confidence, rationale and impact. Where several interpretations exist, select a labelled best-fit primary result and record alternatives without asking the user to decide first.
- Test what can be tested in the isolated sandbox and clearly state what actually ran, passed, failed or could not be tested.
- Every report includes “What VideoMind did” and “What remains unverified”.

This does not permit invented facts, original source claims, strategy rules, fills, market data, performance or certainty. Master Site Specification v1.9 and VM-01 #57/AI-05 #69 record the requirement.

## 2026-12-20 — Risk Stage 5 v2.4 Slice 1 — block bootstrap, DD95*, trade-order permutations (`2c57b29`)

**Change type:** implementation + verification (owner acceptance pending)
**Capability IDs:** Risk tab advanced metrics (Risk stage 5)
**Issue(s):** none opened; tracked in this journal and `AI-HANDOFF.md`
**Prior state:** Risk tab carried a legacy Monte Carlo (manual sims/seed, mode toggle, single percentile DD95) whose method, counts and provenance did not match SOP v2.4.
**New state:** the Risk tab runs SOP v2.4 §12.1-12.2 only, on explicit Run, with identity-bound caching and Cancel. Old `detail-mc-*` controls, engine and listeners are removed; the separate Research sequence-stress probe stays, relabelled "Sequence stress · legacy shuffle probe (not Stage 5)".
**Scope delivered:** Method A — 5,000 deterministic paths per block length 5/10/20 (L = round(N × 252 / D), D = observed trading days incl. zero-trade days), DD95 = 95th percentile of per-path max drawdown, conservative DD95 = max over blocks, percentiles 1/5/10/25/50/75/90/95/99; DD95* = exactly 500 outer block-10 resamples × 5,000 inner paths, 90th percentile of the 500 estimates. Method B — 10,000 permutations without replacement of the exact realized net P&L (multiset and final aggregate preserved; historical vs shuffled DD, percentiles, losing streaks, trades-to-trough/recovery; no calendar timestamps, no daily-loss breach inference). Seed = `int(sha256(strategy_version|config_hash|feed_revision_hash|cost_hash|stage_code)[:8], 16)` with per-method stage codes and recorded concat order/encoding; `strategy_version` absent → explicit missing note, `identityComplete:false`, evidence class `LEGACY-RISK-EVIDENCE` (never promoted to a research gate).
**What did not change:** no backend, schema, auth, secret, account or live-money path; no engine/calculation change outside the Risk tab; no starting capital, ruin threshold, margin or prop assumption is invented (RoR stays "—"). Deferred §12.4 diagnostics are listed in the UI: 63/126-day rolling Sharpe/std vs frozen baseline, ten largest drawdowns, cost stress, bucket bootstrap CIs, MAE/MFE/duration/exit reason, mean-vs-median basis.
**Implementation:** `feat/roboquant-port-v2` → `main` fast-forward `7f1a6f0..2c57b29`; files `js/app.js` (RISK5 engine + Risk render), `index.html` (Risk markup, cache tokens `js/app.js?v=69d895e02d61`, `css/app.css?v=90a11d7b737e`), `css/app.css` (+7 lines), `tests/risk-stage5.test.mjs` (new), `.github/workflows/checks.yml` (Stage 5 test step), `tests/heading-outline-check.mjs` (CSP hash check normalises CRLF→LF to match browser hashing).
**Tests and exact results:** `node --test tests/*.test.mjs` 290/290 pass on the extracted commit tree; `tests/risk-stage5.test.mjs` 11/11 (SHA-256 vectors, identity/seed, hand-worked DD fixture, path length, block continuity, determinism/ordering/invalid blocks, DD95* counts and percentile ordering, multiset + final P&L preservation, unusable blocks, variable sizing, cancellation/progress, platform separation); `tests/heading-outline-check.mjs`, `tests/strategy-data-check.mjs`, `tests/publish-check.mjs`, `tests/publish-privacy-guard.test.mjs`, `tests/cloud-coverage-check.mjs` pass; CI Static checks [50650637388](https://github.com/EricOsas/edgeos/actions/runs/50650637388) success on `2c57b29`.
**Browser/device evidence:** `logs/verify-s5.cjs` on the extracted commit tree — Chrome 150 and Chromium 101, 1440×900 and 390×844, light and dark: no auto-run, Run→progress %, Cancel keeps no partial result, results render (manifest, 4 summary cells, 3 block rows + DD95*, 4 permutation rows, chart, unavailable list), cached re-run does not recompute, `MT5::NQ Precision Bot` reports Method B UNAVAILABLE for variable sizing with no fabricated percentiles, zero page errors, no horizontal overflow. Live Worker serves `index.html`, `css/app.css`, `js/app.js` byte-identical to `0ac1092` (LF-normalised); live-browser matrix passes on Chrome 150 and Chromium 101 at 1440x900 and 390x844 in both themes after the Run-gating fix.
**Performance:** engine-only run on recorded data — `NT8::Sigma ORB` 67 s, `MT5::NQ Precision Bot` 78 s (Method B skipped), `NT8::Open Drive` 165 s. Exact SOP counts are not reduced; the run is time-sliced with progress and Cancel.
**Open items:** owner live acceptance; Stage 5b/BOOK-01 not started; §12.4 diagnostics deferred; a CRLF-vs-LF CSP-hash mismatch introduced in the shared worktree was corrected here (working-tree CSP restored to the LF hashes the browser validates, and the check normalised) — the other agent's uncommitted Accounts/CSS polish work was deliberately excluded from this commit.
**Next gate:** owner review of the live Risk tab; then Stage 5b scope.
**Follow-up fix (same day):** `renderDetailRisk` now disables `#detail-rk-run` until `rk5State.ctx` is built (a click during the `rk5LoadProfiles()` await previously left "Open the Risk tab…"); `index.html` app token bumps to `js/app.js?v=85e7928bfd81`; `logs/verify-s5.cjs` waits for Run enabled. Local Chrome 150 + Chromium 101 matrices re-run after the fix.

## 2026-12-20 — Risk Stage 5 v2.4 Slice 1 owner-review corrections (`05fe48c`)

**Change type:** implementation + verification (owner acceptance pending)
**Capability IDs:** Risk tab advanced metrics (Risk stage 5) — configuration visibility and manifest presentation
**Issue(s):** none opened; tracked in this journal and `AI-HANDOFF.md`
**Prior state:** on the live Risk tab `dl#detail-rk-manifest` rendered as a flat 1-column KPI grid (owner: "Not properly presented") and `div#detail-risk` exposed no visible configuration ("No exposed settings/configurations, like on Roboquant").
**New state:** manifest is a compact two-column provenance list (`.rk5-manifest`: label column `minmax(110px, 32%)`, 10px text, hairline rows, single column ≤520px) under a "Manifest" heading; a read-only `<section class="rk5-config" id="detail-rk-config">` sits before `#detail-rk-out`, visible before Run, listing 12 rows of the fixed SOP configuration and provenance basis.
**Scope delivered:** `rk5ConfigRows(ctx)` / `rk5RenderConfig(ctx)` render Method A parameters (5,000 paths, blocks 5/10/20), computed path length `L = round(N × 252 ÷ D)` with actual N/D, DD95* (500 outer block-10 resamples × 5,000 inner paths, 90th percentile), Method B (10,000 permutations), percentiles 1/5/10/25/50/75/90/95/99, seed formula and "no manual seed", seeds A/B stage codes, evidence class + identity-missing notes, identity hash prefixes, capital basis (USD zero starting equity), recorded scope. Parameters remain SOP-fixed and non-editable. Stale `#detail-rk-out .research-table-wrap` / `#detail-rk-chart` margin overrides removed.
**What did not change:** no engine math, counts, seeds, datasets, backend, schema, auth, secrets, account or live-money path; no Stage 5b/BOOK-01 work; no parameter input widgets or manual overrides.
**Implementation:** `feat/roboquant-port-v2` → `main` fast-forward `058f3f0..05fe48c`; files `index.html` (new `#detail-rk-config` section, manifest class/heading, cache tokens `css/app.css?v=6487cff9c979`, `js/app.js?v=82fca71b78d8`), `css/app.css` (+15 lines `.rk5-config` / `.rk5-manifest`), `js/app.js` (+24 lines), `logs/verify-s5.cjs` (assertions extended).
**Tests and exact results:** extracted committed tree `node --test tests/*.test.mjs` 290/290; `tests/heading-outline-check.mjs` (CSP hashes verified), `tests/publish-check.mjs` (all PASS), `tests/publish-privacy-guard.test.mjs` (forbidden paths rejected; Wrangler manifest proof skipped — `WRANGLER_BIN` unset / `wrangler` not installed on host), `tests/strategy-data-check.mjs`, `tests/cloud-coverage-check.mjs` PASS; CI Static checks [50675353423](https://github.com/EricOsas/edgeos/actions/runs/50675353423) success on `05fe48c`.
**Browser/device evidence:** `logs/verify-rk-config.cjs` on committed tree — desktop 1440×900 and phone 390×844, light and dark: zero page errors, zero overflow, 12 config rows visible before Run (`errors: []`). `logs/verify-s5.cjs` on extracted committed tree and on live Worker — Chrome 150 and Chromium 101, desktop and phone, both themes: `ok:true, fails:[]`; results view still renders manifest rows, and config panel with ≥10 rows is visible before Run. Live Worker serves `index.html`, `css/app.css`, `js/app.js` byte-identical to `05fe48c` (LF-normalised).
**Open items:** owner live acceptance; other agent's uncommitted Accounts/CSS polish excluded from this commit and left unstaged in the shared worktree; Stage 5b/BOOK-01 not started; §12.4 diagnostics still deferred.
**Next gate:** owner check of live config panel and manifest presentation on Risk tab; then Stage 5b scope.

## 2026-12-20 — Risk Stage 5 v2.4 follow-up — trading-day denominator, drawdown wording, seed zero (`2581e49`)

**Change type:** implementation + verification (owner acceptance pending, RK5-FOLLOWUP-01)
**Capability IDs:** Risk tab advanced metrics (Risk stage 5)
**Issue(s):** RK5-FOLLOWUP-01 admin directive; tracked in this journal and `AI-HANDOFF.md`
**Prior state:** `05fe48c` computed D as the length of `daily_activity` (a generic Mon–Fri calendar from `build_strategy_trades.py`), used "Capital basis" wording that could read as account-equity drawdown, and mapped a zero SHA-256 prefix seed to 1 via `|| 1` and `rk5Rng` zero→1.
**New state:** D requires a verified per-platform trading-day calendar (`entry.trading_calendar` with `platform`, `boundary`, `sessions`); no current scope carries one, so Trading days D, Path length L and Method A results show UNAVAILABLE with the exact reason while Method B/historical metrics still run. Row renamed "Drawdown basis" with explicit absolute-USD cumulative-net-trade-P&L wording (not account-equity, not percentage, no capital/margin/balance inferred); result labels/chart foot/note aligned. Seed formula unchanged and exact: seed 0 is preserved and a valid RNG state.
**Scope delivered:** `rk5SessionDate`, `rk5TradingDayBasis`, `rk5ActivityDayCounts`; `rk5Analyse` Method A gating; `rk5ConfigRows` rows Sample size N / Trading days D (+ basis or reason) / Path length L; `scopeDetail` active vs zero-trade recorded rows with `trading days D UNAVAILABLE`; cache key includes basis; no-change to Method B, historical metrics, backend, schema, auth, accounts, live money, Stage 5b/BOOK-01.
**Evidence preserved:** `docs/research/evidence/risk-stage5-followup-2026-12-20/` (README, `verify-s5.cjs`, `verify-rk-config.cjs`, `serve-dir.cjs`, local+live JSON results, before-Run/post-Run screenshots for Chrome 150 and Chromium 101, desktop+phone, light+dark).
**Implementation:** `main` `e00362a..2581e49`; files `js/app.js`, `index.html` (Risk note + token `js/app.js?v=97e815bfd4de`), `tests/risk-stage5.test.mjs`.
**Tests and exact results:** archived committed tree `node --test tests/*.test.mjs` 293/293; `tests/risk-stage5.test.mjs` 14/14 incl. zero-prefix seed + zero RNG state, session boundary/holiday/weekend/zero-trade/selected-period/year-boundary/mismatched-platform, and real data without calendar → Method A UNAVAILABLE with reason while Method B runs; heading-outline/CSP, publish-check, strategy-data-check pass; CI Static checks [50692185967](https://github.com/EricOsas/edgeos/actions/runs/50692185967) success on `2581e49`.
**Browser/device evidence:** local archived tree + live Worker, Chrome 150.0.7871.24 and Chromium 101.0.4950.0, 1440×900 and 390×844, light and dark: config before Run `rows=14 errs=0 maxOverflow=0`; `verify-s5.cjs` `ok:true, fails:[]` (D/L UNAVAILABLE with reason, Method A UNAVAILABLE, permutation table ran, manifest Drawdown basis / Path length UNAVAILABLE / Seeds, no fabricated chart, cancel, MT5 variable sizing, zero errors/overflow). Live Worker LF-normalised sha256: `index.html` `ba5baf0bee4a98e3`, `js/app.js` `97e815bfd4defdd8`, `css/app.css` `6487cff9c9794a11`.
**Open items:** owner/admin review; no verified NT8/MT5 calendar yet; other agent's uncommitted Accounts/CSS polish left unstaged; Stage 5b/BOOK-01 not started.
**Next gate:** owner/admin review of RK5-FOLLOWUP-01; Stage 5b/BOOK-01 after review.
