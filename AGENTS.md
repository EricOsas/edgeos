# EdgeOS project instructions

This repository inherits machine-wide instructions. Latest user directives outrank older proposals. Permanent project record: private `EricOsas/edgeos`, branch `main`.

## Start every task

Read this file, [roadmap](docs/ROADMAP.md), [backlog](docs/BACKLOG.md), relevant [decisions](docs/DECISIONS.md), [architecture](docs/ARCHITECTURE.md), [integrations](docs/INTEGRATIONS.md), [project index](docs/PROJECT-INDEX.md), [changelog](docs/CHANGELOG.md), relevant GitHub Issues and current Git state. Reconcile conflicting records without erasing history. Full [master directive](docs/requirements/MASTER-DIRECTIVE-2026-11-06.md) is preserved verbatim; its broken pasted line wrapping does not change intended filenames.

## Execution and acceptance

- GitHub Issues are canonical. Every task has a stable ID, priority, one status, scope, acceptance criteria, dependencies, evidence and implementation history. BACKLOG indexes issues rather than competing with them.
- Work on one or two related implementation issues. Record unrelated observations for later.
- Delivered implementations stay open with `status:awaiting-user-verification`. Only explicit user acceptance permits closure. Failed verification continues on the same issue.
- TASK-02 remains awaiting physical Android Chrome verification. Accepted desktop hover/pin/unpin, mobile Desktop-site mouse hover, pinned expanded logo, both themes and reduced motion are frozen.
- Consolidation/research permits docs, tracker, safe non-deploying CI and isolated review prototypes. Stop before implementing the new Monitor, equity scope, Library or backend. UI-01/UI-02 may proceed separately without waiting for DISC-01.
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

Research/backtest and actual-account execution ledgers remain separate. Canonical chain: Strategy → Implementation → Version → Deployment → Account → Executions. Chart and matching trade list must use one explicit validated scope/query. Missing granular data cannot become invented executions.

Currency conversion requires FX source/time; R requires a recorded risk basis; percentage requires an explicit denominator. Reject incompatible aggregation. Names, net account position and account P&L do not establish strategy ownership, identity or market regime.

Never publish private account data, raw statements, proprietary strategy source or credentials. Some local research prompts contain credential material: index metadata only; sanitize before any approved export. User authentication happens directly in their browser, never through passwords/tokens pasted into chat.

## Release rules

Only production URL: `https://keen-mango-7h4k.here.now/`. Never create another site or use deployment for testing. No production deployment during consolidation/research.

Follow [DEPLOYMENT](docs/DEPLOYMENT.md). Commit/push normally, pass checks, release only reviewed assets to the existing slug with a verified base version, then verify exact live URL/version and record evidence. Missing/invalid credentials or upload failures must fail closed. Never expose secrets or request an email code before a release is concretely ready. Roll back with `git revert`; never force-push.
