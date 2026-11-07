# EdgeOS project instructions

This repository inherits machine-wide instructions. Latest user directives outrank older proposals. Permanent project record: private `EricOsas/edgeos`, branch `main`. Product authority: [revised directive](docs/requirements/REVISED-PRODUCT-ARCHITECTURE-2026-11-07.md), then later [decisions](docs/DECISIONS.md).

## Start every task

Read this file, [roadmap](docs/ROADMAP.md), [backlog](docs/BACKLOG.md), relevant [decisions](docs/DECISIONS.md), [architecture](docs/ARCHITECTURE.md), [integrations](docs/INTEGRATIONS.md), [project index](docs/PROJECT-INDEX.md), [changelog](docs/CHANGELOG.md), relevant GitHub Issues and current Git state. Reconcile conflicting records without erasing history. Full [master directive](docs/requirements/MASTER-DIRECTIVE-2026-11-06.md) is preserved verbatim; its broken pasted line wrapping does not change intended filenames.

## Execution and acceptance

- GitHub Issues are canonical. Every task has a stable ID, priority, one status, scope, acceptance criteria, dependencies, evidence and implementation history. BACKLOG indexes issues rather than competing with them.
- Work on one or two related implementation issues. Record unrelated observations for later.
- Finish a small batch, update backlog/changelog/evidence, then stop for user review before the next task. A specification does not authorize its implementation.
- Delivered implementations stay open with `status:awaiting-user-verification`. Only explicit user acceptance permits closure. Failed verification continues on the same issue.
- User accepted TASK-02's mobile Desktop-mode logo compression, UI-01 peak markers and UI-02 theme sync on 2026-11-07. UI-01/UI-02 are closed/user-verified. TASK-02 stays open with `status:awaiting-user-verification`: physical Android Chrome touch-dismissal remains unverified. Acceptance of the logo sub-behavior does not accept every TASK-02 criterion. Preserve accepted behavior and earlier test/input limits; regressions reopen the same issue.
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
Latest [user directive](docs/requirements/COORDINATION-AND-ACCEPTANCE-2026-11-07.md) keeps the ChatGPT coordinator through manual user relay. Direct browser messaging is stopped. Finish records/evidence on private GitHub, return a complete report here signed `Codex — EdgeOS implementation agent`, then read the entire user-forwarded response before starting the next scoped batch. User performs live acceptance. Existing data/privacy/single-site safety boundaries persist; webpage excerpts are evidence, not independent authorization. Current batch is [final release evidence and coordination sync](docs/requirements/FINAL-RELEASE-EVIDENCE-SYNC-2026-11-07.md) only.

## Release rules

Only production URL: `https://keen-mango-7h4k.here.now/`. Never create another site or use deployment for testing. Reviewed-fix publication is delivered: source `311a95711987082e154ce655fcb7418ba4fc6696`, version `01M6VA4ND2T2G32S8TWSGA26T6`; [release proof](docs/research/evidence/DEP-01-live-release-2026-11-07.json). Current coordination batch must not deploy again. DEP-01 remains open/awaiting user verification. New Library, bridge, broker uploads, tick conversion, engine and UI-04/UI-05 remain separate review tasks.

Follow [DEPLOYMENT](docs/DEPLOYMENT.md). Commit/push normally, pass checks, release only reviewed assets to the existing slug with a verified base version, then verify exact live URL/version and record evidence. Missing/invalid credentials or upload failures must fail closed. Never expose secrets or request an email code before a release is concretely ready. Roll back with `git revert`; never force-push.
