# EdgeOS project index

## 2026-12-19 — canonical product records and owner review

- [EdgeOS Master Site Specification and Capability Register](EDGEOS-MASTER-SITE-SPECIFICATION.md) is the single product/capability definition (v1.8).
- [EdgeOS Product Change Journal](EDGEOS-PRODUCT-CHANGE-JOURNAL.md) is the single append-only product decision/implementation/evidence/acceptance journal.
- `docs/CHANGELOG.md` remains the commit/batch implementation changelog; this index is navigation only. The separate Admins Journal proposal has been discontinued.
- [AI-05 #69](https://github.com/EricOsas/edgeos/issues/69) defines the shared AI-composer slash drawer. Selecting VideoMind inserts `/VideoMind` at the beginning of existing composer content. A source alone is sufficient: VideoMind automatically infers the content workflow and creates comprehensive, versioned deliverables without preliminary questions. [VM-01 #57](https://github.com/EricOsas/edgeos/issues/57) governs content workflows/evidence; [AI-02 #60](https://github.com/EricOsas/edgeos/issues/60) governs the pinned inference model. Master Site Specification is v1.8.
- [BOOK-01 #70](https://github.com/EricOsas/edgeos/issues/70) tracks Deployment Book Analytics specification reconciliation. The `feat/analytics-handout` branch is preserved as an unaccepted prototype reference, not a feature ready to push or deploy.
- [LIB-01 #27](https://github.com/EricOsas/edgeos/issues/27): the unmerged `feat/roboquant-port-v2` branch contains additional Results/Chart/Risk content only; the five tab labels already exist on main. Its Chart has no OHLC bars; its Risk resampling is not the SOP v2.4 Stage 5 method. Keep it separate while Agent B completes the active Chart/Risk integration.
- [PRIV-01 historical audit addendum](research/evidence/PRIV-01-AUDIT-ADDENDUM-2026-11-17.json) preserves the structured, sanitized 2026-11-17 finding with its later 2026-11-19 owner-accepted containment status.
- Full branch-by-branch dispositions are recorded in [EDGEOS-PRODUCT-CHANGE-JOURNAL.md](EDGEOS-PRODUCT-CHANGE-JOURNAL.md), entry EDGEOS-MASTER-08. Nine redundant/superseded remote branch refs are ready for manual deletion; the Book Analytics and RoboQuant prototype branches are preserved.
- [QA-01 #71](https://github.com/EricOsas/edgeos/issues/71) is closed after the test-only source-boundary correction on main; Static Checks run [#50499576813](https://github.com/EricOsas/edgeos/actions/runs/50499576813) passed all steps.
- [PRIV-01 #40](https://github.com/EricOsas/edgeos/issues/40) is closed and owner-accepted; the November 17 audit is preserved as historical research evidence under `docs/research/`.


## 2026-12-18 — owner verification and capability-gate reconciliation

- [UI-16 #17](https://github.com/EricOsas/edgeos/issues/17): table sorting and ascending/descending toggles owner-verified; issue closed as completed.
- [DISC-01 #22](https://github.com/EricOsas/edgeos/issues/22): still pending. The owner has not accepted the research/design packet; RoboQuant and Claude interface porting remain unfinished.
- [LIB-01 #27](https://github.com/EricOsas/edgeos/issues/27): partial verification only. Canonical strategy identity and platform-specific implementations/versions are accepted; the full strategy detail page, Chart/Prop Firm/Risk work and Research Strategy Backtest variant remain incomplete.
- [CTX-02 #39](https://github.com/EricOsas/edgeos/issues/39): the owner considers the current plan acceptable at a high level. This does not authorize code tasks or global installation. The wider AI integration requirement is separate.
- [AI-05 #69](https://github.com/EricOsas/edgeos/issues/69): planned Claude-facing interface and user-managed MCP/plugin/skill catalogue, initially including Caveman, Context-mode and Graphify, with automatic compatible updates.
- [GOV-01 #1](https://github.com/EricOsas/edgeos/issues/1): core governance consolidation accepted subject to the explicit limitation that complete historical migration across inaccessible conversations is not proven.
- PRIV-01 [#40](https://github.com/EricOsas/edgeos/issues/40) closed on 2026-11-19. The separate 2026-11-18 entry below records the pre-containment state, not a current publication hold.

## 2026-11-20 — Myfxbook Free-only implementation and requirement preservation (dated decision snapshot)

- [Requirement register](requirements/REQUIREMENT-REGISTER.md): latest user's full request mapped to parent issues, statuses, criteria and dependencies; historical migration coverage remains explicitly incomplete.
- [Current state](PROJECT-STATE.md), [decisions](DECISIONS.md) and [roadmap](ROADMAP.md): Workers/D1 Free only, no spend/production changes, isolated branch, plan-sign-in prerequisite, then real staging feasibility proof under #24/#26.
- Preview implementation/security findings remain on preserved `feat/cloudflare-preview-env` `24b56b4`, not mixed into Myfxbook; deployment remains disabled.
- Original untracked Myfxbook Paid-era proposal is preserved exactly, not committed or rewritten; latest Free-only instruction supersedes its financial recommendations.
- PRIV-01 #40 and UI-ACC #44 stay closed; historical evidence/reconciliation gaps remain declared. No fresh live-production or account-payload inspection claim.

## 2026-11-18 — account privacy boundary and Myfxbook architecture (historical snapshot; later closure supersedes pending status)

- [PRIV-01 #40](https://github.com/EricOsas/edgeos/issues/40): account observations are private. Source allowlist and negative tests fixed on branch `fix/priv-01-account-publication`; **live containment was pending at this 2026-11-18 checkpoint** for both the here.now site and the `edgeos-ai` Worker asset; [PRIV-01 #40](https://github.com/EricOsas/edgeos/issues/40) was subsequently closed on 2026-11-19.
- [PRIV-01 containment record](research/PRIV-01-CONTAINMENT-2026-11-18.md) and [sanitized evidence](research/evidence/PRIV-01-containment-2026-11-18.json): unauthenticated 200 on both origins, no payload read, cache and log limitations stated.
- [Myfxbook architecture decision gate](research/MYFXBOOK-ARCHITECTURE-DECISION-GATE-2026-11-18.md): 14 decision areas with candidates, costs and unapproved recommendations; Tasks 1–8 blocked until approved.


## Master Audit & Traceability Ledger — 2026-11-15
- [Master User Report and Fix Ledger](USER-REPORT-AND-FIX-LEDGER.md): Traceability matrix for accessible history; inaccessible sessions remain an explicit coverage limit.
- **Current gate**: User confirmed mobile verification of D-35. Myfxbook Task 0 is approved so Tasks 1–8 planning may proceed; hosting/auth/storage/egress/cost/retention selections and the Accounts/Builder design specs remain open. Existing EA Publisher sync is separate and active.
- **Current snapshot**: 229 history rows; `price` present with unknown semantics, comments present, `magic` and `volume` null.
- [UI Corrections & Sub-Account Analytics Design Spec](superpowers/specs/2026-11-14-ui-account-analytics-design.md).
- [UI Corrections & Sub-Account Analytics Implementation Plan](superpowers/plans/2026-11-14-ui-account-analytics-plan.md).
- [UI & Account Analytics Verification Evidence](research/evidence/UI-ACC-ANALYTICS-2026-11-15.json).

## Latest delivery and account-first direction — 2026-11-11

- [NQ/Library implementation and visual review](research/NQ-LIBRARY-2026-11-11.md), [sanitized local verification](research/evidence/NQ-LIBRARY-2026-11-11.json).
- [D-33 exact-source release and sanitized live proof](research/evidence/NQ-LIBRARY-release-2026-11-11.json): 26 owner assets, complete narrowly normalized public HTML, live 68/68; user verification remains pending.
- [Account-first user direction and future Python/OHLCV producer](research/ACCOUNT-FIRST-DIRECTION-2026-11-11.md).
- [Myfxbook official-API findings and first-slice proposal](research/MYFXBOOK-FIRST-SLICE-2026-11-11.md): INT-02/INF-01 ownership, last-50 history boundary and chosen encrypted credential custody.
- [CTX-02 completed implementation plan](superpowers/plans/2026-11-11-project-isolated-shared-continuity.md), [plan-stage graph retention and D5 timing evidence](research/evidence/CTX-02-plan-health-2026-11-11.json).

## Approved continuation — 2026-11-11

- [Five review approvals](research/evidence/REVIEW-APPROVALS-2026-11-11.json): CTX-02 spec accepted for planning; NQ exemplar/first slice/module order approved; market workspace deferred.
- [NQ/Library plan](superpowers/plans/2026-11-11-nq-library-content-readability.md): UI-14/LIB-01, linked UI-12, existing owners and verification/release gates.
- [Shared-continuity plan](superpowers/plans/2026-11-11-project-isolated-shared-continuity.md): CTX-02 planning only; future installation authorization remains explicit.
- Earlier written-review-pending/Library-Backlog entries are history for the approved scopes.

## Active shared-continuity proposal — 2026-11-11

- [CTX-02 #39](https://github.com/EricOsas/edgeos/issues/39): project-isolated global design; high-level approval recorded, written-spec review pending before implementation planning or installation.
- [Written design](superpowers/specs/2026-11-11-project-isolated-shared-continuity-design.md): root/session isolation, explicit project data opt-in, single snapshot ownership, compatibility/rollback and verified graph-health contract.
- [Sanitized design health evidence](research/evidence/CTX-02-design-health-2026-11-11.json): passing Context-mode doctor rows; 535/535 complete records retained by each native query/path/impact loader; unimplemented reporting correction and untested installation/update boundaries.
- CTX-01 acceptance stays recorded below. No runtime, global configuration or publication changes belong to this proposal.

## Persistent context package — 2026-11-11

- [Current project state](PROJECT-STATE.md): compact authority, release, active gate, next action, blockers and resume pointer.
- [Context continuity protocol](CONTEXT-CONTINUITY.md): Context-mode allowlist/recovery, Graphify freshness, Caveman handoff and product-design gate.
- [Approved design](superpowers/specs/2026-11-10-edgeos-context-continuity-design.md) and [implementation plan](superpowers/plans/2026-11-10-edgeos-context-continuity.md), owned by [CTX-01 #38](https://github.com/EricOsas/edgeos/issues/38).
- `opencode.json`, `plugins/edgeos-continuity/`, `scripts/refresh-graph.ps1` and `.githooks/post-commit` implement local continuity only; `graphify-out/` is ignored.
- Local proof: Context-mode doctor/allowlisted retrieval pass; Graphify 309 nodes / 535 raw edges, zero model tokens, guarded rollback. [Fresh-chat user verification](research/evidence/CTX-01-user-verification-2026-11-11.json) completed on 2026-11-11; automatic continuity does not require a trigger phrase.

## Current research package — 2026-11-10

- [RoboQuant to EdgeOS adaptation plan](research/ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md): evidence ledger and complete image-by-image original-resolution index, historical/authenticated reconciliation, exact-version NQ detail specification, Overview/Accounts/AI/Charts scope, decisions/dependencies and review sequence.
- [RoboQuant/QuantLab image ledger](research/evidence/ROBOQUANT-IMAGE-LEDGER-2026-11-10.md): 175/175 original PNGs, 153 unique hashes, all duplicate groups and sanitized per-image state/privacy limits; NQ setup/detail evidence remains distinct from London five-tab layout evidence.
- [D-32 release reconciliation](research/evidence/D32-RELEASE-RECONCILIATION-2026-11-10.json): saved version/source/CI and test evidence, 26 public assets plus root verified; fresh owner request region-blocked, exact current live version not newly verified. D-31/older current-release wording below is historical.
- Image roots are separate: Guides 48, saved tour 127; zero cross-collection SHA-256 matches. Historical 116-artifact handoff versus current 288-file inventory is explained. Raw images/account text/proprietary source remain outside Git.
- Exact NQ user-owned NT8 source is versioned independently from provider template/showcase and recorded results. Most five-tab provider images are London Liquidity / IFVG; duplicate/blank/stale responsive captures leave explicit NQ/tab gaps.
- Graphify 0.9.105 deterministic AST plus context-mode extraction traced existing owners with no external model call. No new Graphify/runtime dependency or hook is added.
- [DISC-01 #22](https://github.com/EricOsas/edgeos/issues/22) stays open for review; [LIB-01 #27](https://github.com/EricOsas/edgeos/issues/27) stays Backlog. UI-14/UI-12 references retain their ownership. Physical Tecno acceptance remains pending. No implementation or deployment.

**Preserved earlier record follows.** Its original observations, proposals and release evidence remain dated history.

Current production, verified 2026-11-10: **Chrome 101 correction Published / Awaiting User Verification** at `01M718HTKYFFD59QP5NMVT03X8`, source `7fc80d4b360b3faf4c612ec0151edad01c5669e4`. [Exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/42716181820), [compatibility scope](research/ANDROID9-CHROME101-COMPATIBILITY-2026-11-09.md) and [release proof](research/evidence/ANDROID9-CHROME101-release-2026-11-09.json) pass: owner/public 26/26 assets, 23 unchanged; the 25 non-HTML assets are exact and root plus `/index.html` equal committed HTML after removing only their unique, recorded nine-tag host metadata block. [Chromium 101](research/evidence/android9-chrome101-live-2026-11-10/results.json) and [Chrome 150](research/evidence/android9-modern-live-2026-11-10/results.json) each pass 18/18 live native DevTools cases. Second activation of the selected strategy restores the portfolio at the same period; the separate reset control is removed. Detail Close stays top-right across modes. Physical Tecno Camon 12 / Android 9 / Chrome 101.0.4951.61 acceptance is pending; UI-13/UI-19 remain open. D-31 and earlier current-release wording below are preserved history, superseded by this correction.

The latest direct user requests authorize the full authenticated RoboQuant read-only UI tour, including protected Templates and relevant phone/tablet/desktop sizes, and an EdgeOS adaptation proposal. This supersedes the earlier wait-before-investigation gate. Another implementation batch, paid runs, code export, posting, saving strategies, deployment, broker connection and account changes remain outside this research scope. Keep credentials, proprietary source and raw account data out of artifacts.

Current production, 2026-11-09: **D-31 Published / Awaiting User Verification** at `01M70M93BEK4A2C5C68ZRXKMSH`, source `aafedb06d11db085c73d93bc0156a87a4fc77aae`; [exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/42660519526) and [release proof](research/evidence/RESPONSIVE-STRATEGY-DETAIL-release-2026-11-09.json). All 26 owner/public assets verified; 25 match byte-for-byte and full committed HTML matches after removing only five exact host metadata tags recorded for each URL. Direct Chrome DevTools passed 22 local and 22 live cases, plus live native keyboard and saved-period checks. The 18-case detailed local matrix, six native mouse/touch cases, data reconciliation and publisher gates passed. Original strategy aggregates and chart files remain unchanged. D-30 is the verified release base/history; its earlier current-release wording below is superseded. The next gate is user review, followed by outlining the logged-in RoboQuant read-only investigation.


Latest production, 2026-11-09: D-30 is Published / Awaiting User Verification at `01M704D04PR1NNQ79M9FVAP21D`, source `987a8d92e5d232cac94416b0c59a3f6601183af3`; [CI success](https://github.com/EricOsas/edgeos/actions/runs/42616944184), [owner proof](research/evidence/UI-14-19-phone-release-2026-11-09.json). Owner readback verified 24 assets, 21 unchanged; public verification matched 23 assets byte-for-byte and committed HTML after excluding only five recorded here.now metadata tags. The [live 30-case matrix](research/evidence/phone-navigation-live-2026-11-09/results.json) passed 30/30. D-29 `01M6ZW5PA9ESRC2PSYZW1MS1XY` is rollback/history. UI-19 safe areas and UI-18 outside-chart dismissal are user verified; broader UI-18/UI-20 audits remain queued.

Final local D-30 evidence: [30-case browser directory](research/evidence/phone-navigation-local-2026-11-09/), [2-case private fixtures](research/evidence/phone-navigation-fixtures-2026-11-09/results.json) and [6-case D-30 legacy chart regressions](research/evidence/phone-navigation-legacy-chart-2026-11-09/results.json), plus the focused 280/320/narrow-desktop amount-fit rerun and passing static/publisher gates. Exact-commit CI and release proof now pass; live 30-case production verification passed 30/30.

Accepted baseline history: [UI-05/UI-07 follow-up](research/UI-05-07-CONTROL-FOLLOWUP-2026-11-09.md) at `01M6ZNS3ZSDJHAY2BKCBT1DBT4`, source `7bbe5a4`, [owner proof](research/evidence/UI-05-07-controls-release-2026-11-09.json), with 30 local and 30 production browser cases passed. UI-04/UI-07 and its delivered UI-05 behavior are user verified.

Latest user verification, 2026-11-09: light surfaces, white dark-logo lettering, control states, option keys, warning text, mobile safe areas and both delivered UI-18 chart criteria are accepted. UI-05 now owns the quieter marker follow-up. The [mobile scope](research/MOBILE-IMPLEMENTATION-SCOPE-2026-11-09.md) is reconciled to D-30. Earlier delivery/pending statements below remain historical.

Mobile release history, 2026-11-09: D-29 [scope](research/MOBILE-IMPLEMENTATION-SCOPE-2026-11-09.md), [old review contract](research/MOBILE-ADAPTIVE-REVIEW-2026-11-09.md), [release proof](research/evidence/UI-14-19-mobile-release-2026-11-09.json) and [Chrome baseline](research/evidence/UI-14-19-mobile-scope-browser-2026-11-09.json) remain preserved. D-30 now supersedes its phone navigation and marker treatment in production.

TASK-02 stays closed/user verified. The user accepted UI-18's retained-scrub and outside-chart dismissal criteria; its broader audit remains queued. [Earlier confirmation](research/evidence/UI-18-user-verification-2026-11-09.json), [report](research/UI-18-EQUITY-TOUCH-2026-11-08.md) and [release proof](research/evidence/UI-18-equity-touch-release-2026-11-08.json) preserve the first criterion's evidence. Historical theme-pair evidence remains at [UI-04/UI-05 theme refinement](research/UI-04-05-THEME-REFINEMENT-2026-11-09.md), [local evidence](research/evidence/UI-04-05-theme-local-2026-11-09.json), [release proof](research/evidence/UI-04-05-theme-release-2026-11-09.json) and [live matrix](research/evidence/UI-04-05-theme-live-2026-11-09.json). Version `01M6YRJY253650Y5W6ZKSY16E2` is historical; current production is recorded above.

## Cloud record coverage

Private GitHub holds source/specs and all 24 runtime assets, including the previously ignored 19 chart PNGs. [Cloud coverage manifest](research/CLOUD-COVERAGE.json) maps 120 local records to [archived originals](archive/local-history/2026-11-07/README.md) with checksums: 119 verbatim, one credential-redacted copy. Original local paths below remain provenance references; their site reports, evidence, design model, directives and RoboQuant images have cloud copies.

[GitHub data bridge specification](research/GITHUB-DATA-BRIDGE.md) is already tracked. Raw native market-data databases remain local pending the separate ingestion task. Credentials/private state and general tool caches remain local. These private records never enter the public runtime deployment.

Audit date: 2026-11-06. Permanent record: private [EricOsas/edgeos](https://github.com/EricOsas/edgeos). Local paths below locate source material; source files are not copied into GitHub. Some contain credentials/proprietary material. Metadata-only indexing is intentional.

## Core project records

- [AGENTS](../AGENTS.md), [ROADMAP](ROADMAP.md), [BACKLOG](BACKLOG.md), [DECISIONS](DECISIONS.md), [CHANGELOG](CHANGELOG.md).
- [ARCHITECTURE](ARCHITECTURE.md), [INTEGRATIONS](INTEGRATIONS.md), [DEPLOYMENT](DEPLOYMENT.md).
- Current bounded contract: [PHONE-NAV-DENSITY-2026-11-09](research/PHONE-NAV-DENSITY-2026-11-09.md). It changes presentation only; UI-21 range/query semantics and BUILD-01 backend remain deferred.
- Latest [revised directive](requirements/REVISED-PRODUCT-ARCHITECTURE-2026-11-07.md), earlier [corrected direction](requirements/CORRECTED-PRODUCT-DIRECTION-2026-11-07.md), preserved [master](requirements/MASTER-DIRECTIVE-2026-11-06.md), [TASK-02 history](requirements/TASK-02-HISTORY.md), [design-source priority](design-source-priority.md).
- [Research materials register](research/MATERIALS-REGISTER.md) records all 21 named materials and review depth.
- DISC-01 output: PRODUCT-REFERENCE-AUDIT, PRODUCT-FEATURE-MATRIX, EDGEOS-UX-ARCHITECTURE, STRATEGY-MONITOR-AND-LIBRARY-ARCHITECTURE in `docs/research/`. Those files are proposed/observed research, not implemented product capabilities.
- [Consolidation and fix report](research/CONSOLIDATION-AND-FIX-REPORT.md) covers original Task 2, later authorized work, UI-01/UI-02 proof, access limits and new light/sidebar/dark-logo schedule.
- [Old review prototype](prototypes/review.html), [old browser check](prototypes/review-check.html) and [historical proof](research/evidence/prototype-browser-proof.json) predate revised direction; drawer/account-first proposals superseded. Revised prototype queued after current review.
- Current designs: [Overview](research/OVERVIEW-EQUITY-CURVE-SCOPE.md), [Library](research/STRATEGY-LIBRARY-DESIGN.md), [adaptive sidebar](research/MOBILE-ADAPTIVE-SIDEBAR.md), [data Settings/register](research/DATA-SETTINGS-AND-UPLOADS.md), [GitHub bridge](research/GITHUB-DATA-BRIDGE.md). Proposals are not implemented runtime capabilities.

## Local material roots

| Root | Material/availability | Review boundary |
|---|---|---|
| `C:/Users/Administrator/Documents/Strategies/Conte_Research_Strategies` | Deep research prompts, Conti extraction and institutional-scalping transcript filename variant | Structural or opening/provenance review; not completed primary research |
| `C:/Users/Administrator/Documents/Strategies/Trading Strategy Development` | Expectancy, optimization/power/stability/walk-forward/ML transcripts; identical Conti extraction copy | Opening/provenance review for transcripts; structural extraction review |
| `C:/Users/Administrator/Documents/Strategies/Quantified-Strategies-E-Book.pdf` | Available six-page PDF | Full visual review; promotional SPY examples omit costs and warn simulation/hindsight |
| `C:/Users/Administrator/Documents/Cloud Session/Data/NQminute.7z` | 71,457,546 bytes; previously recorded SHA-256 prefix `8b5f91eecdd0008e`; 16,622 `.ncd` members dated 2009-12-28–2026-10-26 | Archive member metadata inspected 2026-11-07; no extraction, binary parsing or backtest |
| `C:/Users/Administrator/Documents/NinjaTrader 8/db/minute` | NQ/GC/ES/YM native `.ncd` contract histories; [source register](research/DATA-SETTINGS-AND-UPLOADS.md) records dates, quotes and bytes | Metadata only; YM 2025–2026 coverage differs from longer NQ/GC/ES histories |
| `C:/Users/Administrator/AppData/Roaming/MetaQuotes/Terminal/D0E8209F77C8CF37AD8BF550E51FF075/bases/ICMarketsSC-Demo/history` | XAUUSD/USTEC/US500/US30 native `.hcc` broker histories | Year/file metadata only; ICMarkets CFD provenance, no native conversion |
| `C:/Users/Administrator/AppData/Roaming/MetaQuotes/Terminal/Common/Files/RBE_Parity/XAUUSD_20260211_20260213_M1.csv` | UTF-8 comma OHLC export; 289,580 bytes, server/epoch timestamps, tick volume and spread | Header/tail inspected; no full validation or data repair |
| `C:/Users/Administrator/Documents/site/Guides` | 31-file design guide inventory; six AI Labs transcripts, layout examples and local 10k website skill/references | Earlier TASK-02 content review is recorded; current Materials pass inventoried guides rather than rereading every body |
| `C:/Users/Administrator/Documents/site/Guides/SMWD - Layout Library.fig` | Available 98,786,338-byte Figma library | Binary design content not reviewed |

## Prior local requirements and evidence

Root: `C:/Users/Administrator/Documents/site`.

| Record | Purpose |
|---|---|
| `Requirements.txt`, `Transcript.txt` | Earlier project requirement/session history; preserve alongside master supersession |
| `edgeos-task2-followup-directives.md` | Later TASK-02 corrective directives |
| `edgeos-task2-mcp-diagnostics.md` | Tool discovery/connection evidence and additional preparation |
| `edgeos-task2-final-corrections-report.md` | Cumulative source/release/browser/physical-device acceptance boundary |
| `edgeos-task2-evidence/2026-11-06-touch-response/` | Latest touch emulation, both themes/reduced motion/desktop regression proof |
| `edgeos-task2-evidence/` | Earlier motion frames, measurements and screenshots |

Original attachment: `C:/Users/Administrator/.codex/attachments/c9090f6d-f257-4693-a777-6ca9a409ae81/Pasted text.txt`; verbatim master is now in repository. Earlier TASK-02 attachment locations/history are preserved in TASK-02-HISTORY.

## Reference destinations

- RoboQuant: `https://roboquant.dev/dashboard?section=templates&conversationId=20d45de0-382c-45a2-8bc9-e2a4c1b115ff`.
- QuantLab: `https://api-quantlab.com/algorithmen`.
- Secondary Vela/LuxAlgo references: resolve exact destinations during browser research; do not invent inspected features.

Only observed browser interactions count as product-reference evidence. Authentication limits, blocked routes and inaccessible data must be recorded per page. Local strategy transcripts do not substitute for RoboQuant/QuantLab inspection.
