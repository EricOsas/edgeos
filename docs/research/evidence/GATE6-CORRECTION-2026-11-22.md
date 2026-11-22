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
