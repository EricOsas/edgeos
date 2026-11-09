# EdgeOS project instructions

Current authorized follow-up: [responsive strategy-detail scope](docs/research/RESPONSIVE-STRATEGY-DETAIL-2026-11-09.md). Preserve the user's accepted D-30 phone bottom bar, More overlay/dismissal, centered pills and tablet/Desktop-site sidebar behavior. Fix wide-phone density and monitor fill; add real interactive strategy curves with shared Equity/Trades tabs, sanitized completed-trade data where available, source-grounded strategy profiles, sidebar Builder preview and consistent icons, chart dates beneath headings, and removal of the redundant Overview period. No fake trades, raw account metadata, engine runs or Builder backend. The reviewed runtime package adds `data/strategy-trades.json` and `data/strategy-profiles.json` (26 assets total, 21 unchanged against D-30). After publishing and verifying this batch, wait for user review, then outline the logged-in RoboQuant read-only investigation; do not perform or implement that future investigation before review. D-30 production below remains the release base until the new release is recorded.

Use the GitHub CLI (`gh`) for issue, pull-request and repository operations that would otherwise open connector forms. Use saved CLI authentication and `--body-file` for multiline text. Keep authorization, CI and release safeguards; do not ask the user to fill redundant forms for already-authorized work.

Latest release, 2026-11-09: the D-30 phone navigation/density candidate is Published / Awaiting User Verification at `01M704D04PR1NNQ79M9FVAP21D`, source `987a8d92e5d232cac94416b0c59a3f6601183af3`, after [exact-source CI success](https://github.com/EricOsas/edgeos/actions/runs/42616944184). [Owner proof](docs/research/evidence/UI-14-19-phone-release-2026-11-09.json) verified all 24 assets, 21 unchanged. Public verification found 23 assets byte-identical; served HTML matches the committed bytes after removing only the five exact here.now-injected Open Graph/Twitter metadata tags recorded in the proof. The [live browser matrix](docs/research/evidence/phone-navigation-live-2026-11-09/results.json) passed 30/30. D-29 version `01M6ZW5PA9ESRC2PSYZW1MS1XY` remains rollback/history. Broader UI-18/UI-20 audits remain queued; calculations/data remain unchanged.

Current published candidate, 2026-11-09: [D-30 and the phone navigation/density contract](docs/research/PHONE-NAV-DENSITY-2026-11-09.md) place UI-14/UI-19/UI-05 Awaiting User Verification. Keep the existing MOBILE signal; PHONE is selected after it when viewport width is below `768px` or screen shorter side is below `768px`. PHONE uses the five-item bottom bar and a More-only full-logo overlay, never a rail, pin or content shift. Regular tablets retain the adaptive rail; Desktop-site retains the desktop sidebar. UI-19 safe areas and UI-18 outside-chart dismissal are user verified; UI-18's broader audit stays Backlog. UI-21 range/query redesign and BUILD-01 backend generation remain deferred.

Final local verification passed: the full post-refinement browser matrix is 30/30, including the visible Strategy Library label, phone keyboard behavior and Escape-during-drag cleanup; focused 280/320/narrow-desktop amount-fit coverage also passed. Private fixtures passed 2/2, D-30 legacy chart regressions passed 6/6, and syntax/adaptive invariants/cloud coverage/publisher 28-case gates passed. Exact-source CI, publication and owner/public asset verification now pass; the [live production matrix](docs/research/evidence/phone-navigation-live-2026-11-09/results.json) passed 30/30, while physical-device acceptance remains pending. The exceptional remaining-content width below `240px` is pinned-desktop fallback only; it may use one KPI column and a contained horizontal range scroller, while PHONE keeps two KPI columns and one range row.

This repository inherits machine-wide instructions. Latest user directives outrank older proposals. Permanent project record: private `EricOsas/edgeos`, branch `main`. Product authority: [revised directive](docs/requirements/REVISED-PRODUCT-ARCHITECTURE-2026-11-07.md), then later [decisions](docs/DECISIONS.md).

Earlier 2026-11-09 feedback, preserved as history: light page/card/sidebar surfaces, unpinned navigation and white dark logo lettering were accepted, then the UI-05/UI-07 control/contrast follow-up was delivered and accepted. [Follow-up record](docs/research/UI-05-07-CONTROL-FOLLOWUP-2026-11-09.md). D-30 above is the current mobile/control directive.

## Start every task

Read this file, [roadmap](docs/ROADMAP.md), [backlog](docs/BACKLOG.md), relevant [decisions](docs/DECISIONS.md), [architecture](docs/ARCHITECTURE.md), [integrations](docs/INTEGRATIONS.md), [project index](docs/PROJECT-INDEX.md), [changelog](docs/CHANGELOG.md), relevant GitHub Issues and current Git state. Reconcile conflicting records without erasing history. Full [master directive](docs/requirements/MASTER-DIRECTIVE-2026-11-06.md) is preserved verbatim; its broken pasted line wrapping does not change intended filenames.

## Execution and acceptance

- GitHub Issues are canonical. Every task has a stable ID, priority, one status, scope, acceptance criteria, dependencies, evidence and implementation history. BACKLOG indexes issues rather than competing with them.
- Work on one or two related implementation issues. Record unrelated observations for later.
- Finish a small batch, update backlog/changelog/evidence, then stop for user review before the next task. A specification does not authorize its implementation.
- Delivered implementations stay open with `status:awaiting-user-verification`. Only explicit user acceptance permits closure. Failed verification continues on the same issue.
- The final 2026-11-07 continuation explicitly accepts TASK-02's Android touch-dismissal and DEP-01 deployment work, in addition to the earlier logo, UI-01 and UI-02 acceptance. Those earlier criteria are user verified. The 2026-11-08 sidebar request reopened TASK-02 for intentional hover, direct navigation and dragging; the user then physically accepted the full refinement at `01M6YFCEE7VJ5TQ6EX00DYE41W`. TASK-02 is closed/user verified. Preserve earlier evidence and failed attempts.
- Consolidation/research permits docs, tracker, safe non-deploying CI and isolated review prototypes. New Monitor, equity scope, Library and backend remain separate scoped tasks. Reviewed UI-01/UI-02 fixes are user accepted.
- UI-06 requirements belong to UI-05. UI-17 is unspecified. UI-21 owns equity scope and matching trades; link UI-10 rather than scattering duplicate requirements.

## Change and verification boundaries

- Trace actual behavior and invariants first. Prefer existing ownership, native features and installed tools. Make the smallest coherent correction; preserve working behavior and surrounding style.
- Vanilla HTML/CSS/JS. No framework/build-step/dependency additions without a concrete need and prior scope justification. Use CSS custom properties. Keep useful content accessible without JS where feasible.
- Never modify, reformat, round, reorder, drop or invent displayed trading values in presentation work. No fake curves, trades, testimonials or metrics. Mark unavailable data explicitly.
- No changes to engines, calculations, execution logic, backtests or source data in UI/governance work. No live-order actions, paid operations or expensive backtests without explicit authorization.
- Preserve strategy/platform specificity. Sigma's no-stop behavior is intentional; do not add stops. If one contract exceeds risk budget, skip rather than round up.
- Use context-mode for large reads, logs, source analysis and browser snapshots; print findings rather than raw dumps. Use native edits for persistent writes. Delegate broad read-only investigation when useful; require bounded progress and evidence.
- Use targeted skills. Avoid a large ceremony for a trivial fix. Nontrivial logic needs one meaningful runnable proof; browser/UI assertions require observed browser evidence.
- Chrome DevTools is the primary browser gate. Check actual tabs before declaring connectivity. A configured server is not a connected browser. No invented tools, controls or approval blockers.
- Capture intermediate motion evidence for animation changes, both themes, relevant desktop/mobile viewports, keyboard/focus and reduced motion. Final-state screenshots alone do not prove smooth transitions.
- Design references inform proposals, not trading validity. Avoid generic gradients/glow, glass, gradient text, repeated card grids, emoji icons, inflated rounding, filler marketing, fake stats and low contrast. Favor restrained, dense, legible data views and tabular numerals.

## Data and privacy

Research/backtest and actual-account execution ledgers remain separate. Research runs bind strategy/implementation/version, parameters and dataset without an account. Execution chain: Strategy → Implementation → Version → Deployment → Account → Executions. Main comparison overlays independent strategy curves; strict research-versus-execution comparison is separate and requires valid mappings. Chart and matching trades share validated scope. Strategy curves use completed trades; Overview uses daily observations/change. Missing data cannot become invented executions.

Market data has one active broker/source per platform/instrument interval. New uploads expand coverage or replace only declared dates; preserve outside dates and run provenance. OHLC first; later raw ticks/derived OHLC share source revision and tests select available data type. See [dataset contract](docs/research/DATA-SETTINGS-AND-UPLOADS.md) and [GitHub bridge](docs/research/GITHUB-DATA-BRIDGE.md).

Currency conversion requires FX source/time; R requires a recorded risk basis; percentage requires an explicit denominator. Reject incompatible aggregation. Names, net account position and account P&L do not establish strategy ownership, identity or market regime.

Store site code, runtime assets, specs, reports, references and verification evidence in private GitHub. [Cloud coverage](docs/research/CLOUD-COVERAGE.json) records the existing local archive and byte checksums. Keep private archives outside the public runtime package. Never publish private account data, raw statements, proprietary strategy source or credentials. Some local research prompts contain credential material: sanitize before any approved export. User authentication happens directly in their browser, never through passwords/tokens pasted into chat.

## Batch coordination
Manual report/response relay remains in effect; direct browser messaging is stopped. Return a signed report here as `Codex — EdgeOS implementation agent`. Production is `01M704D04PR1NNQ79M9FVAP21D`; its live 30-case matrix passed 30/30. Preserve accepted chart/input behavior, safe areas, outside-chart dismissal, trading values and the single-site boundary. TASK-02, UI-04, UI-07 and both delivered UI-18 chart criteria are user verified; broader UI-18/UI-20 audits stay queued.

## Release rules

The latest user directive authorizes the bounded D-30 implementation described in the reconciled [mobile scope](docs/research/MOBILE-IMPLEMENTATION-SCOPE-2026-11-09.md) and [phone navigation/density contract](docs/research/PHONE-NAV-DENSITY-2026-11-09.md). The old [review contract](docs/research/MOBILE-ADAPTIVE-REVIEW-2026-11-09.md) and D-29 release remain history; do not rewrite their evidence.

Only production URL: `https://keen-mango-7h4k.here.now/`. Never create another site. The D-30 candidate is published at the version/source above and awaits the live matrix plus user verification; evidence completion does not republish. Library/backend implementation, UI-21 query semantics, bridge, uploads, engines, UI-15 and the broader UI-18/UI-20 audits remain separate tasks.

Follow [DEPLOYMENT](docs/DEPLOYMENT.md). Commit/push normally, pass checks, release only reviewed assets to the existing slug with a verified base version, then verify exact live URL/version and record evidence. Missing/invalid credentials or upload failures must fail closed. Never expose secrets or request an email code before a release is concretely ready. Roll back with `git revert`; never force-push.
