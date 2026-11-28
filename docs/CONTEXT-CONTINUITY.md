# EdgeOS context continuity protocol

## Admin chat relay — owner-directed 2026-11-27

Use this workflow only on the owner-authorized admin conversation; the historical manual-relay rules below still apply otherwise. An admin recommendation is not owner authorization. An owner who requires a live URL for validation does not accept a local candidate by asking for a release. Keep push, CI, deployment and owner acceptance distinct.

1. **Resolve the tab, not the coordinates.** Call `preview_status`, match the exact saved `https://chatgpt.com/c/…` URL and title, and use that returned `tabId` on every call. Never write to a human-controlled tab; use a separate automation-owned tab/profile when necessary. Read the newest reply after the last sent marker; do not treat a composer draft or thought-status message as the reply.
2. **Prepare and verify one draft.** For ChatGPT use the visible, unique `main form [aria-label="Ask ChatGPT"][contenteditable="true"], main form #prompt-textarea`, not an assumed `textarea` or stale snapshot ref. `preview_type` by role is usable only if readback matches; if it returns no text or races the renderer, use one guarded `preview_evaluate`: check `location.origin` and `pathname`, reject invisible/inert/multiple matches and any nonempty draft other than the exact message, call `box.focus()`, require `document.activeElement === box`, then `document.execCommand('insertText', false, message)`. Read `box.value ?? box.innerText`; allow only whitespace normalization. If the verified draft is already there, do not insert again. Do not clear the composer's contents to recover from a missing locator.
3. **Submit only from that composer.** On the next call confirm the exact draft and a unique enabled, visible `box.closest('form').querySelector('button[type="submit"][aria-label="Send"]')`. Use its current semantic locator, or `.click()` on that exact verified node when the preview action races. Use one unique first-line marker per report. Verify a rendered user turn with that marker and an empty composer; check delivery before any retry. If busy or ambiguous, inspect again rather than clicking twice. The preview role-selector syntax here does not accept `[exact=true]`.
4. **Context-full rollover.** A generic “may lose track” warning alone is not a send failure. When the service actually rejects more context or the owner explicitly requests a rollover, save the previous URL, latest decision, active issues, exact source/CI/release and blockers from Git and this handoff; keep all account secrets/raw data out. From a separate automation-owned copy of the old tab, find the single visible control whose accessible name/title is exactly `New chat` after a fresh snapshot. Click current `role=button[name='New chat']` (or the inspected link/ref); Exclude hidden/inert, off-viewport and occluded duplicates: the candidate center must be in the viewport and `elementFromPoint` there must hit that control or a descendant. If necessary, evaluate `.click()` only after this leaves one enabled `button` or `a` with that exact name on the verified origin. Verify the old `/c/…` route is no longer active and a unique empty composer is visible before sending the signed continuation, then record the new `/c/…` after its first confirmed send. Do not archive, delete, or overwrite the old conversation.

If the site or preview changes either control, stop on ambiguity and report the actual tool error. This workflow adds no integration, credential access, or background posting.

## Current product release — 2026-11-28

The floating composer and locked Hybrid typeface are **Published / Awaiting Owner Verification** at runtime source `18e01b82eb6d549b08df958b67e12525c0bd6402`, here.now `01M8HHF5J3EZ203ST8M18CB6EC` and Worker `29e02ce2-2fae-49a1-9c45-dabd450aabe1`. Exact CI is [46167372123](https://github.com/EricOsas/edgeos/actions/runs/46167372123); [release evidence](DEPLOYMENT.md#2026-11-28--floating-composer-inner-hairline-and-locked-hybrid-18e01b8). The temporary typeface card is gone; Public Sans and Source Serif 4 are fixed. The composer has a 50%/20% inset hairline, transparent surround, opaque surface, 18/22px transcript gap and 8px phone navigation gap. No backend, credential, allowance or account-data bytes are included. The Myfxbook gate below is unchanged; #31 stays open.

## Current gate — 2026-11-21: Free plan verified; staging boundary only, owner OAuth next

Read [PROJECT-STATE](PROJECT-STATE.md) and [staging proof](research/evidence/MYFXBOOK-FREE-STAGING-2026-11-21.json). Actual selected Workers/D1 Free plan is verified; dedicated empty D1 and closed staging Worker are provisioned/deployed. Health/private-denial proof is not authenticated Myfxbook connectivity, monitoring, CPU/D1 row measurement, CI or acceptance. GitHub staging OAuth app registration is complete (4040723); actual OAuth flow, user authorization and client-secret installation are not. Next is direct staging Worker secret setup, thin owner-authenticated credential entry, then real same-invocation provider proof. Production Worker/site, disabled preview, untracked proposal and zero-spend ceiling remain unchanged. Do not restart architecture questions or unrelated work.

## Current gate — 2026-11-20: Myfxbook Free-only; direct Cloudflare sign-in needed (historical blocker resolved above)

Latest user instruction authorizes separate Myfxbook Workers Free + D1 Free staging implementation and delegates secure defaults, with ZERO spend and no production deployment. Read [PROJECT-STATE](PROJECT-STATE.md), [DECISIONS](DECISIONS.md) and the [requirement register](requirements/REQUIREMENT-REGISTER.md). Earlier Paid/VPS proposals are superseded, not silently approved. Sign reports **DeepAI**; only OpenCode uses OpenCode.

Current branch `feat/myfxbook-free-backend` starts at fetched main `55562e7`; preview branch remains `24b56b4` and disabled. Original untracked proposal hash stays unchanged; never stage it with unrelated work. Actual account plan is unverified because Cloudflare browser is at Sign in and local auth is absent. No provisioning/connector test until the selected account's Workers/D1 Free status is verified. Production Worker/site remain untouched. No Portfolio-Research/engine/unrelated feature until Myfxbook works and is accepted; retain independent research architecture and all remaining roadmap/UI requirements.

## Current Gate — 2026-11-19: PRIV-01 containment live; Myfxbook architecture gate (historical; current approval above supersedes)

Account observations are private and containment is now live on both origins. Source `870d752` merged as `58ef33d` (PR #41); here.now version `01M7SDW75A9S0WEH8BBYK3AN6F` carries 28 assets with `data/accounts.json` withdrawn, and the merge-triggered Worker deploy returns 404 on every probed account path. Accounts shows an honest unavailable state at both origins. [Containment record](research/PRIV-01-CONTAINMENT-2026-11-18.md) and [sanitized evidence](research/evidence/PRIV-01-containment-2026-11-18.json).

Residual: no here.now cache purge exists, so a copy cached before the release may persist until `max-age=3600` plus `stale-while-revalidate=86400` elapse, and downloaded copies cannot be recalled. PRIV-01 #40 stays open for user acceptance. Never read, print or commit account payloads; HTTP checks discard bodies.

Myfxbook Tasks 1–8 are blocked behind the [architecture decision gate](research/MYFXBOOK-ARCHITECTURE-DECISION-GATE-2026-11-18.md): Task 0 approved, architecture/infrastructure approval pending, code plus live-service approval pending. No hosting spend, deployment, credential storage or authenticated Myfxbook request is authorized.

## Current Gate — 2026-11-18: PRIV-01 containment pending; Myfxbook architecture gate

Account observations are private. `publish-here-now.mjs` publishes only an explicit nine-file allowlist and `.assetsignore` names only the three approved data files; both fail closed on account, export, snapshot, credential, secret, session, token, database and key paths. [Containment record](research/PRIV-01-CONTAINMENT-2026-11-18.md) and [sanitized evidence](research/evidence/PRIV-01-containment-2026-11-18.json).

Live containment is **not done**: the here.now asset and the `edgeos-ai` Worker asset both still return 200 unauthenticated. here.now needs a VPN-enabled privacy-only publish from the merged commit (no per-path access rule and no cache purge exist); the Worker needs a separately approved deploy. Never read, print or commit account payloads; HTTP checks discard bodies.

Myfxbook Tasks 1–8 are blocked behind the [architecture decision gate](research/MYFXBOOK-ARCHITECTURE-DECISION-GATE-2026-11-18.md): Task 0 approved, architecture/infrastructure approval pending, code plus live-service approval pending. No hosting spend, deployment, credential storage or authenticated Myfxbook request is authorized.


## Current Gate — 2026-11-15

D-35 `01M7G3DDV41THVAKF110TYNZSN` is published and awaits user live verification; physical Tecno acceptance remains pending. Myfxbook Task 0 is approved, so Tasks 1–8 planning may proceed while private-service/authentication/hosting/cost choices remain unresolved candidates. Existing EA Publisher sync remains active; no new authenticated connector, hosting or spend is authorized. Current snapshot has numeric `price` values, comment strings, zero non-null `magic`/`volume`; `price` semantics remain unknown. The `COARENA_API_KEY` secret is valid; Coarena free tier rejects the paid models still on the allowlist with `402 payment_required`, corrected in source and pending Worker redeploy. See [PROJECT-STATE](PROJECT-STATE.md) and [Master Ledger](USER-REPORT-AND-FIX-LEDGER.md).

## Governance Audit & Ledger Restoration — 2026-11-15

[Master User Report and Fix Ledger](USER-REPORT-AND-FIX-LEDGER.md) is the primary audit ledger for user observations, defects, verification states, and acceptance status.

### Recovery Protocol for New Sessions
1. Read `AGENTS.md`, `docs/PROJECT-STATE.md`, `docs/CONTEXT-CONTINUITY.md`, and `docs/USER-REPORT-AND-FIX-LEDGER.md`.
2. Run `ctx_resume` and project-scoped `ctx_search` for active issue numbers or report IDs.
3. Read `git status --short --branch` and `git log --oneline -10`.
4. Inspect canonical GitHub Issues via `gh issue view <id>` before making status claims.
5. Respect active policies: VPN readiness was confirmed for D-35 publication only; unrelated releases require fresh base and standard release gates. Complex UI redesigns require prior design spec approval.

## Latest correction and approval — 2026-11-11 (historical context)

[User feedback](research/evidence/USER-CORRECTIONS-2026-11-11.json) restores full visible **Strategy Library** through the approved wider-slot/shared 10–12px scale, preserving five-item/More navigation. The bounded correction is in progress; D-33 release proof remains historical and is not physical/user acceptance. Myfxbook's first-slice design is approved with the primary five-minute EA Publisher path, optional investor-password-dependent MT5 native path and no EdgeOS broker-password custody. Bounded planning/private-service/code gates follow; no authenticated account connection or hosting is authorized.

CTX-02 Tasks 1–9 are approved **only for a separate session**; the main EdgeOS product session supplies the prompt but must not execute or delegate CTX work. A separate worktree avoids product/shared-governance collisions. Global installation and provider/key-rotation gates remain separate. Routine project continuity reads do not authorize CTX implementation, and the unresolved D5 timing failure must not become a product-work detour. Earlier pending-approval wording below remains dated history.

## Session start and resume

1. Read `AGENTS.md` and `docs/PROJECT-STATE.md`.
2. Run `ctx_resume`; absence of session rows is not an error.
3. Run project-scoped `ctx_search` for the active issue, current gate, relevant files, prior decisions and open errors.
4. Read fresh Git status and relevant GitHub Issues before status claims.
5. Query an existing Graphify graph first for structural ownership questions; refresh it when marked stale.

Continuity loads automatically in this project: instructions and the live snapshot do not depend on the opening message matching a trigger phrase. AgentRouter can still block individual requests. This provider-tested two-step bootstrap is a known-working fallback, not a mandatory command sequence:

1. `Continue EdgeOS. Reply exactly OK; do not call tools.`
2. After `OK`: `Using only the already injected edgeos-live-state, summarize Authority, HEAD, Files, Graphify, Gate, and Next. Do not call tools.`

## Azure cross-resource recovery

When a session or child item reports that it was created under a different Azure OpenAI resource, stop retrying that item. Start a fresh main OpenCode session in this repository and recover from `docs/PROJECT-STATE.md`, Git, GitHub Issues, Context-mode project search and Graphify. Inaccessible chat state is never canonical.

AgentRouter rejects the exact bare phrase `Resume EdgeOS` with `content-blocked`, including in an empty workspace, and can also reject bare `Continue EdgeOS` with the full project context. The first two-step prompt above succeeds on the real EdgeOS location/default model. Each instruction layer and the plugin succeeds independently; removing redundant full-plan injection keeps the fresh payload below the provider boundary. The adaptation plan remains canonical and Context-mode-indexed.

For that fallback, use this first prompt in a new project chat:

> Continue EdgeOS. Reply exactly OK; do not call tools.

After `OK`, send:

> Using only the already injected edgeos-live-state, summarize Authority, HEAD, Files, Graphify, Gate, and Next. Do not call tools.

## User verification — 2026-11-11

The user confirmed both messages succeeded and recovered the expected six fields; [CTX-01 acceptance evidence](research/evidence/CTX-01-user-verification-2026-11-11.json). The next gate is DISC-01 review, not runtime implementation. Clear natural-language confirmation of the acceptance criteria is sufficient; do not require the literal phrase `CTX-01 accepted`. Other opening wording has not been systematically provider-tested, so keep the known-working fallback available without presenting it as a continuity requirement.

## Safe Context-mode allowlist

Index only:

- root governance documents and deployment guide;
- `docs/PROJECT-STATE.md` and this protocol;
- the current continuity tooling design and its explicitly linked sanitized health/index evidence;
- the current dated research authority and sanitized evidence indexes it references;
- tracked runtime source and small sanitized runtime manifests.

Raw account data, credentials, private screenshots/browser captures, proprietary source outside this repository, temporary archives and large ignored datasets are excluded.

## Approved continuation — 2026-11-11

The NQ/Library runtime slice is now **D-33 Published / Awaiting User Verification** at `01M755E4GGRTEANSMKT4Z6J83D`, source `111a6bb925257598363a5437535659323e731a62`. [Exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/43010965018) and [sanitized release proof](research/evidence/NQ-LIBRARY-release-2026-11-11.json) establish owner/public asset equality and live 68/68 browser scenarios, not physical user acceptance. UI-14/LIB-01 remain open. Next gates are the user's live test, CTX-02 repository-code authorization and Myfxbook first-slice design review; credential custody is already settled. No global installation or Myfxbook authentication/hosting is authorized. The evidence/checkpoint handoff does not republish unchanged runtime assets. Earlier preparation and D-32 wording below is dated history.

Latest steering: [Myfxbook account/deployment linkage](research/ACCOUNT-FIRST-DIRECTION-2026-11-11.md) follows the NQ/Library release before further Library/Overview. Future in-site Python consumes uploaded OHLCV to generate research trades; actual account activity stays separate. CTX-02's plan is ready for its next authorization. [Fresh plan health](research/evidence/CTX-02-plan-health-2026-11-11.json) records current D5 timing failure and 310/535 complete native graph retention; do not repeat the earlier all-PASS baseline as current or interpret projection counts as native loss.

All five questions were answered; [approval evidence](research/evidence/REVIEW-APPROVALS-2026-11-11.json) is authoritative. CTX-02's written spec is approved for planning, with installation/code changes awaiting the next authorization. The exact-source NQ exemplar and first UI-14/LIB-01 slice with UI-12 linkage are approved for implementation now. Module order is confirmed; standalone market workspace is deferred. Earlier pending-review text below is history and must not trigger repeated questions.

## Earlier CTX-02 shared-design review — 2026-11-11

The user approved a project-isolated global design **for a written spec before installation**. [CTX-02 spec](superpowers/specs/2026-11-11-project-isolated-shared-continuity-design.md) is the current tooling review gate. No shared plugin is installed and no health-report code is changed by this handoff. Do not treat high-level approval as written-spec acceptance. CTX-01 stays closed/user-verified; the separate DISC-01 product review remains pending.

Latest steering: the user requested immediate EdgeOS continuation and a subagent in parallel with this tooling handoff. The bounded read-only subagent became inaccessible because its item was created under a different Azure resource. Per recovery protocol it was not retried; the main session recovered the DISC-01 decisions and first NQ/Library slice from canonical Git/GitHub/Context-mode sources. Global installation and runtime implementation retain their separate approval gates. Do not impose a new wait-for-installation dependency on product review.

Fresh [health proof](research/evidence/CTX-02-design-health-2026-11-11.json) passes every Context-mode doctor row and retains every Graphify native query/path/impact record: 309 nodes / 535 edges, zero loss. The two reviewed recursion/callback self-loops and 47 distinct parallel records are information, not an observed native graph fault. Earlier collapse/uncertainty wording is preserved diagnostic history; existing reporting still needs its approved correction. Extraction/update, current-source hash certification and installed cross-project isolation are not established by this proof.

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
