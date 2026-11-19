# EdgeOS integrations and capability register

## Privacy boundary and Myfxbook architecture — 2026-11-18
- Official Myfxbook API facts (read 2026-11-18): email/password `login.json` returning a session; **sessions are IP-bound with a 1-month TTL** and revoked by `logout.json`; `get-history` returns only the **last 50 transactions**; timestamps are broker-local with no offset supplied; no documented OAuth or API-key flow.
- Consequence: each sync run mints and discards its own session, so a changing egress IP costs a login rather than a failure. Persistent session caching is an optimisation, not a requirement.
- Monitoring is independent of EA source code. EA Publisher, MT4/MT5 direct and other Myfxbook monitoring methods differ only in freshness and completeness metadata.
- Myfxbook monitoring is not complete native execution history: the 50-transaction window and absent stable transaction identifiers mean full reconciliation still needs native MT5 exports.
- All host, auth, storage, key-custody, region, egress, retention and cost choices remain candidates: [architecture decision gate](research/MYFXBOOK-ARCHITECTURE-DECISION-GATE-2026-11-18.md). No new connector, hosting, credential or authenticated provider call is authorized.

## Current Integration Status — 2026-11-15

D-35 release `01M7G3DDV41THVAKF110TYNZSN` is live at `https://keen-mango-7h4k.here.now/`; VPN readiness was explicitly confirmed. Owner manifest and exact-source CI pass; user browser verification remains pending. See [release proof](research/evidence/UI-ACC-ANALYTICS-2026-11-15.json).
Reconciled against current codebase (`d0f29ef` on `main`) and [Master User Report and Fix Ledger](USER-REPORT-AND-FIX-LEDGER.md):

| Integration | Type | Status | Secrets / Auth | Storage / Host | Notes |
|---|---|---|---|---|---|
| **Myfxbook API v1** | Read-only Sync | **Active** (Actions Sync) | `MYFXBOOK_EMAIL`, `MYFXBOOK_PASSWORD` (GitHub Secrets) | private `data/accounts.json` (never published) | Scheduled cron `*/30 * * * *`; EA Publisher primary path. Snapshot has `price` numbers and comments, but `magic` and `volume` are null. Since 2026-11-18 the asset is excluded from the publisher allowlist and Worker static assets; the Accounts UI shows "No account connection" until the authenticated service exists. |
| **Cloudflare Worker AI Proxy** | API Proxy | **Active** (Key Valid; allowlist fix pending redeploy) | `COARENA_API_KEY` (Worker Secret) | `edgeos-ai.osamwonyi10.workers.dev` | Proxies Builder queries to `coarena.ai/api/v1`. Key is valid (`configured:true`); free tier returns `402 payment_required` for the paid models still in the deployed allowlist. Source now lists only `gpt-6-luna`, `deepseek-v4-1-flash-1017`, `gemini-3-8-flash`. |
| **Here.now Static Hosting** | Release Target | **Active** (D-35 Live) | `HERENOW_API_KEY`, `HERENOW_BASE_VERSION_ID` | `keen-mango-7h4k.here.now` | Target slug `keen-mango-7h4k`. D-35 published after VPN confirmation; awaiting user verification. |
| **GitHub Actions** | CI & Automation | **Active** | `GITHUB_TOKEN` | GitHub-hosted runners | Runs `checks.yml` on push/PR and `myfxbook-sync.yml` on schedule. |
| **Context Continuity** | Local Tooling | **Active** | None (Local only) | `opencode.db`, `graphify-out/` | `edgeos.context-continuity` OpenCode V2 plugin; Context-mode 2.1.7, Graphify 0.9.105. |

## Latest integration checkpoint — 2026-11-11

[Myfxbook read-only account/deployment linkage](research/ACCOUNT-FIRST-DIRECTION-2026-11-11.md) is the next integration priority; [official-API research and first-slice proposal](research/MYFXBOOK-FIRST-SLICE-2026-11-11.md) are complete, with no authentication or connector implementation. The user chose encrypted credential custody for unattended reconnection. INT-02 #26 owns the work with INF-01 #24's private-service dependency; last-50 history and absent stable transaction IDs limit execution reconciliation. The Python/OHLCV research-trade pipeline is planning ahead.

Authenticated here.now owner GET returned 200 at `2026-11-11T10:30:39.598911+00:00`, confirming D-32 `01M718HTKYFFD59QP5NMVT03X8`; the former region block is resolved for that request. Release still requires fresh manifest reconciliation. [CTX-02 plan-stage health](research/evidence/CTX-02-plan-health-2026-11-11.json) supersedes the earlier all-PASS baseline for current timing: D5 failed at 59ms then 54ms (40ms limit); other rows pass. Three native Graphify loaders retain all 310 nodes / 535 records. No tooling upgrade, health-code implementation or global installation occurred.

## Current authorization — 2026-11-11

CTX-02's written spec is approved for planning; installation/reporting-code changes require next authorization. UI-14/LIB-01 uses existing runtime/release tooling. [Review decisions](research/evidence/REVIEW-APPROVALS-2026-11-11.json) supersede earlier pending-review text. Provider-key rotation and fresh here.now owner-access limits remain unresolved; no new integration or credential probe is implied.

## Shared-continuity proposal — 2026-11-11; written review only

[CTX-02 #39 / spec](superpowers/specs/2026-11-11-project-isolated-shared-continuity-design.md) proposes a shared V2 plugin, not a new Context-mode installation, provider/MCP migration or global Git hook. The existing global legacy `plugin` entry and project-local `plugins` ownership must remain effective; compatibility is a tested gate, not an assumption. Global configuration is unchanged. CTX-01 fresh-chat acceptance is complete; older pending-acceptance paragraphs below remain history.

[Current health baseline](research/evidence/CTX-02-design-health-2026-11-11.json): every Context-mode doctor row passes and native Graphify query/path/impact preserve all 535 full records. Existing reporting still misclassifies reviewed recursion/projection counts. Installed cross-project/worktree isolation and extract/update round-trip remain unverified. No provider probes, credential changes or publication occur; the exposed AgentRouter key still needs provider-side rotation before later provider probes.

## Project continuity tooling — 2026-11-10

CTX-01 uses OpenCode V2 project instructions/plugin hooks, Context-mode 2.1.7 and Graphify 0.9.105. The plugin is read-only and local; Context-mode indexes an explicit sanitized allowlist; Graphify runs code-only with no model backend and generated output is ignored. Git post-commit refresh is repository-local and restores the previous graph on failure. GitHub and here.now remain governed separately; this batch performs no publication or account mutation.

Local acceptance evidence: OpenCode loads `edgeos.context-continuity`; Context-mode doctor and allowlisted indexing pass; Graphify refresh and incremental post-commit update return 309 nodes / 535 raw edges with zero model tokens; forced refresh failure restores graph and health hashes byte-for-byte. Fresh-chat user acceptance remains pending.

## Evidence and tool availability — 2026-11-10

[Plan / evidence ledger](research/ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md) separates historical authenticated observations from today's accessible tools. Managed Chrome exposed only about:blank; the current in-app browser had no tabs and native inventory timed out. No fresh authenticated page or account workflow is claimed.

Saved account/provider UI offers paper/funded/simulated choices and Tradovate/MT5, with later Topstep/cTrader metadata. These are choices/claims, not tested integrations. Accounts is a read-only DATA-01/INF-01/INT-01 workspace; INT-02 Myfxbook remains separately evaluated. Static hosting holds neither private broker credentials nor account authorization.

The established read-only owner GET and connected here.now GET returned 403; the latter reported region_blocked/NG. [Fresh release audit](research/evidence/D32-RELEASE-RECONCILIATION-2026-11-10.json) verifies 26 public assets plus root against `7fc80d4`; the exact current owner version remains unverified in this audit. Saved D-32 owner/version/CI evidence is retained; older D-31 production wording below is historical. No publish/update endpoint, new site or credential inspection was used.

Installed Graphify 0.9.105 performed a deterministic one-file AST pass (51 nodes, 179 relationships, zero external model input/output tokens) through context-mode. Existing GitHub CLI authentication was used for source/issue/CI reads and authorized tracker updates; no interactive connector form. Individual local images were opened at original resolution. Raw account/AX/JSON/PNG and proprietary source remain local; only sanitized ledger/specification evidence enters Git.

Saved AI/menu and market-chart/grid/indicator/display controls are partial UI evidence. No AI workflow, layout persistence, provider job, account connection, live order action, data upload or paid run was executed. Physical Tecno acceptance remains pending.

**Preserved earlier record follows.** Its original observations, proposals and release evidence remain dated history.

Latest production, 2026-11-09: D-31 is Published / Awaiting User Verification at `01M70M93BEK4A2C5C68ZRXKMSH`, source `aafedb06d11db085c73d93bc0156a87a4fc77aae`, after [exact-source CI success](https://github.com/EricOsas/edgeos/actions/runs/42660519526). [Release proof](research/evidence/RESPONSIVE-STRATEGY-DETAIL-release-2026-11-09.json) verifies 26 owner/public assets, 21 unchanged; 25 public assets match exact bytes and committed HTML matches after removing the five recorded host metadata tags. Existing Chrome DevTools MCP and the single-site publisher were reused. The 22 local and 22 live DevTools cases, native keyboard and saved-period checks passed; physical-device acceptance remains pending. No new integration, dependency or backend was added. The earlier D-30 records below are the verified release base/history.

Current production, 2026-11-09: [D-30 release proof](research/evidence/UI-14-19-phone-release-2026-11-09.json) `01M704D04PR1NNQ79M9FVAP21D`, source `987a8d92e5d232cac94416b0c59a3f6601183af3`, [exact-source CI success](https://github.com/EricOsas/edgeos/actions/runs/42616944184). Owner readback verified 24 assets, 21 unchanged; public verification matched 23 assets and normalized only five recorded here.now metadata tags from HTML. The [live 30-case matrix](research/evidence/phone-navigation-live-2026-11-09/results.json) passed 30/30. Existing browser/CDP and single-site publisher integrations were reused; no new dependency, backend, Builder engine, query service, integration or site. D-29 is rollback/history.

Final local browser/CDP evidence is stored at [phone navigation local](research/evidence/phone-navigation-local-2026-11-09/), [private fixtures](research/evidence/phone-navigation-fixtures-2026-11-09/results.json) and [D-30 legacy chart regressions](research/evidence/phone-navigation-legacy-chart-2026-11-09/results.json). Counts are 30/30, 2/2 and 6/6 after the label/keyboard refinements, with focused amount-fit and passing static/publisher gates. Exact-commit publication proof passes; live browser and physical-device proof remain separate.

2026-11-09 follow-up: UI-04 surfaces and dark logo lettering are explicitly accepted. [UI-05/UI-07](research/UI-05-07-CONTROL-FOLLOWUP-2026-11-09.md) reuses the existing Chrome/CDP matrices and single-site publisher for control/keyboard/pin/nav consistency and warning contrast. No new dependency or integration. Earlier awaiting-verification statements below are delivery history.

2026-11-09: UI-18's retained-scrub and outside-chart dismissal criteria are explicitly user accepted; its broader audit remains queued. UI-04/UI-05 passed 30 local and 30 production Chrome/CDP cases: 12 theme, 12 sidebar and six chart cases per target. Direct Chrome DevTools confirms both-theme colors and public CSS/JS/dataset hashes. Owner readback verified all 24 assets at `01M6YRJY253650Y5W6ZKSY16E2`, with 22 unchanged. [Theme report](research/UI-04-05-THEME-REFINEMENT-2026-11-09.md). No new integration, dependency or site.

UI-18 delivery, 2026-11-08: six local and six production cases passed in installed Chrome using native DevTools Protocol input, across Desktop-site, narrow mobile and desktop layouts in both themes. Direct Chrome DevTools MCP opened the live Overview and confirmed the deployed app JS/CSS hashes and canvas-only `pan-y pinch-zoom`. Owner readback matched all 24 runtime assets at `01M6YN00W1E9M7YK1SKT58VRCM`; 21 assets remain unchanged. [Report](research/UI-18-EQUITY-TOUCH-2026-11-08.md). UI-18 awaits physical Android user verification; TASK-02 is closed/user verified. No new dependency, integration or site was added.

2026-11-08 TASK-02 refinement: installed Chrome DevTools MCP through direct stdio connected to an actual returned page and passed both-theme 500 ms hover/motion checks. The desktop binding stalled at page-list retrieval. A fresh local Chrome input matrix passed all 12 layout/theme/motion cases. Earlier local/public navigation, raw-CDP and context-mode timeout attempts remain failures, not browser or device proof. Current release authorization is recorded in DEPLOYMENT; only the existing site may be updated.

After that sidebar release, public native DevTools hover/motion passed both themes and the full 12-case public interaction matrix passed. DevTools public fetches matched 23 committed files byte-for-byte; served HTML added here.now Open Graph/Twitter tags while preserving all original markup. Owner manifest verified all 24 uploaded hashes, sizes and types. The user subsequently physically accepted the full sidebar refinement; TASK-02 is closed/user verified.

Baseline audit: 2026-11-06. Availability, connectivity and implemented product integration are separate states. No secret values belong here.

| Capability | Actual state | Evidence/limit | Owner |
|---|---|---|---|
| GitHub | Private repository, authenticated `gh` CLI, Issues/labels available | Canonical issue creation verified. MCP issue-write initially displayed an unsubmitted form; CLI created GOV-01. No user click was required. | GOV-01 |
| GitHub Projects | Blocked on current authenticated CLI scope | `read:project` absent at audit. Issues suffice; do not request tokens merely to add a board. | GOV-01 |
| Private-main protection | Unavailable on current plan at audit | Document limitation; do not claim enforced required checks. | GOV-01/OPS-01 |
| GitHub Actions | Non-deploying Static checks implemented | Workflow committed in 03acf61; 03acf61 and c73796e runs succeeded. Baseline had no workflow/runs/secrets. `HERENOW_API_KEY` absent at audit; no production job or secrets added. | GOV-01/DEP-01 |
| Chrome DevTools MCP | Callable; tab listing verified in this chat | `chrome-devtools-mcp` 1.12.0, Node 24.18.0, explicit Headless Shell 157.0.8103.15; isolated lazy startup. Investigator measured cold `list_pages` 53,954 ms, warm 1,996/1,541 ms; primary connection also returned `about:blank`. | DISC-01/UI gates |
| Playwright MCP | Tools exposed; not needed for this pass | Earlier connection timeout is preserved in TASK-02 diagnostics. Do not treat listed tools as a current connection test. Chrome is chosen primary per user. | Future interaction regression |
| UI Skills MCP | Tools exposed; previously called during TASK-02 | `mcp__ui_skills__list_skills`, `mcp__ui_skills__get_skill`; actual skill names come from catalog, never guesses. | Design guidance |
| Inspo MCP | Tools exposed/configured; not invoked during TASK-02 | Upstream/discovery references were checked, rather than a design-research tool call. Existing EdgeOS tokens remain primary. | DISC-01 |
| MCP Marketplace | Available discovery | Prior UI Skills/Inspo/Shadcn discovery recorded in Task 2 report. Install only for an unmet concrete capability. | Tool discovery |
| here.now | Existing static site/manual Node publisher | Only `keen-mango-7h4k`; UI-18 source `992dd97` published at `01M6YN00W1E9M7YK1SKT58VRCM` after exact-commit CI, 24-asset, base-version and owner readback gates. Rollback follows DEPLOYMENT. | DEP-01/UI-18 |
| Here.now Drive | Read-only API context/usage inspected, 2026-11-07 | Private cloud storage documented; one existing Drive, 0 bytes used, 10 GiB live ceiling. No Drive write or site upload integration. | DATA-02/INF-01 |
| GitHub data bridge | Specification only | Free LFS: 10 GiB storage/download quota; Release assets under 2 GiB, 1,000/release, no stated total release-size/bandwidth limit. Private assets/Git manifests through authenticated bridge; no bridge/Release/upload created. | INF-01/DATA-02 |
| MT5/NT8 | Research/export aggregates present | No implemented live execution import/attribution pipeline; platform-native exports required. | INT-01 |
| Myfxbook | Planned evaluation | No implemented product integration or guaranteed complete strategy/execution history. | INT-02 |
| Protected backend/auth/database/scheduler | Absent | Requires explicit secure architecture and deployment decisions. | INF-01 |

## Chrome recovery evidence

MCP server startup alone does not start Chrome. Browser lazily starts on a browser-required call. Initial 60-second client timeout raced Windows cold launch, rather than proving an invalid executable or crash. One cold `list_pages` warm-up restored investigator connectivity; next calls were quick. No install, process kill or config change was necessary.

If recurrence exceeds timeout, use installed troubleshooting procedure: `list_pages` reconnect test, diagnostic `--logFile <absolute path>` and client/startup allowance above measured cold start, such as 90 seconds. Isolated sessions can each cold-start. Never invent a connection or claim screenshots were observed when a call timed out.

Available Chrome tool names were enumerated: click, close_page, drag, emulate, evaluate_script, fill, fill_form, get_console_message, get_css_styles, get_network_request, handle_dialog, hover, lighthouse_audit, list_console_messages, list_network_requests, list_pages, navigate_page, new_page, performance_analyze_insight, performance_start_trace, performance_stop_trace, press_key, resize_page, screencast_start, screencast_stop, select_page, take_heapsnapshot, take_screenshot, take_snapshot, type_text, upload_file, wait_for. Prefix: `mcp__chrome_devtools__`. Research records must list tools actually called separately.

No server literally named “Design MCP” was identified in earlier config. Real design capabilities are UI Skills and Inspo; transcript references do not prove installed tools or live connectivity. Elementor/WordPress references are process inspiration, not a reason to migrate vanilla EdgeOS.

Current consolidation connected UI Skills with `list_skills({query: 'baseline'})` and fetched discovered `ibelick/baseline-ui` through `get_skill`. Only applicable accessibility, hierarchy, empty-state and numeric typography guidance applies; its React/Tailwind stack prescriptions yield to EdgeOS's explicit vanilla/existing-stack constraints. No new dependency or motion change follows from that skill.
