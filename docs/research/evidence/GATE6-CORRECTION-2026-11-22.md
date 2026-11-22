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
