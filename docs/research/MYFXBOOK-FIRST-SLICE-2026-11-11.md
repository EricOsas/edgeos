# Myfxbook first slice — approved design and connection context

Date: 2026-11-11. Owner: [INT-02 #26](https://github.com/EricOsas/edgeos/issues/26), with [INF-01 #24](https://github.com/EricOsas/edgeos/issues/24) private-service dependency. **The user approved this first-slice design after the D-33 handoff; no connector or account access has been implemented.** [Latest approval/context](evidence/USER-CORRECTIONS-2026-11-11.json) supersedes the earlier review-pending wording without changing the official-API findings.

## User direction and resolved choice

Myfxbook account/deployment linkage precedes further Library/Overview implementation. The future Python/OHLCV research pipeline is planning ahead. [Direct request](ACCOUNT-FIRST-DIRECTION-2026-11-11.md).

The user chose **Store encrypted credentials** over session-only retention when asked how the first connector should reconnect. The design therefore retains encrypted Myfxbook login credentials and the IP-bound provider session in private backend storage for unattended reconnection. This choice does not authorize a hosting purchase, account access, connector implementation or CTX-02 installation.

### Existing publisher and password availability

The user currently uses the **five-minute EA Publisher** and sometimes Myfxbook's **MT5 native connector** when the account has both master and investor passwords. The user reports that many of their prop firms provide only a master password, which Myfxbook does not use for that native connector path. This is user-reported operating context, not a newly authenticated broker/provider capability test.

Keep the two connections distinct:

`Broker / running terminal → existing EA Publisher or native connection → Myfxbook → private EdgeOS API connector → owner-authorized account observations`

- **EA Publisher is the primary compatibility path.** EdgeOS reads the account already present in Myfxbook; it neither requires an investor password nor changes the running terminal, EA or broker connection.
- **MT5 native connection is optional.** Its investor-password availability is a Myfxbook-side setup constraint, not an EdgeOS credential error or an automatic fallback requirement. Do not switch connection methods or ask a prop firm for new credentials in this batch.
- **Encrypted custody means Myfxbook site email/password/session only.** EdgeOS must never request, retain or forward a broker master/investor password. A terminal's trading authority is not EdgeOS authority.
- Record a connection method and expected cadence only as owner-reported configuration. Five-minute publication is not a verified end-to-end freshness SLA: terminal uptime, provider ingestion and the later EdgeOS fetch are separate. An EdgeOS Refresh fetches available provider data; it cannot force an EA publication or a provider update.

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

An authenticated EdgeOS owner submits **Myfxbook site** credentials over TLS to the private connector. The backend encrypts credentials and session with a separately managed encryption key; frontend responses never include them. Broker passwords are not accepted by the interface or backend contract. Exclude credentials, session query strings, broker IDs and raw responses from logs. Serialize reconnection and bound retries so an expired session or IP change cannot create a login loop. Use stable egress where available; otherwise record and test a controlled re-login policy.

The service needs an authenticated read/write API for the owner, a private database/secret boundary, short-lived manual or scheduled sync jobs, immutable import records and a sanitized read API. INF-01 must pin the hosting/authentication/transport/retention model and cost before implementation; no vendor or paid service is selected here. Every request is authorized by the backend to its owner/account, independently of static-site visibility.

Disconnect cancels future jobs, invalidates the provider session when possible and deletes the retained credentials/session. Retention of previously imported observations must be a visible, separately chosen action rather than an accidental consequence of disconnecting.

### First usable account view

- Select accounts from `get-my-accounts`; bind internal account ID to Myfxbook provider `id`. Mask broker account identifiers and omit unnecessary provider fields such as invitation URLs.
- Show native-currency account summary, provider last-update text, EdgeOS UTC fetch time and last successful sync. Broker timezone remains unresolved until explicitly configured/verified.
- Show the owner-reported EA Publisher / MT5 native / Unknown connection method and distinguish expected cadence from observed freshness. The publisher path must work without a broker-password field or an investor-password prerequisite.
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

1. The INT-02 first-slice design is approved with the publisher/password context above; INF-01's concrete private-service/authentication/transport/retention/cost choice remains a separate gate.
2. Plan the smallest protected connection/account-sync slice using DATA-01 #23's observation/import contracts.
3. Add explicit deployment mapping and reconciliation with INT-01 #25; UI-10 #11 / UI-21 #21 retain later shared-query scope.
4. Continue ENG-01 #28, DATA-02 #37 and RPT-01 #29 planning for versioned OHLCV-fed Python research runs. Generated research trades never replace actual account observations or executions.

## Next gate

Write the bounded implementation plan against this approved design, then obtain explicit code authorization and the private-service/authentication/hosting/cost approvals before their respective work. Do not repeat the approved design or encrypted-credential questions. No authenticated Myfxbook probe, broker change or paid hosting is authorized. The full-label mobile correction continues independently; CTX-02 execution belongs exclusively to a separate session.

**OpenCode — EdgeOS implementation agent**
