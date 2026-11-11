# Myfxbook private-service decision packet — awaiting your concrete choices

**Owner:** INF-01 #24. **Blocked until:** you fill/approve each decision area below.  
**Not authorized yet:** service deployment, real secret storage, authenticated Myfxbook request, scheduled job, site proxy/config change, or any Myfxbook code implementation. This file is docs-only research; nothing here enters the public runtime.

## Decision areas (each must have an explicit approved value or be marked `blocked`)

### 1. Host, region, runtime and durable storage
- Candidate host:  
- Region:  
- Node/runtime support (Node 24 built-in HTTP/crypto/SQLite proposed):  
- Durable SQLite support and concurrency/backup model:  
- If SQLite unsupported, exact storage alternative:  
- Value: `pending` / `approved` / `blocked`

### 2. Owner sign-in and authorization
- Owner sign-in provider and verified subject:  
- Callback/logout behavior and session lifetime:  
- Backend verification method and CSRF policy:  
- Owner/account authorization (independent of static-site visibility):  
- Value: `pending` / `approved` / `blocked`

### 3. Frontend-to-service route and logging controls
- Exact route, TLS termination, allowed origins, trusted proxies:  
- Access/error-log controls with Myfxbook secret parameters in upstream URLs redacted at every boundary:  
- Value: `pending` / `approved` / `blocked`

### 4. Egress behavior and IP-bound session policy
- Egress behavior and tested policy for changing egress IP (no invented refresh token):  
- Value: `pending` / `approved` / `blocked`

### 5. Encryption-key custody, retention, cancellation and cost
- Encryption-key custody outside the database:  
- Encrypted backup/access controls:  
- Observation/credential/log retention:  
- Disconnect/delete behavior:  
- Sync scheduling cadence:  
- Recurring + usage-based costs and spending cap:  
- Value: `pending` / `approved` / `blocked`

### 6. Code implementation authorization
- Bounded code batch (Tasks 1–8) approval after 1–5 are approved:  
- Live read-only probe (user authenticates directly in approved interface; no password/token in chat):  
- Value: `pending` / `approved` / `blocked`

## Hard boundaries (do not revise in this packet)
- EA Publisher remains primary; MT5 native optional only where investor credentials already exist; broker master/investor passwords never accepted or retained by EdgeOS.
- Encrypted custody = Myfxbook site email/password/session only.
- No paid Myfxbook update product, no broker connection change, no order action, no Python research engine run, no new site.
- The encrypted-credential and publisher-path decisions are settled and are not re-opened here.

**Next gate:** complete each area above with your concrete choices, then approve Task 0. Only then does code authorization (Tasks 1–8) become discussable.

**OpenCode — EdgeOS implementation agent**
