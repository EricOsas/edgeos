# Myfxbook Accounts–Portfolio architecture decision gate — 2026-11-18

**Canonical issues:** [INT-02 #26](https://github.com/EricOsas/edgeos/issues/26) (provider scope), [INF-01 #24](https://github.com/EricOsas/edgeos/issues/24) (private service, auth, storage, cost), [PRIV-01 #40](https://github.com/EricOsas/edgeos/issues/40) (public/private data boundary).
**Status:** proposal. Nothing in this document is approved architecture except the Task 0 boundary recorded below. No hosting has been purchased, no service deployed, no credential stored and no authenticated Myfxbook request made.

## 1. What is already decided (Task 0, 2026-11-15)

- Encrypted server-side custody of the **Myfxbook site** credential (email/password) and, if used, a provider session token. Never broker master/investor passwords.
- EA Publisher remains the primary Myfxbook monitoring path; the MT5 native connector is optional and only when investor credentials already exist.
- Account integration is read-only. Order placement or modification is out of scope.
- Research ledger and actual execution ledger stay separate.
- No paid Myfxbook update product, no broker connection change, no order action.

Nothing below reopens those points. The user is not asked to re-decide them.

## 2. Verified provider facts this gate depends on

Source: official Myfxbook API page, retrieved 2026-11-18.

- Authentication is `login.json` with email + password, returning a `session`. There is no documented OAuth, token or API-key flow.
- **Sessions are IP-bound, have a 1-month TTL, and are revoked with `logout.json`.**
- `get-history` returns only the **last 50 transactions** per account.
- Transaction timestamps are in the **broker's local time zone**; no offset is supplied.
- Available read methods: `get-my-accounts`, `get-watched-accounts`, `get-open-trades`, `get-open-orders`, `get-history`, `get-daily-gain`, `get-gain`, `get-data-daily`, widget/outlook methods.
- The API documents access to personal information only; community-outlook has a documented 100/day free limit. No documented numeric limit exists for the account methods, so callers must self-limit and fail closed on unexpected 4xx.
- Login response shape confirms the `{"error":true,"message":"Wrong email/password.","session":""}` contract (probed 2026-11-18; no credentials sent).

Consequence that drives most of this gate: because sessions are IP-bound and the EdgeOS host has no guaranteed static egress IP, EdgeOS should **mint a fresh session for each sync run** and treat stored sessions as disposable cache, not as a durable credential.

## 3. Decision areas

Each area lists candidates, compatibility, security, operational risk, cost, and a clearly labelled **recommendation (not approved)**. Every area still needs explicit user approval.

### 3.1 EdgeOS owner authentication

| Candidate | Compatibility | Security | Ops risk | Cost |
| --- | --- | --- | --- | --- |
| GitHub OAuth app, pinned immutable numeric user ID | Works with the existing private repo and GitHub identity | Strong: no new password store; identity bound to a stable numeric ID | OAuth app registration, callback URL config | Free |
| Email magic-link/one-time code | Provider-independent | Medium: needs a mail sender and code store | Deliverability, abuse handling | Free to low |
| Static owner bearer token in a Worker secret | Simplest | Weak operationally: single long-lived secret, no session model, no revocation UX | Rotation discipline | Free |

**Recommendation (not approved):** GitHub OAuth for the single owner, pinning the numeric GitHub user ID in configuration, with server-side sessions in signed `HttpOnly`, `Secure`, `SameSite=Lax` cookies and a CSRF double-submit token. This adds no password custody and no mail infrastructure.

### 3.2 Hosting/provider and region

| Candidate | Compatibility | Security | Ops risk | Cost |
| --- | --- | --- | --- | --- |
| Cloudflare Workers + D1 (extend existing `edgeos-ai` account) | Already deployed on this account; `nodejs_compat` supplies Node APIs; secrets handled by Wrangler | Good; no server OS to patch | Worker egress IP is not guaranteed static | Workers Paid from $5/month; D1 included on paid plan |
| Cloudflare Workers + external Postgres (Neon/Supabase) | Adds a second vendor and TLS hop | Good | Extra credential and quota surface | Usage-based, separate account |
| Dedicated VPS (EU region) with Node 24 + SQLite | Static egress IP possible | Higher: OS patching, firewall, TLS renewal owned by us | Highest operational load | ~$5–10/month plus maintenance |
| GitHub Actions as the only runtime | Already used for sync | Weak: no request-path authorization | Cannot serve the owner API | Free tier minutes |

**Recommendation (not approved):** Cloudflare Workers paid plan plus D1 in a single Cloudflare account, region chosen by D1's nearest-region placement, with the static site staying on here.now unchanged. Revisit a static-IP VPS only if Myfxbook proves hostile to per-run logins.

### 3.3 Backend runtime

Candidates: Cloudflare Workers with `nodejs_compat` (Node 24 APIs available where implemented), plain Workers runtime without Node compatibility, or a Node 24 container/VPS.

**Recommendation (not approved):** Workers with `compatibility_date` ≥ 2026-11-01 and `nodejs_compat`; keep new backend code framework-free ES modules matching `services/ai/worker.mjs`. Node 24 is the local/CI test runtime; the Worker runtime is not literally Node 24, so all backend modules must stay dependency-free and pass tests in both environments.

### 3.4 Database and durable storage

| Candidate | Compatibility | Security | Ops risk | Cost |
| --- | --- | --- | --- | --- |
| Cloudflare D1 (SQLite) | Native to the chosen runtime, migrations in SQL | Good; no public IP; access only through the Worker binding | Row-level write limits on free tier | Included in Workers Paid (5 GB, 25 B rows read/month) |
| Neon Postgres | Strong relational features | Requires a second secret and TLS path | Connection pooling from Workers needs care | Free tier then usage-based |
| Supabase Postgres | Bundled auth/storage | Broader trust surface than needed | Project pause on idle free tier | Free tier then usage-based |
| SQLite file on VPS | Simplest locally | Manual backup discipline | Single disk failure loses data | VPS cost only |

**Recommendation (not approved):** D1. Store only account observations, links, mappings and audit events; never store the encryption key in the same database.

### 3.5 Myfxbook authentication and API limits

**Recommendation (not approved):** server-side `login.json` per sync run, immediate `logout.json`, discard the session after use, never persist the password outside encrypted custody, and self-limit to one login plus a small fixed number of read calls per account per run. Treat `get-history` as a bounded 50-transaction window and mark completeness explicitly. Store broker-local timestamps verbatim with a source-timezone flag; do not silently convert.

Unresolved and requiring a live authorized test later: whether Myfxbook tolerates repeated logins from varying IPs, whether two-factor authentication exists on the account, and whether `get-my-accounts` covers all monitoring modes.

### 3.6 Credential encryption and key custody

**Recommendation (not approved):** AES-256-GCM with a per-user data key derived from a root key held as a Worker secret (`wrangler secret put`), which lives outside D1, outside Git and outside public assets. Store ciphertext, IV and key version in D1. Key rotation re-wraps data keys without re-encrypting rows. Developer machines never hold production keys.

### 3.7 Owner authorization and session management

**Recommendation (not approved):** every private route resolves the session to the pinned owner ID and rejects everything else; no "hidden route" security; per-account checks on every read; 12-hour idle session expiry with rotation on re-auth; explicit logout revoking server-side sessions.

### 3.8 TLS, proxy trust, CORS and logging

**Recommendation (not approved):** HTTPS only with Cloudflare-terminated TLS; trust `CF-Connecting-IP` only because traffic cannot reach the Worker any other way; `Access-Control-Allow-Origin` restricted to the here.now production origin plus explicit localhost development origins (no `*`); `Cache-Control: no-store` on all private responses; structured logs that record event, owner ID, account ID and status but never credentials, session tokens or account values.

### 3.9 Stable egress or IP restrictions

**Recommendation (not approved):** do not buy static-IP infrastructure now. Because sessions are IP-bound, each run mints and discards a session, so a changing egress IP costs one extra login, not a failure. If Myfxbook returns repeated login throttling in an authorized live test, the fallback is the VPS option in 3.2 with a fixed IP.

### 3.10 Backups and recovery

**Recommendation (not approved):** rely on D1 time-travel/automated backups with a documented restore drill; keep a weekly encrypted logical export in private storage outside the database; never place backups in public runtime assets or the repository's published package.

### 3.11 Retention, deletion and disconnect behaviour

**Recommendation (not approved):** observations retained 180 days rolling by default (configurable), connection audit events 12 months, credentials deleted immediately on disconnect with a revocation record, and a hard delete path that removes account rows, mappings and stored ciphertext. Deleting a Myfxbook profile must not delete research data or strategy records.

### 3.12 Synchronization cadence and rate limits

**Recommendation (not approved):** 30-minute scheduled sync matching the current GitHub Actions cadence, one manual refresh per account with a 60-second cooldown, exponential backoff on provider errors, and a "stale after 2× cadence" freshness flag surfaced in Accounts.

### 3.13 Hosting and operational cost limits

| Item | Recommendation (not approved) | Estimated cost |
| --- | --- | --- |
| Workers Paid plan | Required for cron, D1 and CPU headroom | from $5/month |
| D1 usage | Fits included limits at single-user volume | $0 incremental |
| Myfxbook | Existing free account, no paid update product | $0 |
| here.now | Existing site, no plan change | $0 |
| **Total** | | **≈ $5/month, hard cap via Workers spending limit** |

### 3.14 Rollback and service failure behaviour

**Recommendation (not approved):** versioned Worker deploys with one-command rollback; backward-compatible D1 migrations only; the public site must keep working when the private service is down; Accounts must show "Account data unavailable" rather than stale or zeroed figures when sync or auth fails.

## 4. Capability levels and their boundaries

**Level 1 — account monitoring (this plan):** read-only Myfxbook observations, portfolio mapping, freshness and connection state. No EA source required.

**Level 2 — strategy access (future):** private, versioned storage of EA/strategy source in the backend, AI analysis only through the authenticated backend with the user's authorization. Source must never enter public static assets, and model providers receive only what the user authorizes.

**Level 3 — live strategy control (future, not designed here):** requires an authenticated execution bridge to the trading terminal, per-account/per-strategy permissions, versioned parameter changes, human approval, deployment records and rollback. EdgeOS must not claim it can modify a running EA until that bridge exists.

Monitoring is independent of EA source code. A Myfxbook link must work whether the account is monitored by EA Publisher, MT4/MT5 direct or another supported Myfxbook method; what differs is only the freshness and completeness metadata EdgeOS records.

## 5. Data model (proposed, not implemented)

```
edgeos_user(id, github_user_id, created_at)
provider_profile(id, user_id, provider, display_name, status, created_at, last_verified_at)
provider_credential(profile_id, ciphertext, iv, key_version, updated_at)
provider_account(id, profile_id, provider_account_id, name, broker, currency, kind, first_seen_at, last_seen_at)
account_link(id, provider_account_id, edgeos_account_id, created_at, created_by)
observation_snapshot(id, provider_account_id, fetched_at, provider_generated_at, freshness, source_method)
observation_daily(id, provider_account_id, date_local, balance, equity, profit, deposit_currency, timezone_basis)
observation_open(id, snapshot_id, kind, symbol, side, lots, open_price, profit, opened_at_local)
observation_history(id, provider_account_id, provider_txn_ref, closed_at_local, symbol, profit, comment, magic, raw_index)
sync_event(id, profile_id, started_at, ended_at, outcome, http_status, error_code)
audit_event(id, user_id, action, target, created_at)
```

Rules: provider identifiers are preserved as source metadata; the same provider account seen through two profiles resolves to one `provider_account` row; mapping is explicit and never inferred from symbols; missing provider fields stay `NULL` and are described as unavailable, never zero-filled.

## 6. Security requirements recorded as architectural constraints

- A real authentication and authorization boundary must exist before any private credential or account data is stored.
- Private account data is never served from public static assets.
- Private API responses require authorization, use `no-store`, and restrict CORS to approved origins.
- HTTPS and secure cookie/session handling everywhere; CSRF protection on state-changing routes; rate limits and session expiry.
- Sensitive credentials encrypted at rest; keys outside the database and repository.
- Tenant/account-level authorization checks on every private read.
- Logs redact credentials, tokens and account values; connection, disconnection and sync events are recorded without secrets.
- A disconnect/revocation path exists; retention and deletion behaviour is defined.
- Public application assets and private user data are physically and logically separate.
- The model must extend to multiple users later without a redesign.

## 7. Approval packet — three separate gates

1. **Task 0 design boundary:** approved 2026-11-15. Not reopened here.
2. **This architecture and infrastructure gate:** pending. Requires the user to approve, or amend, the recommendations in section 3, especially hosting/cost (≈$5/month Workers Paid), owner authentication (GitHub OAuth), storage (D1) and retention defaults.
3. **Bounded code implementation and live-service/authenticated-provider gate:** pending. Separate approval after 2, covering an offline fixture implementation, then a live authorized Myfxbook test.

No hosting purchase, deployment, credential storage, scheduled job or authenticated provider request is authorized until gate 2 and then gate 3 are granted.

**OpenCode — EdgeOS implementation agent**
