# EdgeOS deployment and rollback policy

## 2026-11-28 — accent/header/scroll-refresh release (`10c1743`)

Both production origins now serve the UI source `10c1743c2141461d7a98688a00db056b3689c3e4`; [exact-source Static checks 46128395404](https://github.com/EricOsas/edgeos/actions/runs/46128395404) passed. The [Cloudflare Worker](https://edgeos-ai.osamwonyi10.workers.dev/) serves the exact committed root and 11 non-index assets; its `/index.html` redirects to the byte-identical root. The [here.now](https://keen-mango-7h4k.here.now/) slug was updated in place from base `01M8GH3NT96BNWJZKKF2WXAFEB` to final `01M8GPAH77FT5T3WPS5AP0TR38`; 12 assets, 9 uploaded and 3 unchanged.

The publication history is recorded rather than hidden: the first publish (`01M8GP7XNYB1VQQ8DYGZF5M209`) staged a Windows checkout and uploaded CRLF text bytes (10 uploads, 2 unchanged). That staging was discarded before any further work; a second publish read every asset directly from its Git blob and finalized `01M8GPAH77FT5T3WPS5AP0TR38` (9 uploads, 3 unchanged). The final version is the verified one; no code, data or manifest entry changed between the two attempts.

Fresh readback: here.now manifest 12/12 exact, 12/12 public assets exact after removing its five documented `og:`/`twitter:` metadata tags from `index.html`, root matches the committed cache-bust. Worker 11/11 non-index assets exact, root SHA-256 `94f2630b5009` equals the committed HTML, `/index.html` redirects to that root. `data/accounts.json` is 404 at both origins; unauthenticated Worker `/api/accounts` is 401; here.now's `/api/accounts` is 404 because it is not an API origin. Bodies were discarded. Cache-bust values are `css/app.css?v=3b5e832aca90` and `js/app.js?v=3dda88b931e5`.

Browser gates: 265/265 Node tests passed locally. Chrome 150 passed the composer at 390 dark/light, 1440 dark/light and 465×747; Accounts at 390 dark/light, 768 dark and 1440 dark/light; pull-to-refresh at 390. Chromium 101 passed the composer, Accounts and pull test at 390. The native pull probe started at `top=0/max=559`, ended a bottom down-swipe at `top=14` with no refresh or navigation, then scrolled back up to `top=279` and onward. A dark-mode scan of Overview, Builder, Accounts and Settings found no visible pure-white box surfaces. Live Chrome 150 passed the composer and Accounts at 390 dark/light and 1440 light on both origins, plus pull-to-refresh on both; one here.now 1440 Accounts logo-load timeout passed on immediate rerun, and the Worker pull fixture initially raced page layout; the fixture now waits for a scrollable page before asserting.

The release is UI-only: no allowance, credential, scheduler, `services/ai`, account observation, database or backend bytes are included. The shipped tests and logo are not part of the public allowlist beyond the existing 12 assets. Rollback is source `3a5c26a914fd2fc5e76ad71862d632ac6a09edb4` with here.now `01M8GH3NT96BNWJZKKF2WXAFEB`; use a scoped `git revert` and republish, never force-push.

## 2026-11-28 — scoped public UI published to both origins

Both production origins now serve exact UI source `3a5c26a914fd2fc5e76ad71862d632ac6a09edb4`; [exact-source Static checks 46119956925](https://github.com/EricOsas/edgeos/actions/runs/46119956925) passed. The existing [Cloudflare Worker](https://edgeos-ai.osamwonyi10.workers.dev/) serves the 12-asset package and root. The [here.now](https://keen-mango-7h4k.here.now/) slug was updated in place from base `01M8FDNC7Q2RHE41VDA7JWNCRA` to `01M8GH3NT96BNWJZKKF2WXAFEB`; 12 assets, 3 uploaded (`index.html`, `css/app.css`, `js/app.js`) and 9 unchanged. Fresh public readback verified 12/12 allowlisted assets plus root on both origins, manifest 12/12 exact, private snapshot `404` and unauthenticated Accounts API `401`. The Worker version UUID was not freshly queried; the public asset bytes identify the deployed source.

The earlier split record was wrong: the saved publisher credential was valid and the existing-slug publication was completed unattended without the owner dashboard. No old credential was printed or committed. Cache-bust values are `css/app.css?v=3e86b5b4db5a` and `js/app.js?v=69de35bdf275`; the root HTML is `8dc74d41aeb1` before here.now host metadata. The shipped commit contains only HTML/CSS/JS and fixtures; no account/AI gateway, key, cron, data, or billing change. Previous source `9ea7cdd` is the rollback base; use scoped `git revert`, not history rewrite.

## 2026-11-27 — progressive-scale equity release (`9ea7cdd`)

Historical publisher success recorded the existing slug at `01M8FDNC7Q2RHE41VDA7JWNCRA`, up from rollback version `01M8EZWC14M6PAKBDH62F4VPSP`, with 12 assets/10 unchanged. Source `9ea7cddbb5237d4d103a4b68ac1f93af7dfd6b59` passed [exact-source CI 46068183266](https://github.com/EricOsas/edgeos/actions/runs/46068183266), including the 12-asset Wrangler fixture. The release animated the real visible-prefix scale in Overview, inner strategy and inner account curves without changing the underlying observations or metrics. Owner accepted the animation appearance; the replay on returning/changing scopes was requested separately.

Fresh public readback matches all 12 allowlisted assets plus root on both origins. The here.now HTML is exact after removing the single nine-tag `og:`/`twitter:` metadata block; Worker `/index.html` redirects to the byte-exact root. `data/accounts.json` is 404 at both origins, unauthenticated Worker `/api/accounts` is 401; bodies discarded. No authenticated owner manifest or Worker version was freshly queried. The following replay, responsive-card and scheduler corrections are local and are not part of this release.

## 2026-11-27 — Claude-scale composer release / Awaiting Owner Verification

Published source `662b27c0d15910d4bdb88229457532a7f9e7d936` after [exact-source CI 46039805447](https://github.com/EricOsas/edgeos/actions/runs/46039805447) passed. The slug was updated in place to `01M8EZWC14M6PAKBDH62F4VPSP` from `01M8EZA40QBSDAEVD5FS1KJD73`; 12 assets, 3 uploaded and 9 unchanged. The previous version is the rollback base. The `edgeos-ai` Worker auto-updated to `2224f0ea-1850-4f10-9159-1c9b0689bb67` and serves all 12 exact files.

The AI composer now uses the approved Claude-scale geometry: 80px high, 14px radius, 8px padding, a one-line 21px textarea, a 28×28 send button and an 11px model control. The textarea grows up to 30dvh as text is entered and returns to one line when cleared. The outer neutral 2px focus ring remains; the inner blue textarea rectangle is absent. The advisory note remains visible: at 420px and below it renders "Advisory only" while the full sentence stays in the title and the send button's `aria-describedby` target; service errors stay in full. A `minmax(0, 1fr)` chat grid and zero-width flexible note prevent the action row's min-content width from expanding the composer.

Staging and exactness: files were extracted with `git show <commit>:<path>` and all 12 staged files matched their committed blobs. Cache-bust values are `css/app.css?v=2059af171f70` and `js/app.js?v=6b3fdba034bf`. The publisher reported 3 uploads and 9 unchanged, then finalized the exact version.

Live readback is `failures=0`: all 12 allowlisted files are byte-exact on both here.now and the Worker; site root and `/index.html` equal the committed HTML after removing only host-injected `og:`/`twitter:` metadata; the here.now manifest reports 12 exact hashes at `01M8EZWC14M6PAKBDH62F4VPSP`; `data/accounts.json`, its query variant and uppercase variant return 404; unauthenticated Worker `/api/accounts` returns 401 and response bodies were discarded.

Browser gates: 265/265 Node tests passed. The composer passed locally and live at 390×844 light/dark, 465×747 light, 1440×900 light/dark, and Chromium 101 at 390 light/dark: 80px high, 14px radius, 8px padding, 21px textarea and 28px send, with the neutral ring and no inner outline. Live Library passed at 1440 light and 390 dark; live Accounts passed at 390 dark; local Library passed at 1440 light and 390 dark; local Accounts passed at 390 dark. Zero live console errors. Physical Android remains an owner test. [Changelog](CHANGELOG.md#2026-11-27--claude-scale-composer-release-662b27c).

Decision: the admin replied "D approved" with every required dimension and directed immediate publication. Under the standing relay instruction that reply was treated as the owner direction. This implements option C and completes D while preserving the X9 tier alignment from `3a22d07`. [X9 release proof](DEPLOYMENT.md#2026-11-27--x9-meta-alignment-release--awaiting-owner-verification).

## 2026-11-27 — X9 meta alignment release / Awaiting Owner Verification

Published source `3a22d07dbca073d8f7525ec988fba142ff994dc2` after [exact-source CI 46033694316](https://github.com/EricOsas/edgeos/actions/runs/46033694316) passed. The slug was updated in place to `01M8EXG5TV8A1AVQP4XZK629EK` from `01M8EV1C0GAHMK8R5N391M1779`; 12 assets, 3 uploaded (HTML/CSS/JS) and 9 unchanged. The previous version is the rollback base. The `edgeos-ai` Worker auto-updated to version `7f700e46-0822-4fb4-ae90-2ebf59654513` and serves all 12 exact files.

The batch merges the selected X9 tier into the meta line for non-compact cards, so the desktop X9 meta aligns with Gold ORB/Gotobi instead of sitting 16px lower under a separate caption. The desktop meta reads "Extremely low · XAUUSD · 5 tiers"; the card is 323px high, with title and picker at y=355.5 and meta at y=378.4 (39.9px from the card top). Compact cards keep the separate tier caption and "XAUUSD · 5 tiers" meta, with the 28×28 picker and chip placement unchanged. No card expands or overlaps another.

Staging and exactness: files were extracted with `git show <commit>:<path>` and all 12 staged files matched their committed blobs. Cache-bust values are `css/app.css?v=6d926ea44651` and `js/app.js?v=0f7766439345`. The publisher reported 3 uploads and 9 unchanged, then finalized the exact version.

Live readback is `failures=0`: all 12 allowlisted files are byte-exact on both here.now and the Worker; site root and `/index.html` equal the committed HTML after removing only host-injected `og:`/`twitter:` metadata; the here.now manifest reports 12 exact hashes at `01M8EXG5TV8A1AVQP4XZK629EK`; `data/accounts.json`, its query variant and uppercase variant return 404; unauthenticated Worker `/api/accounts` returns 401 and response bodies were discarded.

Browser gates: 265/265 Node tests and 38/38 publisher cases passed. Library controls passed locally at 1440×900 and 390×844 in both themes plus 600×900, and Chromium 101 passed at 1440 and 390. Live Library passed at 1440 light, 390 dark and Chromium 101 390 light; live Accounts passed at 1440 light and 390 dark; the live composer passed at 390 light. Zero live console errors. Physical Android, authenticated Myfxbook login and nickname persistence remain owner tests. [Changelog](CHANGELOG.md#2026-11-27--x9-meta-alignment-release-3a22d07).

The AI composer was not resized in this release. The admin recommended option D (inline tier plus a Claude-scale composer) but asked for owner confirmation; only the tier alignment was applied. The later `662b27c` release implements the approved Claude-scale composer; see the section above.

## 2026-11-27 — Header alignment release / Awaiting Owner Verification

Published source `fc2e8e9095a98609fd0533f98139502e2b11c068` after [exact-source CI 46027721808](https://github.com/EricOsas/edgeos/actions/runs/46027721808) passed. The slug was updated in place to `01M8EV1C0GAHMK8R5N391M1779` from `01M8EPCEKZ16P4CNB55C32MFJM`; 12 assets, 3 uploaded (HTML/CSS/JS) and 9 unchanged. The previous version is the rollback base. The `edgeos-ai` Worker auto-updated to version `832548bc-c7e2-4ca7-8193-e094a55acacd` and serves all 12 exact files.

The batch moves the Myfxbook/MT5 logo into the top Accounts page heading lockup, immediately left of the provider title, and takes the X9 variant picker out of the title flow so the X9 title aligns with Gold ORB/Gotobi. The desktop picker is 97×26 for "Extremely low" (max-width 100px); compact cards use a 28×28 chevron control. The platform chip stays under the picker and the meta reads "XAUUSD · 5 tiers". The X9 meta remains 16px lower because the tier caption is a third identity line.

Staging and exactness: files were extracted with `git show <commit>:<path>` and every one of the 12 staged files matched its committed blob. Cache-bust values are `css/app.css?v=1bc222c16212` and `js/app.js?v=19ae1b6bc177`. The publisher reported 3 uploads and 9 unchanged, then finalized the exact version.

Live readback is `failures=0`: all 12 allowlisted files are byte-exact on both here.now and the Worker; site root and `/index.html` equal the committed HTML after removing only host-injected `og:`/`twitter:` metadata; the here.now manifest reports 12 exact hashes at `01M8EV1C0GAHMK8R5N391M1779`; `data/accounts.json`, its query variant and uppercase variant return 404; unauthenticated Worker `/api/accounts` returns 401 and response bodies were discarded.

Browser gates: 265/265 Node tests and 38/38 publisher cases passed. Library controls, family detail, Accounts and the AI composer passed locally at 1440×900 and 390×844 in both themes; Chromium 101 passed the same targeted cases at 390. Live Library/Accounts/X9 passed at 1440 and 390 in both themes with zero console errors. Provider logo geometry is x=91, y=38.2, 40×40 with the title starting at x=143; X9 title and picker both start at y=348.5 on desktop, and compact title and picker both start at y=282.4. Physical Android, authenticated Myfxbook login and nickname persistence remain owner tests. [Changelog](CHANGELOG.md#2026-11-27--header-alignment-and-provider-logo-correction-fc2e8e9).

Claude `https://claude.ai/new` was inspected at 465×747 for the pending composer comparison: Claude is 413×80 with a 14px radius, 8px padding and 28px controls; EdgeOS is 386×130 with a 20px radius, 36px send and 52px textarea. No composer geometry change was made in this release; the later `662b27c` release applies the approved Claude-scale geometry.

## 2026-11-27 — Correction batch release / Awaiting Owner Verification

Published source `294564b481f14e458b1c218e6b0cc8d3272f2669` after [exact-source CI 46015693441](https://github.com/EricOsas/edgeos/actions/runs/46015693441) passed. The slug was updated in place to `01M8EPCEKZ16P4CNB55C32MFJM` from `01M8EN6DA48D3MGYAWX0B8TQ7H`; 12 assets, 3 uploaded (HTML/CSS/JS) and 9 unchanged. The previous version is the rollback base. The `edgeos-ai` Worker auto-updated to version `aa3a23c9-2169-4616-a4c8-38f04d7ce72d` at 14:25:24Z and serves all 12 exact files.

The batch published the Accounts provider logo inside the provider card header (not the top page heading; superseded by `fc2e8e9`), a white "Add login" label in dark mode, the X9/Gotobi hierarchy (platform chip under the variant picker at right, tier caption under the title), the neutral AI composer focus ring without the inner blue rectangle, and a deep light/dark contrast pass. Its picker still participated in the title flow, so the X9 title sat lower; `fc2e8e9` corrects both. The contrast pass raises the dark brand badge from 3.2:1 to 5.2:1 and strengthens dark chart axes, grid and labels while preserving every real value.

Staging and exactness: the first correction publish `01M8EMQZA8GCV7RZ2BE63QYED5` used a Windows `git archive` copy whose CRLF bytes made manifest hashes differ from the LF bytes served. It was replaced by `01M8EN6DA48D3MGYAWX0B8TQ7H`, staged with `git show <commit>:<path>`, and every one of the 12 files matched its committed blob. The final publish used the same LF-exact method. Cache-bust values are `css/app.css?v=7424b1eae8ac` and `js/app.js?v=81af964e8da4`.

Live readback is `failures=0`: all 12 allowlisted files are byte-exact on both here.now and the Worker; site root and `/index.html` equal the committed HTML after removing only host-injected `og:`/`twitter:` metadata; the here.now manifest reports 12 exact hashes at `01M8EPCEKZ16P4CNB55C32MFJM`; `data/accounts.json`, its query variant and uppercase variant return 404; unauthenticated Worker `/api/accounts` returns 401 and response bodies were discarded.

Browser gates: Accounts passed at 1440×900 and 390×844 in both themes; Library passed at both widths and themes; the AI composer passed at both widths. Chromium 101.0.4950.0 passed Accounts, Library and composer at 390. Live Accounts, Library and composer runs passed with zero console errors. A computed-text contrast audit across Overview, Library and Builder at 1440 and 390 in both themes returned zero findings below 4.5:1 after the fix; before it, the dark brand badge was the only non-large-text failure. Physical Android, authenticated Myfxbook login and nickname persistence remain owner tests. [Changelog](CHANGELOG.md#2026-11-27--correction-batch-release-294564b).

## 2026-11-27 — UI corrections release / Awaiting Owner Verification

Published source `158b5a50088f2a0330f67cd94f813cb03b2555ec` after [exact-source CI 45993233856](https://github.com/EricOsas/edgeos/actions/runs/45993233856) passed in 28s. The first run on `cf680c2` (`45992911106`) failed only because the test still expected the old collapsed-rail padding; `158b5a5` corrected the invariant, not the runtime. The here.now slug was updated in place to `01M8EDC81VPET2HBMV4SPK8PQY` from `01M8E4N4RFWJH6Z6RA82WNH7KV`; 12 assets, 9 unchanged. The previous version is the rollback base. No manual Worker deployment was issued; the existing `edgeos-ai` deployment serves the matching public assets.

Live readback is `failures=0`: all 12 allowlisted files are byte-exact on both here.now and the Worker; site root and `/index.html` equal the committed HTML after removing only host-injected `og:`/`twitter:` metadata; the here.now manifest reports 12 exact hashes; `data/accounts.json`, its query variant and uppercase variant return 404; unauthenticated Worker `/api/accounts` returns 401 and response bodies were discarded. The staged package was built from `git archive` of `158b5a5` and every one of the 12 files matched its committed blob.

Local gates before publication: 265/265 Node tests with Wrangler 4.168.0 collecting exactly 12 public assets and rejecting 9 excluded paths; 18/18 layout/theme cases on each of Chrome 150.0.7871.24 and Chromium 101.0.4950.0; 30/30 native Chrome 150 phone-navigation cases. The live native Chrome 150 phone matrix passed 30/30 across its 15 profiles and both themes after the drag check waited for the opened panel; live synthetic Accounts passed at 1440px and 390px in both themes with no console errors, and the live X9 fixture passed at both widths. Physical Android, successful authenticated Myfxbook login and nickname persistence remain separate owner tests. [Changelog](CHANGELOG.md#2026-11-27--ui-corrections-release-158b5a5-published).

# EdgeOS deployment and rollback policy

## 2026-11-27 — Android viewport and Integrations gesture release / Awaiting Owner Verification

Pushed `8a028a113c2e21ba757a2344b16d8bacdfdb245a` with [passing exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/45972028008). Existing here.now slug updated to `01M8E4N4RFWJH6Z6RA82WNH7KV` from exact baseline `01M8E2KVJSG6AF5BEZWCK9268D`; 3 uploads, 9 unchanged. Owner manifest 12/12 exact; public non-HTML 11/11 exact; root and index exact after removing only `og:title`, `og:description`, `og:url`, `og:type`, `twitter:card`. Existing Worker `edgeos-ai` returned 12/12 exact plus root; version `bdfa6ee7-d8df-4010-b24f-66f8a913c16c` at 100% (deployment `d742e685-27ed-4b56-b80a-0513040f0104`) by read-only metadata. No manual Worker deployment. Four private account asset paths return 404 on both origins; Worker `/api/accounts` unauthenticated is 401; all private-route bodies discarded.

Local 265/265 with Wrangler, 38/38 publisher, 12 committed assets/9 synthetic exclusions in a separate exact-source dry-run; two browser engines each passed six targeted native/synthetic cases and the modeled toolbar viewport bounds. CI's Wrangler fixture independently tested **11** because its `EXPECTED_PUBLIC` list omitted `js/accounts-view.js`; the publisher, allowlist and 12-asset deployment included it. The fixture correction is test-only; no rollback or runtime republish. Live Chrome 150 touch at 360/390px scrolled both ways inside Integrations with zero reload, and a deliberate top pull reloaded once. The owner confirmed delivery; physical Android and successful authenticated account checks were not separately established. Preserve rollback references, disabled preview and staging/scheduler boundaries.

## 2026-11-27 — Overview/Library/Settings candidate, source `26eb5e5`

[Exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/45967041995) passed before the in-place here.now update to `01M8E2KVJSG6AF5BEZWCK9268D` from `01M8DJ4TM2ZCFP2ZXGBH5JH1DX`. Owner manifest 12/12 exact; 11 public non-HTML files matched Git and root plus `/index.html` matched after removing only five host metadata tags. Worker `edgeos-ai` served all 12 files plus root exactly after the push; read-only metadata reported version `ddba1906-f8cb-4014-a701-921de07ce58d` at 100%, deployment `c03ed1fe-9d75-43fd-b58e-98d6428d25f2`. No manual Worker deploy was issued. Account snapshots and three variants returned 404 on both, and unauthenticated Worker `/api/accounts` returned 401; bodies discarded. Chrome 150 live phone/desktop and both themes passed 4/4. No successful real login, cookie persistence or physical Tecno result was established by those tests.

The owner accepted the bounded visual fixes except the Monitor spacing/columns and dark-mode Integrations Connect contrast. These versions are the rollback baseline for the subsequent Integrations touch and mobile viewport correction; staging, scheduled sync, provider credentials and engine remain separate.

## 2026-11-27 — accounts/auth and UI batch on both origins
Source `3543906fe6684667e9f7976f50b32c97942b31b4` is live on the existing slug and Worker.

- **here.now**: version `01M8DJ4TM2ZCFP2ZXGBH5JH1DX` (base `01M8BV7RP785RC3TG0GF7X9MMM`), 12 assets, 5 uploaded and 7 unchanged. The allowlist now includes `js/accounts-view.js` and both platform logos; obsolete chart assets are no longer published. Owner manifest is 12/12 exact; 11 non-HTML public assets are byte-identical; served HTML equals local after removing only the nine host OG/Twitter tags. `data/accounts.json` and its query/case/double-slash variants return 404.
- **Worker `edgeos-ai`**: version `2b185486-b810-4df3-8038-47852c164cb5` (deployment `f3a27b50-3798-46ab-a19c-2354442400db`). Live preflight is 204 with exact origin, credentials, `Vary: Origin`, and GET/POST/PATCH/DELETE/OPTIONS; a wrong passphrase returns 401 with CORS. The session cookie is partitioned cross-site and `Lax` same-origin. `/api/ai/health` is 200.
- **Verification**: 259/259 unit, 38/38 publisher, 9/9 privacy, local Chrome 150/Chromium 101, and live desktop, mobile, light/dark and manifest checks. Successful authenticated login and nickname rename remain **Awaiting User Verification**.
- **Evidence**: [UI-BATCH-2026-11-27.json](research/evidence/UI-BATCH-2026-11-27.json).

## 2026-11-19 — containment released on both origins
PRIV-01 containment is live. Source `870d752` merged as `58ef33d07f51466344950bd3cca51b46f1d34d23` (PR #41).

- **here.now**: version `01M7SDW75A9S0WEH8BBYK3AN6F` (base `01M7G3DDV41THVAKF110TYNZSN`), 28 assets, `data/accounts.json` withdrawn. Unauthenticated `/data/accounts.json` and its query, case, double-slash and trailing-slash variants return 404; root and the 28 allowlisted assets return 200.
- **Worker `edgeos-ai`**: production deploy triggered by the merge; `/data/accounts.json` variants return 404, `/wrangler.jsonc`, `/.assetsignore` and the publisher source return 404, and the six served text assets are byte-identical to `origin/main`. `sw.js` is now served, matching `index.html`.
- **Cache limit**: here.now has no purge API. A copy cached before the release may persist until `max-age=3600` plus `stale-while-revalidate=86400` elapse; anything already downloaded cannot be recalled.

The publication hold in the section below is lifted for this privacy-only release. Future releases keep the same allowlist and negative checks.

## 2026-11-18 — public allowlist rule and publication hold
Public releases use an explicit allowlist. `publish-here-now.mjs` lists its public files in `CORE_FILES` and aborts on any private path (`PRIVATE_PATTERNS`: accounts, exports, snapshots, private, credentials, secrets, sessions, tokens, `.env`, sqlite/db/pem/key/p12/pfx). `.assetsignore` for the Worker names the three approved data JSON files instead of all of `data/**`. `tests/publish-privacy-guard.test.mjs` and the `private-account-asset` scenario in `tests/publish-check.mjs` fail the build if that regresses.

Never add an account snapshot to `CORE_FILES` or reintroduce a `!/data/**` allow. Private account data belongs in the authenticated backend, not in static hosting.

**Hold:** no here.now publication while the account asset is still publicly retrievable. Containment requires a VPN-enabled privacy-only publish from the merged commit, a fresh base version, the normal manifest checks and unauthenticated-negative verification. The `.assetsignore` fix alone does not change live Worker output; the `edgeos-ai` deployment needs separate approval.

## Current Release & Deployment Status — 2026-11-15
- **Latest Release**: D-35 version `01M7G3DDV41THVAKF110TYNZSN`, source `51fb2751abae34513265360be3b48c41d0ba8632` (merged to HEAD `6db4e3f`); 29 assets verified against owner manifest. User confirmed VPN readiness; publishing pause lifted for this release. Full proof: [`UI-ACC-ANALYTICS-2026-11-15.json`](research/evidence/UI-ACC-ANALYTICS-2026-11-15.json).
- **Exact-source CI**: [Static checks](https://github.com/EricOsas/edgeos/actions/runs/43737243737), [Myfxbook sync](https://github.com/EricOsas/edgeos/actions/runs/43737371369) passed.
- **User Gate**: Awaiting user's live verification; physical Tecno Camon 12 / Android 9 / Chrome 101 remains pending.
- **Canonical Production Site**: `https://keen-mango-7h4k.here.now/` (Slug: `keen-mango-7h4k`). **Never create a second site or change slug.**
- **Publishing Policy**: VPN readiness confirmed for D-35. Unrelated releases remain paused and require standard explicit scope, fresh base reconciliation and release safeguards.
- **Live Build**: Serving D-35 release `01M7G3DDV41THVAKF110TYNZSN` (`51fb275`).
- **Local Fix Commit (`d0f29ef`)**: Historical UI commit merged into published D-35 source `51fb275`. Included single range selection, rail hover padding, summary border, backdrop click capture, anti-caching meta tags, Service Worker auto-refresh, and sub-account analytics. Passed static checks CI `43693217913`.
- **Release Script Safeguards**: `publish-here-now.mjs` enforces the 9-file `CORE_FILES` allowlist plus declared chart PNGs, validates target slug, checks live base version before in-place PUT, tolerates only `data/accounts.json` as a withdrawn live baseline (`OBSOLETE_LIVE_FILES`) while the new manifest omits it, and fails closed on missing credentials or manifest mismatch.

Current production, 2026-11-09: **D-31 Published / Awaiting User Verification** at `01M70M93BEK4A2C5C68ZRXKMSH`, source `aafedb06d11db085c73d93bc0156a87a4fc77aae`; [exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/42660519526) and [release proof](research/evidence/RESPONSIVE-STRATEGY-DETAIL-release-2026-11-09.json). All 26 owner/public assets verified; 25 match byte-for-byte and full committed HTML matches after removing only five exact host metadata tags recorded for each URL. Direct Chrome DevTools passed 22 local and 22 live cases, plus live native keyboard and saved-period checks. The 18-case detailed local matrix, six native mouse/touch cases, data reconciliation and publisher gates passed. Original strategy aggregates and chart files remain unchanged. D-30 is the verified release base/history; its earlier current-release wording below is superseded. The next gate is user review, followed by outlining the logged-in RoboQuant read-only investigation.


Current production, 2026-11-09: source `987a8d92e5d232cac94416b0c59a3f6601183af3` passed [exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/42616944184) and is published at `01M704D04PR1NNQ79M9FVAP21D`. [Owner release proof](research/evidence/UI-14-19-phone-release-2026-11-09.json) verifies all 24 assets, with 21 unchanged. Public verification matched 23 assets byte-for-byte; served HTML matches committed bytes after removing only five exact here.now-injected OG/Twitter metadata tags recorded in the proof. The [live 30-case matrix](research/evidence/phone-navigation-live-2026-11-09/results.json) passed 30/30. D-29 `01M6ZW5PA9ESRC2PSYZW1MS1XY` is rollback/history.

Current D-30 checks: final local browser 30/30 after label/keyboard refinements plus the focused amount-fit rerun, private fixtures 2/2, D-30 legacy charts 6/6, syntax/adaptive invariants/cloud coverage and publisher 28-case gates. Exact-commit CI, reviewed 24-asset package and owner/public readback pass; live 30-case browser proof passed 30/30.

Canonical production: [keen-mango-7h4k](https://keen-mango-7h4k.here.now/). Slug: `keen-mango-7h4k`. **Never create a second site or change slug.** Historical publication authorizations for `8263aa3` and the 2026-11-08 TASK-02 refinement remain preserved; the current bounded authorization is recorded below. Bridge, uploads, engines and Library redesign remain excluded. Historical Cloudflare directions are superseded.

## Baseline and safe checks

Latest bounded release, 2026-11-09: D-30 is published to the existing slug and Awaiting User Verification. D-29 remains its verified base and rollback history. Publication proof and the passing live 30-case browser matrix do not establish physical user acceptance. UI-15, UI-21 semantics, BUILD-01 backend, Library redesign, bridge, uploads, engines and broader UI-18/UI-20 audits remain excluded.

Historical UI-04/UI-05 release: source `0ac266b102da6048b8000e7b1c053771bba8b695`, [exact-commit CI success](https://github.com/EricOsas/edgeos/actions/runs/42536210049), version `01M6YRJY253650Y5W6ZKSY16E2`, created `2026-11-08T23:41:12.701Z` (2026-11-09 Africa/Lagos). [Release proof](research/evidence/UI-04-05-theme-release-2026-11-09.json) records the fresh accepted UI-18 base, exact 24 committed assets and independent owner readback at `2026-11-08T23:41:16.608Z`. Only HTML/CSS changed; 22 assets remain unchanged. Thirty local and 30 production Chrome/CDP cases passed. [Report](research/UI-04-05-THEME-REFINEMENT-2026-11-09.md). Later acceptance and the current production version are recorded above.

Accepted UI-18 release: source `992dd97ab2ab5738b4a8204af592af70d45de794`, [successful exact-commit CI](https://github.com/EricOsas/edgeos/actions/runs/42531074877), published `2026-11-08T22:38:28.792Z` at version `01M6YN00W1E9M7YK1SKT58VRCM`. [Release proof](research/evidence/UI-18-equity-touch-release-2026-11-08.json) records the verified prior base, all 24 committed runtime assets and independent owner readback at `2026-11-08T22:38:33.463Z`. Twenty-one assets remain unchanged; six local and six production Chrome/CDP cases passed across three layouts and both themes. [Report](research/UI-18-EQUITY-TOUCH-2026-11-08.md) distinguishes browser emulation from pending physical Android verification. The delivered UI-18 chart criterion is now user verified; its broader audit remains queued.

Accepted TASK-02 refinement: source `9f06d519af8adc4d2365c044a2ff683e928c1fdf`, [successful exact-commit CI](https://github.com/EricOsas/edgeos/actions/runs/42522824335), published `2026-11-08T21:00:24.792Z` at version `01M6YFCEE7VJ5TQ6EX00DYE41W`. [Release proof](research/evidence/TASK-02-sidebar-refinement-release-2026-11-08.json) records fresh baseline verification and independent owner readback of all 24 hashes, sizes and types. Only HTML, app CSS and app JS changed; 21 assets, including data and charts, are unchanged. The user physically confirmed the full refinement; TASK-02 is closed/user verified. Its sidebar implementation remains unchanged in UI-18.

Rollback baseline: `74bb8fb321015500c29ce942f305cde496981fdc`; here.now version `01M6REW6B7WSZ9CKZV7RC7QTRJ`. Previously accepted release: source `311a95711987082e154ce655fcb7418ba4fc6696`, version `01M6VA4ND2T2G32S8TWSGA26T6`; [exact proof](research/evidence/DEP-01-live-release-2026-11-07.json). The approved `8263aa3` follow-up was published at `2026-11-08T19:13:13.943Z`, version `01M6Y9871W5RXNK227XRPYKR7N`; [owner proof](research/evidence/TASK-02-first-followup-release-2026-11-08.json) confirms all 24 assets. Re-read actual live version before future release; this record does not authorize reusing a stale base.

`publish-here-now.mjs` rejects other slugs, extra/missing assets, unsafe paths and symbolic links. It checks the current live base before an in-place PUT, validates every upload target, and skips a file only when the base manifest proves unchanged SHA-256, size and content type. Failed upload/finalization and wrong version/manifest cannot report success. `node tests/publish-check.mjs` covers 28 isolated safety cases without publishing fixtures. Syntax checks/AST parsing do not regenerate data or run engines.

Publisher scans its current working directory and enforces five core files plus exactly the chart paths declared by existing strategy records. Current runtime has 24 assets; all 19 chart PNGs are now included in Git. [Cloud coverage](research/CLOUD-COVERAGE.json) tracks 120 archived local records, including user directives/references, prior reports/evidence and design model: 119 verbatim, one credential-redacted copy. Archives stay private on GitHub and never enter the public runtime package. Unrelated tracked dependency cleanup remains excluded.

## Release gates

1. Finish the authorized scoped change and browser proof locally. Record expected production behavior, source commit, reviewed manifest and rollback baseline.
2. Commit and push to `main` normally. Run non-deploying CI and relevant browser/data checks. A docs push is not a production deployment.
3. Build a reviewed temporary asset directory from committed `index.html`, `css/app.css`, `css/design-tokens.css`, `js/app.js`, `data/strategies.json` and each declared `chart_png`. Copy bytes without regenerating trading data. Verify exact manifest and all local HTML asset references. Exclude engines, docs, tests, logs, node_modules, raw statements and credentials. Run cloud checksum/tracking checks.
   On Windows, use `git -c core.autocrlf=false archive` and compare extracted bytes with commit blobs. Default archive conversion changed CSS line endings and was rejected before publication; dataset `-text` retains its original CRLF.
4. Resolve the current live version with an authenticated read-only check and reconcile runtime differences against the approved fixes. Supply that exact value through `HERENOW_BASE_VERSION_ID`; do not refresh merely to overwrite another writer. Securely supply existing account credentials through child environment; never print them or request chat tokens. Keep `HERENOW_PASSWORD` unset to preserve access. Missing/invalid secret or base must fail closed.
5. From the reviewed asset directory, invoke the existing publisher with `keen-mango-7h4k`. No create-site fallback, alternate slug or anonymous publish. Duplicate/unexpected/incomplete upload manifests and failed uploads prevent finalization; missing targets require verified unchanged base assets. Finalize URL must belong to this site on here.now.
6. Require owner readback of the returned version and exact manifest before reporting publication success. Reopen the exact production URL in Chrome. Verify live asset hashes and relevant desktop/mobile/both-theme behavior, including intermediate motion evidence when required. Record commit, CI, version, manifest and proof in GitHub. Implementation remains Awaiting User Verification; emulation does not establish physical Android acceptance.

Existing local invocation, **only after all gates and release authorization are satisfied**:

```powershell
# Working directory must be the reviewed asset directory, never repository root.
node 'C:\Users\Administrator\Documents\Websites\edgeos\publish-here-now.mjs' keen-mango-7h4k
```

## CI and remaining blockers

CI remains non-deploying: no deploy job, site-creation call, new secrets or scheduled publishing. The authorized manual release follows successful CI and uses privately loaded owner credentials. GitHub `HERENOW_API_KEY` was absent at the earlier audit; that does not block this reviewed manual path when valid local credentials exist. No email authentication code is needed during preparation.

Projects scope and private-branch protection limitations are documented in INTEGRATIONS. These are not imaginary UI approvals; current check results must be inspected before any authorized release.

## 2026-11-07 release and user acceptance

[CI passed](https://github.com/EricOsas/edgeos/actions/runs/42386247154). Publisher finalized only three changed assets; owner readback matched all 24 paths, sizes, types and hashes at `01M6VA4ND2T2G32S8TWSGA26T6`. Twenty-one assets and original dataset bytes remain unchanged. Access, expiry and folder settings remain unchanged; here.now derives root description from uploaded HTML.

User explicitly accepted mobile Desktop-mode logo compression, equity-high dots and theme sync. UI-01/UI-02 are closed/user-verified. TASK-02 stays open/awaiting physical Android Chrome touch-dismissal verification; logo acceptance does not satisfy that separate criterion. DEP-01 stays open/awaiting user acceptance of the delivered deployment work. Automated live Chrome verification encountered DNS failure and CUA timeout; no new motion assertions are claimed. Earlier proof and current user acceptance remain separate in the release record. Final evidence/coordination sync does not authorize another deployment.

## Rollback

Use `git revert <bad-commit>` and push normally; run checks and the same reviewed single-site release gates. Never force-push/reset shared history. A published rollback is a new deployment version and needs live verification/evidence. Do not deploy a rollback during Phase 0 merely to validate the workflow.
