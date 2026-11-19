# Protected Myfxbook Account Linkage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `executing-plans` or `subagent-driven-development` when implementation is explicitly authorized. Execute the bounded tasks with review checkpoints; repository/user delegation restrictions take precedence. CTX-02 is not part of this plan.

**Goal:** Link an existing Myfxbook account to an authenticated EdgeOS owner, preserve honest account observations, and record explicit deployment ownership without requiring broker passwords or inventing executions.

**Architecture:** Keep the existing static EdgeOS site and add a separately approved private connector. Broker/terminal publication into Myfxbook remains unchanged. The connector owns Myfxbook site credentials/session, immutable imports, owner/account authorization and bounded sync; the frontend receives only an allowlisted account view. Research JSON and account observations remain separate.

**Tech Stack:** Existing vanilla HTML/CSS/JS frontend. Proposed private service: Node 24 built-in HTTP, crypto and SQLite APIs, with no frontend framework/build dependency. This is a plan-stage proposal, not a selected host, installed runtime or approved paid service. The host, runtime, storage engine and transport adapter are selected only at the Private-Service Architecture Decision Gate below, which must be approved before Task 1 implementation.

---

## Authority, limits and execution gates

- Approved design: [Myfxbook first slice](../../research/MYFXBOOK-FIRST-SLICE-2026-11-11.md), including [user publisher/password context](../../research/evidence/USER-CORRECTIONS-2026-11-11.json).
- Owners: INT-02 #26; INF-01 #24 for service/auth/hosting/cost; DATA-01 #23 for import/observation contracts; INT-01 #25 for complete native executions and reconciliation.
- User-approved decisions: encrypted **Myfxbook site** credentials/session for automatic reconnection; existing five-minute EA Publisher as primary; optional MT5 native path only where investor credentials already exist; no broker master/investor password custody; read-only account sync. Do not ask again.
- Official API findings are documentation research, not authenticated verification. Preserve IP-bound sessions, last-50 completed history, missing documented stable completed-trade IDs/magic, and unresolved broker-local timezone.
- **Task 0 status (2026-11-15): approved.** Tasks 1–8 planning and bounded offline code preparation may proceed under this plan. Approval does not resolve GitHub App OAuth vs other owner auth, EU Node 24, SQLite vs other storage, host/provider, egress policy, region, costs/cap, backups, retention or deletion schedule. Lock those during Task 1 / INF-01 design before spend, deployment, real credential storage, authenticated Myfxbook request, scheduled job, or site proxy/configuration change.
- **Code/live-service gate:** This plan is not itself implementation authorization. Before implementation, obtain explicit approval of the bounded code batch; before any live-service or authenticated-provider action, obtain separate approval after the concrete service/auth/transport/storage/retention/cost packet is approved. An offline fixture-only approval does not permit real credentials or provider requests.
- **Runtime release gate:** Any later frontend runtime batch follows existing commit/push/CI/browser/single-site protocol. Never publish private database files, account JSON, credentials or service configuration. No second site, paid Myfxbook update product, broker connection change, order action or Python research engine run belongs here.

## Task 0 — Record approved boundary and unresolved choices

**Files:** `docs/research/MYFXBOOK-PRIVATE-SERVICE-DECISION.md`; INF-01 #24; this plan.

- [x] Record approval of encrypted Myfxbook site credential/session storage, EA Publisher primary, optional existing-investor-credential MT5 native path, no broker password custody and read-only sync.
- [ ] Keep GitHub App OAuth, EU Node 24, SQLite, host/provider, egress IP stability, region, cost cap, backup/access controls and retention as explicit candidates; do not describe any as selected.
- [ ] During Task 1 / INF-01 planning, compare concrete options with evidence and record exact user-approved values. No hosting purchase or deployment before that approval.
- [ ] Keep code-batch approval distinct from live-service/authenticated-provider approval. Task 0 alone grants planning scope, not runtime/service execution.

**Expected proof:** The approved boundary is recorded; unresolved deployment/service decisions remain explicit. No host, auth provider, database, spend, service deployment or authenticated provider call is inferred from Task 0.

## File ownership for the later code batch

| File | Single responsibility |
| --- | --- |
| `services/myfxbook/contracts.mjs` | Request/response allowlists, source/time/freshness semantics; reject broker-secret fields. |
| `services/myfxbook/vault.mjs` | Authenticated encryption with external key; no logging or plaintext persistence. |
| `services/myfxbook/store.mjs` | Owner-scoped private persistence and atomic imports; chosen Task 0 database adapter. |
| `services/myfxbook/provider.mjs` | Documented Myfxbook calls, safe errors and bounded serialized session renewal. |
| `services/myfxbook/sync.mjs` | Import provenance, preserved multiplicity, partial-window/gap and last-good state. |
| `services/myfxbook/mapping.mjs` | Explicit deployment/account intervals and unattributed/manual provenance. |
| `services/myfxbook/http.mjs` | Approved authentication/transport adapter, CSRF and owner/account checks. |
| `js/accounts.js` | Separate Accounts view state; no mutation of research Monitor/Overview data. |
| `index.html`, `css/app.css`, `js/app.js` | Bounded Accounts mount and existing navigation hook, only after UI/code approval. |
| `tests/myfxbook-*.test.mjs` | Offline contract, vault, authorization, provider, import and mapping proofs. |
| `tests/myfxbook-accounts-browser.js` | Native UI state, phone/desktop, theme, keyboard and reduced-motion proof. |
| `tests/fixtures/myfxbook/*.json` | Explicitly synthetic, sanitized, test-only provider fixtures; never runtime account data. |

The service directory is private repository code, not part of the public publisher manifest. Keep the existing static package's account-data exclusion; no `data/accounts.json` is created.

## Contracts to pin before implementation

```js
// Private connection record: external owner identity is backend-verified.
const connection = {
  id: 'internal-connection-id', ownerId: 'verified-owner-subject', provider: 'myfxbook',
  sourceMethod: 'ea-publisher', // 'ea-publisher' | 'mt5-native' | 'unknown'; owner-reported
  expectedPublisherMinutes: 5, // owner expectation, never an observed SLA
  encryptedCredentials: 'opaque-vault-record', encryptedSession: 'opaque-vault-record',
  state: 'disconnected', // connected | syncing | auth-required | sync-error | disconnected
  lastFetchUtc: null, lastSuccessfulSyncUtc: null
};
// Owner-visible account view is constructed, never spread from a provider object.
const accountView = {
  id: 'internal-account-id', provider: 'myfxbook', platform: 'MT5', currency: 'USD',
  maskedBrokerId: '••••1234', sourceMethod: 'ea-publisher', sourceMethodProvenance: 'owner-reported',
  expectedPublisherMinutes: 5, providerLastUpdateText: null,
  fetchedAtUtc: null, lastSuccessfulSyncUtc: null,
  brokerTimezone: { status: 'unresolved', zone: null, provenance: null },
  summary: null, openTrades: [], openOrders: [], recentHistory: [], dailyObservations: [],
  historyCoverage: 'last-50-provider-transactions', possibleGap: false,
  attribution: 'Unattributed'
};
```

`summary` preserves native-currency provider values and availability; it does not calculate FX/R/percentage without their required bases. Cash flows and other history row types remain provider transactions, not fabricated completed strategy trades. Internal row IDs and content hashes are observation provenance, not broker tickets.

## Private-Service Architecture Decision Gate — required before Task 1 implementation
**Status: pending. Tasks 1–8 must not begin until this gate is explicitly approved.** Architecture must not be decided by writing Task 1.
- Decision record: [Myfxbook architecture decision gate 2026-11-18](../../research/MYFXBOOK-ARCHITECTURE-DECISION-GATE-2026-11-18.md).
- Required areas: EdgeOS owner authentication; host/provider and region; backend runtime; database/storage; Myfxbook auth and API limits; credential encryption and key custody; owner authorization and sessions; TLS, proxy trust, CORS and logging; stable egress/IP policy; backups and recovery; retention/deletion/disconnect; sync cadence and rate limits; cost and spending cap; rollback and failure behaviour.
- Each area already carries candidates, compatibility, security, operational risk, cost and a **recommendation explicitly labelled as not approved**. Official Myfxbook and Cloudflare pricing pages were read on 2026-11-18; the ≈$5/month Workers Paid figure and D1 inclusions are theirs, not a purchase.
- Three approvals stay separate: (1) Task 0 boundary — approved 2026-11-15; (2) this architecture/infrastructure approval — pending; (3) bounded code plus live-service/authenticated-provider approval — pending.
- The gate must record, at minimum: the selected host and region, the owner-auth mechanism, the storage engine, the encryption-key custody mechanism, the cost cap, the retention defaults, and the explicit statement that no paid Myfxbook product is purchased.
- If the user declines a recommendation, the amended choice is written into this plan and the decision record before Task 1 starts. Remaining Tasks 1–8 keep their current order and dependencies after that.
## Task 1 — Lock request, source and time contracts with failing tests

**Files:** `services/myfxbook/contracts.mjs`; `tests/myfxbook-contracts.test.mjs`; sanitized fixtures.

- [ ] Write and run contract tests before implementing normalization:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateConnect, normalizeAccountView } from '../services/myfxbook/contracts.mjs';

test('an EA-published account needs only Myfxbook site credentials', () => {
  assert.deepEqual(validateConnect({email:'owner@example.invalid',password:'TEST-ONLY',sourceMethod:'ea-publisher'}),
    {email:'owner@example.invalid',password:'TEST-ONLY',sourceMethod:'ea-publisher'});
});
test('broker and unknown secret fields fail closed', () => {
  for (const field of ['masterPassword','investorPassword','brokerPassword','session','ownerId']) {
    assert.throws(() => validateConnect({email:'owner@example.invalid',password:'TEST-ONLY',[field]:'TEST-ONLY'}));
  }
});
test('broker-local update text never becomes a guessed UTC timestamp', () => {
  const view=normalizeAccountView({currency:'USD',lastUpdateDate:'2026-11-01 10:00:00'},
    {id:'a',sourceMethod:'ea-publisher',expectedPublisherMinutes:5,fetchedAtUtc:'2026-11-01T12:00:00Z'});
  assert.equal(view.providerLastUpdateText,'2026-11-01 10:00:00');
  assert.equal(view.brokerTimezone.status,'unresolved');
  assert.equal(view.fetchedAtUtc,'2026-11-01T12:00:00Z');
  assert.equal(view.attribution,'Unattributed');
});
```

- [ ] Run `node --test tests/myfxbook-contracts.test.mjs`; expect a missing-module/export failure initially, then prove each semantic assertion fails before its implementation.
- [ ] Implement strict request-key validation and explicit response construction against the contracts above. Do not copy raw provider objects, invitation URLs, credentials, broker account IDs or unknown fields into a frontend response.
- [ ] Add passing tests for native/unknown method provenance, empty/malformed responses, nonfinite values, native-currency preservation and row-type distinctions. Keep provider-local text and UTC fetch timestamps in separate fields.
- [ ] Re-run the tests and commit the contract/fixture batch. Test-only values never enter runtime assets or account claims.

## Task 2 — Private persistence and encrypted credential custody

**Files:** `services/myfxbook/vault.mjs`, `store.mjs`; `tests/myfxbook-vault.test.mjs`, `myfxbook-store.test.mjs`.

- [ ] Write failing tests for owner/account isolation, wrong-key/tampered-ciphertext rejection, no plaintext in database/backup/log bytes, disconnect deletion and atomic failed-import rollback.
- [ ] Implement AES-256-GCM with a random 12-byte IV per encryption, 16-byte authentication tag, versioned envelope and externally supplied 32-byte key. Authenticate `ownerId + connectionId + recordKind` as associated data so records cannot be swapped across owners/connections. Validate envelope/key lengths before decryption.
- [ ] Persist `connections`, `accounts`, `import_batches`, `observations` and `deployment_mappings` privately. Every read/write includes the backend-verified owner and internal account/connection scope; never authorize by an account ID alone. Use parameterized queries and database transactions. The approved Task 0 storage adapter owns durable backups and locking.
- [ ] Pin uniqueness to `(owner, connection, account, endpoint, canonicalPayloadHash)` for an identical snapshot/import; observation identity is `(batchId, rowOrdinal)`. Preserve repeated indistinguishable rows within one provider response. Do not add a unique constraint on row content fingerprints.
- [ ] Test disconnect during sync: cancel/fence future work, delete credentials/session, try provider logout without blocking local deletion, and reject a late response from the revoked connection generation. Observation retention/deletion follows the user's separately chosen policy, not a hidden side effect.
- [ ] Run `node --test tests/myfxbook-vault.test.mjs tests/myfxbook-store.test.mjs`; commit only after all tests pass. Real credentials remain forbidden until the private-service/live-auth gate passes.

## Task 3 — Documented provider adapter and bounded reconnection

**Files:** `services/myfxbook/provider.mjs`; `tests/myfxbook-provider.test.mjs`.

- [ ] Build fixture transport tests for `login.json`, `logout.json`, `get-my-accounts.json`, `get-open-trades.json`, `get-open-orders.json`, `get-history.json` and date-bounded `get-data-daily.json`. Check exact API methods against the official document again before a later live connection; do not assume an undocumented get-account/force-update endpoint or account rate limit.
- [ ] Test secret query/body/error strings containing `TEST-ONLY` never appear in returned errors or captured application/proxy logs. Successful authenticated calls are not made in this planning/fixture batch.
- [ ] Implement an injected HTTPS transport with finite request timeout and allowlisted provider origin/methods. Upstream URL/query/response bodies stay inside the private adapter. Return safe typed failures (`provider-unavailable`, `invalid-response`, `auth-required`) rather than raw fetch/provider error objects.
- [ ] Serialize work per connection. On a documented expired/IP-invalid session, allow at most one serialized login renewal and one replay per sync attempt; invalid credentials stop as `auth-required`. Unknown provider error codes do not trigger guessed re-login loops. Pin the actual documented/authenticated error mapping at the later read-only verification gate.
- [ ] Test two concurrent expired requests share one renewal; timeouts/invalid credentials stop; other owners/connections never reuse a session or pending promise. Test controlled egress change with the Task 0 policy, not an invented refresh-token mechanism.
- [ ] Run `node --test tests/myfxbook-provider.test.mjs`; commit the fixture-proven adapter. No browser-facing call is made directly to Myfxbook.

## Task 4 — Honest, atomic account observations and freshness

**Files:** `services/myfxbook/sync.mjs`; `tests/myfxbook-sync.test.mjs`.

- [ ] Write failing tests for identical re-fetch, duplicate equal-content rows, partial response, 50-row window advance, missing overlap, unresolved timezone and preservation of the last good view on failure.
- [ ] Normalize an import with private provider account ID, internal account/connection/owner, endpoint, response checksum, row ordinal, provider-local text, UTC fetch time and source revision. Preserve original provider values and row multiplicity. Repeating an identical payload reuses its observation batch and records a new fetch receipt; it does not create duplicate execution rows.
- [ ] Stage each sync and commit atomically only after its required responses validate. On failure, retain the previous successful account view and show a separate sync/auth failure state. Open trades/orders remain snapshots; daily observations remain separate from recent history.
- [ ] Always label completed activity **Recent history — last 50 provider transactions**. No API pagination/complete-ledger claim is invented. Mark `possibleGap` when overlap/coverage cannot be proved; fewer than 50 rows alone do not prove complete historical coverage.
- [ ] Keep publisher expected cadence, provider last-update text, EdgeOS fetch time and last successful sync separate. A successful Refresh with unchanged provider data is a successful fetch, not fresh trading activity. Never force publication, change an EA, require investor credentials on the publisher path, or replace missing data with research JSON.
- [ ] Add bounded manual sync first. Enable unattended jobs only at the approved scheduling/service gate; polling faster than publication is not a promised freshness improvement. Persist job generation/connection scope so disconnect cancels later writes.
- [ ] Run `node --test tests/myfxbook-sync.test.mjs`; commit after every failure/coverage case passes.

## Task 5 — Explicit deployment/account mapping, never guessed ownership

**Files:** `services/myfxbook/mapping.mjs`; `tests/myfxbook-mapping.test.mjs`.

- [ ] Write failing tests for absent mapping, platform/version mismatch, overlapping exclusive intervals, unknown broker timezone, ambiguous local time, and account totals/magic/comments falsely presented as trade ownership.
- [ ] Require internal strategy, implementation, exact version, deployment, account, platform, effective interval and explicit user confirmation. Missing implementation/version provenance is unavailable, not inferred from a name or current defaults. Preserve the execution chain and existing research-run independence.
- [ ] Reject overlapping exclusive-account deployment intervals. Transactions remain **Unattributed** unless both a valid exclusive interval and a verified time conversion support manual interval attribution. Unresolved/DST-ambiguous provider-local time prevents that attribution; do not guess an offset.
- [ ] Record attribution as `manual-interval` with confirmation/mapping/time provenance. It is never called native broker-ticket proof. Magic/comment/content fingerprints remain diagnostic hints. Complete trade reconciliation remains INT-01's later stable-ID/full-coverage source.
- [ ] Run `node --test tests/myfxbook-mapping.test.mjs`; commit the bounded mapping rules. Do not add account-versus-research performance aggregation or strategy equity calculations.

## Task 6 — Protected owner API and live-service readiness gate

**Files:** `services/myfxbook/http.mjs`; `tests/myfxbook-http.test.mjs`; approved Task 0 service configuration kept outside public runtime assets.

- [ ] Write failing HTTP tests: unauthenticated requests, owner A requesting owner B's connection/account, forged visitor headers, CSRF/replayed mutation, unapproved origin, disconnect racing sync and accidental secret fields in responses.
- [ ] Implement the approved Task 0 authentication adapter and derive owner identity from verified credentials, never body/path/query fields. Reject missing/failed authentication before provider/database work. Apply owner/account checks to every operation, including jobs, reads, connect, sync, mapping and disconnect.
- [ ] Expose only protected connection/account operations. Credential submission uses a TLS POST body to the private connector, never browser URLs, localStorage or a Myfxbook direct proxy. Responses use the pinned allowlist; logs omit secrets, raw URLs, raw account responses and broker IDs. Verify actual gateway/proxy access logs independently of application logger tests.
- [ ] Run `node --test tests/myfxbook-http.test.mjs` plus Task 0's concrete sign-in/logout/CSRF/owner-isolation tests. Fail closed if the auth/transport adapter or secret/log boundary is not verified.
- [ ] Present a sanitized readiness packet before any user authentication: source, approved host/cost, verified owner/transport, vault/key custody, session/egress policy, retention and cancellation, fixture results and rollback. Only then ask the user to authenticate directly in the approved interface for one read-only account probe. Never request a password/token in chat or connect a broker.

## Task 7 — First usable Accounts view within existing EdgeOS navigation

**Files:** `js/accounts.js`, the Accounts section of `index.html`, bounded styles in `css/app.css`, existing section hook in `js/app.js`; `tests/myfxbook-accounts-browser.js`.

- [ ] Before UI implementation, present the bounded Accounts layout using existing EdgeOS tokens and obtain its required design/code approval. Keep Accounts in the existing More/sidebar navigation; the five phone items and full Strategy Library label do not change.
- [ ] Write browser tests first for disconnected, credential submission, loading, selected account, empty open/history data, provider lag, fetch failure, authentication-required and disconnect/retention confirmation. Validate keyboard focus/errors/password-manager/paste support and safe credential handling without using real secrets in test artifacts.
- [ ] Render native-currency account summary; masked broker ID; owner-reported EA Publisher/MT5 native/Unknown method; expected cadence; provider update text and separate UTC fetch/success times. Show open trade/order snapshots, last-50 recent provider transactions and daily observations in distinct surfaces. Missing/unknown values and coverage gaps remain visible.
- [ ] Read only the protected owner API. Create no static account JSON. Existing `renderLiveMonitor()`/Refresh still read historical research data; do not relabel them as actual account monitoring or replace their source. The separate Accounts Refresh must say it fetches available Myfxbook data.
- [ ] Verify phone 280/320/375/430 and landscape, tablet/Desktop-site and desktop; both themes, native keyboard/focus, reduced motion, slow/error/stale states and unauthorized reads. Preserve selection, period, portfolio restore, Close, More and all trading calculations/data.
- [ ] Commit/push the bounded runtime slice and pass exact-source non-deploying CI/browser/data/publisher gates. Publish only reviewed public assets to the existing slug after a freshly reconciled base, then verify live bytes/behavior and keep the implementation issue open for user testing.

## Task 8 — Evidence, acceptance and next boundary

**Files:** Sanitized `docs/research/evidence/MYFXBOOK-FIRST-SLICE-implementation.json`, INT-02/INF-01 evidence, project checkpoint/backlog/changelog/index; never raw provider captures.

- [ ] Run `node --test tests/myfxbook-*.test.mjs`, existing non-deploying checks and the native Accounts/navigation gates on the exact proposed source. Record individual results, failed/unrun checks and hashes; a planning audit is not execution of these tests.
- [ ] For the later authorized read-only probe, record masked account selection, owner authorization, encryption/session behavior, provider-versus-fetch freshness, coverage limits, timezone status, failure recovery and disconnect. Keep raw response/credential/account artifacts outside committed/public evidence.
- [ ] Confirm no broker passwords/actions, paid update product, new site, research/source-data changes, public account assets or fabricated execution IDs/FX/R/percentage. Prove provider fingerprints preserve multiplicity and are not execution identity.
- [ ] Hand off the live Accounts slice for user verification. Complete native executions, strict research/execution comparison, automatic strategy attribution, broader Library/Overview and Python/OHLCV generation remain later separately authorized scopes.

## Acceptance map and plan self-review

| Requirement | Task/proof |
| --- | --- |
| EA Publisher primary; optional native path; no investor prerequisite/broker secrets | 1, 4, 7; request contract and UI flow. |
| Encrypted Myfxbook login/session, external key and disconnect | 2, 3, 6; vault/database/log/cancellation tests. |
| Owner/account isolation independent of site visibility | 0, 2, 6; verified authentication and cross-owner HTTP/storage tests. |
| IP-bound session, bounded renewal and no invented endpoints/quota | 0, 3; fixture and later read-only provider proof. |
| Last-50 limitation, multiplicity, idempotency and coverage uncertainty | 2, 4; repeated/duplicate/window/gap fixtures. |
| Broker-local/provider text distinct from UTC fetch; native currency | 1, 4, 5, 7; time/value contract and view tests. |
| Honest deployment mapping and Unattributed default | 5; version/platform/overlap/time/ownership tests. |
| Preserve research/actual ledgers and existing navigation/calculations | 4, 7, 8; source-byte and browser regressions. |
| Host/auth/log/retention/cost, code and live-auth gates remain separate | 0, 6, 8; explicit approval/readiness receipts. |

Self-review: the file map has one owner per concern; source/fetch/attribution terminology is consistent; missing IDs/timezones/host approvals are explicit fail-closed gates rather than invented defaults. Concrete service/auth choices and actual Myfxbook error behavior are deliberately not asserted as verified. No implementation acceptance suite or authenticated connection has run in this planning batch.

**Next gate:** Review this bounded plan and the concrete INF-01 private-service decision packet. Authorize code and service/live-auth work separately. The encrypted-credential and publisher-path decisions are settled; CTX work is not a prerequisite.

**OpenCode — EdgeOS implementation agent**
