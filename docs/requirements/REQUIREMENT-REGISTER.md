# EdgeOS requirement register

## Authority and coverage — 2026-11-20

Source `U-2026-11-20-FREE-MYFXBOOK`: latest direct user instruction in the DeepAI EdgeOS thread (sections 1–14). This register preserves that instruction's requirements and links existing parent issues; it does not create new issues or supersede user acceptance. [Historical report/fix ledger](../USER-REPORT-AND-FIX-LEDGER.md) remains the record for earlier reports and criterion-specific acceptance.

**Coverage limit:** latest directive mapped below; complete historical migration/reconciliation is not yet verified. Do not claim every request across all sessions is tracked. Earlier issue/evidence states must be re-read before acceptance claims. `Approved` means implementation/design scope authorized, not implemented, provisioned, deployed or accepted. Actual Workers/D1 Free verification was completed on 2026-11-21 before provisioning. The prior Cloudflare login blocker is resolved. `Blocked` for authenticated provider testing now refers to GitHub OAuth app/secret setup and protected credential entry; health/denial verification is not monitoring acceptance. `Deferred` means preserved for after Myfxbook works and is accepted, not cancelled.

## Immediate financial, isolation and feasibility gates

| ID | Requirement | Source / parent | Status | Acceptance criteria | Dependencies |
|---|---|---|---|---|---|
| MF-001 | ZERO additional spend; Workers Free and D1 Free only | U §1; INF-01 #24 | Actual selected Free plan verified 2026-11-21 | Verify selected account's Workers/D1 Free status before provisioning; stop if not Free; never change plan | Dashboard sign-in |
| MF-002 | No Paid upgrade, paid DB/VPS/domain/API/auth, subscription, overage or paid fallback | U §1; #24 | Required invariant | No paid resource, upgrade, automatic billing or fallback path; fail closed if billing state unclear | MF-001 |
| MF-003 | Separate staging Myfxbook Worker and D1 before production | U §1; #24/#26 | Provisioned; closed boundary HTTP verified; monitoring incomplete | Dedicated identity/DB/secrets; existing production Worker and here.now untouched | MF-001 |
| MF-004 | Preserve preview branch/review; deployment disabled | U §2; DEP-01 #35 policy | Preserved locally | Branch remains at 24b56b4, no preview corrections mixed into Myfxbook, no gate activation | Git/ref checks |
| MF-005 | Preserve untracked architecture proposal exactly | U §2; #24/#26 | Preserved locally | SHA-256 before/after remains 73a0c2ffe0f032cd4f7d68e7a3f210cab6f0bbb9df63c3bbab3538fd555b12c3; not staged | Scoped Git operations |
| MF-006 | Separate Myfxbook branch from latest appropriate main | U §2; #24/#26 | Created locally | feat/myfxbook-free-backend starts at fetched 55562e7, no preview commits | Git/ref checks |
| MF-007 | Never inspect private account JSON contents | U §2; PRIV-01 #40 | Required invariant | No payload reads/prints; new connector uses directly authorized staging entry instead of copying snapshot | Privacy discipline |
| MF-008 | Design within current official free limits | U §3; #24 | Free plan/capacity verified; actual sync performance unmeasured | Workers 100k requests/day, 10ms CPU/invocation, 5 account Cron Triggers; D1 5M reads/day, 100k writes/day, 5GB account storage, 500MB/DB, 7-day Time Travel, 10 DBs, 50 queries/invocation | MF-001, runtime measurement |
| MF-009 | Indexed efficient queries, bounded batches, idempotent changed-only writes | U §3; #24/#26 | Approved; not implemented | Query budgets enforced; unchanged records not rewritten; duplicate import is a no-op | Storage adapter, source keys |
| MF-010 | Track actual CPU, rows read/written, storage and API calls | U §3; #24 | Approved; not implemented | Real platform CPU metrics and D1 result metadata recorded; elapsed wall time never mislabeled CPU | Staging measurement |
| MF-011 | Quota exhaustion backs off without upgrade or destructive deletion | U §3; #24/#26 | Approved; not implemented | Preserve observations; mark stale with reason/last success; recover safely after quota reset | Quota/failure tests |
| MF-012 | Portable data layer | U §4; #24/DATA-01 #23 | Approved; not implemented | Domain contracts independent of D1 driver; migrations/provenance exportable without new provider | Storage design |
| MF-013 | Turso Free only as tested necessary fallback; no overages | U §4; #24 | Conditional; not authorized to implement now | Verify current free limits/billing and necessity before using; no paid fallback | Primary feasibility failure |
| MF-014 | Actions within included free usage, delays acknowledged; local runner only if necessary | U §4; #24/#26 | Conditional; not implemented | Measure available included allowance; bounded jobs; no paid runner; no silent topology switch | Primary sync failure |
| MF-015 | Never assume future payment | U §4; #24 | Required invariant | Every primary and fallback path works within zero-spend ceiling or reports unavailable | Financial audit |
| MF-016 | Prove login, list, details, daily data, open trades/orders, history, logout from Worker | U §5; #26 | Not tested; owner OAuth/protected entry prerequisite | Sequential real read-only staging probe; sanitized results; logout in finally; no success claims from fixtures | Free plan, staging auth, direct credentials |
| MF-017 | Session created/used in same synchronization invocation; prove IP behavior | U §5; #26 | Approved; unverified | Test all provider requests after login; no assumption of stable intra-run or cross-run egress | MF-016 |
| MF-018 | Preserve broker timestamp original and timezone basis | U §5; #26/#23 | Approved; not implemented | Store raw source value; UTC only when offset/timezone is verified; explicit unknown otherwise | Provider contract |
| MF-019 | Last-50 transactions are recent coverage, never complete history | U §5; #26 | Required invariant | UI/API expose bounded history and gaps; no invented broker tickets/attribution | Provider contract |
| MF-020 | Daily endpoints for historical performance/curves; no paid Myfxbook functionality | U §5; #26 | Approved; unverified | Use actual available daily fields; missing equity/metrics remain unavailable, never derived as observed | MF-016 |

## Authentication, encryption and normalized private storage

| ID | Requirement | Source / parent | Status | Acceptance criteria | Dependencies |
|---|---|---|---|---|---|
| MF-021 | GitHub OAuth, user's numeric ID, minimum scopes, secure state/callback | U §6; #24 | Staging app registered; auth flow/user authorization not implemented | Pin verified numeric ID; single-use expiring state; exact callback; no repository scope for identity-only login | OAuth application authorization |
| MF-022 | Owner/account authorization on every private route; exact CORS origin | U §6; #24 | Approved; not implemented | Reject non-owner, cross-account, unknown origin; no wildcard; CORS not treated as auth | MF-021 |
| MF-023 | Cross-origin auth without third-party cookies | U §6; #24 | Approved; not implemented | First-party backend OAuth session plus short-lived in-memory application authorization; exact opener/origin validation; no token in URL/log | Auth transport tests |
| MF-024 | No passwords or persistent auth tokens in local/session storage or IndexedDB | U §6; #24 | Required invariant | Browser storage only harmless preferences/mappings; credentials/auth excluded; hard reload requires reauthorization | Browser/security proof |
| MF-025 | AES-256-GCM, unique IV, root Worker secret outside D1/Git | U §6; #24 | Approved; not implemented | Encrypt before persistence; authenticate owner/profile/key-version context; tamper tests; never log plaintext | Web Crypto, secret setup |
| MF-026 | Versioned rotation and recovery | U §6; #24 | Approved; not implemented | Specify key-version migration/recovery; test decrypt old/new envelopes; missing key fails closed; no silent data loss | MF-025 |
| MF-027 | Portable normalized owners, OAuth identities/sessions, encrypted credentials and provider identities | U §6; #24/#23 | Approved; not implemented | Composite owner-scoped keys/FKs; credential ciphertext only; token digests/session expiry | Schema/security tests |
| MF-028 | Accounts, portfolios/mappings, observations, daily rows, open trades/orders/history | U §6; #24/#26/#23 | Approved; not implemented | Source identities/provenance preserved; uniqueness and owner FKs; research ledger separate | Provider and schema contracts |
| MF-029 | Sync runs, audit events, connection/freshness status | U §6; #24/#26 | Approved; not implemented | Sanitized errors/usage/last-success records; no credential/provider URL tokens in logs | Bounded sync engine |
| MF-030 | Database and API owner/account isolation | U §6; #24 | Approved; not implemented | Cross-owner reads/writes/mappings rejected, including guessed IDs and joins | MF-027/MF-028 |

## Complete read-only connection and monitoring workflow

| ID | Requirement | Source / parent | Status | Acceptance criteria | Dependencies |
|---|---|---|---|---|---|
| MF-031 | Integrations offers Myfxbook connect/disconnect and secure credential entry | U §7–8; #26/#24 | Approved; not implemented | Owner can enter credentials directly in EdgeOS; no plaintext retention/browser storage; no chat secret entry | Auth/encryption; bounded UI spec |
| MF-032 | Multiple identities, profile/account discovery and credential replacement | U §7; #26 | Approved; not implemented | Independent profiles; discovery errors visible; replacement validated without exposing secrets | MF-016, MF-031 |
| MF-033 | Connection status and errors | U §7–8; #26 | Approved; not implemented | Connected, stale, failed, disconnected states truthful; last success retained | Sync/status contracts |
| MF-034 | Choose monitored accounts; show identity/source/method/status | U §7–8; #26 | Approved; not implemented | Per-identity account list; selected account schedule only; no misleading monitoring-method claim | Discovery |
| MF-035 | Link/unlink accounts to portfolio entries; no duplicate mappings | U §7–8; #26/#23 | Approved; not implemented | Owner-safe unique mappings and idempotent changes; explicit links, not inferred strategy ownership | Schema/UI |
| MF-036 | Balance, equity, profit, gain, drawdown, profit factor and currency | U §7; #26 | Approved; availability unverified | Retain provider fields and semantic basis; missing metrics unavailable; no zero substitution | MF-016, contracts |
| MF-037 | Deposits, withdrawals, daily gain and daily account data | U §7; #26 | Approved; availability unverified | Cash flow distinguished from P&L; daily coverage/basis stated; source values retained | Daily endpoint probe |
| MF-038 | Open trades, open orders and available history | U §7; #26 | Approved; not implemented | Read-only lists with original timestamp/sizing basis; recent history bounded as MF-019 | Provider probe |
| MF-039 | Support configured Direct MT5/EA Publisher monitoring, without EA source | U §7; #26 | Required invariant | EA Publisher primary; do not reconfigure broker; source code never required | Discovery metadata |
| MF-040 | Optional MT5 native; never request broker master passwords | U §7; #26/INT-01 #25 | Optional; deferred | Existing investor credential prerequisite only outside EdgeOS broker custody; no master password | Separate native scope |
| MF-041 | 30-minute automatic sync plus manual profile/account refresh | U §3/7–8; #26 | Approved; not implemented | One bounded Cron dispatcher; rate-limited selected profiles/accounts; manual result visible | MF-016, free Cron capacity |
| MF-042 | Idempotent imports, atomic observations, safe retries and backoff | U §7; #26/#24 | Approved; not implemented | Interrupted run does not activate partial snapshot; no-op repeats; retry budgets/leases prevent overlaps | Schema/sync tests |
| MF-043 | Last successful sync, automatic status and stale/unavailable reasons | U §7–8; #26 | Approved; not implemented | Failure never overwrites last-good observations; reason/age/last success displayed | MF-011/MF-029 |
| MF-044 | End-to-end Accounts/Portfolio ten-step journey | U §8; #26 | Approved; not implemented | Integration → identity → discovery → selection → portfolio link → detail/performance/activity → manual/automatic status works | MF-031–MF-043 |
| MF-045 | Preserve visual language; no unrelated page redesign | U §8; #26/UI-12 #13 | Required invariant | Existing tokens/owners retained; scope limited to Integrations/Accounts/Portfolio; browser/accessibility proof | Bounded UI specification |

## Security, reliability and acceptance

| ID | Requirement | Source / parent | Status | Acceptance criteria | Dependencies |
|---|---|---|---|---|---|
| MF-046 | Test OAuth/authentication, session expiry, CSRF, CORS and rate limiting | U §9; #24 | Required tests; not run | Negative/expiry/replay/origin/limit cases fail closed | Auth implementation |
| MF-047 | Test owner/database isolation, encrypted custody and rotation | U §9; #24 | Required tests; not run | Cross-owner and ciphertext tamper/IV/key-version cases proved | Schema/crypto |
| MF-048 | Test disconnect, deletion, redacted logging, backup and recovery | U §9; #24/#26 | Required tests; not run | No secrets in logs; revoke/delete semantics tested; restore isolated staging copy within free allowance | Storage/keys/free capacity |
| MF-049 | No public account data; preview never calls production API | U §9; #24/#26/#40 | Required invariant; Myfxbook proof pending | Auth required for all private responses; asset denylist; isolated frontend endpoint/network proof | Staging/browser tests |
| MF-050 | No order placement/modification/closing or EA control endpoints | U §9; #26 | Required invariant | Provider method allowlist; unknown/mutating routes rejected; no broker action | Routing/provider tests |
| MF-051 | Genuine free-tier CPU/quota/egress evidence before full integration | U §3/5/12; #24/#26 | Plan verified; authenticated runtime/egress proof outstanding | Real Worker metrics and provider outcomes; failures reported, never replaced by synthetic pass | MF-001/MF-016 |
| MF-052 | User account connection/live verification precedes final production approval/acceptance | U §12–13; #26 | Pending | Staging live test → explicit production deployment approval → actual monitoring acceptance; states kept separate | All security gates |
| MF-053 | User involvement only for auth, secret setup, direct credential entry, deployment approval/acceptance | U §13; #24/#26 | Required invariant | No architecture questionnaire or secret in chat; request only unavoidable action | Runtime access |
| MF-054 | One/two related issues per batch; requirement traceability and signed reports | U §11/14; GOV-01 #1 | Active | Track source/status/parent/criteria/dependencies; report local/CI/provisioned/deployed/live/accepted separately; sign DeepAI | Register/evidence review |
| MF-055 | Display the two or three most recently active accounts by default; remaining accounts stay collapsed behind **Show more** | U §A 2026-11-21; #24/#26 | Agreed Gate 7 behaviour; not implemented | Primary accounts prominent; Show more reveals lightweight summaries only; no full trade-history probe is triggered by expanding; deep reads occur only on explicit selection or inclusion in the active set | Gate 5 closure, Gate 7 implementation |
| MF-056 | One `get-my-accounts` call is the only account-list path; expanding the list never fans out | U §A 2026-11-21; #24 | Agreed Gate 7 behaviour; not implemented | The provider offers no per-account list request, so all summaries come from one response; Show more may trigger at most one additional lightweight refresh when cached summaries are stale | MF-055 |
| MF-057 | Routine synchronization covers only the selected active accounts; dormant accounts stay visible but are not repeatedly polled | U §A 2026-11-21; #24/#26 | Agreed Gate 7 behaviour; not implemented | Sync scope is explicit and recorded per account; last-update recency is never presented as proof of activity; dormant accounts retain their final known state and age | MF-055, Gate 7 |

## Preserved roadmap after Myfxbook works and is accepted

These are planning requirements only. Every row's `Deferred` status preserves scope; no audit, engine or unrelated implementation starts now. Research architecture remains independent of Myfxbook although the user's current execution order prioritizes Myfxbook acceptance first.

| ID | Requirement | Source / parent | Status | Acceptance criteria | Dependencies |
|---|---|---|---|---|---|
| FUT-001 | Full Portfolio-Research audit before canonical strategy schema finalization | U §10/12; previous roadmap correction; DISC-01 #22/#23 | Deferred | Audit provenance, actual capabilities, identities, artifacts and gaps without silently publishing source | Myfxbook acceptance in current schedule |
| FUT-002 | Canonical strategies and platform-specific implementations | U §10; #23/LIB-01 #27 | Deferred | Canonical identity distinct from MT5/NT8 implementation; unavailable variants not invented | FUT-001 |
| FUT-003 | Code versions, parameter versions/variants | U §10; #23/#27/BUILD-01 #31 | Deferred | Immutable versions/configs bind runs and deployments; reviewable provenance | FUT-002 |
| FUT-004 | Rebuilt Strategy Monitor card, early existing-data improvements | U §10; UI-10 #11/UI-21 #21 | Deferred | Approved card and scope using genuine authorized current account/research data; no engine prerequisite | UI spec/data contracts |
| FUT-005 | Account/Execution, Research/Strategy and Comparison modes | U §10; #11/#21 | Deferred | Ledger/mode selection explicit; research works without connected account | FUT-002/FUT-004 |
| FUT-006 | Multi-account/deployment and hierarchical platform/strategy/variant selection | U §10; #11/#21 | Deferred | Valid mapped selection/reset; unsupported combinations empty; no inferred ownership | Identity/query contracts |
| FUT-007 | Arbitrary curve combinations and actual-versus-simulated separation | U §10; #11/#21 | Deferred | Independent overlays; compatible units; actual and modeled data always labeled | Shared scope/units |
| FUT-008 | Account-anchored hypothetical scenarios | U §10; PORT-01 #32/#11/#21 | Deferred | Explicit account anchor/risk/cash-flow basis; modeled outcome never actual execution | Private account source; scenario contracts |
| FUT-009 | Strategy click-through to relevant trades | U §10; #11/#21 | Deferred | Chart, totals and trade list share validated query/version/coverage | Shared scope |
| FUT-010 | Strictly matched research/execution comparisons | U §10; #21/RPT-01 #29/INT-01 #25 | Deferred | Version/deployment/feed/dataset/cost/time coverage matched or comparison rejected | Native reconciliation/parity |
| FUT-011 | Dynamic Overview equity filters | U §10; #21/OVW-01 #33 | Deferred | Visible/resettable filters scope curves and matching data consistently | Shared query |
| FUT-012 | Later Python-generated research curves and advanced comparisons | U §10; previous roadmap correction; #11/#21/#28/#29 | Deferred | Genuine immutable engine artifacts integrated without mixing actual observations | Engine/reporting |
| FUT-013 | ALL / 1Y / 1Q / M / W / D segmented control and hover tooltips | U §10; #21/#18/#15 | Deferred; existing subsets retained | Preserve existing accepted range/input behavior; define periods before semantic changes | UI scope/query approval |
| FUT-014 | Currency, R and percentage controls | U §10; UI-11 #12/#23 | Deferred | FX source/time, R risk basis and percent denominator mandatory; reject incompatibility | Unit contracts |
| FUT-015 | Currency setting in Settings, including NGN | U §10; #12 | Deferred | Supported currency selection with valid conversion provenance, not relabeling | FUT-014 |
| FUT-016 | Platform and strategy comparisons | U §10; #11/#12/#21 | Deferred | Independent identity/coverage/units and explicit aggregation | Query/unit contracts |
| FUT-017 | Platform-separated gallery; RoboQuant-style bookshop layout | U §10; #27 | Deferred; delivered NQ subset preserved | Approved gallery layout; genuine platform entries; no generic/fake results | Library design |
| FUT-018 | Strategy detail pages and strategy/platform-specific variants | U §10; #27/UI-12 #13 | Deferred; delivered detail subset preserved | Mechanism/source/version-specific content; genuine result/chart/trades/risk/prop evidence | FUT-002/FUT-003 |
| FUT-019 | Upload/package validation and duplicate detection | U §10; #27/#24 | Deferred | Safe package paths/type/provenance/checksum; duplicates no-op/conflict explicit | Private storage/auth |
| FUT-020 | Private source/artifact storage and controlled GitHub sync | U §10; #24/#27/#31 | Deferred | Repository-scoped authorization, versioned artifacts, conflict-safe opt-in synchronization | Auth/storage design independent of Myfxbook |
| FUT-021 | Never automatically publish proprietary source to public Portfolio-Research | U §10; #24/#27/#40 | Required invariant | Default-deny publication; source exports require explicit scope/approval | Publication/privacy gates |
| FUT-022 | Historical OHLC uploads; CME futures and CFD datasets | U §10; DATA-02 #37 | Deferred | Broker/source separation; declared-date replacement; outside coverage retained | Dataset/storage contracts |
| FUT-023 | NQ, ES, GC, BTC and future supported instruments | U §10; #37/ENG-01 #28 | Deferred | Instrument/feed/session/cost contract; no interchangeable CME/CFD prices | FUT-022 |
| FUT-024 | Dataset validation and immutable revisions | U §10; #37/#23 | Deferred | Checksums, timezone, gaps, causal coverage and frozen run snapshots | FUT-022 |
| FUT-025 | Python backtesting | U §10; #28 | Deferred | Reproducible reference implementation; causal rules and actual artifact provenance | FUT-001/FUT-024 |
| FUT-026 | Parameter testing and optimization | U §10; #28/AI-01 #30 | Deferred | Preregistered search/budgets, holdout protection, versioned parameters | FUT-025 |
| FUT-027 | Walk-forward testing and statistical power | U §10; #28/#29/#30 | Deferred | Adequate sample/power; IS/OOS/holdout explicit; no leakage | Research contracts |
| FUT-028 | Overfitting/fake-edge detection; robust metrics and expectancy | U §10; #28/#29/#30 | Deferred | Costs, dependence, multiple-testing limits and honest rejection | FUT-025/FUT-027 |
| FUT-029 | Reproducible research runs | U §10; #28/#29 | Deferred | Source/version/parameters/dataset/engine assumptions and results immutable | FUT-003/FUT-024 |
| FUT-030 | Python reference, MT5/MQL5 and NT8/C# parity | U §10; #28/#25/#29 | Deferred | Same datasets/execution assumptions; platform-specific behavior disclosed | Reference/native validation |
| FUT-031 | Trade, fill and PnL comparisons | U §10; #25/#29 | Deferred | Record-level parity evidence; differences classified, no aggregate-only parity claim | FUT-030 |
| FUT-032 | AI Research Workbench and Strategy Builder | U §10; #30/#31 | Deferred; existing proxy/UI preserved | Thesis/spec/human approval; all existing AI safeguards retained | Research/source contracts |
| FUT-033 | Portfolio Lab and Prop Firm Simulator | U §10; #32 | Deferred | Compatible inputs, realistic drawdown/cost/risk rules; labeled model results | Valid reporting/units |
| FUT-034 | AI strategy inspection/modification; reviewable versions/diffs | U §10; #30/#31 | Deferred | Authorized private source access; immutable reviewed changes | FUT-020/FUT-032 |
| FUT-035 | Human approval, backtesting/parity before acceptance; no autonomous live modifications | U §10; #30/#31 | Required invariant | Every change requires review/validation; no autonomous deployment or running-EA mutation | Explicit approval/native evidence |
| FUT-036 | Economic Calendar and Overview intelligence | U §10; #33 | Deferred | Actual event/source/freshness provenance and honest uncertainty | Data/UI specification |
| FUT-037 | Research and forward-performance reporting | U §10; #29/#33 | Deferred | Research/observed/model ledgers separate; valid mappings and coverage | Reporting/native contracts |
| FUT-038 | Initial market-data import from the local ICMarkets MT5 terminal (CFD) and the local NT8 installation (CME futures) | U §B 2026-11-21; DATA-03 #48 | Deferred until Gate 9 | Actual measured coverage recorded per instrument and timeframe; no completeness claimed where gaps or provider limits exist | Myfxbook staging acceptance |
| FUT-039 | Automated CFD updates via Dukascopy (`dukascopy-node`; official JForex historical API as alternative) | U §B; DATA-03 #48 | Deferred until Gate 9 | M1–D1 supported; exact instrument mapping for every asset used; Bid/Ask preserved where available; tick/second data a later expansion | FUT-038 |
| FUT-040 | Scheduled daily incremental CFD downloads with an overlap window | U §B/C; DATA-03 #48 | Deferred until Gate 9 | Idempotent; late or corrected bars absorbed without duplicates; UTC normalized; provenance recorded | FUT-039 |
| FUT-041 | CME futures stay on NT8; manual uploads acceptable; `BarsRequest` AddOn export investigated later | U §C; DATA-03 #48 | Deferred until Gate 9 | Automating requires NT8 running and connected — never described as a standalone cloud feed; CME DataMine excluded under $0 | FUT-038 |
| FUT-042 | ICMarkets, Dukascopy and CME datasets remain independently identifiable; no silent stitching | U §C; DATA-03 #48, DATA-01 #23 | Deferred until Gate 9 | Composite display permitted only with recorded source transitions, measured discontinuities, reconciled sessions/timezones, compatible specifications and source+timestamp shown | FUT-038 |
| FUT-043 | Every Python research run identifies its exact dataset version and source | U §C; DATA-03 #48, ENG-01 #28 | Deferred until Gate 9 | Run record binds dataset version, provider and instrument; no cross-provider substitution | FUT-042 |
| FUT-044 | Ingestion integrity: duplicates/gaps detected, OHLC validated, UTC normalized, immutable raw retained, versioned normalized sets, checksums and manifests | U §C; DATA-03 #48 | Deferred until Gate 9 | Manifest covers provider, instrument, symbol mapping, asset type, timeframe, price type, timezone/session, first/last timestamps, validation results, import timestamp, checksum, futures rollover | FUT-038 |
| FUT-045 | Quote/tick volume is never conflated with exchange-traded volume | U §C; DATA-03 #48 | Deferred until Gate 9 | Field-level distinction preserved through normalization and display | FUT-044 |
| FUT-046 | Dukascopy CFD indices are never substituted for CME futures | U §C; DATA-03 #48 | Deferred until Gate 9 | Instrument identity enforced at ingestion; mismatch rejected rather than corrected silently | FUT-042 |
| FUT-047 | Storage and scheduling assessment under $0 before any provisioning | U §D; DATA-03 #48 | Deferred until Gate 9 | Evaluates D1 suitability (not assumed), local Task Scheduler fallback, existing free infrastructure limits, growth and retrieval cost, access from the static site and the Python engine | FUT-038 |
| FUT-048 | Market-data work does not displace the Myfxbook sequence | U §E 2026-11-21 | Active constraint | Gates 5–10 complete in order first; no implementation, deployment, provisioning or spend for market data before Gate 9 acceptance | Gate 9 |
| FUT-049 | Charts and displays identify data source and latest available timestamp | U §C; DATA-03 #48 | Deferred until Gate 9 | Any market display states its source and freshness; a composite states each contributing source | FUT-042 |
| FUT-050 | Primary research and validation data is CME futures acquired through NT8 and its connected provider | U 2026-11-21 A; DATA-03 #48 | Deferred until Gate 9 | Covers discovery, Python backtesting, optimization, walk-forward and out-of-sample validation, performance comparison, NT8 validation and historical visualization | Myfxbook Gate 9 |
| FUT-051 | NT8 is the acquisition platform, not the data provider; every manifest identifies the real provider chain | U A; DATA-03 #48 | Deferred until Gate 9 | Manifest records actual provider, exchange, instrument and contract, expiry, continuous-contract construction and rollover, session and timezone, timeframe, OHLC field definitions, coverage and missing periods, import/normalization detail, dataset version and checksum | FUT-050 |
| FUT-052 | MT5 parity testing uses the matching broker's own CFD data | U A; DATA-03 #48 | Deferred until Gate 9 | ICMarkets USTEC EA tested against ICMarkets USTEC data; another broker's EA against that broker's data; CME NQ never accepted as proof of broker-specific CFD parity | FUT-050 |
| FUT-053 | The Python research engine is source-aware across CME futures and broker CFDs | U A; DATA-03 #48, ENG-01 #28 | Deferred until Gate 9 | Source identity is a first-class field; CFDs and futures are never treated as the same instrument; runs bind source, dataset version and instrument | FUT-052 |
| FUT-054 | Dukascopy is supplemental only and never merged silently | U A; DATA-03 #48 | Deferred until Gate 9 | Reference and extra CFD coverage only; stored and identified independently; Dukascopy USA100, ICMarkets USTEC and CME NQ never combined into one continuous series; any mapping records the relationship and its limitations | FUT-050 |
| FUT-055 | Combined multi-source charting is a required display capability with identity preserved | U B; DATA-03 #48, UI-12 #13 | Deferred until Gate 9 | Each series keeps provider, broker, instrument and dataset identity; boundaries visible; different instruments never silently continuous; timeframe, timezone and coverage per series; overlays distinguish series; gaps and source transitions identifiable; provenance reachable from the chart; comparisons never modify source data | FUT-054 |
| FUT-056 | Every strategy detail page carries an interactive historical price chart beside the interactive equity curve | U C; LIB-01 #27, UI-12 #13, CHART-01 #49 | Deferred until Gate 9 | Trades inspectable without NT8 or MT5; the chart lives in the Strategy Library, not a standalone charting product | FUT-050 |
| FUT-057 | Price-chart interaction and strategy-specific overlay capability | U C; CHART-01 #49 | Deferred until Gate 9 | Candlestick with zoom, pan and crosshair; useful timeframe controls; FVG zones, opening ranges, breakout levels, support/resistance and other strategy-defined levels, zones and conditions; exact entry and exit markers; trade detail on marker selection; navigation across sessions and trades; dataset, instrument, provider and timeframe identified | FUT-056 |
| FUT-058 | Chart overlays are generated from the strategy's actual defined logic, never assumed | U C; CHART-01 #49 | Deferred until Gate 9 | Not every strategy uses FVGs or opening ranges; visual elements exist only where the strategy defines them; actual strategy events are visually distinct from explanatory annotations | FUT-057 |
| FUT-059 | Chart integrity is bound to the recorded research run | U C; CHART-01 #49, DATA-01 #23 | Deferred until Gate 9 | Same dataset, strategy version, parameters, execution model and recorded trade/execution events as the associated backtest; no approximate signal reconstruction and no invented markers; reproducible from the run and its evidence | FUT-057, FUT-043 |
| FUT-060 | OHLC-first data policy | U D; ENG-01 #28 | Deferred until Gate 9 | OHLC default for the initial engine; M1 and higher where justified; tick is not a dependency; no tick storage or infrastructure built | FUT-050 |
| FUT-061 | Tick data requires separate justification, assessment and approval | U D; DATA-03 #48 | Deferred until Gate 9 | Considered only when a specific strategy or execution-parity question cannot be answered with OHLC; proposal must cover cost and storage and be explicitly approved | FUT-060 |
| FUT-062 | Storage efficiency governs every dataset decision | U D; DATA-03 #48 | Active constraint | No unnecessarily large datasets; timeframe set follows strategy need; growth measured before expanding coverage | FUT-060 |
| FUT-063 | ForexFactory feeds the Overview economic calendar and, if feasible, news | Owner directive 2026-11-27; OVW-01 #33 | Backlog — source design | Calendar uses the real weekly feed server-side with bounded caching, schema validation, timezone/DST conversion, source/observation time and honest stale/unavailable states; BLS remains an official cross-check. News is link-only unless a supported/licensed feed exists; no scraping around Cloudflare, copied article bodies or fabricated events | #33; source terms confirmation |

## Small UI requirements and existing acceptance boundaries

| ID | Requirement | Source / parent | Status | Acceptance criteria | Dependencies |
|---|---|---|---|---|---|
| UI-R001 | Mobile sidebar behavior and hover timing | U §10; TASK-02 #2; D-30 | Accepted subsets preserved; broader audit not repeated | Retain accepted 500ms mouse dwell, phone five-item/More, tablet/Desktop-site distinctions | Native browser/device regression |
| UI-R002 | Mobile drag, empty-space interactions and moving logo expansion | U §10; #2/#15 | Accepted subsets preserved | Continuous drag/reverse/dismissal; measured logo expansion; no click-through | Native interaction/motion proof |
| UI-R003 | Desktop dragging and hover/pin behavior | U §10; #2/#14 | Accepted subsets preserved | No motion/hold/pin regressions or unrelated redesign | Desktop regression |
| UI-R004 | Mobile safe areas, full-page scrolling and clipping/right shifts | U §10; #19/#14/#15/#20 | Mixed: safe-area subset accepted; remaining reports retained | No clipped content/controls/horizontal shift at actual target modes; preserve scrolling | Viewport/device proof |
| UI-R005 | Light selected-state visibility; control colors and hover text | U §10; #7/#6/#8 | Accepted subsets preserved; remaining scope pending | Readable resting/selected/hover/focus across both themes | UI contrast/keyboard proof |
| UI-R006 | Subtle system-accent tint | U §10; UI-08 #9 | Deferred | Restrained accessible tint; no unapproved palette overhaul | Theme specification |
| UI-R007 | Strategy-row readability and Monitor scrolling | U §10; #11/#13/#17/#20 | Pending; existing delivery preserved | Legible rows, safe sorting, contained scrolling and visible active selection | Data/UI scope |
| UI-R008 | Physical-device acceptance | U §10; #14/#19/#15 | Pending | Actual target-device user confirmation; emulator evidence never substitutes | Delivered/live candidate |
| UI-R009 | Previously reported small defects not explicitly repeated in latest list | Historical ledger; #13/#15/#26/#30 | Coverage reconciliation pending | Retain light Parameters border, account-layout/timestamp/back-gesture and Builder history/layout/connection-parity reports; no silent deletion | Historical ledger/issue audit |

## Official limits / API sources verified in this preflight

- [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) and [pricing](https://developers.cloudflare.com/workers/platform/pricing/): Free 100,000 requests/day and 10ms CPU per HTTP/Cron invocation; five account Cron Triggers. Waiting on network does not count as CPU.
- [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) and [pricing](https://developers.cloudflare.com/d1/platform/pricing/): Free 5M reads/day, 100k writes/day, 5GB account storage, 500MB/database, ten databases, 50 queries/invocation, seven-day Time Travel.
- [D1 FAQ](https://developers.cloudflare.com/d1/reference/faq/): quota exhaustion produces errors; it is not permission to upgrade or delete user data.
- [Myfxbook API](https://www.myfxbook.com/api): IP-bound one-month sessions, logout revocation, broker-local timestamps, last-50 transaction history and daily endpoints. This is documentation, not an authenticated connectivity test. Actual returned daily-field availability must be proven before claiming equity coverage.

These are current official documentation checks, not proof of the actual account plan, remaining quota, CPU performance, egress compatibility or billing configuration.

## 2026-11-21 staging-boundary checkpoint

[Sanitized Free/staging evidence](../research/evidence/MYFXBOOK-FREE-STAGING-2026-11-21.json): selected Free plan, dedicated empty D1/new closed Worker, 5/5 staging tests, 14/14 AI regressions, exact remote module hash and health/private 401 proof. No credentials, Myfxbook calls, user schema/SQL query, actual CPU/D1 row usage, CI, production deployment or monitoring acceptance. Owner OAuth and full authenticated feasibility remain next; all other requirement statuses are unchanged.

## Delivery status of this register

The [canonical latest-directive register snapshot](https://github.com/EricOsas/edgeos/issues/26#issuecomment-7052140180) is posted on INT-02 #26; local commit/delivery state is recorded in Git and AI-HANDOFF, with no branch push or CI run. Verified in this batch: 100 unique rows, six fields per row, relative links resolve, preserved proposal hash/ref unchanged. Complete historical migration remains pending. This is requirement preservation, not proof of implementation, actual Free account-plan verification, provisioning, CI, deployment, live connector success or acceptance. Historical inaccessible-session limits remain unchanged.

**DeepAI — EdgeOS implementation agent**
