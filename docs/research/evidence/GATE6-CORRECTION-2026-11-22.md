# Gate 6 correction — Cloudflare CPU semantics and sync cadence

**Date:** 2026-11-22
**Scope:** correction and clarification only. No implementation, no deployment, no cron trigger created, no schema change, no provider experiment.
**Preserves:** the original Gate 6 record in `MYFXBOOK-FREE-STAGING-2026-11-21.json` (`gate6Feasibility`) is unchanged. This addendum sits beside it and supersedes its CPU interpretation only.

## 1. What was wrong in the first Gate 6 report

Two claims were stated with more confidence than the evidence supports.

1. **"Platform D1 round trips dominate the measured CPU."** Not established. Cloudflare's limits page states CPU time measures how long the CPU spends executing Worker code, and that "waiting on network requests (such as `fetch()` calls, KV reads, or database queries) does not count toward CPU time". D1 query latency is therefore *excluded* from CPU time by definition, so it cannot be offered as the explanation for measured CPU. The remaining overhead is unlocated.
2. **The 10 ms limit was treated as a hard per-request cutoff.** Cloudflare documents the opposite: "Each isolate has some built-in flexibility to allow for cases where your Worker infrequently runs over the configured limit. If your Worker starts hitting the limit consistently, its execution will be terminated according to the limit configured."

Both are corrections to interpretation, not to the numbers. Every measured figure below stands.

## 2. Corrected CPU semantics

Sources: [Limits](https://developers.cloudflare.com/workers/platform/limits/), [Metrics and analytics](https://developers.cloudflare.com/workers/observability/metrics-and-analytics/), [Profiling CPU usage](https://developers.cloudflare.com/workers/observability/dev-tools/cpu-usage/).

- Workers Free: **10 ms CPU per HTTP request and per Cron Trigger**. Paid: 5 min, default 30 s.
- **CPU time excludes waiting** on `fetch()`, KV, or database queries. Wall time includes it. The two are different measurements and must never be reported as one.
- The runtime allows **rollover CPU time** for requests below the limit. The metrics page states higher quantiles "may appear to exceed CPU time limits without generating invocation errors because of a mechanism in the Workers runtime that allows rollover CPU time for requests below the CPU limit."
- Exceeding the limit produces **Error 1102** (`Worker exceeded resource limits`), recorded in analytics as invocation outcome `exceededCpu` / status `exceededResources`.
- Workers only increment timers on I/O for security reasons, so `performance.now()` inside a deployed Worker **cannot** be used as a CPU stopwatch. Profiling is the documented method: `wrangler dev`, press `D`, Profiler tab, replay production-like requests.

## 3. The 10 ms versus 22.98 ms observation, resolved

It is no longer "unexplained". The p99 of 22.98 ms is a **rollover** observation: individual requests that run above the configured limit do not fail while the isolate has accumulated flexibility, and the analytics quantiles show that overrun. The documented consequence is conditional and adverse: if the Worker "starts hitting the limit consistently, its execution will be terminated according to the limit configured".

So the correct statement is: **CPU headroom is real but borrowed and revocable.** Rollover is not extra capacity, is not deterministic, is not visible before it is withdrawn, and must not be planned against. A design that routinely needs 15–23 ms per invocation is relying on rollover.

## 4. Measurement methodology and limits

**Query (Cloudflare GraphQL analytics, read-only):**
`viewer.accounts(filter:{accountTag:"5c6bfb5ef42bac73bff5e5523ea2945d"}).workersInvocationsAdaptive(filter:{scriptName:"edgeos-myfxbook-staging", datetime_geq, datetime_leq})` selecting `sum{requests errors subrequests}`, `quantiles{cpuTimeP50 cpuTimeP99 durationP50 durationP99}`, `dimensions{datetime}` and `dimensions{status}`.

**Window:** 2026-11-15 → 2026-11-22, hourly buckets, 76 buckets returned.

**What the numbers are:**

| Figure | Value | Nature |
|---|---|---|
| Requests | 95 | exact sum |
| Errors | 0 | exact sum |
| Subrequests | 104 | exact sum |
| CPU p50 | 2.823 ms | reservoir-sampled quantile |
| CPU p99 | 22.984 ms | reservoir-sampled quantile |
| Invocation outcomes | `status=success`, 95 requests, 0 errors | exact, single bucket |

**Correction to the earlier phrasing:** 76 hourly buckets are **not** 76 requests. They are 76 time buckets covering 95 requests, so most buckets hold one or two requests. Any "range" quoted per endpoint class is a **set of per-bucket quantile values that happened to contain one or two requests each** — not a minimum/maximum over a proper sample, and not a per-request measurement with a known denominator.

**Unavailable and not estimated:**

- Exact sample count per endpoint class. Analytics exposes `scriptName`, `status` and `datetime` dimensions, not URL path, so requests cannot be attributed to `/api/provider/probe` versus `/api/provider/accounts` by query. The endpoint ranges in the original report were derived by correlating bucket timestamps with this session's own request log, which is a weak attribution method with no measured denominator.
- Reservoir-sampling depth, and therefore the confidence interval on any quantile.
- Any `exceededResources` event: there is none in the window, so no observed enforcement.
- Isolated CPU attribution between our JavaScript and runtime work. Not obtained. It remains **unknown**.

Local Node measurements (probe list 1.05 ms, deep 1.25 ms, AES-GCM encrypt 0.39 ms, decrypt 0.35 ms) are **reference measurements of our own code**, run outside workerd. They bound what our code could cost; they do not prove what production CPU it accounts for, and they say nothing about runtime work.

## 5. Cadence reconciliation

The approved architecture records an **initial 30-minute Cron cadence plus throttled manual refresh**. The first Gate 6 report modelled a daily sync instead. That was a proposed change, presented as if it were the design. It is not approved and this document does not approve it.

Both schedules, using the same projection — one three-account sync per run, one Worker invocation per run, 15 provider calls, 13 D1 reads, 10–25 D1 writes. All figures are **projections**, not measurements; no sync exists yet.

| Metric | Option A — 30 min (approved) | Option B — daily (proposed) |
|---|---|---|
| Runs/day | 48 | 1 |
| Worker invocations/day | 48 | 1 |
| Provider calls/day | 720 | 15 |
| D1 reads/day | 624 | 13 |
| D1 writes/day | 480–1,200 | 10–25 |
| Worker invocations/month | 1,440 | 30 |
| Provider calls/month | 21,600 | 450 |
| D1 reads/month | 18,720 | 390 |
| D1 writes/month | 14,400–36,000 | 300–750 |

**Against Free limits, at Option A's worst case:** requests 48 of 100,000/day (0.05 %), D1 reads 624 of 5,000,000/day (0.012 %), D1 writes 1,200 of 100,000/day (1.2 %), one cron trigger of five. Option B is roughly 48× smaller again.

**Conclusion:** D1 and Worker quotas are not the deciding factor at either cadence — both have orders of magnitude of headroom. The two constraints that actually discriminate are:

1. **Per-invocation CPU**, which is identical per run and therefore unaffected by cadence. 48 runs per day do not make any single run cheaper or dearer; they only repeat it.
2. **Provider login frequency.** Option A implies 48 fresh Myfxbook logins per day, because sessions are IP-bound and never stored. The earlier 429 observations establish burst throttling exists; the provider's sustained threshold is **unknown**. Claiming 720 calls/day and 48 logins/day are safe would be unsupported.

Manual refresh usage is separate from both columns and is not modelled here.

## 6. Remedies — candidates for Gate 7, none implemented

| Candidate | Likely benefit | What it does not do |
|---|---|---|
| Batch D1 reads and writes | Fewer round trips, so less wall time and less statement-building work; may reduce CPU, **unmeasured** | Cannot be claimed to fix CPU until profiled |
| Changed-only writes with watermarks | Fewer writes and less processing; smaller D1 write totals | Does not reduce reads, and needs a watermark that is itself read |
| Cap and resume backfills | Bounds a single run's work | Must be resumable and must not skip history — an interrupted capped backfill that marks completion is worse than no cap |
| One invocation per account | Smaller per-run CPU | Multiplies logins per sync by account count, so it trades CPU against provider throttle risk |

## 7. Consequences for Gate 7

Unchanged and now explicitly conservative: Gate 7 must **measure a real sync under representative conditions** with production-like data, and must not rely on rollover CPU allowance. The specific obligation is a DevTools CPU profile of an actual sync path (and a production analytics reading after a real scheduled run), not an inference from local benchmarks.

## 8. Verdict after correction

**PASS WITH CONDITIONS** — unchanged in substance, better founded. Quotas, storage, cron and request volume carry four orders of magnitude of headroom at either cadence. CPU is measured above the configured limit at the tail and is only tolerated by rollover, which is revocable; the condition remains that a real sync must be profiled and brought inside the limit before Gate 7 closes.

**Open decision requiring user approval:** the cadence itself. 30-minute is the recorded architecture; daily was my proposal and is not approved. The choice must weigh freshness against 48 provider logins/day at unknown sustained-throttle risk, not against D1 quota, where both options are negligible.

---

# Part 2 — CPU work map, invocation splitting, cadence matrix (2026-11-22)

Follow-up requested after the first correction. Still read-only: no sync written, no cron created, no deployment, no provider experiment.

## 9. CPU work map for the planned sync

Nothing here is a measurement of the sync, because the sync does not exist. "Measured" means measured for a comparable code path in this session; "unknown" means no evidence.

| Stage | Work | Status |
|---|---|---|
| Invocation entry | Router, header checks, no session lookup for cron | unknown; light paths measured 0.24–3.52 ms total |
| Credential read | One indexed D1 read | unknown |
| AES-GCM decrypt of the credential envelope | `crypto.subtle.importKey` + `decrypt` | 0.35 ms local (Node, 128-byte envelope) |
| Provider login | 1 `fetch`; response parse of ~60 bytes | parse is negligible; fetch wait is **not** CPU |
| Account list | 1 `fetch`; JSON parse ≈ 2.4 KB | parse negligible by payload size |
| Per-account reads ×4 | 4 `fetch`; parse ≈ 13.5 KB trades, 1.4 KB daily, orders small | parse negligible; waiting is not CPU |
| Normalisation and mapping | Field mapping, date normalisation, masking | unknown, small by construction |
| D1 statement construction | Up to ~40 `prepare().bind()` for a first sync | unknown; the largest plausible JS-side cost |
| D1 execution | Batch round trip | wait, **not** CPU |
| Audit write | 1 row | unknown |
| Response serialisation | Small JSON for cron; larger for the list UI | unknown |

**Honest conclusion:** per the docs, everything that waits on D1 or the provider is excluded from CPU time, so the CPU-bound surface is: crypto, JSON parsing, normalisation, statement construction and serialisation. Local measurements bound our own code at roughly 1–2 ms for the probe paths, but the production attribution of the remaining several milliseconds is **still unknown**, and I will not invent one. Only a DevTools profile of the real sync path can settle it.

## 10. Invocation splitting

| Option | Calls per sync | Logins per sync | Atomicity and idempotency | Verdict |
|---|---|---|---|---|
| Single invocation, all accounts (current plan) | 15 | 1 | One unit; a failure leaves a partial sync that the next run must repair | Best provider economics; highest per-invocation CPU |
| One invocation per account | 18 | 3 | Naturally atomic per account; retries are isolated | Cuts CPU per invocation to roughly a third, but triples logins |
| Per-stage split (fetch in one, write in another) | 15 + subrequests | 1 | Requires an intermediate store, so a partial write becomes a visible state | Adds persistence and a second failure mode; not recommended |
| **Change-detection pass first** | 3 when nothing changed, 15 when something did | 1 | Same unit as the single-invocation design | Best of both on the common path |

The change-detection pass is the strongest candidate: `get-my-accounts` already returns `lastUpdateDate` per account, so one login plus one list call can prove that nothing changed and skip four reads per account. In the steady state — which the owner's own data shows is the norm, with dormant accounts and multi-day gaps — that is 3 provider calls instead of 15 and almost no writing.

Atomicity note for any split: a per-account split is safe because each account owns its rows, so idempotency keys stay scoped. A per-stage split is not safe without a durable intermediate state, and would introduce a "fetched but not written" state that the current design does not have.

## 11. Cadence matrix

Per-run projection held constant at 15 provider calls, 13 D1 reads, 10–25 D1 writes, 1 invocation, 3 accounts. Month = 30 days. All projections.

| Cadence | Runs/day | Provider logins/day | Provider calls/day | D1 reads/day | D1 writes/day | Freshness | Monthly invocations |
|---|---|---|---|---|---|---|---|
| 30 min | 48 | 48 | 720 | 624 | 480–1,200 | ≤ 30 min | 1,440 |
| 1 hour | 24 | 24 | 360 | 312 | 240–600 | ≤ 1 h | 720 |
| 2 hours | 12 | 12 | 180 | 156 | 120–300 | ≤ 2 h | 360 |
| 6 hours | 4 | 4 | 60 | 52 | 40–100 | ≤ 6 h | 120 |
| Daily | 1 | 1 | 15 | 13 | 10–25 | ≤ 24 h | 30 |

With the change-detection pass applied, the calls column collapses toward 3 per run whenever nothing changed, so 30-minute polling becomes 144 calls/day rather than 720 in the quiet case.

**Unresolved risk, stated plainly:** provider logins per day is the only column that scales badly. 48 logins/day at 30-minute cadence is 48 authenticated sessions per day against a provider whose burst throttle is proven and whose sustained threshold is unmeasured. Neither 48 nor 720 has been shown to be safe.

## 12. What Gate 7 must collect

| Evidence | Requirement | Why |
|---|---|---|
| DevTools CPU profile of the sync path | Production-like data: 3 accounts, 50 history rows, 365 daily points, 9 open orders | The documented method; `performance.now()` is unusable in deployed Workers |
| Production analytics after a real scheduled run | At least 30 invocations before judging any quantile | A p99 over fewer samples is noise; the current window has 95 requests spread over 76 buckets |
| Invocation outcomes | `exceededResources` / `exceededCpu` count must be zero over the stated window | The only outcome that proves enforcement |
| Provider telemetry per run | Calls issued, logins issued, 429 count, retry count | Establishes the sustained throttle threshold empirically |
| D1 usage per run | Reads, writes, size delta from `meta` | Converts the projection into measured usage |

**Revised CPU criterion, replacing "every quantile under 10 ms":**

1. p50 must sit comfortably below the configured limit with headroom — the current staging p50 of 2.82 ms is the reference.
2. Occasional p99 excursions are tolerable **only** while `exceededCpu` count is zero across a stated window and the p50 is not trending upward.
3. Any single `exceededCpu` event, or a p50 that approaches the limit, is a blocking failure regardless of how the quantiles look.
4. Rollover is never counted as headroom in any of these judgements.

Live analytics for the staging Worker is the check; production deployment verification is a separate Gate 10 concern and must not be conflated with it.

---

# Part 3 — Evidence classes, atomicity audit, change-detection limits, profiling plan (2026-11-22)

Third read-only round. Cadence: **30 minutes is retained as the existing architectural baseline**. No new cadence is approved, nothing is activated, and the daily suggestion is withdrawn as a proposal rather than a design change.

## 13. Evidence classification

Every figure used in Gate 6, labelled by what it actually is.

| Figure | Class | Basis |
|---|---|---|
| 95 requests, 0 errors, 104 subrequests | **Measured** | Analytics sum for the staging script, 7-day window |
| cpuTime p50 2.823 ms / p99 22.984 ms | **Measured, reservoir-sampled** | Analytics quantiles, sample depth unknown |
| Duration p50 9.89 ms / p99 291.9 ms | **Measured, wall time** | Analytics duration quantiles; includes provider and D1 waiting |
| Single invocation status = `success`, 0 `exceededResources` | **Measured** | Status dimension returned exactly one bucket |
| AES-GCM 0.35 ms, digest 0.077 ms | **Measured, but off-platform** | Node reference benchmark of our own code; not workerd CPU |
| Probe list 1.05 ms / deep 1.25 ms CPU | **Measured, but off-platform** | Same caveat |
| Endpoint CPU ranges (list 8.51–10.40, deep 12.29–22.98) | **Inferred, weak** | Per-bucket quantiles holding 1–2 requests, correlated with this session's own request log |
| Payload sizes (accounts 2.4 KB, history 13.5 KB, daily 1.4 KB) | **Measured** | Serialised fixture sizes matching observed provider shapes |
| D1 rows: 1 owner, 1 profile, 1 credential, 19 audit, 122,880 B | **Measured** | Live remote queries |
| Per-run 15 calls / 13 reads / 10–25 writes | **Projected** | Derived from provider-client call sites and planned schema; no sync exists |
| Cadence matrices | **Projected on projected inputs** | Arithmetic over the line above |
| Provider throttle thresholds | **Unavailable** | Only burst behaviour observed (several logins per minute tripped 429) |
| Provider publication latency | **Unavailable** | Never measured; EA Publisher lag is not the same as poll interval |
| CPU attribution between our code and runtime | **Unavailable** | No profiler run; explicitly not invented |

## 14. Code-level atomicity and failure-recovery audit

Audited the four write paths that exist today.

| Path | Statements | Atomicity |
|---|---|---|
| Credential store (`POST /api/profiles`) | `profiles` insert + `credentials` insert + audit insert, in **one `batch()`** | **Atomic.** A failure rolls back all three, so no profile can exist without its envelope |
| Disconnect (`POST /api/profiles/:id/disconnect`) | credential delete + status update + audit, **one `batch()`** | **Atomic.** No state where credentials are gone but the profile still reads connected |
| OAuth callback (`auth.mjs` 93–96) | owners + identities + sessions, **one `batch()`** | **Atomic.** A session cannot be minted without its identity row |
| Sign-out (`POST /api/logout`) | single `DELETE` | Atomic by being one statement |
| Provider probe audit | standalone `.run()` **after** the probe | **Intentionally non-atomic.** If the audit insert fails the probe still returned its result; the audit is an observability record, not a correctness precondition |
| Rate limiting (`auth.limit`) | separate upsert, before the guarded action | **Non-atomic by design.** A crash between limiter and action costs at most one allowed attempt |

The established property is therefore: **one D1 `batch()` per user-visible mutation, with the audit row inside it.** That property is what the sync must inherit — not a new mechanism.

Consequences for Gate 7, stated before any code exists:

1. All rows for one account (account summary, history rows, daily points, watermark, audit) must go in **a single batch per account**. Partial state within an account would make "changed only" logic unsound.
2. Batches must remain inside D1's per-invocation statement budget; the existing `usage.mjs` counter (40 queries) already enforces a ceiling and must be raised deliberately, not bypassed.
3. Ordering on read-then-write: the provider read must complete and validate **before** the batch is composed, so a truncated provider response can never be committed as a complete one.
4. Logout must stay in `finally`; a failed write must never leave a provider session alive.
5. Recovery: because each account batch is atomic, a run that dies after account 2 leaves accounts 1–2 committed and 3 untouched. Recovery is therefore a re-run, not a rollback. That requires the watermark to be written in the same batch as the data it certifies — otherwise a crash produces a watermark claiming data that was never written.

## 15. Change detection: limits and safe alternatives

`lastUpdateDate` from `get-my-accounts` is an attractive change signal, and it is **not** trustworthy on its own.

| Limitation | Consequence | Mitigation |
|---|---|---|
| Minute granularity (`MM/DD/YYYY HH:mm`) | Two updates within a minute collapse | Compare with stored value; never treat "same minute" as "no change" for the newest bucket |
| Broker-local timestamps | String comparison across DST or server changes can invert | Normalise to UTC at ingestion before comparing |
| May reflect trade activity only | Balance/equity-only changes might not bump it | Also compare balance and equity before concluding "unchanged" |
| Provider corrections and backfills can arrive without moving it | Missed rows silently persist | **A daily deep sweep that ignores change detection entirely** |
| Provider lag is unmeasured | "Unchanged" may mean "not yet published" | Never present change detection as freshness proof |

**Safe design:** change detection is a cost optimisation layered on top of a guaranteed deep sweep, never a substitute for it. Concretely — detect, then still confirm with the cheapest authoritative read (latest history id, open-trade count) before declaring no change; and run one unconditional full sync per day so backfills cannot be missed.

## 16. Revised Gate 7 profiling and measurement plan

1. **Static budget first.** Count the statements a three-account sync composes and confirm it fits the raised budget; record the number before running anything.
2. **Local profile.** `wrangler dev` with the real Worker, press `D`, Profiler tab, replay a sync-shaped request carrying production-like data (3 accounts, 50 history rows, 365 daily points, 9 orders). Record the top functions by CPU and the total; this is the only attribution method Cloudflare documents as valid, since `performance.now()` does not advance except on I/O in deployed Workers.
3. **Instrument the run, not the clock.** Persist per-run counters in the audit row: provider calls, logins, 429 count, retries, statements in batch, rows written. These are the numbers Gate 7 is judged on.
4. **One real scheduled run, then live analytics.** After at least 30 invocations, read Cloudflare analytics for the **staging Worker**: p50, p75, p99 CPU, wall duration, and the invocation-status split. `exceededCpu` must be zero across that window.
5. **Judgement.** p50 with headroom against the limit; p99 excursions tolerated only with zero `exceededCpu` and a flat p50 trend; any `exceededCpu` event or a rising p50 blocks. Rollover is never counted as headroom. The check is live analytics of the staging Worker — not production deployment verification, which belongs to Gate 10.

## 17. Cadence with publication latency separated

Polling frequency is our choice; publication latency belongs to the provider. Data age is the sum, and only one half is ours.

| Poll interval | Runs/day | Provider logins/day | Provider calls/day | Polling-contributed age | Provider publication lag | Worst-case data age |
|---|---|---|---|---|---|---|
| 30 min (baseline) | 48 | 48 | 720 | ≤ 30 min | unknown | ≤ 30 min + unknown |
| 1 hour | 24 | 24 | 360 | ≤ 60 min | unknown | ≤ 60 min + unknown |
| 2 hours | 12 | 12 | 180 | ≤ 120 min | unknown | ≤ 120 min + unknown |
| 6 hours | 4 | 4 | 60 | ≤ 360 min | unknown | ≤ 360 min + unknown |
| Daily | 1 | 1 | 15 | ≤ 1,440 min | unknown | ≤ 1,440 min + unknown |

Because the lag term is unmeasured, **no cadence can currently be justified by freshness**; halving the interval does not halve data age if the publisher lags by more than the interval. Measuring publication lag is a prerequisite for any cadence decision, and it is cheap: record the maximum `lastUpdateDate` at two known polling times and compare against wall clock.

Interim position: 30 minutes stands as the recorded baseline. It is not endorsed as optimal, and it is not to be switched to daily without approval.

---

# Part 4 — D1 accounting, budgets, boundaries, thresholds (2026-11-22)

Fourth read-only round. Cadence remains 30 minutes as the architectural baseline; nothing activated; Gate 7 not started.

## 18. Corrected D1 accounting

Verified against the D1 limits page. Three facts change how the earlier budgets should be read.

| Fact | Value | Consequence |
|---|---|---|
| Queries per Worker invocation (Free) | **50** | The ceiling exists, but see the next row |
| A `db.batch()` call | Counts as **one** query, regardless of statements inside it | A 57-statement sync sent as three batches costs **3** queries, not 57 |
| Maximum bound parameters per query | **100** | This, not the query count, sets rows per statement |
| Maximum columns per table / result | 100 | Bounds what one statement can return |
| Maximum SQL statement length | 100 KB | Not a constraint at these row counts |
| Maximum query result size | 50 MB | Not a constraint at these row counts |

**Correction to my own design:** `usage.mjs` charges `batch()` as `statements.length`, so the custom 40-statement guard is **stricter than the platform** and is not the platform's 50-query limit. That is defensible as a work bound, but it must not be described as the platform ceiling. The adapter's counters remain honest: `rows_read`/`rows_written` are summed from `meta` and reported as null when absent, and `count()` throws `query-budget` **before** execution.

**Rows per statement** = floor(100 / columns):

- history, 8 columns → 12 rows per statement → 50 rows = 5 statements
- daily point, 3 columns → 33 rows per statement → 365 points = 12 statements
- account summary, 12 columns → 8 rows per statement → 3 accounts = 1 statement

## 19. First-sync versus routine-sync budgets, per-account atomicity preserved

| Case | Statements per account | Three accounts | Batch calls |
|---|---|---|---|
| First sync (50 history + 365 daily + summary + watermark) | 1 + 5 + 12 + 1 = **19** | **57** | 3 |
| Routine sync (a few new rows) | 1 + 1 + 1 + 1 = **4** | **12** | 3 |

Under the platform's accounting both fit comfortably. Under our own 40-statement guard, a first sync **does not fit** and will raise `query-budget`. Three options, none implemented:

1. Keep the guard at 40 and chunk the first sync across runs with an explicit resume cursor.
2. Raise the guard deliberately to ~60 with the rationale recorded, since the platform charges one query per batch.
3. Chunk at the account level regardless, so each run commits at most two accounts and stays far from any ceiling.

Recommendation: (3) plus (1) — account-level chunking preserves per-account atomicity, and a resume cursor makes an interrupted first sync recoverable rather than restarted. The watermark must continue to travel in the same batch as the data it certifies.

## 20. Transaction boundaries: OAuth callback and rate limiting

- **State consumption** is a single `DELETE ... WHERE state_hash=? AND cookie_hash=? AND expires_at>? RETURNING verifier_envelope`. Single-use is enforced by the delete itself, so there is no read-then-delete race.
- **Session creation** is a separate 3-statement batch, issued *after* the GitHub token is revoked in `finally`. A crash between the two burns the state and mints no session: the user must sign in again. Fail-closed, and the correct trade-off.
- **Rate limiting** is three statements — read, expired-row cleanup, upsert — with no transaction. A crash between read and write can over-permit by at most one attempt and can never under-permit. Acceptable.

**Observation for Gate 7:** the auth paths call `env.MYFXBOOK_DB` directly, so they bypass `usage.track` and their statements never count against the 40 guard. The guard currently applies only to adapter-wrapped paths. That is an inconsistency to resolve before the sync depends on the guard for anything, not a defect that affects current behaviour.

## 21. Timestamps, timezone, and what lag measurement can prove

`parseProviderDate` reads `M/D/YYYY HH:mm` with no offset. Myfxbook timestamps are broker-local, so:

- The parser must not be described as producing UTC. Store the raw string, and record that the parsed value carries an unverified offset assumption.
- Comparing two stored values is safe only when both come from the same server; comparing across servers or across a DST change is not.
- `staleDays` therefore inherits that uncertainty and should be presented as approximate, which it already is.

**What a lag measurement can establish:** an upper bound on *observed* lag for the sampled accounts at the sampled times, under a known poll interval. It cannot establish the true maximum lag, it cannot distinguish "no trading activity" from "publisher stalled" without trade timestamps of their own, and it says nothing about accounts not sampled.

## 22. Bounded-refresh terminology and coverage limits

Four distinct operations, named once so later documents cannot blur them:

| Term | Definition |
|---|---|
| **Change-detection pass** | One login + one account list; decides whether anything changed. Writes nothing. |
| **Bounded refresh** | Incremental read with an overlap window, writing only new rows. Resumable. |
| **Deep sweep** | Unconditional full read that ignores change detection. Guarantees backfill and correction capture. |
| **Backfill** | Historical retrieval, capped per run and resumable via a cursor. |

**Coverage honesty:** `get-history` returns only the latest 50 transactions, so history coverage is a **rolling window, not a ledger**. The daily series is bounded by the request window (up to 365 days). No sync design can produce complete history from these endpoints, and no document may imply otherwise. "Covered period" and "last known state" are the correct words; "complete history" is not.

## 23. Revised profiling plan: production profiler and sample sizes

1. **Local profile** — `wrangler dev`, `D`, Profiler tab, sync-shaped request with production-like data. Attribution only; not a production claim.
2. **Production profile** — Cloudflare supports capturing CPU profiles in production from the dashboard. Take one against a real scheduled invocation, not a synthetic one.
3. **Instrument the run** — provider calls, logins, 429s, retries, statements per batch, rows written, stored in the audit row per run.
4. **Sample requirement, stated as statistics rather than hope:** to say anything about **p50**, at least **30** invocations; to make any claim about **p99**, at least **300**, because a p99 estimated from 30 samples has one observation in its tail and is noise. The current window has 95 requests across 76 buckets, so it supports a p50 claim and nothing at p99.
5. **Zero `exceededCpu` is necessary but not sufficient.** Absence of enforcement events in a small sample is weak evidence of headroom; the sample requirement above is what makes the absence meaningful.

## 24. Candidate CPU acceptance thresholds — proposals, not requirements

Offered for approval, deliberately separate from agreed requirements:

| Candidate | Threshold | Rationale |
|---|---|---|
| Steady state | p50 ≤ 5 ms | Half the configured limit. Current staging p50 is 2.82 ms, so this is met today with margin |
| Near-tail | p95 ≤ 8 ms | Leaves 2 ms before the limit at the 1-in-20 case |
| Enforcement | `exceededCpu` = 0 over ≥ 300 invocations | The only outcome that proves the limit is respected |
| Trend | p50 flat or falling across three consecutive windows | Catches slow regressions that a single window hides |
| Rollover | Never counted as headroom | Borrowed and revocable; not a design input |

No threshold here is agreed. They are proposals for the admin and the user to accept, amend or reject, and Gate 7 should not be judged against them until they are approved.

---

# Part 5 — Complete D1 budget, limiter, parser, coverage, statistics (2026-11-22)

Fifth read-only round. Parts 1-4 preserved above; this part corrects three of my own claims that the code contradicts.

## 25. Complete D1 budget: verified versus assumed

**Verified (D1 limits page):** 50 queries per invocation on Free; one `db.batch()` call counts as one query regardless of statement count; 100 bound parameters per query; 100 columns per table and per result; 100 KB per statement; 50 MB per result; 2 MB per row.

**Assumed, not verified:** every per-row column count, because the sync tables do not exist yet. The 19- and 57-statement figures in Part 4 rest on assumed schemas and must be presented with sensitivity, not as fact.

Statements per account = 1 summary + ceil(50 / floor(100/c_history)) + ceil(365 / floor(100/c_daily)) + 1 watermark.

| History cols | rows/stmt | history stmts | Daily cols | rows/stmt | daily stmts | Per account | Three accounts |
|---|---|---|---|---|---|---|---|
| 6 | 16 | 4 | 3 | 33 | 12 | 18 | 54 |
| 8 | 12 | 5 | 3 | 33 | 12 | 19 | 57 |
| 12 | 8 | 7 | 4 | 25 | 15 | 24 | 72 |

Invocation overhead, omitted from Part 4:

| Invocation type | Overhead statements |
|---|---|
| Scheduled (Cron) | profile select + credential select + audit insert = 3 |
| Manual (session) | session select + limiter read + cleanup + upsert + profile + credential + audit = 7 |

A first manual sync is therefore about 57 + 7 = 64 statements and a first scheduled sync about 57 + 3 = 60. Both exceed our own 40 guard and neither approaches the platform 50-query ceiling, because each batch counts once. The guard, not the platform, is what must change or be chunked.

## 26. usage.track correction, and separate manual versus scheduled budgets

`usage.track` counts statements, not queries: `run()`, `first()` and `all()` count 1 each, and `batch(statements)` counts `statements.length`. It sums `rows_read`/`rows_written` from `meta` and reports null rather than zero when the platform omits them, and `count()` throws `query-budget` before execution.

Corrections to my earlier description: it is stricter than the platform by design and must never be cited as the platform limit; the auth paths bypass it by using `env.MYFXBOOK_DB` directly, so OAuth, session and rate-limit statements are invisible to it; and it counts statements but not rows, so one statement carrying 33 daily points looks identical to one carrying a single point. A row-bounded budget is a separate control that does not exist.

| Budget | Manual invocation today | Scheduled sync planned |
|---|---|---|
| Overhead statements | 7 | 3 |
| Provider calls | 7 (one account deep) | 15 (three accounts) |
| Statements, routine | about 11 | about 15 |
| Statements, first sync | about 64 | about 60 |

## 27. Rate limiter reassessment

The limiter reads `hits, until`, rejects when the window is live and `hits >= max`, deletes expired rows, then performs a conditional UPSERT that resets to 1 on an expired window and otherwise increments.

Corrections to Part 4:

- The UPSERT has no ceiling in its own WHERE clause, so it cannot enforce `max`. Enforcement rests entirely on the preceding SELECT.
- That is a check-then-act race: concurrent requests can all read `hits < max` and all increment. The plausible over-permit is up to the number of concurrent requests, not one attempt.
- The trailing `if (!result)` is not a meaningful guard, since a `run()` result object is truthy whether or not the increment stayed inside the budget.

**Proposed shape, not implemented:** make the UPSERT self-enforcing - `DO UPDATE SET hits = rate_limits.hits + 1 WHERE rate_limits.hits < ?` - and reject when the statement reports zero rows written, or use `RETURNING hits` and compare. That converts a read-followed-by-a-hopeful-write into one atomic decision. It matters more at 48 runs per day than it does today, because a sync racing a manual refresh is precisely the case the limiter exists for.

## 28. Timestamp parser: correction

Read against the implementation rather than the intent: the regex is `^(\d{1,2})/(\d{1,2})/(\d{4})`, capturing month, day and year and stopping there; `Date.UTC(year, month-1, day)` then constructs UTC midnight from those three numbers.

Therefore:

1. **The time component is discarded entirely.** My Part 3 claim of "minute granularity" was wrong as a description of the system. The provider string carries minutes; the parser throws them away. Minute-level comparison would require retaining the raw string or extending the pattern.
2. **The date is asserted as UTC while it is broker-local.** The parser does not know the offset; consumers must not call the result UTC.
3. **Invalid dates normalise silently.** `02/31` becomes 3 March because `Date.UTC` rolls over instead of rejecting, so a provider defect would be stored as a valid but different date.
4. **`staleDays` is day-granular and can be off by one day** against a UTC wall clock, from the local-date-as-UTC assumption plus the discarded time.

Consequence: change detection must compare the raw string or a value that preserves time, and a "last updated at HH:MM" display is not derivable from the parsed value - which is why the UI shows the raw provider string, and that is the correct choice.

## 29. Deep sweep and bounded refresh: correction, with an explicit upsert policy

Part 4 defined bounded refresh as writing only new rows. That silently excludes corrections, so the definition was wrong about what it guarantees.

| Term | Corrected definition | Guarantee |
|---|---|---|
| Change-detection pass | Login plus account list; decides whether to proceed | Writes nothing. Cannot see corrections at all |
| Bounded refresh | Read an overlap window and upsert | Captures new rows, and corrections only inside the request window |
| Deep sweep | Unconditional full read of every currently available provider window | Re-reads what the API still serves; cannot recover data it no longer serves |
| Backfill | Historical retrieval, capped per run, resumable by cursor | Bounded by what the API returns, not by history |

**Explicit upsert policy for the overlap window (proposed):** conflict on `(account, provider_trade_id)` and `(account, date)`; update mutable fields from the provider; never delete a row the provider stops returning; record a `revision` counter and `last_seen_at` so a changed row is distinguishable from an unchanged one. Rationale: a correction must be visible as a correction, and a row leaving a 50-transaction window must not read as a trade that never existed.

**Coverage honesty, restated:** get-history is a rolling window of the latest 50 transactions and the daily series is bounded by the request window. Older corrections may never reappear, so complete historical backfill is not achievable from these endpoints under any schedule.

## 30. Rename: reported last-update age

Comparing `lastUpdateDate` with wall-clock time measures the age of the provider's own reported update timestamp. It is renamed here and in the evidence JSON as **reported last-update age**.

It is not an upper bound on publication lag. Without an independently timestamped event there is no way to know when the provider should have published, so "the account did nothing" and "the publisher has not caught up" are indistinguishable from this number alone.

**What measuring actual publication lag requires:** an event whose true time is known independently - a trade opened at a recorded instant, or a controlled edit performed by a person at a noted time - plus a recorded observation of when that event first appears in get-history or as a new lastUpdateDate. Sampling lastUpdateDate against wall clock at intervals can only bound the reported age of the last update; it cannot bound lag, because the underlying event time is unknown.

## 31. Statistics: withdrawing the 30/300 rule

The 30/300 rule understated the problem and is withdrawn as a criterion.

- **Reservoir sampling:** Cloudflare computes analytics quantiles over a sampled reservoir of unspecified depth, so request count is not the number of observations behind a quantile. Invocation count alone cannot establish the reliability of an analytics p99.
- **Order statistics:** an estimated p99 sits on the 0.99n-th order statistic and its uncertainty is driven by how many observations exceed it. At n = 300 about three observations exceed it, and the binomial interval on that tail count is wide - approximately, the true quantile could lie anywhere from about p97 to about p99.3. That is a p99-shaped guess, not a p99 claim.
- **What would support one:** a raw per-invocation CPU series (Logpush or a Tail Worker exporting cpuTime) large enough to place the 99th percentile inside an order-statistic interval narrow enough to act on - realistically thousands of invocations, or a smaller n with an explicitly stated interval. Any estimate must be reported with its interval, never as a bare number.

**Revised position:** 300 invocations is a preliminary investigation minimum, not a reliability guarantee. Analytics p50 may be cited descriptively; analytics p99 stays labelled indicative until a raw sample supports an interval. The candidate thresholds (p50 <= 5 ms, p95 <= 8 ms, zero exceededCpu) remain unapproved proposals.

---

# Part 6 — Withdrawals, reconciled budgets, coverage, statistics (2026-11-22)

Sixth read-only round. Two Part 5 claims are **withdrawn as factually wrong** after reading the source rather than inferring from it.

## 32. Withdrawal: usage.track does cover authentication

Part 5 section 26 claimed the auth paths bypass `usage.track`. **Wrong.** `worker.mjs:128-129`:

```
const usage = track(env.MYFXBOOK_DB);
const response = await handle(request, { ...env, MYFXBOOK_DB: usage.db }, Date.now());
```

Every handler, including the auth functions, receives the wrapped database. Their statements are counted.

Accurate position, replacing section 26:

| Statement | Value |
|---|---|
| `run()`, `first()`, `all()` | 1 statement each |
| `batch(statements)` | counts every statement inside the batch |
| The 40 limit | an **application-level statement budget**, not Cloudflare's platform query limit |
| Rows | measured retrospectively from `meta` where D1 supplies it, never bounded before execution |
| `X-EdgeOS-D1-Queries` | **misleading name**: the counter measures statements, not platform query requests |

The header should be renamed or read as a statement count; it is not a platform-quota gauge.

## 33. Withdrawal: the rate limiter is already atomic

Part 5 section 27 claimed the limiter can over-permit because the UPSERT carries no ceiling. **Wrong**, and the error came from reading a truncated line. The statement is:

```
INSERT INTO rate_limits(key,hits,until) VALUES (?,1,?)
ON CONFLICT(key) DO UPDATE SET
  hits = CASE WHEN rate_limits.until<=? THEN 1 ELSE rate_limits.hits+1 END,
  until = CASE WHEN rate_limits.until<=? THEN excluded.until ELSE rate_limits.until END
WHERE rate_limits.until<=? OR rate_limits.hits<?
RETURNING hits
```

executed with `.first()`, and `if (!result) throw new AuthError('rate-limit', 429)`.

So the UPSERT **is** the ceiling: when the live window has reached `max`, the WHERE clause matches nothing, no row is updated, `RETURNING hits` yields no row, `.first()` returns null, and the request is rejected. Concurrent requests cannot all increment past the ceiling through this statement. The preceding SELECT is an early-exit optimisation, not the protection.

**The proposed limiter fix is withdrawn.** It would duplicate existing protection and risk a regression.

## 34. Reconciled budgets: four different measurements

Part 5 mixed scenarios and conflated statement count with platform quota. They are separate now.

**Corrected parameter capacity.** Earlier figures assumed all 100 bound parameters were free for row data. Shared bindings consume them. With 2 shared bindings (owner, account) the usable capacity is floor(100 / (columns + 2)):

| Record | Columns | Rows per statement | 50 rows | 365 rows |
|---|---|---|---|---|
| History | 8 | 10 | 5 statements | - |
| Daily point | 3 | 20 | - | **19 statements** |
| Account summary | 12 | 7 | 1 statement for all accounts | - |

The daily figure moves from 12 to **19** statements once shared bindings are honest. All column counts remain **assumptions**, because the sync tables do not exist.

**Scenarios, each measured four ways.** Manual means the current single-account deep read (7 provider calls). Scheduled means the planned three-account run (15 provider calls).

| Measure | Manual, one account, first sync | Scheduled, three accounts, first sync | Scheduled, routine |
|---|---|---|---|
| SQL statements | 1 + 5 + 19 + 1 + 7 = **33** | 3 x 26 + 3 = **81** | 3 x 4 + 3 = **15** |
| `db.batch()` calls | 1 | 3 | 3 |
| D1 API calls | 7 selects + 1 batch = **8** | 3 selects + 3 batches = **6** | 3 + 3 = **6** |
| Platform query quota used (of 50) | 8 | 6 | 6 |

The distinction that matters: **individual `prepare()` calls each consume one platform query; a batch consumes one regardless of its statements.** So the platform quota is never the constraint — 6 to 8 of 50 — while our own 40-**statement** budget is exceeded by a scheduled first sync (81) and nearly reached by a manual first sync (33).

**Not claimed:** that any planned invocation stays under 50 platform queries. That can only be asserted once the actual `batch()` grouping and individual-query mix is enumerated in code. Statement count and platform query count are different measurements and are never to be used interchangeably.

## 35. Data-write inventory: explicitly incomplete

The budget above covers only summary, history, daily points and a watermark. That is not the full set of records a sync must write, and the estimate must not be called complete.

| Record category | Status in this budget |
|---|---|
| Account summary | counted |
| Closed trades (history) | counted |
| Daily points | counted |
| Sync watermark | counted |
| Open trades (0-14 observed) | **not counted** |
| Open orders (0-9 observed) | **not counted** |
| Sync metadata (run id, timing, provider call/429 counters) | **not counted** |
| Correction history / prior-value snapshots | **not counted, unbounded by design** |
| Cursors for resumable backfill | **not counted** |
| Audit events per run | partially counted as one row |

Until every category is enumerated with its own column count, no statement in any document may describe the D1 budget as complete.

## 36. Coverage claims narrowed by endpoint

Part 5 extended a transaction-history conclusion to daily data. That was too broad.

- **`get-history`**: returns the latest 50 transactions. This does support the conclusion that a complete transaction ledger is not recoverable through it.
- **`get-data-daily`**: accepts explicit `start`/`end` date windows. Whether older daily history is retrievable depends on the provider's actual range and retention, which is **unknown**. The 365-day bound in `LOOKBACK_DAYS` is **our application limit**, not a demonstrated provider limit.

Correct phrasing: transaction coverage is a rolling 50-transaction window; daily coverage is bounded by whatever the provider will serve plus our 365-day application window, and the provider side of that is unmeasured.

## 37. Revision and audit semantics

Refined per review:

- `revision` increments **only when provider-supplied mutable fields actually differ** after normalisation. An unchanged row observed again must not bump it.
- `last_seen_at` updates on **every** observation, whether or not anything changed.
- A revision counter alone is not an audit trail. If corrections must be auditable, the **prior values must be preserved** — a revision snapshot table or a JSON prior-value column — otherwise "revision 4" tells you something changed without telling you what.
- `(account, provider_trade_id)` is only a sound unique key if the provider supplies **stable** transaction ids. That is **unverified**: the client has never asserted id stability across responses, and a fixture that included `id` is not evidence. Until a real response is checked, the key is a proposal, not a fact.

## 38. Statistical claims: interval withdrawn, paid observability excluded

**The p97-p99.3 range from Part 5 is withdrawn.** It was an illustrative approximation published without a stated estimator, confidence level or order-statistic calculation, and it should not have appeared as a number.

The method, stated properly, would require all of: the estimator (the ceil(0.99n)-th order statistic of a raw per-invocation sample), a confidence level (for example 95%), and an exact binomial or Clopper-Pearson interval for the tail count at that level. Without those three declared together, no interval may be quoted.

**A constraint that removes the option:** Workers Logpush requires Workers Paid, and Tail Workers are available on Paid and Enterprise tiers. Both are outside this project's $0 constraint and must not be proposed as free.

So under $0 there is **no eligible continuous source of raw per-invocation CPU**. What remains available: analytics quantiles over an unknown reservoir, `wrangler tail` during development, and the dashboard profiler.

**Revised statistical position:** p50 may be cited descriptively from analytics. **p99 is unknown**, not merely indicative, because neither the reservoir depth nor a raw sample is available to bound it. Any future p99 claim requires either a plan-compatible raw source or an explicitly stated interval with its derivation, and neither exists today.

## 39. Status after Part 6

| Item | State |
|---|---|
| Gate 6 verdict | PASS WITH CONDITIONS, pending this correction |
| Part 5 sections 26 and 27 | **withdrawn** as factually wrong, replaced by 32 and 33 |
| Proposed limiter fix | **withdrawn** - duplicates an existing atomic ceiling |
| D1 budget | reconciled across four measurements; data-write inventory explicitly incomplete |
| History coverage | narrowed per endpoint; provider daily retention unknown |
| p99 | unknown under $0; interval withdrawn |
| Cadence | 30 minutes, architectural baseline only, not activated |
| Gate 7 | not started, not approved |
| Deployment, schema, provider experiments, paid services | none |

---

# Part 7 — Audit placement, call taxonomy, chunking, bindings, logs (2026-11-22)

Seventh read-only round. Part 6 is corrected where it contradicted Part 3.

## 40. Audit placement: Part 6 contradicted section 14

Section 14 requires that all rows for one account - summary, history, daily points, watermark **and audit** - travel in a single batch per account. Part 6 moved the audit into invocation overhead, silently changing the architecture it had already committed to. Section 14 stands; Part 6 is corrected.

**Adopted planning figure:** 27 statements per account on a first sync (26 data + 1 audit), which is the conservative end of the range in section 43.

| Measure | Manual, one account, first sync | Scheduled, three accounts, first sync | Scheduled, routine |
|---|---|---|---|
| Statements per account | 27 | 27 | 5 |
| Overhead statements | 6 | 2 | 2 |
| **Total SQL statements** | **33** | **83** | **17** |
| `db.batch()` calls | 1 | 3 | 3 |
| Individual D1 calls | 6 | 2 | 2 |
| Total D1 API calls | 7 | 5 | 5 |
| Platform queries consumed (of 50) | 7 | 5 | 5 |

Overhead composition, stated exactly: manual = session lookup, three limiter statements, profile lookup, credential lookup (6); scheduled = profile lookup, credential lookup (2). The audit statement is **inside** the per-account batch and is not overhead.

## 41. D1 call breakdown: five measurements, not one

| Term | Meaning |
|---|---|
| SQL **statement** | One prepared SQL string. `batch()` counts all of its statements |
| **SELECT** | A read statement |
| **Write** | INSERT, UPDATE, UPSERT or DELETE |
| **Individual D1 call** | One `prepare(...).first()/all()/run()` round trip |
| `db.batch()` **call** | One round trip carrying many statements |
| **Platform query** | What the 50-per-invocation quota counts: each individual call is 1, each batch call is 1 |

Correcting my Part 6 phrasing: the manual overhead is **7 individual statements, of which 4 are SELECTs, 1 is a DELETE, 1 an UPSERT and 1 an INSERT** - not "7 SELECTs". The scheduled overhead is **2 SELECTs**, not "3 SELECTs". A statement is not a SELECT, a call is not a statement, and a platform query is not a statement either.

## 42. Chunking recalculated against the existing 40-statement guard

| Accounts per invocation | Statements (27 each + 2 overhead) | Fits 40? |
|---|---|---|
| 1 | 29 | **yes** |
| 2 | 56 | no |
| 3 | 83 | no |

**The earlier "up to two accounts per invocation" recommendation is withdrawn.** Under the current guard a **first sync processes one account per invocation**; only the routine path fits three accounts (17).

**Provider consequence, stated rather than glossed:** chunked backfill means one login per account per backfill run, so a three-account backfill costs 3 logins instead of 1, plus one `get-my-accounts` each. That is bounded because backfill happens once, but it does change the throttle exposure during that run. The 30-minute routine path is unaffected: it remains one login for three accounts at 17 statements.

No guard change is approved, and none is proposed as approved; raising it would be a separate decision with its own evidence.

## 43. Parameter bindings: the two shapes, resolved

Part 6 gave `floor(100/(columns+2))` without showing the SQL, which was ambiguous. Both shapes are legitimate and give different answers:

**Shape A - plain multi-row VALUES.** Every column is bound for every row, so shared fields repeat per row:

```
INSERT INTO daily(account_id, trade_date, value, profit)
VALUES (?,?,?,?),(?,?,?,?),...
-- 4 columns bound per row -> floor(100/4) = 25 rows per statement
-- 365 daily points -> 15 statements
```

**Shape B - INSERT ... SELECT with the account bound once.** Shared bindings are bound once and row fields come from a VALUES list:

```
INSERT INTO daily(account_id, trade_date, value, profit)
SELECT ?, v.d, v.val, v.p FROM (VALUES (?),(?) ...) AS v
-- 2 shared bindings + 3 columns per row -> floor((100-2)/3) = 32 rows per statement
-- 365 daily points -> 12 statements
```

| Record | Columns | Shape A rows/stmt | Shape A stmts | Shape B rows/stmt | Shape B stmts |
|---|---|---|---|---|---|
| History | 8 | 12 | 5 | 14 | 4 |
| Daily | 4 | 25 | 15 | 32 | 12 |
| Summary | 12 | 8 | 1 | - | 1 |

Per-account first sync therefore spans **19 (Shape B) to 23 (Shape A)** on the data statements before the audit, and the 27 adopted above is the conservative planning figure carried from the earlier model. All column counts remain **assumptions**: the tables do not exist, and the binding shape has not been chosen.

## 44. Withdrawal: a free raw CPU source does exist

Part 6 claimed no eligible free source of raw per-invocation CPU exists. **Wrong.** Workers Logs is available on the Free plan, and invocation logs expose per-invocation `cpuTimeMs` and `wallTimeMs`, queryable through the dashboard and the SQL API (`$workers.cpuTimeMs`). Logpush and Tail Workers are the paid options; neither is needed to read CPU values already in Workers Logs. The claim is withdrawn.

**However, the configuration fact matters, and it is verified from our own repository:** Workers Logs requires the `observability` setting **and a redeploy**. The docs state that the setting must be added to the Wrangler file and the Worker redeployed, and that newly created Workers get it enabled by default. `wrangler.myfxbook-staging.jsonc` contains **no `observability` block** - it has only `name`, `main`, `preview_urls`, `compatibility_date`, `vars` and `d1_databases`.

Therefore, for this Worker: log capture is **not configured by us**, whether it is active depends on the platform default at creation, and **enabling it would require a config change plus a deployment**, which this task forbids. Verifying what currently exists would be a read-only dashboard check, which has not been done.

**Corrected statistical position:** a free raw source exists in principle; retention measured in days means a 30-minute schedule yields on the order of 144 scheduled observations per retention window, which is enough for descriptive statistics and not enough for a precise p99 without a calculated interval. p99 for the planned sync is **unmeasured because the sync does not exist** - not because no free source is available.

## 45. Status after Part 7

| Item | State |
|---|---|
| Part 6 audit placement | **corrected** - section 14 stands, audit inside the per-account batch |
| Budgets | 33 manual one-account first sync / 83 scheduled three-account first sync / 17 scheduled routine |
| Call taxonomy | statements, SELECTs, writes, individual calls, batch calls and platform queries separated |
| Chunking | one account per invocation for a first sync; two does not fit; three fits only for routine |
| Bindings | both SQL shapes shown; 19 to 23 data statements per account depending on shape; 27 adopted as conservative |
| Free CPU source | exists (Workers Logs); not configured on this Worker; enabling needs a deploy, not authorized |
| p99 | unmeasured, not "unknown for lack of a free source" |
| Cadence | 30 minutes, baseline only, not activated |
| Gate 7 | not started, not approved |

---

# Part 8 — Verified SQL, reconciled inventory, executable budgets (2026-11-22)

Eighth round. Part 7's Shape B was **invalid SQL**; that is corrected and syntax-verified here rather than re-argued.

## 46. SQL binding shapes, verified against SQLite

Tested with `node:sqlite` (SQLite 3.53.1), the engine D1 is built on. Hypothetical columns, labelled as such - no schema is designed and none is invented:

- **history (8)**: `owner_id, account_key, trade_id, open_time, close_time, symbol, side, profit`
- **daily (5)**: `owner_id, account_key, trade_date, value, profit`
- **summary (12)**, **watermark (4)**: shapes not designed; counts are assumptions.

**Shape A - multi-row VALUES, every column bound per row.**

```
INSERT INTO history(owner_id,account_key,trade_id,open_time,close_time,symbol,side,profit)
VALUES (?,?,?,?,?,?,?,?), (?,?,?,?,?,?,?,?), ...
```
8 placeholders per row, 100-parameter limit -> **12 rows per statement**; 96 parameters for a full statement. Verified: inserts 12 rows. 50 records -> **5 statements**. Daily, 5 columns -> 20 rows per statement -> 365 records -> **19 statements**.

**Shape B - CTE with the shared keys bound once.** Part 7 showed `(VALUES ...) AS v(cols)`, which SQLite **rejects**: `near "(": syntax error`. The working form is a CTE with a column list:

```
WITH v(t,o,c,s,side,p) AS (VALUES (?,?,?,?,?,?),(?,?,?,?,?,?) ...)
INSERT INTO history(owner_id,account_key,trade_id,open_time,close_time,symbol,side,profit)
SELECT ?,?,t,o,c,s,side,p FROM v
```
2 shared bindings + 6 per row, so floor((100-2)/6) = **16 rows per statement**, 98 parameters total. Verified: inserts exactly 16 rows. 50 records -> **4 statements**. Daily, 3 per-row columns -> floor(98/3) = 32 rows -> **12 statements**.

## 47. Statement inventory, reconciled - 27 is now justified, not inherited

The earlier "19" to "23" range came from mixing Shape A history with Shape B daily. Reconstructed honestly:

| Component | Shape A | Shape B |
|---|---|---|
| Account summary | 1 | 1 |
| History (50) | 5 | 4 |
| Daily (365) | 19 | 12 |
| Watermark | 1 | 1 |
| **Data subtotal** | **26** | **18** |
| Audit | 1 | 1 |
| **Counted total** | **27** | **19** |
| Open trades (single statement) | +1 | +1 |
| Open orders (single statement) | +1 | +1 |
| Sync metadata | +1 | +1 |
| Backfill cursor | +1 | +1 |
| **With proposed records** | **31** | **23** |

So the figures reconcile exactly: **27 = Shape A counted plus audit**, **19 = Shape B counted plus audit**, **23 = Shape B with the four proposed record categories**. The earlier "19 to 23" was Shape B with and without proposed extras, mislabelled as a range.

**Provisional budget adopted: 27 statements per account**, labelled as Shape A with hypothetical columns. It is not a safety margin; it is the conservative binding shape. If Shape B is chosen the figure drops to 19, and neither is final until the schema exists.

**Uncounted and unknown:** correction history on a first sync (expected zero, unbounded afterwards), and any statement whose requirement is not yet designed. These are listed, not estimated.

| Class | Records |
|---|---|
| Counted | summary, history, daily, watermark, audit |
| Proposed, counted above as +1 each | open trades, open orders, sync metadata, cursor |
| Uncounted, unbounded | correction history after the first sync |
| Unknown | anything the schema design adds |

## 48. Executable invocation budgets: three scenarios, separated

Guard unchanged at 40 statements. "Writes" counts non-SELECT statements, "individual D1 calls" counts `prepare().first()/all()/run()` round trips outside batches.

| Measure | A: hypothetical three accounts, one invocation | B: actual split first sync, per invocation | B: aggregate over three invocations | C: routine three accounts |
|---|---|---|---|---|
| SQL statements | 83 | **29** | 87 | **17** |
| SELECT statements | 2 | 2 | 6 | 2 |
| Write statements | 81 | 27 | 81 | 15 |
| Individual D1 calls | 2 | 2 | 6 | 2 |
| `db.batch()` calls | 3 | 1 | 3 | 3 |
| Total D1 API calls | 5 | 3 | **9** | 5 |
| Platform queries per invocation | 5 | 3 | - | 5 |
| Aggregate platform queries | 5 | - | **9** | 5 |
| Fits the 40-statement guard | **no** | **yes** | - | **yes** |

Scenario A is retained only as a hypothetical consolidated figure and **must not be presented as the executable design**. Scenario B is the executable first sync: three invocations, 29 statements each, 9 aggregate D1 API calls and 9 aggregate platform queries.

## 49. Provider-call budgets, enumerated from the client

`provider-client.mjs` exposes nine documented read methods; a sync uses seven per deep invocation and three for a list-only pass.

| Operation | Calls |
|---|---|
| `login` | 1 |
| `get-my-accounts` | 1 |
| `get-open-trades` | 1 |
| `get-open-orders` | 1 |
| `get-history` | 1 |
| `get-data-daily` | 1 |
| `logout` | 1 |
| **Per deep invocation** | **7** |
| List-only pass (login, accounts, logout) | 3 |
| Bounded login retry on 429 | at most +1 per invocation |

| Scenario | Provider calls | Logins | Logouts |
|---|---|---|---|
| Consolidated three accounts, one invocation | **15** (1 + 1 + 12 + 1) | 1 | 1 |
| Split per account, list each time | **21** (3 x 7) | 3 | 3 |
| Split per account, id taken from the first list | **19** (7 + 6 + 6) | 3 | 3 |
| Split with a 429 retry in every invocation | at most 22 / 20 | 6 | 3 |

Part 2's "18 calls" for the split approach **omitted the `get-my-accounts` pass**; the corrected figure is 19. Logout is counted in every row, and retries are bounded to one per invocation because the only retried call is login.

**Throttle implication, unchanged in substance:** a split first sync costs three logins instead of one, and routine polling at 30 minutes costs 48 logins a day regardless. Neither is claimed safe; the sustained threshold is unmeasured and only burst behaviour has been observed.

## 50. CPU observability status, reconciled with recorded deployment evidence

Part 7 said capture was "not configured by us" and that current availability had not been checked. The evidence record already holds the deployment fact, so the two are reconciled here:

| Item | State |
|---|---|
| Recorded deployment setting | `staging.observabilityEnabled: **false**` in `MYFXBOOK-FREE-STAGING-2026-11-21.json` (line 37), recorded at the Gate 3 deployment |
| Current dashboard setting | **not verified** - no dashboard session was used in this round |
| Invocation logs currently available | **not available** on the recorded setting; nothing has been deployed since that snapshot to change it |
| Retention | **unknown** - retention only matters once logging is on |
| Raw `cpuTimeMs` retrievable without a config change | **no**, on the recorded setting |

No Wrangler change and no redeploy was made. The correct summary is therefore: the recorded configuration disables observability, a later change has not been verified either way, and a fresh read-only dashboard check is the only way to settle it.

## 51. Evidence classes after Part 8

**Verified this round:** SQLite 3.53.1 rejects `(VALUES ...) AS v(cols)`; the CTE form inserts exactly 16 rows with 98 parameters; Shape A inserts 12 rows with 96 parameters; `observabilityEnabled: false` is recorded in the evidence JSON; the provider client makes seven calls per deep invocation.

**Calculated projections:** every statement count, API-call count and provider-call figure above. They depend on hypothetical column counts and an undesigned schema.

**Schema assumptions:** history 8 columns, daily 5, summary 12, watermark 4. None is designed.

**Unresolved:** whether Shape A or B is implemented; correction-history growth; provider sustained throttle; provider daily retention; current dashboard observability state; p99 CPU, which remains unmeasured because no sync exists.

| Status | State |
|---|---|
| Gate 6 | PASS WITH CONDITIONS, pending independent review of Part 8 |
| Cadence | 30 minutes, architectural baseline, not activated |
| Gate 7 | NOT STARTED, NOT APPROVED |
| Deployment, schema, provider experiments, cron, paid services | none |

---

# Part 9 — Retry arithmetic and record scope (2026-11-22)

Ninth round, two findings, both confirmed against source rather than re-reasoned.

## 52. Provider retries: scope derived from the implementation

`provider-client.mjs` retries in exactly one place:

```
async function loginWithRetry(client, credentials, retryDelay) {
  try { return await client.login(credentials); }
  catch (error) {
    if (error?.code !== 'provider-rate-limited') throw error;
    await retryDelay(1500);
    return client.login(credentials);
  }
}
```

So: **login only**, only on `provider-rate-limited`, exactly **one** additional attempt, 1500 ms apart. Every other call goes through `call()` with no retry wrapper. `logout` is not retried at all - it catches and reports instead of throwing, so a failed logout costs no extra call.

Part 8's "at most 22 or 20" was wrong arithmetic: three invocations permit **three** additional login calls, not one.

| Split scenario | Base calls | Max with retry | Logins | Logouts |
|---|---|---|---|---|
| List fetched in every invocation | 21 | **24** | 3 base + 3 retry = 6 | 3 |
| List reused across invocations | 19 | **22** | 6 | 3 |

**The list is fetched in every invocation.** `probe()` calls `client.accounts(session)` unconditionally, before any deep read, even when `accountId` is supplied - the list both validates the id and rebuilds the per-account summaries. Part 8's "19 calls if the id comes from the first list" is therefore **withdrawn as a current option**: it is not what the implementation does, and reaching 19 would need a code change that also loses the unknown-id rejection and the summary refresh. Split approach: **list each time, 21 calls, 24 with retries.**

## 53. The four record categories: all required, none deferred silently

| Category | Classification | Consequence if deferred |
|---|---|---|
| Open trades | **required in the first sync** | a first sync would record an account as holding nothing while it holds positions, and the later run that finally fetches them would store them without a first-observation timestamp |
| Open orders | **required in the first sync** | pending exposure stays invisible, and "no open orders" becomes indistinguishable from "never fetched" |
| Sync metadata | **required in the first sync** | freshness and per-run failure state could not be established, which Gate 7 depends on |
| Backfill cursor | **required, backfill invocations only** | without it a split backfill has no progress guarantee and can re-process or skip accounts |

None is deferred, so the executable budget must carry them. The cursor is scoped to backfill and does not appear in a routine run.

## 54. Corrected executable budgets, complete scope

Shape A, hypothetical columns, guard unchanged at 40.

| Measure | First sync, one account per invocation | First sync, aggregate three invocations | Hypothetical three accounts in one invocation | Routine, three accounts |
|---|---|---|---|---|
| Statements per account | 31 | 31 | 31 | 8 |
| SQL statements | **33** | **99** | **95** | **26** |
| SELECT statements | 2 | 6 | 2 | 2 |
| Write statements | 31 | 93 | 93 | 24 |
| Individual D1 calls | 2 | 6 | 2 | 2 |
| `db.batch()` calls | 1 | 3 | 3 | 3 |
| Total D1 API calls | 3 | 9 | 5 | 5 |
| Platform queries | 3 | 9 | 5 | 5 |
| Fits the 40-statement guard | **yes**, 7 headroom | - | **no** | **yes**, 14 headroom |

The part-8 figure of 29 was the **minimal** variant that silently excluded required records. Corrected: **33 per invocation**, 99 aggregate. Two accounts in one invocation would be 64 and does not fit, so one account per invocation stands. Routine is 26, not 17, for the same reason.

## 55. Status

| Status | State |
|---|---|
| Gate 6 | PASS WITH CONDITIONS, pending review of Part 9 |
| Cadence | 30 minutes, architectural baseline, not activated |
| Gate 7 | NOT STARTED, NOT APPROVED |
| Deployment, schema, provider experiments, cron, paid services | none |

**Withdrawn in this round:** the 22/20 retry totals, the 19-call split variant, and the 29/17 minimal-scope budgets. Part 8's text is preserved as written; these supersede it.

---

# Part 10 — Open trades, open orders and the final budget (2026-11-22)

Tenth round, closing the cardinality assumption. Two facts are measured, the rest are bounded or declared unbounded.

## 56. What the provider returns, and what has actually been seen

`provider-client.mjs` returns arrays: `openTrades()` and `openOrders()` both `.map()` over a provider collection, and `probe()` reduces each to `.length`. Neither is capped in code.

**Measured, once:** on account `***9005` at Gate 5, **0 open trades and 9 open orders**. The list-level summary recorded 0/0 because it only counts the selected account's deep read; the 9 comes from the deep probe row.

**No reliable maximum exists.** One account was observed, and it is one of eight, on one day. The provider's documented ceiling is unknown and was not probed - probing is forbidden in this gate. Cardinality is therefore **unbounded**, and the budget must be written as a function of size rather than as a constant.

## 57. Insertion strategy and capacity per statement

One row per trade or order, hypothetical columns, Shape A bindings:

| Collection | Hypothetical columns | Rows per statement at 100 parameters |
|---|---|---|
| Open trades | 10 (owner, account, position id, symbol, side, volume, entry, stop, target, profit) | floor(100/10) = 10 |
| Open orders | 9 (owner, account, order id, symbol, action, volume, price, stop, target) | floor(100/9) = 11 |

General rule for a k-column insert: **floor(100/k)** rows, so 6 columns gives 16, 8 gives 12, 9 gives 11, 10 gives 10, 12 gives 8. Statements for a collection of n rows: **ceil(n / capacity)**, and **zero when n = 0**.

**Empty collections need no insert**, but they do need a record: the sync-metadata row carries the fetched counts and a timestamp, so "0 open trades at 14:07" is distinguishable from "never fetched". That is why metadata is required rather than optional.

## 58. Budgets at measured, realistic and worst-case sizes

> **WITHDRAWN IN PLACE - corrected in section 63 (Part 11).** The table below overstated every larger row by two and counted a statement for an empty collection. It is preserved as published; the corrected figures are the Part 11 table.

Shape A, guard 40, per invocation. Base per account excludes collections: first sync 29 including cursor, routine 6.

| Scenario | Collections | Statements per account | SQL per invocation | Fits 40 |
|---|---|---|---|---|
| First-sync backfill, **measured** (0 trades, 9 orders) | 0 + 1 | 31 | **33** | yes, 7 spare |
| First-sync backfill, 10 trades, 11 orders | 1 + 1 | 33 | 35 | yes, 5 spare |
| First-sync backfill, 30 trades, 33 orders | 3 + 3 | 37 | 39 | yes, **1 spare** |
| First-sync backfill, 40 trades, 44 orders | 4 + 4 | 39 | 41 | **no** |
| Routine, three accounts, measured | 0 + 1 each | 8 | **26** | yes, 14 spare |
| Routine, three accounts, 10 trades and 11 orders each | 2 each | 10 | 32 | yes, 8 spare |
| Routine, three accounts, 30 and 33 each | 6 each | 14 | 44 | **no** |

So the 33 and 26 figures hold at the only size ever observed, and the guard absorbs roughly **three chunks beyond measured** per account in a first sync and **four** per account in routine before an invocation must split.

**Overflow rule, since cardinality is unbounded:** the invocation computes `ceil(n/capacity)` for each collection before executing, and if the total would exceed 40 it defers whole categories to a subsequent invocation and records the deferral in metadata. It never truncates a collection and never drops rows to fit the guard.

## 59. Cursor scope, stated plainly

The 33-statement first-sync budget **includes** the backfill cursor. A first sync is itself the backfill: it fetches 50 history records and a 365-day daily series, and that is what the cursor makes resumable.

A first sync that is **not** a backfill is not a valid distinct operation. It would mean an account with no history and no daily series, which the design rejects - partial history presented as complete is the failure mode this exercise exists to avoid. If such a shallow sync were ever authorised it would be 8 statements per account (6 base plus one each for trades and orders at measured size) and 10 per invocation, shown here only so the number cannot later be mistaken for a designed path.

## 60. Final Gate 6 position

**Verified:** Shape A binds 8 columns in 96 parameters and inserts 12 rows; the CTE form of Shape B takes 98 parameters and inserts 16; SQLite rejects the paren-alias VALUES form; `probe()` always calls `accounts()`; retry wraps login only, once, 1.5 s; `observabilityEnabled: false` is recorded; `usage.track` counts statements and wraps auth.

**Measured:** 0 open trades and 9 open orders on `***9005`; 95 requests, 0 errors, cpuTime p50 2.823 ms and p99 22.984 ms over 76 hourly buckets; 122,880 B D1.

**Calculated:** every statement, API-call and provider-call figure above, and all collection capacities.

**Assumed:** column counts - history 8, daily 5, summary 12, watermark 4, trades 10, orders 9. No schema exists.

**Unresolved:** provider maximum open trades and orders; provider sustained throttle; provider daily retention; current dashboard observability; p99 CPU under a real sync; whether Shape A or B ships; correction-history growth.

**Verdict requested: Gate 6 PASS WITH CONDITIONS** - one D1 batch per user-visible mutation with audit inside it, watermark and cursor in that same batch, statement counts computed per collection rather than assumed, overflow defers categories instead of truncating, and Gate 7 profiling a real invocation before any cadence is relied on.

---

# Part 11 — Collection statement arithmetic reconciled (2026-11-22)

Eleventh round. Two arithmetic errors in Part 10, both mine, and both now enumerated rather than patched.

## 61. Full statement inventory, with metadata placed explicitly

Sync metadata is **one statement per account per invocation**, not one per collection: it carries the run outcome and the fetched counts for every collection, which is what makes an empty collection distinguishable from an unfetched one.

**First-sync (backfill) per account:** summary 1, history 5, daily 19, watermark 1, cursor 1, audit 1, sync metadata 1 = **29 base**, then `ceil(T/10)` open-trade statements and `ceil(O/11)` open-order statements.

**Routine per account:** summary 1, history 1, daily 1, watermark 1, audit 1, sync metadata 1 = **6 base**, plus the same two collection terms. No cursor.

**Per invocation:** the account's statements plus **2** overhead SELECTs (profile, credential).

Formula: first sync `29 + ceil(T/10) + ceil(O/11) + 2`; routine three accounts `3 x (6 + ceil(T/10) + ceil(O/11)) + 2`.

## 62. The two errors, named

1. **Part 10's measured row counted a statement for an empty collection.** It reported 31 per account for 0 trades and 9 orders. The formula gives 29 + 0 + 1 = **30**. Section 57's own rule says a zero-row collection needs no insert, so the measured row contradicted the capacity rule published two sections earlier.
2. **Every larger row was overstated by two.** Part 10 added the measured case's two collection statements on top of the recomputed ones instead of replacing them - double counting, not a missing statement. There is no additional statement to find, and none is invented to defend the old totals.

## 63. Corrected budgets, every figure recalculated

| Scenario | Part 10 published | Corrected per account | SQL per invocation | Fits 40 (spare) |
|---|---|---|---|---|
| First sync, measured 0 / 9 | 31, 33 | **30** | **32** | yes (8) |
| First sync, 10 / 11 | 33, 35 | **31** | **33** | yes (7) |
| First sync, 30 / 33 | 37, 39 | **35** | **37** | yes (3) |
| First sync, 40 / 44 | 39, 41, "does not fit" | **37** | **39** | **yes (1)** - the earlier "no" was wrong |
| First sync, 50 / 55 | not published | **39** | **41** | no |
| Routine three accounts, measured 0 / 9 | 8, 26 | **7** | **23** | yes (17) |
| Routine, 10 / 11 each | 10, 32 | **8** | **26** | yes (14) |
| Routine, 30 / 33 each | 14, 44, "does not fit" | **12** | **38** | **yes (2)** - the earlier "no" was wrong |
| Routine, 40 / 44 each | not published | **14** | **44** | no |

Aggregate first-sync across three invocations: **96** statements at measured size (was 99), 111 at 30/33, 117 at 40/44.

## 64. Guard boundaries, restated

- **First sync:** fits while `ceil(T/10) + ceil(O/11) <= 9`, i.e. **exactly 40 statements at 9 collection statements**, and fails at 10. Since measured usage is 1, the guard absorbs **eight further chunks** beyond the observed case - not the three Part 10 claimed.
- **Routine, three accounts:** fits while collection statements are `<= 6` per account (38 statements), and fails at 7 (41).

The overflow rule is unchanged and still binds: categories are deferred to a later invocation when the computed total would exceed 40, never truncated.

## 65. What this changes in the verdict

Nothing in the evidence classes, and nothing in the Gate 6 conditions. The two "does not fit" claims were overstatements: a first sync holds the guard until 9 collection statements, and routine until 6 per account. Every earlier withdrawal stands, and these figures supersede Part 10's table exactly as Part 10 superseded the minimal-scope figures in Part 9.

**Gate 6 remains PASS WITH CONDITIONS.** Cadence 30 minutes, baseline, not activated. Gate 7 not started, not approved.

## 66. Two documentation corrections after review

**Routine boundary stated generally.** "Six collection statements per account" was the equal-size case, not the rule. The general condition is that **total collection statements across all three accounts must not exceed 20**, since routine is `3 x 6 + C_total + 2 = 20 + C_total`, which is exactly 40 at `C_total = 20`. Seven chunks on one account alone is 27 statements and still fits; seven on each of three accounts is 41 and does not. The first-sync boundary needs no such correction because it processes one account per invocation, so its limit is already per invocation: `31 + C <= 40`, i.e. `C <= 9`.

**Part 10 marked withdrawn where it sits.** Section 58 now carries an explicit withdrawal marker above its table, in addition to the JSON marker added in Part 11, so a reader who arrives at the Part 10 table sees the correction without needing to reach section 65.

Neither changes any figure. Gate 6 stands accepted at PASS WITH CONDITIONS; Gate 7 not started, not approved.
