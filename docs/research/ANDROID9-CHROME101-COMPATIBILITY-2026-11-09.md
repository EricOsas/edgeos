# Android 9 / Chrome 101 compatibility and strategy controls

## Release evidence reconciliation — 2026-11-10 audit

[Fresh release audit](evidence/D32-RELEASE-RECONCILIATION-2026-11-10.json) preserves the saved D-32 version `01M718HTKYFFD59QP5NMVT03X8`, source `7fc80d4b360b3faf4c612ec0151edad01c5669e4` and CI `42716181820`. Public source is freshly confirmed: 26/26 assets plus root HTML, 25 byte-exact non-HTML assets and exact recorded nine-tag-only HTML normalization. Fresh owner GET is 403 region_blocked/NG, so exact current live owner version is not freshly verified. D-31/pending-publication statements below retain their historical dates.

Saved HeadlessChrome/101.0.4950.0 and Chrome/150.0.7871.24 live matrices each pass 18/18. Physical Tecno Camon 12 / Android 9 / Chrome 101.0.4951.61 acceptance remains pending. User-reported individual behavior does not close the full device gate.

The [authenticated adaptation plan](ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md) scopes the one-line Library/full accessible name under UI-14 and NQ mechanism/header/disclosure changes under LIB-01, with UI-12 layout linkage. Preserve five-item/More navigation, selected-strategy second activation, top-right Close and current chart data/calculations. Research/docs/tracker changes only; no compatibility/runtime implementation or deployment in this audit.

**Preserved earlier record follows.** Its original observations, proposals and release evidence remain dated history.

Status: local verification passed; exact-source CI and publication pending. This continues failed verification on UI-13 / UI-19, with the user's latest strategy selection and header corrections. Production remains D-31 at `01M70M93BEK4A2C5C68ZRXKMSH` until the verified corrective release is recorded.

The reported device is Tecno Camon 12, Android 9, Chrome 101.0.4951.61, with Desktop site off. iPhone 11 was reported correct. An actual Chromium 101 engine (`HeadlessChrome/101.0.4950.0`, official snapshot 982053) reproduced the oversized layout: portrait had one KPI column, two range rows and 18px values; landscape and pinned desktop retained 20px values. Container queries, `cqw` and dynamic viewport units are unsupported in that engine. The viewport meta was already correct.

The main canvas now uses the existing ResizeObserver / requestAnimationFrame pattern to apply the same content-box thresholds at 780 / 420 / 240px in every supported browser. CSS uses those classes and a pixel width custom property instead of container queries / `cqw`. `:where()` preserves the original selector specificity and cascade. The incomplete fallback is removed; the trade pane retains a `vh` fallback before `dvh`. Existing CSS/JS hash query parameters were updated.

The strategy header keeps its title and Close action in one row, with the action at the top right even when the title wraps. Activating the selected strategy again clears the selection and restores the same portfolio curve and current period. The separate All strategies reset button was removed. Switching to a different strategy still selects that exact strategy/platform, with the existing accessible pressed state.

## Verification

- Published to the existing [production site](https://keen-mango-7h4k.here.now/) at `01M718HTKYFFD59QP5NMVT03X8`, source `7fc80d4b360b3faf4c612ec0151edad01c5669e4`, after [exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/42716181820). [Release proof](evidence/ANDROID9-CHROME101-release-2026-11-09.json), verified 2026-11-10: owner/public 26/26 assets, 23 unchanged. The 25 non-HTML files are byte-exact; root and `/index.html` equal committed HTML after removing only each unique nine-tag host metadata block, retaining the original separator before `</head>`. No second publication was needed to complete verification.
- [Live Chromium 101](evidence/android9-chrome101-live-2026-11-10/results.json) and [live Chrome 150](evidence/android9-modern-live-2026-11-10/results.json) each pass 18/18 with 18 screenshots, real tap/Enter activation, deselection, current-period restoration and top-right Close geometry. Physical Tecno/user acceptance remains pending on the existing UI-13/UI-19 issues.
- [Original Chromium 101 failure](evidence/android9-chrome101-red-2026-11-09/results.json): 0/8 passed. [Unchanged modern baseline](evidence/android9-modern-baseline-2026-11-09/results.json): 8/8 passed.
- [Second-tap regression before the handler fix](evidence/strategy-toggle-header-red-2026-11-09/results.json): 0/18 passed for the expected deselection failure.
- [Final Chromium 101](evidence/android9-chrome101-verified-local-2026-11-09/results.json) and [modern Chrome](evidence/android9-modern-verified-local-2026-11-09/results.json): 18/18 each. Both themes cover 360/384/414px phones, landscape, narrow desktop, pinned and exceptionally narrow pinned desktop, desktop-mode phone metrics, and 1440px desktop.
- The final native DevTools Protocol checks cover two real tap/Enter activations, selected-period real curves/metrics/trades, right-aligned header geometry, monitor fill, no page overflow and bounded trade scrolling. The first desktop keyboard simulation omitted Enter character text; its 10/18 results remain in the `android9-*-final-local-2026-11-09` evidence folders. Correcting the CDP event produced the final passing results without another application change.
- JS syntax, existing adaptive invariants, all 19 strategy profiles/curves, completed-trade privacy/reconciliation, cache versions, cloud archive checks and isolated publisher gates pass. Original datasets and chart PNGs remain unchanged.

Runnable proof, from the repository:

```text
node tests/layout-compatibility-check.mjs "<Chrome executable>" "<site URL>" "<evidence directory>"
```

The driver uses native Chrome DevTools Protocol and Node WebSocket, with no Playwright API. UA, viewport and touch settings are emulated; actual Tecno/iPhone/Opera hardware acceptance is not claimed. The public package remains exactly 26 assets: HTML/CSS/JS change, 23 assets stay byte-identical to D-31. Browser binaries, tests, screenshots and research stay outside that package.

## Follow-up

The user's latest annotations request a full logged-in RoboQuant UI tour across relevant phone, tablet and desktop sizes, after this correction, to collect concrete EdgeOS inspiration. Findings remain a research/adaptation proposal; they do not authorize engines, paid runs, account actions or implementation of another feature batch.
