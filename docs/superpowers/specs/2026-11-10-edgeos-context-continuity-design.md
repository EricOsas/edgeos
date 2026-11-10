# EdgeOS persistent context continuity design

Date: 2026-11-10

Status: Approved design; implementation planning pending user review

Canonical issue: [CTX-01 #38](https://github.com/EricOsas/edgeos/issues/38)

## Purpose

Every OpenCode session in this repository must begin with the same current project authority and must be able to recover prior progress, changed-file details, decisions, open errors and code ownership without relying on chat history.

The continuity layer supplements the existing governance documents. It does not replace GitHub Issues, rewrite dated evidence or turn generated context into product truth.

## Goals

1. Load the current release, active review gate, next authorized action and explicit prohibitions in every EdgeOS session.
2. Refresh branch, HEAD and modified/untracked file details before each agent-loop continuation after material tool activity.
3. Make prior progress, decisions and errors searchable across sessions through Context-mode.
4. Keep a persistent, source-located Graphify code-ownership graph current without external model calls.
5. Keep progress and final responses terse, factual and recoverable in the Caveman style.
6. Make serious product-design skills and observed browser evidence mandatory before UI implementation.

## Non-goals

- No EdgeOS runtime HTML, CSS, JavaScript, datasets, trading values or calculations change.
- No deployment, publication, account action, broker connection, paid job, engine run, source export or live-order action.
- No raw account material, credentials, proprietary source, browser captures or private screenshots enter committed or indexed context.
- No full Graphify semantic pass over private research evidence or image archives.
- No replacement for GitHub Issues, `docs/CHANGELOG.md`, `docs/DECISIONS.md` or dated evidence.

## Authority and precedence

The continuity layer resolves facts in this order:

1. Latest direct user instruction.
2. `AGENTS.md` and the current dated research authority it names.
3. GitHub Issues for task status, acceptance and dependencies.
4. `docs/DECISIONS.md`, `docs/ROADMAP.md`, `docs/BACKLOG.md`, `docs/ARCHITECTURE.md`, `docs/INTEGRATIONS.md`, `docs/PROJECT-INDEX.md` and `docs/CHANGELOG.md`.
5. `docs/PROJECT-STATE.md` as a compact current snapshot and pointer layer.
6. Dynamic Git/file state injected by the continuity plugin.
7. Context-mode and Graphify as retrieval aids, never as execution-validity or trading-validity proof.

Conflicts are surfaced and reconciled without erasing dated history. A generated summary never overrides its source.

## Architecture

The hybrid design has five independent components.

### 1. Tracked project-state ledger

`docs/PROJECT-STATE.md` records a compact current snapshot:

- authority date and source document;
- current recorded release and verification boundary;
- active issue and review gate;
- next authorized action;
- issue-status table for the immediate path;
- changed-file checkpoint at the last deliberate handoff;
- pending verification and known blockers;
- explicit actions that remain unauthorized;
- links to canonical detail and evidence.

The file describes the last deliberate checkpoint. It does not attempt to mirror every edit in real time; the plugin supplies live file state. Historical changes remain in the changelog and issues.

### 2. Always-loaded OpenCode project instructions

A project `opencode.json` uses the OpenCode V2 schema and loads:

- `docs/PROJECT-STATE.md`;
- `docs/CONTEXT-CONTINUITY.md`;
- the current dated research authority named by `AGENTS.md`.

OpenCode already loads root `AGENTS.md`. Configured instructions load after it and update in active sessions when the files change. No provider, model, credential or global MCP setting is duplicated in project configuration.

### 3. Live continuity plugin

A minimal project-local OpenCode V2 server plugin computes a bounded snapshot before each agent-loop model request, including tool-driven continuations.

The snapshot contains only:

- repository root;
- branch and HEAD;
- latest commit summary;
- modified, deleted, renamed and untracked paths;
- project-state file hash and modification time;
- Graphify graph node/edge counts, source root and freshness;
- current gate and next authorized action read from the tracked state ledger;
- a visible stale/error marker when any source cannot be refreshed.

The plugin registers a `context` session hook and appends the snapshot as system context. It registers a tool `execute.after` hook and marks the snapshot dirty after edit, patch, write and potentially mutating shell activity. The next context hook recomputes the snapshot before the model continues.

The plugin does not edit governance files, call remote services, publish, run Graphify semantic extraction or mutate Git. Snapshot generation is read-only and bounded by a short timeout.

### 4. Context-mode cross-session memory

At the start of each task, the session protocol requires:

1. `ctx_resume` for the current session when available;
2. `ctx_search` for the current gate, relevant decisions, issue IDs, prior errors and file names;
3. a fresh Git and GitHub comparison before status claims;
4. re-indexing only safe canonical files whose content changed;
5. recording the final outcome, changed files, verification and blocker terms so later sessions can retrieve them.

The safe index allowlist is:

- `AGENTS.md`;
- the eight core governance documents and deployment guide;
- `docs/PROJECT-STATE.md` and `docs/CONTEXT-CONTINUITY.md`;
- the current dated research authority and sanitized evidence indexes it references;
- tracked runtime source and small sanitized runtime manifests.

Excluded paths include credential/config secret files, raw account data, proprietary source outside the approved repository, private screenshots and browser captures, temporary archives, large runtime datasets and unsanitized evidence.

A project `/refresh-context` command tells the active agent to run the complete bounded refresh and report only findings. It is also used before a session handoff.

### 5. Local deterministic Graphify memory

Graphify owns structural code relationships; Context-mode owns narrative history and project state.

The initial graph is a deterministic, zero-model extraction of the approved runtime code corpus. Generated outputs live under `graphify-out/`, are ignored by Git and retain source locations. The graph is refreshed:

- at first use in a session when its manifest is stale;
- before structural or ownership answers when tracked code changed;
- after a successful commit through a tracked hook installed with repository-local `core.hooksPath`.

Incremental refresh must preserve the last known-good graph. Empty extraction, unexpected shrink, missing endpoints or other graph-health warnings fail closed and leave the previous graph untouched.

The post-commit hook updates only local generated artifacts. It does not amend commits, stage files, contact remote services or run semantic extraction.

## Session and refresh flow

### New session

1. OpenCode loads `AGENTS.md`, project configuration and tracked continuity instructions.
2. The plugin computes and injects live Git/file/graph state.
3. The agent runs Context-mode resume/search before broad reads.
4. If the graph or allowlisted index is stale, the agent runs `/refresh-context` before answering a structural or scheduling question.

### Material file operation

1. A write-capable tool completes.
2. The plugin marks dynamic state dirty.
3. Before the next model continuation, the context hook recomputes changed paths and freshness.
4. The model receives the new snapshot before it reports progress or chooses another action.

### Deliberate handoff or batch completion

1. Update canonical issues and governance/evidence required by the task.
2. Update `docs/PROJECT-STATE.md` with the new checkpoint.
3. Run `/refresh-context` and Graphify health checks.
4. Record verification and open errors in Context-mode.
5. Return the Caveman-style handoff.

### Commit

1. Normal project verification and commit complete.
2. The post-commit hook performs a local incremental Graphify refresh.
3. Failure is recorded visibly but never alters the commit or destroys the previous graph.

## Caveman response contract

Progress updates and final reports use only the sections that add information:

- **Outcome** — what changed or was decided.
- **Files** — exact paths changed or intentionally preserved.
- **Verification** — commands or observed browser evidence and their result.
- **Blocker / uncertainty** — explicit unresolved facts, privacy limits or stale sources.
- **Next gate** — the next authorized action and required approval.

Large command, browser and data output goes through Context-mode. Caveman compression may reduce repetition but may not hide failures, unknowns, authorization limits or recovery handles needed for exact retrieval.

## Product-design gate

Any UI or product-design task must follow this order:

1. Invoke `brainstorming` and inspect project context.
2. Present a design and obtain explicit user approval before implementation.
3. Invoke `design-taste-frontend` and `ui-ux-pro-max` for actual interface work.
4. Use the existing EdgeOS system, tokens and accepted interaction patterns before external references.
5. Use Inspo only when the project lacks an established pattern and treat it as composition reference, not product or trading evidence.
6. Verify in real browsers at required phone, tablet and desktop sizes, both themes, keyboard/focus, reduced motion and accessibility states.
7. Capture intermediate motion evidence when animation changes.

Generic gradients, glow, glass, fake statistics, invented trades, decorative skill invocation and unobserved visual claims remain prohibited.

## Privacy and security

- Every indexed path is allowlisted; there is no broad home-directory or private-archive crawl.
- Secrets remain in ACL-restricted files outside the repository.
- Dynamic snapshots contain paths and Git metadata, not file contents.
- Context refresh output is local and sanitized before any committed evidence.
- Graphify uses only the approved repository corpus and zero external model tokens for structural extraction.
- The plugin never sends data to a new endpoint.

## Failure handling

- Missing GitHub/network access marks remote issue status stale and retains the last recorded value.
- A missing or malformed state ledger produces a visible context warning and falls back to `AGENTS.md` and canonical docs.
- Plugin timeout or error is logged and omitted from the current request; it does not block ordinary OpenCode use.
- Context-mode failure falls back to direct canonical-file reads and is reported.
- Graphify failure preserves the last graph and marks it stale.
- Hook installation is reversible by restoring the prior local `core.hooksPath`; no global Git hooks change.

No fallback may silently claim freshness.

## Verification design

### Static and unit checks

- Validate `opencode.json` against the published V2 configuration shape.
- Parse and type-check the project plugin and refresh scripts.
- Test state-ledger parsing and bounded snapshot formatting.
- Test clean, modified, deleted, renamed and untracked Git states in a temporary repository.
- Test allowlist and exclusion handling with secret-like fixture paths.
- Test graph freshness, successful update, empty extraction and shrink refusal.

### Integration checks

- Start a new EdgeOS session and prove the initial request receives current release, gate and changed paths.
- Modify a harmless fixture and prove the next tool continuation receives the updated path without restarting.
- Query Context-mode from a second session for a recorded decision and prior error.
- Commit a fixture in an isolated test repository and prove the post-commit Graphify refresh runs without changing the commit.
- Query Graphify and cite source locations for an existing owner such as strategy selection/detail rendering.
- Confirm Caveman-style handoff fields contain the exact changed paths and verification result.

### Project invariants

- Hash `index.html`, `js/app.js`, runtime datasets and chart assets before and after implementation.
- Confirm no runtime/data/calculation diff.
- Confirm no deployment, publication, account action, engine job or trading action.
- Confirm existing uncommitted D-32 research work is preserved and not folded into continuity commits accidentally.

## Rollout and status

Implementation is one governance/tooling batch under CTX-01:

1. Add tracked state/protocol/config and tests.
2. Add the read-only plugin and refresh command.
3. Build and health-check the local code graph.
4. Install the repository-local post-commit hook path.
5. Run fresh-session and cross-session acceptance checks.
6. Update CTX-01 to `status:awaiting-user-verification` and stop for user review.

The continuity batch does not authorize the separate UI-14/LIB-01 product batch. After CTX-01 user verification, the project returns to the D-32 research review gate and the prioritized schedule recorded in the current adaptation plan.
