# Myfxbook first slice — research and design proposal

Date: 2026-11-11. Owner: [INT-02 #26](https://github.com/EricOsas/edgeos/issues/26), with [INF-01 #24](https://github.com/EricOsas/edgeos/issues/24) private-service dependency. **Proposal for review; no connector or account access has been implemented.**

## User direction and resolved choice

Myfxbook account/deployment linkage precedes further Library/Overview implementation. The future Python/OHLCV research pipeline is planning ahead. [Direct request](ACCOUNT-FIRST-DIRECTION-2026-11-11.md).

The user chose **Store encrypted credentials** over session-only retention when asked how the first connector should reconnect. The design therefore retains encrypted Myfxbook login credentials and the IP-bound provider session in private backend storage for unattended reconnection. This choice does not authorize a hosting purchase, account access, connector implementation or CTX-02 installation.

## Official API findings

The bounded read-only investigation used [Myfxbook API v1.38](https://www.myfxbook.com/api), [MT4 connection guidance](https://www.myfxbook.com/help/knowledge-base/metatrader-4-connection-methods/), [MT5 connection guidance](https://www.myfxbook.com/help/knowledge-base/metatrader-5-connection-methods/), [privacy](https://www.myfxbook.com/privacy) and [terms](https://www.myfxbook.com/terms). No authenticated provider probe was made. The main session's later direct HTTP fetch of the API documentation returned 403; findings below come from the research agent's successful official-document reading, not a fresh authenticated response or an undocumented endpoint assumption.

| Area | Documented boundary |
| --- | --- |
| Login | `login.json` takes email/password and returns an IP-bound session with a one-month lifetime; `logout.json` invalidates it. No OAuth/scoped-token/refresh-token flow is documented. |
| Accounts | `get-my-accounts` returns provider `id`, broker `accountId`, server, demo status, currency, balances, account metrics and `lastUpdateDate`. No separate `get-account` method is documented. |
| Open activity | Account-scoped `get-open-trades` and `get-open-orders` provide snapshots. Open trades expose magic/comment hints, but documented responses lack stable broker ticket/order IDs. |
| Completed activity | `get-history` returns only the **last 50 transactions**. Documented history has no stable ticket/transaction ID or magic number. |
| Daily data | `get-data-daily` accepts dates and returns daily account observations. These are not individual executions. |
| Time | Transaction/daily timestamps use broker-local time; no timezone/offset field is documented. |
| Freshness | No force-update endpoint or general account-endpoint rate limit is documented. Provider update time and EdgeOS fetch time must stay separate. |

MT4 guidance gives 2–4-hour Auto Update and five-minute EA Publisher updates while the terminal runs; paid Live Update is described as real-time. MT5 Auto Update guidance contradicts itself (2–4 hours versus once daily). EdgeOS must not promise a provider freshness SLA from these pages. The unrelated community-outlook quota is not an account-endpoint limit.

## Approaches considered

1. **Private connector service — recommended.** Authenticated API, encrypted secrets, private observations/import batches and short-lived sync jobs support the requested in-site unattended account linkage.
2. **Local manual-sync utility.** Smaller hosted surface, but requires manual operation and does not deliver unattended in-site freshness.
3. **Direct browser or direct here.now-to-Myfxbook proxy.** Does not meet the required private session, authentication, storage and job boundary.

Current [here.now docs](https://here.now/docs#proxy-routes) describe static hosting with upstream proxy routes, not general backend compute or scheduling. Its service variables are injected into headers while Myfxbook documents login/session parameters in query strings. A backend can keep upstream URLs and parameters out of application/access/error logs; a simple direct proxy is insufficient. [Visitor identity](https://here.now/docs#proxy-visitor-identity) for restricted/member sites still requires backend verification. No proxy alone is treated as EdgeOS authorization and no current site access mode is changed by this proposal.

## Recommended bounded design

### Connection and private service

An authenticated EdgeOS owner submits credentials over TLS to the private connector. The backend encrypts credentials and session with a separately managed encryption key; frontend responses never include them. Exclude credentials, session query strings, broker IDs and raw responses from logs. Serialize reconnection and bound retries so an expired session or IP change cannot create a login loop. Use stable egress where available; otherwise record and test a controlled re-login policy.

The service needs an authenticated read/write API for the owner, a private database/secret boundary, short-lived manual or scheduled sync jobs, immutable import records and a sanitized read API. INF-01 must pin the hosting/authentication/transport/retention model and cost before implementation; no vendor or paid service is selected here. Every request is authorized by the backend to its owner/account, independently of static-site visibility.

Disconnect cancels future jobs, invalidates the provider session when possible and deletes the retained credentials/session. Retention of previously imported observations must be a visible, separately chosen action rather than an accidental consequence of disconnecting.

### First usable account view

- Select accounts from `get-my-accounts`; bind internal account ID to Myfxbook provider `id`. Mask broker account identifiers and omit unnecessary provider fields such as invitation URLs.
- Show native-currency account summary, provider last-update text, EdgeOS UTC fetch time and last successful sync. Broker timezone remains unresolved until explicitly configured/verified.
- Show open trades/orders as provider snapshots and completed activity as **Recent history — last 50 provider transactions**. Show daily observations separately from trades.
- Preserve the last good import on failure. Explain provider lag, sync failure and authentication failure distinctly. Never substitute historical research data for missing account observations.
- Deduplicate identical observations by content fingerprint/import provenance, without relabelling that fingerprint as a broker execution identity. Mark possible coverage gaps when the 50-row window may have advanced beyond the last import.

### Explicit deployment mapping

Bind Strategy → Implementation → Version → Deployment → Account with platform, effective interval and user-confirmed ownership. Magic/comment are diagnostic hints, not proof. Account aggregate P&L and names do not establish strategy attribution.

Default transaction attribution is **Unattributed**. An explicitly confirmed exclusive-account deployment interval can support **manual interval attribution**, preserving that provenance and resolving overlapping intervals before use. It never creates native ticket proof. Complete trade-level reconciliation needs a source with stable identifiers and complete coverage, such as native platform exports or a future native connector; [INT-01 #25](https://github.com/EricOsas/edgeos/issues/25) owns that boundary.

### Verification required by the later plan

Use sanitized fixtures to prove owner/account access isolation, redacted logs, encrypted custody, expired/IP-invalid session handling, bounded re-login, idempotent import, partial-window/gap handling, broker-local versus UTC provenance, no FX invention, preserved last-good data and overlapping/unattributed mapping. Test native keyboard, phone/desktop, both themes and empty/loading/error/stale states for the eventual Accounts UI. Live read-only connection testing requires the user to authenticate through the approved interface.

## Existing ownership and sequencing

`index.html` contains only the Accounts placeholder and research Data & Sync settings; `js/app.js` has no Accounts renderer. Existing `renderLiveMonitor()` and Refresh operate on historical research JSON and must not be described as actual account monitoring.

1. Review this INT-02 proposal and INF-01's minimum private-service design.
2. Plan the smallest protected connection/account-sync slice using DATA-01 #23's observation/import contracts.
3. Add explicit deployment mapping and reconciliation with INT-01 #25; UI-10 #11 / UI-21 #21 retain later shared-query scope.
4. Continue ENG-01 #28, DATA-02 #37 and RPT-01 #29 planning for versioned OHLCV-fed Python research runs. Generated research trades never replace actual account observations or executions.

## Next gate

User review of the first-slice design, followed by a written implementation plan and an explicit implementation authorization. The encrypted-credential choice is resolved and must not be asked again. The approved NQ/Library release continues independently.

**OpenCode — EdgeOS implementation agent**
