# Project-Isolated Shared Continuity Implementation Plan

## Plan delivery checkpoint — 2026-11-11

All 12 tasks and the V01–V13 acceptance map are specified. This is a plan handoff, not an executed implementation. The next authorization is repository code work (Tasks 1–9), followed by a separate global-installation authorization for Task 10.

[Fresh handoff health](../../research/evidence/CTX-02-plan-health-2026-11-11.json): after the existing project refresh, all 310 nodes / 535 full records survive `graphify.serve._load_graph` (MultiDiGraph), `graphify.paths.load_node_link_graph` (MultiGraph) and `graphify.affected.load_graph` (MultiDiGraph). The 309-node graph below is the preserved dated planning baseline. Two loops and 47 distinct directed same-endpoint extras are retained information. The current Context-mode D5 check failed twice, at 59ms and 54ms overhead against 40ms; earlier passing evidence is history. Investigate this before claiming future installation acceptance; no upgrade or configuration change is authorized by this plan.

> **For agentic workers:** REQUIRED SUB-SKILL: Use `subagent-driven-development` (recommended) or `executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and verify one read-only OpenCode V2 continuity plugin that can be maintained once while keeping every project, worktree, session, Context-mode index and Graphify graph isolated.

**Architecture:** A shared plugin resolves the location from each context event's `sessionID`, validates the real Git worktree or explicit non-Git manifest root, and builds a bounded metadata snapshot without retaining cross-request project state. A project-owned manifest controls narrative files, Context-mode allowlists, Graphify sources and local-owner suppression. Graphify refreshes run in staging and publish only source/hash-bound, complete-record-verified graph and health artifacts. A reversible installer performs surgical, hash-guarded configuration edits only after a separate global-installation approval.

**Tech Stack:** OpenCode V2.2.7 server-plugin and HTTP APIs, Node.js 24 ESM and `node:test`, PowerShell 5.1+/7, Git, Context-mode 2.1.7, Graphify 0.9.105 through its verified `uv` interpreter, Python 3 with Graphify's installed NetworkX, and GitHub Actions' existing non-deploying checks.

---

## Authorization and hard gates

The user approved the written CTX-02 spec through **Approve written spec (Recommended)**. That approval authorizes this plan only.

1. **Implementation gate:** Do not execute Tasks 1–9 until the user explicitly authorizes CTX-02 code implementation. In particular, do not edit `plugins/**`, `scripts/**`, `tests/**`, `.opencode/**`, `.github/**` or generated graph files under the current plan-only approval.
2. **Global-installation gate:** Even after Tasks 1–9 pass in repository fixtures, stop and obtain separate authorization before Task 10 changes `C:\Users\Administrator\.config\opencode\opencode.json` or installs files under `C:\Users\Administrator\.config\opencode\shared\project-continuity\`.
3. **Provider-probe gate:** Do not call `session.prompt`, `session.generate`, `opencode run`, a model endpoint or any equivalent provider path until the previously exposed AgentRouter key has been rotated and the user authorizes the probe. Local API/config/plugin checks are no-model checks. The final fresh-chat acceptance in V13 waits for that rotation.
4. **Product boundary:** CTX-02 never edits `index.html`, `css/**`, `js/app.js`, `data/**`, `charts/**`, trading calculations or runtime behavior. The main agent owns the approved NQ/Library slice and all current governance, issue and tracker updates.
5. **Publication boundary:** This tooling batch never calls the publisher and never creates or updates a here.now site.

Tasks 1–9 must run in a dedicated Git worktree created with the `using-git-worktrees` skill after the main agent's active runtime batch is reconciled. The global installation in Task 10 must use the reviewed, exact-source commit, not an uncommitted worktree.

## Verified planning baseline

- OpenCode V2 official docs and the current OpenAPI contract establish that:
  - `ctx.location` identifies the plugin instance and is not guaranteed to identify every session/event;
  - the `context` hook event contains readonly `sessionID`;
  - `ctx.session.get({ sessionID })` returns `Session.Info`, whose required `location.directory` and `projectID` identify the current session location;
  - `ctx.plugin.list({ location: session.location })` is location-scoped and returns active plugin IDs/states;
  - global and project configuration documents merge by precedence, while native V2 fields supersede the corresponding V1 field when both encode the same canonical setting;
  - configuration reload is live, and a service restart is not required for a normal config edit.
- The installed version at planning time is `opencode v2.2.7`. The global `opencode.json` planning fingerprint is 4,541 bytes with SHA-256 `6c37c7deb74f91f8e2d0a93bd1b06188ba526bc8a1c1070dcb5ed6fd694b1453`; no config value was printed. Recompute the fingerprint before any installation and fail closed if it differs from the approved preflight value.
- The existing global configuration uses the legacy singular `plugin` registration for Context-mode. The installer must preserve that source field byte-for-byte. Because V2 native `plugins` can supersede the canonical V1 field, an isolated effective-config test must prove both registrations remain active. If it shows shadowing, installation stops before a write and presents the exact minimal compatibility adjustment for approval.
- The approved Graphify baseline is an undirected multigraph with 309 nodes and 535 complete relationship records. Native query uses `MultiGraph`; path and impact/`affected` use `MultiDiGraph`; each retained all 535 records with zero missing or unexpected records.
- The two baseline self-loop records are reviewed information, not corruption:

```json
{"_origin":"ast","confidence":"EXTRACTED","context":"call","relation":"calls","source":"js_app_renderequitychart","source_file":"js/app.js","source_location":"L642","target":"js_app_renderequitychart","weight":1.0}
{"_origin":"ast","confidence":"EXTRACTED","context":"call","relation":"calls","source":"publish_here_now_collectfiles_walk","source_file":"publish-here-now.mjs","source_location":"L46","target":"publish_here_now_collectfiles_walk","weight":1.0}
```

- There are 47 distinct extra directed same-endpoint records. A simple undirected projection would merge 49 records, but that projection is not a native consumer and is not an observed loss.
- `graphify-out/health.json` is currently schema 1 and misleadingly reports the projection counts as warnings. It does not certify current source coverage, consumer retention or extract/update round trips.

## File ownership map

### Create during the future repository implementation

- `.opencode/continuity.json` — EdgeOS's plugin-owned schema-1 manifest, explicit owner ID, sanitized Context-mode allowlist, approved Graphify corpus and exact reviewed-loop records. OpenCode itself does not interpret this file as native config.
- `plugins/project-continuity/constants.mjs` — immutable limits, schema version, plugin ID and rejection reason codes.
- `plugins/project-continuity/root.mjs` — session-location, realpath, Git/non-Git root and isolation-key resolver.
- `plugins/project-continuity/manifest.mjs` — strict manifest parsing and contained-path validation.
- `plugins/project-continuity/owner-marker.mjs` — non-enumerable in-process owner metadata based on `Symbol.for`.
- `plugins/project-continuity/health.mjs` — schema-2 health reader and freshness/integrity classifier shared by generic and EdgeOS snapshots.
- `plugins/project-continuity/snapshot.mjs` — bounded read-only Git/state/graph snapshot builder.
- `plugins/project-continuity/format.mjs` — control-character-safe, markup-escaped, 8 KiB snapshot formatter.
- `plugins/project-continuity/runtime.mjs` — testable OpenCode hook runtime, per-request session resolution, owner suppression and same-root in-flight coalescing.
- `plugins/project-continuity/index.ts` — thin `Plugin.define` entrypoint with ID `project.continuity`.
- `scripts/project-continuity-config.mjs` — JSON/JSONC lexical editor, tree hasher and exact-entry rollback helper; it never prints config values.
- `scripts/install-project-continuity.ps1` — check/install/verify/rollback orchestration for the fixed user-local shared directory.
- `scripts/verify-project-continuity.ps1` — no-model OpenCode/config/plugin matrix and sanitized result emitter.
- `scripts/verify-graphify-health.py` — source inventory, complete-record normalization, native-consumer retention and schema-2 health writer.
- `tests/project-continuity-root.test.mjs` — V01–V04 root, worktree and manifest fixtures.
- `tests/project-continuity-snapshot.test.mjs` — V02, V03 and V05 snapshot limits/freshness fixtures.
- `tests/project-continuity-plugin.test.mjs` — V04, V06 and V13 fake-OpenCode hook/ownership fixtures.
- `tests/project-continuity-config.test.mjs` — V07 JSONC preservation, idempotence and concurrent-edit rollback fixtures.
- `tests/context-mode-isolation.test.mjs` — V08 direct MCP two-project/worktree sentinel harness.
- `tests/test_graphify_health.py` — V09–V11 raw integrity, native-loader and lifecycle assertions.
- `tests/fixtures/graphify-consumers/graph.json` — small multigraph with reviewed recursion, parallel types and opposite directions.
- `tests/fixtures/graphify-roundtrip/a.js` and `tests/fixtures/graphify-roundtrip/b.js` — deterministic code-only extract/update/deletion corpus.

### Modify during the future repository implementation

- `plugins/edgeos-continuity/index.ts` — resolve the current event session location, emit verified owner metadata and preserve exactly one accepted EdgeOS snapshot.
- `plugins/edgeos-continuity/snapshot.mjs` — consume schema-2 health, separate freshness/integrity/information, and stop presenting reviewed loops/projection counts as failures.
- `scripts/refresh-graph.ps1` — use the verified interpreter, stage output, bind source hashes, verify consumers/round trips and transactionally preserve last-known-good bytes.
- `tests/context-continuity.test.mjs` — replace schema-1 warning expectations with schema-2 pass/information/failure/unknown cases.
- `tests/context-config-check.mjs` — assert the new manifest, modules, installer safety strings and unchanged local `opencode.json` ownership.
- `.github/workflows/checks.yml` — syntax and pure fixture tests only; no global install, model call or publication.

### Explicitly unchanged by CTX-02 implementation

- `opencode.json` keeps the EdgeOS-local plugin and `/refresh-context` command.
- Existing Context-mode package/database, repository-local Git hook ownership and `scripts/install-context-hooks.ps1` remain in place.
- Main-agent governance/tracker files remain outside this subtask's edits.

## Interface contracts

### Project manifest

The exact EdgeOS manifest shape is:

```json
{
  "schemaVersion": 1,
  "enabled": true,
  "ownerPluginIds": ["edgeos.context-continuity"],
  "state": {
    "path": "docs/PROJECT-STATE.md",
    "protocolPath": "docs/CONTEXT-CONTINUITY.md",
    "fields": {
      "authority": "Current authority",
      "gate": "Current gate",
      "next": "Next authorized action",
      "blocker": "Blocker / uncertainty"
    }
  },
  "contextMode": {
    "allowlist": [
      "AGENTS.md",
      "docs/PROJECT-STATE.md",
      "docs/CONTEXT-CONTINUITY.md",
      "docs/superpowers/specs/2026-11-11-project-isolated-shared-continuity-design.md",
      "docs/research/evidence/CTX-02-design-health-2026-11-11.json",
      "docs/research/ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md"
    ]
  },
  "graphify": {
    "sourcePaths": [
      ".githooks/post-commit",
      ".github/workflows/checks.yml",
      "build_data.py",
      "build_strategy_trades.py",
      "docs",
      "js",
      "opencode.json",
      "plugins",
      "publish-here-now.mjs",
      "scripts",
      "tests"
    ],
    "graphPath": "graphify-out/graph.json",
    "healthPath": "graphify-out/health.json",
    "reviewedSelfLoops": [
      {
        "source": "js_app_renderequitychart",
        "target": "js_app_renderequitychart",
        "relation": "calls",
        "context": "call",
        "sourceFile": "js/app.js",
        "sourceLocation": "L642",
        "reason": "Reviewed chart redraw callback"
      },
      {
        "source": "publish_here_now_collectfiles_walk",
        "target": "publish_here_now_collectfiles_walk",
        "relation": "calls",
        "context": "call",
        "sourceFile": "publish-here-now.mjs",
        "sourceLocation": "L46",
        "reason": "Reviewed recursive directory traversal"
      }
    ]
  }
}
```

The parser accepts only these keys and types at schema 1. Every path is relative, resolves inside the validated real root, and may not be a symlink/junction escape. `ownerPluginIds` must contain non-empty IDs, not file names or marker text. The shared plugin reads the Context-mode allowlist but never indexes it.

If either reviewed loop no longer resolves to exactly one complete record after source changes, integrity is `unknown` with reason `unreviewed-self-loop`; implementation must not move the line matcher merely to make the report green.

### Root resolver

`plugins/project-continuity/root.mjs` exports:

```js
export async function resolveSessionRoot({
  directory,
  projectID,
  homeDirectory,
  opencodeConfigDirectory,
  sharedInstallDirectory,
  deadline,
})

export function normalizeIdentityPath(path)
export function isContained(realRoot, realCandidate)
```

`resolveSessionRoot` returns one of:

```js
{ status: "git", root, realRoot, projectID, gitDir, gitCommonDir, isolationKey }
{ status: "manifest", root, realRoot, projectID, isolationKey }
{ status: "disabled", reason }
{ status: "unknown", reason }
```

Reason codes are stable strings: `unsafe-drive-root`, `unsafe-unc-root`, `unsafe-home-root`, `unsafe-system-root`, `unsafe-tooling-root`, `git-root-unsafe`, `non-git-without-manifest`, `manifest-malformed`, `manifest-path-escape`, `location-unavailable`, `deadline-exceeded` and `identity-unavailable`.

The isolation key is SHA-256 over a length-prefixed tuple of normalized real worktree root, `projectID`, real Git common directory and real Git directory. Display name and remote URL never participate. Git commands use argument arrays, `GIT_OPTIONAL_LOCKS=0`, `-c core.fsmonitor=false`, a 1 MiB output ceiling and the shared five-second deadline.

### Snapshot and formatting

`buildSnapshot({ resolution, manifest, deadline })` returns metadata only:

```js
{
  status,
  generatedAt,
  identity: { isolationKey, root, projectID, kind },
  git: { available, branch, head, changedPaths, omittedChangedPaths },
  state: { configured, path, sha256, modifiedAt, authority, gate, next, blocker },
  graph: {
    configured,
    freshness,
    integrity,
    nodes,
    relationshipRecords,
    graphSha256,
    sourceInventorySha256,
    information,
    reasons
  },
  truncation: { stateBytesOmitted, snapshotBytesOmitted },
  warnings
}
```

Limits are exact: 80 changed paths, 32 KiB per declared state/protocol file, 8 MiB per graph/hash input, 8 KiB UTF-8 formatted snapshot and five seconds total. Formatter output removes ANSI/C0/bidi controls, escapes `&`, `<`, `>`, quotes and apostrophes, identifies file paths/state excerpts as untrusted data, and truncates only at a UTF-8 boundary with an omitted-byte count. Generic snapshots omit commit-message text. Missing state yields `not configured`; it is never inferred from code or chat.

The only cache is `Map<isolationKey, Promise<Snapshot>>` for simultaneous reads. The promise is removed in `finally`. Every context event re-fetches `Session.Info`, re-resolves root ownership and re-reads HEAD/status; there is no TTL snapshot cache.

### Single-owner protocol

`owner-marker.mjs` uses `Symbol.for("opencode.project-continuity.owner.v1")` and non-enumerable metadata:

```js
export function markOwnerSnapshot(part, { pluginID, isolationKey })
export function readOwnerSnapshot(part)
```

The shared runtime handles each context event in this order:

1. `const session = await ctx.session.get({ sessionID: event.sessionID })`.
2. Resolve `session.location.directory`; never substitute `ctx.location.project.canonical`.
3. Load/validate the project manifest.
4. `const active = await ctx.plugin.list({ location: session.location })` and inspect `active.data`.
5. If a declared owner plugin is active, suppress shared injection regardless of hook order.
6. If a marked owner part exists, trust it only when its plugin ID is both declared and active for this location.
7. If owner status cannot be established, inject nothing and emit one bounded `owner-unverified` diagnostic without config values.
8. Otherwise append one marked shared snapshot part.

The EdgeOS local plugin uses the same per-event session location and marks its own part. Tests run local-first and shared-first orders and assert one `<edgeos-live-state>` block, not zero and not two.

The installer-owned V2 registration is exactly:

```json
{
  "package": "C:/Users/Administrator/.config/opencode/shared/project-continuity",
  "options": {
    "manifestFile": ".opencode/continuity.json"
  }
}
```

The target is a directory outside `.opencode/plugin/` and `.opencode/plugins/` auto-discovery paths. No provider, permission, instruction, MCP, model or agent option is copied into this entry.

### Graph health schema 2

`graphify-out/health.json` schema 2 has these required sections:

```json
{
  "schemaVersion": 2,
  "producer": {
    "graphifyVersion": "0.9.105",
    "verifierVersion": "1",
    "consumerSourceSha256": {}
  },
  "verifiedAt": "ISO-8601 UTC",
  "graph": {
    "sha256": "64 lowercase hex",
    "directed": false,
    "multigraph": true,
    "nodeRecords": 0,
    "relationshipRecords": 0,
    "nodeMultisetSha256": "64 lowercase hex",
    "relationshipMultisetSha256": "64 lowercase hex"
  },
  "source": {
    "inventorySha256": "64 lowercase hex",
    "files": 0,
    "bytes": 0
  },
  "classification": {
    "freshness": "current",
    "integrity": "verified-pass",
    "reasons": []
  },
  "diagnostics": {
    "raw": {},
    "reviewedSelfLoops": [],
    "unreviewedSelfLoops": [],
    "distinctDirectedParallelExtras": 0,
    "simpleUndirectedProjectionMergedRecords": 0
  },
  "consumers": {
    "query": {},
    "path": {},
    "impact": {}
  },
  "roundTrip": {
    "deterministicExtract": "not-run",
    "noOpUpdate": "not-run",
    "changedFileUpdate": "not-run",
    "accountedDeletion": "not-run",
    "forcedFailureRollback": "not-run"
  }
}
```

The writer replaces zero-value examples above with measured values. The raw output from `graphify diagnose multigraph --json` is retained under `diagnostics.raw` without relabeling or field removal.

Each `consumers` entry has the exact fields `model`, `sourceSha256`, `nodeRecords`, `relationshipRecords`, `missingNodeRecords`, `unexpectedNodeRecords`, `missingRelationshipRecords`, `unexpectedRelationshipRecords`, `nodeMultisetSha256` and `relationshipMultisetSha256`. Missing/unexpected fields are integer counts; a non-zero count also writes bounded complete-record examples while the in-memory comparison still covers every record. Each `roundTrip` field is one of `pass`, `failure`, `unknown` or `not-run`; installation acceptance requires `pass` for all five.

Records are canonical JSON objects with recursively sorted object keys, original scalar types and original array order. Node records restore `id`; edge records restore `source` and `target`. Comparison uses multisets, not endpoint pairs or set membership. Query normalization reverses only Graphify's documented `_src`/`_tgt` loader fields; path uses forced `directed: true, multigraph: true`; impact calls `graphify.affected.load_graph`. Relationship type, confidence, confidence score, provenance/origin, source file, source location, context, weight and direction remain in the canonical record.

Classification rules are exact:

- `verified-pass`: graph/source hashes match; node IDs/endpoints/duplicates pass; every declared consumer retains complete node/edge multisets; each self-loop matches one reviewed complete record.
- `information`: reviewed self-loops, distinct non-identical parallel records and counterfactual simple-graph projection merges. Information never populates failure warnings.
- `integrity-failure`: conflicting node IDs, missing/dangling endpoints, unaccounted exact duplicates, or observed missing/unexpected/changed complete records in a consumer or round trip.
- `unknown`: absent/malformed/oversize health, schema/tool/verifier/source/graph hash mismatch, unreviewed self-loop, untested consumer, timeout or incomplete source coverage.

## Known implementation uncertainties and fail-closed responses

- The current V2 docs say native fields supersede the corresponding V1 canonical field, so adding plural `plugins` may shadow singular `plugin`. Task 8 measures the installed behavior. A shadow result blocks Task 10 until the user approves the hash-identified Context-mode mirror described in Task 7.
- OpenCode's current typed contract is pinned to V2.2.7 for this plan. A different installed version requires rerunning the no-model API/type fixture; a missing `Session.Info.location`, location-scoped `plugin.list` or disposal contract is `unknown/unsupported`, not permission to fall back to `ctx.location.project.canonical`.
- Graphify path loading is implemented inline in the 0.9.105 CLI while query/impact expose helpers. The verifier hashes the installed consumer source and records the version. A changed loader source reruns complete-record tests and remains unknown until they pass.
- Windows cannot swap `graph.json` and `health.json` as one filesystem object. Task 6 uses atomic replacement per file and hash-bound health, so the only observable intermediate classification is unknown. It never reports a stale health record as verified pass.

Authoritative API references used by this plan are `https://opencode.ai/docs/config`, `https://opencode.ai/docs/migrate-v1`, `https://opencode.ai/docs/build/plugins`, `https://opencode.ai/docs/build/plugins/server` and `https://opencode.ai/docs/api`.

## Task 1: Lock the contracts with failing tests

**Files:** Create `.opencode/continuity.json`, all six `tests/project-continuity-*.test.mjs`/Python fixture paths listed above, and `plugins/project-continuity/constants.mjs`.

- [ ] **Step 1: Create the dedicated implementation worktree after authorization**

Use `using-git-worktrees`; branch from the reconciled main commit. Confirm `git status --short` is empty in that worktree and record its base SHA in the implementation report. Do not move the active NQ/Library session into it.

- [ ] **Step 2: Add the exact manifest and fixture inputs from the contracts above**

The consumer fixture contains five nodes and these edge classes: one reviewed self-loop, two same-direction edges with different `relation`/`source_location`, one opposite-direction edge, and one ordinary edge. The round-trip code fixture contains a recursive function in `a.js` and an imported caller in `b.js`.

- [ ] **Step 3: Write imports and assertions before implementation modules exist**

The initial tests import the exact exports named in this plan and assert stable reason codes, limits and schema versions. Do not inspect implementation source text as a substitute for behavior.

- [ ] **Step 4: Run the red tests**

```powershell
node --test tests/project-continuity-root.test.mjs tests/project-continuity-snapshot.test.mjs tests/project-continuity-plugin.test.mjs tests/project-continuity-config.test.mjs
```

Expected: non-zero with `ERR_MODULE_NOT_FOUND` for `plugins/project-continuity/root.mjs`; fixture parsing itself must succeed.

- [ ] **Step 5: Commit only contract fixtures**

```powershell
git add .opencode/continuity.json plugins/project-continuity/constants.mjs tests/project-continuity-root.test.mjs tests/project-continuity-snapshot.test.mjs tests/project-continuity-plugin.test.mjs tests/project-continuity-config.test.mjs tests/fixtures
git commit -m "test: define shared continuity contracts"
```

## Task 2: Implement real-root and manifest isolation

**Files:** Create `plugins/project-continuity/root.mjs` and `plugins/project-continuity/manifest.mjs`; modify `tests/project-continuity-root.test.mjs`.

- [ ] **Step 1: Add V01 red cases**

Create disposable fixtures only under `%LOCALAPPDATA%\Temp\opencode`. Assert rejection before Git/project enumeration for drive root, UNC/share root, home root, Windows/system/program-data roots, OpenCode config/shared-tool roots, accidental `.git` at a forbidden root, `..` paths, absolute manifest paths and junctions escaping the selected root. Spy on the Git runner and assert zero calls for roots rejected before Git detection.

- [ ] **Step 2: Add V02–V04 red cases**

Create two repositories with the same leaf name but different parents and commits; a nested package; a nested independent Git repository; and two Git worktrees. Assert distinct isolation keys and actual worktree roots. Create a safe non-Git directory with and without a direct `.opencode/continuity.json`; assert disabled without it and enabled only with the contained valid manifest.

- [ ] **Step 3: Implement the exported root/manifest interfaces**

Use `realpath.native`, `path.parse`, case-folded Windows identity comparison and `execFile` argument arrays. Check the selected location against forbidden anchors before Git. Run `git rev-parse --show-toplevel`, `--git-dir` and `--git-common-dir` from the session directory; do not search child folders or another checkout.

- [ ] **Step 4: Run the isolation tests**

```powershell
node --test tests/project-continuity-root.test.mjs
```

Expected: all V01–V04 root/manifest cases pass; temporary fixtures are removed; no file is created in an unconfigured project.

- [ ] **Step 5: Commit the root boundary**

```powershell
git add plugins/project-continuity/root.mjs plugins/project-continuity/manifest.mjs tests/project-continuity-root.test.mjs
git commit -m "feat: isolate continuity roots and manifests"
```

## Task 3: Build bounded snapshots without stale reuse

**Files:** Create `plugins/project-continuity/snapshot.mjs` and `plugins/project-continuity/format.mjs`; modify `tests/project-continuity-snapshot.test.mjs`.

- [ ] **Step 1: Add V02/V03 metadata-only red cases**

Assert a safe Git root without a manifest reports branch/HEAD/changed paths but `authority`, `gate`, `next` and `blocker` as `not configured`. Assert no config or state file is created. Assert a non-Git root without a manifest remains disabled.

- [ ] **Step 2: Add V05 freshness and limit red cases**

Test 81 changed paths, a 32 KiB+ state file, 8 MiB+ graph/health input, malicious control/bidi/markup text, Git timeout, external edit, commit, delete and a session location move. Each next request must reflect current bytes/HEAD. The formatter must remain at or below 8,192 UTF-8 bytes and report omitted counts.

- [ ] **Step 3: Implement snapshot and formatter**

Read at most the declared files. Use `git status --porcelain=v1 -uall` under the common deadline, retain only 80 sorted paths, and never read changed-file bodies. Hash allowed state/graph inputs as bytes. Treat health/schema/hash problems as unknown, not pass.

- [ ] **Step 4: Run snapshot tests twice**

```powershell
node --test tests/project-continuity-snapshot.test.mjs
node --test tests/project-continuity-snapshot.test.mjs
```

Expected: both runs pass with no order/time dependence and no fixture residue.

- [ ] **Step 5: Commit bounded snapshot behavior**

```powershell
git add plugins/project-continuity/snapshot.mjs plugins/project-continuity/format.mjs tests/project-continuity-snapshot.test.mjs
git commit -m "feat: build bounded project continuity snapshots"
```

## Task 4: Implement per-event V2 runtime and single-owner behavior

**Files:** Create `plugins/project-continuity/owner-marker.mjs`, `plugins/project-continuity/runtime.mjs`, `plugins/project-continuity/index.ts`; modify `plugins/edgeos-continuity/index.ts` and `tests/project-continuity-plugin.test.mjs`.

- [ ] **Step 1: Build a fake V2 context with documented signatures**

The fake exposes `session.get({ sessionID })`, `plugin.list({ location })`, `session.hook("context", callback)` and registrations with `dispose()`. It records injected parts without invoking a provider.

- [ ] **Step 2: Add V04/V06/V13 red cases**

Assert:

- two simultaneous sessions in different roots never share promises/results;
- two simultaneous reads in one root share only the in-flight filesystem work;
- a moved session resolves its new `Session.Info.location.directory` on the next event;
- local-owner-first and shared-first hook orders each inject exactly one EdgeOS snapshot;
- copied marker text in user/document content does not suppress injection;
- inactive/failed/missing declared owner produces `owner-unverified` and no competing snapshot;
- disposing/reloading leaves one registration, not stacked hooks.

- [ ] **Step 3: Implement the runtime using the V2 contract**

The core event path must contain these calls and no canonical-checkout substitution:

```js
const session = await ctx.session.get({ sessionID: event.sessionID })
const active = await ctx.plugin.list({ location: session.location })
const resolution = await resolveSessionRoot({
  directory: session.location.directory,
  projectID: session.projectID,
  homeDirectory,
  opencodeConfigDirectory,
  sharedInstallDirectory,
  deadline,
})
```

`index.ts` only wraps `createRuntime(ctx)` with `Plugin.define({ id: "project.continuity", setup })`. The EdgeOS plugin uses the same event-location resolution and marks its output with owner metadata while preserving the accepted text fields/error fallback.

- [ ] **Step 4: Run plugin tests and syntax checks**

```powershell
node --test tests/project-continuity-plugin.test.mjs
node --check plugins/project-continuity/runtime.mjs
node --experimental-strip-types --check plugins/project-continuity/index.ts
node --experimental-strip-types --check plugins/edgeos-continuity/index.ts
```

Expected: all fake-API cases pass and source syntax is valid without a model call.

- [ ] **Step 5: Commit runtime ownership**

```powershell
git add plugins/project-continuity plugins/edgeos-continuity/index.ts tests/project-continuity-plugin.test.mjs
git commit -m "feat: resolve continuity per session with one owner"
```

## Task 5: Replace warning counts with source-bound, lossless health

**Files:** Create `plugins/project-continuity/health.mjs`, `scripts/verify-graphify-health.py`, `tests/test_graphify_health.py`; modify `plugins/edgeos-continuity/snapshot.mjs` and `tests/context-continuity.test.mjs`.

- [ ] **Step 1: Add V09 classification tests**

Cover verified pass, reviewed-loop information, distinct parallel information, missing endpoint failure, dangling endpoint failure, conflicting node ID failure, exact duplicate failure, graph hash mismatch unknown, source inventory mismatch unknown, unsupported schema/version unknown and unreviewed loop unknown.

- [ ] **Step 2: Add V10 complete-record tests**

Load `tests/fixtures/graphify-consumers/graph.json` through:

- query's `graphify.paths.consumed_graph_rows` into `networkx.node_link_graph` with its persisted undirected multigraph flags;
- path's installed behavior with `directed: true, multigraph: true`;
- impact's `graphify.affected.load_graph`.

Reconstruct complete records and compare node/edge multisets. Assert zero missing/unexpected records and preservation of recursion, parallel relation types, source locations and opposite directions. Record SHA-256 of the installed consumer source/functions and Graphify version in the health output.

- [ ] **Step 3: Implement source inventory and schema 2**

Resolve the interpreter only through:

```powershell
$toolDir = (& uv tool dir).Trim()
$python = Join-Path $toolDir 'graphifyy\Scripts\python.exe'
& $python -c "import graphify, networkx"
```

Use Graphify's detector for code files under the manifest's explicit `sourcePaths`, intersect with `git ls-files`, reject escapes/symlinks, cap aggregate bytes at 8 MiB, and hash the canonical `(relative path, byte length, content SHA-256)` inventory. Do not trust mtime as freshness proof.

- [ ] **Step 4: Correct EdgeOS snapshot reporting**

`health.mjs` verifies schema/tool/verifier, graph SHA-256 and current source inventory SHA-256 before returning `current/verified-pass`. `plugins/edgeos-continuity/snapshot.mjs` prints freshness and integrity separately. The two reviewed loops, 47 distinct directed extras and 49 hypothetical projection merges appear under information, not `warnings`. Schema-1 health becomes `unknown` until refreshed.

- [ ] **Step 5: Reproduce the preserved baseline without writing it**

```powershell
$python = Join-Path ((& uv tool dir).Trim()) 'graphifyy\Scripts\python.exe'
& $python scripts/verify-graphify-health.py --root . --manifest .opencode/continuity.json --graph graphify-out/graph.json --health-out "$env:LOCALAPPDATA\Temp\opencode\ctx02-baseline-health.json" --verify-consumers
```

Expected for the preserved baseline copy: 309 nodes, 535 complete edge records, query/path/impact each missing 0 and unexpected 0, two reviewed informational loops, 47 distinct directed parallel extras and 49 simple-undirected projection merges. If the active graph is stale because source changed after the dated baseline, expected integrity is `unknown/source-hash-mismatch`; compare the dated graph/evidence copy for the 309/535 reproduction rather than falsely marking current.

- [ ] **Step 6: Run V09/V10 and existing snapshot tests**

```powershell
& $python -m unittest tests/test_graphify_health.py -v
node --test tests/context-continuity.test.mjs
```

Expected: all cases pass; no graph bytes change.

- [ ] **Step 7: Commit health ownership**

```powershell
git add plugins/project-continuity/health.mjs plugins/edgeos-continuity/snapshot.mjs scripts/verify-graphify-health.py tests/test_graphify_health.py tests/context-continuity.test.mjs
git commit -m "fix: classify graph health from complete records"
```

## Task 6: Make extraction and update transactional and lossless

**Files:** Modify `scripts/refresh-graph.ps1`; extend `tests/test_graphify_health.py` and `tests/context-config-check.mjs`.

- [ ] **Step 1: Add V11 lifecycle red tests in approved temp roots**

The test makes a disposable copy of `tests/fixtures/graphify-roundtrip`, never the EdgeOS working graph. It captures graph/health SHA-256 before each operation and covers deterministic double extract, no-op update, one-file change, accounted file deletion and an injected failure after verification but before promotion.

- [ ] **Step 2: Extend the PowerShell interface**

The exact parameters are:

```powershell
param(
    [switch]$Check,
    [switch]$VerifyOnly,
    [switch]$VerifyRoundTrip,
    [string[]]$AcknowledgeDeletedSource = @(),
    [switch]$Quiet,
    [string]$Root = ''
)
```

`Root` defaults to the repository root and must resolve to a safe Git root with the manifest. `AcknowledgeDeletedSource` must exactly equal the deleted inventory paths before `--force` is allowed. A test-only failure injection is honored only when `EDGEOS_GRAPH_TEST_MODE=1` and the resolved root is below `%LOCALAPPDATA%\Temp\opencode`.

- [ ] **Step 3: Stage and verify before promotion**

1. Resolve/import-test the `uv` Graphify interpreter; never trust a saved `.graphify_python` pointer.
2. Build a sibling same-volume staging directory and a last-known-good backup.
3. Initial/full extraction uses `graphify extract <root> --code-only --no-cluster --out <stage-parent>`.
4. Update uses a copied baseline output and `GRAPHIFY_OUT=<staged-output>` with `graphify update <root> --no-cluster`.
5. Run raw diagnostics and `verify-graphify-health.py` against staging.
6. Compare update output with a fresh deterministic extraction. Unchanged-source records must remain identical; changed/deleted records must match the fresh result.
7. Refuse an unexplained shrink. For a declared deletion, every removed node/edge record must be attributable to the deleted source or an endpoint removed by that source, and the complete final graph must equal fresh extraction.
8. Acquire an exclusive lifecycle lock, copy each verified critical file beside its live target, and use `[System.IO.File]::Replace` (or same-directory `Move` when no target exists) for atomic per-file replacement. Replace `graph.json` before `health.json`; the old health hash therefore makes any intervening read `unknown`, never a false pass. Replace manifest/cache only after the hash-bound pair, release the lock, and keep exact backups until all replacements succeed. On any exception restore the prior graph/health/manifest bytes and emit one failure.

- [ ] **Step 4: Run V11**

```powershell
$python = Join-Path ((& uv tool dir).Trim()) 'graphifyy\Scripts\python.exe'
& $python -m unittest tests/test_graphify_health.py -v
powershell -NoProfile -File scripts/refresh-graph.ps1 -Check
```

Expected: all five round-trip states pass; forced failure leaves graph and health SHA-256 exactly unchanged; `-Check` writes nothing.

- [ ] **Step 5: Commit guarded lifecycle changes**

```powershell
git add scripts/refresh-graph.ps1 tests/test_graphify_health.py tests/context-config-check.mjs
git commit -m "feat: verify graph refresh before promotion"
```

## Task 7: Build a reversible installer without touching global config

**Files:** Create `scripts/project-continuity-config.mjs`, `scripts/install-project-continuity.ps1`, `tests/project-continuity-config.test.mjs`; create/extend `scripts/verify-project-continuity.ps1`.

- [ ] **Step 1: Add JSONC preservation red tests**

Synthetic fixture configs cover BOM/no-BOM, CRLF/LF, comments, trailing commas, legacy singular `plugin`, an existing plural `plugins`, strings containing the word `plugins`, an identical existing shared entry, a conflicting shared entry and unrelated provider/MCP/model/agent/permission/instruction fields. Assertions compare untouched byte ranges, not reserialized objects.

- [ ] **Step 2: Implement the lexical config editor**

Export:

```js
export function planPluginEdit(sourceBytes, {
  packageDirectory,
  approvedLegacyMirrorSha256,
})
export function removeOwnedPluginEdit(sourceBytes, receipt)
export function hashTree(root, relativeFiles)
```

The scanner recognizes JSON strings/escapes, line/block comments, nesting and trailing commas. It inserts or removes only exact top-level V2 `plugins` entries. It never resolves `{env:...}`/`{file:...}`, prints values or rewrites the singular `plugin` field. Duplicate identical entry is an idempotent no-op; a conflicting target fails. If effective-config testing proves V2 shadows the singular list, `approvedLegacyMirrorSha256` must match the canonical hash of the one existing Context-mode legacy entry before the editor mirrors that entry into V2 form. String entries remain strings; a V1 `[package, options]` tuple becomes `{ "package": package, "options": options }`. Unsupported/ambiguous forms fail without a write.

The script also exposes CLI subcommands used below: `hash-tree <directory>` prints one lowercase SHA-256, `plan <config> <package-directory>` prints only hashes/actions, and `remove <config> <receipt>` writes only when the receipt's owned entries are unique.

- [ ] **Step 3: Implement check/install/verify/rollback modes**

`install-project-continuity.ps1` accepts mutually exclusive `-Check`, `-Install`, `-Verify` and `-Rollback`. `-Install` requires both `-ExpectedConfigSha256` and `-ExpectedSourceSha256`; `-ApprovedLegacyMirrorSha256` is optional and is accepted only after the separate compatibility approval. It copies only the reviewed plugin tree to `C:\Users\Administrator\.config\opencode\shared\project-continuity\`, keeps an ACL-restricted backup/receipt under `%LOCALAPPDATA%\opencode\backups\project-continuity\<UTC-id>\`, and uses temp-file plus same-directory rename for config writes.

The receipt contains paths, timestamps, pre/post hashes, inserted-entry hash and source tree hash, never config values. Rollback restores the exact backup only when current hash equals recorded post-hash. With concurrent edits it surgically removes only the uniquely matching inserted entry; ambiguity stops without a write.

- [ ] **Step 4: Prove repository-only installer behavior**

Run all modes against temp fixture config/install roots passed through test-only parameters guarded by `EDGEOS_CONTINUITY_TEST_MODE=1`. Capture the real global config hash before/after and assert equality.

```powershell
node --test tests/project-continuity-config.test.mjs
powershell -NoProfile -File scripts/install-project-continuity.ps1 -Check
```

Expected: fixture install twice is idempotent; fixture rollback preserves a concurrent unrelated edit; real `opencode.json` hash remains unchanged.

- [ ] **Step 5: Commit installer source only**

```powershell
git add scripts/project-continuity-config.mjs scripts/install-project-continuity.ps1 scripts/verify-project-continuity.ps1 tests/project-continuity-config.test.mjs
git commit -m "feat: add guarded shared continuity installer"
```

## Task 8: Prove effective config and native Context-mode isolation in fixtures

**Files:** Create `tests/context-mode-isolation.test.mjs`; extend `scripts/verify-project-continuity.ps1` and `tests/project-continuity-plugin.test.mjs`.

- [ ] **Step 1: Add a direct MCP stdio client**

Spawn `context-mode server --agent opencode` with each fixture root as `cwd`. Send MCP `initialize`, `notifications/initialized`, then `tools/call` for `ctx_index`, `ctx_search` and exact-source `ctx_purge`. Use unique source labels; do not purge a project/session database.

- [ ] **Step 2: Add V08 sentinel assertions**

Create same-name independent Git roots A/B and one linked worktree A2. Index distinct sentinels. A/B worktree/project searches must not see each other. A2 worktree scope must not appear current in A, while deliberate `scope: "project"` in A may retrieve A2 history. Run concurrent calls and clean only the exact fixture source labels.

- [ ] **Step 3: Add an isolated OpenCode V2 effective-config harness**

Launch `opencode serve --hostname 127.0.0.1 --port <reserved-port>` with fixture-only `OPENCODE_CONFIG_DIR`, then query with:

```powershell
opencode --server $serverUrl api config.get --param "location.directory=$fixtureRoot"
opencode --server $serverUrl api plugin.list --param "location.directory=$fixtureRoot"
```

Capture responses in memory and print only config document hashes plus plugin IDs/states. Test global/project ordering, local owner activation, singular `plugin` plus plural `plugins`, reload and both hook orders. Do not call provider/session generation endpoints.

- [ ] **Step 4: Treat singular/plural shadowing as a hard result**

Expected acceptance is that the fixture legacy plugin, Context-mode equivalent and shared plugin remain active. If installed V2 behavior shadows the legacy entry, write a sanitized compatibility result and fail the test. The future install may proceed only after the user approves the minimal adjustment: mirror the existing Context-mode package/options into the V2 `plugins` list while leaving the singular source field untouched, then add the shared entry. Do not apply that adjustment during fixture implementation.

- [ ] **Step 5: Run V07/V08 fixture proofs**

```powershell
node --test tests/context-mode-isolation.test.mjs tests/project-continuity-plugin.test.mjs tests/project-continuity-config.test.mjs
context-mode doctor --agents opencode
```

Expected: sentinel isolation passes and every doctor row remains PASS. A compatibility-shadow result is an explicit blocker, not a reason to change real config.

- [ ] **Step 6: Commit integration fixtures**

```powershell
git add scripts/verify-project-continuity.ps1 tests/context-mode-isolation.test.mjs tests/project-continuity-plugin.test.mjs
git commit -m "test: prove config and context isolation"
```

## Task 9: Run V01–V12 and prepare the installation review packet

**Files:** Modify `.github/workflows/checks.yml` and `tests/context-config-check.mjs`; no governance/tracker edits in this subtask.

- [ ] **Step 1: Extend non-deploying CI**

Add syntax checks for every new `.mjs`/`.py`/`.ps1` file and run the Node fixture suites that do not require global installation. Python CI parses the verifier and fixture test; native Graphify integration remains a pinned local gate using the verified installed interpreter, not an unpinned CI download.

- [ ] **Step 2: Run the focused matrix**

```powershell
node --test tests/project-continuity-root.test.mjs tests/project-continuity-snapshot.test.mjs tests/project-continuity-plugin.test.mjs tests/project-continuity-config.test.mjs tests/context-mode-isolation.test.mjs tests/context-continuity.test.mjs
$python = Join-Path ((& uv tool dir).Trim()) 'graphifyy\Scripts\python.exe'
& $python -m unittest tests/test_graphify_health.py -v
node tests/context-config-check.mjs
powershell -NoProfile -File scripts/refresh-graph.ps1 -Check
powershell -NoProfile -File scripts/install-project-continuity.ps1 -Check
context-mode doctor --agents opencode
```

Expected: V01–V11 fixture rows pass or the singular/plural compatibility row blocks explicitly; no global config/plugin bytes change.

- [ ] **Step 3: Run the complete existing non-deploying workflow**

Run every command in `.github/workflows/checks.yml`, including adaptive/data checks, isolated publisher fixtures, cloud coverage and Python parse-only checks. Then run:

```powershell
git diff --check
git diff --exit-code HEAD~1 -- index.html css js data charts publish-here-now.mjs
```

Use the implementation branch base SHA rather than `HEAD~1` when CTX-02 spans multiple commits. Expected: all checks pass and the runtime/data/publisher boundary has no CTX-02 diff.

- [ ] **Step 4: Self-review the implementation against the spec**

Verify every V01–V13 row maps to a runnable command below, all path limits are enforced, no provider call exists, and no code automatically indexes/builds another project. Preserve failures and unknowns in the review packet.

- [ ] **Step 5: Commit CI integration and stop before installation**

```powershell
git add .github/workflows/checks.yml tests/context-config-check.mjs
git commit -m "test: gate shared continuity implementation"
```

Push/CI/merge and issue/governance updates are coordinated by the main agent. Do not install globally as a side effect of completing repository implementation.

## Hard gate before Task 10

Present the exact-source commit, V01–V12 results, global config filename/hash only, source tree hash, singular/plural compatibility outcome, unchanged runtime hashes and rollback proof. Wait for explicit global-installation authorization. If Context-mode would be shadowed, also wait for approval of the exact mirrored V2 compatibility entry. No implicit authorization comes from approving this plan or repository code.

## Task 10: Install once, only after explicit global authorization

**Files outside repository:** fixed shared plugin directory, ACL-restricted backup/receipt and the existing user-global OpenCode config. No project files change in this task.

- [ ] **Step 1: Recheck exact source and current config**

```powershell
$config = Join-Path $HOME '.config\opencode\opencode.json'
$configHash = (Get-FileHash -LiteralPath $config -Algorithm SHA256).Hash.ToLowerInvariant()
$sourceHash = (node scripts/project-continuity-config.mjs hash-tree plugins/project-continuity).Trim()
context-mode doctor --agents opencode
powershell -NoProfile -File scripts/install-project-continuity.ps1 -Check
```

Expected: reviewed source hash, fresh config hash, every doctor row PASS, safe target paths and no output containing config values.

- [ ] **Step 2: Install with optimistic concurrency guards**

```powershell
powershell -NoProfile -File scripts/install-project-continuity.ps1 -Install -ExpectedConfigSha256 $configHash -ExpectedSourceSha256 $sourceHash
```

Expected: one copied source tree and one V2 shared registration; legacy singular `plugin` bytes and every unrelated setting remain unchanged. Any hash drift aborts before writing.

If the approved compatibility packet contains a Context-mode mirror hash, use the same command with `-ApprovedLegacyMirrorSha256 $legacyMirrorHash`. The receipt must identify whether the mirror was added so rollback removes only installer-owned plural entries and never the singular source field.

- [ ] **Step 3: Verify live reload without restart/provider traffic**

Poll `plugin.list` for ID `project.continuity` at two safe fixture locations and EdgeOS. Confirm Context-mode and `edgeos.context-continuity` remain active where expected. Use `opencode reload` only if the normal watched reload does not settle; do not run `opencode service restart`.

- [ ] **Step 4: Run installer a second time**

Repeat `-Install` with the current expected hashes. Expected: explicit idempotent no-op, no duplicate config entry and unchanged installed tree/config hashes.

## Task 11: Run the installed V01–V13 acceptance matrix

- [ ] **Step 1: Re-run V01–V07 through the installed package**

Use `scripts/verify-project-continuity.ps1 -InstalledMatrix`. Expected: unsafe roots disabled without discovery; same-name roots/worktrees isolated; limits/deadlines pass; one EdgeOS snapshot in both hook orders; effective config and rollback fixture pass.

- [ ] **Step 2: Re-run V08 with current doctor and sentinels**

```powershell
context-mode doctor --agents opencode
node --test tests/context-mode-isolation.test.mjs
```

Expected: all doctor rows PASS, hook round-trip/double-fire pass, and no cross-project/worktree sentinel leakage.

- [ ] **Step 3: Re-run V09–V11 on verified graph copies and current EdgeOS**

```powershell
$python = Join-Path ((& uv tool dir).Trim()) 'graphifyy\Scripts\python.exe'
& $python -m unittest tests/test_graphify_health.py -v
powershell -NoProfile -File scripts/refresh-graph.ps1 -VerifyOnly
```

Expected: real integrity errors remain failures; reviewed loops/parallel records remain information; stale/mismatch remains unknown; consumer and round-trip full-record comparisons pass. Run an actual EdgeOS refresh only when the source-inventory change is reviewed and deletion acknowledgements, if any, are exact.

- [ ] **Step 4: Run V12 exact-source CI and no-publication boundary**

Require the complete non-deploying workflow on the exact commit and unchanged runtime/data hashes. Do not publish.

- [ ] **Step 5: Complete V13 without an agent-generated provider probe**

First prove active plugin ID, per-session root selection and one injection through the fake/no-model integration harness. After the exposed AgentRouter key is confirmed rotated, ask the user to open fresh chats in two projects and confirm automatic project-correct snapshots without a trigger phrase. Until that user test, V13 remains pending and CTX-02 remains open.

- [ ] **Step 6: Roll back immediately on any installed failure**

Run `install-project-continuity.ps1 -Rollback` with the receipt. Verify Context-mode doctor and EdgeOS local continuity again. If concurrent config edits make surgical removal ambiguous, stop with the config untouched and report the receipt/entry hash; never restore an old whole-file backup over newer user edits.

## Task 12: Handoff without governance collisions

The executing worker returns a sanitized packet containing Outcome, Files, Verification, Blocker / uncertainty and Next gate. Include exact commit/test hashes, V01–V13 status, install/rollback receipt hashes and config/source fingerprints; exclude config values, credentials, raw account data and provider logs.

The main agent owns issue #39, `docs/PROJECT-STATE.md`, backlog/changelog/architecture/integration/index updates and any committed evidence. CTX-02 remains `status:awaiting-user-verification` until the user's post-rotation fresh-chat test passes. This tooling batch never republishes unchanged site assets.

## Runnable acceptance map

| ID | Owning tasks | Runnable proof and expected result |
| --- | --- | --- |
| V01 | 2, 11 | `node --test --test-name-pattern="unsafe|escape" tests/project-continuity-root.test.mjs`; all forbidden roots reject before discovery/write/index. |
| V02 | 2, 3, 11 | Root/snapshot same-name Git fixtures; each reports its own HEAD/files/state, creates no setup file, and honors opt-out. |
| V03 | 2, 3, 11 | Non-Git manifest tests; default disabled, contained explicit manifest works, malformed/unsafe fails visibly. |
| V04 | 2, 4, 11 | Root/plugin concurrent-session, move, nested-repo and worktree cases; no cross-root result/promise reuse. |
| V05 | 3, 11 | Snapshot limit/freshness cases; next request sees edit/commit/delete/tool activity, 80/32 KiB/8 MiB/8 KiB/5 s limits hold. |
| V06 | 4, 11 | Plugin owner-order/reload tests; exactly one EdgeOS snapshot and accepted local fields/hook behavior remain. |
| V07 | 7, 8, 10, 11 | JSONC/effective-config/install-twice/rollback tests; Context-mode and unrelated settings remain, concurrent edits survive. |
| V08 | 8, 11 | `context-mode doctor --agents opencode` plus direct MCP sentinels; doctor/hook/double-fire and native project/worktree isolation pass. |
| V09 | 5, 11 | Python classification cases; failures/information/unknown remain distinct and source/hash-bound. |
| V10 | 5, 11 | Native consumer fixture; query/path/impact complete node/edge multisets have zero missing/unexpected records. |
| V11 | 6, 11 | Python lifecycle matrix; deterministic extract, no-op, changed file, accounted deletion and forced rollback preserve expected full records/bytes. |
| V12 | 9, 11 | Exact-source non-deploying CI, runtime/data diff boundary and no publication all pass. |
| V13 | 4, 11 | No-model active/root/one-injection proof passes; post-key-rotation user fresh-chat verification completes acceptance. |

Any failed, timed-out or unrun row remains explicit and blocks installation acceptance.

## Plan self-review checklist

- Spec coverage: root/session safety, metadata-only defaults, custom manifest, one owner, Context-mode isolation, lossless graph health, staged refresh, V1/V2 config preservation, rollback and V01–V13 all map to tasks above.
- Type consistency: event root always comes from `Session.Info.location.directory`; root results, manifest fields, snapshot fields and health schema names are used consistently.
- Privacy: no config value, credential, raw private data, proprietary source or provider response is printed/indexed/copied into evidence.
- Placeholder scan command (expected no matches):

```powershell
rg -n "T[B]D|T[O]DO|fill[ -]in|implement[ ]later|similar[ ]to[ ]Task" docs/superpowers/plans/2026-11-11-project-isolated-shared-continuity.md
```

- Scope: this plan is the only file created by the planning task; code, global config, graph, tests, governance, issues, runtime and deployment remain unchanged.

**OpenCode — EdgeOS implementation agent**
