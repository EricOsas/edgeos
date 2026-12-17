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