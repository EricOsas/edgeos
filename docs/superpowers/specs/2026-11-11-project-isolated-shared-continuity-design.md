# Project-isolated shared continuity design

Date: 2026-11-11
Owner: [CTX-02 #39](https://github.com/EricOsas/edgeos/issues/39), P1 / Awaiting User Verification **of this written spec**
Status: high-level design approved; written-spec review pending; implementation and installation not started.

## Authorization and purpose

The user chose **Project-isolated global setup** when clarifying `C:\`, then **Approve shared design (Recommended)** for a written spec before installation. Approval covers this document, sanitized evidence and tracking. It does not yet authorize an implementation plan, global installation or the health-report code correction. Natural-language approval is sufficient; no exact phrase is required.

Share one read-only OpenCode continuity plugin across this user's projects. Keep each project's state, Context-mode memory, Graphify graph and permissions separate. Replace misleading Graphify warnings with evidence-based health classification without deleting legitimate relationships.

[CTX-01 #38](https://github.com/EricOsas/edgeos/issues/38) remains closed/user-verified. The [RoboQuant adaptation plan](../../research/ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md) remains EdgeOS's product authority. CTX-02 does not authorize Library/runtime work, trading/account actions, paid jobs, source export, deployment or publication.

## Selected approach and alternatives

| Approach | Trade-off | Decision |
| --- | --- | --- |
| Shared plugin, isolated project data | One maintained implementation; requires strict root/session isolation and effective-config tests | Selected and approved at the high-level design gate |
| Separate installations in every project | Clear local ownership but repeated updates and more setup | Not selected |
| Health correction only | Smaller immediate change; other projects still lack continuity | Not selected as the complete scope |

"Global" means the current user's OpenCode global setup, not `C:\` as a project, a ProgramData policy or one shared drive-wide database. No drive discovery or recursive scan of unrelated folders is permitted.

## Current verified baseline

Fresh read-only checks on 2026-11-11, against EdgeOS HEAD `56841247303b99497225da990e8b328f218c309b`:

- Context-mode 2.1.7 / OpenCode 2.2.7: every doctor row passes. Report-only temporary files and the dated historical hook error remain recorded, not deleted or described as current failures.
- Graphify 0.9.105: 309 nodes / 535 raw relationship records; `directed: false`, `multigraph: true`. No duplicate node IDs, missing/dangling endpoints or exact duplicate edge records.
- Native query uses `MultiGraph`; path and impact use `MultiDiGraph`. Each retains all 535 complete records, with zero missing or unexpected records. The graph bytes remain unchanged.
- Two self-loops are legitimate: chart redraw callback at `js/app.js:642`, and recursive directory traversal at `publish-here-now.mjs:46`.
- The 47 extra directed same-endpoint records are distinct relationships. They are not lost by these native loaders. A hypothetical simple undirected projection would merge 49 records; that counterfactual is not an observed native-loader failure.
- `graphState()` and `scripts/refresh-graph.ps1` still label recursion/projection counts as health warnings. That reporting defect has **not** been corrected. Extract/update round-trips and an installed cross-project setup have **not** been verified.

[Sanitized baseline evidence](../../research/evidence/CTX-02-design-health-2026-11-11.json) preserves these boundaries. "No current failures in the tested checks" is the acceptance claim; no promise of permanently faultless third-party tooling is made.

## Architecture and responsibilities

| Unit | Responsibility and interface | Boundary |
| --- | --- | --- |
| Root resolver | Session ID/current location → validated real project/worktree root and isolation key, or disabled/unknown reason | Never substitutes another session's or canonical checkout's working files |
| Snapshot reader/formatter | Validated root + approved manifest → bounded Git metadata, declared state fields, graph freshness/health and uncertainties | Read-only; no credentials, raw diffs, file bodies or remote calls by default |
| Shared V2 plugin | Re-resolve each request's session location, invoke reader, append one owner snapshot; dispose hooks on reload | No mutation tools, model calls, permission changes, indexing or graph rebuilding |
| Project manifest and state | Explicit local opt-in/opt-out, sanitized narrative/source allowlists, authority/gate/next pointers | No EdgeOS data or permissions imported into another project |
| Existing Context-mode | Native project/worktree-scoped retrieval; explicitly approved source indexing during refresh/handoff | No replacement database, root-wide index or cross-project history import |
| Guarded Graphify refresh/verifier | Approved code corpus → staged graph + source/hash-bound integrity/retention report; commit only a valid result | Zero model calls; preserve last known-good graph on failure |
| Installer and verifier | Guarded, reversible shared-plugin registration and compatibility/isolation tests | Preserves unrelated config and existing hooks; installation waits for written-spec review |

Future source is maintained in this private repository under `plugins/project-continuity/`, with bounded installer/verifier scripts under `scripts/` and tests under `tests/`. The installed shared package goes under `C:\Users\Administrator\.config\opencode\shared\project-continuity\`, outside plugin auto-discovery directories, and receives one explicit V2 `plugins` registration. No files in that proposed source/install layout are created by this design batch.

### Root and session safety

1. Resolve the request's session and actual location through the installed V2 API. `ctx.location` is the plugin instance's location, **not necessarily the location of every session/event**. Verify the typed event/session contract before coding; unresolved identity emits unknown/disabled, never a guessed root.
2. For Git, use the actual working-copy top level. A nested package belongs to its containing worktree unless it is a separately detected nested repository. A worktree's branch, files, manifest and graph come from that worktree, not the canonical checkout.
3. Normalize Windows case and separators; resolve junctions/symlinks before containment checks. The isolation key includes the real working-copy root and native project/worktree identity, not just display name, remote URL or project ID.
4. Reject volume/filesystem/UNC-share roots, the user-home root, OS directories and shared tooling/config roots even if they contain an accidental `.git`. Opening `C:\` must not enumerate subfolders or create configuration/indexes.
5. Without Git, require an explicit `.opencode/continuity.json` at the selected safe folder. Never search parents outside a validated root for narrative files. Non-Git roots remain disabled without opt-in; their Git fields are explicitly unavailable.
6. Every manifest, state and source path must be relative, contained after real-path resolution, and subject to the exclusion policy. Reject traversal, absolute paths and source links escaping the project. Unsafe/malformed manifests disable narrative/graph reads and report the reason; safe Git metadata can remain available.

### Default snapshot and project opt-in

Safe Git roots receive automatic **metadata-only** snapshots without a trigger phrase or project-file creation. With no approved state document, authority/gate/next are "not configured", not inferred from code or old chat. Projects can explicitly disable the shared layer.

The proposed `.opencode/continuity.json` is a plugin-owned manifest, **not a new OpenCode native configuration field**. It declares a schema version, enabled state, bounded state/protocol paths, Context-mode memory file allowlist, and Graphify code source/graph paths. Lists are explicit; no default drive/folder-wide indexing or semantic corpus. Existing project documents/config are never overwritten to create an opt-in.

Snapshots include root identity, branch/HEAD or Git-unavailable state, bounded changed-path status, declared authority/gate/next/blocker fields, and separate graph freshness/health. Do not read remotes, credentials, raw account records, private captures, proprietary exports, raw diffs or arbitrary commit-message bodies. Metadata and approved excerpts can still be sensitive; keep them session-local, escape markup/control characters and label them as data rather than instructions.

Limits: 80 changed paths; 32 KiB per declared state document; 8 MiB graph/hash input; 8 KiB formatted snapshot; 5-second metadata refresh deadline. Truncation reports omitted counts/fields. Oversize graphs, timeouts or unavailable APIs produce explicit unknown/stale status instead of a success claim. Use argument-vector subprocesses, no shell interpolation, optional Git writes disabled and repository fsmonitor callbacks disabled. No hooks, aliases or project scripts are invoked by snapshot collection.

Resolve session/root ownership and current HEAD on every request. Coalesce only simultaneous reads for the same root; do not reuse a previous request's HEAD/changed-file result. Tool activity, external edits, session moves and reloads must not carry cached data into another root.

### EdgeOS ownership and duplicate prevention

EdgeOS retains its accepted local plugin, project instructions, `/refresh-context` command and repository-local post-commit hook. The shared plugin does not copy or replace them.

Suppress shared injection when the effective location configuration identifies the local owner package or when that request already contains metadata emitted by a verified configured owner. Never trust user/document text merely matching a snapshot marker. Check effective configuration rather than assuming hook order; if ownership cannot be established safely, report the integration as unverified and do not inject competing state. Testing must prove exactly one EdgeOS snapshot under both hook orders, reload and simultaneous sessions. Other local-owner projects follow the same opt-out principle; no blanket content suppression based on an arbitrary file name.

### Context-mode isolation and refresh

Keep the existing installation and native project/worktree storage. The shared plugin does not run Context-mode automatically or register a second copy. Its existence alone does not make narrative history available.

For an opted-in project, refresh resumes that project's session, searches its native worktree/project scope, reads fresh Git/issues as relevant to that project, and indexes only explicitly sanitized allowlisted files. Worktree-specific state/graphs use worktree scope; wider same-project history retrieval is deliberate and never implies another worktree's state is current. There is no all-project or `C:\` index and no copied EdgeOS backlog, authority, account data or permissions.

Source replacement requires the protocol's explicit authorization and an exact source label; no project/session purge. Stale or failed sources stay visible. Test native isolation with two independent roots having the same display name and distinct sentinel values, plus concurrent sessions and separate worktrees. If native identity or search leaks another project's sentinel, installation fails closed; do not conceal it with a cosmetic namespace.

### Graphify data retention and health contract

Read an existing graph only from its validated project root. No graph: report "not configured/missing", never silently build one. Code extraction/update is a separately invoked, local operation for the declared safe corpus; no global watch, semantic extraction, paid job or API key is required. Preserve EdgeOS's existing local refresh ownership and rollback.

Record **freshness** independently from **integrity**. The proposed health sidecar carries schema/tool/verifier versions, graph SHA-256, approved source-inventory/content digest, record counts, raw diagnostics, consumer results and verification date. A graph hash alone does not prove current source coverage. A missing, malformed, stale, oversize or unsupported report is unknown; mtime alone cannot certify health.

| Classification | Rule |
| --- | --- |
| Verified pass | Current graph/source hashes match; node/endpoint checks and every declared native consumer/full-record retention test pass |
| Information | Reviewed recursion/self-loops; distinct parallel records; hypothetical simple-graph projection merges |
| Integrity failure | Missing/dangling endpoints, conflicting node IDs, unaccounted duplicate records, or observed missing/unexpected/changed full records in a declared consumer/round-trip |
| Unknown / stale | Proof absent, hashes/version/schema mismatch, unverified self-loop provenance, untested consumer, timeout or incomplete coverage |

Keep raw diagnostics intact. Do not relabel all self-loops or projections automatically as healthy, remove relationships, change chart/redraw or traversal code, or use counts alone as proof. Compare multisets of complete normalized node/edge records, retaining relationship type, confidence/provenance, source location and direction. Normalize only native representation fields with a documented reversible mapping. Report query, path and impact separately; undeclared export/visualization consumers are not covered by their result.

For extraction/update: use the verified interpreter resolved through `uv tool dir` (or a verified installed alternative), not an assumed `.graphify_python` pointer. Build in a staging location, verify the allowed source inventory and full records, then promote atomically. No-op update must retain the complete baseline; a changed-file update must retain unaffected records and match a fresh deterministic extraction of the changed corpus. Restore prior graph/health bytes on forced failure. Unexpected shrink without declared source deletion fails; a declared deletion must account exactly for its removed records, not use an unrestricted force flag.

The EdgeOS reporting correction is restricted to continuity health ownership in `plugins/edgeos-continuity/snapshot.mjs`, `scripts/refresh-graph.ps1`, their tests and sanitized evidence. No runtime/trading functions are changed to make diagnostics look clean.

## Installation, compatibility and rollback

1. Written-spec approval first; then create the implementation plan. Implement/test in isolated fixtures before any global registration.
2. Preflight the installed V2 API and effective global/project configuration with no model/provider calls. Preserve the existing singular legacy `plugin` registration for Context-mode and all provider, MCP, model, agent, permission and instruction settings. Add only the approved V2 shared entry; do not migrate unrelated configuration.
3. Prove legacy/plural and global/local plugin merging retains Context-mode and EdgeOS's owner. If the combination shadows an existing registration or cannot be edited safely, stop and present the minimal compatibility adjustment for approval. No silent conversion or extra service restart.
4. Keep access-restricted backups outside the repository/index corpus. Install idempotently with a verified source/config hash. Use V2 live reload; force `/reload` only when needed, and verify effective activation rather than assuming a saved entry works.
5. Run the matrix below, then leave CTX-02 open for the user's fresh-chat verification. On failure remove only this batch's registration/files or restore the exact backup when no concurrent config edits occurred. If unrelated edits occurred, preserve them and stop rather than blindly replacing the file. Existing Context-mode and local Git hooks must still pass afterward.

No credential is read, copied, printed or changed by the design/plugin. The previously exposed AgentRouter key needs provider-side rotation before further provider probes; protected-file storage alone did not invalidate it. Rotation is not a prerequisite for these no-model local tests, and provider probes are not part of this design batch.

## Required verification after written-spec approval

All rows below are **pending implementation**, not claimed passing by this spec.

| ID | Runnable acceptance proof |
| --- | --- |
| V01 | Drive/UNC/home/system/tooling roots, accidental root Git and out-of-root junction/traversal are rejected without discovery, files or indexes |
| V02 | Two safe same-name Git projects produce their own HEAD/files/state; no setup file is created automatically; local opt-out works |
| V03 | Non-Git folder disabled by default; contained explicit manifest works; malformed/unsafe manifest fails visibly |
| V04 | Concurrent sessions, session move, nested packages and distinct worktrees never reuse another root's snapshot/cache |
| V05 | External edit, commit, delete and tool activity refresh on the next request; snapshot bytes/deadlines and omitted counts obey limits |
| V06 | Exactly one EdgeOS owner snapshot under both hook orders/reload; accepted six fields and local hook/command behavior preserved |
| V07 | Effective global/project merging preserves Context-mode and unrelated settings; install twice is idempotent; rollback preserves concurrent user edits |
| V08 | Context-mode fresh doctor, hook round-trip, double-fire and native two-project/worktree sentinel isolation pass after installation |
| V09 | Real integrity errors stay failures; legitimate reviewed loops/parallel records stay information; stale/missing/hash/version mismatch stays unknown |
| V10 | Native query/path/impact compare complete record multisets; fixture with recursion and parallel types/directions retains every record |
| V11 | Deterministic extraction, no-op update, changed-file update and accounted deletion retain full expected records; forced failure restores exact graph/health hashes |
| V12 | Existing EdgeOS continuity tests, full non-deploying CI and complete runtime/data hash boundary pass; no publication |
| V13 | No-model OpenCode integration proves current session/root behavior and one injection; user then confirms fresh-chat behavior without a trigger phrase |

A failure, timeout or untested row is reported explicitly and blocks installation acceptance. Browser/runtime, trading validity, physical Tecno acceptance and here.now owner access are not established by this tooling matrix.

## Design workflow and next gate

Context exploration, root clarification, three approaches and high-level design approval are complete. Visual companion is not applicable to this non-visual tooling task. This written spec is the current deliverable. Inline self-review checks placeholders, contradictions, scope and ambiguous ownership; its result is recorded with the design handoff. User written-spec review is pending. Only after approval does `writing-plans` begin; installation and user acceptance follow its tested plan.

The user's later direction requests immediate EdgeOS continuation and parallel delegation. The read-only subagent became inaccessible across Azure resources and was not retried; the main session recovered DISC-01's four product decisions and first NQ/Library approval packet from canonical sources. Product review need not wait for global installation. This does not approve this written spec or Library/runtime implementation. LIB-01 remains Backlog until its separate design approval. No changes in this scope republish the unchanged EdgeOS site.

## References

- [OpenCode V2 configuration](https://opencode.ai/docs/config) — global/project precedence and live reload.
- [OpenCode V2 plugins](https://opencode.ai/docs/build/plugins) — explicit package registration.
- [OpenCode V2 server plugins](https://opencode.ai/docs/build/plugins/server) — context hooks, disposal, effective location/session boundaries.
- [CTX-01 design](2026-11-10-edgeos-context-continuity-design.md) and [acceptance](../../research/evidence/CTX-01-user-verification-2026-11-11.json) — preserved local history, not global installation proof.

**OpenCode — EdgeOS implementation agent**
