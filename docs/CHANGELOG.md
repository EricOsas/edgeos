# EdgeOS changelog and evidence history

## 2026-12-01 — neutral popup glass and a visible Settings backdrop behind Integrations (batch 1 follow-up)

- **Outcome:** owner rejected the coloured (blue) popup backdrop and the near-full-screen phone sheet. Popup glass is now a neutral dark-gray blur with no tint; the small-phone sidebar keeps that blur while roomier phones keep the plain scrim; the Integrations sheet leaves a visible frame of the Settings page behind it with the same neutral blur.
- **Files:** `css/app.css` neutral `--overlay-glass-tint` tokens and the phone sheet frame; `index.html` CSS cache token; `tests/layout-compatibility-check.mjs` neutral small-phone assertion; `tests/ui-corrections-check.mjs` source guards. No JS, data, Worker, config, D1 or backend bytes changed.
- **Verification:** Node **271/271** with no skips; publisher **38/38**; local Chrome 150 navigation 4/4 at 360/465 after the change; sheet frame measured at 320/390/980 in both themes (backdrop `rgba(18,18,18,0.36)` dark, `rgba(18,18,18,0.26)` light, `blur(5px)`, 52–208px of Settings left visible). Exact-source CI [46587777596](https://github.com/EricOsas/edgeos/actions/runs/46587777596) passed for `c6934ae`; promoted normally to `main`, which deploys through Workers Builds. Live Worker readback: **12/12** assets byte-exact to the commit, root equivalent, `/data/accounts.json`, `/data/accounts-snapshot.json`, `/wrangler.jsonc` and `/.assetsignore` **404**, unauthenticated `/api/accounts` **401**. Live navigation passed **Chrome 150 6/6** and **Chromium 101 6/6** at 480/360/465 in both themes.
- **Blocker / uncertainty:** owner live acceptance pending; the Builder capability and workspace merge remain design/back-end gated and are not claimed working. A first Chromium 101 run missed the rail's intermediate transition frame (end state reserved correctly, `left == rail`, no overlap); the harness now arms its sampler before moving the pointer and retries, and two fresh live 101 runs pass 2/2 each. That is a test-timing correction, not an app change — the 12 runtime assets are unchanged.
- **Next gate:** handoff to the new DeepAI session; batches 2–4 remain, and here.now publishing waits until those batches are done.


## 2026-11-30 — verified substantial UI candidate (publication pending)

- Exact Library/Accounts list scroll and filter/view/family/login/sort restoration on in-page and browser Back/Close/Forward; responsive native Sort by controls, stable in-place cards/rows, missing values last and broker-local/UTC time groups kept distinct. Actual Library endpoint months sit above Cards curves with original full dates accessible.
- Builder-local history dismissal/focus, route-correct startup, neutral Integrations with Settings visible, actual-pane top-only refresh, measured native-gutter centering/glass clearance, 3px inset and keyboard-only input/composer focus. No trading values/formulas, Worker/config/D1/backend bytes changed.
- Verification: final Chrome150/Chromium101258/258 each; Node271/271, no skips/failures; Wrangler4.16912 public/9 rejected; publisher38/38; adaptive/data/attribution checks pass. Browser consistency both engines retains571 peak markers and chart widths1271→1106→1271, zero theme mismatch frames. Source-pattern assertion updated for intentional route-exit `closeAccount(false)`; initial browser-driver warm-up errors corrected without runtime edits.
- Latest owner authority requires Cloudflare after each completed verified batch, superseding all-four-batches hold. Fresh dashboard confirms current Free/$0 plan and D1 Free limits; API subscription403 remains an access limitation. Feature/main baselinef3c1447; exact candidate commit/CI/live readback pending. here.now stays separately gated. Unsupported ownership/artifacts and remaining Parameters/batch4 work are not completed or accepted. Admin update delivered once after resolving unsent composer. **DeepAI**.

## 2026-11-29 — Builder batch 1 candidate (not yet published)

- Owner now directs admin reports and push/deploy after each of the approved four batches; zero spend, exact-source CI, privacy, fresh base and live verification still apply. Admin checkpoint verified once with empty composer; later acknowledgement is advice, not additional user authority.
- Builder uses shared EdgeOS surfaces and locked Hybrid, with non-blue focus, distinct inset, actual non-interactive dock blur, opaque input and measured transcript reserve including external advisory/error feedback. Assistant replies render a limited DOM-only Markdown subset, preserving unsafe HTML as text and allowing HTTP/HTTPS/mailto links only. Nested scrollports own their gestures instead of triggering page refresh.
- Independent review found malformed-link regex scan time at 64k brackets: red6804ms. Excluding nested delimiters and bounding inline tokens reduces the exact renderer proof to~1ms. Added `tests/chat-renderer.test.mjs` (3/3) and CI coverage. Second review found no remaining important parser issue; its mocked failure/retry coverage gap was also filled and passes both engines.
- Local verification: 268/268 Node; Builder12/12 per engine (Chrome150 / Chromium101), native focus, responsive geometry, both themes, safe Markdown and reduced motion; mocked failed request/control recovery/success retry2/2 per engine; navigation6/6 per engine; publisher38/38; Wrangler4.169 exactly12 allowlisted assets and9 private-path rejections. Initial harness timeout came from waiting for inactive Monitor cards; corrected to initialized Library tabs. No product workaround for that harness failure.
- Preserves inherited navigation/overlay correction and all trading data/calculations. Batch2 history/artifact organization and curve dates, batches3–4 broader backlog work remain pending. Cache hashes: CSS `16755cb10684`, JS `c38fd4bc4696`. Commit, exact-source CI and production/live evidence remain next gates.

## 2026-11-29 — local nav verification and three-batch replanning (unpublished)

- Completed the navigation/overlay verification checkpoint: exact-worktree integrated 20/20, native modal 15/15 and raw-CDP rail 16/16 **on each of Chrome 150 and Chromium 101**. No runtime edit, commit, push or deployment in this verification continuation. Harness failures and corrected native-input sequencing are recorded in [AI-HANDOFF](../AI-HANDOFF.md#2026-11-29--navigationoverlay-verification-checkpoint-local-only); no site compatibility shim was installed.
- Owner reiterated three batches/one completed, one subagent at a time, confirmed admin reports and standards-first UI work. Admin `nav-04` rendered exactly once with an empty composer and retained pending approval. One read-only child reconciled canonical ownership and reference gaps; these are not fresh website observations or delivered features.
- Fresh RoboQuant attempt: the child's profile hit a sign-in gate, but the parent's authenticated tab exposed a history/search/filter dialog and a folder-triggered Strategies/Artifacts dialog. See [bounded evidence](research/PRODUCT-FEATURE-MATRIX.md#bounded-refresh-evidence--parent-versus-delegated-browser). Owner clarified folders/artifacts are **per chat and per strategy**. This is requested association, not tested persistence; native Escape/focus behavior remains unproved. No private titles/content are stored.
- Recorded fresh Claude/RoboQuant AI history/folders/artifacts/top-bar and strategy research under #22/#30/#31/#27, plus the requested year-month date range beneath asset text and above the curve. Date styling, neutral composer focus/inset/real glass and structural redesign are **not implemented** here. Backlog/roadmap distinguish requests from historical owner-accepted cleanup. Exact committed-byte/privacy/release gates remain pending.

- Bounded read-only RoboQuant follow-through: [R01–R76](research/PRODUCT-FEATURE-MATRIX.md#incremental-inspection-journal--deepai) covers the observed 69-row catalog, List/sort/search, paid/free/provider exemplars and three owner-directed owned workspaces. Special ORB's Showcase and 200 first-page trade ordinals were inspected without acquisition or a run. Admin `ref-02` rendered once. The single DeepSeek V4.1 planning child completed; [the reconciled proposal](research/ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md#2026-11-29--adaptation-proposal-after-the-desktop-reference-refresh) remains review-only.
- [Claude C01–C12](research/PRODUCT-FEATURE-MATRIX.md#2026-11-29--authenticated-claude-reference-journal) supersedes the isolated sign-in blocker with the owner's signed-in tab and one explicitly authorized synthetic Chat prompt. Five started desktop/phone CSS viewport sizes, actual element spacing and internal transcript scroll were measured; phone sidebar/full-modal focus return and Projects/Artifacts routes checked. Admin `claude-01` rendered once. No additional prompt, files, settings, voices, connectors, paid actions or EdgeOS runtime/release changes.

## 2026-11-28 — Floating composer, inset hairline and locked hybrid (`18e01b8`)

Runtime source `18e01b82eb6d549b08df958b67e12525c0bd6402` is published to both origins after [exact-source CI 46167372123](https://github.com/EricOsas/edgeos/actions/runs/46167372123). here.now `01M8HHF5J3EZ203ST8M18CB6EC` (from `01M8H6X9DNA7AAQB97AFZR1BR4`; 12 assets, 3 uploaded, 9 unchanged) and Worker `29e02ce2-2fae-49a1-9c45-dabd450aabe1` serve the exact source. [Release evidence and rollback](DEPLOYMENT.md#2026-11-28--floating-composer-inner-hairline-and-locked-hybrid-18e01b8).

- Locked the owner-selected **Hybrid** typeface: Public Sans for controls/UI and Source Serif 4 for reading. Removed the temporary Settings card, the pre-paint `data-typeface` script, the JS audition state and the typeface-switch test. A stale `edgeos:typeface` value no longer changes the page.
- Added a quiet inset hairline inside the composer's fixed 1px outer frame: 1px accent at 50% opacity at rest, 20% in a started session. Focus still changes only the outer border to accent, with no outline, glow, shadow or layout shift. Forced colors and reduced motion have explicit fallbacks.
- Floated the composer in the started session: the transcript spans behind it with a measured bottom reserve, the surrounding space is transparent while the composer surface stays opaque, the transcript gap is 18px desktop / 22px phone, and the phone composer-to-navigation gap is 8px. A `ResizeObserver` keeps the reserve current as the textarea grows or collapses.
- Cache-bust values are `css/app.css?v=4ed702fee185` and `js/app.js?v=817b312aa86e`.
- Verification: 265/265 Node tests; Wrangler 4.169.0 privacy guard with 12 exact assets and 9 rejected private paths; live Chrome 150 at desktop, phone, 320 and 280 across both origins and themes; Chromium 101 live; live typeface lock; both fonts loaded; 12/12 exact readback; private paths 404 and unauthenticated `/api/accounts` 401.
- No backend, allowance, credential, scheduler, API, prompt, transport, account or dataset bytes changed. No design-gate acceptance is implied. Rollback is `ae0cf46`, here.now `01M8H6X9DNA7AAQB97AFZR1BR4` and Worker `c4febef3-060d-457a-bab1-fbebeac2aa88`.
## 2026-11-28 — Temporary typeface audition and border-only focus (`ae0cf46`, superseded)

Source `ae0cf4664ea620819cafbcbe24ec050760a1c040` was published to both origins after [exact-source CI 46154370883](https://github.com/EricOsas/edgeos/actions/runs/46154370883). here.now `01M8H6X9DNA7AAQB97AFZR1BR4` (from `01M8GVAKM4XHXFE2DF6KSBW94N`; 12 assets, 3 uploaded, 9 unchanged) and Worker `c4febef3-060d-457a-bab1-fbebeac2aa88` served the exact source. [Release evidence](DEPLOYMENT.md#2026-11-28--typeface-audition-and-border-only-focus-release-ae0cf46-superseded).

- Added the owner-requested temporary **Typeface** card in Settings with three choices: Hybrid (Public Sans controls, Source Serif 4 reading; default), Public Sans everywhere, and Source Serif 4 everywhere. The selection is stored as `edgeos:typeface`, restored synchronously before paint, and exercised in a fresh iframe. The card says it is temporary and will be removed after the owner chooses.
- Removed the separate composer focus glow/outline. Focus now raises only the composer's existing fixed 1px padded border to the site accent, with no box shadow, inset ring or layout shift; forced colors keep the border alone.
- Added `tests/typeface-switch-devtools.js`; updated the composer gate for border-only focus and added a parse-readiness wait that makes Chromium 101 desktop reliable.
- No backend, allowance, credential, scheduler, API, prompt, transport, account or dataset bytes changed. This does not close the rejected design gate or imply acceptance. Rollback is `7d10932` / here.now `01M8GVAKM4XHXFE2DF6KSBW94N`.

## 2026-11-28 — Claude-informed Builder first slice and quiet two-level frame (`7d10932`)

[Two-origin release](DEPLOYMENT.md#2026-11-28--claude-informed-builder-first-slice-7d10932); [exact-source Static checks 46135468825](https://github.com/EricOsas/edgeos/actions/runs/46135468825). Source `7d10932f15da77f79ba918a3ba79c64e56245cda`. here.now is `01M8GVAKM4XHXFE2DF6KSBW94N` from base `01M8GTE7HKQX61CSCR982JHC6W`; 12 assets, 2 uploaded and 10 unchanged. The Worker `edgeos-ai` is version `bb46ac80-0d12-4afa-9cce-617cf48c1071`, deployed from an exact Git archive rather than the Windows CRLF checkout.

- The Builder is now a warm paper workspace with a 226px history rail and a 700px serif reading column. Messages keep a quiet user bubble, small mono role labels and editorial assistant prose. Source Serif 4 is used only for Builder headings and assistant prose. There are no horizontal-overflow changes at 390, 465, 768 or 1440.
- Local sessions replace the single stored chat: `edgeos:builder:chats:v1` plus `edgeos:builder:active`, capped at 30 sessions and 80 messages, with one-time migration of the legacy history/title keys. New chat is a first-class visible control, creates no empty stored session, and preserves prior sessions. A message creates/updates a session, persists it and adds it to Recent; reload restores the active thread. History is local to this browser; cloud sync, delete and rename remain out of scope.
- Mobile History is an off-canvas drawer with a backdrop. It closes on item selection, New chat, backdrop tap, Escape and resize back to desktop. The mobile title remains one line and the composer stays docked in the content area.
- The composer frame is deliberately two-level. An unstarted composer keeps the faint `--builder-rule` 1px line even while focused; a started composer uses the stronger `--builder-rule-strong` navigation line. Focus adds only the low-opacity accent glow. The send control is the quiet selected surface with an accent icon, not a brighter independent blue.
- The former `#chat-tools` options/attachments popup is gone; no New chat or history control is nested in it. Native dialogs now close when the pointer lands outside their bounds unless explicitly marked static; Escape and native behavior remain, and clicks inside do not close them.
- Recent-history trade cards now center the Buy/Sell chip against the card at every width; phone metadata keeps its wrapped stack.
- No allowance, credential, scheduler, API, prompt, transport, account-data or backend bytes are included. Cache-bust values are `css/app.css?v=3db8f9f08fe0` and `js/app.js?v=09ea3c3f41eb`.
- Verification: 265/265 Node tests; Chrome 150 Builder at 390 dark, 465 light/dark, 768 light/dark and 1440 light; Chromium 101 at 390 dark and 1440 light; live Builder at 390 dark and 1440 light on both origins; live Accounts at 390/1440 on both origins (one Worker 390 provider-logo wait passed on immediate rerun). The extra live screenshot shows the unstarted frame faint while the input is focused and the started frame stronger. Worker exact-byte readback is 11/11 non-index assets plus root; here.now is 12/12 after its nine host metadata tags.

## 2026-11-28 — accent composer, account header and scroll-refresh correction (`10c1743`)

[Two-origin release](DEPLOYMENT.md#2026-11-28--accentheader-scroll-refresh-release-10c1743); [exact-source Static checks 46128395404](https://github.com/EricOsas/edgeos/actions/runs/46128395404). The final here.now version is `01M8GPAH77FT5T3WPS5AP0TR38` from base `01M8GH3NT96BNWJZKKF2WXAFEB`; 12 assets, 9 uploaded and 3 unchanged. A first publish at `01M8GP7XNYB1VQQ8DYGZF5M209` used CRLF checkout bytes; it was immediately superseded by a republish of the exact Git blobs at `01M8GPAH77FT5T3WPS5AP0TR38`. No code or data changed between those two versions.

- The Builder composer now has a permanent thin `2px` accent frame at rest; focus adds only a quiet outer accent glow. The inner blue textarea outline stays removed. Both themes and live theme switches were checked, with a forced-colors outline fallback. This supersedes the old neutral-ring treatment, but not the design gate on a structural Claude-like Builder redesign.
- Accounts actions now share the page-title row: Sign out on the overview, Back to sources on a provider page and Back to login on account detail. The subtitle is on its own row below, on phones and desktop. The change is layout-only, with a geometry assertion at 390 and 1440.
- Pull-to-refresh now requires the extreme top. A bottom-origin downward gesture no longer arms refresh, and any movement away from the top disarms a pending pull. `.canvas` uses `overscroll-behavior-y: contain`, so the native page cannot take over the gesture. The native probe ended a bottom down-swipe at `top=14` with no refresh and then scrolled back up to the bottom normally.
- Trade-history metadata wraps instead of clipping: on phones time, price and comment stack in one column, price and comment sit below the time, dots are removed and the cards keep their width. The fixture asserts no horizontal overflow at 390, 768 and 1440.
- The MT5 mark is transparent and sits in a theme-aware `var(--raised)` squircle (`border-radius: 8px`, progressive `corner-shape: squircle`), not a hard-coded white square. Dark and light computed surfaces are `rgb(26, 30, 38)` and `rgb(241, 244, 249)`.
- No allowance, credential, scheduler, API, account-data or backend change is in this release. Cache-bust values are `css/app.css?v=3b5e832aca90` and `js/app.js?v=3dda88b931e5`.

## 2026-11-28 — public Builder, Settings and chart corrections (`3a5c26a`)

[Two-origin verified release](DEPLOYMENT.md#2026-11-28--scoped-public-ui-published-to-both-origins), [exact-source CI 46119956925](https://github.com/EricOsas/edgeos/actions/runs/46119956925). Both origins serve the same 12 exact allowlisted assets plus root. here.now was updated in place to `01M8GH3NT96BNWJZKKF2WXAFEB` from `01M8FDNC7Q2RHE41VDA7JWNCRA`; 3 uploads, 9 unchanged. The earlier "here.now pending owner access" record was incorrect: the saved publisher credential worked unattended.

- The approved Builder workspace docks the quiet composer on phones and centers a bounded workspace on desktop, retaining the neutral ring and only the three approved models. The options dialog is separate from the native model picker. There are 100 time-aware greetings; tab repetition and route re-entry do not reshuffle them, while New chat does. Keyboard Enter/Shift+Enter and composing text are handled without losing focus on route entry.
- The 1.3-second progressive reveal, compact range treatment, right-above X9 chip and Settings provider title-row marks are present without dataset, calculations, secrets, scheduled-credential or cron changes. Synthetic browser fixtures verify those visible paths; real account acceptance is unchanged.
- Separate local follow-ups: owner-only partial email masks for existing/new logins, and read-only Coarena allowance near the model picker. No new Coarena keys were installed, no paid use, and no automatic Free-account switching. The user’s PC is not required for the live Coarena service.

## 2026-11-27 — progressive-scale equity release (`9ea7cdd`) and owner follow-up

`9ea7cdd` passed [source CI 46068183266](https://github.com/EricOsas/edgeos/actions/runs/46068183266). The recovered [release record](DEPLOYMENT.md#2026-11-27--progressive-scale-equity-release-9ea7cdd) identifies `01M8FDNC7Q2RHE41VDA7JWNCRA` and exact public assets at both origins. The owner liked the progressive reveal and requested repeats on meaningful chart changes, not just browser reload. They also confirmed physical Android, authenticated Myfxbook sign-in, and nickname persistence; #26 was closed User Accepted. #24's already-approved six-hour cadence is unchanged.

Local follow-up (not published): Overview/strategy/account reveal replays on actual re-entry/scope changes, range changes where offered, and the detail Equity tab return. Same-scope refresh can continue a running reveal instead of restarting or truncating it; reduced motion is static. The Library now shows MT5 above the chooser and uses the full picker and distinct denser Tiles only when they fit; the narrow-phone Monitor picker occupies the title row. Settings provider headings show existing logos; dark Add login uses the verified white label. The private scheduler candidate uses only the referenced encrypted login and denies missing/foreign/retired/unreadable bindings; repeat outcomes do not duplicate audit IDs. No new data, backend deployment or billing change.

## 2026-11-27 — Claude-scale composer release (`662b27c`)

[Exact-source CI 46039805447](https://github.com/EricOsas/edgeos/actions/runs/46039805447) passed. Published the exact 12-asset package to the existing here.now site at `01M8EZWC14M6PAKBDH62F4VPSP` from `01M8EZA40QBSDAEVD5FS1KJD73`; 3 uploads, 9 unchanged. The Worker auto-updated to `2224f0ea-1850-4f10-9159-1c9b0689bb67` and serves the same exact public assets. Live readback is `failures=0`: 12/12 exact on both origins, root/index exact after host metadata, manifest 12/12 exact, private account paths 404, unauthenticated `/api/accounts` 401.

- AI composer: height 80px, radius 14px, padding 8px 10px, one-line 21px textarea, 28×28 send and 11px model control. The textarea starts on one line and grows up to 30dvh as the thesis grows; clearing it returns to one line. The outer neutral 2px focus ring remains and the inner blue textarea rectangle is absent. The advisory note is kept: at 420px and below it renders the shorter "Advisory only" while the full sentence remains in the title and in the send button's `aria-describedby` target; errors are never shortened.
- Layout: `minmax(0, 1fr)` on the chat grid and a zero-width flexible note stop the action row's min-content width from expanding the composer. Live measurements are 311×80 in the 390px rail layout, 366×80 in the 390px test layout, 386×80 at 465px and 760×80 at 1440px; `document.scrollWidth` stays at the viewport width and the composer's right edge stays inside it.
- Decision: the admin replied "D approved" with the exact height, radius, padding, send size, one-line input and focus-ring conditions and directed immediate publication. That explicit reply was read as the owner direction under the standing relay instruction; the previously published X9 tier alignment (B) is preserved unchanged.
- Tests: 265/265 Node tests; local and live composer at 390×844 light/dark, 465×747 light, 1440×900 light/dark; Chromium 101 at 390 light/dark; live Library 1440 light/390 dark and live Accounts 390 dark. Zero live console errors. Cache-bust values are `css/app.css?v=2059af171f70` and `js/app.js?v=6b3fdba034bf`. Physical Android remains an owner test.

## 2026-11-27 — X9 meta alignment release (`3a22d07`)

[Exact-source CI 46033694316](https://github.com/EricOsas/edgeos/actions/runs/46033694316) passed. Published the exact 12-asset package to the existing here.now site at `01M8EXG5TV8A1AVQP4XZK629EK` from `01M8EV1C0GAHMK8R5N391M1779`; 3 uploads, 9 unchanged. The Worker auto-updated to `7f700e46-0822-4fb4-ae90-2ebf59654513` and serves the same exact public assets. Live readback is `failures=0`: 12/12 exact on both origins, root/index exact after host metadata, manifest 12/12 exact, private account paths 404, unauthenticated `/api/accounts` 401.

- Strategy Library: non-compact family cards now merge the selected tier into the meta line, rendered as "Extremely low · XAUUSD · 5 tiers", and hide the separate tier caption. The X9 meta starts at the same 39.9px offset from the card top as Gold ORB/Gotobi; the card is 323px high, the title and picker start at y=355.5 and the meta at y=378.4. Compact cards keep the separate tier caption and the existing "XAUUSD · 5 tiers" meta; the 28×28 picker and chip placement are unchanged. No card expands or overlaps another.
- AI Strategy Builder: no composer geometry change in this release. The admin recommended option D (inline tier plus Claude-scale resize) and asked for owner confirmation; only the tier alignment (B) was applied here. The later `662b27c` release implements the approved Claude-scale composer.
- Tests and cache-bust: 265/265 Node tests and 38/38 publisher cases; local Library at 1440 and 390 in both themes plus 600px, Chromium 101 at 1440/390; live Library at 1440 light, 390 dark and Chromium 101 390 light; live Accounts at 1440 light and 390 dark; live composer at 390 light. Cache-bust values are `css/app.css?v=6d926ea44651` and `js/app.js?v=0f7766439345`. Physical Android, authenticated Myfxbook login and nickname persistence remain owner tests.

## 2026-11-27 — Header alignment and provider-logo correction (`fc2e8e9`)

[Exact-source CI 46027721808](https://github.com/EricOsas/edgeos/actions/runs/46027721808) passed. Published the exact 12-asset package to the existing here.now site at `01M8EV1C0GAHMK8R5N391M1779` from `01M8EPCEKZ16P4CNB55C32MFJM`; 3 uploads, 9 unchanged. The Worker auto-updated to `832548bc-c7e2-4ca7-8193-e094a55acacd` and serves the same exact public assets. Live readback is `failures=0`: 12/12 exact on both origins, root/index exact after host metadata, manifest 12/12 exact, private account paths 404, unauthenticated `/api/accounts` 401.

- Accounts: the Myfxbook/MT5 provider logo moved out of the provider card header and into the top page heading lockup, 40×40 immediately left of the Myfxbook/MT5 heading. It remains provider-page only and is removed when returning to the Accounts overview; the provider card now starts with its own "Choose a login" heading.
- Strategy Library: the Gold X9 variant picker is absolutely positioned at the card's top-right padding corner instead of participating in the title row. The X9 title now starts at the same offset as Gold ORB/Gotobi, and the picker no longer expands the header. The desktop picker measures 97×26 for "Extremely low" (max-width 100px); the compact picker scales to 28×28 with a 14px chevron. Reserved right padding keeps the title and meta clear of the picker and platform chip; the meta reads "XAUUSD · 5 tiers".
- X9 still has one intentional third identity line: the tier caption sits under the strategy name, so its meta line is 16px below a two-line single-strategy card. The header title itself is aligned; `3a22d07` later merges the tier into the desktop meta and removes that offset.
- Claude inspection: `https://claude.ai/new` at 465×747 renders a 413×80 composer with 14px radius, 8px padding, a 21px one-line ProseMirror input, 28px controls and a 28px send button, anchored at the bottom. EdgeOS currently renders 386×130 with a 20px radius, 36px send and 52px textarea. The outer neutral focus ring remains and the inner textarea rectangle is absent; composer geometry was not changed in this batch. Superseded by `662b27c`, which applies the approved Claude-scale geometry.
- Tests: 265/265 Node tests, 38/38 publisher cases, local and live Library/Accounts/X9 at 1440 and 390 in both themes, Chromium 101 at 390, and zero live console errors. Physical Android, authenticated Myfxbook login and nickname persistence remain owner tests.

## 2026-11-27 — Correction batch release (`294564b`)

[Exact-source CI 46015693441](https://github.com/EricOsas/edgeos/actions/runs/46015693441) passed. Published the exact 12-asset package to the existing here.now site at `01M8EPCEKZ16P4CNB55C32MFJM` from `01M8EN6DA48D3MGYAWX0B8TQ7H`; 3 uploads, 9 unchanged. The previous version remains the rollback base. The Worker auto-updated to `aa3a23c9-2169-4616-a4c8-38f04d7ce72d` and serves the same exact public assets.

- Accounts: the Myfxbook/MT5 provider logo rendered 40×40 inside the provider card header; "Add login" is white on the deep blue action in dark mode. This placement was superseded by `fc2e8e9` because the owner expected the logo in the page heading. The provider card, filtering, sign-out scope, detail and Forget behavior are unchanged.
- Strategy Library: the platform chip sits at the right under the variant picker and the selected-tier caption sits under the strategy name. The picker still participated in the title flow, so the X9 title sat lower than single-strategy cards; `fc2e8e9` corrects that. Gotobi cards, Monitor and detail/equity headings omit the traded asset already shown in their asset slot while retaining canonical data names.
- AI Strategy Builder: the outer neutral composer ring is retained and the inner textarea's blue focus rectangle is removed. Claude's format, position, scale and responsive layout were not touched; the later inspection in `fc2e8e9` records that EdgeOS remains larger and higher than Claude, and no resize was made.
- Dark-theme audit: the brand badge moves to a deeper blue for a 5.2:1 white-label contrast (was 3.2:1); Overview chart axes, grid and labels use stronger dark ink while keeping the same data, domains and values. A 12-view computed-text audit across Overview, Library and Builder at 1440/390 in both themes now returns zero findings below 4.5:1.

Local gates: Accounts at 1440×900 and 390×844 in both themes; Library at both widths and themes; AI composer at both widths; Chromium 101.0.4950.0 Accounts/Library/composer at 390; `myfxbook`, attribution, UI-corrections, strategy-data and 38 publisher scenarios pass. Live Accounts/Library/composer runs pass with zero console errors. Live readback is `failures=0`: 12/12 assets exact on both origins, root/index exact after host metadata, manifest 12/12 exact, private account paths 404, unauthenticated Worker `/api/accounts` 401. Physical Android, authenticated Myfxbook login and nickname persistence remain owner tests. [Deployment details](DEPLOYMENT.md#2026-11-27--correction-batch-release--awaiting-owner-verification).

## 2026-11-27 — UI corrections release (`158b5a5`, published)

[Exact-source CI 45993233856](https://github.com/EricOsas/edgeos/actions/runs/45993233856) passed. Published the exact 12-asset package to the existing here.now site at `01M8EDC81VPET2HBMV4SPK8PQY` from `01M8E4N4RFWJH6Z6RA82WNH7KV`; 9 assets unchanged. The previous live version remains the rollback base. No manual Worker deployment; `edgeos-ai` serves the same exact public assets.

- Accounts: the Assets traded legend fills its card at Windows half-width; the provider back arrow aligns with the title; compact Myfxbook Rename/Forget actions sit in a padded bottom row while full desktop keeps the right-column placement. Existing account data and rename/forget behavior are unchanged.
- Strategy Library: Gold X9 and the other card titles share the established hover treatment; the compact mobile X9 picker keeps a separate selected-preset label and remains independently keyboard/touch operable.
- Monitor: phone pages keep one column with at least two card rows, desktop keeps the 2 × 2 arrangement, the scrollbar gap remains visible, and the tiny-width pager wraps without squeezing its buttons. Existing horizontal paging, selection and one-family accounting are unchanged.
- Charts and navigation: the post-cancellation chart tooltip recovers correctly; pin/unpin reuses cached chart geometry; collapsed-rail icons are centered and the brand home has no stray border.
- Tests and CI: the Accounts fixture now matches API paths across local and live origins; the phone drag check waits for the opened panel before measuring its edge. CI's stale collapsed-rail CSS expectation was corrected in `158b5a5`; the first run `45992911106` failed only on that invariant.

Local verification: 265/265 Node tests with Wrangler 4.168.0 collecting 12 public assets and rejecting 9 private paths; 18/18 layout/theme cases on Chrome 150.0.7871.24 and Chromium 101.0.4950.0; 30/30 native Chrome 150 phone-navigation cases. The 12 staged files were byte-equal to the commit. Live readback: 12/12 assets exact on both origins, site root and `/index.html` exact after removing only host-injected OG/Twitter metadata, here.now manifest 12/12 exact, private account paths 404, unauthenticated Worker `/api/accounts` 401. The live native Chrome 150 phone matrix passed 30/30 after the drag-check stabilization; live synthetic Accounts passed at desktop and 390px, and the live X9 fixture passed at both widths. Physical Android, successful authenticated Myfxbook login and nickname persistence remain owner tests. [Deployment details](DEPLOYMENT.md#2026-11-27--ui-corrections-release--awaiting-owner-verification).


# EdgeOS changelog and evidence history

## 2026-11-27 — Android visible viewport and Integrations touch/Monitor correction (`8a028a1`, published)

[Exact-source CI 45972028008](https://github.com/EricOsas/edgeos/actions/runs/45972028008) passed. Published here.now `01M8E4N4RFWJH6Z6RA82WNH7KV` from `01M8E2KVJSG6AF5BEZWCK9268D`; Worker `bdfa6ee7-d8df-4010-b24f-66f8a913c16c` from `ddba1906-f8cb-4014-a701-921de07ce58d`. [Deployment proof](DEPLOYMENT.md): DeepAI reported exact 12-asset owner/public coverage and private endpoint denials. Local 265/265; the CI Wrangler fixture independently counted 11 because its expected list omitted `js/accounts-view.js`, not because the deployment omitted it. Owner confirmed delivery of the fixes; no separate physical Android or authenticated-account verification is recorded. Later Monitor and Library feedback is indexed in [BACKLOG](BACKLOG.md#2026-11-27--current-queue).

The phone shell follows browser-visible bounds and gives the five-item navigation its own layout row. This keeps the top content, bottom controls and More panel inside the reported display area while allowing the content pane to scroll. Integrations touch stays local to the sheet, including a gesture at its boundary and a dialog opening during a pending page refresh. A true page-top pull still reloads the route and shows a larger, lower indicator. Provider tiles lead to separate Myfxbook and explicitly unavailable Direct MT5 screens. Forget uses a named native confirmation and retains linked state on cancel/failure. Unsynced Accounts uses the full card width. Dark Myfxbook Connect uses white on deeper blue. Monitor retains two card columns and 12px above the scrollbar. No account/backtest data, engine, service worker or backend changes. Prior `26eb5e5` visual work was owner accepted except the Monitor and dark Connect items corrected here.

## 2026-11-27 — Overview, Library and Settings follow-up (`26eb5e5`, published)

Initially verified locally, then pushed and published. [Exact-source CI 45967041995](https://github.com/EricOsas/edgeos/actions/runs/45967041995) passed. Existing here.now version `01M8E2KVJSG6AF5BEZWCK9268D` and Worker `ddba1906-f8cb-4014-a701-921de07ce58d` are historical and were superseded by `8a028a1`. [Release proof](DEPLOYMENT.md).

- Overview keeps its own sort and one selected variant per family. The Monitor is now a native horizontal scroller with compact Previous/Next paging; the old vertical frame and “Scroll” badge are gone. KPI icons use the Accounts outline style.
- Strategy Library is always A–Z. Clicking the Gold X9 card body, curve or metrics opens the selected tier while its native picker remains independent. Copy now says **Frequency tier** for `TradeFrequency`; only ten display labels changed across five profiles. All tier values, curves and trading records are unchanged.
- Settings cards keep intrinsic heights; the Accounts entry separates the provider marks from both text lines. The Integrations header keeps Close on the title row; mobile login rows keep Active away from long masked emails. Sidebar retains the selected surface but not the left marker; the inactive gear is hollow. The Accounts Assets traded card uses the full desktop width without changing account tiles or calculations.

Local verification: 260/260 Node tests with Wrangler 4.168.0 manifest proof, 38/38 publisher scenarios, cloud coverage and UI invariants. Twelve exact local asset bytes matched; 18/18 viewport/theme cases per installed Chromium 101.0.4950.0 and Chrome 150.0.7871.24 including targeted reruns, with synthetic account fixtures. Eight focused native Chrome 150 cases exercised Monitor touch/wheel/keyboard, X9 hit area and Desktop-site Builder focus; 390px curve reveal sampled at 4× CPU slowdown in both themes. The longer mixed-input Chrome 150 chart path still fails on base and candidate: a late `mouseleave` clears the post-cancel tooltip; the isolated touch path passes on both. CI and publication were still pending at that local checkpoint; the subsequent release is recorded above. Physical-device acceptance is separate.

## 2026-11-27 — Live accounts login, nicknames, settings theme, Library toolbar and variant integrity

Published source `3543906` to the existing site at version `01M8DJ4TM2ZCFP2ZXGBH5JH1DX` (base `01M8BV7RP785RC3TG0GF7X9MMM`, 12 assets, 5 uploaded) and deployed Worker `edgeos-ai` version `2b185486-b810-4df3-8038-47852c164cb5`.

- Accounts: the Worker now returns credentialed CORS for the here.now origin, and the HttpOnly session cookie is `SameSite=None; Secure; Partitioned` cross-site while same-origin stays `Lax`; logout mirrors the attributes. The live sign-in reaches `/api/session`, rejects a wrong passphrase with 401 and has no CORS console error.
- Myfxbook labels: login accepts an optional 64-character nickname and persists it; a validated `PATCH /api/connections/:id` renames an existing connection without touching ciphertext.
- Layout: the OS lockup is optically centered in its square in both themes; the wide Library row places the search between the view/platform selectors and the magnifier, while narrower desktop keeps it above the command row.
- Settings: Integrations opens as a floating 16px-radius sheet with elevation; primary “Add login”/“Connect” text uses `--on-accent` (white in light mode, dark ink in dark mode).
- Navigation: the unpinned sidebar outside-tap guard ignores pointer events inside an open dialog, and a phone backdrop tap closes More without activating the item beneath it.
- Variants: Overview keeps one Gold X9 family card; portfolio KPIs, equity and monitor statistics count one selected risk tier per family instead of summing same-asset variants. Library family cards use a native tier selector and no longer inherit the tallest member’s layout.
- Publishing: the allowlist now matches the 12 runtime assets, including `js/accounts-view.js` and both platform logos; private account snapshots and obsolete chart files are refused.

Verification: 259/259 unit tests; 38/38 publisher scenarios; 9/9 privacy paths; local Chrome 150 and Chromium 101 focused/accounts/library/family/theme checks; live Chrome 150 and Chromium 101 desktop, live 390px mobile emulation and light/dark integrations checks. Owner manifest 12/12 exact, 11 non-HTML public assets byte-identical, served HTML equal after removing only the nine here.now OG/Twitter tags, and `data/accounts.json` plus query/case/slash variants 404. Full proof: [UI-BATCH-2026-11-27.json](research/evidence/UI-BATCH-2026-11-27.json). Successful authenticated login and nickname rename remain **Awaiting User Verification** because no owner passphrase was entered.

## 2026-11-27 — Strategy variants, mobile gestures, dark/light parity, and control harmonization

User directives and corrections:
1. Strategy variations (Gold X9 tiers 1-3, 1-5, 1-7, 1-8, 1-9) consolidated into one canonical family card (`#lib-family-MT5-Gold-X9-XAUUSD`) with an accessible native `<select>` variant picker. Distinct tier parameter defaults, enabled sub-strategy counts, and thesis documentation updated in `data/strategy-profiles.json`.
2. Mobile pull-to-refresh (`.pull-refresh`) fixed across all 6 sections (Overview, Accounts, Portfolio, Strategy Library, Builder preview, Settings) running on app scroll container; native scroll locked; refresh triggers only at top boundary; monitor region scrolling protected.
3. Query param leakage (`?amount=100000&currency=USD&effective_date=2026-11-24`) cleaned on app load and form submission via `history.replaceState` (`stripLegacyAccountQuery`).
4. Account closed trades refactored into compact scrollable frame (`.trade-frame`, max-height clamp, thin scrollbar, 2-column on desktop >=900px, 1-column on mobile) matching strategy library trade rows with zero page jump.
5. Overview Strategy Monitor frame made scrollable (`.monitor-frame`, max-height 44dvh/520px, thin scrollbar, keyboard focusable `tabindex="0"`, `role="region"`) to browse all 29 monitors.
6. Dark and light mode visual language unified: shared elevation, borders (`--panel-line`), card radius (`14px`), and active item styles.
7. Builder input box: desktop autofocused blue glow removed; subtle site-wide border styling preserved.
8. Settings Theme card (`#theme-options`): grid fixed to 100% width, eliminating uneven expansion across card edges; button widths distributed symmetrically.
9. Platform logos (`assets/logos/myfxbook.png`, `assets/logos/metatrader5.png`): un-ignored in `.assetsignore` and tracked in Git; served with status 200 on local and preview environments.
10. Sidebar selector contrast: active item elevated with white paper surface, subtle shadow, and crisp blue accent bar (`textOnActive` contrast 17.91:1 in light mode, 12.77:1 in dark mode).
11. Strategy Library equity curve animation lag eliminated: animated once per entry via CSS mask reveal; theme/view changes and fast scrolls do not stutter or skip.
12. Strategy Library tile fade removed: right-edge mask removed from `.lib-tile-curve`; full curve width visible.
13. Strategy Library options dialog (`#lib-options`): platform and view selector chips harmonized with segmented time-range control language (recessed track, raised active state, equal column distribution on mobile).

Verification: 256/256 unit tests pass (`node --test tests/*.test.mjs`); cloud coverage 40 runtime assets verified (`tests/cloud-coverage-check.mjs`); UI corrections pass (`tests/ui-corrections-check.mjs`); DevTools browser tests pass 100% on both 1440px desktop and 390px mobile viewports (`library-controls-devtools`, `strategy-family-devtools`, `accounts-ui-devtools`, `account-query-cleanup-devtools`, `pull-refresh-audit`, `logo-audit`).

## 2026-11-26 — cards/tiles-only UI published to Worker and here.now

Owner overrode the UI hold and required the work to be visible, so production was deployed from the merged tree: Worker version `28d79f1d-9708-4ce7-b293-1cf1f835b2f1` and here.now version `01M8BV7RP785RC3TG0GF7X9MMM`. PR #50 merged at `d4a9885`.

Removed List view from Accounts and Strategy Library (Tiles and Cards remain; Overview stays tiles); Accounts now shares the strategy-library card/curve treatment; library tiles replaced the left file card with a small right-fading curve; phone library shows two cards per row at 390 px; library options close on outside tap without fall-through; search sits on the Library/monitor row; card copy and the implementation count were tightened; 29 strategies, 29 curves and 14 trade sets are present.

Verification: 256/256 unit; Chromium 101 and Chrome 150 local layout 18/18 each; live Worker Chrome 150 18/18; strategy 4/4; mobile adaptive 2/2; both live origins serve the same CSS/app and 29 cards; `data/accounts.json` is 404 on both and `/api/accounts` is 401. Evidence: `docs/research/evidence/UI-CARDS-TILES-release-2026-11-26.json`.



## 2026-11-21 — actual Free verification and closed staging boundary

Selected account Workers plans explicitly reports Free/$0/current; D1 Free allowance and empty subscriptions/inventory verified. Created separate empty `edgeos-myfxbook-staging` D1 and Worker, no assets/provider secrets/Cron. New `services/myfxbook/backend/worker.mjs`, `wrangler.myfxbook-staging.jsonc` and five staging tests: RED 0 pass/5 fail; GREEN 5 pass/0 fail/0 skipped. Syntax passes; production AI tests 14/14. Deployed module readback exact to local SHA-256; actual stage health 200/unconfigured/read-only, six protected/private/mutation paths 401. Production ETag/time/source/config and here.now untouched. [Proof](research/evidence/MYFXBOOK-FREE-STAGING-2026-11-21.json).

No Myfxbook login, account data, SQL/schema writes, actual invocation CPU/row measurement, CI or user acceptance. OAuth app registration/secret setup and protected actual-provider feasibility test remain next. Preview/proposal preserved; zero spending. Latest main advanced only private snapshots; no merge/body read. No research/engine/unrelated implementation.

## 2026-11-20 — Free-only Myfxbook preflight and requirement preservation

Created `feat/myfxbook-free-backend` from fetched `origin/main` `55562e7`, preserving preview ref `24b56b4`. Original untracked proposal SHA-256 matched before/after branch handling; payload unchanged/unstaged. No private account JSON contents read.

User authorized dedicated Workers Free/D1 Free staging, ZERO spending and delegated secure defaults; production deployment/site/Worker remain unauthorized. Official Workers limits/pricing and D1 limits/pricing/FAQ retrieved from Cloudflare docs confirm requested free quotas including 10ms Cron CPU and seven-day Time Travel. Actual account-plan verification is blocked: shared dashboard redirects to Sign in even after user reported completion; visible verification failure, Turnstile 600010, IAM 403. Standard local Wrangler auth files/Cloudflare environment credentials are absent. No provisioning or authenticated Myfxbook probe occurred; no actual CPU/D1 usage claims.

Added a requirement register for the latest instruction, linked existing issue owners, preserved historical acceptance/coverage limits, and updated dated state/decision/priority checkpoints. Remaining historical register reconciliation and remote delivery are not claimed complete. No backend/schema/frontend implementation, paid fallback, audit/engine run, production change, deploy/publication or new feature. An authenticated Cloudflare session accessible to the plan check is the next prerequisite.

## 2026-11-18 — PRIV-01 source fix, negative tests and Myfxbook architecture gate

Removed `data/accounts.json` from the publisher allowlist, replaced the broad `!/data/**` Worker asset rule with three named JSON files, added fail-closed private-path patterns, an honest Accounts unavailable state, and nine forbidden-path regression cases in `tests/publish-privacy-guard.test.mjs` plus a `publish-check` scenario. Live containment is still outstanding: here.now returns `403 region_blocked` from this host with no VPN, and the Worker static bundle separately serves the asset pending an approved deploy. Confirmed both public origins by status/headers only; no account payload read. Added [architecture decision gate](research/MYFXBOOK-ARCHITECTURE-DECISION-GATE-2026-11-18.md) with 14 decision areas and explicitly unapproved recommendations, and inserted the gate before Task 1 in the Myfxbook plan. No deployment, publication, hosting spend or authenticated provider request.


## 2026-11-15 — second-pass governance reconciliation

Corrected the parent-session coverage count to 71/71 accessible user messages while retaining inaccessible-session limits; classified Myfxbook snapshot field changes and timestamp-only refresh; clarified Task 0 candidate/approval boundary and D-35-only VPN authorization. Reconciled current-state documents and dated issue comments without rewriting existing issue history. No runtime, account data, or deployment changes. Verification and commit state remain pending.

## 2026-11-15 — D-35 release
VPN readiness confirmed by user. Published approved `51fb2751abae34513265360be3b48c41d0ba8632` to the existing Here.now slug from fresh base `01M7AMWSMDAYVRGB0A33591Q77`, resulting version `01M7G3DDV41THVAKF110TYNZSN`. Owner manifest exact for 29 assets (23 unchanged); exact-source CI Static checks and Myfxbook sync passed. Live browser checked main sections and no console errors. Awaiting user live verification. Evidence: `docs/research/evidence/UI-ACC-ANALYTICS-2026-11-15.json`.

## 2026-11-15 — Governance audit, user-report reconstruction & tracking reconciliation (historical)

The initial ledger audit recorded 68 messages available at that point and the then-current `d0f29ef` state. The second-pass correction is recorded above; inaccessible history remains a stated limit.

## 2026-11-15 — follow-up corrections after user test (pre-D-35 checkpoint)

Five user-reported defects were fixed locally. Ranges share one selection helper; rail padding aligns icons; Parameters summary reserves a transparent 1px border; phone backdrop closes on `click`; provider price aliases include `openPrice` with values-free field logging. [Proof](research/evidence/UI-ACC-ANALYTICS-2026-11-15.json). This pre-release record is superseded for production status by D-35 above. Later account snapshot contains comments but no non-null `magic`; curves do not infer strategy ownership.

## 2026-11-15 — UI corrections and sub-account strategy analytics, local proof

Delivered the approved corrections: Read more detail body as one inset card, section changes resetting the shared time range to All, leaving Accounts returning to the account list, no-cache meta with a `sw.js` network-first auto-update path, a phone sidebar backdrop that owns the first outside tap, and read-only realized-P&L curves on account detail grouped only by provider magic/comment, with a sum line, legend key, exclusion note and a Strategy ID / comment history column. `services/myfxbook/contracts.mjs` now extracts `magic`/`magicNumber`/`magicId` and trimmed `comment`/`commentary`. [Proof](research/evidence/UI-ACC-ANALYTICS-2026-11-15.json) records 1440x900 and 390x844 cases in both themes, backdrop hit-test with zero click-through, service-worker control after one normal reload, three red-green corrections, and passing syntax/attribution/UI/Myfxbook/publisher/cloud/strategy-data gates.

`data/accounts.json` is untouched: 19 history rows, no attribution, so the chart stays empty and says so rather than inferring strategies from symbols. No owner credential exists in this session and the last authenticated GET was `403 region_blocked`, so no publish was attempted and the recorded base stays historical. Physical Tecno acceptance, Accounts auto-refresh and Graphify refresh remain open.

## 2026-11-14 — approved UI regression correction, local proof

Fixed Overview's removed-label writes, Parameters reset on parent collapse, direct summary styles and plus/minus indicators, desktop equity stretch, Read more type and nested surface contrast. Preserved Builder work and original trading data/calculations. [Proof](research/evidence/PROFILE-REGRESSION-2026-11-14.json) records 10/10 viewport/theme cases, native disclosure keyboard/focus and passing safety/data gates. Fixed inherited static-test marker order, CRLF comparisons, stale fixture storage count and committed-source cache hashes.

Owner API returned `403 region_blocked` with saved credentials. No publication attempted; current owner base unverified. Exact-source CI and publication remain next gates; user acceptance and Accounts auto-refresh unresolved. No CTX work or structural Graphify health claim.

## 2026-11-11 — D-33 NQ/Library published, awaiting user verification

Published the approved 26-asset package from `111a6bb925257598363a5437535659323e731a62` to the existing site at `01M755E4GGRTEANSMKT4Z6J83D`, after [exact-source Static checks](https://github.com/EricOsas/edgeos/actions/runs/43010965018) and fresh D-32 base reconciliation. [Sanitized release proof](research/evidence/NQ-LIBRARY-release-2026-11-11.json) verifies all 26 owner assets, 25 public non-HTML assets and complete root/index HTML after removing only their recorded unique nine-tag host metadata blocks. Twenty-two assets, all 19 parameter arrays and the other 18 profiles are unchanged.

Live NQ 12/12, native disclosure/More keyboard 4/4, modern and actual Chromium 101 compatibility 18/18 each, and native navigation 16/16 pass; 16 primary/focus screenshots were reviewed. UI-14 #15 + bounded LIB-01 #27 stay open for the user's live test, with UI-12 linkage. Physical Tecno acceptance and source/historical-result mapping remain unverified. The three background gates were recovered from completed results, not duplicated.

Hand off CTX-02's completed 12-task plan for separate repository-code authorization and Myfxbook's first-slice proposal for design/private-service review. Fresh complete-record Graphify checks retain all 310 nodes / 535 records; its two loops and 47 parallel extras are information. Recorded D5 timing failures remain unresolved. No tooling installation/code correction, Myfxbook account connection or republish belongs to this documentation handoff. Earlier preparation and release wording remain dated history.

## 2026-11-11 — NQ/Library local verification; CTX-02 plan; account-first steering

Implemented the approved Library label, source-labelled NT8 NQ mechanism sections, header deduplication and disclosure spacing/contrast. [Report](research/NQ-LIBRARY-2026-11-11.md) and [local proof](research/evidence/NQ-LIBRARY-2026-11-11.json) record browser/native/fixture/compatibility verification and exact unchanged trading data/parameters. Release and user acceptance remain separate gates.

Completed CTX-02's 12-task implementation plan with V01–V13 and distinct repository-code/global-installation authorizations. [Fresh plan health](research/evidence/CTX-02-plan-health-2026-11-11.json) records 310/535 native full-record retention and current D5 timing failures; no upgrade or implementation. Fresh here.now owner access succeeded after the earlier regional failure. The [new direct user request](research/ACCOUNT-FIRST-DIRECTION-2026-11-11.md) moves Myfxbook account/deployment linkage ahead of further Library/Overview; future in-site Python/OHLCV trade generation is planned separately.

## 2026-11-11 — written spec and first NQ/Library slice approved

Recorded all five answers in [approval evidence](research/evidence/REVIEW-APPROVALS-2026-11-11.json). CTX-02 proceeds to planning only. UI-14 + bounded LIB-01 with UI-12 linkage proceeds to exact-source NQ content/readability implementation; D-32 controls/data stay the baseline. Module order is confirmed and standalone market workspace deferred. Earlier review gates below are superseded for these scopes. Current NT8 profile already records 0.8 ATR target and one fixed contract; no parameter-value correction is needed.

## 2026-11-11 — CTX-02 shared continuity written design, awaiting review

Recorded the user's project-isolated global choice and high-level architecture approval in [CTX-02 #39](https://github.com/EricOsas/edgeos/issues/39), the [written spec](superpowers/specs/2026-11-11-project-isolated-shared-continuity-design.md), checkpoint and indexes. The current gate is written-spec user review, not installation or implementation planning. CTX-01 stays closed/user-verified and the separate product review remains pending.

The written design was pushed at `3bca964f623eee463ab37e13174c16b801a94e0a`; exact-source [Static checks 42983443536](https://github.com/EricOsas/edgeos/actions/runs/42983443536) passed. CTX-02 remains open with `status:awaiting-user-verification` for this written-spec gate.

[Fresh read-only health evidence](research/evidence/CTX-02-design-health-2026-11-11.json) passes every Context-mode doctor row and proves native Graphify query/path/impact retain 309 nodes / 535 full edge records with zero missing/unexpected records. Two source-reviewed self-loops and 47 distinct parallel same-endpoint extras are not observed native loss. Older warnings and acceptance history remain preserved. Existing reporting-code correction, current-source hash certification, extract/update round-trip and installed project isolation remain pending. No global config, plugin/helper code, runtime/trading data or graph bytes changed; no provider probes or publication.

The user subsequently requested immediate EdgeOS continuation and parallel delegation. The read-only subagent failed with the known cross-Azure-resource access error and was not retried. The main session recovered DISC-01's four decisions and first NQ/Library approval packet from canonical sources. No new wait-for-installation dependency is imposed on product review; separate runtime approval is still required.

## 2026-11-11 — CTX-01 fresh-chat user verification accepted

The user confirmed both bootstrap messages succeeded and recovered the expected six fields. [CTX-01 #38](https://github.com/EricOsas/edgeos/issues/38) is user verified; [sanitized acceptance record](research/evidence/CTX-01-user-verification-2026-11-11.json). Clarified that project continuity loads automatically and does not require exact opening or acceptance wording; the two-step bootstrap remains a tested AgentRouter fallback, while arbitrary wording is not systematically provider-tested. The current gate returns to DISC-01 review. This documentation-only handoff changes no runtime assets or trading data and performs no publication. Earlier pending-verification entries below are preserved delivery history, superseded by this user confirmation.

## 2026-11-11 — persistent project context awaiting user verification

Implemented [CTX-01 #38](https://github.com/EricOsas/edgeos/issues/38): tracked project-state/continuity instructions, bounded OpenCode live snapshot, project config/plugin, guarded local Graphify refresh and repository-local hook. Context-mode doctor and allowlisted retrieval pass. Graphify reports 309 nodes / 535 raw edges and zero model tokens; two self-loops and 47 directed same-endpoint collapses stay visible. Forced refresh failure restored the prior graph/health hashes exactly, and a live untracked-file probe refreshed dirty/clean state without restart. Runtime assets/data/calculations remain unchanged and no publication occurs for this tooling-only batch. Fresh-chat/user verification remains pending.

Fresh-chat diagnosis isolated AgentRouter `content-blocked`: bare `Resume EdgeOS` fails even in an empty workspace, and bare `Continue EdgeOS` can fail with full project context. Each instruction layer and the plugin succeeds independently; the full redundant adaptation-plan injection plus plugin crosses the provider boundary. The project now injects only state/protocol, retrieves the canonical plan through `AGENTS.md`/Context-mode, and uses a provider-tested two-step no-tool bootstrap.

Provider-safe bootstrap correction `39b510e` passed [exact-source Static checks run 42937909867](https://github.com/EricOsas/edgeos/actions/runs/42937909867). The remaining CTX-01 gate is user verification from a fresh chat.

## 2026-11-10 — authenticated evidence review and module scope

Added the [dated adaptation plan](research/ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md), the complete [175-image sanitized ledger](research/evidence/ROBOQUANT-IMAGE-LEDGER-2026-11-10.md), and updated research, architecture, integration and tracker records. Reconciled the separate Guides and enlarged authenticated-tour collections, template identities, duplicate/blank/stale captures, privacy and unobserved workflows. One exact-source NQ detail is specified before Overview, read-only Accounts, thesis-first AI and the three Chart surfaces.

The user-reported phone Library label, disclosure spacing, duplicated header asset and mechanism-first text are scoped to existing UI-14/LIB-01, with UI-12 linked for layout. No runtime change is included. DISC-01 remains open; LIB-01 remains Backlog pending user design review.

[D-32 reconciliation](research/evidence/D32-RELEASE-RECONCILIATION-2026-11-10.json) retains the saved `01M718HTKYFFD59QP5NMVT03X8`/`7fc80d4` owner/source/CI proof and saved 18/18 Chromium 101 plus 18/18 Chrome 150 matrices. All 26 public assets and root HTML freshly matched after focused retries. Fresh owner GET is region-blocked (403/NG), so exact current owner-version verification remains unavailable. Older D-31 current-release statements below are history; physical Tecno acceptance stays pending.

Used local Graphify AST with context-mode for ownership/evidence extraction; no external model job, backend, account connection, data upload, experiment, gated source export or publication. Documentation consistency and the existing non-deploying CI are the research gate.

**Preserved earlier record follows.** Its original observations, proposals and release evidence remain dated history.

2026-11-09 corrective implementation, verified live 2026-11-10: replace unsupported container-query sizing with the existing ResizeObserver pattern, preserve content-width thresholds/cascade, and add the missing trade-pane `vh` fallback. The user's latest corrections keep detail Close at the top right across modes and clear the selected strategy on a second activation, removing the separate reset control. Both actual browser engines pass 18/18 local and 18/18 live native DevTools cases; data/calculation/privacy/cache gates, exact-source CI and owner/public verification pass. Published at `01M718HTKYFFD59QP5NMVT03X8`, source `7fc80d4b360b3faf4c612ec0151edad01c5669e4`, verified against all 26 owner/public assets with 23 unchanged. Physical Tecno/user acceptance remains pending. [Evidence and limits](research/ANDROID9-CHROME101-COMPATIBILITY-2026-11-09.md).

Current production, 2026-11-09: **D-31 Published / Awaiting User Verification** at `01M70M93BEK4A2C5C68ZRXKMSH`, source `aafedb06d11db085c73d93bc0156a87a4fc77aae`; [exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/42660519526) and [release proof](research/evidence/RESPONSIVE-STRATEGY-DETAIL-release-2026-11-09.json). All 26 owner/public assets verified; 25 match byte-for-byte and full committed HTML matches after removing only five exact host metadata tags recorded for each URL. Direct Chrome DevTools passed 22 local and 22 live cases, plus live native keyboard and saved-period checks. The 18-case detailed local matrix, six native mouse/touch cases, data reconciliation and publisher gates passed. Original strategy aggregates and chart files remain unchanged. D-30 is the verified release base/history; its earlier current-release wording below is superseded. The next gate is user review, followed by outlining the logged-in RoboQuant read-only investigation.


## 2026-11-09 — phone navigation and density candidate published

The user superseded D-29's dedicated-phone rail/shift and pinned-only marker treatment while preserving its published release evidence. [D-30 contract](research/PHONE-NAV-DENSITY-2026-11-09.md): keep the MOBILE signal; classify PHONE after it when viewport width or physical screen shorter side is below `768px`; use Overview / Strategy Library / Builder / Portfolio / More in a bottom bar, with More alone opening a full-logo no-pin/no-shift overlay. Regular tablets retain adaptive rail and Desktop-site retains desktop sidebar. Builder is read-only Preview / Coming Soon; BUILD-01 remains Backlog.

UI-19 safe areas and UI-18 outside-chart dismissal are explicitly user verified; broader UI-18 remains Backlog. UI-14/UI-19/UI-05 are Published / Awaiting User Verification for the new navigation, two-column KPI/range/chart/monitor density and a `3px × 18px` 55%-opacity marker in pinned/unpinned rail states. UI-21 dynamic range/query semantics, Builder backend, calculations, datasets and trading logic remain unchanged/deferred.

Final local verification passed: browser matrix 30/30 after the full Strategy Library label, keyboard and drag-cleanup refinements; focused 280/320/narrow-desktop amount-fit rerun; private fixtures 2/2; D-30 legacy chart regressions 6/6; syntax, adaptive invariants, cloud coverage and publisher 28-case gates. Source `987a8d92e5d232cac94416b0c59a3f6601183af3` then passed [exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/42616944184) and published over D-29 base `01M6ZW5PA9ESRC2PSYZW1MS1XY` at `01M704D04PR1NNQ79M9FVAP21D`. [Proof](research/evidence/UI-14-19-phone-release-2026-11-09.json) records 24 owner-verified assets, 21 unchanged; public verification matched 23 assets and committed HTML after removing five exact injected metadata tags. The [live 30-case matrix](research/evidence/phone-navigation-live-2026-11-09/results.json) passed 30/30. The exceptional pinned-desktop canvas below `240px` uses one KPI column plus contained horizontal range scrolling; normal PHONE retains two columns and one range row.

## 2026-11-09 — adaptive-mobile candidate published

Published source `c60362123d3544611608ade04051ad1bbbff3dc7` after [exact-source CI success](https://github.com/EricOsas/edgeos/actions/runs/42597803168), at version `01M6ZW5PA9ESRC2PSYZW1MS1XY`. [Release proof](research/evidence/UI-14-19-mobile-release-2026-11-09.json) records owner verification of all 24 runtime assets, 21 unchanged; only HTML/CSS/JS changed. Final local gates passed: 28 adaptive cases, two fixture checks and six legacy chart cases. The final production browser matrix passed 28/28 with 0 failures; [live results and screenshots](research/evidence/mobile-adaptive-live-2026-11-09/results.json). The bounded UI-14/UI-19, UI-05, UI-18 and UI-20/rail-fit criteria are Awaiting User Verification; physical verification remains pending. Broader UI-18/UI-20 audits remain queued; calculations/data and accepted prior behavior remain unchanged. The former production `01M6ZNS3ZSDJHAY2BKCBT1DBT4` is the accepted baseline/history. [Review contract](research/MOBILE-ADAPTIVE-REVIEW-2026-11-09.md).

## 2026-11-09 — user acceptance and deferred pin focus outline

User confirmed all delivered UI-05/UI-07 changes at `01M6ZNS3ZSDJHAY2BKCBT1DBT4` except the pin-button keyboard focus outline clipped at the top after Enter activation. UI-07 is closed/user verified; UI-05 retains only this bounded defect. The user explicitly requests adding it to the next authorized batch, avoiding a standalone repair/release. [Acceptance and next-batch check](research/UI-05-07-CONTROL-FOLLOWUP-2026-11-09.md). This update changes project records and canonical issue status only; runtime and production are unchanged.

## 2026-11-09 — UI-05/UI-07 production verification

Published source `7bbe5a4` after exact-commit CI at `01M6ZNS3ZSDJHAY2BKCBT1DBT4`; [release proof](research/evidence/UI-05-07-controls-release-2026-11-09.json) verifies all 24 asset hashes/sizes/types, 21 unchanged. All 30 local and 30 production browser cases passed; native DevTools confirms both-theme resting/hover controls, pin/nav state and warning contrast. UI-04 is closed/user verified. UI-05/UI-07 await personal live acceptance; saved mobile scope remains unchanged. [Full follow-up](research/UI-05-07-CONTROL-FOLLOWUP-2026-11-09.md). Evidence-only commits do not publish another version.

## 2026-11-09 — accepted surfaces and bounded control/contrast follow-up

User accepted light page/card/sidebar surfaces, unpinned navigation and white dark logo lettering. UI-04 is user verified. [UI-05/UI-07 follow-up](research/UI-05-07-CONTROL-FOLLOWUP-2026-11-09.md) aligns grey resting selection/blue hover in both themes, distinguishes pin and pinned navigation, adds scoped option-group Left/Right selection and fixes warning title/supporting-text contrast. Baseline and first-attempt failures are retained; the final 12 local control cases and CI-equivalent static/safety/coverage gates pass. Sidebar/chart regression and publication evidence are recorded in the follow-up. Mobile scope remains available and queued.

## 2026-11-09 — mobile implementation scoping only

User requested mobile scoping after theme delivery and plans morning live verification. [Scope](research/MOBILE-IMPLEMENTATION-SCOPE-2026-11-09.md) recommends a reviewed UI-14/UI-19 batch, preserving accepted chart/sidebar semantics; UI-13 compatibility, UI-20 native scrollbar investigation and deferred UI-15 are tracked separately. [Chrome measurements](research/evidence/UI-14-19-mobile-scope-browser-2026-11-09.json) show clipped content at 390 px and 600 px pinned desktop, and Settings at the landscape viewport edge. Reconciled historical mobile-pin/1100 px/opener proposals with the authoritative adaptive direction; mode/persistence still need revised-prototype review. No runtime, data, issue status or production release changed.

## 2026-11-09 — chart acceptance and next theme batch

UI-04/UI-05 published source `0ac266b102da6048b8000e7b1c053771bba8b695` after [CI success](https://github.com/EricOsas/edgeos/actions/runs/42536210049), at version `01M6YRJY253650Y5W6ZKSY16E2`. [Release proof](research/evidence/UI-04-05-theme-release-2026-11-09.json) confirms all 24 assets and 22 unchanged files. The runtime patch changes only app CSS and its HTML cache reference: white light page, darker card/pinned surfaces, page-matching unpinned hover, readable grey/white-hover controls, visible light keyboard focus and white dark logo lettering. Selected-navigation color rules and all JavaScript/data/layout/motion remain unchanged. Thirty local and 30 production Chrome/CDP cases passed. Both issues await user verification; no further implementation or publication follows this evidence push.

The user confirmed “Fix approved & confirmed, proceed with the next batch.” UI-18's delivered Overview touch-scrubbing criterion is Closed / User Verified at `01M6YN00W1E9M7YK1SKT58VRCM`; [confirmation](research/evidence/UI-18-user-verification-2026-11-09.json). Its broader audit remains queued on the same issue. UI-04/UI-05 is the next authorized roadmap batch; [scope and checks](research/UI-04-05-THEME-REFINEMENT-2026-11-09.md). Accepted chart/sidebar implementation and data remain frozen.

## 2026-11-08 — TASK-02 physical acceptance and bounded UI-18 touch correction

UI-18 published source `992dd97ab2ab5738b4a8204af592af70d45de794` after [CI success](https://github.com/EricOsas/edgeos/actions/runs/42531074877), at version `01M6YN00W1E9M7YK1SKT58VRCM`. [Release proof](research/evidence/UI-18-equity-touch-release-2026-11-08.json) confirms all 24 runtime assets and 21 unchanged assets. Six local and six production Chrome/CDP cases passed, including continuous touch, retained release, cancel, tap, mouse hover, keyboard range selection, scroll and chart-data/pixel invariants. [Live evidence](research/evidence/UI-18-equity-touch-live-2026-11-08.json). UI-18 remains open awaiting physical Android user verification; broader audit stays queued. Final private evidence/docs push does not republish.

User physically accepted the full sidebar refinement at `01M6YFCEE7VJ5TQ6EX00DYE41W`; TASK-02 is closed/user verified with [confirmation](research/evidence/TASK-02-user-verification-2026-11-08.json). Sidebar code remains unchanged.

UI-18 owns Overview touch scrubbing separately. The custom canvas now selects on primary touch-down using plotted horizontal bounds, captures continuous movement, retains the final marker/details, and ends on up/cancel/capture loss. Existing mouse mapping/formatting is preserved; touch compatibility mouse events are ignored. Canvas-only `pan-y pinch-zoom` preserves native vertical scrolling. The original touch-down defect was reproduced before code changes; all six local Chrome/native-CDP cases passed across three layouts and both themes, including pixel/value/tick/peak invariants and three vertical-scroll locations. [Report](research/UI-18-EQUITY-TOUCH-2026-11-08.md). Physical chart verification remains pending.

## 2026-11-08 — sidebar refinement after production testing

Published source `9f06d519af8adc4d2365c044a2ff683e928c1fdf` after [CI success](https://github.com/EricOsas/edgeos/actions/runs/42522824335), at `01M6YFCEE7VJ5TQ6EX00DYE41W`. The exact 24-asset commit package and fresh prior owner manifest passed; publisher finalization and independent owner readback matched all 24 assets. Twenty-one assets remain unchanged. [Release proof](research/evidence/TASK-02-sidebar-refinement-release-2026-11-08.json). TASK-02 remains Awaiting User Verification.

All 12 live Chrome interaction cases and both-theme live native DevTools motion passed. Public byte checks match 23 original files; served HTML preserves the original markup with here.now's social-preview metadata inserted. A native touch-delivery timing failure led to a two-frame test wait, followed by a successful full live rerun; app bytes were unchanged. Initial hash/probe failures and physical-device limits are preserved in the follow-up report.

The later TASK-02 directive reduces dwell to 500 ms, opens empty-space touch on pointerup, corrects inherited logo-link spacing and reveals the measured wordmark during edge dragging. Full-width drag now holds the overlay open until mouse re-entry then exit; outside press and Escape still dismiss. Twelve updated local interaction cases and native DevTools motion in both themes pass. Physical Android verification remains separate; prior failed attempts are preserved in the [follow-up report](research/TASK-02-INTERACTION-FOLLOWUP-2026-11-08.md).

The approved first follow-up `8263aa3` was published at `01M6Y9871W5RXNK227XRPYKR7N`, with all 24 owner-manifest hashes verified and 21 unchanged assets. The latest directive authorizes the bounded refinement release after exact-commit CI and deployment safeguards, superseding the historical approval-pending statement below. TASK-02 remains open awaiting user verification; DEP-01 is accepted and closed.

Git history records source changes; Issues record acceptance. This chronology does not confer user verification.

## 2026-11-08 — intentional hover and shared draggable sidebar

Implemented the latest TASK-02 interaction request: two-second mouse dwell with cancellation, direct item taps, Overview logo link, empty-space opening and continuous mouse/touch edge dragging. The same compact rail serves all viewport modes; redundant drawer removed. Pinning follows drag width and closing persists an unpinned state. Existing logo motion, reduced motion and numeric/trading data are preserved. Cache versions match the changed runtime bytes.

All 12 local interaction cases passed across desktop, mobile Desktop-site layout and narrow mobile, both themes and reduced motion, including pinned drag and keyboard navigation. Native Chrome DevTools hover/frame captures also passed in both themes at 1280 × 850. [Matrix evidence](research/evidence/TASK-02-sidebar-interactions-2026-11-08.json) and [native frames](research/evidence/TASK-02-sidebar-native-2026-11-08.json) distinguish local checks from physical-device acceptance. Publisher and cloud gates remain release requirements.

Read final user directives in the prior continuation: earlier TASK-02 Android dismissal and DEP-01 were explicitly accepted. DEP-01 is user verified; TASK-02 is awaiting verification for this new follow-up. Earlier pending statements remain historical. New publication awaits approval under the existing commit-scoped release authorization. [Follow-up report](research/TASK-02-INTERACTION-FOLLOWUP-2026-11-08.md).

## 2026-11-07 — handoff review batch: logo and market-data contract

Continued TASK-02 transcript history and applied the latest revised product directive plus subsequent upload/storage clarifications. Current batch ends for review; revised prototype, theme pair, uploader, bridge runtime and engine remain separate queued tasks.

TASK-02 candidate fixes compact `eos` collapse anchoring by extending existing touch container behavior to all rails and removing badge auto-centering. Wordmark remains at x=12px until actual panel closure; compact badge settles at x=10px. CSS cache hash `f3aed4dd752f`; app state/data/engines unchanged. Fresh native Chrome hover/pin/unpin/leave passes both root themes at 1440×1000. Trusted hover events have zero buttons held. Prior reduced-motion/touch-emulation proof remains; physical Android and user acceptance pending. [Native proof](research/evidence/TASK-02-logo-collapse-native.json) retains a direct-theme test setup failure and its chart-cache refresh correction; earlier timing failures also remain.

Architecture/decisions/backlog now require research without accounts, independent strategy overlays, separate strict forward comparison, completed-trade strategy/Library curves, daily Overview changes, five Library detail tabs, adaptive mobile sidebar and NGN. Old review prototype and drawer/account-first proposals are explicitly historical. UI-22 waits for implemented, user-verified Library redesign. UI-04/UI-05 retain queued light-sidebar/highlight and white dark-logo changes.

[DATA-02 #37](https://github.com/EricOsas/edgeos/issues/37) records one active broker/source per platform/instrument interval. Later uploads replace exact dates, preserve outside coverage, extend timelines and retain run snapshots. Broker segments appear in Settings/charts/reports. OHLC first; later ticks and derived OHLC share provenance, and tests select available type.

[GitHub bridge specification](research/GITHUB-DATA-BRIDGE.md) checks official limits: free LFS includes 10 GiB storage and download quota; Release assets are under 2 GiB, at most 1,000/release, with no stated total release-size/bandwidth limit. Proposed private Release assets plus small Git manifests through an authenticated bridge. Current Here.now Drive live usage: one empty Drive, 10 GiB ceiling. No dataset upload, Release, bridge host, credential or paid capacity created.

[Data Settings/source register](research/DATA-SETTINGS-AND-UPLOADS.md), core records and canonical issues updated. Source availability/format checks are separate from full validation. No issue closed, no production deployment and no next implementation task started.

Direct local inventory found NQ/GC/ES/YM minute `.ncd` histories in NT8 and XAUUSD/USTEC/US500/US30 `.hcc` histories in `ICMarketsSC-Demo`. NQ/GC filenames span 2009-12-28–2026-10-30; ES through 2026-09-16; YM 2025-01-01–2026-08-28. Measured native subset: 1,189,953,834 bytes. Known XAUUSD M1 CSV header/tail inspected; nearby Venom event log excluded. Archive members listed without extraction. Initial `.ntd` filter corrected to actual `.ncd`; no native-format decoder or full quality claim.

Verification: five JavaScript syntax gates, isolated publisher success/upload-failure/missing-base self-check and one tracked Python AST parse passed without engine execution. Relative record links resolve; preserved directive bytes match supplied attachments. Runtime diff is limited to CSS/cache reference/existing transition checks; `js/app.js`, research data and generator stay unchanged. Exact commit/CI identities are recorded in canonical issue delivery history after push.

TASK-02 source/evidence commit: `8c7bf026fb48a30d4b48d14be866b599d2fd055f`. Documentation/storage specification is a separate commit for review. Git attributes preserve both pasted directives byte-for-byte, including source CRLF; staged whitespace checks pass.

## 2026-11-06 — consolidation/research pass

GOV-01 establishes nine core documents, preserved master requirements, material inventory, canonical issue/backlog mapping, actual/proposed architecture boundaries and safe non-deploying CI. Prior architecture/deployment proposals are retained with supersession notices. DISC-01 follows governance and stops at research/design proposals.

No trading data/calculations, engines, execution logic or production UI are changed in this pass. No production deployment or second here.now site is authorized. New commit/check identities belong in final pass report after actual execution.

## 2026-11-07 work log — scoped fixes and queued theme additions

UI-01 and UI-02 are Awaiting User Verification. Candidate `c73796e0e19e182bf772aab50650180cac113048` removes viewport-dependent peak suppression and delayed sidebar palette transitions. Recorded checks retain all 409 strict record highs and show zero palette mismatches in both themes, including the visible chart. Candidate is pushed; production remains unchanged. Existing missing focus outline stays queued in UI-05.

Latest user additions are scheduled in UI-04/UI-05: light page brighter than cards; pinned sidebar darker than page; collapsed/unpinned and hover-expanded sidebar backgrounds match page; selected navigation highlight uses one constant color across these states. Dark compact `eos` and expanded `os` lettering must be white, with light logo colors unchanged. These requests are queued separately from the current two-issue patch and must appear in the finished fix report.

UI-22 (#36) records the requested QuantLab-style initial equity-curve reveal across every chart surface. Reference timing and reduced-motion/no-replay checks precede implementation. No curve reveal is implemented in this pass.

TASK-02 physical Android Chrome touch-dismissal acceptance remains pending. No issue is closed by this work log.

Research delivery: four reference/architecture documents, feature matrix, local Monitor/mobile alternatives and six 375/768/1440 screenshots in both themes. Prototype scope/empty-state assertions, keyboard selection, reduced motion and console checks passed. Four prototype-only dark tokens align with accepted page/card contrast; no production palette changed. Vela Workspaces and Journal signup preview observed; real journal/broker workflows and RoboQuant protected app context remain unverified. QuantLab reveal measured over 210 frames: 1.4s line draw, 0.1s delay, later area fade; UI-22 remains queued. [Detailed cumulative report](research/CONSOLIDATION-AND-FIX-REPORT.md) distinguishes delivered work, proposals, access limits and new theme schedule.

## TASK-02 corrective releases — historical record

Latest release: `74bb8fb321015500c29ce942f305cde496981fdc` (`fix: start touch sidebar collapse on pointer input`), production version `01M6REW6B7WSZ9CKZV7RC7QTRJ`. Prior corrective chain: `c5bf753`, `5e29aeb`, `691ea70`, `a0887cc`. Original follow-up compared `e2b8aaf` and `23af875`; no blanket revert was authorized.

User accepted desktop hover/pin/unpin, mobile browser Desktop-site mouse hover and pinned expanded logos. Later chart-axis/grid correction and Android touch-dismissal candidates received browser checks. Latest touch emulation recorded collapse onset at 30.7 ms light / 23.5 ms dark. Physical Android Chrome touch-dismissal acceptance remains pending; TASK-02 stays Awaiting User Verification.

Original concerns included absent PC motion, reduced-motion override investigation, pinned compact-logo selectors, chart redraw timing, mobile touch dismissal causing early EOS/control changes and delayed collapse. These are preserved in [TASK-02 history](requirements/TASK-02-HISTORY.md) and indexed local evidence/report paths. Do not erase earlier failed attempts or mark accepted sub-behaviors as proof of the remaining physical-device result.

Task 2 also added design-source priority, learned personal design-guide guidance, verified real design MCP references, restored browser capability and established single-site publication knowledge. These preparatory additions did not authorize chart/sidebar redesign, a framework migration or the deferred UI backlog.

## 2026-11-07 — authorized cloud coverage and reviewed-fix release

Latest user authorization permits reviewed TASK-02/UI-01/UI-02 publication only to `keen-mango-7h4k`, superseding the earlier consolidation/research restriction for this batch. Release rules, roadmap and decisions now agree; queued theme, Library, bridge, upload and engine work remain separate review tasks.

Added the 19 existing chart PNGs to Git without regeneration. Archived 120 local site records (6,943,180 bytes): 119 verbatim and one credential-redacted file. Archive includes previous reports/browser evidence, design model, user directives and seven RoboQuant references. Cloud checksum/tracking check now runs in CI; original local files remain unchanged.

Publisher enforces exact core/chart assets, rejects unsafe paths/symbolic links, verifies current base and unchanged-file hashes, refuses access changes/credential redirects, validates unique complete upload targets and requires exact owner version/manifest readback. Red fixture reproduced accidental publication of an unexpected file; all 28 safety cases now pass. Production release and live evidence are recorded after actual execution; fixes stay Awaiting User Verification.

Packaging check found Git had normalized the existing dataset's CRLF and the JavaScript cache token still named the old build. Dataset attributes now preserve original production bytes; no values/content changed. Updated only the JS cache reference to `12d53bfa47a9`. Cloud check now rejects stale CSS/JS hash tokens; its pre-fix run failed on the old JS token.

## 2026-11-07 — published release and explicit acceptance

Source `311a95711987082e154ce655fcb7418ba4fc6696` passed [CI](https://github.com/EricOsas/edgeos/actions/runs/42386247154) and published only to existing `keen-mango-7h4k`, version `01M6VA4ND2T2G32S8TWSGA26T6`. Owner readback exactly matches all 24 assets; 21 unchanged. Access/expiry/folder settings remain intact. [Proof](research/evidence/DEP-01-live-release-2026-11-07.json) records full manifest and browser limits.

User confirmed: “The mobile desktop mode logo compress animation is fixed now”; “The new equity high dots are fixed too now.” User selected Theme sync and replied “Reviewed, confirmed fixed.” UI-01/UI-02 are user verified and closed. TASK-02's logo sub-behavior is accepted, but physical Android Chrome touch-dismissal remains unverified; issue #2 is reopened/awaiting user verification. No extra hardware/input claims are added.

User appointed the linked ChatGPT session as batch coordinator, then replaced direct browser messaging with manual report/response relay. Complete signed reports here after each batch and read the full forwarded response before the next scoped task; human user performs live acceptance. New live automation encountered Chrome DNS and CUA timeouts; current acceptance comes directly from user. No bridge, uploader, Library, engine or queued theme implementation started in this batch.

## 2026-11-07 — final release evidence and coordination sync

Reviewed-fix publication is delivered: source `311a95711987082e154ce655fcb7418ba4fc6696`, production version `01M6VA4ND2T2G32S8TWSGA26T6`, [CI completed successfully](https://github.com/EricOsas/edgeos/actions/runs/42386247154). Owner API records publication at `2026-11-07T15:31:05.294Z` via `currentVersionCreatedAt` / `publish-finalize`. Existing 24-file owner manifest matches source paths, SHA-256, sizes and content types; saved pre-release live hashes confirm 21 unchanged assets and three uploads (`index.html`, `css/app.css`, `js/app.js`). [Release evidence](research/evidence/DEP-01-live-release-2026-11-07.json) is now included in this coordination commit.

Dataset bytes are identical to the saved live baseline: SHA-256 `08702cd474613a831b10ffd39c272e96fb59b53aa1f8b8ca5b5d0d207ac4656a`, 2,673,663 bytes. The older Git blob used LF while live data used CRLF; byte integrity is established against the archived live manifest, with normalized text equality checked separately. No runtime or data files changed in this batch.

Cloud coverage remains 120 records / 6,943,180 bytes: 119 verbatim, one redacted (`site/Here API.txt`). Every cloud checksum and all 120 original-source hashes match; original local files are unchanged. Review covered 91 text records, three decompressed traces and 26 PNG files for text metadata. No credential/authentication candidates were detected; the removed Here API token was absent from archive payloads. Private archives remain outside the 24-file public runtime.

Mobile Desktop-mode logo compression, equity-high dots and theme synchronization are accepted. UI-01/UI-02 stay closed/user-verified; TASK-02 stays open/awaiting physical Android Chrome touch-dismissal acceptance. DEP-01 is delivered/open/awaiting user acceptance of deployment work. Automated live Chrome checks remain limited by DNS and CUA connection failures; no fresh automated motion pass is claimed.

Canonical instructions, backlog, roadmap, decisions, release report and signed batch report now use these acceptance boundaries and manual relay. This batch is documentation, evidence, integrity checks and GitHub coordination only: no here.now publication, site creation or queued UI/data implementation.
