# EdgeOS Context Continuity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make current EdgeOS authority, progress, changed-file details, prior decisions/errors and structural code ownership automatically available and recoverable in every OpenCode session.

**Architecture:** Commit a compact state ledger and continuity protocol, load them through project-scoped OpenCode V2 configuration, and inject fresh Git/file/Graphify state through a read-only server plugin before every agent-loop continuation. Context-mode retains cross-session narrative memory; a local ignored Graphify code graph retains structural ownership and refreshes at explicit/session/commit boundaries.

**Tech Stack:** OpenCode V2 project config and server plugin API, Node.js 24 ESM and `node:test`, PowerShell 5.1+, Git hooks, Context-mode 2.1.7, Graphify 0.9.105, GitHub CLI.

**Execution status (2026-11-11):** Tasks 1–6 and the provider-safe bootstrap correction are implemented, pushed and exact-source CI verified. The user confirmed both fresh-chat messages succeeded and recovered the expected six fields; [acceptance evidence](../../research/evidence/CTX-01-user-verification-2026-11-11.json). CTX-01 is user verified. Continuity does not require a trigger phrase; exact bootstrap wording remains a tested provider fallback. The next gate is DISC-01 review, not UI implementation. The original implementation and delivery steps below remain historical plan instructions.

---

## Execution constraints

- Execute inline in the clean canonical checkout. The user declined unnecessary worktree separation after the interrupted D-32 package was completed and pushed.
- Do not use subagents; prior Azure cross-resource item failures make them inappropriate for continuity-critical work.
- Keep runtime HTML/CSS/JS, datasets, charts and trading calculations unchanged.
- This is a documentation/local-tooling batch. Do not republish byte-identical site assets.
- Keep CTX-01 #38 open and `status:in-progress` until fresh-session acceptance evidence exists; then move it to `status:awaiting-user-verification`.

## File map

### Create

- `docs/PROJECT-STATE.md` — compact canonical checkpoint loaded in every session.
- `docs/CONTEXT-CONTINUITY.md` — start/resume/refresh/handoff/privacy and response protocol.
- `opencode.json` — project instructions, local plugin and `/refresh-context` command only.
- `plugins/edgeos-continuity/index.ts` — OpenCode hook integration.
- `plugins/edgeos-continuity/snapshot.mjs` — pure bounded Git/state/graph snapshot logic.
- `scripts/refresh-graph.ps1` — guarded local initial/incremental Graphify refresh.
- `scripts/install-context-hooks.ps1` — safe repository-local hook-path installer.
- `.githooks/post-commit` — non-blocking local Graphify refresh trigger.
- `tests/context-continuity.test.mjs` — snapshot behavior tests using disposable repositories.
- `tests/context-config-check.mjs` — tracked contract/config/privacy/hook assertions.

### Modify

- `.gitignore` — ignore `graphify-out/` and no broader path.
- `.github/workflows/checks.yml` — syntax/config/unit checks; no Graphify install or model call in CI.
- `AGENTS.md` — mandatory continuity bootstrap, OpenCode signature and design gate.
- `docs/ROADMAP.md`, `docs/BACKLOG.md`, `docs/DECISIONS.md`, `docs/ARCHITECTURE.md`, `docs/INTEGRATIONS.md`, `docs/PROJECT-INDEX.md`, `docs/CHANGELOG.md` — CTX-01 ownership/evidence without rewriting history.

## Task 1: Tracked state and continuity contract

**Files:**
- Create: `tests/context-config-check.mjs`
- Create: `docs/PROJECT-STATE.md`
- Create: `docs/CONTEXT-CONTINUITY.md`

- [ ] **Step 1: Write the failing tracked-contract test**

Create `tests/context-config-check.mjs`:

```js
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const read = (path) => readFileSync(path, "utf8")

const state = read("docs/PROJECT-STATE.md")
for (const key of [
  "Current authority:",
  "Current recorded release:",
  "Active issue:",
  "Current gate:",
  "Next authorized action:",
  "Last verified checkpoint:",
  "Explicitly unauthorized:",
]) assert.ok(state.includes(key), `missing state key: ${key}`)

const continuity = read("docs/CONTEXT-CONTINUITY.md")
for (const phrase of [
  "ctx_resume",
  "ctx_search",
  "Azure cross-resource recovery",
  "Caveman response contract",
  "design-taste-frontend",
  "ui-ux-pro-max",
  "Raw account data",
]) assert.ok(continuity.includes(phrase), `missing protocol phrase: ${phrase}`)

console.log("Context tracked-contract check passed.")
```

- [ ] **Step 2: Run it and verify the expected failure**

Run:

```powershell
node tests/context-config-check.mjs
```

Expected: non-zero exit with `ENOENT` for `docs/PROJECT-STATE.md`.

- [ ] **Step 3: Add the state ledger**

Create `docs/PROJECT-STATE.md` with these exact stable keys and current values:

```markdown
# EdgeOS project state

Checkpoint date: 2026-11-10

Current authority: `docs/research/ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md`

Current recorded release: D-32, version `01M718HTKYFFD59QP5NMVT03X8`, source `7fc80d4b360b3faf4c612ec0151edad01c5669e4`; fresh public assets/root matched, owner GET is region-blocked, physical Tecno acceptance is pending.

Active issue: CTX-01 #38 — persistent project context and structural memory (`status:in-progress`).

Current gate: Implement and verify CTX-01 without changing runtime assets; then return to DISC-01 user review.

Next authorized action: Build the approved hybrid continuity layer and provide fresh-session proof. No Library/runtime implementation is authorized by this checkpoint.

Last verified checkpoint: `main` at the current commit; D-32 research commit `402c61ec9853f7ffcf70dca57118d4da36dd7d9d`; Static checks run `42913477730` passed.

Explicitly unauthorized: runtime UI work before its separate design approval, trading/account actions, paid engine jobs, source export, new site creation, force-push and publication for documentation/tooling-only changes.

## Immediate schedule

1. Complete and user-verify CTX-01.
2. Review DISC-01's four decisions.
3. Only after approval: UI-14 + LIB-01 with UI-12 layout linkage.
4. DATA-01/RPT-01/UI-21 foundations and full five-tab Library.
5. Overview, read-only Accounts, thesis-first AI, then optional separately approved Charts.
```

- [ ] **Step 4: Add the continuity protocol**

Create `docs/CONTEXT-CONTINUITY.md` with:

```markdown
# EdgeOS context continuity protocol

## Session start and resume

1. Read `AGENTS.md` and `docs/PROJECT-STATE.md`.
2. Run `ctx_resume`; absence of session rows is not an error.
3. Run project-scoped `ctx_search` for the active issue, current gate, relevant files, prior decisions and open errors.
4. Read fresh Git status and relevant GitHub Issues before status claims.
5. Query an existing Graphify graph first for structural ownership questions; refresh it when marked stale.

## Azure cross-resource recovery

When a session or child item reports that it was created under a different Azure OpenAI resource, stop retrying that item. Start a fresh main OpenCode session in this repository and recover from `docs/PROJECT-STATE.md`, Git, GitHub Issues, Context-mode project search and Graphify. Inaccessible chat state is never canonical.

## Safe Context-mode allowlist

Index root governance documents, `docs/PROJECT-STATE.md`, this protocol, the current dated research authority, sanitized evidence indexes, tracked runtime source and small sanitized runtime manifests.

Never index credentials, raw account data, private screenshots/browser captures, proprietary source outside this repository, temporary archives or large ignored datasets.

## Caveman response contract

Use only the sections that add information: Outcome, Files, Verification, Blocker / uncertainty, Next gate. Large output goes through Context-mode. Compression never hides a failure, unknown, authorization boundary or recovery handle.

## Product-design gate

UI/product work requires brainstorming and explicit approval before implementation, then `design-taste-frontend` and `ui-ux-pro-max`, existing EdgeOS conventions first, and observed browser evidence at required breakpoints/themes/focus/reduced-motion/accessibility states.

## Handoff

Update canonical issues and governance, update `docs/PROJECT-STATE.md`, run `/refresh-context`, record verification/open errors in Context-mode, and report the next authorized gate. Runtime batches publish to the existing site after checks; documentation/tooling-only batches do not republish unchanged assets.
```

- [ ] **Step 5: Run the contract test**

Run:

```powershell
node tests/context-config-check.mjs
```

Expected: `Context tracked-contract check passed.`

- [ ] **Step 6: Commit the tracked contract**

```powershell
git add docs/PROJECT-STATE.md docs/CONTEXT-CONTINUITY.md tests/context-config-check.mjs
git commit -m "docs: add persistent project state contract"
```

## Task 2: Bounded live snapshot module

**Files:**
- Create: `plugins/edgeos-continuity/snapshot.mjs`
- Create: `tests/context-continuity.test.mjs`

- [ ] **Step 1: Write failing snapshot tests**

Create `tests/context-continuity.test.mjs` using `node:test`. The test must create a disposable Git repository under `C:/Users/Administrator/AppData/Local/Temp/opencode`, configure a local test identity, commit a fixture, and assert:

```js
import test from "node:test"
import assert from "node:assert/strict"
import { execFile } from "node:child_process"
import { mkdtemp, mkdir, writeFile, utimes } from "node:fs/promises"
import { promisify } from "node:util"
import { join } from "node:path"
import { tmpdir } from "node:os"
import { buildSnapshot, formatSnapshot } from "../plugins/edgeos-continuity/snapshot.mjs"

const exec = promisify(execFile)
const git = (cwd, ...args) => exec("git", args, { cwd, encoding: "utf8" })

async function fixture() {
  const root = await mkdtemp(join(tmpdir(), "edgeos-continuity-"))
  await git(root, "init")
  await git(root, "config", "user.email", "continuity@example.invalid")
  await git(root, "config", "user.name", "Continuity Test")
  await mkdir(join(root, "docs"), { recursive: true })
  await mkdir(join(root, "js"), { recursive: true })
  await writeFile(join(root, "docs/PROJECT-STATE.md"), "Current gate: Test gate\nNext authorized action: Test next\n")
  await writeFile(join(root, "js/app.js"), "export const value = 1\n")
  await git(root, "add", ".")
  await git(root, "commit", "-m", "fixture")
  return root
}

test("reports committed and untracked state without file contents", async () => {
  const root = await fixture()
  await writeFile(join(root, "private-note.txt"), "must-not-appear")
  const snapshot = await buildSnapshot({ root, maxChangedPaths: 10 })
  assert.equal(snapshot.currentGate, "Test gate")
  assert.equal(snapshot.nextAction, "Test next")
  assert.deepEqual(snapshot.changedPaths, ["private-note.txt"])
  assert.doesNotMatch(formatSnapshot(snapshot), /must-not-appear/)
})

test("marks a missing or older graph stale", async () => {
  const root = await fixture()
  assert.equal((await buildSnapshot({ root })).graph.stale, true)
  await mkdir(join(root, "graphify-out"), { recursive: true })
  const graph = join(root, "graphify-out/graph.json")
  await writeFile(graph, JSON.stringify({ nodes: [{ id: "a" }], links: [] }))
  await utimes(graph, new Date(0), new Date(0))
  const snapshot = await buildSnapshot({ root })
  assert.equal(snapshot.graph.nodes, 1)
  assert.equal(snapshot.graph.stale, true)
})
```

- [ ] **Step 2: Run tests and verify import failure**

```powershell
node --test tests/context-continuity.test.mjs
```

Expected: FAIL because `plugins/edgeos-continuity/snapshot.mjs` does not exist.

- [ ] **Step 3: Implement the pure snapshot module**

Create `plugins/edgeos-continuity/snapshot.mjs` with exported `buildSnapshot` and `formatSnapshot`. It must:

- use `execFile("git", ...)`, never a shell string;
- read branch, full HEAD, one latest-commit line, porcelain status and tracked code paths;
- parse only the stable state-ledger keys;
- hash the state ledger with SHA-256;
- count `nodes` and `links`/`edges` from `graphify-out/graph.json`;
- mark the graph stale when missing, malformed or older than any tracked `js/**`, `plugins/**`, `scripts/**`, `tests/**` or `index.html` file;
- return only paths and metadata, never file contents;
- cap changed paths at `maxChangedPaths` and record the omitted count;
- format a bounded `<edgeos-live-state>` block with Outcome, Files, Verification, Blocker / uncertainty and Next gate headings.

Use this public shape:

```js
export async function buildSnapshot({
  root,
  stateFile = "docs/PROJECT-STATE.md",
  graphFile = "graphify-out/graph.json",
  maxChangedPaths = 80,
} = {})

export function formatSnapshot(snapshot)
```

Malformed state/graph input must return visible `warnings` and a stale graph rather than throw. Git command failure may throw so the plugin can emit one bounded refresh error.

- [ ] **Step 4: Run snapshot tests and syntax check**

```powershell
node --check plugins/edgeos-continuity/snapshot.mjs
node --test tests/context-continuity.test.mjs
```

Expected: all tests pass, zero failures.

- [ ] **Step 5: Commit the snapshot module**

```powershell
git add plugins/edgeos-continuity/snapshot.mjs tests/context-continuity.test.mjs
git commit -m "feat: add bounded EdgeOS live state snapshot"
```

## Task 3: OpenCode project plugin and project config

**Files:**
- Create: `plugins/edgeos-continuity/index.ts`
- Create: `opencode.json`
- Modify: `tests/context-config-check.mjs`

- [ ] **Step 1: Extend the config check first**

Add assertions that `opencode.json`:

- uses `https://opencode.ai/config.json`;
- loads the state, continuity and dated adaptation-plan files through `instructions`;
- loads only `./plugins/edgeos-continuity` as its project plugin;
- defines `commands.refresh-context`;
- contains no `providers`, `mcp`, credential value or global model override.

Also assert `plugins/edgeos-continuity/index.ts` includes `ctx.session.hook("context"`, `ctx.tool.hook("execute.after"`, `event.system.push` and disposal of both registrations.

- [ ] **Step 2: Run and verify failure for missing config/plugin**

```powershell
node tests/context-config-check.mjs
```

Expected: FAIL because `opencode.json` and the plugin entrypoint do not exist.

- [ ] **Step 3: Create project configuration**

Create `opencode.json`:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "instructions": [
    "docs/PROJECT-STATE.md",
    "docs/CONTEXT-CONTINUITY.md"
  ],
  "plugins": [
    {
      "package": "./plugins/edgeos-continuity",
      "options": {
        "stateFile": "docs/PROJECT-STATE.md",
        "graphFile": "graphify-out/graph.json",
        "maxChangedPaths": 80
      }
    }
  ],
  "commands": {
    "refresh-context": {
      "description": "Refresh EdgeOS Git, issue, Context-mode and Graphify state without runtime changes",
      "template": "Refresh EdgeOS context now. Read AGENTS.md, docs/PROJECT-STATE.md and docs/CONTEXT-CONTINUITY.md; run ctx_resume and project-scoped ctx_search; refresh the safe Context-mode allowlist; compare Git/GitHub issue state; run scripts/refresh-graph.ps1 when graph state is stale; update docs/PROJECT-STATE.md only for a deliberate checkpoint; report Outcome, Files, Verification, Blocker / uncertainty and Next gate. Do not publish or change runtime assets."
    }
  }
}
```

- [ ] **Step 4: Implement the thin OpenCode plugin**

Create `plugins/edgeos-continuity/index.ts`:

```ts
import { Plugin } from "@opencode/plugin"
import { buildSnapshot, formatSnapshot } from "./snapshot.mjs"

export default Plugin.define({
  id: "edgeos.context-continuity",
  async setup(ctx) {
    const root = ctx.location.project.canonical
    let dirty = true
    let cached = ""
    let refreshedAt = 0

    const refresh = async () => {
      if (!dirty && cached && Date.now() - refreshedAt < 1_000) return cached
      const snapshot = await buildSnapshot({
        root,
        stateFile: String(ctx.options.stateFile ?? "docs/PROJECT-STATE.md"),
        graphFile: String(ctx.options.graphFile ?? "graphify-out/graph.json"),
        maxChangedPaths: Number(ctx.options.maxChangedPaths ?? 80),
      })
      cached = formatSnapshot(snapshot)
      refreshedAt = Date.now()
      dirty = false
      return cached
    }

    const contextHook = await ctx.session.hook("context", async (event) => {
      try {
        event.system.push({ type: "text", text: await refresh() })
      } catch (error) {
        event.system.push({
          type: "text",
          text: `<edgeos-live-state status="stale">Continuity refresh failed: ${error instanceof Error ? error.message : "unknown error"}. Fall back to AGENTS.md, canonical docs and fresh Git status; do not claim freshness.</edgeos-live-state>`,
        })
      }
    })

    const toolHook = await ctx.tool.hook("execute.after", () => {
      dirty = true
    })

    return async () => {
      await contextHook.dispose()
      await toolHook.dispose()
    }
  },
})
```

- [ ] **Step 5: Verify config, syntax and live plugin load**

```powershell
node tests/context-config-check.mjs
node --experimental-strip-types --check plugins/edgeos-continuity/index.ts
opencode api get /api/info
opencode mcp list
```

Then inspect the OpenCode log for `edgeos.context-continuity` loaded without error. Expected: project config valid, service healthy, all MCPs connected, plugin loaded.

- [ ] **Step 6: Commit plugin/config**

```powershell
git add opencode.json plugins/edgeos-continuity/index.ts tests/context-config-check.mjs
git commit -m "feat: inject live EdgeOS project state"
```

## Task 4: Guarded Graphify refresh and Git hook

**Files:**
- Create: `scripts/refresh-graph.ps1`
- Create: `scripts/install-context-hooks.ps1`
- Create: `.githooks/post-commit`
- Modify: `.gitignore`
- Modify: `tests/context-config-check.mjs`

- [ ] **Step 1: Add failing hook/graph assertions**

Extend `tests/context-config-check.mjs` to assert:

- `.gitignore` has an exact `graphify-out/` line;
- the refresh script invokes `graphify extract . --code-only --no-cluster --out .` for an absent graph;
- it invokes `graphify update . --no-cluster` for an existing graph;
- it backs up and restores the owned generated directory on failure;
- the installer refuses to replace a non-empty, non-`.githooks` `core.hooksPath`;
- `.githooks/post-commit` calls the refresh script and exits zero after reporting a failure.

Run the test and verify failure before creating the files.

- [ ] **Step 2: Implement guarded Graphify refresh**

Create `scripts/refresh-graph.ps1` with `param([switch]$Check, [switch]$Quiet)`. It must resolve the repository root, require Graphify 0.9.105+, report JSON in `-Check` mode, and otherwise:

1. copy the owned `graphify-out/` directory to a unique approved temp backup when it exists;
2. run initial code-only extraction when `graphify-out/graph.json` is absent;
3. run incremental update otherwise;
4. run `graphify diagnose multigraph --graph graphify-out/graph.json --json`;
5. require a non-empty `nodes` array;
6. delete the backup on success;
7. restore the complete previous generated directory and exit non-zero on failure.

The script must never stage files, modify runtime source, invoke an LLM backend or contact a publication endpoint.

- [ ] **Step 3: Implement safe hook installation**

Create `scripts/install-context-hooks.ps1` so it reads the current local `core.hooksPath`, sets `.githooks` only when the value is empty or already `.githooks`, and otherwise exits non-zero with the existing value. It must not change global Git configuration.

Create `.githooks/post-commit`:

```sh
#!/bin/sh
root="$(git rev-parse --show-toplevel 2>/dev/null)" || exit 0
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$root/scripts/refresh-graph.ps1" -Quiet
code=$?
if [ "$code" -ne 0 ]; then
  echo "EdgeOS context warning: Graphify refresh failed; the last known-good graph was restored." >&2
fi
exit 0
```

- [ ] **Step 4: Run static and dry checks**

```powershell
node tests/context-config-check.mjs
node --check tests/context-config-check.mjs
powershell -NoProfile -File scripts/refresh-graph.ps1 -Check
powershell -NoProfile -Command "$e=$null;$t=$null;[System.Management.Automation.Language.Parser]::ParseFile('scripts/refresh-graph.ps1',[ref]$t,[ref]$e)|Out-Null;if($e.Count){$e|% Message;exit 1}"
& 'C:\Program Files\Git\bin\bash.exe' -n .githooks/post-commit
```

Expected: every command exits zero without creating `graphify-out/` in `-Check` mode.

- [ ] **Step 5: Commit Graphify lifecycle files**

```powershell
git add .gitignore .githooks/post-commit scripts/refresh-graph.ps1 scripts/install-context-hooks.ps1 tests/context-config-check.mjs
git commit -m "feat: refresh local EdgeOS structural graph"
```

## Task 5: Governance and CI integration

**Files:**
- Modify: `.github/workflows/checks.yml`
- Modify: `AGENTS.md`
- Modify: `docs/ROADMAP.md`
- Modify: `docs/BACKLOG.md`
- Modify: `docs/DECISIONS.md`
- Modify: `docs/ARCHITECTURE.md`
- Modify: `docs/INTEGRATIONS.md`
- Modify: `docs/PROJECT-INDEX.md`
- Modify: `docs/CHANGELOG.md`

- [ ] **Step 1: Add CI commands before documentation claims**

Extend Static checks with:

```yaml
      - name: Check context continuity tooling
        run: |
          node --check plugins/edgeos-continuity/snapshot.mjs
          node --experimental-strip-types --check plugins/edgeos-continuity/index.ts
          node --check tests/context-continuity.test.mjs
          node --check tests/context-config-check.mjs
          node --test tests/context-continuity.test.mjs
          node tests/context-config-check.mjs
          sh -n .githooks/post-commit
          pwsh -NoProfile -Command '$e=$null;$t=$null;[System.Management.Automation.Language.Parser]::ParseFile("scripts/refresh-graph.ps1",[ref]$t,[ref]$e)|Out-Null;if($e.Count){$e|ForEach-Object Message;exit 1}'
```

- [ ] **Step 2: Update governance consistently**

Record CTX-01 #38, the authority order, session recovery prompt, local-only Graphify outputs, Context-mode privacy allowlist, OpenCode signature, tooling-only no-publication rule and serious design gate. Preserve all D-32 and older history.

- [ ] **Step 3: Run the complete local workflow**

Run every command from `.github/workflows/checks.yml`, plus:

```powershell
git diff --check
node --test tests/context-continuity.test.mjs
node tests/context-config-check.mjs
```

Expected: zero failures and no runtime/data diff.

- [ ] **Step 4: Commit governance and CI**

```powershell
git add .github/workflows/checks.yml AGENTS.md docs/ROADMAP.md docs/BACKLOG.md docs/DECISIONS.md docs/ARCHITECTURE.md docs/INTEGRATIONS.md docs/PROJECT-INDEX.md docs/CHANGELOG.md
git commit -m "docs: govern persistent EdgeOS context"
```

## Task 6: Local activation and acceptance evidence

**Files:**
- Local-only: `graphify-out/**`
- Local Git config: `core.hooksPath=.githooks`
- Context-mode project database
- Modify: `docs/PROJECT-STATE.md`

- [ ] **Step 1: Install the local hook path**

```powershell
powershell -NoProfile -File scripts/install-context-hooks.ps1
git config --local --get core.hooksPath
```

Expected: `.githooks`.

- [ ] **Step 2: Build and diagnose the zero-model graph**

```powershell
powershell -NoProfile -File scripts/refresh-graph.ps1
graphify diagnose multigraph --graph graphify-out/graph.json --json
graphify god-nodes --graph graphify-out/graph.json --top 10 --json
```

Expected: non-empty graph, zero external model tokens, no destructive shrink/corruption warning.

- [ ] **Step 3: Seed the Context-mode allowlist**

Use `ctx_index` on the exact allowlisted governance/state/protocol/current-authority files and tracked runtime source. Then run project-scoped searches for:

- current gate and next authorized action;
- D-32 version/source and pending physical verification;
- CTX-01 changed files and open errors;
- strategy selection/detail owners.

Expected: answers cite project sources and do not surface excluded private material.

- [ ] **Step 4: Prove live refresh without a paid model test**

Use OpenCode service/plugin diagnostics and the pure snapshot tests to prove initial load and dirty refresh. Create and remove a harmless untracked fixture, inspect the injected/snapshot output for its path, and verify the path disappears after removal. Do not submit a paid model-generation request solely for testing.

- [ ] **Step 5: Update the checkpoint**

Update `docs/PROJECT-STATE.md` with the implementation commit, checks, graph counts, Context-mode source/chunk counts, pending user fresh-chat proof and next gate.

- [ ] **Step 6: Final verification, commit and push**

Run the complete CI locally, verify `index.html`, `js/app.js`, datasets and chart hashes are unchanged, then:

```powershell
git add docs/PROJECT-STATE.md
git commit -m "docs: record EdgeOS continuity checkpoint"
git fetch --no-tags origin main
git rev-list --left-right --count origin/main...main
git push origin main
gh run list --repo EricOsas/edgeos --commit "$(git rev-parse HEAD)" --limit 5
```

Require exact-source CI success before issue updates.

- [ ] **Step 7: Update CTX-01 and stop for user verification**

Post commit, CI, graph/context counts, privacy proof, unchanged runtime hashes and the exact fresh-chat prompt to issue #38 using `gh issue comment --body-file`. Replace `status:in-progress` with `status:awaiting-user-verification`.

Do not publish here.now: this batch changes no public runtime asset. Ask the user to use the provider-tested two-step bootstrap in `docs/CONTEXT-CONTINUITY.md`; that live test is the acceptance gate. Bare `Resume EdgeOS` and bare `Continue EdgeOS` are retired because AgentRouter false-positive blocks them in the tested contexts.

## Final acceptance checklist

- [ ] New OpenCode sessions load the state and protocol files automatically.
- [ ] The plugin is active, bounded and read-only.
- [ ] Git/file changes refresh after tool activity.
- [ ] Context-mode retrieves current authority, progress, decisions and errors across sessions.
- [ ] Graphify answers ownership questions with source locations and zero model calls.
- [ ] Hook failure preserves the previous graph and never blocks a commit.
- [ ] Caveman reports remain concise without hiding uncertainty.
- [ ] Design skills are hard-gated for future UI work.
- [ ] Runtime/data/chart hashes are unchanged.
- [ ] Private/raw/credential paths are absent from committed and indexed context.
- [ ] CI passes on the pushed implementation commit.
- [ ] CTX-01 remains open awaiting explicit user verification.
