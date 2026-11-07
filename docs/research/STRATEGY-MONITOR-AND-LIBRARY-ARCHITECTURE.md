# Strategy Monitor, equity scope and Library: focused design

**Proposed for review.** Completes master §15 A–I with explicit evidence/dependencies. The user is signed in to RoboQuant in the app, but Chrome does not share that authenticated context, so private workflows remain unobserved. Read [UX architecture](EDGEOS-UX-ARCHITECTURE.md) and [reference audit](PRODUCT-REFERENCE-AUDIT.md). Current production behavior is not replaced by this document.

## A. Information architecture

Overview owns an explicit evidence scope, curve/measure and matching trades. Monitor selects strategies or deployments in that scope. Accounts opens actual journal/reconciliation; Library opens canonical strategy/spec/implementation/version history and links to research runs or attributed account executions. Backtest reports remain research artifacts. Comparison is explicit and never a combined ledger.

Vela's observed [empty Workspaces menu](evidence/vela-workspaces-1440.jpeg) and [Journal signup preview](evidence/vela-journal-1440.jpeg) inform navigation and honest empty/gated states only. They do not validate real journal records, workspace creation/import, broker synchronisation, account attribution or performance workflows.

## B. Canonical data relationships

```mermaid
flowchart LR
  Strategy --> Implementation[Platform implementation]
  Implementation --> Version[Immutable version]
  Version --> ResearchRun[Research run]
  Version --> Deployment
  Deployment --> Account
  Deployment --> Execution[Attributed executions]
  Account --> Execution
  Account --> Observations[Equity / balance / cash-flow observations]
  ResearchRun --> ResearchLedger[Engine / Research ledger]
  Execution --> AccountLedger[Account / Execution ledger]
  Observations --> AccountLedger
  ResearchLedger -->|aligned explicit comparison| Comparison
  AccountLedger --> Comparison
```

An account-wide record without reliable deployment/strategy mapping stays Unattributed. Names, generic order labels, chart identity and account net P&L cannot supply ownership/version proof. Research and execution rows preserve their actual granularity and provenance; daily summaries never become invented trades.

## C. Supported scope combinations

Research permits all/subset/one strategies or implementations/versions/runs, all/subset/one platforms, and a time/unit contract; account filter is inapplicable. Account mode permits all/subset/one strategies, platforms, accounts and deployments, subject to actual identity, permissions and compatible units. Compare pairs two such scopes separately. “All” means eligible records inside the selected ledger and filter intersection, not every source silently added together.

| User intent | Visible selection | Current availability / rule |
|---|---|---|
| All strategies | Research · All strategies · All platforms | Daily research aggregates exist; matching granular trade records/unit contracts incomplete |
| All NT8 strategies | Research or Account · All strategies · NT8 | Research metadata available; actual execution history needs native imports |
| All MT5 strategies | Research or Account · All strategies · MT5 | Same distinction; no assumed account fills |
| One account | Account · chosen account · valid platform · all eligible strategies | Account identity/equity/trades not imported; empty state |
| All accounts | Account · All compatible accounts | FX, cash-flow/equity and attribution contracts required; incompatible records not silently summed |
| Selected accounts/platforms/strategies | Account · explicit multi-selection chips | Backend intersection and authorization; selection never inferred from names |
| Tokyo Coil across available executions | Account · Tokyo Coil · All supported platforms/accounts | Explicitly attributed executions only; unknown ownership excluded with coverage note |
| Tokyo Coil on MT5 | chosen ledger · Tokyo Coil · MT5 | MT5-specific per directive; no fabricated NT8 implementation |
| Tokyo Coil on one MT5 account | Account · Tokyo Coil · MT5 · selected account | Deployment/version attribution and account import required |
| Gold X9 | chosen ledger · Gold X9 · MT5 | MT5-specific per directive |
| VWAP Pullback | chosen ledger · VWAP Pullback · NT8 | NT8-specific per directive |
| Unsupported strategy/platform | Keep requested filters visible | Clear unsupported-combination state, not fallback to another implementation |
| Backtest versus actual | Compare · research run/implementation/version versus account deployments | Two source labels, compatible measure/unit and explicit alignment/coverage gaps |

Currency needs source/native currency and FX source/rate/as-of policy. R needs recorded risk basis; intentional no-stop Sigma is not assigned invented stop risk. Percentage needs a capital/cash-flow denominator contract. All aggregations retain raw observations; PF/drawdown/returns are not averaged from incompatible summaries. Actual equity, balance and realized P&L remain distinct, reconciled measures.

## D. Interaction flows

| Action | Expected behavior |
|---|---|
| Select Monitor strategy | Update shared Overview strategy scope; same chart/trades/totals selection; stay in Overview |
| Select multiple strategies | Explicit controls/chips define subset; All/reset are explicit, not implied from accidental empty selection |
| Select platform | Validate implementation/account compatibility; visible invalid selection remains until corrected |
| Select account | Account-mode scope and actual identity; research-only views explain account inapplicability |
| Change time | One interval/timezone/coverage applies to chart and records; stale asynchronous responses discarded |
| Change currency/R/% | Preserve observations; apply only valid presentation contract; otherwise show missing prerequisite |
| Open strategy detail | Separate Open Library action, canonical identity and implementation/version context; Overview scope retained |
| Switch research/account | Clear source label and honest availability; no silent merge or invented fills |
| Compare research/actual | Explicit pair of labeled scopes and assumptions; no single blended “equity” curve |
| Reset scope | Return to documented ledger/range/unit defaults, clear visible filters consistently |

## E. Monitor alternatives

| Alternative | Structure | Benefits | Costs |
|---|---|---|---|
| A — Strategy summary first | One canonical identity per primary row; implementation/version/deployment detail disclosed underneath; separate scope and Library actions | Matches current strategy-first mental model; compact selection; avoids duplicated full metric cards | Summary aggregation must be valid; child data and coverage must remain accessible |
| B — Deployment worklist first | Each actual deployment/version/account is operational row; group/filter by strategy/platform/account; research rows stay separate | Makes execution attribution, freshness and exceptions easy to diagnose | Needs real deployment/import data; many instances increase density; weak fit for research-only starting data |

Recommendation: A as default Overview Monitor, with B as an explicit Account/Deployments view. Do not show invented deployment rows to make B look finished. This is a recommendation, not the user's final choice. Dedicated Library depth is not squeezed into either Monitor table.

## F. Tags and metadata

| Tag/field | Meaning / provenance | Filter or sort? |
|---|---|---|
| Platform | Actual MT5/NT8 implementation | Filter |
| Implementation/version | Immutable artifact identity, not strategy-name guess | Filter; version history ordering |
| Research stage | Recorded development/WF/OOS/holdout/rejected gate and evidence | Filter; explicit stage order, not profitability score |
| Ledger/source | Research export, native account execution, supplemental summary | Filter; always visible provenance |
| Account/deployment | Authorized actual identity/interval | Filter/group |
| Granularity/coverage | Aggregate-only, granular records, incomplete interval | Filter when meaningful; coverage/freshness sort |
| Import freshness/reconciliation | Actual timestamp/status and mismatch evidence | Attention filter; timestamp/status sort |
| Attribution | Attributed versus Unattributed, with method/source | Filter; never guessed from account net position |
| Risk basis | Recorded budget/stop/other approved contract, or unknown | Availability/attention context; no automatic stop requirement |
| Instrument/timeframe/session | Native source contract | Filter when populated; no fabricated metadata |

Status tags do not certify live readiness or trading edge. “Current” and vendor “LIVE” are not substitutes for broker/runtime evidence. Red/green describe meaningful outcomes; avoid a colored chip for every field.

## G. Desktop/mobile designs

Desktop: visible three-group controls and active scope; curve and matching trades together; compact Monitor table; dedicated detail/report navigation. Mobile: full identity, stacked chart/trades, native filter disclosures, deliberate one-region detail navigation and own wide-table scroll.

The local [Monitor/mobile review](../prototypes/review.html) compares top-down/drawer and adaptive sidebar using shared scope/state/ledger logic; [review-check](../prototypes/review-check.html) checks scope labels and unavailable account states. Its dark canvas/card palette matches accepted EdgeOS colors. Both are local-only proposals, and that palette correction changed no production file. Default recommendation is top-down/drawer for content width; adaptive sidebar suits frequent switching but must prove safe areas, target sizes and narrow-content usability. Browser Desktop-site mode keeps desktop behavior. Existing production hover/pin/unpin/logo/theme/reduced-motion behavior is not replaced by these prototypes.

## H. Technical dependencies

| Layer | Required work / owner |
|---|---|
| Frontend | Shared validated selection, visible/resettable scope, separate navigation action, accessible tables/disclosures; UI-10/UI-21/UI-14 |
| Data model | Canonical entities, immutable run/import IDs, granular records, curve/unit/coverage contracts; DATA-01 |
| Backend/storage | Protected API, authorization, source retention and reliable query; INF-01 |
| Integrations | Native MT5/NT8 exports; explicit mapping, duplicates/corrections/fees/partial closes, reconciliation; INT-01 |
| Myfxbook | Evaluate actual API/history/granularity/attribution limits; supplemental, not sole execution source; INT-02 |
| Query/aggregation | Same scope/query identity, compatible sources, FX/risk/% validation, stale-result rejection and reconciliation |
| Charting | Validated records/measure, efficient geometry/axis updates; preserve accepted current resizing behavior |
| Authentication | Private account/source access enforced server-side; no credentials or private statements in public static assets |

Static here.now is not a complete backend/auth/database/scheduler. Native/stdlib and short-lived jobs come first where suitable, but a public shell cannot secure private JSON by hiding its URL. Provider/storage/billing choice is reviewed under INF-01 before creation.

## I. Genuine open decisions

| Decision | Recommendation / reason |
|---|---|
| Default Monitor A or B? | A strategy summary, explicit deployment worklist alternate; current source is research-first |
| Mobile top-down/drawer or adaptive sidebar? | Top-down/drawer first for usable width; compare local studies before committing |
| Percentage contract in research/account comparison? | Explicit flow-adjusted account return when valid; research denominator documented separately; never silently combine unlike conventions |
| Private backend/auth/storage budget and provider? | Review concrete protected API/storage options and cost before account implementation; no service selected/created here |
| Authenticated reference follow-up | RoboQuant user authentication is confirmed in the app, but Chrome lacks that session context; protected workflows and full QuantLab reports need compatible authorized browser access, with no chat credentials or purchase requested |

Separate ledgers, seven currencies, R risk basis, strategy/platform specificity, data integrity and user acceptance are already requirements, not questions to ask again. UI-01/UI-02 candidate `c73796e0e19e182bf772aab50650180cac113048` is pushed without deployment and awaits user verification. UI-04/UI-05 and curve reveal UI-22 ([issue #36](https://github.com/EricOsas/edgeos/issues/36)) remain queued separately; QuantLab's [motion evidence](evidence/quantlab-curve-motion-1440.json) does not implement that reveal. New Monitor, equity-scope query, Library and backend implementation stop here until reviewed direction, explicit approval and data/security gates are ready.
