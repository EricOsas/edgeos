# Myfxbook Free staging boundary — implementation plan

> **For agentic workers:** follow TDD task-by-task; this bounded infrastructure batch does not authorize production or claim full monitoring completion.

**Goal:** Verify the actual Free account, create a dedicated empty staging D1 and a closed staging Worker, and prove its public health/private denial boundary before any credential entry.

**Architecture:** The new Worker is independent of `services/ai/worker.mjs` and has no static assets, provider credentials, scheduled jobs or outbound fetch. D1 is bound but no schema/data is written in this batch. Private requests fail closed until the separate owner-OAuth/authenticated-feasibility batch supplies the required security boundary.

**Tech stack:** Workers Free, D1 Free, dependency-free ES modules, Node 24 `node:test`.

## Scope and existing work

Work only on `feat/myfxbook-free-backend`; keep preview at `24b56b4`, untracked proposal hash unchanged, production config/source and here.now untouched. Related issues #24/#26 only. No paid fallback, plan change, account JSON read or new subscription.

## Task 1 — billing/resource gate

- [x] Read selected account Workers plans: explicit `Free`, `$0`, `Current plan`.
- [x] Read subscriptions (empty), D1 inventory (empty), Worker inventory (only edgeos-ai), existing Worker schedules (empty).
- [x] Record these sanitized findings and date; never use `usage_model=standard` alone as proof of billing plan.

## Task 2 — fail-closed boundary under TDD

Files: create `services/myfxbook/backend/worker.mjs`, `tests/myfxbook-staging.test.mjs`, `wrangler.myfxbook-staging.jsonc`.

- [x] Write runnable guards first: exact staging identity/entry, no public asset binding, no Cron/provider bindings, health excludes account/credential data, exact staging flags and D1 binding required, all private/mutating requests rejected without consuming the body or querying D1.
- [x] Run `node --test tests/myfxbook-staging.test.mjs`; observe missing implementation/config guards fail.
- [x] Implement only `GET /health`: JSON reports environment, read-only and `configured:false`; all remaining routes return a generic unauthorized/not-found response. No fetch, console log, secrets or data query.
- [x] Run the test and `node --check` on both MJS files; production AI regressions remain a separate unchanged-source gate.

## Task 3 — dedicated Free resources

- [x] Recheck Free gate and exact staging names before writes.
- [x] Create D1 `edgeos-myfxbook-staging` through the authenticated account API; store only returned DB UUID in the staging config. No existing resource modification.
- [x] Upload the tested module as new Worker `edgeos-myfxbook-staging`, binding only ENVIRONMENT=staging and MYFXBOOK_DB to that new D1 UUID; leave Cron and observability disabled initially. No secret values in tool results.
- [x] Read back module/metadata and inventory. Verify production Worker metadata unchanged, staging module exact to local bytes and D1 remains empty.
- [x] Verify stage `/health` reports read-only/unconfigured; private/account/order/source paths denied. HTTP responses do not prove actual CPU metrics or authenticated provider compatibility.

## Task 4 — next actual-provider gate

- [x] Register staging-only OAuth app (GitHub application 4040723, public client ID Ov23lic1ug6nD0i8lZzD), exact staging callback, no wildcard/device flow. No user OAuth authorization or client-secret transfer occurred.
- [ ] Establish GitHub OAuth owner identity `90114746`, exact callback/origin/state, short-lived in-memory cross-origin authorization and secure secret custody before credential entry.
- [ ] User authorizes the OAuth application and enters Myfxbook credentials directly into protected staging EdgeOS, never chat.
- [ ] Run real same-invocation login/list/details/daily gain+data/open trades+orders/history/logout with bounded calls and sanitized results; measure actual CPU/D1/provider requests.
- [ ] If IP/CPU/quotas fail, preserve observations and test only verified-free Actions/local alternatives; never Paid/VPS fallback.

Tasks 4's authentication/credential workflow is not represented as complete by this initial boundary. Full schema/sync/UI/security/recovery and production approval remain subsequent bounded work under the user's overall authorization.

**DeepAI — EdgeOS implementation agent**
