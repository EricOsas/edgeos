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
