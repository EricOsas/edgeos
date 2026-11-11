# EdgeOS context continuity protocol

## Session start and resume

1. Read `AGENTS.md` and `docs/PROJECT-STATE.md`.
2. Run `ctx_resume`; absence of session rows is not an error.
3. Run project-scoped `ctx_search` for the active issue, current gate, relevant files, prior decisions and open errors.
4. Read fresh Git status and relevant GitHub Issues before status claims.
5. Query an existing Graphify graph first for structural ownership questions; refresh it when marked stale.

After CTX-01 acceptance, a user opening this project should need to say only: **Continue EdgeOS**.

## Azure cross-resource recovery

When a session or child item reports that it was created under a different Azure OpenAI resource, stop retrying that item. Start a fresh main OpenCode session in this repository and recover from `docs/PROJECT-STATE.md`, Git, GitHub Issues, Context-mode project search and Graphify. Inaccessible chat state is never canonical.

AgentRouter currently rejects the exact phrase `Resume EdgeOS` with `content-blocked`, including in an empty workspace. Use `Continue EdgeOS`; both words pass independently and the lean EdgeOS continuity payload is accepted. The full adaptation plan remains canonical and Context-mode-indexed, but is not redundantly injected into every model request.

Before CTX-01 acceptance, use this bootstrap prompt in a new project chat:

> Continue EdgeOS from canonical state. Read `AGENTS.md`, `docs/PROJECT-STATE.md`, CTX-01 #38, current Git status and relevant governance documents. Run `ctx_resume`, then project-scoped `ctx_search`. Treat files and GitHub as authority; do not assume the prior session completed.

## Safe Context-mode allowlist

Index only:

- root governance documents and deployment guide;
- `docs/PROJECT-STATE.md` and this protocol;
- the current dated research authority and sanitized evidence indexes it references;
- tracked runtime source and small sanitized runtime manifests.

Raw account data, credentials, private screenshots/browser captures, proprietary source outside this repository, temporary archives and large ignored datasets are excluded.

## Refresh protocol

Use `/refresh-context` at task start when state is stale, before architecture/ownership claims, after a material handoff and before completion claims. The bounded refresh:

1. resumes and searches Context-mode;
2. compares fresh Git and relevant GitHub issue state;
3. replaces only changed allowlisted sources: use `ctx_purge` with the exact source label, then `ctx_index` that path; never purge the whole project or session during refresh;
4. refreshes Graphify only when the local graph is missing or stale;
5. updates `docs/PROJECT-STATE.md` only for a deliberate checkpoint;
6. reports stale or failed sources rather than claiming freshness.

## Caveman response contract

Use only sections that add information:

- **Outcome**
- **Files**
- **Verification**
- **Blocker / uncertainty**
- **Next gate**

Large output goes through Context-mode. Compression never hides a failure, unknown, authorization boundary or recovery handle.

## Product-design gate

UI/product work requires `brainstorming` and explicit approval before implementation, then `design-taste-frontend` and `ui-ux-pro-max`, existing EdgeOS conventions first, and observed browser evidence at required breakpoints, themes, keyboard/focus, reduced-motion and accessibility states. Design skills are working methods, not decorative invocations.

## Handoff

1. Update canonical issues and required governance/evidence.
2. Update `docs/PROJECT-STATE.md`.
3. Run `/refresh-context` and Graphify health checks.
4. Record verification and open errors in Context-mode.
5. Report the next authorized gate using the Caveman contract.
6. Sign reports as **OpenCode — EdgeOS implementation agent**.

Runtime batches publish to the existing site after commit/push, CI and browser verification so the user can test live. Documentation, research and local tooling-only batches do not republish unchanged runtime assets.
