# Batch 4 evidence — list view, sorting, sticky detail header

Tested commit: `936d5c6f2ca50a6cd77f71bb9fc9a7dd12e25138` (runtime introduced in merge `ba529d4`; `main` equal).

## Commands

```
node --check js/app.js
node tests/strategy-data-check.mjs
node --test
node logs/verify-batch4.cjs <chrome> chrome150
node logs/verify-batch4.cjs <chromium101> chromium101
node logs/verify-batch3.cjs <chrome> chrome150
node logs/verify-batch4-live.cjs <chrome>
```

Browsers:
- Chrome 150.0.7871.24 (`C:/Users/Administrator/.cache/puppeteer/chrome/win64-150.0.7871.24/chrome-win64/chrome.exe`)
- Chromium 101.0.4950.0 (`C:/Users/Administrator/Documents/site/chromium101/chrome-win/chrome.exe`)

Matrix in `verify-batch4.cjs`: 1440x900 desktop and 390x844 phone, light and dark each (4 cases per engine). Covers Library list view + sortable header + 14-mode sort select, Research list view + sortable header + sort select (seeded synthetic research items in localStorage), Accounts list view + sortable header + balance sort (synthetic `/api/accounts`, `/api/connections`, `/api/session` route payloads; no real account data), detail sticky header pinned at canvas top (barTop 28 vs canvasTop 0 at scrollTop 1200), tab switch while scrolled, zero horizontal overflow, zero page errors. Screenshots skipped below Chrome major 105, so only Chrome 150 PNGs exist.

Results:
- `batch4-chrome150.json`: ok, 4/4 cases, no errors/fails.
- `batch4-chromium101.json`: ok, 4/4 cases, no errors/fails.
- `node --test`: 279/279 pass.
- `verify-batch3.cjs` chrome150: failCount=0.
- Live Worker `https://edgeos-ai.osamwonyi10.workers.dev/` served `app.css?v=ae8e68e67dc0`, `app.js?v=39338712d49e`; live check `{ ok: true, lib: { cls: "lib-cards list", head: true, rows: 25 }, sticky: { scrollTop: 1200, barTop: 28, canvasTop: 0, tabs: 5 }, errs: [] }`.

Not tested: physical phone; authenticated Accounts live route; manual here.now publish; RoboQuant live parity.
