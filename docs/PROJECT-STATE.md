# EdgeOS project state

## 2026-11-15 (release) — VPN confirmed; D-35 published / awaiting user verification

User confirmed VPN is on. After fresh owner GET verified base `01M7AMWSMDAYVRGB0A33591Q77`, published source `51fb2751abae34513265360be3b48c41d0ba8632` to existing site `https://keen-mango-7h4k.here.now/` as version `01M7G3DDV41THVAKF110TYNZSN`. Exact-owner manifest verified all 29 assets (23 unchanged); exact-source CI passed ([Static checks](https://github.com/EricOsas/edgeos/actions/runs/43737243737), [Myfxbook sync](https://github.com/EricOsas/edgeos/actions/runs/43737371369)). Live browser loaded Overview, Library, Builder and Accounts with no console errors; no-cache and service-worker registration present. [Release evidence](research/evidence/UI-ACC-ANALYTICS-2026-11-15.json). Awaiting user live verification; physical Tecno acceptance remains pending. No code/data files changed in this release batch.

VPN confirmation supersedes publishing-paused state. Future publishing follows normal base/version and release gates.

## 2026-11-15 (reconciliation & ledger) — P0 governance audit complete

Completed comprehensive progress audit, user feedback reconstruction, and tracking reconciliation. Created [Master User Report and Fix Ledger](USER-REPORT-AND-FIX-LEDGER.md) mapping all 68 user messages from session history, 70 evidence files, 39 GitHub issues, and commit log (`d0f29ef` on `main`).

- **HEAD**: `d0f29ef091a0c3854d050594f7b16e26f957c8a9` on `main`.
- **Publishing Status**: **PAUSED** per explicit user instruction until VPN readiness is confirmed (`OBS-2026-11-15-012`). Production site `https://keen-mango-7h4k.here.now/` serves pre-batch build `js/app.js?v=feb8a38bd813`.
- **Local Fixes Verified (`d0f29ef`)**: Single time-range selector (`selectRange`), rail hover icon alignment at x=19, parameters summary 1px height jump fix, mobile backdrop tap shield, `openPrice` alias & field-name logging.
- **Active Unresolved Reports**: 15 open items catalogued in `USER-REPORT-AND-FIX-LEDGER.md` (light-mode parameters border, accounts layout restructure, human-readable UTC timestamp, AI key expiration, chat history persistence, Claude-style chat layout).
- **Design Spec Gate**: Accounts section restructure and Claude-style Builder chat layout paused pending design specifications and user approval.
- **Next Gate**: Present design specs for Accounts sub-page layout & Claude-style AI Builder; update Coarena API key on Cloudflare Worker secret store.

Checkpoint date: 2026-11-15

## 2026-11-15 (later) — follow-up corrections after the user phone test

The current batch supersedes the checkpoint below while keeping its evidence as history. Five defects are fixed and locally verified: one shared time-range selection (`selectRange`) so tapping another range stops leaving `All` active; identical `padding: 9px; margin: 0 10px` on the base and collapsed rail link so icons stay at x=19 when the hover-open animation starts; a reserved transparent 1px bottom border on the Parameters summary so opening it no longer moves content up; the phone backdrop closing on `click` rather than `pointerdown`, since hiding it during pointerdown let the tap's synthesized click reach the content revealed underneath; and an `openPrice` provider alias plus values-free field-name logging in `services/myfxbook/sync.mjs`. [Proof](research/evidence/UI-ACC-ANALYTICS-2026-11-15.json). Browser cases: one active range for every tap, rail icon x=19 collapsed and expanded, Parameters top/height/label constant, phone 390x844 Android emulation with the backdrop on top at 300x400, canvas inert, closing on click, zero library row activations.

Account curves still cannot render: `data/accounts.json` has no magic/comment attribution for any history row. Publication remains blocked: `HERENOW_API_KEY` is absent (an opaque token exists at `~/.herenow/credentials` but every `here.now/api/v1` call returns `403 region_blocked`/NG), so the graceful production decision stays "do not publish". Production still serves the pre-batch build (`js/app.js?v=feb8a38bd813`, `sw.js` 404), which is why the accounts redesign and the service-worker auto-update have never appeared live. Next: publish from a network here.now accepts, verify live bytes/behaviour, then user test; separately learn the real Myfxbook history field names from the sync log.

## 2026-11-15 — UI corrections and sub-account strategy analytics

Current batch supersedes the dated gates below while keeping their evidence as history. Seven approved corrections are locally verified: Read more detail card typography/inset, time-range reset to All on section change, Accounts detail reset when leaving Accounts, no-cache meta plus `sw.js` auto-update, phone sidebar backdrop tap shield, read-only realized-P&L curves per provider magic/comment with a sum line and explicit exclusion note, and `magic`/`comment` extraction in `services/myfxbook/contracts.mjs`. [Proof](research/evidence/UI-ACC-ANALYTICS-2026-11-15.json): browser cases on 1440x900 and 390x844 in both themes, backdrop hit-test and zero click-through, service-worker control after one normal reload, plus syntax, attribution, UI, Myfxbook, publisher, cloud-coverage and strategy-data gates. `data/accounts.json` carries the provider refresh from `dca0444` and still has no magic/comment attribution, so the account chart stays empty and says attribution is unavailable rather than inferring strategies from symbols.

Publication blocked: no owner credential in this session and the last authenticated GET returned `403 region_blocked`; the production base stays unverified, so no publish was attempted. Last recorded production `01M7AMWSMDAYVRGB0A33591Q77` remains historical until a fresh owner read. Next: exact-source CI, restore owner API access, reconcile the base, publish to the existing slug, verify live bytes/behavior, then user test. Accounts auto-refresh, physical Tecno acceptance and Graphify refresh remain open.

Checkpoint date: 2026-11-15

## 2026-11-14 — approved UI regression correction

Current batch supersedes the dated gates below. Five corrections after `ca67dec` are locally verified: Overview null-label crash, nested Parameters reset/indicators/gap, desktop chart stretch, Read more typography, nested surfaces. Builder changes preserved. [Proof](research/evidence/PROFILE-REGRESSION-2026-11-14.json): 10/10 browser viewport/theme cases, native disclosure keyboard/focus, syntax/adaptive/data/publisher/cloud gates pass. Inherited static-check defects corrected without changing formulas or datasets.

Publication blocked: saved owner credential exists, authenticated GET returns `403 region_blocked`; current base unverified. No publication attempted. Last recorded production `01M7AMWSMDAYVRGB0A33591Q77` remains historical until fresh owner read. Next: exact-source CI, restore owner API access, reconcile base, publish existing slug, verify live bytes/behavior, user test. UI issues remain open; Accounts auto-refresh and physical Tecno acceptance unresolved. Graphify stale; no structural health claim or CTX work.

Checkpoint date: 2026-11-11

Current authority: [latest user corrections/approvals](research/evidence/USER-CORRECTIONS-2026-11-11.json), then `docs/research/ACCOUNT-FIRST-DIRECTION-2026-11-11.md`. The NQ/content slice retains its exact-source authority in `docs/research/ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md`; only the shortened mobile label is superseded.

Current tooling review authority: `docs/superpowers/plans/2026-11-11-project-isolated-shared-continuity.md` (12-task plan complete; repository-code Tasks 1–9 approved for a separate session only; global installation remains a later separate authorization). The product session does not execute or delegate CTX work.

Current recorded release: **D-34 full-label correction**, version `01M75DXVYWC8RH9YXKC9TNSBCQ`, source `389febe7c7cd2881d40dfa946b88a65e4c4b45fc`; [exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/43032365988) and [owner/public/live proof](research/evidence/FULL-LABEL-release-2026-11-11.json) pass. D-33 is the release base/history. Physical Tecno acceptance is pending.

Active issue: [UI-14 #15](https://github.com/EricOsas/edgeos/issues/15) and bounded [LIB-01 #27](https://github.com/EricOsas/edgeos/issues/27): full-label correction Published / Awaiting User Verification under the approved wider-slot/shared-scale design, linked to UI-12 #13. [INT-02 #26](https://github.com/EricOsas/edgeos/issues/26) is P1 / approved design, implementation planning next, with INF-01 #24 dependency. CTX-02 #39's repository-code authorization is recorded for a separate session; CTX-01 #38 stays closed/user-verified. Earlier settled answers remain settled except the explicitly superseded shortened label.

Current gate: the user's live test of the published full-label correction. Myfxbook design is approved with EA Publisher/password context; its bounded plan and concrete private-service/authentication/hosting/cost/code approvals remain next. No connector/account connection is implied. CTX Tasks 1–9 belong to a separate session; global installation remains separately gated.

Next authorized action: wait for the user's live verification of D-34, then continue the approved [Myfxbook design](research/MYFXBOOK-FIRST-SLICE-2026-11-11.md) into bounded implementation planning. The separate-session CTX prompt has been supplied; no CTX execution starts here. Account/deployment linkage precedes further Library/Overview. Future in-site Python/OHLCV generation remains research-pipeline planning. Do not repeat answered questions or impose a wait-for-installation dependency.

Last verified checkpoint: live navigation 16/16 (phone 280-390-landscape + tablet-portrait + wide-desktop reruns resolving network-idle timeouts), live NQ 4/4; owner 26/26 and public non-HTML 25/25 exact; root/index exact after only the five recorded host tags. [Release proof](research/evidence/FULL-LABEL-release-2026-11-11.json) links the unchanged local gates. CTX-02 plan structural audit is 16/16; fresh native loaders retain all 310 nodes / 535 complete records. [Plan-stage health](research/evidence/CTX-02-plan-health-2026-11-11.json) preserves unresolved D5 timing failures at 59ms then 54ms against 40ms. Earlier all-PASS 309/535 evidence remains dated history.

Explicitly unauthorized: CTX-02 execution/delegation in the product session, global installation without its later approval, drive-root indexing/configuration, runtime work beyond the approved full-label slice, trading/account actions, paid engine jobs, source export, new site creation, force-push, and publication for documentation/tooling-only changes. Myfxbook design approval permits planning, not connector implementation or host selection.

## Immediate schedule

1. CTX-01 fresh-chat verification completed by the user on 2026-11-11.
2. CTX-02 plan complete; next code authorization precedes implementation, with a separate global-installation gate.
3. Exact NQ exemplar and first slice are released; standalone market workspace remains deferred.
4. User tests D-33 under UI-14 + bounded LIB-01 with UI-12 linkage; automated verification does not close these issues.
5. Review/plan Myfxbook account/deployment linkage under INT-02/INF-01; encrypted credential custody is chosen.
6. Plan ENG-01/DATA-02/RPT-01's future Python/OHLCV research producer, then resume later Library/Overview/AI scopes.

## Pending verification and known limits

- The user confirmed both CTX-01 bootstrap messages succeeded and recovered the expected six fields. Clear natural-language confirmation satisfies this gate; no special acceptance phrase is required.
- Continuity loads automatically for any opening message. The exact bootstrap is a tested AgentRouter fallback, not a trigger; arbitrary opening wording has not been systematically provider-tested.
- Native Graphify loaders preserve the two reviewed self-loops and 47 distinct same-endpoint extras; these counts are not observed native loss. The persisted EdgeOS report still misclassifies them. Reporting correction, current-source hash certification, extract/update round-trips and installed project/worktree isolation remain pending CTX-02 review/verification.
- Shared global continuity has not been installed. V2 effective-config merging and per-session root ownership must be verified before installation acceptance.
- Previously exposed AgentRouter key rotation remains pending before further provider probes; protected-file storage alone did not invalidate it. No credential/provider probe belongs to this design batch.
- D-32 physical Tecno Camon 12 / Android 9 / Chrome 101 acceptance remains pending; automated Chromium 101 is separate.
- Fresh here.now owner access now succeeds; each release must still reconcile its live version/manifest before updating.
- LIB-01's first slice is approved and active; full Library foundations, AI-01, UI-21 and BUILD-01 retain separate scopes. CTX-01 closure is recorded in its canonical issue.

## Resume instruction

Read `AGENTS.md` and `docs/CONTEXT-CONTINUITY.md`, then run Context-mode resume/search, fresh Git status and relevant GitHub issue checks. Treat this file as a compact pointer; canonical source documents and direct user instructions win on conflict.

No exact opening phrase is required by the continuity layer. If AgentRouter blocks a request, the known-working fallback starts with `Continue EdgeOS. Reply exactly OK; do not call tools.`, followed after `OK` by a no-tool summary of the injected Authority, HEAD, Files, Graphify, Gate and Next fields. Provider acceptance of other wording is not guaranteed.
