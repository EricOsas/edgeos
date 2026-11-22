# Myfxbook Accounts–Portfolio architecture decision record — 2026-11-19

**Canonical issues:** [INT-02 #26](https://github.com/EricOsas/edgeos/issues/26) (Myfxbook monitoring and history limits), [INF-01 #24](https://github.com/EricOsas/edgeos/issues/24) (Private authentication, storage and scheduled processing).
**Status:** Architecture planning record. Task 0 boundary is approved; Tasks 1–8 implementation remain blocked behind Gate 2 (user approval) and Gate 3 (code/live verification). No hosting purchased, no backend deployed, no credentials stored, and no authenticated provider request made.

---

## 1. Already approved decisions (Task 0 boundary)
- Encrypted server-side custody of the **Myfxbook site** credential (email/password) and disposable session tokens. Never broker master or investor passwords.
- EA Publisher remains the primary Myfxbook monitoring path; MT5 native integration is optional and only used when existing investor credentials are available.
- Account integration is strictly read-only. Order placement or modification is out of scope.
- Research ledger (Python backtests / OHLCV data) and actual execution ledger (Myfxbook observed trades) remain logically and physically separate.
- No paid Myfxbook update product, no broker connection change, no order action.

---

## 2. Recommended options
- **Hosting/Runtime:** Cloudflare Workers (using `nodejs_compat`, compatibility date ≥ 2026-11-01) running dependency-free ES modules matching `services/ai/worker.mjs`, combined with Cloudflare D1 (SQLite) for structured durable storage.
- **Owner Authentication:** GitHub OAuth app pinning a stable numeric GitHub user ID, with server-side sessions stored in signed `HttpOnly`, `Secure`, `SameSite=Lax` cookies and double-submit CSRF tokens. Adds no password custody or mail infrastructure.
- **Database/Storage:** Cloudflare D1 for account links, mappings, observation snapshots, daily observations, open trades, history, and audit events.
- **Encryption-Key Custody:** AES-256-GCM with per-user data keys derived from a root master key held as a Worker secret (`wrangler secret put`), stored outside D1, outside Git, and outside public assets.
- **Session Handling & IP Stability:** Mint a fresh session per sync run via `login.json`, perform read operations, and immediately revoke via `logout.json`. Treat stored sessions as disposable cache, avoiding dependency on a static egress IP.
- **Region & Egress:** Cloudflare's global edge infrastructure with D1 regional placement; fallback to a dedicated EU VPS (Node 24 + SQLite) only if Myfxbook exhibits IP-bound login throttling in authorized live tests.
- **Sync Frequency & Scheduling:** 30-minute scheduled cron trigger matching current GitHub Actions cadence, plus one manual refresh per account with a 60-second cooldown and exponential backoff.
- **History Limitations & Retention:** Treat `get-history` as a bounded 50-transaction window; retain observation snapshots for 180 days rolling, audit events for 12 months, and provide an immediate credential disconnection/revocation and hard-deletion path.
- **Backups & Recovery:** Cloudflare D1 time-travel/automated backups plus weekly encrypted logical exports stored in private secure object storage; never placed in public runtime assets.
- **Cost Limits & Operational Risks:** Workers Paid plan ($5/month) with strict spending limits; zero incremental D1 cost within included limits.

---

## 3. Alternatives and trade-offs
- **Dedicated VPS vs. Cloudflare Workers + D1:** VPS offers guaranteed static egress IP but introduces OS patching, firewall maintenance, TLS certificate renewal, and higher operational overhead ($5–10/month). Workers + D1 leverages existing deployment infrastructure with zero server maintenance, relying on per-run login to bypass static IP requirements.
- **GitHub OAuth vs. Static Bearer Token / Magic Link:** Static token is simplest to implement but weak operationally (single long-lived secret, no session expiry or revocation UX). Magic link requires an external email delivery service and code storage. GitHub OAuth leverages existing repository identity without password management.
- **Neon/Supabase Postgres vs. Cloudflare D1:** Postgres provides advanced relational extensions but adds external connection pooling overhead, extra secrets, and external vendor dependencies. D1 is native to Cloudflare Workers, transactional, and included in Workers Paid.

---

## 4. Decisions still requiring user approval
1. **Hosting & Cost:** Approval of Workers Paid plan (≈$5/month) and D1 usage.
2. **Owner Authentication:** Approval of GitHub OAuth app integration for single-owner identification.
3. **Storage & Retention:** Approval of D1 database schema, 180-day rolling observation retention, and backup procedures.
4. **Credential Custody:** Approval of AES-256-GCM encrypted server-side custody of Myfxbook site credentials.

---

## 5. Implementation dependencies
- **[INF-01 #24](https://github.com/EricOsas/edgeos/issues/24):** Private authentication, secure storage, and scheduled worker infrastructure.
- **[INT-02 #26](https://github.com/EricOsas/edgeos/issues/26):** Myfxbook API integration contracts, error handling, and history window boundaries.
- **[DATA-01 #23](https://github.com/EricOsas/edgeos/issues/23):** Canonical metric contracts and ledger separation.
- **Gate 2 Approval:** Explicit user sign-off on the architectural recommendations in this record before any implementation code, secret storage, or live connector provisioning is authorized (Gate 3).

---
**OpenCode — EdgeOS implementation agent**
