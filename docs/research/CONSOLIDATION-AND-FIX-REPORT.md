# EdgeOS — consolidation, research and fix report

Recorded 2026-11-07. This report combines the original Task 2 follow-up, later corrective directives, and the subsequently authorized consolidation/research work. It does not confer user acceptance.

Production was not deployed during this consolidation pass. Task 2 stays open pending physical Android Chrome verification. UI-01/UI-02 are pushed, browser-verified local candidates. New Monitor, equity scope, Library and backend remain proposals.

## Work relative to original Task 2

| Original requirement | Work and evidence boundary |
|---|---|
| Restore browser MCP verification | Chrome DevTools connected and actual tabs inspected. Browser interactions, computed dimensions, intermediate frames and screenshots recorded. Earlier Playwright timeout was not treated as verification. |
| Restore mobile browser Desktop-site mouse hover | Hover width constraints restored: 55px collapsed, 220px expanded, without holding a button. User confirmed this behavior. Browser Desktop-site setting was clarified; no invented site-level mode control was added. |
| Repair PC hover/pin/unpin | Hover expands rail without changing main grid; pin expands grid; unpin preserves hover until pointer leaves. User confirmed desktop behavior. |
| Preserve reduced motion | Diagnostic browser initially enabled reduced motion; user's browser subsequently returned false. Reduced motion was not used to explain every defect. Immediate final states remain supported. |
| Correct pinned EOS/EdgeOS state | Collapsed selectors exclude pinned shell. Expanded logo keeps precedence and left anchor while pinned. User confirmed correctness. |
| Verify and update existing production site | Corrective releases were verified and published in place to existing slug. No second site created. Current consolidation work has no deployment. |

Original regression: revised hover CSS supplied shadow styling but omitted expanded width/min-width/max-width, leaving collapsed constraints active. Separate full-series ResizeObserver work blocked animation frames; earlier trace recorded a callback around 1600ms. Pinned compact-logo selectors conflicted with pinned state.

Later chart correction reused cached series/scale/ticks/plot pixels while updating canvas geometry, axes and vertical grid lines at intermediate widths. It retained one final native-size rebuild. This corrected the initial performance guard's stale-axis/final-jump behavior without rebuilding full series every frame.

Later touch correction replaced delayed mouse-compatibility ownership with passive touch pointerdown on visible desktop-layout rails and explicit rail-collapsed state overriding sticky CSS hover. Labels fade/clip at natural width; container queries retain expanded logo and pin control until actual rail width becomes compact. Compact EOS retains left anchor. Ordinary hidden mobile rail exits before mutation.

Live touch emulation recorded collapse onset around 30.7ms light and 23.5ms dark. Physical Android Chrome's reported one-second delay was not instrumented. Device emulation does not establish physical acceptance.

Corrective chain retained: c5bf753, 5e29aeb, 691ea70, a0887cc, 74bb8fb. Full historical evidence is indexed in [Task 2 history](../requirements/TASK-02-HISTORY.md) and [project index](../PROJECT-INDEX.md).

## Later authorized work outside initial sidebar prompt

- Read local design guides/transcripts by documented review depth, establish [design-source priority](../design-source-priority.md), discover design tools through marketplace/UI Skills, and update personal design guide with data protection, scope, responsive ownership and verification guidance.
- Recover prior Claude here.now publication procedure and document existing-slug updates, credentials boundaries and rollback. Publishing remains prohibited during consolidation.
- Implement lightweight continuous chart resizing and subsequent touch/logo timing corrections on same Task 2 issue.
- Establish governance, preserve full master directive and previous requirements, create canonical issue tracking and safe non-deploying CI.
- Inspect product references, propose Overview/Monitor/Library architecture, and build isolated review prototype.
- Implement independently defined UI-01/UI-02 candidates; schedule latest light contrast, sidebar, logo and QuantLab reveal requests.

No Python engine, execution logic, calculation, backtest or trading data change belongs to this work.

## UI-01/UI-02 candidate: c73796e

[Browser proof](evidence/UI-01-UI-02-browser-proof.json) records exact cases, baseline failures and diagnostic history.

| Check | Before | Candidate |
|---|---|---|
| Peak membership at 1024px pin/unpin | Plot widths 869/704/869 painted 49/41/49 dots | All 409 strict record highs retained across widths, sidebar states and DPR |
| 1440px final chart geometry | View-dependent peak suppression | Widths 1273/1108/1273; layout/native bitmap agree; 409 peaks each |
| Theme switch | Dark/light had 22/23 mismatched frames; first correct palette around 412/370ms | 28 frames each, zero mismatches |
| Visible-chart system theme | Delayed chart/rail palette | Light 30 frames, dark 29; zero mismatches |
| Sidebar chart transition | Expensive series work could stall frames | Intermediate axis/grid repaint with one final full plot rebuild |
| Keyboard | Existing control behavior retained | Tab/Enter activation observed; missing visible focus outline remains queued in UI-05 |

Final renderer removes pixel-gap suppression rather than merely caching an already incomplete peak set. Valid adjacent highs may visually merge into gold runs; visual acceptance remains user's decision. Theme changes repaint visible charts with page/sidebar palette while width/grid motion remains intact.

Candidate is pushed, not deployed or user-accepted. Saved proof contains frame gaps and cold-load diagnostics; it does not prove every physical device's smoothness.

## Latest theme requirements — scheduled, not production fixes

[UI-04](https://github.com/EricOsas/edgeos/issues/6) owns light surface tokens; [UI-05](https://github.com/EricOsas/edgeos/issues/7) owns controls, selected navigation and logo lettering.

1. Light page background brighter than cards/panels.
2. Collapsed/unpinned and hover-expanded sidebar background matches page.
3. Pinned sidebar background darker than page.
4. Selected navigation highlight retains identical color across collapsed, hovered, pinned and unpinned states; change rail background, not highlight strength.
5. Retain readable selected time range, theme selector, pin/unpin controls and keyboard focus. UI-06 remains merged into UI-05.
6. Dark compact eos and expanded os lettering white. Light logo colors stay as-is. Other accepted dark surfaces, logo geometry and motion remain frozen.

Verification plan: compare computed background/opacity/text colors and screenshots in each rail state, both themes and desktop/mobile widths; verify focus and reduced motion; repeat accepted hover/pin/logo behavior. Prototype demonstrates proposed colors only.

[UI-22](https://github.com/EricOsas/edgeos/issues/36) separately queues initial reveal for all existing equity surfaces, with reduced motion and no replay on hover/resize/pin/theme. Browser-chrome tint stays separate in UI-08.

## Governance and audit

Baseline found zero GitHub issues/PRs and nine missing core records. Governance commit added AGENTS.md and ROADMAP, BACKLOG, DECISIONS, CHANGELOG, ARCHITECTURE, INTEGRATIONS, PROJECT-INDEX and DEPLOYMENT. Master requirements are preserved verbatim.

Thirty-six issues now exist, all open. UI-06 requirements were folded into UI-05 without duplicate issue. UI-17 remains unspecified. UI-21 owns shared equity scope/matching trades and links UI-10. UI-22 records later reveal request. No task was closed or declared personally verified.

Updated current-status index, work log, decisions, integrations and research evidence. UI-01/UI-02 remain Awaiting User Verification. GOV-01/DISC-01 deliverables are review candidates; protected-reference gaps remain explicit.

Static checks workflow is implemented and non-deploying. Recorded successful runs:
- [03acf61 checks](https://github.com/EricOsas/edgeos/actions/runs/42261446649).
- [c73796e checks](https://github.com/EricOsas/edgeos/actions/runs/42317900883).

CI covers JS syntax, publisher self-check and required project records. It does not substitute for observed browser evidence.

Concrete limitations: GitHub Projects read:project scope absent at audit; private-main protection unavailable on current plan; release secret absent at audit; packaging not reproducible from Git alone because chart PNGs are ignored/local and node_modules is tracked. DEP-01 owns release packaging. These limits require no imaginary approval button and do not block this review delivery.

## Materials and design guidance

[Materials register](MATERIALS-REGISTER.md): all 21 named materials available. Review depths: three structural, sixteen opening/provenance, one complete six-page visual PDF review, one availability-only archive. Two named deep-research reports are prompts, not completed findings.

NQminute.7z exists: 71,457,546 bytes, SHA-256 prefix 8b5f91eecdd0008e. Contents/feed/session/coverage unreviewed; no extraction or backtest run.

Guides inventory contains 31 files, including six AI Labs web-design transcripts. Earlier Task 2 guide extraction/upstream checks are preserved; current inventory is not falsely reported as a new full reread. Empty Card tabs.txt and available 98,786,338-byte Figma library are recorded. Binary Figma content remains unreviewed.

Educational transcripts and promotional simulated examples establish no trading edge or live readiness. Raw prompts, embedded credentials, proprietary sources and datasets remain local. Investigators completed bounded work; none remains stalled.

## Product pages actually observed

| Reference | Observed | Unverified/access limit |
|---|---|---|
| RoboQuant | Public entry/login states; fresh templates route after rejecting optional cookies exposes Go to sign in at /auth/login | User signed in in app browser; connected Chrome lacks session. Protected templates/conversations/backtests not inspected. Documented computer-use reset/import still fails: failed to write kernel assets: The system cannot find the path specified. (os error 3). |
| QuantLab | Public algorithm catalog, detail state, visual controls and four SVG curve reveals | Full reports, trade lists, Monte Carlo, downloads and provider performance claims unverified |
| Vela/LuxAlgo | Public chart/Quant/model picker/watchlist; Workspaces menu with empty state, Show all/New workspace/Import layout; Journal entry opens signup/promotional preview | Real journal, broker sync, saved-workspace actions, strategy runs and performance unverified |

[Reference audit](PRODUCT-REFERENCE-AUDIT.md) and [feature matrix](PRODUCT-FEATURE-MATRIX.md) separate observed facts, interpretations, proposals and dependencies.

QuantLab [motion evidence](evidence/quantlab-curve-motion-1440.json): four visible curves, 210 sampled frames, SVG pathLength=1, normalized dash offset 1 to 0, 1.4s duration, 0.1s delay, cubic-bezier(0.35, 0.7, 0.2, 1), later area fade. This describes motion, not provider strategy validity. No EdgeOS reveal implemented.

RoboQuant contributes access boundary/public AI-development context; protected workflow claims remain unavailable. QuantLab informs catalog/detail/result separation and restrained load reveal. Vela informs chart tools alongside Quant and watchlists; signup previews do not establish real journal functionality.

## 2026-11-07 handoff review batch

This section supersedes conflicting older proposals below. Latest [revised directive](../requirements/REVISED-PRODUCT-ARCHITECTURE-2026-11-07.md) and later user clarifications govern. Batch is review-sized: existing TASK-02 logo repair, corrected records, local dataset inventory and GitHub bridge specification. No revised prototype, uploader, bridge runtime, engine or deployment.

| Area | Current delivery / evidence | Review boundary |
|---|---|---|
| TASK-02 compact logo | Existing touch container rule reused for all rail collapse states; badge auto-centering removed; CSS hash `f3aed4dd752f` | Candidate, not deployed or accepted |
| Browser proof | [Fresh native dark/light](evidence/TASK-02-logo-collapse-native.json): hover/pin/unpin/leave; word x=12px until closure, compact x=10px; prior reduced-motion/touch [matrix](evidence/TASK-02-logo-collapse-matrix.json) | Physical Android acceptance pending; warm timing is not universal hardware proof |
| Failed checks | Initial timing stalls retained in earlier files; fresh light direct-theme setup caused theme-dependent cache rebuild during pin | Native All time refreshed cache, then full light sequence passed; source unchanged |
| Overview / Monitor | [Corrected architecture](STRATEGY-MONITOR-AND-LIBRARY-ARCHITECTURE.md), [equity scope](OVERVIEW-EQUITY-CURVE-SCOPE.md): account-free research/main comparison, independent overlays, separate strict forward mapping | Query/controls implementation queued |
| Strategy Library | [Platform gallery design](STRATEGY-LIBRARY-DESIGN.md); Results/Chart/Trades/Risk/Prop Firm; completed-trade equity | Genuine trade ledger required; no synthetic curves |
| Mobile / measures | [Adaptive sidebar](MOBILE-ADAPTIVE-SIDEBAR.md); NGN added to seven existing currencies; daily Overview Currency/R/% changes | Revised responsive prototype pending |
| Market data | [Settings/source register](DATA-SETTINGS-AND-UPLOADS.md); interval replacement and broker segments; OHLC first, ticks/derived OHLC later | Local originals preserved; headers/native inventory do not certify full data quality |
| Storage | [GitHub bridge spec](GITHUB-DATA-BRIDGE.md), official free/storage/API limits; private Release assets + small Git manifests | Bridge host/auth/read/upload gates not implemented |
| Governance | Core records and relevant canonical issue criteria updated; DATA-02 #37 added without duplicating engine/reporting issues | 37 issues remain open; user review before next task |

Current export still contains 19 platform research records with daily cumulative `{d,v}` curves, not completed-trade arrays, market bars, risk/capital bases or FX history. Tokyo Coil MT5 has 782 closed trades versus 1,564 deal events. Last exported Tokyo daily change is $0; Sigma ORB NT8's last daily change is +$5,070.64. These are daily observations, not reconstructed trades or evidence for unavailable R/% conversion.

RoboQuant screenshots are user-supplied layout evidence for gallery/results/trades/risk/prop reporting. They do not establish authenticated Templates interaction, strategy performance or execution validity. Earlier protected-reference limitations remain recorded. Local CME feed quality remains the user's reference designation until full file/coverage/specification validation.

Review current logo at [local Overview](http://127.0.0.1:8866/). Existing [review prototype](../prototypes/review.html) is historical; it does not embody the corrected design or a working Settings uploader. Current batch stops here. Recommended later slices: reviewed prototype; focused UI-04/UI-05 theme pair; authenticated OHLC bridge read path; reviewed upload/interval replacement; tick conversion/replay. Library implementation and explicit user verification must precede UI-22.

## Proposed product architecture

[UX architecture](EDGEOS-UX-ARCHITECTURE.md) and [focused Monitor/Library design](STRATEGY-MONITOR-AND-LIBRARY-ARCHITECTURE.md) cover alternatives, filters/tags, workflows and dependencies.

Overview uses Research, Account / Execution and Strategy Comparison modes with compact scope/time/measure controls. Main comparison overlays independent curves without accounts; strict research/execution forward comparison validates separate mapped scopes. One query drives chart/readouts/matching records; portfolio aggregation is explicit.

Research binds Strategy → Implementation → Version → Parameters/Run/Dataset without an account. Executions retain Strategy → Implementation → Version → Deployment → Account → Executions. Daily research aggregates cannot become invented trades. Account imports require attribution/reconciliation; FX/risk/capital bases remain explicit.

Recommend compact strategy-first Monitor for current research data. Deployment-first worklist becomes useful after real account/deployment imports. Selecting Monitor row changes shared Overview subset; Open Library remains separate navigation into strategy research/version/report details.

Share routes/data/state with deliberate mobile presentation. Adaptive sidebar is selected; old top-drawer recommendation is superseded. No mobile production redesign was made.

## Review prototype and browser evidence

[Historical review prototype](../prototypes/review.html) and [old check](../prototypes/review-check.html) predate the corrected direction. Their recorded scope/empty-state and width/theme passes below remain historical evidence, not proof of the revised architecture. No new prototype/query/ledger/Library/Settings uploader is implemented in this batch.

| Width | Light | Dark |
|---|---|---|
| 375 × 1000 | [Capture](evidence/prototype-375-light.jpeg) | [Capture](evidence/prototype-375-dark.jpeg) |
| 768 × 1024 | [Capture](evidence/prototype-768-light.jpeg) | [Capture](evidence/prototype-768-dark.jpeg) |
| 1440 × 1000 | [Capture](evidence/prototype-1440-light.jpeg) | [Capture](evidence/prototype-1440-dark.jpeg) |

[Prototype proof](evidence/prototype-browser-proof.json): no page overflow in six cases; wide tables stay in scroll containers. Theme Space activation, Tab/ArrowRight account selection, explicit missing-account state and reduced-motion scroll-behavior:auto observed. Prototype/check pages had no console errors.

Local prototype initially inverted dark surface order. Four prototype-only tokens corrected to accepted live dark canvas #171719 and card #131217, darker pinned #131217 and intermediate #15141a. [Before capture](evidence/prototype-1440-dark-before.jpeg) and [measurements](evidence/prototype-contrast-before.json) retain failure. Canvas luminance changed from 0.002732 below card 0.006995 to 0.008651 above card 0.006329. Production CSS untouched.

Mobile emulation reloads the preview when device mode changes; test reapplied theme after emulation. This was a test setup correction, not a production handler fix.

Actual tools: Chrome DevTools list_pages, new_page, select_page, navigate_page, emulate, hover/click in recorded UI checks, evaluate_script, press_key, take_snapshot, take_screenshot, wait_for and list_console_messages. Earlier design discovery used UI Skills list_skills/get_skill for animation-performance and marketplace search_servers/get_server. Inspo was configured, not invoked in Task 2. Context-mode processed source/guide/snapshot/trace/JSON analysis. No claim of separate Design MCP inspecting a runtime sidebar.

## Review decisions and next work

Current batch stops for review before the next task. Account-free research/main comparison and adaptive sidebar are established requirements, not unanswered alternatives. Revised prototype, focused UI-04/UI-05 theme pair and GitHub bridge/read/upload slices remain separately queued. Account integration is required for execution, not research. UI-22 waits for implemented, user-verified Library redesign.

Ordinary mobile/narrow-desktop repairs, pull-to-refresh, general device detection, KPI definitions, measure controls, browser-chrome tint and other queued items remain indexed. No engine changes or expensive research runs.

## Commit and release identities

- Governance: 03acf6168f8d5263183b01bdd8841320d01b9591.
- UI-01/UI-02 candidate: c73796e0e19e182bf772aab50650180cac113048.
- TASK-02 compact-logo candidate/source evidence: `8c7bf026fb48a30d4b48d14be866b599d2fd055f`; local browser checks passed, no deployment or acceptance.
- Last recorded production: 74bb8fb321015500c29ce942f305cde496981fdc; here.now version 01M6REW6B7WSZ9CKZV7RC7QTRJ.
- This report/evidence delivery uses normal Git commit/push; exact delivery SHA is recorded in issue history and final response after execution.

Only production URL: https://keen-mango-7h4k.here.now/. No new deployment version, no second site, no Task 2 completion claim. Personal live confirmation remains acceptance criterion.
