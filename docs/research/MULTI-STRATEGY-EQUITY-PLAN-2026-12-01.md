# Multi-strategy Accounts equity curves: MT5 and Myfxbook plan

Status: planning only. No runtime, schema, Worker, D1, production or data change is made or authorised by this document.

Date: 2026-12-01. Worktree: `fix/accent-ring-mobile-meta`, source inspected at `11bced8`.

Scope: an account detail view that shows one realized-P&L path per attributed strategy plus the combined account path. Data sources in scope are MT5 (native, when a read-only connector exists) and Myfxbook (EA Publisher today). NT8 is excluded because NT8 accounts cannot currently be linked; no NT8 path, label or placeholder is designed here.

Authority: [DATA-01 #23](https://github.com/EricOsas/edgeos/issues/23), [INF-01 #24](https://github.com/EricOsas/edgeos/issues/24), [INT-01 #25](https://github.com/EricOsas/edgeos/issues/25), the accepted [INT-02 #26](https://github.com/EricOsas/edgeos/issues/26) limitation record, and [RPT-01 #29](https://github.com/EricOsas/edgeos/issues/29). The existing equity contract in `docs/research/OVERVIEW-EQUITY-CURVE-SCOPE.md` remains controlling for units, daily changes and research-versus-execution separation.

---

## 1. Current source reality

### 1.1 Request path and stored fields

The accounts API is mounted in the Builder AI Worker. `services/ai/worker.mjs:1-5` imports `handleAccountsRequest` and the scheduled export; route ownership is decided in `services/accounts/api.mjs:22-26`.

`GET /api/accounts` returns each account's latest observation, open positions and at most 50 history rows (`services/accounts/store.mjs:56-65`, `:178-240`). `GET /api/accounts/{id}` returns one account, its pending orders and at most 50 history rows (`services/accounts/store.mjs:76-82`, `:151-176`; route `services/accounts/api.mjs:296-313`). A history row is exactly:

```
ticket, symbol, side, volume, open_at, close_at, open_price, close_price, profit, comment, magic
```

serialized at `services/accounts/store.mjs:99-113`. There is no `commission`, `swap`, `fee`, `position_id`, `revision`, `time_basis`, `provider_timezone` or deposited/withdrawn amount. `history_trades` confirms the same columns (`services/accounts/schema.sql:90-105`).

`accounts-view.js` maps those rows to the UI model used by the page, including `closedAt`, `timeText`, `comment` and `magic` (`js/accounts-view.js:95-108`). Its account object hard-codes `attribution: 'Unattributed'` (`js/accounts-view.js:87`), so no strategy identity currently reaches the view model as a field.

The latest observation contains `observed_at`, `balance`, `equity`, `floating_pl`, `gain_pct`, `drawdown_pct`, `currency`, `positions_count` and `field_coverage` (`services/accounts/store.mjs:133-143`, `services/accounts/schema.sql:41-55`). These are sync-time snapshots, not broker daily closes. `balance`/`equity` are provider values, not a derived history.

### 1.2 What the Accounts UI currently draws (account detail)

The account renderer is split across `accRenderSourcePage`, `accRenderProviderPage`, `renderAccountList` and `renderAccountDetail` (`js/app.js:1374`, `:1422`, `:1703`, `:2386-2404`). The detail renderer calls KPIs, meta, open/history counts and tables, then `renderAccountAnalytics` (`js/app.js:2386-2404`).

The account growth card is one canvas, one count pill and one note (`index.html:323-338`):

- `#acc-equity-canvas` has the static label "Cumulative realized P&L for this account" (`index.html:329`).
- `#acc-curve-note` says the chart is realized P&L from closed trades (`index.html:328`).
- There is no legend container and no multi-series markup anywhere in the account detail block (`index.html:323-377`).

`accEquitySeries` accumulates `row.profit` in close order without a zero baseline point (`js/app.js:959-989`); the separate `accCumulative` helper does add a `{v:0}` start (`js/app.js:971-980`). Rows are kept only when `symbol` is non-empty and `profit` is finite (`js/app.js:956-958`), so a row with a valid profit but a missing symbol is silently excluded. Timestamps are ordered with `Date.parse(row.closedAt)` (`js/app.js:959-969`), which interprets a zone-less broker-local string in the host timezone; the displayed day is a raw `slice(0,10)` of the broker string (`js/app.js:984-988`). Label and ordering therefore use different time bases.

`drawAccPnl` draws exactly one filled line, colored blue for a positive total and red for a negative total (`js/app.js:1001-1065`); the color encodes the sign of the total, not a strategy. The shared renderer `renderEquityChart` is also single-series: its layout stores `series`, `vals`, one peak and one drawdown per index (`js/app.js:3311-3370`, `:3717-3736`).

The count pill is the number of closed trades, not strategies (`js/app.js:1150-1151`); the note says "latest N closed trades" (`js/app.js:1152-1155`). Card sparklines reuse the same single account series (`js/app.js:1664-1672`). KPIs show balance, equity, floating P&L and provider gain/drawdown (`js/app.js:1116-1144`); they are not strategy-derived.

### 1.3 Prior multi-strategy delivery, later removed

A bounded read-only multi-strategy chart was delivered on 2026-11-15: per-magic/comment curves, a heavier sum line, legend, identified count and an exclusion note (`docs/research/evidence/UI-ACC-ANALYTICS-2026-11-15.json:29-49`). Commit `59e0c51` ("Refine accounts KPIs, card curves and mobile layout") replaced it with the current single cumulative line and removed the legend and strategy count. The helper `realizedCurves` survives in `js/attribution.js:7-28` but is destructured and never called (`js/app.js:826`); only `strategyKey` is used, in the history table (`js/app.js:827-839`, `:936`).

Consequence: this is not a from-scratch feature. The token matcher and chart must replace a removed slice, and the backlog's 2026-11-15 "delivered" statement must not be read as current runtime behaviour.

### 1.4 Current client attribution is whole-string, not token-based

`strategyKey` returns `Magic #<magic>` when `magic != null`, otherwise the entire raw `comment` (`js/attribution.js:2-5`). A comment of `C1 scalp` therefore produces the strategy key `C1 scalp` and does not match `C1`. `realizedCurves` also builds its `combined` array by summing only the rows that passed the key/profit/time filter (`js/attribution.js:16-27`); it is not the account's full realized total. `skipped` counts every excluded row (`js/attribution.js:27`).

`tests/myfxbook-attribution-check.mjs:10-27` locks that behaviour, including `Magic #42` grouping and three skipped rows. It proves the helper, not the product semantics.

### 1.5 Server analytics already exists, but is not consumed by the UI

`services/accounts/analytics.mjs` provides `buildEquityCurve`, `attributeByStrategy` and `reconcile`. `services/accounts/report.mjs` loads all stored history, opening balances, and builds a portfolio report (`report.mjs:14-22`, `:51-70`, `:72-93`). `GET /api/accounts/analytics` is live behind the owner gate (`services/accounts/api.mjs:196-207`).

However:

- The client never requests this endpoint; `js/app.js` calls only `/api/accounts`, `/api/accounts/sync`, `/api/accounts/{id}` and `/api/accounts/opening-balances` (`js/app.js:2057`, `:2081`, `:2232`, `:2273`, `:2305`).
- The route passes no registry (`services/accounts/api.mjs:203`), so `buildReport` falls back to its empty registry default (`services/accounts/report.mjs:72`); every trade is unattributed and `registry_configured` is false. This path does not reliably emit the `missing-registry` issue.
- The report is account-portfolio-wide, not account-scoped, and has no per-strategy curve points: buckets carry only `realized_pnl` and `trades` (`analytics.mjs:483-496`).

The server matcher is also whole-string: `matchTrade` looks up the magic, else `comment.toLowerCase()` exactly (`analytics.mjs:430-440`). Registry comments are whole strings, and magic keys are exact (`:315-318`), so `C1 scalp` does not match a registry entry `C1`. Duplicate registry claims are first-wins with an issue (`:449-465`), which is unsafe for a chart.

### 1.6 Time basis and corrections in the current server path

`analytics.mjs` treats a close time with no offset as UTC (`analytics.mjs:8-9`, `:82-95`). That is not the source contract: Myfxbook times are broker-local wall clock and the provider adapter deliberately stores them zone-free (`services/accounts/providers/myfxbook.mjs:24-36`). The UI already labels them "broker" and refuses to relabel them UTC (`js/accounts-view.js:13-22`). The schema header even asserts that every timestamp is UTC with a trailing `Z` (`services/accounts/schema.sql:3`), which the provider violates. The server report and the UI therefore disagree about the same string.

`open_at`/`close_at` ordering is textual and correct within one broker zone for the normalized `YYYY-MM-DDTHH:mm` values; it is not a UTC instant. A raw fallback string must be flagged rather than sorted lexically. DST fall-back repeats an hour and cannot be resolved while `provider_timezone` is null (`services/accounts/schema.sql:30` is never populated by the adapter).

History writes are `ON CONFLICT(connection_id, ticket) DO NOTHING` (`services/accounts/sync.mjs:112-116`) and rows beyond 200 per connection are pruned (`sync.mjs:117`). A corrected trade at the provider is therefore ignored, and a duplicate ticket with a different profit cannot replace the old value. Myfxbook rows without a ticket get a synthetic composite ticket (`providers/myfxbook.mjs:38-44`), so correction identity is weak by construction.

### 1.7 Myfxbook coverage observed today

The provider fetches `get-history` for a rolling 30-day window (`providers/myfxbook.mjs:103-112`), maps `profit`, `comment`, `magic`, `open_at` and `close_at` (`:126-138`), and records `magic: unavailable` when no open trade carries one (`:140-143`). The accepted record states 229 rows, numeric `price` with unknown semantics, comments present, zero non-null `magic` and `volume` (AGENTS.md current gate; issue #26).

The staging Myfxbook backend stores only `tradeId, symbol, side, volume, openTime, closeTime, profit` (`services/myfxbook/backend/sync.mjs:61-69`, `:95`); comments and magic are not in its history fields. It stores daily `date` and `value` (`sync.mjs:147`), but `value` is picked from `value`, `balance` or `equity` without resolving which (`sync.mjs:70-73`). Those daily points cannot identify strategies.

### 1.8 Tests that constrain the change

- `tests/accounts-analytics.test.mjs:20-137` fixes the current curve semantics: ending equity = start + realized, floating is separate, duplicate tickets are excluded, missing values produce issues.
- `tests/accounts-report.test.mjs:18-38` fixes magic-based variant attribution, the unattributed bucket and reconciliation; `:93` exercises the analytics route and its 401.
- `tests/accounts-view.test.mjs:25-45` fixes the account view fields, including broker-local labels and null-not-zero handling.
- `tests/accounts-equity-reveal-devtools.js:46-60` fixes the progressive reveal: one start per account opening, multiple frames, no replay on the same opening.
- `tests/myfxbook-attribution-check.mjs:10-27` fixes the current client helper behaviour that this plan replaces with token semantics.

---

## 2. Strategy attribution design

### 2.1 Principles

1. Identity comes only from provider-carried evidence: an unsigned 32-bit magic ID (stored as text) and/or the trade comment. Never from symbol, instrument type, trade direction, size, profit, time, chart position or strategy appearance.
2. A trade is assigned only when one rule matches unambiguously. Ambiguity fails closed: the trade stays out of every strategy path and remains visible in the residual.
3. Both evidence fields are preserved verbatim. Matching adds a decision; it never overwrites `magic` or `comment`.
4. Comment matching is contiguous-token equality, not substring, prefix, suffix, fuzzy or case-folded matching.
5. A strategy curve contains only assigned trades. The combined account curve contains all valid trades. Residual activity is never allocated pro rata.

### 2.2 Identifier grammar

A comment identifier (token) is a maximal run of `[A-Za-z0-9_]` inside the raw comment. Every other character, including space, punctuation, brackets, slash, colon, hyphen, non-ASCII letter and emoji, is a boundary. The token is compared exactly, byte-for-byte after trimming the comment as a whole.

Registry token validity:

- length 2 to 32 characters;
- contains at least one ASCII letter;
- contains no whitespace or punctuation (a rule with punctuation is invalid, because it can never be one token);
- not a pure decimal number (magic IDs own numeric identity; ticket-like comments must not become strategy rules).

Examples:

| Raw comment | Tokens | Matches `C1` | Matches `X9` | Matches `OD` |
|---|---|---|---|---|
| `C1` | `C1` | yes | no | no |
| `C1 scalp` | `C1`, `scalp` | yes | no | no |
| `C1-2026` | `C1`, `2026` | yes | no | no |
| `[C1]` | `C1` | yes | no | no |
| `C1:London` | `C1`, `London` | yes | no | no |
| `XC1` | `XC1` | no | no | no |
| `C1x` | `C1x` | no | no | no |
| `C1_m` | `C1_m` | no | no | no |
| `c1` | `c1` | no (exact case) | no | no |
| `C1.X9` | `C1`, `X9` | yes | yes | no |
| `OD` | `OD` | no | no | yes |

`C1_m` deliberately does not match `C1`: underscore is treated as an identifier character so `X9_LOW` and `X9_HIGH` cannot collapse into the base strategy. A comment containing both `C1` and `X9` is ambiguous, not a two-strategy trade.

Case is exact. If a token equals exactly one rule after a case fold but not exactly, emit `near-miss-case` and leave the trade unattributed. The owner can add the exact token; the system must not silently change the strategy's identity.

### 2.3 Magic IDs

The database stores `magic` as `TEXT` (`services/accounts/schema.sql:103`). Normalize it as an unsigned decimal string: digits only, no leading zeros, range 0 to 4294967295. Non-integer, negative, empty or unparseable magic values are `invalid-magic` evidence, never a match. Magic `0` is accepted only when a rule explicitly sets `allow_zero_magic: true`, because manual trades commonly use zero; such a rule is marked low-specificity and is reported in the legend provenance.

### 2.4 Precedence and conflict rules

Build the registry index first: one canonical rule per `(account_id, identifier_kind, normalized_value)`. A duplicate claim is `invalid-registry`; both claims are disabled (do not keep first-wins).

For each valid trade, parse `m` = magic value (or `null`), resolve `M` = the registry entry for `m` (0 or 1 after duplicate invalidation), and collect `K` = the set of registry comment tokens found in the comment, mapped to `(strategy_id, variant)`.

| # | Evidence | Decision | `confidence` | Series |
|---|---|---|---|---|
| 1 | `M` exists; `K` empty or every target equals `M`'s target | magic wins | `confirmed-both` when `K` agrees, else `magic-only` | strategy path |
| 2 | `M` exists; `K` contains a different strategy or variant | conflict; no assignment | `conflict` | none; residual `conflicted` |
| 3 | `m` absent (`null`/empty); exactly one distinct `K` target | comment | `comment-only` | strategy path |
| 4 | `m` absent; `K` empty | unattributed | `none` | residual `unattributed` |
| 5 | `m` absent; `K` targets different strategies, or one strategy with different variants | ambiguous | `ambiguous-comment` | residual `conflicted` |
| 6 | `m` present but `M` absent and `m` is non-zero (with or without `K`) | unmapped magic; fail closed | `unmapped-magic` | residual `conflicted` |
| 7 | `m` is zero, `M` absent, and no zero-magic rule exists | treat magic as absent | as rows 3-5 | as rows 3-5 |
| 8 | `m` is non-integer, negative, or above 4294967295 | treat magic as absent; emit `invalid-evidence` | as rows 3-5 | as rows 3-5 |

Rule 6 is intentionally strict and applies even when a comment token matches: a magic the registry does not know may be a new or changed deployment, so letting a possibly stale comment assign it would manufacture history. The owner resolves it by adding the magic rule, after which the trade moves to its strategy on the next read. A malformed registry rule is `invalid-registry`, not a trade-level match.

Comment-only assignment is normal on Myfxbook because magic is usually null. It must be labelled `comment-only` wherever confidence is exposed; it must not be described as magic-confirmed.

### 2.5 Evidence record

Each decision keeps: raw `comment`, raw `magic`, parsed token list with offsets, matched rule id, strategy id/name, variant, evidence kind(s), confidence, reason code, source method, source row identity and source received time. The original fields are never normalized in place. The decision is recomputed from the registry at read time; an optional audit table may store the registry version used, but must not overwrite source rows.

### 2.6 Registry

A rule is account-scoped, because the same comment token can mean different strategies on different accounts. Minimum fields:

```
id, account_id, strategy_id, strategy_name, variant,
identifier_kind ('magic' | 'comment'), identifier_value, normalized_value,
allow_zero_magic (0/1), enabled (0/1), note, created_at, updated_at
```

Constraints: `UNIQUE(account_id, identifier_kind, normalized_value)`; `strategy_id` is a stable slug, `strategy_name` is display-only; variant is nullable; disabled rules stay for audit but do not match. The registry is server-side and owner-scoped. It must never be published in a public runtime asset, because magic IDs and comment tokens describe live deployment topology.

Registry edits are backend work and require an owner-only endpoint plus audit. A UI-only phase may regroup by raw token without naming a strategy, but must label the groups as identifiers, not strategies.

---

## 3. Equity curve semantics

### 3.1 Population and the four paths

Let `P` be the set of valid realized execution events for one account and one declared stored window, after deduplication and exclusion rules. Let `S1..Sn` be disjoint subsets assigned to strategies and `R = P - union(S)` the residual.

- Strategy path `Si`: running sum of `net_pnl` over `Si` in close-time order, with a 0 baseline before its first event; the first plotted point includes that event's `net_pnl`.
- Combined account path: running sum of `net_pnl` over all `P` in close-time order, with a 0 baseline before the account's first included event.
- The combined path is derived from account activity, never from adding the drawn strategy lines. This matters because `R` may be non-zero.
- Three attributed strategies therefore produce exactly four paths: S1, S2, S3 and combined. The residual is a reconciliation figure, not a strategy path; it is shown as text and only optionally as a muted diagnostic line.

Invariant at the window end:

```
combined_end = sum(strategy_end) + residual_end
residual_end = unattributed_end + conflicted_end
```

Every valid event is either assigned to one strategy or in exactly one residual bucket; residual is not a strategy and is never allocated. Events with no finite P&L or no readable close time are outside `P`, counted in `issues`, and never used as a plug.

The four paths never mix different accounts or currencies. A single account may have more than one connection, but all included rows must share one currency and one declared broker timezone basis; if that cannot be established, the decomposition is unavailable. Cross-account portfolio construction is a different query with allocations and FX policy (`OVERVIEW-EQUITY-CURVE-SCOPE.md:13-15`).

### 3.2 Point model

One point per included event, not per calendar day. Each point carries `connection_id`, `t_local`, `date_local`, `ticket`, `identity_kind`, `v`, `delta`, `evidence` and `series_key`. The chart's shared x-axis is the sorted union of event dates; each series is drawn as a step/last-value within its own coverage. Before a strategy's first event, its value is `null` (not 0) and the line does not exist. After its last event, no line is extrapolated. A zero-profit trade still creates a point with `delta = 0`; it is evidence of activity and must not disappear.

Do not convert broker-local dates to UTC dates. A trade at 23:30 broker time belongs to the broker's calendar day. If the broker zone is unknown, the timestamp is `broker-local-unresolved` and the UI says so; the raw string is retained. DST ambiguity is reported when a zone is known and repeated; it must not be silently resolved.

### 3.3 Realized versus unrealized

All four paths default to realized P&L. Floating P&L is shown only in the account KPI (`equity - balance`, provider-reported) and never distributed across strategies.

An optional `realized+floating` combined mode is allowed only when every open position has an attribution decision and a finite provider floating P&L. In that mode the combined endpoint is `realized + attributed floating` and the residual includes unattributed floating. Strategy lines would remain realized unless their own positions are attributed; mixing realized strategy lines with a mark-to-market combined line is a different basis and must be labelled, not presented as the same four-path chart.

Do not use `balance` as the starting point of a realized curve. `balance` includes deposits, withdrawals, prior history and floating. The only permitted absolute-equity baseline is the owner-provided opening balance (`connection_opening_balances`, `services/accounts/schema.sql:155-165`), and that path must be called "P&L-derived equity", not broker equity.

### 3.4 Costs: commission, swap, fee

Define `net_pnl` from the most complete cost basis that is consistently available for every event in the series:

| Basis code | Formula | Use |
|---|---|---|
| `profit-only` | `profit` | all rows have profit only; costs not separately reported |
| `profit+commission` | `profit + commission` | every row has both |
| `profit+commission+swap` | `profit + commission + swap` | every row has all three |
| `net-all` | `profit + commission + swap + fee` | every row has all four |

A missing component is never treated as zero. If some rows carry costs and others do not, degrade the whole series to the common basis, emit `cost-basis-degraded`, and label the chart. Myfxbook `profit` has no recorded cost components, so its basis is `profit-only` with `costs: unresolved`; the UI must not claim net-of-costs performance. MT5 native rows can supply the full basis when the connector exposes it.

### 3.5 Partial closes, duplicates and corrections

- Preferred unit is one closed position lifecycle from a native position ID, with its aggregated profit/costs. Constituent deals are not also counted. The point's `ticket` is the source event identity: a native deal ticket, a position ID for an aggregated lifecycle, or a documented synthetic ID; `identity_kind` distinguishes them.
- If only deal-level fills exist, one execution event per closing deal, each with its own profit and ticket; never merge unrelated positions.
- Identity is `(source_method, connection_id, native_ticket)` when a native ticket exists. Otherwise it is a documented synthetic key over source method, connection, symbol, side, volume, open time, close time, profit, comment and magic. Synthetic identity is labelled; it cannot prove that two similar rows are the same trade.
- Exact duplicate identity and content: one event. Same native identity with changed profit/time/comment: a correction. Keep the latest `revision`/`received_at`, replace the old value, and report `corrected` with old and new amounts. Never sum both.
- Myfxbook's current `DO NOTHING` upsert (`services/accounts/sync.mjs:112-116`) prevents corrections; the backend phase must replace it with a revision-aware upsert before corrections can be claimed.
- A trade with no readable close time, no finite P&L, or no usable event identity (missing ticket and no synthetic fallback) is excluded from `P` and counted by reason. It must not be placed at an arbitrary time.

### 3.6 Deposits, withdrawals and external flows

Realized P&L is flow-free: deposits and withdrawals do not enter `P`. They change broker equity, never trade profit. If balance operations are available, an absolute equity path can be `opening balance + P&L + net flows`; otherwise the account chart must remain a P&L chart.

If the provider balance at the end differs from `opening_balance + combined_pnl`, report the difference as a reconciliation category: floating, known costs, known flows, or unexplained. Never plug the difference into a strategy or the combined P&L. The current schema stores one opening balance per connection, not a dated flow ledger (`services/accounts/schema.sql:155-165`), so mid-period flows are not modelled today.

### 3.7 Drawdown and peak definitions

For each displayed series independently:

```
peak_t  = max(baseline, v_0, ..., v_t)      baseline = 0 for P&L curves
dd_t    = peak_t - v_t
max_dd  = max(dd_t)
```

- Drawdown is reported in account currency for the P&L curves.
- Peak and trough are the actual observation dates; duration is elapsed calendar time between them, labelled as elapsed days, not trading days unless a session calendar exists.
- `dd_t / peak_t` is only shown when `peak_t > 0`, and is labelled "% of peak", never "return".
- Percentage drawdown must not be compared across strategies with different starting capital or size. The chart shows amounts by default.
- Floating P&L is excluded unless the optional mark-to-market mode is explicitly on.

### 3.8 Unattributed and conflicting activity

Unattributed trades stay in the combined line and in the residual, never in a strategy. The UI shows the residual amount and count next to the legend, for example: `Combined includes 42.18 USD in 2 unattributed trades`. Conflicted trades are separate from unattributed, with the reason (`conflict`, `ambiguous-comment`, `unmapped-magic`).

If the residual is large, the chart is still valid as account activity, but the strategy decomposition is weak. The state must say so; no label may imply the strategy lines explain the account.

---

## 4. Data-source limitations

### 4.1 Capability matrix

| Capability | MT5 native (planned) | Myfxbook EA Publisher (today) |
|---|---|---|
| Granularity | deals/fills and closed positions, if exposed | provider `get-history` rows, latest 50 per sync |
| History window | full account history, if exposed | rolling 30 days requested (`providers/myfxbook.mjs:103-110`), 200 rows stored max |
| Stable trade ID | ticket / position ID | often absent; synthetic composite (`:38-44`) |
| Magic | native integer | observed zero non-null (#26) |
| Comment | native, up to provider limit | present for many rows (#26); free text, no strategy guarantee |
| Commission / swap / fee | separate fields, if exposed | not supplied; `profit` only |
| Partial closes | deal-level, position grouping possible | one row per provider history item; grouping unavailable |
| Balance operations | possible | not fetched |
| Timestamp basis | broker time, zone from terminal | broker-local wall clock, zone unresolved (`:24-36`) |
| Daily equity | account observations at sync cadence | daily aggregates exist only in staging and `value` semantics unresolved (`services/myfxbook/backend/sync.mjs:70-73`, `:147`) |
| Connector status | `source_method` enum only; no adapter (`services/accounts/schema.sql:27`) | implemented and syncing (`services/accounts/providers/myfxbook.mjs`) |

MT5 native is not implemented. The schema accepts `mt5-native` (`services/accounts/schema.sql:27`), but there is no MT5 provider, no terminal bridge and no investor-credential path in this tree. The plan defines what MT5 would supply; it does not claim it exists. No EdgeOS broker-password custody is authorised (AGENTS.md, #24).

### 4.2 What is exactly calculable now

Within the stored Myfxbook rows:

- realized `profit` per row;
- running combined P&L over included rows, per account currency;
- strategy subtotals only for rows assigned by an exact registered comment token (magic is generally unavailable);
- residual amount and count;
- reconciliation of combined = strategies + residual within floating tolerance;
- drawdown of the observed window only, explicitly not lifetime max drawdown.

### 4.3 What is unavailable and must not be invented

- Complete lifetime history or lifetime drawdown from a 30-day/50-row window.
- Magic-based attribution from Myfxbook rows with null magic.
- Commission/swap/fee-inclusive performance where those fields do not exist.
- Per-strategy equity paths from daily balance/equity aggregates. Daily aggregates have no trade identity; deriving strategy lines from them is fabrication.
- Intraday equity, per-trade floating P&L, partial-fill grouping, deposits/withdrawals and flow-adjusted returns.
- Broker-zone UTC instants from zone-free strings. Store and display broker-local; never append `Z`.

### 4.4 Provenance and timestamps

Every response must carry: provider, `source_method`, connection id, account id, provider observation time, fetch time, requested history window, row limit and actual row count. The time contract is explicit:

```
time_basis: 'broker-local' | 'broker-local-unresolved' | 'utc'
provider_timezone: null or IANA zone
provider_timezone_provenance: 'provider' | 'owner' | 'unresolved'
raw_time: provider's original string
```

`observed_at`, `generated_at`, `fetched_at` are true UTC instants. Trade `close_at` is not. Mixing them in one field, or sorting UTC observations against broker-local trade dates, is forbidden. The current server analytics UTC assumption (`analytics.mjs:8-9`) must be corrected before any server-side strategy chart is exposed.

---

## 5. Data contract proposal

### 5.1 Read response

`GET /api/accounts/{accountId}/strategy-equity?basis=realized` (new route, backend phase). The response is a read model; it does not mutate data. The example below abbreviates each `points` array to one element; trade counts and totals are authoritative, and a real response carries one point per included event.

```
{
  "schema": "edgeos-account-strategy-equity/1",
  "account_id": "...",
  "generated_at": "2026-12-01T12:00:00.000Z",
  "source": {
    "provider": "myfxbook",
    "source_method": "ea-publisher",
    "connection_id": "...",
    "observed_at": "2026-12-01T06:00:00.000Z",
    "history_window_days": 30,
    "row_limit": 50,
    "stored_limit": 200,
    "rows_used": 47,
    "coverage": "last-50-provider-transactions"
  },
  "time": { "basis": "broker-local-unresolved", "timezone": null, "provenance": "unresolved" },
  "unit": "account-currency",
  "currency": "USD",
  "basis": "profit-only",
  "costs": { "commission": "unavailable", "swap": "unavailable", "fee": "unavailable" },
  "attribution": {
    "registry": "configured",
    "rules": 4,
    "confirmed_both": 12,
    "magic_only": 6,
    "comment_only": 26,
    "unattributed": 2,
    "conflicted": 1,
    "excluded_rows": 0
  },
  "series": [
    {
      "key": "london::A",
      "strategy_id": "london",
      "label": "London Breakout A",
      "variant": "A",
      "evidence": ["magic:42"],
      "confidence": "magic-only",
      "realized_pnl": 812.5,
      "trades": 18,
      "first_local": "2026-11-02T10:00:00",
      "last_local": "2026-11-28T16:30:00",
      "points": [
        { "t_local": "2026-11-02T10:00:00", "date_local": "2026-11-02", "connection_id": "...", "ticket": "...", "identity_kind": "deal", "v": 42.0, "delta": 42.0 }
      ]
    },
    {
      "key": "gold",
      "strategy_id": "gold",
      "label": "Gold X9",
      "variant": null,
      "evidence": ["comment:X9"],
      "confidence": "comment-only",
      "realized_pnl": 300.0,
      "trades": 14,
      "first_local": "2026-11-05T09:00:00",
      "last_local": "2026-11-26T14:00:00",
      "points": [
        { "t_local": "2026-11-05T09:00:00", "date_local": "2026-11-05", "connection_id": "...", "ticket": "...", "identity_kind": "deal", "v": 18.0, "delta": 18.0 }
      ]
    },
    {
      "key": "overlap",
      "strategy_id": "overlap",
      "label": "Overlap",
      "variant": null,
      "evidence": ["comment:OD"],
      "confidence": "comment-only",
      "realized_pnl": 167.75,
      "trades": 12,
      "first_local": "2026-11-10T11:00:00",
      "last_local": "2026-11-27T15:00:00",
      "points": [
        { "t_local": "2026-11-10T11:00:00", "date_local": "2026-11-10", "connection_id": "...", "ticket": "...", "identity_kind": "deal", "v": 12.0, "delta": 12.0 }
      ]
    }
  ],
  "combined": {
    "key": "account",
    "realized_pnl": 1648.0,
    "trades": 47,
    "points": [
      { "t_local": "2026-11-02T10:00:00", "date_local": "2026-11-02", "connection_id": "...", "ticket": "...", "identity_kind": "deal", "v": 42.0, "delta": 42.0 }
    ]
  },
  "residual": {
    "label": "Unattributed",
    "realized_pnl": 367.75,
    "trades": 3,
    "conflicted_pnl": 120.0,
    "conflicted_trades": 1,
    "reasons": [
      { "code": "unattributed", "trades": 2, "pnl": 247.75 },
      { "code": "conflict", "trades": 1, "pnl": 120.0 }
    ]
  },
  "reconciliation": {
    "ok": true,
    "combined_end": 1648.0,
    "strategies_end": 1280.25,
    "residual_end": 367.75,
    "tolerance": 0.000001
  },
  "issues": [
    { "code": "coverage-window", "severity": "warning", "message": "Latest provider window: up to 50 transactions and 30 days; not full history." }
  ],
  "state": "partial"
}
```

`state` is one of `ok`, `partial`, `unavailable`. `basis` is `profit-only`, `profit+commission`, `profit+commission+swap` or `net-all`; `realized+floating` is a separate `basis` value if the optional mode is ever enabled.

**Joins and identity.** History joins `history_trades.connection_id -> connections.id -> connections.account_id -> accounts.id` (`services/accounts/schema.sql:24-27`, `:90-105`). Observations and opening balances join on `connection_id` (`:41-44`, `:155-165`). The attribution registry joins on `account_id`. Never join on account label, provider label, symbol or `provider_ref`; ticket uniqueness is per connection (`UNIQUE(connection_id, ticket)`), not global. A response that mixes accounts must be rejected before any total is computed.

### 5.2 Validation

Server-side, before returning 200:

1. Every point's `ticket` exists in the normalized evidence for the same account and window.
2. `combined.trades` equals the count of included events; `combined.realized_pnl` equals their sum.
3. `sum(series.realized_pnl) + residual.realized_pnl == combined.realized_pnl` within `max(1e-6, 1e-9 * |combined|)`.
4. `sum(series.trades) + residual.trades == combined.trades`.
5. No series contains a trade whose `attribution.confidence` is `conflict`, `ambiguous-comment`, `unmapped-magic` or `invalid-evidence`.
6. No duplicate `(connection_id, identity_kind, ticket)` appears twice in the combined points.
7. Series keys and labels are unique; a series has at least one point.
8. Currency is non-null and identical for all included rows; otherwise `state = unavailable`, `reason = mixed-currency`.
9. Time basis is declared; zone-free times are not reformatted as UTC.
10. Residual reasons sum to the residual amount and count.

A failed validation is a 500/`invalid-report` for the server, never a silently adjusted chart. The UI may render a cached previous report only with a visible stale marker.

### 5.3 Unavailable states

| Reason | Meaning | UI |
|---|---|---|
| `no-history` | no stored closed trades | empty chart, no axes, no fabricated baseline |
| `missing-registry` | no attribution rules | combined only; "Strategy attribution not configured" |
| `identity-unavailable` | no magic and no usable comment | combined only; "No provider identity fields" |
| `window-capped` | row limit reached | combined + series, persistent "latest N, not full history" |
| `mixed-currency` | rows disagree on currency | unavailable; no aggregation |
| `stale-snapshot` | observation older than threshold | draw last known report with stale pill and timestamp |
| `no-clear-strategies` | all trades residual | combined + residual; no strategy lines |
| `invalid-report` | reconciliation failed | error state; do not draw |

### 5.4 API / UI boundary

**UI-only (no schema, no Worker change):** a prototype multi-series renderer over the existing `/api/accounts/{id}` payload; token grouping by raw identifier with labels equal to the tokens; 50-row window label; legend, tooltip, keyboard, mobile states; no strategy names, no magic disclosure, no persistence. This proves the visual/interaction contract but is explicitly not full-history analytics.

**Backend read model:** canonical registry, all stored history, corrections, cost/time fields, token/magic matching, reconciliation, provenance, new endpoint. This is required for a released multi-strategy feature.

**Schema work (separate approval, #24):** attribution rules table; additive history columns for `position_id`, `commission`, `swap`, `fee`, `time_basis`, `provider_timezone`, `revision`, `received_at`; revision-aware upsert; flow ledger if absolute equity is ever offered. No D1 migration is performed by this plan.

**Connector work (#25):** MT5 native adapter, investor-credential path, deal/position mapping. Not this feature.

---

## 6. Chart presentation

### 6.1 Structure

The account growth card keeps its heading and note, but replaces the single canvas with:

1. a compact legend row (swatch, label, optional confidence badge);
2. the canvas;
3. a residual/coverage line;
4. the existing accessible status region.

No extra KPI strip, no second chart, no per-strategy cards on the account detail.

### 6.2 Colour and line treatment

- Strategies use `--chart-1` through `--chart-4` in stable registry `display_order` (falling back to `strategy_id` ascending), not first-trade time. First-trade time shifts as the window rolls and would change a strategy's colour. Assignment must not depend on P&L, rank, viewport or hover.
- Combined uses `--foreground` at 70% opacity, 2px, solid; strategies are 1.5px solid. Combined is visually heavier but not a different data class; no glow, gradient or fill.
- Residual is never a filled area. If shown, it is a dotted `--muted-foreground` line, off by default and enabled from the legend only when residual is non-zero.
- Never use red/green to mean strategy identity or total sign. Sign coloring is limited to textual values, not lines.
- In `forced-colors`, lines keep distinct dash patterns and direct labels; color is not the only channel.

### 6.3 Legend

Restrained: one line on desktop, wraps to two on phone. It shows combined and up to four strategy items. If more strategies exist, a trailing `+N more` opens the full list with values; no series is merged. Each item is an 8px square swatch, the strategy label, and, when space allows, the final value. No card, no border, no shadow. A separate muted line shows `+ 42.18 unattributed`. The combined item is always first or last, never in the middle, and carries no strategy badge.

Legend items are buttons only if toggling series is supported. If toggling exists, use `aria-pressed`, keep combined toggleable but visibly labelled, and never let a hidden series change the y-domain silently; the domain covers all visible series.

### 6.4 Tooltip and crosshair

One vertical crosshair over a shared date index. The tooltip shows:

- the broker-local date;
- one row per visible series with name, value and delta since the previous observed date;
- the combined value and delta;
- the residual amount, if non-zero.

Values are last-observation-at-or-before the hovered date, with a `—` before a series starts. No interpolation between trades. The tooltip is a DOM element anchored inside `.chart-wrap`, as today (`js/app.js:3710-3748`), but with up to six rows (four strategies, combined and residual); it must not cover the crosshair.

### 6.5 Hover and keyboard parity

Both paths call one `showAtIndex(dateIndex)` function. Keyboard:

- canvas remains focusable; `ArrowLeft/ArrowRight` moves one observation, `Home/End` jump to the ends, `Shift+Arrow` moves seven observations;
- focus announces the focused date in the visible tooltip and in the existing `aria-live` region;
- the live text includes every visible series, the combined value and the residual, not just one number;
- `Escape` dismisses the tooltip but keeps focus; leaving the chart hides it.

No data may be reachable by hover only.

### 6.6 Mobile readability

- Chart height 220px at 360-430px width; y-axis ticks reduced to three; x-axis to three labels; 10px mono numerals.
- Legend shows combined plus four strategies in at most two rows; `+N more` opens the existing options-sheet pattern with every strategy and value, not a horizontal scroller and not an Other aggregate.
- Tooltip becomes a bottom-anchored card inside the chart frame: full width minus 16px, 12px text, rows with `name / value / delta`, no truncation of the combined row.
- Touch drag scrubs with pointer capture; vertical page scroll stays available outside the canvas. Tap outside dismisses.
- Five lines (combined plus four strategies) at 390px is the tested maximum. If an account has more than four strategies, the chart draws the four with the lowest `display_order`; the `+N more` list names every remaining strategy with its value and says `not charted`. They are never merged into an Other line.

### 6.7 Example states

1. **Normal:** three strategies + combined, residual 0, legend 4 items, combined final value equals sum.
2. **Residual:** three strategies + combined, `+ 42.18 unattributed (2 trades)` under the legend; tooltip shows residual.
3. **No registry:** combined only; note "Strategy attribution is not configured for this account"; no empty strategy lines.
4. **Comment-only:** three strategies, legend badge "comment" on each; note "Magic ID unavailable from this provider".
5. **Conflict:** one trade excluded; note "1 trade has conflicting magic/comment evidence"; combined includes it.
6. **Window capped:** persistent "Latest 47 transactions" label; curve starts at the first stored trade, not at account inception.
7. **Stale:** stale pill, "Last provider update 06:00 UTC", curves still drawn with their original data.
8. **Empty:** no axes, "No closed trades in this snapshot", no zero line.
9. **Mixed currency:** card error, "Accounts in different currencies cannot be combined", no chart.
10. **Reduced motion:** complete chart on first paint; no reveal animation.

---

## 7. Acceptance criteria, tests, phases, risks

### 7.1 Acceptance criteria

- **AC-1** A comment identifier matches only as a contiguous token; the table in section 2.2 passes exactly.
- **AC-2** `C1-2026`, `[C1]`, `C1:London` and `C1.X9` behave as specified; `XC1`, `C1x`, `C1_m` and `c1` do not match `C1`.
- **AC-3** Magic takes precedence only under the rules in section 2.4; a conflict is excluded from all strategy paths and counted in residual.
- **AC-4** No trade is assigned by symbol, profit, time, direction, size or visual position.
- **AC-5** Both raw `magic` and raw `comment` survive in the evidence record; matching never overwrites them.
- **AC-6** An account with three strategies renders four paths: S1, S2, S3 and combined.
- **AC-7** `combined_end = sum(strategy_end) + residual_end`; a discrepancy above tolerance fails validation and is surfaced, never absorbed.
- **AC-8** The combined line is built from all included account trades, not from summing the strategy lines.
- **AC-9** A zero-profit trade creates a point; a trade with no readable close time or no finite profit is excluded and counted.
- **AC-10** Duplicate native identity is counted once; a correction replaces, never adds; synthetic identity is labelled.
- **AC-11** Missing commission/swap/fee degrades the basis and is labelled; absence is never zero.
- **AC-12** Deposits/withdrawals never enter a realized path; no balance is used as a P&L baseline.
- **AC-13** Drawdown is computed per series from its own running peak; the report labels amount vs percent and the window.
- **AC-14** Myfxbook daily aggregates never produce strategy points; the response states the exact coverage.
- **AC-15** Broker-local time is never rendered or computed as UTC; the response declares its time basis.
- **AC-16** The legend, tooltip, live region and keyboard expose the same values; combined is always identifiable.
- **AC-17** At 360px, 390px, 768px and 1440px there is no horizontal overflow, no clipped legend and no tooltip covering the focused date.
- **AC-18** Both themes and `forced-colors` retain distinguishable series without relying on color alone.
- **AC-19** The existing single-series account chart, strategy-detail chart, Overview chart, cards and reveal (`#36`) keep working when the multi-series report is absent.
- **AC-20** No public asset, log or error contains magic IDs, raw account data, credentials or strategy registry entries.

### 7.2 Regression tests

| Test | Covers |
|---|---|
| `tests/attribution-tokens.test.mjs` (new) | AC-1, AC-2, AC-3, AC-4, AC-5; the section 2.2 table as fixtures |
| `tests/accounts-analytics.test.mjs` (extend) | AC-7, AC-9, AC-10, AC-13; zero-profit, duplicate, correction, cost basis |
| `tests/accounts-report.test.mjs` (extend) | account-scoped report, residual reasons, validation failures, 401/404/503 |
| `tests/accounts-view.test.mjs` (extend) | null-not-zero, broker label, new `strategyEquity` view state |
| `tests/account-strategy-equity-devtools.js` (new) | AC-6, AC-16, AC-17, AC-18; four paths, hover/keyboard parity, 360/390/768/1440, both themes, forced colors |
| `tests/accounts-equity-reveal-devtools.js` (extend) | AC-19; shared prefix reveal for multiple lines, no replay on hover/theme/resize |
| `tests/publish-privacy-guard.test.mjs` (extend) | AC-20; registry/magic never in public assets |
| `tests/cloud-coverage-check.mjs` | asset manifest still matches after any new public file; no new asset should be needed |

All new tests must run under Node's test runner and the existing DevTools harness, and must pass in Chrome 150 and Chromium 101 where the existing account chart is tested.

### 7.3 Phased implementation

| Phase | Work | Depends on | Exit gate |
|---|---|---|---|
| 0 | This contract; fixture table for tokens; exact state copy | none | owner review of this document |
| 1 | UI-only prototype: multi-series renderer, token grouping by raw comment, legend/tooltip/keyboard/mobile, 50-row label | phase 0 | local browser proof; explicitly labelled prototype, not released as full analytics |
| 2 | Backend read model: account-scoped registry, token/magic matcher, corrections/cost/time contract, `/strategy-equity`, reconciliation | phase 0; #24 approval; D1 migration approval | unit + API tests; no production deploy until approved |
| 3 | UI integration: replace prototype matcher with API, provenance/coverage/confidence states, residual, remove client grouping | phase 2 | full acceptance and regression suite |
| 4 | MT5 native connector and granular mapping | #25, investor-credential approval | separate connector acceptance; no claim before it exists |
| 5 | Absolute equity, flows, floating attribution | phase 2 + balance-operation data | separate design; not required for four realized paths |

Phase 1 alone may be useful for visual review, but it must not be described as complete strategy attribution: it sees at most 50 rows and cannot name a strategy without a registry.

### 7.4 Non-goals

- NT8 linking or NT8 curves.
- Research/backtest comparison, R multiples, currency conversion, risk-basis or return percentages.
- Cross-account portfolio aggregation, allocation, rebalancing or FX policy.
- Ranking strategies by profit, win rate or drawdown; allocating residual pro rata.
- Editing trades, correcting provider data, placing or closing orders.
- MT5 connector implementation, broker credential custody or live account actions.
- D1 production migration, Worker deployment or schema change in this planning task.
- Publishing magic IDs, strategy tokens or registry content in a public asset.
- Using daily balance/equity aggregates to synthesize strategy paths.

### 7.5 Risks and mitigations

| Risk | Effect | Mitigation |
|---|---|---|
| Comment text changes when an EA is reconfigured | trades silently move or become unattributed | registry version, `comment-only` confidence, near-miss diagnostics, never auto-case-fold |
| Multiple identifiers in one comment | ambiguous strategy | fail closed, residual reason `ambiguous-comment` |
| Magic collisions or magic 0 | wrong strategy | duplicate magic invalidates both; zero magic requires explicit opt-in |
| Myfxbook null magic | no magic confidence | comment-only label; never claim magic-confirmed |
| 50-row/30-day window | curve looks like lifetime performance | persistent coverage label; no lifetime drawdown claim |
| Synthetic tickets hide corrections | duplicated or stale profit | label `synthetic-identity`; revision-aware upsert in phase 2 |
| Broker-local/UTC conflation | wrong day buckets, wrong drawdown timing | explicit `time_basis`, no `Z`, fix analytics before exposing it |
| Residual dominates | chart suggests false decomposition | residual amount/count always visible; state `partial` |
| Five lines on a phone | illegible, overlapping labels | max four strategies charted, direct labels only when separated, options-sheet legend overflow |
| Canvas accessibility | keyboard users get less data | shared hover/keyboard path, live region with all series |
| Reveal animation across four lines | flicker, prefixed y-domain errors | one shared domain per frame, no replay on hover/theme/resize |
| Registry in public assets | leaks deployment topology | server-only registry; privacy guard test |
| Reconciliation rounding | false mismatch alarm | relative tolerance 1e-6, cents displayed separately |

---

## 8. Reconciliation with existing issues and backlog

| Issue | State now | Existing scope/state | What this plan adds | Relation |
|---|---|---|---|---|
| [#23 DATA-01](https://github.com/EricOsas/edgeos/issues/23) | OPEN, P0, backlog | Canonical research and execution ledgers, scope and metric contracts; provenance, duplicate/correction, partial-close and timezone requirements | An account-detail execution-curve slice that obeys those rules | Subordinate to #23; does not claim to implement the full ledger or research side |
| [#24 INF-01](https://github.com/EricOsas/edgeos/issues/24) | OPEN, P1, blocked | Private data foundation, authentication and scheduled-processing blueprint; Myfxbook credential boundary | The exact schema and endpoint proposed for later approval | Blocks phase 2; no schema or production change here |
| [#25 INT-01](https://github.com/EricOsas/edgeos/issues/25) | OPEN, P1, backlog | Native MT5/NT8 import, attribution and reconciliation; missing identity stays Unattributed | The UI and read-model contract for attributed account curves | MT5 native import remains #25 work; no MT5 code here; NT8 excluded by owner direction |
| [#26 INT-02](https://github.com/EricOsas/edgeos/issues/26) | CLOSED, user-accepted | Myfxbook limits evaluated: latest 50, no magic, no stable IDs, comments present | Uses those limits as fixed inputs rather than re-litigating them | Do not reopen; this plan must not promise more than #26 recorded |
| [#29 RPT-01](https://github.com/EricOsas/edgeos/issues/29) | OPEN, P1, backlog | Backtest reporting and research-versus-execution comparison | Nothing; account execution curves are not research comparison | No overlap or dependency for the first four paths |
| [#13 UI-12](https://github.com/EricOsas/edgeos/issues/13) | OPEN, awaiting user verification | Strategy detail chart and metrics layout candidate | Account growth card content only | Not the same surface; do not fold into #13 acceptance; coordinate shared chart CSS if both touch it |
| [#36 UI-22](https://github.com/EricOsas/edgeos/issues/36) | OPEN, awaiting user verification | Progressive prefix-domain equity reveal across Overview and detail | Multi-line reveal under one shared domain | Regression target; do not replay or regress accepted reveal behaviour |
| [#11 UI-10](https://github.com/EricOsas/edgeos/issues/11) | OPEN | Monitor layout and fill | One account-detail surface | No Monitor change; do not implement the broader Monitor scope here |
| [#21 UI-21](https://github.com/EricOsas/edgeos/issues/21) | OPEN, ready | Overview equity scope and matching trade drilldown | An account-scoped unit and population | No Overview scope change; account detail is a separate surface |

Notes:

- The backlog records a 2026-11-15 delivered per-strategy chart under #13/#15/#26/#27. That slice was replaced by `59e0c51`; current code has only the unused helper. No current acceptance claim is inherited from it.
- No new issue number is created or implied. #13 is strategy detail, not this account surface; #23/#25 own the contract/import and #24 owns the storage/auth gate. If a distinct account-detail implementation issue is wanted, the owner should create it from the backlog rather than this document inventing an ID.
- `docs/research/OVERVIEW-EQUITY-CURVE-SCOPE.md:11-30` already forbids summing unlike strategy equity and requires a separate portfolio query. The four-path account view is permitted only because all paths share one account, one currency and one execution population; the combined path is account activity, not a synthetic sum of curves.

---

## Appendix A: matching fixtures

```
registry: C1->London, X9->Gold, OD->Overlap, magic 42->London/A
C1                        -> London (comment-only)
C1 scalp                  -> London (comment-only)
C1-2026                   -> London (comment-only)
[C1]                      -> London (comment-only)
C1:London                 -> London (comment-only)
XC1                       -> unattributed
C1x                       -> unattributed
C1_m                      -> unattributed
c1                        -> unattributed (near-miss-case)
C1.X9                     -> conflict (ambiguous-comment)
C1 + magic 42             -> London/A (confirmed-both)
C1 + magic 99             -> conflict (unmapped-magic)
magic 42 + no comment     -> London/A (magic-only)
magic 0, no rule          -> treated as absent
no magic, no token        -> unattributed
```

## Appendix B: worked four-path example

```
t1  2026-11-02 10:00  comment C1        profit +100
t2  2026-11-02 11:00  comment X9        profit  +50
t3  2026-11-03 09:00  comment C1        profit  -20
t4  2026-11-03 10:00  comment OD        profit  +30
t5  2026-11-03 11:00  comment misc      profit  +10

S1 (C1): 100, 80           end 80
S2 (X9): 50                end 50
S3 (OD): 30                end 30
combined: 100,150,130,160,170  end 170
residual: +10 (1 unattributed trade)
check: 80 + 50 + 30 + 10 = 170
```

At any hovered date the tooltip shows the last value at or before that date for each series and `—` before a series starts. No value is interpolated, and the combined line is never recomputed by adding the displayed strategy values.

