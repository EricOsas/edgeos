# EdgeOS project index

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
