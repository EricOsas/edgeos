# Accounts view on the EdgeOS site — design (rev 2, 2026-11-24)

Status: **draft for owner approval**. Supersedes rev 1, which proposed bundling the snapshot
into the deployment. That coupling is rejected: account refreshes must never require a Git
commit or a production deploy.

## 1. Target architecture

```
Myfxbook (read-only)                    Cloudflare account (Free plan only)
        |                                        |
        |  HTTPS, bounded, no session kept       |
        v                                        v
  [ scheduled sync ] --writes--> [ D1: accounts schema ] <--reads-- [ GET /api/accounts ]
        ^                                        ^                          ^
        |                                        |                          |
  Cron Trigger 0 */6 * * *            same Worker script            owner session cookie
  (only after approval)            (edgeos-ai, services/ai/worker.mjs)          |
                                                                          [ site UI ]
```

One Worker (`edgeos-ai`), one D1 database, one origin. No second Worker, no second site,
no KV/R2, no Pages Function. The site's static assets stay exactly as they are: the snapshot
is never written to `data/accounts.json` and never served as an asset.

Request/data flow:

1. Cron (or a manual admin call) invokes the sync handler in the Worker.
2. The handler decrypts the Myfxbook credential for the owner's connection, reads the account
   (balance, equity, positions, orders, history), and writes one observation plus child rows
   into D1 inside a single transaction with the sync watermark.
3. The browser asks `GET /api/accounts`; the Worker checks the owner session, reads the latest
   observation per connection and its open positions, and returns JSON with `no-store`.
4. The page renders balances, positions and the freshness state derived from `observed_at`.

Bindings proposed on `edgeos-ai`: `DB` (D1) and secrets `ACCOUNTS_AUTH_MODE`,
`OWNER_GITHUB_ID` (if OAuth), `MYFXBOOK_ENCRYPTION_KEY`. No binding exists yet; adding them
is a deploy-time change and therefore part of the approval, not of local code.

**Why the public path stays closed:** `wrangler.jsonc` serves assets from `.` with
`run_worker_first: ["/api/*"]`. Account data lives only in D1, so there is no file to guard.
`data/accounts.json` remains excluded by `.assetsignore` and the existing guard test
(`tests/publish-privacy-guard.test.mjs`) keeps failing if that changes.

## 2. Authentication

Owner decision pending: GitHub OAuth (owner-ID restricted) or passphrase session.

Until it is chosen, the boundary is implemented and fails closed — see
`services/accounts/auth.mjs`: `ACCOUNTS_AUTH_MODE` unset or unrecognised means deny; a
recognised but unimplemented mode returns 501; no route reads D1 before the gate passes.

Requirements the eventual verifier must meet:

- Single owner enforced server-side, not by hiding UI.
- Session cookie: `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/`, signed (HMAC), 30 days.
- Explicit sign-out that invalidates the cookie; expiry checked on every request.
- CSRF: `POST /api/session` requires same-origin `Origin`/`Sec-Fetch-Site`; mutating routes
  are avoided entirely — the accounts API is read-only.
- Rate limiting on the sign-in route (per IP and per cookie), failed attempts logged to
  `audit_log` without the attempted secret.
- Unauthenticated `GET /api/accounts` returns 401 with no data and no storage read.

## 3. Data model

`services/accounts/schema.sql`, applied to D1. Eight tables, no account data in the file.

| Table | Purpose | Key constraint |
|---|---|---|
| `accounts` | identity only (label, broker, account number, currency) | unique provider+broker+number |
| `connections` | one per account+source method | `UNIQUE(account_id, source_method)` |
| `account_observations` | point-in-time balance/equity/floating P/L/gain/drawdown | `UNIQUE(connection_id, observed_at)` |
| `open_positions` | positions at an observation | `UNIQUE(connection_id, observed_at, ticket)` |
| `pending_orders` | working orders at an observation | `UNIQUE(connection_id, observed_at, ticket)` |
| `history_trades` | closed trades | `UNIQUE(connection_id, ticket)` |
| `sync_runs` | attempt, outcome, budget used, watermark | append-only |
| `audit_log` | owner actions and auth events | append-only |

Source provenance: `source_method` is on `connections` **and** copied onto every observation,
so history stays truthful after a method switch. Values: `ea-publisher`, `mt5-native`,
`unknown` (CHECK enforced).

Time: every timestamp is ISO-8601 UTC (`Z`). `connections.provider_timezone` records what the
provider reported so a naive local time can be reconstructed for display; conversions happen
once, at write time.

Unavailable fields: stored as `NULL`, with `field_coverage` (JSON) on each observation naming
what the source could not supply. A missing value is never coerced to `0`, and the UI prints
an em dash rather than a number.

Switching EA Publisher → MT5 native: add a second `connections` row for the same `accounts`
row; never rewrite history. The API returns both connections until the old one is marked
`retired`, so migration cannot produce a duplicate account or a gap in the series.

Staging data: the staging D1 (`e174c70c-…`) is **not** touched or dropped. If it holds the only
copy of a real snapshot, an import script copies it through the same constraints; the
migration is additive and reversible by deleting the new database.

## 4. Synchronization

- Cadence: every 6 hours (`0 */6 * * *`), the approved interval. **Not armed** in this design.
- Read-only: no write endpoint, no order actions, no broker password custody.
- Credential: the existing encrypted envelope, decrypted inside the invocation, never logged,
  never cached, no persistent provider session between runs.
- Idempotent: re-running the same window writes nothing new (unique keys), and updates are
  upserts keyed by connection+timestamp/ticket.
- Bounded: a request budget per run (currently 40 statements), a wall-clock guard, and
  backoff with a cap on 429/5xx.
- Atomic: observation + positions + orders + watermark in one D1 batch; a failed partial run
  writes `sync_runs.outcome='failed'` and leaves the previous observation intact.
- States on `connections.status`: `pending`, `active`, `stale`, `failed`, `deferred`, `retired`.
  `deferred` means the provider asked us to wait; the watermark is unchanged so the window is
  retried, never skipped. The API derives freshness from `observed_at`, not from the state.

## 5. API and interface

`GET /api/accounts` → 200, `Cache-Control: no-store`:

```json
{ "generated_at": "...",
  "accounts": [{ "account_id": "...", "label": "...",
    "connection": { "id": "...", "source_method": "ea-publisher", "status": "active",
                    "last_success_at": "..." },
    "latest": { "observed_at": "...", "balance": 0, "equity": 0, "floating_pl": 0,
                "gain_pct": 0, "drawdown_pct": 0, "currency": "USD",
                "positions_count": 0, "field_coverage": {} },
    "freshness": { "state": "fresh|stale|unknown", "age_minutes": 0 },
    "open_positions": [{ "ticket": "...", "symbol": "...", "side": "buy",
                         "volume": 0, "open_price": 0, "current_price": 0,
                         "stop_loss": null, "take_profit": null, "unrealized_pl": 0 }] }] }
```

Owner decision pending: the metric set. Baseline proposed: balance, equity, floating P/L,
gain and drawdown where available, open positions, last sync and freshness. No equity curve
until the history confirms it.

Chart and attribution stay hidden in this batch (review decision 2026-11-24). Required before
either can be enabled:

- Equity curve: dated balance/equity observations (they exist per window) **plus** known
  deposits/withdrawals; closed trades alone cannot reconstruct equity.
- Attribution: trade-level strategy identity with enough history; the provider's 50-transaction
  history cap is not a complete ledger, so a breakdown would be misleading today.

The containers stay in the DOM (`#acc-equity-canvas`, `#acc-legend`, `#acc-curve-note`) and stay
hidden; enabling each is a later, data-backed change.

UI states: signed out → sign-in form (never the old placeholder once auth ships); 401 → form;
503/500 → "accounts unavailable" with the reason, no fake zeros; stale → values shown with the
observation time and a stale marker.

## 6. What exists in the tree now (local, uncommitted to main, not deployed)

- `services/accounts/schema.sql` — the eight tables above.
- `services/accounts/auth.mjs` — fail-closed owner gate.
- `services/accounts/store.mjs` — latest-observation snapshot read with freshness.
- `services/accounts/api.mjs` — routes, headers, 401/503/500 handling.
- `services/ai/worker.mjs` — one dispatch line before the AI routes.
- `tests/accounts-api.test.mjs` (11) and `tests/accounts-schema.test.mjs` (7) — all passing.

No cron trigger, no `scheduled` export, no binding, no deploy, no push.

## 7. Decisions pending the owner

1. Authentication method: GitHub OAuth (owner-ID) or passphrase.
2. Which metrics must appear on the daily view.
3. Session length (30 days proposed).
4. Whether the six-hour sync is armed at all, and whether sync credentials stay in the
   Worker secret store or move to the existing encrypted envelope in D1.

## 8. Free-plan budget (verified against Cloudflare docs, 2026-11-24)

| Limit | Free plan | Our projected use |
|---|---|---|
| Worker requests | 100,000/day (all Workers, resets 00:00 UTC) | ~30/day: 4 cron + ~20 page loads + retries |
| Worker CPU | 10 ms per invocation | **unmeasured — see risk below** |
| Cron Triggers | 5 per account on Free; each firing counts as a Worker request | 1 trigger, 4 firings/day |
| D1 databases | 10 per account | 1 (new, separate from staging) |
| D1 storage | 5 GB total, 500 MB per database | ~32 KB/day for 8 accounts ≈ 12 MB/year |
| D1 rows read | 5,000,000/day | ~900/day |
| D1 rows written | 100,000/day | ~576/day (8 accounts × 4 windows × ~18 rows) |

Sources: Workers limits, Workers pricing, D1 limits, D1 pricing (developers.cloudflare.com).

**Measured 2026-11-24** with `tools/bench-accounts-sync.mjs` (Node 24, Windows, 200 full write runs,
20 rows written per run): **1.84 ms CPU p50, 1.88 ms p95** per run, 1.8–2.3 ms wall. Against the
10 ms limit that is roughly 18% of budget, so a six-hour cron with one account per invocation needs
no cadence reduction. Caveat: Node is not the Workers isolate; D1's statement transfer is network
time and does not count as CPU. The margin is wide enough that neither mitigation is needed, and a
deployed measurement is still the confirmation step before arming cron.

**Provider adapter** (`services/accounts/providers/myfxbook.mjs`): login → accounts → open trades →
history → logout, credentials injected by the caller, session dropped in `finally`, passwords never
logged or echoed in error details. Codes: `unconfigured` (no credentials, zero network calls),
`unauthorized`, `rate-limited` (429, 60-minute retry), `not-found` (account absent from the provider
list — never a zero balance), `unavailable` (network, retried once by the handler). Fixture-tested
against the same contract the sync handler consumes.

## 9. Session authentication (chosen 2026-11-24)

Owner decision: **passphrase session** (mode `passphrase`); GitHub OAuth stays unimplemented behind 501.

- `POST /api/session` with `{"passphrase": "…"}` → `200 { ok, expires_at }` and
  `Set-Cookie: edgeos_accounts_session=<exp>.<hmac>; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`.
  `Secure` is added everywhere except localhost/127.0.0.1 so local proof works over http.
- `DELETE /api/session` → `200` and `Max-Age=0`.
- The signature is HMAC-SHA256(secret, `v1:<exp>`); the passphrase is compared in constant time over
  SHA-256 digests. Wrong passphrase → `401 invalid-passphrase`, no cookie.
- Worker secrets, never in the repo or the browser bundle: `ACCOUNTS_AUTH_MODE=passphrase`,
  `ACCOUNTS_PASSPHRASE`, `ACCOUNTS_SESSION_SECRET`. Missing either → `/api/session` 501 and
  `/api/accounts` 401; no storage read happens before the gate.
- Lifetime is 7 days. Rotating `ACCOUNTS_SESSION_SECRET` revokes every session at once — that is the
  only revocation mechanism, which is deliberate for a single-owner deployment.
- Residual risk: no per-IP attempt throttling in the Worker. The passphrase is long and compared
  constantly; a Cloudflare rate-limit rule on `/api/session` is the mitigation to add before the
  production arming step.

## 10. Acceptance criteria (to verify once approved and deployed)


1. `GET /api/accounts` without a session → 401, empty body, no D1 read.
2. `GET /data/accounts.json` → 404 in production.
3. Signed in, the section shows the latest observation with its timestamp and freshness.
4. A sync run updates the page with no deploy, no commit, no cache clear.
5. A failed or deferred run leaves the previous observation visible and marks it stale,
   never zero.
6. Guard tests fail if account data becomes a public asset again.
