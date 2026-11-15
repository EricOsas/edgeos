# EdgeOS User Report and Fix Ledger

**Date**: 2026-11-15  
**Maintainer**: OpenCode — EdgeOS implementation agent  
**Scope**: Complete traceability ledger mapping every user report, defect, agent-discovered regression, decision, verification state, publication state, and user acceptance status across EdgeOS history.  
**Canonical Tracker**: GitHub Issues (`EricOsas/edgeos`). This document is a cross-referenced audit ledger.

---

## 1. Audit Coverage Statement

This ledger was constructed by inspecting:
1. **OpenCode Local Database**: `opencode.db` SQLite session store (`ses_e3967c0e9ffe13mgJpbTK1qSce`, 68 user messages spanning 2026-11-10 through 2026-11-15).
2. **Git Repository History**: Commit logs, branch refs, diffs, and worktrees (`main` at `d0f29ef091a0c3854d050594f7b16e26f957c8a9`).
3. **GitHub Issue Tracker**: All 39 repository issues (#1–#39), comments, labels, and CI run records (`gh run list`).
4. **Local Evidence & Specifications**: 70 JSON evidence files in `docs/research/evidence/`, specs in `docs/superpowers/specs/`, plans in `docs/superpowers/plans/`, and project governance records.

### Coverage & Gap Disclosures
- **Full Transcript Coverage**: 100% of user messages from session `ses_e3967c0e9ffe13mgJpbTK1qSce` were recovered and analyzed.
- **Inaccessible Subagent Items**: Subagent items created under different Azure OpenAI resource instances were inaccessible during earlier sessions; historical context was recovered via `opencode.db` and git evidence files.
- **Credentials & Privacy**: All raw credentials, Myfxbook session tokens, API keys, and sensitive paths are sanitized.

---

## 2. Summary Status Categorization

### A. Unresolved User Reports & Feature Requests (Active Backlog)
1. **Light-mode Parameters Header Border Contrast** (`OBS-2026-11-15-001`): Header/label borders in parameters details card are hardly visible in light mode compared to dark mode. *(Area: UI | Issue: #13/#15)*
2. **Accounts Page Connection Card Layout** (`OBS-2026-11-15-002`): Connection card should be at the bottom, beneath trade logs, with per-account/per-strategy designation cards. *(Area: Accounts | Issue: #26)*
3. **Account Summary Header Styling** (`OBS-2026-11-15-003`): Account summary at the top styled like Strategy Library strategy specs card. *(Area: Accounts | Issue: #26)*
4. **Human-Readable Provider Refresh Timestamp** (`OBS-2026-11-15-004`): Raw ISO string `"2026-11-15T02:22:19.422Z"` in account header should be formatted as `YYYY-MM-DD HH:MM UTC` with label "Last provider update". *(Area: Accounts | Issue: #26)*
5. **Desktop Equity Curve & Metrics Side-by-Side Layout** (`OBS-2026-11-15-005`): Full desktop account equity card should sit side-by-side with metrics/open trades/recent history. *(Area: Accounts | Issue: #26)*
6. **Missing Account Data Fields** (`OBS-2026-11-15-006`): Myfxbook provider snapshot (`data/accounts.json`) lacks volume, price, magic number, and commentary fields even after tapping "Reload snapshot". *(Area: Data/Accounts | Issue: #26/#24)*
7. **Hierarchical Back Gesture Navigation** (`OBS-2026-11-15-007`): Desktop/mobile 'back' gesture in sub-pages should step up one hierarchical level (e.g. Account detail -> Accounts list -> previous section) instead of jumping directly to the previously visited main section. *(Area: UI | Issue: #15)*
8. **AI Worker Key Expiration** (`OBS-2026-11-15-008`): Builder AI queries fail with `"AI evaluation failed: That API key is not valid. Create a key at https://coarena.ai/account/api/keys"`. Requires Coarena key renewal on Cloudflare Worker secrets. *(Area: AI | Issue: #30)*
9. **Builder Chat History Persistence & Deletion** (`OBS-2026-11-15-009`): Chat threads disappear on page leave/reload; needs history view, reload persistence, and delete per-history option. *(Area: AI/UI | Issue: #30)*
10. **Claude-Style Chat Composer Layout & Responsiveness** (`OBS-2026-11-15-010`): Builder greeting centered in middle, composer pinned clean at bottom, "Advisory review only" disclaimer small below text box, smooth send animation moving box to bottom, API-generated chat title at top. Disclaimer only visible after first message sent. *(Area: AI/UI | Issue: #30)*
11. **Mobile Builder Connection Indicator Parity** (`OBS-2026-11-15-011`): Mobile Builder shows "Not connected" while Desktop shows "Connected" (though endpoint key is invalid). *(Area: AI/UI | Issue: #30)*
12. **Pause Publishing to Here.now** (`OBS-2026-11-15-012`): User instructed to stop publishing until VPN setup confirmed; user later confirmed VPN is on, lifting pause for D-35 publication. *(Area: Deployment | Issue: #1/#35)*
13. **Creative Rework of Strategy Library Cards** (`OBS-2026-11-13-005`): Strategy cards need creative polish and structured content presentation. *(Area: UI | Issue: #27)*
14. **Mobile-Desktop Requested Scale Parity** (`OBS-2026-11-14-002`): Desktop-requested mode on mobile viewports shouldn't artificially enlarge text scales or jump to full mobile layout. *(Area: UI | Issue: #14)*
15. **Overview Metric & Equity Curve Side-by-Side on Desktop** (`OBS-2026-11-14-004`): Metrics and equity curve on Overview should sit side-by-side on wide desktop viewports. *(Area: UI | Issue: #13)*

---

### B. D-35 Published Fixes (`51fb275`)
*The reviewed runtime batch was published after user confirmed VPN readiness. Here.now returned version `01M7G3DDV41THVAKF110TYNZSN`; owner manifest matched all 29 submitted assets (23 unchanged), exact-source CI passed (`43737243737`, `43737371369`), and live browser loaded core sections without console errors. Awaiting user verification.*

- **Single Active Range Selector** (`d0f29ef`): `selectRange` helper ensures only one range button (`1m`, `3m`, `6m`, `1y`, `all`) is active at any time across Overview and Detail views.
- **Rail Link Hover Parity** (`d0f29ef`): Identical `padding: 9px; margin: 0 10px` on base `.rail-link` and collapsed state prevents x=19 icon shift during hover expansion.
- **Parameters Summary Height Stability** (`d0f29ef`): Reserved transparent 1px bottom border prevents 1px vertical layout shift on expand.
- **Mobile Sidebar Backdrop Touch Shield** (`d0f29ef`): Dismissal deferred from `pointerdown` to `click` at capture phase, preventing touch pass-through to underlying UI controls.
- **Provider Price Alias & Logging** (`d0f29ef`): Added `openPrice` alias in `services/myfxbook/sync.mjs` and values-free field-name logging to inspect Myfxbook provider response structure.
- **Strategy Detail "Read More" Formatting** (`bd69446`): Details card styled as single inset card (`padding: 16px 18px`, `--raised` surface, 1px rule border, 8px radius, 13px/1.6 text, disc bullets).
- **Time Range Reset on Navigation** (`bd69446`): Section switches reset active time range to `All` across all buttons and localStorage.
- **Sub-Account Navigation Reset** (`bd69446`): Leaving Accounts section closes account detail view and resets state to account list.
- **Anti-Caching & SW Auto-Update** (`bd69446`): Meta tags added (`no-cache`, `no-store`, `must-revalidate`) and `sw.js` registered for instant client claim/reload.
- **Read-Only Account Equity Curve Canvas** (`bd69446`): Canvas renders multi-strategy realized P&L curves by provider `magic`/`comment` with cumulative total line, legend key, and explicit attribution exclusion notice when fields are absent.

---

### C. Explicitly User-Accepted Fixes & Approvals
- **Mobile Sidebar Backdrop Tap Shield** (`2026-11-15 08:47`): *"The Backdrop closes well now, accepted."*
- **SW Auto-Update / Cache Refresh** (`2026-11-15 08:47`): *"The auto-update/refresh works well now too, verified."*
- **Time Range Selector Fix (`selectRange`)** (`2026-11-15 08:47`): *"The selectRange fix is verified too."*
- **Parameters Summary Height Jump Fix** (`2026-11-15 08:47`): *"All other fixes are in, the parameters fix is also verified."*
- **Full Visible Strategy Library Label (D-34)** (`2026-11-11`): Restored visible `Strategy Library` label with wider slot and 10–12px shared text scale (`389febe`).
- **Context Continuity Bootstrap (CTX-01)** (`2026-11-11`): Verified fresh-chat recovery of Authority, HEAD, Files, Graphify, Gate, and Next fields (`#38`).
- **Interactive Sidebar Hover & Dragging (TASK-02)** (`2026-11-08`): Physically accepted by user at release `01M6YFCEE7VJ5TQ6EX00DYE41W` (`9f06d51`).
- **UI-04 / UI-05 / UI-07 Theme & Control Refinements** (`2026-11-09`): Soft dark background with lighter cards, unpinned navigation, white dark-mode logo, and high-contrast control states (`0ac266b`).
- **Outside-Chart Tooltip Dismissal (UI-18 subset)** (`2026-11-09`): Single tap outside equity chart dismisses tooltips and markers (`992dd97`).

---

### D. Agent-Discovered Defects & Corrections (Regressions & Internal Fixes)
1. **Duplicate Greeting Declarations** (`4b6c0ce`): Removed extra `greeting.js` file that conflicted with `app.js` greeting declarations.
2. **Profile Disclosure Reset Regression** (`3843d7b`): Fixed parameter disclosure not resetting when collapsing "Read more".
3. **Overview Null-Label Render Crash** (`3843d7b`): Fixed Overview chart crash when rendering strategies with null labels.
4. **Desktop Equity Curve Stretch** (`3843d7b`): Fixed canvas vertical distortion on high-DPI desktop displays.
5. **Static Checks CI Failures**:
   - Run `43586145751` (commit `ca67dec`): Failed syntax check due to missing variable in mobile sidebar layout. Corrected in `3843d7b`.
   - Run `43442652060` (commit `4b6c0ce`): Failed due to missing greeting file reference. Corrected in `2dca001`.
   - Run `43429273420` (commit `2dca001`): Failed due to missing test file. Corrected in `00b3183`.
6. **Attribution & Curve Test Expectations** (`bd69446`): Fixed per-strategy running total starting at prior combined value during multi-curve aggregation test.
7. **Chart Renderer Undefined Time Guard** (`bd69446`): Added safety check for undefined timestamp rows before combined series calculation.

---

## 3. Master User Report Traceability Ledger

| Observation ID | Date | User Report / Feedback | Area | Issue | Auth State | Implementation Commit | Verification / Evidence | Release / Pub State | User Acceptance | Remaining Work |
|---|---|---|---|---|---|---|---|---|---|---|
| **OBS-2026-11-10-001** | 2026-11-10 | Resume D-32 RoboQuant audit and scope next EdgeOS architecture | Research | #22 | Approved | `402c61e` | RoboQuant adaptation plan | Local only | Accepted | Scope next product slice |
| **OBS-2026-11-11-001** | 2026-11-11 | Restore full "Strategy Library" text label on mobile bottom nav | UI | #15 | Approved | `389febe` (D-34) | CI `43032365988`, `FULL-LABEL-release-2026-11-11.json` | Published `01M75DXVYWC8RH9YXKC9TNSBCQ` | Pending live test | Verify on physical Tecno |
| **OBS-2026-11-11-002** | 2026-11-11 | Approve Myfxbook EA Publisher path & encrypted custody; MT5 native optional | Accounts | #26 | Approved | `f41c46d` | `2026-11-11-myfxbook-account-linkage.md` | Local / Actions sync | Accepted design | Full private service implementation |
| **OBS-2026-11-11-003** | 2026-11-11 | Keep CTX-02 shared continuity as a separate session prompt | Governance | #39 | Approved | Plan complete | `2026-11-11-project-isolated-shared-continuity.md` | Separate worktree | Accepted design | Code execution in separate session |
| **OBS-2026-11-11-004** | 2026-11-11 | Center Builder icon on 5-column grid with WhatsApp-style pill highlight | UI | #15 | Approved | `5cec9fd` | DevTools matrix | Published `01M75DXVYWC8RH9YXKC9TNSBCQ` | Accepted | None |
| **OBS-2026-11-12-001** | 2026-11-12 | Remove large focus highlight rectangle from bottom nav and buttons | UI | #18 | Approved | `3ab6e66` | Suppressed native touch highlight | Published `01M75DXVYWC8RH9YXKC9TNSBCQ` | Accepted | None |
| **OBS-2026-11-12-002** | 2026-11-12 | Unattended Myfxbook integration via EA Publisher (free workflow) | Accounts | #26 | Approved | `f41c46d`, `292a9b1` | `services/myfxbook/`, Actions cron | In repo / Actions | Accepted design | Extract trade magic/comment values |
| **OBS-2026-11-12-003** | 2026-11-12 | Public site account data acceptable; password can be added later | Accounts | #26 | User choice | `d9d0207` | `publish-here-now.mjs` CORE_FILES | In publish package | Accepted | Optional password protection later |
| **OBS-2026-11-12-004** | 2026-11-12 | Implement Coarena AI API connection for Builder | AI | #30 | Approved | `5fa3fa6` | `services/ai/coarena.mjs`, local proxy | Local proxy | Accepted design | Key expired on Worker store |
| **OBS-2026-11-13-001** | 2026-11-13 | Deploy AI proxy to Cloudflare Worker to avoid direct PC hosting | AI | #30 | Approved | `98016b2` | `services/ai/worker.mjs`, Worker endpoint | Deployed Worker | Accepted | Renew Coarena key on Worker |
| **OBS-2026-11-13-002** | 2026-11-13 | Builder page redesign to ChatGPT/Claude style | AI/UI | #30 | Approved | `50fa46e`, `98016b2` | Layout & composer update | Local | Partial | Detailed Claude spec approval |
| **OBS-2026-11-13-003** | 2026-11-13 | Accounts page selectable list/detail with static persistence | Accounts | #26 | Approved | `50fa46e` | Account list/detail view | Local | Partial | Sub-account analytics redesign |
| **OBS-2026-11-13-004** | 2026-11-13 | Refine theme contrast: dark background with lighter cards/panels | UI | #6/#8 | Approved | `50fa46e` | Surface token adjustments | Local | Accepted | None |
| **OBS-2026-11-13-005** | 2026-11-13 | Creative rework of Strategy Library cards & Read More overflow | UI | #27 | Approved | `2dca001` | Card restyling | Local | Unresolved | Further card layout polish |
| **OBS-2026-11-13-006** | 2026-11-13 | Randomize Builder greetings (15 variants) in middle of page | AI/UI | #30 | Approved | `2dca001`, `4b6c0ce` | `app.js` greeting array | Local | Accepted | None |
| **OBS-2026-11-13-007** | 2026-11-13 | Fix mobile sticky bottom nav visibility and full-page scrolling | UI | #15/#19 | Approved | `00b3183` | Flex/overflow correction | Local | Accepted | None |
| **OBS-2026-11-14-001** | 2026-11-14 | Mobile sidebar scaling & settings link covered by bottom bar | UI | #14/#19 | Approved | `ca67dec` | CSS safe-area/flex fix | Local | Accepted | None |
| **OBS-2026-11-14-002** | 2026-11-14 | Text scaling on Mobile (desktop-requested) mode | UI | #14 | Approved | Open | Investigation needed | Local | Unresolved | Scale adjustment for desktop mode |
| **OBS-2026-11-14-003** | 2026-11-14 | Parameters collapsible within Read More, center Read More button | UI | #13 | Approved | `3843d7b` | Disclosure summary component | Local | Accepted | Border contrast in light mode |
| **OBS-2026-11-14-004** | 2026-11-14 | Metrics & equity curve side-by-side on wide desktop | UI | #13 | Approved | `3843d7b` | Grid side-by-side layout | Local | Unresolved | Overview layout parity |
| **OBS-2026-11-14-005** | 2026-11-14 | Page scroll position reset on section switch | UI | #15 | Approved | `ca67dec` | `window.scrollTo(0,0)` in `setSection` | Local | Accepted | None |
| **OBS-2026-11-14-006** | 2026-11-14 | Overview Strategy Monitor unselect on leave | UI | #13 | Approved | `ca67dec` | `STATE.overviewStrategy = null` | Local | Accepted | None |
| **OBS-2026-11-14-007** | 2026-11-14 | Time range reset to "All" when switching sections | UI | #12/#13 | Approved | `bd69446`, `d0f29ef` | `STATE.timeRange = "all"`, `selectRange` | Local | **Accepted** | None |
| **OBS-2026-11-14-008** | 2026-11-14 | Parameter sub-tab state reset on Read More collapse | UI | #13 | Approved | `3843d7b` | Disclosure reset handler | Local | Accepted | None |
| **OBS-2026-11-14-009** | 2026-11-14 | Overview content loading fix | UI | #13 | Approved | `3843d7b` | Null guard in renderer | Local | Accepted | None |
| **OBS-2026-11-14-010** | 2026-11-14 | Equity curve canvas vertical stretch on desktop | UI | #13 | Approved | `3843d7b` | Canvas DPR / height scaling | Local | Accepted | None |
| **OBS-2026-11-14-011** | 2026-11-14 | Auto-update site without manual cache wiping (SW + meta) | PWA/UI | #13/#15 | Approved | `bd69446` | `sw.js`, anti-cache meta tags | Local | **Accepted** | None |
| **OBS-2026-11-14-012** | 2026-11-14 | Mobile sidebar backdrop shield to prevent touch pass-through | UI | #14/#19 | Approved | `bd69446`, `d0f29ef` | `#sidebar-backdrop` click capture | Local | **Accepted** | None |
| **OBS-2026-11-14-013** | 2026-11-14 | Account page reset to list view when leaving section | Accounts | #26 | Approved | `bd69446` | `closeAccount()` in `setSection` | Local | Accepted | None |
| **OBS-2026-11-14-014** | 2026-11-14 | Sub-account multi-strategy concurrent equity curve with legend | Accounts | #26 | Approved | `bd69446` | `renderAccountAnalytics` canvas | Local | Partial | Provider data lacks magic/comment |
| **OBS-2026-11-15-001** | 2026-11-15 | Light-mode Parameters header/label border contrast missable | UI | #13 | Approved | Open | CSS rule token tweak needed | Local | Unresolved | Increase light border contrast |
| **OBS-2026-11-15-002** | 2026-11-15 | Accounts connection card at bottom; analytics card per account/strategy | Accounts | #26 | Open | Spec needed | Account detail layout spec | Local | Unresolved | Presentation spec & approval |
| **OBS-2026-11-15-003** | 2026-11-15 | Account summary header styled like strategy library spec card | Accounts | #26 | Open | Spec needed | Account summary card spec | Local | Unresolved | Presentation spec & approval |
| **OBS-2026-11-15-004** | 2026-11-15 | Replace raw ISO UTC timestamp with formatted `YYYY-MM-DD HH:MM UTC` | Accounts | #26 | Approved | Pending | Timestamp formatter function | Local | Unresolved | Format timestamp in header |
| **OBS-2026-11-15-005** | 2026-11-15 | Full desktop equity curve card side-by-side with metrics | Accounts | #26 | Open | Spec needed | Accounts grid layout spec | Local | Unresolved | Desktop grid layout spec |
| **OBS-2026-11-15-006** | 2026-11-15 | Missing volume, price, magic/comment fields in Myfxbook snapshot | Accounts | #26/#24 | Open | `d0f29ef` logging | Added `openPrice` alias & field log | Local | Unresolved | Inspect Myfxbook API payload |
| **OBS-2026-11-15-007** | 2026-11-15 | Hierarchical back gesture (sub-page -> parent section -> previous) | UI | #15 | Open | Spec needed | Navigation stack helper | Local | Unresolved | History state pushState spec |
| **OBS-2026-11-15-008** | 2026-11-15 | AI chat failure: invalid Coarena API key on Worker | AI | #30 | Approved | Key renewal needed | Cloudflare Worker secret update | Deployed Worker | Unresolved | Update secret `COARENA_API_KEY` |
| **OBS-2026-11-15-009** | 2026-11-15 | AI chat thread persistence, history view, and thread deletion | AI/UI | #30 | Open | Spec needed | localStorage / DB history spec | Local | Unresolved | Design spec for chat history |
| **OBS-2026-11-15-010** | 2026-11-15 | Claude-style chat layout, greeting, pinned composer, disclaimer placement | AI/UI | #30 | Open | Spec needed | Chat layout & animation spec | Local | Unresolved | Design spec for Claude layout |
| **OBS-2026-11-15-011** | 2026-11-15 | Mobile Builder shows "Not connected", Desktop shows "Connected" | AI/UI | #30 | Approved | Open | Parity check in `aiStatus()` | Local | Unresolved | Align mobile/desktop status |
| **OBS-2026-11-15-012** | 2026-11-15 | Stop publishing to Here.now until VPN setup is confirmed | Deployment | #1/#35 | User command; VPN later confirmed | Pause lifted for D-35 only | Release `01M7G3DDV41THVAKF110TYNZSN` | Published | Awaiting user verification | Future releases still require standard gates |

---

## 4. Governance & Decision Directives Log

1. **2026-11-10**: RoboQuant read-only UI investigation approved (`OBS-2026-11-10-001`).
2. **2026-11-11**: Restored visible `Strategy Library` bottom nav label under approved wider-slot design (`OBS-2026-11-11-001`).
3. **2026-11-11**: Myfxbook first-slice design approved (EA Publisher primary, MT5 native optional, encrypted site custody, no broker password custody) (`OBS-2026-11-11-002`).
4. **2026-11-11**: CTX-02 repository-code tasks approved for a **separate session only** (`OBS-2026-11-11-003`).
5. **2026-11-12**: Public site account data permitted by user; password protection deferred (`OBS-2026-11-12-003`).
6. **2026-11-13**: Cloudflare Worker host for AI proxy approved to avoid PC hosting (`OBS-2026-11-13-001`).
7. **2026-11-15**: Publishing pause lifted for D-35 after user confirmed VPN readiness; release awaits user verification (`OBS-2026-11-15-012`).
8. **2026-11-15**: Accounts page restructure and Claude-style chat redesign paused pending design specs (`OBS-2026-11-15-002`, `OBS-2026-11-15-010`).

---

## 5. Active Blockers & Dependencies

1. **Here.now Publication**: VPN readiness confirmed by user; D-35 version `01M7G3DDV41THVAKF110TYNZSN` published and exact-owner manifest verified. Awaiting user's live test; see `docs/research/evidence/UI-ACC-ANALYTICS-2026-11-15.json`.
2. **Myfxbook Snapshot Attribution Data**: `data/accounts.json` contains 19 history rows and 1 open trade across 7 accounts, but 0 rows contain `magic` or `comment` fields. Per-strategy equity curves correctly display an explicit "Attribution unavailable" notice.
3. **Coarena API Key Expired**: Cloudflare Worker `edgeos-ai.osamwonyi10.workers.dev` returns HTTP 401 `invalid_api_key`. Requires user/operator to update `COARENA_API_KEY` on Cloudflare Worker secret store.
4. **Physical Device Verification**: Physical Tecno Camon 12 / Android 9 / Chrome 101 verification remains pending for live releases D-30 through D-35.
