# EdgeOS issue index

## 2026-11-27 — owner acceptance and active Android/Integrations corrections

- [#19](https://github.com/EricOsas/edgeos/issues/19) and [#15](https://github.com/EricOsas/edgeos/issues/15): owner reports content above the browser URL bar and the bottom app row below the toolbar/system navigation. Fit the phone shell to the visible viewport and reserve an actual layout row for navigation. Preserve safe areas, five targets, More behavior, scroll return to top and desktop presentation. Verify modeled viewport changes without claiming Android hardware acceptance.
- [#16](https://github.com/EricOsas/edgeos/issues/16): gestures inside a dialog or its backdrop cannot arm app refresh; legitimate page-top native touch reloads only on release and has a bigger, lower indicator.
- [#26](https://github.com/EricOsas/edgeos/issues/26): provider tiles open dedicated screens; Direct MT5 remains unavailable. Confirm the named Myfxbook login before one scoped DELETE, retain it on cancel/failure, and use the full Accounts body for the unsynced Sync action. Connect is white on deeper blue in dark mode.
- [#11](https://github.com/EricOsas/edgeos/issues/11): retain horizontal paging but keep two Monitor card columns and a visible gap above the scrollbar. All other visual fixes on `26eb5e5` are owner-accepted in scope; broader issues remain open. Reload/pin profiling and the separate [mixed-input chart issue #18](https://github.com/EricOsas/edgeos/issues/18) are still outstanding.

## 2026-11-27 — owner additions for the next batch (original queue)

- **[INT-02 #26](https://github.com/EricOsas/edgeos/issues/26)**: Confirm **Forget** against the chosen Myfxbook profile; cancel/Escape does not disconnect anything. Only the selected login and its linked records are in scope; a failed deletion must keep the login represented accurately and not claim a partial disconnect succeeded. A no-accounts-yet message and its Sync action use the full Accounts card body at desktop without spawning an automatic sync. Design the Settings Integrations entry as provider **tiles** leading to a dedicated platform screen with Back/Close and preserved focus. Do not display both login flows together or imply Direct MT5 works before its separately approved connector. This presentation scope does not change the scheduled-sync or staging gates.
- **[UI-15 #16](https://github.com/EricOsas/edgeos/issues/16), linked [UI-14 #15](https://github.com/EricOsas/edgeos/issues/15)**: Dragging down/up, reversing or reaching scroll boundaries inside Integrations must never reload the page. A genuine page-top pull still works; move the indicator lower and give it a larger, readable treatment that clears safe areas and does not cover controls. Verify native touch on small phones, desktop-site emulation and on the owner's device after release.
- **[UI-14 #15](https://github.com/EricOsas/edgeos/issues/15), linked [OPS-01 #34](https://github.com/EricOsas/edgeos/issues/34)**: Owner reports slower reload and lagging sidebar pin. Compare cold/controlled warm reload and pin/unpin traces against the last known good source before tuning. Separate network, cache/service worker, JS work and rendering; preserve navigation, sidebar behavior and reduced motion. Do not change cache policy blindly or treat profiled symptoms as a diagnosed cause.
- **[ENG-01 #28](https://github.com/EricOsas/edgeos/issues/28) / [BUILD-01 #31](https://github.com/EricOsas/edgeos/issues/31)**: [Python-first authoring, supported two-way ports, native build/parity and forward simulation](research/QUANT-PORTFOLIO-INTELLIGENCE-ASSESSMENT-2026-11-21.md#2026-11-27--python-first-and-native-port-requirements). No engine execution, paid runner, broker connection or automatic order/deployment in this batch.

## 2026-11-27 — local UI follow-up and scheduled-design review

- [UI-10 #11](https://github.com/EricOsas/edgeos/issues/11), [LIB-01 #27](https://github.com/EricOsas/edgeos/issues/27), [UI-14 #15](https://github.com/EricOsas/edgeos/issues/15): local correction on `b4abeb8`. Library A–Z and full Gold X9 card with an independent frequency-tier selector; native horizontal Monitor pages preserve selection/variant accounting; Settings card heights, provider identity rows and title-row Close; Accounts assets layout, Overview KPI icons and sidebar selected treatment. Existing issue labels and user-acceptance states are not expanded to cover a local build. No changes to the prior Cards/Tiles-only decision.
- [OVW-01 #33](https://github.com/EricOsas/edgeos/issues/33): [BLS-only official schedule links](ROADMAP.md#2026-11-27--first-scheduled-feature-in-design-review-official-bls-links) recommended in admin design review; no synchronization or runtime implementation. No paid source or automatic poll.
- [DATA-03 #48](https://github.com/EricOsas/edgeos/issues/48), [ENG-01 #28](https://github.com/EricOsas/edgeos/issues/28), [RPT-01 #29](https://github.com/EricOsas/edgeos/issues/29), [PORT-01 #32](https://github.com/EricOsas/edgeos/issues/32), [AI-01 #30](https://github.com/EricOsas/edgeos/issues/30) and [BUILD-01 #31](https://github.com/EricOsas/edgeos/issues/31): [design criteria](research/QUANT-PORTFOLIO-INTELLIGENCE-ASSESSMENT-2026-11-21.md#2026-11-27--admin-review-addendum-design-only) for automatic runs only on validated daily data and approved strategy versions, provenance-separated evidence and human-gated Builder. No existing Gate 9 or approval bypass.
- [INF-01 #24](https://github.com/EricOsas/edgeos/issues/24) / [INT-02 #26](https://github.com/EricOsas/edgeos/issues/26): per-login scheduled credential isolation is still missing. Three genuine six-hour production windows each proving isolated sync remain a separate open gate; neither local mocks nor manual triggers count. Dedicated staging security hold is unchanged.

## 2026-11-21 — Gate 5 closed; Gate 7 behaviour, research-data primacy and CHART-01 recorded

INF-01 #24 / INT-02 #26 remain the active pair and the gate order is unchanged. Myfxbook Gate 5 closed on live owner evidence: eight account summaries in three provider calls and 713 ms, plus one full account read. Gate 7 behaviour agreed as D-33 / MF-055–MF-057: two or three most recently active accounts lead, the rest sit behind Show more revealing cached summaries from the same single `get-my-accounts` response, deep reads happen only on selection, routine sync covers active accounts only, and recency is not activity.

Research decisions recorded as D-35–D-39 and FUT-050–FUT-062, none implemented: CME futures via NT8 is the primary research and validation dataset with NT8 named as the acquisition platform rather than the provider; MT5 parity stays broker-specific; Dukascopy is supplemental and never silently merged; combined multi-source display keeps every series identifiable; OHLC-first with no tick infrastructure. [DATA-03 #48](https://github.com/EricOsas/edgeos/issues/48) carries the full market-data requirement and [CHART-01 #49](https://github.com/EricOsas/edgeos/issues/49) the interactive strategy price chart bound to recorded backtest evidence. Both are deferred behind Myfxbook Gate 9 and authorize no implementation.

## 2026-11-21 — Free verified, dedicated closed staging deployed

INF-01 #24 / INT-02 #26 remain the active pair. Actual Workers Free / D1 Free is verified; no subscriptions or paid plan changes. Dedicated staging Worker/D1 provisioned; staging boundary tests 5/5 and production AI tests 14/14; remote module hash and health/private-denial behavior verified. Not authenticated account monitoring or acceptance. [Evidence](research/evidence/MYFXBOOK-FREE-STAGING-2026-11-21.json). Owner OAuth app registration/secret setup and real same-invocation provider testing are next; no provider credentials entered yet. Preserve all other issue/acceptance/preview states.

## 2026-11-20 — Free-only Myfxbook implementation approved, preflight blocked (historical Cloudflare login blocker resolved)

Active bounded pair: **INF-01 #24 / INT-02 #26**. User approved dedicated Workers Free + D1 Free staging and delegated remaining secure choices; ZERO spend, no production deployment. Actual account plan/capacity is not verified: after user reported sign-in, shared browser still redirects to login with verification failure/Turnstile 600010 and dashboard IAM 403. No provisioning, provider-login/egress proof or full backend implementation yet. Fresh GitHub read initially showed #24 OPEN/backlog, #26 OPEN/in-progress. After recording the actual access blocker, both remain OPEN and now have only `status:blocked` as status label; no issue was closed. [Current state](PROJECT-STATE.md), [decisions](DECISIONS.md), [requirement register](requirements/REQUIREMENT-REGISTER.md) preserve the authority and exact coverage limits.

Preview branch `24b56b4` remains preserved/disabled. #40/#44 user acceptance/closure remain intact; existing `61ea737` reconciliation is not merged by this task. New register covers the latest directive, not a verified migration of all historical requests. Future/UI work remains tracked and deferred until Myfxbook acceptance; no speculative issues or unrelated implementations.

## Priority change — 2026-11-18 (historical; current authorization above supersedes)
- **#40 PRIV-01** (open, priority P0): source allowlist fix and negative tests on branch `fix/priv-01-account-publication`; live containment pending for the here.now site and the `edgeos-ai` Worker asset.
- **#24 INF-01 / #26 INT-02**: Myfxbook architecture decision gate written and awaiting approval; Tasks 1–8 blocked.
- **#13/#15/#27**: D-35 mobile acceptance confirmed by the user; physical Tecno Camon 12 / Android 9 remains pending; broader Library/UI scope stays open.
- **#30**: Coarena source defaults to DeepSeek locally and is uncommitted; live Worker state not re-verified in this batch.
- Builder follow-up (Markdown rendering, Enter-to-submit with Shift+Enter newline, strategy/platform context, thread persistence and clear/delete) stays a separate workstream, not started.

## Governance Reconciliation & User Report Index — 2026-11-15

- **Latest runtime candidate**: D-35 published at `01M7G3DDV41THVAKF110TYNZSN` (`51fb275`); owner manifest, live browser and exact-source CI verified. Awaiting user live verification. See [sanitized release evidence](research/evidence/UI-ACC-ANALYTICS-2026-11-15.json).
- **Current repository state**: HEAD `6db4e3f11438dd2e5414bd66cdad6e1bce9857cd` on `main`. `d0f29ef` is the historical local UI commit.
- **Master ledger**: catalogued in [Master User Report and Fix Ledger](USER-REPORT-AND-FIX-LEDGER.md).

### Issue Status Summary
- [#1 GOV-01](https://github.com/EricOsas/edgeos/issues/1): **Awaiting User Verification**. Governance consolidation & master ledger complete (`docs/USER-REPORT-AND-FIX-LEDGER.md`).
- [#13 UI-12](https://github.com/EricOsas/edgeos/issues/13), [#15 UI-14](https://github.com/EricOsas/edgeos/issues/15), [#27 LIB-01](https://github.com/EricOsas/edgeos/issues/27): **Published / Awaiting User Verification**. D-35 (`51fb275`) is published; includes single range selector, rail padding, summary border, backdrop shield, and Read More formatting.
- [#26 INT-02](https://github.com/EricOsas/edgeos/issues/26): **In Progress / Task 0 Approved**. Myfxbook API sync active; current snapshot has numeric `price` and comment strings but zero non-null `magic` or `volume`. Tasks 1–8 planning proceeds; concrete hosting/auth/cost selections and the Accounts design spec remain open.
- [#30 AI-01](https://github.com/EricOsas/edgeos/issues/30): **Backlog / Allowlist Fix Pending Redeploy**. Worker key is valid; free tier rejects the deployed paid-model allowlist with `402 payment_required`. Source corrected to the three free-tier models; Worker redeploy and the written Claude-style design spec remain.
- [#35 DEP-01](https://github.com/EricOsas/edgeos/issues/35): **Closed / Active Policy**. D-35 published after VPN confirmation; future releases require standard gates.
- [#38 CTX-01](https://github.com/EricOsas/edgeos/issues/38): **Closed / User Verified**. Continuity layer verified.
- [#39 CTX-02](https://github.com/EricOsas/edgeos/issues/39): **Awaiting User Verification**. Planning complete; repository code approved for separate session only.

## UI corrections and sub-account analytics — 2026-11-15 (historical pre-release checkpoint)

The following entry records the pre-D-35 gate, not current release state. D-35 was subsequently published after VPN confirmation; it awaits user live verification. The current status is above.

- [UI-14 #15](https://github.com/EricOsas/edgeos/issues/15), [UI-12 #13](https://github.com/EricOsas/edgeos/issues/13), bounded [LIB-01 #27](https://github.com/EricOsas/edgeos/issues/27), [INT-02 #26](https://github.com/EricOsas/edgeos/issues/26): local verification completed for Read More card, range reset, Accounts detail reset, no-cache meta plus `sw.js` refresh, phone backdrop tap shield, and read-only magic/comment strategy curves with explicit exclusions. [Proof](research/evidence/UI-ACC-ANALYTICS-2026-11-15.json).
- At that checkpoint `data/accounts.json` lacked non-null `magic`/`comment` attribution; current refreshed snapshot contains comments but still has zero non-null `magic`, so no strategy ownership is inferred.

## D-33 handoff and next reviews — 2026-11-11

- [UI-14 #15](https://github.com/EricOsas/edgeos/issues/15) + bounded [LIB-01 #27](https://github.com/EricOsas/edgeos/issues/27), linked UI-12 #13: **Published / Awaiting User Verification**, D-33 `01M755E4GGRTEANSMKT4Z6J83D`. [Release proof](research/evidence/NQ-LIBRARY-release-2026-11-11.json): exact-source CI, 26/26 owner assets, 25/25 public non-HTML assets, narrowly normalized complete HTML and live 68/68. Broader Library foundations remain outside this delivered slice.
- [CTX-02 #39](https://github.com/EricOsas/edgeos/issues/39): **Awaiting user verification — completed plan / next code authorization**; no repository-code or global installation. D5 timing remains failed; all 310 nodes / 535 complete native records are retained.
- [INT-02 #26](https://github.com/EricOsas/edgeos/issues/26): **P1 / In progress — design review**, next product priority with INF-01 #24 dependency. [Proposal](research/MYFXBOOK-FIRST-SLICE-2026-11-11.md) retains the chosen encrypted custody and limits; full design/private-service/implementation gates remain separate.
- Earlier preparation and in-progress entries below preserve history, not current statuses for these bounded deliveries. Runtime issues cannot close before explicit user acceptance.

## Delivery preparation and latest priority — 2026-11-11

- UI-14 #15 + bounded LIB-01 #27: local implementation/browser verification complete; exact-source CI and owner/public/live release gates next. [Report](research/NQ-LIBRARY-2026-11-11.md), [local proof](research/evidence/NQ-LIBRARY-2026-11-11.json).
- CTX-02 #39: [12-task plan](superpowers/plans/2026-11-11-project-isolated-shared-continuity.md) ready for next authorization. [Fresh health boundary](research/evidence/CTX-02-plan-health-2026-11-11.json): native graph record retention passes; D5 timing fails.
- [INT-02 #26](https://github.com/EricOsas/edgeos/issues/26): next-priority Myfxbook research/design with INF-01 #24 dependency. [Proposal](research/MYFXBOOK-FIRST-SLICE-2026-11-11.md) records official limits and the chosen encrypted credential custody; design review precedes implementation. Python/OHLCV generation remains planning ahead.

## Approved active work — 2026-11-11

- [UI-14 #15](https://github.com/EricOsas/edgeos/issues/15) + [LIB-01 #27](https://github.com/EricOsas/edgeos/issues/27): **In progress**, approved first NQ content/readability slice; UI-12 #13 links layout. Delivered runtime stays open for user verification.
- [CTX-02 #39](https://github.com/EricOsas/edgeos/issues/39): **In progress — planning only**; written spec accepted, installation/code changes await next authorization.
- [DISC-01 #22](https://github.com/EricOsas/edgeos/issues/22): four product decisions answered; later module designs retain dependencies.
- [Approval record](research/evidence/REVIEW-APPROVALS-2026-11-11.json). Earlier pending-review/Backlog entries below are history for these bounded scopes.

## Active shared-continuity design — 2026-11-11

- [CTX-02 #39](https://github.com/EricOsas/edgeos/issues/39) — P1 / Awaiting User Verification **of the written spec** / governance. [Project-isolated global design](superpowers/specs/2026-11-11-project-isolated-shared-continuity-design.md) and [sanitized health baseline](research/evidence/CTX-02-design-health-2026-11-11.json). High-level architecture approved; user written-spec review is required before implementation planning, health-code correction or installation. No drive-root scanning, cross-project memory, duplicate EdgeOS snapshot or configuration overwrite. CTX-01 stays closed; DISC-01 review and LIB-01 Backlog remain separate.

## User-verified context continuity — 2026-11-11

- [CTX-01 #38](https://github.com/EricOsas/edgeos/issues/38) — P1 / Closed — User Verified / governance. The user confirmed both fresh-chat bootstrap messages succeeded and recovered the expected six fields; [acceptance evidence](research/evidence/CTX-01-user-verification-2026-11-11.json). Continuity loads automatically without a trigger phrase; the exact two-step wording remains a tested AgentRouter fallback, not a mandatory startup sequence. DISC-01 review is next; LIB-01 runtime work is not authorized.

## Dated research scope — 2026-11-10

[Adaptation plan / complete image index](research/ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md) updates DISC-01 and the single-template LIB-01 scope. DISC-01 remains open for user review; LIB-01 remains Backlog pending design approval. UI-14 owns the one-line visible Library/full accessible Strategy Library label, preserving five-item/More behavior. LIB-01 owns mechanism-first text, Base Asset header removal and disclosure spacing, linked to UI-12 only for relevant layout.

Sequence: NQ detail → existing Home/Overview → read-only Accounts → AI Workbench → distinct Chart surfaces. Data-dependent work retains DATA-01/UI-21/RPT-01/ENG-01; Accounts requires INF-01/INT-01 and separate INT-02 evaluation. No new chart issue or duplicate/closed issue in this research batch.

D-32's source is freshly confirmed by 26 public assets plus root HTML, but exact current owner-version verification is blocked by HTTP 403 region_blocked/NG. [Release reconciliation](research/evidence/D32-RELEASE-RECONCILIATION-2026-11-10.json); D-31/older production statements below are history. Physical Tecno acceptance remains pending. All UI/engine/integration implementation and publication wait for separate approval.

**Preserved earlier record follows.** Its original observations, proposals and release evidence remain dated history.

Corrective implementation, 2026-11-09, verified live 2026-11-10: the Tecno Camon 12 / Android 9 / Chrome 101 report was reproduced and corrected through shared content-width sizing, second-tap strategy deselection and a top-right detail Close action. Exact-source CI, owner/public verification and both 18-case local/live native DevTools matrices pass. UI-13 / UI-19 remain open for physical-device/user acceptance. [Correction and evidence](research/ANDROID9-CHROME101-COMPATIBILITY-2026-11-09.md).

Current production, verified 2026-11-10: **Chrome 101 correction Published / Awaiting User Verification** at `01M718HTKYFFD59QP5NMVT03X8`, source `7fc80d4b360b3faf4c612ec0151edad01c5669e4`. [Exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/42716181820), [compatibility scope](research/ANDROID9-CHROME101-COMPATIBILITY-2026-11-09.md) and [release proof](research/evidence/ANDROID9-CHROME101-release-2026-11-09.json) pass: owner/public 26/26 assets, 23 unchanged; the 25 non-HTML assets are exact and root plus `/index.html` equal committed HTML after removing only their unique, recorded nine-tag host metadata block. [Chromium 101](research/evidence/android9-chrome101-live-2026-11-10/results.json) and [Chrome 150](research/evidence/android9-modern-live-2026-11-10/results.json) each pass 18/18 live native DevTools cases. Second activation of the selected strategy restores the portfolio at the same period; the separate reset control is removed. Detail Close stays top-right across modes. Physical Tecno Camon 12 / Android 9 / Chrome 101.0.4951.61 acceptance is pending; UI-13/UI-19 remain open. D-31 and earlier current-release wording below are preserved history, superseded by this correction.

The latest direct user requests authorize the full authenticated RoboQuant read-only UI tour, including protected Templates and relevant phone/tablet/desktop sizes, and an EdgeOS adaptation proposal. This supersedes the earlier wait-before-investigation gate. Another implementation batch, paid runs, code export, posting, saving strategies, deployment, broker connection and account changes remain outside this research scope. Keep credentials, proprietary source and raw account data out of artifacts.

Current production, 2026-11-09: **D-31 Published / Awaiting User Verification** at `01M70M93BEK4A2C5C68ZRXKMSH`, source `aafedb06d11db085c73d93bc0156a87a4fc77aae`; [exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/42660519526) and [release proof](research/evidence/RESPONSIVE-STRATEGY-DETAIL-release-2026-11-09.json). All 26 owner/public assets verified; 25 match byte-for-byte and full committed HTML matches after removing only five exact host metadata tags recorded for each URL. Direct Chrome DevTools passed 22 local and 22 live cases, plus live native keyboard and saved-period checks. The 18-case detailed local matrix, six native mouse/touch cases, data reconciliation and publisher gates passed. Original strategy aggregates and chart files remain unchanged. D-30 is the verified release base/history; its earlier current-release wording below is superseded. The next gate is user review, followed by outlining the logged-in RoboQuant read-only investigation.


[GitHub Issues](https://github.com/EricOsas/edgeos/issues) are canonical. Production is `01M704D04PR1NNQ79M9FVAP21D`, source `987a8d92e5d232cac94416b0c59a3f6601183af3`; [release proof](research/evidence/UI-14-19-phone-release-2026-11-09.json). Owner proof verifies 24 assets, 21 unchanged; public verification matched 23 assets and normalized only five recorded here.now metadata tags from HTML. The [live 30-case matrix](research/evidence/phone-navigation-live-2026-11-09/results.json) passed 30/30. TASK-02, UI-04, UI-07, UI-19 safe areas and both delivered UI-18 chart criteria are user verified. UI-14/UI-19/UI-05 are Awaiting User Verification; UI-18/UI-20 broader audits remain Backlog.

Status labels: backlog, ready, in-progress, blocked, awaiting-user-verification. Priority labels: P0, P1, P2. Read actual issue status before starting work.

| ID | Priority | Current status | Scope/dependency |
|---|---|---|---|
| [GOV-01](https://github.com/EricOsas/edgeos/issues/1) | P0 | Awaiting User Verification | Consolidate instructions, tracker, materials, architecture and safe checks |
| [TASK-02](https://github.com/EricOsas/edgeos/issues/2) | P0 | Closed — User Verified | User physically confirmed the full refinement at `01M6YFCEE7VJ5TQ6EX00DYE41W`, including hold, hover, touch, logos and navigation; chart defect is separate UI-18 |
| [UI-01](https://github.com/EricOsas/edgeos/issues/3) | P1 | Closed — User Verified | User confirmed new equity-high dots on released version; `c73796e` behavior retained |
| [UI-02](https://github.com/EricOsas/edgeos/issues/4) | P1 | Closed — User Verified | User selected Theme sync and confirmed fixed on released version |
| [UI-03](https://github.com/EricOsas/edgeos/issues/5) | P2 | Backlog | D-31 sidebar/Settings icon subset awaits review; broader KPI/icon redesign remains queued |
| [UI-04](https://github.com/EricOsas/edgeos/issues/6) | P1 | Closed — User Verified | User accepted light page/card/sidebar surfaces at `01M6YRJY253650Y5W6ZKSY16E2` on 2026-11-09 |
| [UI-05](https://github.com/EricOsas/edgeos/issues/7) | P1 | Awaiting User Verification | Published complete focus outline and centered `3px × 18px` pill marker at 55% opacity in pinned and unpinned rail states; includes former UI-06 |
| [UI-22](https://github.com/EricOsas/edgeos/issues/36) | P2 | Backlog | Reveal only after implemented, user-verified Library redesign; reduced motion/no replay |
| [UI-07](https://github.com/EricOsas/edgeos/issues/8) | P1 | Closed — User Verified | User accepted the released warning title/supporting-text and badge contrast at `01M6ZNS3ZSDJHAY2BKCBT1DBT4` on 2026-11-09 |
| [UI-08](https://github.com/EricOsas/edgeos/issues/9) | P2 | Backlog | System-accent-aware theme; browser-chrome color stays separately queued from TASK-02 |
| [UI-09](https://github.com/EricOsas/edgeos/issues/10) | P1 | Backlog | KPI definitions/Max Drawdown; DATA-01 metric/provenance contracts |
| [UI-10](https://github.com/EricOsas/edgeos/issues/11) | P1 | Backlog | D-31 monitor fill and single-strategy selection await review; Research, Account / Execution and Strategy Comparison modes remain queued; DATA-01, UI-21 |
| [UI-11](https://github.com/EricOsas/edgeos/issues/12) | P1 | Backlog | Currency/R/%; USD/EUR/GBP/CHF/CAD/AUD/JPY/NGN; explicit bases/daily change; DATA-01, UI-21 |
| [UI-12](https://github.com/EricOsas/edgeos/issues/13) | P2 | Awaiting User Verification | Delivered detail layout/history retained; link LIB-01 NQ disclosure spacing and header hierarchy where appropriate; full gallery tabs remain LIB-01 |
| [UI-13](https://github.com/EricOsas/edgeos/issues/14) | P1 | Awaiting User Verification | D-31 narrow/pinned desktop and wider-phone fit, full-width monitor; accepted motion preserved |
| [UI-14](https://github.com/EricOsas/edgeos/issues/15) | P1 | Awaiting User Verification | Preserve published five-item PHONE/More behavior; scoped one-line visible Library/full accessible Strategy Library label; tablets adaptive, Desktop-site desktop |
| [UI-15](https://github.com/EricOsas/edgeos/issues/16) | P2 | Backlog | Pull-to-refresh; native behavior investigation, UI-14 |
| [UI-16](https://github.com/EricOsas/edgeos/issues/17) | P2 | Backlog | Accessible sorting, metrics and data integrity |
| [UI-18](https://github.com/EricOsas/edgeos/issues/18) | P1 | Backlog — remaining audit | Retained scrub and outside-chart tooltip/marker dismissal are User Verified; broader audit remains Backlog |
| [UI-19](https://github.com/EricOsas/edgeos/issues/19) | P1 | Awaiting User Verification — safe areas User Verified | Published density/content fit while preserving accepted safe areas; UI-14/UI-21 |
| [UI-20](https://github.com/EricOsas/edgeos/issues/20) | P2 | Awaiting User Verification — bounded criterion | Published scrollbar-button/rail-fit correction; broader audit remains Backlog |
| [UI-21](https://github.com/EricOsas/edgeos/issues/21) | P1 | Backlog | D-31 existing-record single-strategy/range filtering awaits review; broader account/comparison/query model and same-query ledgers remain deferred; DATA-01 |
| [DISC-01](https://github.com/EricOsas/edgeos/issues/22) | P1 | Awaiting User Verification | Authenticated saved-tour/image audit and NQ/Overview/Accounts/AI/Charts plan; identity/privacy/responsive/workflow gaps explicit; open for design review |
| [DATA-01](https://github.com/EricOsas/edgeos/issues/23) | P0 | Backlog | Separate ledgers, canonical identities, compatible metric/query contracts |
| [DATA-02](https://github.com/EricOsas/edgeos/issues/37) | P1 | Backlog | OHLC Settings/uploads and exact interval replacement; one active broker per platform/instrument interval; later ticks/derived OHLC |
| [INF-01](https://github.com/EricOsas/edgeos/issues/24) | P1 | Backlog | Private GitHub Release-asset bridge/Git manifests; auth/streams; reviewed read path then upload slice |
| [INT-01](https://github.com/EricOsas/edgeos/issues/25) | P1 | Backlog | Native MT5/NT8 imports, attribution, deduplication/reconciliation |
| [INT-02](https://github.com/EricOsas/edgeos/issues/26) | P2 | Backlog | Myfxbook evaluation and history/granularity limits |
| [LIB-01](https://github.com/EricOsas/edgeos/issues/27) | P1 | Backlog | One exact-source NQ detail: mechanism/header/disclosure, five tab validity contracts; DATA-01/UI-21/RPT-01/ENG-01; design approval first, UI-22 remains dependent |
| [ENG-01](https://github.com/EricOsas/edgeos/issues/28) | P1 | Backlog | Uploaded OHLC first; later causal tick-to-OHLC/replay type; no engine edits now |
| [RPT-01](https://github.com/EricOsas/edgeos/issues/29) | P1 | Backlog | Trade analytics, daily Overview change, broker/run provenance and strict forward comparison |
| [AI-01](https://github.com/EricOsas/edgeos/issues/30) | P2 | Backlog | All 17 AI workbench safeguards; human thesis approval |
| [BUILD-01](https://github.com/EricOsas/edgeos/issues/31) | P2 | Backlog | Approved-spec platform code generation and native gates; current Builder route is read-only Preview / Coming Soon with no backend |
| [PORT-01](https://github.com/EricOsas/edgeos/issues/32) | P2 | Backlog | Portfolio/prop modeling; costs, drawdown, dependence and risk limits |
| [OVW-01](https://github.com/EricOsas/edgeos/issues/33) | P2 | Backlog | Overview intelligence/calendar; provenance/freshness |
| [OPS-01](https://github.com/EricOsas/edgeos/issues/34) | P1 | Backlog | Private production hardening, backup/recovery and evidence |
| [DEP-01](https://github.com/EricOsas/edgeos/issues/35) | P1 | Closed / User Verified | Earlier 24-asset release and deployment work explicitly accepted in the final 2026-11-07 continuation |

UI-06 is merged into UI-05; no duplicate issue exists. UI-17 was not specified; no invented task exists. UI-21 is the next available stable UI ID and owns dynamic scope/trade drilldown. TASK-02 retains its original identity and failed-attempt history.

The master roadmap phases are represented by stable future IDs. Research/blueprints do not authorize backend, trading-engine, paid or live-order changes. Current index has 37 canonical issues; DATA-02 was created/read back for the distinct market-data requirement. TASK-02 and UI-18's delivered chart criterion are user verified; UI-18's broader audit remains queued.

Historical batch record: the user accepted UI-18's chart fix and then authorized UI-04/UI-05. The delivered theme/control work is now user verified except UI-05's two bounded active refinements. [Theme report](research/UI-04-05-THEME-REFINEMENT-2026-11-09.md).

Current 2026-11-09 release: the [D-30 phone navigation/density candidate](research/PHONE-NAV-DENSITY-2026-11-09.md) is Published / Awaiting User Verification at the version/source above. Exact-source CI, 24-asset owner proof and public byte verification pass; live 30-case verification passed 30/30. D-29 is rollback/history. UI-15, UI-21 semantics, BUILD-01 backend and broader UI-18/UI-20 audits remain later work.
