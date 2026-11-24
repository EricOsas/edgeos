# Accounts view on the EdgeOS site — design spec (draft for approval)

Date: 2026-11-24. Status: **awaiting user approval**. No code until approved (AGENTS.md:
accounts restructure requires a written spec).

## Problem

The Accounts section on the live site is the PRIV-01 placeholder: `js/app.js` renders
"Accounts remain unavailable until a private authenticated service exists" and the served
bundle contains **no** fetch of `data/accounts.json` and no `/api/accounts` reference
(verified against production bytes, 2026-11-24). The 30-minute Myfxbook sync still commits
`data/accounts.json`, but the file is deliberately unserved (404, `.assetsignore`).

So the owner has no daily view. The staging Worker prototype is **out of scope** by the
owner's decision: only the EdgeOS site counts.

## Goal

The site's Accounts section shows the owner's live Myfxbook account view, refreshed daily,
visible only to the owner.

## Non-goals

- Multi-user accounts, sharing, or invitations.
- Writing to Myfxbook or any broker. Read-only.
- The staging Worker, its D1, or its cron.
- Strategy variants (separate issue).

## Recommended shape

1. **Data path.** Keep `myfxbook-sync.yml` as the producer: it already writes
   `data/accounts.json` and commits to `main`. Re-enable it once step 2 exists so the
   commit is useful again.
2. **Delivery.** The site Worker (`services/ai/worker.mjs`, already routed for `/api/*`)
   gains `GET /api/accounts`: imports the JSON at bundle time, returns it only to an
   authenticated owner, `Cache-Control: no-store`, never sets a public cache header.
   The file stays unserved as a static asset.
3. **Auth.** Single owner, no user table: `POST /api/session` takes an owner passphrase,
   compares it against a Worker secret (constant-time), sets a signed `HttpOnly; Secure;
   SameSite=Strict` cookie (HMAC over issue time + owner id, 30 days), rate-limited per IP.
   `GET /api/accounts` rejects anything without a valid cookie with 401 and no body.
   GitHub OAuth (as prototyped on staging) is the alternative if multi-device revocation
   matters; it is heavier and not recommended for the first slice.
4. **Render.** `renderAccounts()` fetches same-origin `/api/accounts`, shows the last-sync
   timestamp, and on 401 shows a sign-in form instead of the placeholder.

## Why this is the smallest correct version

- No new service, no D1, no second deploy target: the site Worker already exists.
- The data never becomes a public asset, so PRIV-01 containment is preserved.
- Re-enabling the sync restores daily freshness, and the push-deploy loop becomes the
  delivery mechanism again — but now the payload is gated.
- Swapping the bundle for D1 later is a route-internal change, invisible to the page.

## Security requirements

- `/data/accounts.json` must stay 404 (public probe stays in the guard tests).
- No payload in logs, no payload in error bodies, no payload in URLs.
- Constant-time passphrase comparison; HMAC key only in Worker secrets.
- Cookies: HttpOnly, Secure, SameSite=Strict, path `/`; 30-day expiry; sign-out route.
- The bundle contains account data by design; treat Worker deploys as handling private data.

## Acceptance criteria

1. Unauthenticated `GET /api/accounts` → 401, empty body.
2. `GET /data/accounts.json` → 404 from production.
3. After sign-in, the Accounts section shows the snapshot, its timestamp, and refreshes on
   reload without a stale cache.
4. The next scheduled sync commit becomes visible on the site within one deploy without
   any manual step.
5. Guard tests cover 1–2 and fail if the file becomes publicly reachable.

## Open questions for the owner

- Passphrase + HMAC cookie, or GitHub OAuth?
- Which numbers must be visible daily (balances, open positions, equity curve, all)?
- Is 30 days the right session length for a daily-use panel?
