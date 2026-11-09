# Phone navigation and density contract — 2026-11-09

Status: **Published / Awaiting User Verification** for UI-14/UI-19/UI-05 at `01M704D04PR1NNQ79M9FVAP21D`, source `987a8d92e5d232cac94416b0c59a3f6601183af3`, after [exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/42616944184). [Owner proof](evidence/UI-14-19-phone-release-2026-11-09.json) verifies 24 assets, 21 unchanged; public verification matched 23 assets and the committed HTML after removing only five exact here.now metadata tags recorded in the proof. The [live 30-case matrix](evidence/phone-navigation-live-2026-11-09/results.json) passed 30/30. D-29 `01M6ZW5PA9ESRC2PSYZW1MS1XY` is rollback/history.

## Presentation classification

Keep the existing MOBILE presentation signal unchanged. Only after that signal selects mobile presentation:

- **PHONE** when viewport width is below `768px` **or** the physical device screen's shorter side is below `768px`.
- A landscape phone remains PHONE because its shorter screen side remains below `768px`.
- A split-view tablet below `768px` viewport width uses PHONE navigation.
- A regular tablet retains the adaptive rail only when its shorter screen side is at least `768px` and its viewport width is at least `768px`.
- Desktop and Chrome Desktop-site retain the desktop sidebar, pin, hover and drag contract; compact content does not reclassify them as mobile.

## PHONE navigation

- Remove the collapsed rail. Use one five-item bottom bar: **Overview**, **Strategy Library**, **Builder**, **Portfolio**, **More**.
- The first four items navigate directly. **More is the only opener** for the full-logo overlay sidebar.
- The overlay never pins and never shifts page content. Its width is `min(280px, 75vw)`, retaining at least one quarter of the page.
- Dragging closes the overlay continuously and can reverse before release. Outside press/touch, empty overlay space, Escape and destination selection dismiss it.
- Preserve the existing shared route/state owner, cancellation rules, reduced motion, focus visibility, safe-area padding and native page/chart scrolling. Do not add a competing gesture owner.
- Builder opens a clearly labelled read-only **Preview / Coming Soon** page. This is approved navigation presentation only; BUILD-01 remains Backlog and no builder backend, generation or engine work begins.

## Tablet, desktop and marker behavior

- Regular tablets retain the published adaptive unpinned rail. Desktop-site and ordinary desktop retain the desktop sidebar and compact responsive content.
- Keep the selection marker's `3px × 18px` centered pill geometry. Show it in pinned and unpinned rail states at `55%` opacity so selection persists without dominating the rail.
- Preserve the complete pin-button focus outline where pinning exists. PHONE exposes no pin control.

## Content density

- Use two KPI columns per row on PHONE.
- Keep the time-range control on one horizontal row with compact labels: `All`, `1Y`, `1Q`, `1M`, `1W`, `1D`.
- Measure the Y-axis label requirement and reserve only the needed margin. Render non-overlapping readable X-axis dates, enlarge the plot and reduce unused chart margins.
- Tighten Strategy and Trades columns without hiding values or inventing horizontal page clipping. Contain genuinely wide table overflow natively.
- Only exceptional pinned-desktop remaining content below `240px` may fall back to one KPI column and a contained horizontal range scroller. This exception never reclassifies the device and does not alter PHONE's two-column, single-row contract.
- Do not change chart calculations, datasets, range/query semantics, values, peak identities or trading logic.

## Acceptance and deferred ownership

- The user explicitly accepts UI-19's delivered safe-area/browser-viewport behavior.
- The user explicitly verifies UI-18's delivered outside-chart tooltip/marker dismissal; its broader interaction audit remains Backlog.
- UI-14 owns PHONE navigation and mode compatibility. UI-19 owns this bounded density/content-fit follow-up. UI-05 owns the shared quieter marker.
- UI-21 remains Backlog for the future dynamic time-range/data-scope/query redesign and matching trades. BUILD-01 remains Backlog for approved-spec code generation and native validation.
- D-29 and its 28/28 evidence remain historical baseline proof. D-30 publication proof and the passing live 30-case matrix do not establish physical user verification.

## Pre-release verification

- [Local phone/navigation evidence](evidence/phone-navigation-local-2026-11-09/) records the final local 30/30 browser matrix across 15 profiles and both themes after the full visible Strategy Library label, keyboard and Escape-during-drag refinements. Focused 280/320/narrow-desktop coverage confirms one-line KPI amounts after the responsive font/nowrap correction.
- [Private fixtures](evidence/phone-navigation-fixtures-2026-11-09/results.json) passed 2/2 for inset, rotation, keyboard-height and marker specimens; this is not physical-device proof.
- [D-30 legacy chart regressions](evidence/phone-navigation-legacy-chart-2026-11-09/results.json) passed 6/6 using installed Chrome/native DevTools Protocol input; the restored D-29 evidence remains separate.
- JavaScript syntax, adaptive source invariants, cloud coverage/cache versions and all 28 isolated publisher-safety cases pass locally.
- Exact-commit CI, production publication and owner/public asset readback pass. The live D-30 result is 30/30 passing; physical user verification remains pending.
