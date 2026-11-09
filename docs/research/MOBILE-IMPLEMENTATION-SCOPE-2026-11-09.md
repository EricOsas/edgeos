# Mobile implementation scope — 2026-11-09

Published D-29 reconciliation: the bounded UI-14/UI-19 implementation, two UI-05 carry-overs and bounded UI-18/UI-20 criteria were published at `01M6ZW5PA9ESRC2PSYZW1MS1XY`, runtime source `c60362123d3544611608ade04051ad1bbbff3dc7`, after [exact-source CI success](https://github.com/EricOsas/edgeos/actions/runs/42597803168). [Owner proof](evidence/UI-14-19-mobile-release-2026-11-09.json) verified 24 assets, 21 unchanged; only HTML/CSS/JS changed. Final local 28 adaptive + two fixture + six legacy chart cases and the production browser matrix passed 28/28 with 0 failures, with [results and screenshots](evidence/mobile-adaptive-live-2026-11-09/results.json). At publication, physical user verification remained pending. [Old review contract](MOBILE-ADAPTIVE-REVIEW-2026-11-09.md). The original scoping context and accepted `01M6ZNS3ZSDJHAY2BKCBT1DBT4` baseline remain preserved as history.

Current superseding release: [D-30](../DECISIONS.md) and the [phone navigation/density contract](PHONE-NAV-DENSITY-2026-11-09.md) are Published / Awaiting User Verification at `01M704D04PR1NNQ79M9FVAP21D`, source `987a8d92e5d232cac94416b0c59a3f6601183af3`, after [exact-source CI](https://github.com/EricOsas/edgeos/actions/runs/42616944184). [Owner proof](evidence/UI-14-19-phone-release-2026-11-09.json) verifies 24 assets, 21 unchanged; public verification matched 23 assets and normalized only five recorded injected metadata tags from HTML. The [live 30-case matrix](evidence/phone-navigation-live-2026-11-09/results.json) passed 30/30. D-29 is baseline/rollback history.

Final local evidence: [browser matrix](evidence/phone-navigation-local-2026-11-09/), [private fixtures](evidence/phone-navigation-fixtures-2026-11-09/results.json) and [D-30 legacy chart regressions](evidence/phone-navigation-legacy-chart-2026-11-09/results.json) record 30/30, 2/2 and 6/6 results after the visible-label/keyboard refinements. Focused 280/320/narrow-desktop amount-fit and all static/publisher gates also pass. Exact-source CI and release proof now pass; live and physical-device proof remain separate.

## Existing behavior and measured gaps

Production has one shared 55→220 px rail, routes and data model. TASK-02 already supplies intentional 500 ms mouse hover, direct first-touch destinations, Overview logo navigation, empty-space touch expansion, dynamic edge dragging, cancellation, outside/Escape dismissal, width-based logos and the full-drag mouse re-entry hold. UI-18's user-verified equity scrubbing retains details after release and permits native vertical scrolling/pinch zoom. The active bounded addition uses the same listener owner: a later outside touch dismisses tooltip and marker, while an inside tap still selects. Reuse these owners; do not create a second navigation controller or change their accepted input semantics.

[Chrome DevTools observations](evidence/UI-14-19-mobile-scope-browser-2026-11-09.json) distinguish actual browser measurements from device assumptions:

| Observed layout | Measurement | Implication |
|---|---|---|
| 390×850 phone emulation, compact rail | Content client width 335 px, scroll width 417 px, horizontal overflow hidden. Overview card reaches x=472.45 and equity/range controls x=452.45 in a 390 px viewport. | Content is clipped; checking only document scroll width would miss it. Card, header/range and chart sizing need to follow remaining content width. |
| 850×390 landscape emulation | Main content fits horizontally. Settings ends at y=389.98; rail scroll height 414 px exceeds its 390 px client height. | Verify Settings and edge controls against real browser/OS bottom areas; native rail scrolling must remain usable. |
| 600×850 narrow desktop, pinned rail | Content client width 380 px, scroll width 466 px; Overview card reaches x=686.16. | The same content-fit problem also needs desktop compatibility checks under UI-13. |

The source uses `100vh`, lacks runtime safe-area handling and bases responsive rules on viewport width rather than remaining content width. Non-wrapping range controls and intrinsic grid/card sizes are the likely owners of clipping. Later detail-grid rules also override intended stacking at some intermediate widths. Relevant entry points: [shell/rail CSS](../../css/app.css), [shared state/input handlers](../../js/app.js), and [viewport/table markup](../../index.html). These observations do not prove Android toolbar, iPhone notch, virtual-keyboard or physical gesture behavior.

## Navigation authority and review decisions

[Decision D-15](../DECISIONS.md) and the [revised directive, adaptive mobile section](../requirements/REVISED-PRODUCT-ARCHITECTURE-2026-11-07.md) selected an adaptive sidebar. D-29 implemented that direction and remains published evidence. D-30 now supersedes only the PHONE rail/shift and pinned-only marker clauses. The old drawer/account-first [review prototype](../prototypes/review.html) remains historical.

Keep the existing MOBILE signal unchanged. After it selects mobile presentation, PHONE applies when viewport width is below `768px` or physical screen shorter side is below `768px`. This keeps landscape phones in PHONE and sends split-view tablets below `768px` to PHONE; regular tablets retain adaptive rail only when both shorter side and viewport width are at least `768px`. Desktop and browser Desktop-site retain desktop pin/hover/drag behavior regardless of compact content width.

PHONE has no rail, pin or content shift. Its bottom bar is Overview / Strategy Library / Builder / Portfolio / More; More is the only opener for a full-logo overlay of `min(280px, 75vw)`, retaining at least one quarter of the page. The overlay uses the existing navigation/input owner for continuous drag close and reversal; outside/empty press, Escape and destination selection dismiss it. Builder is a read-only Preview / Coming Soon with no backend; BUILD-01 remains Backlog. Tablets keep the adaptive rail. Preserve attached-mouse behavior, 980px Desktop-site, narrow desktop and native page/chart scrolling.

## Proposed implementation sequence

| Stage | Existing owner | Bounded result and entry gate |
|---|---|---|
| PHONE navigation implementation and contract | UI-14, linked DISC-01 | Implement the D-30 bottom bar/More overlay on current routes/data. No tablet/Desktop-site regression, second state owner or second site. |
| Density and viewport follow-up | UI-14 + UI-19 | Preserve accepted safe areas; fit two KPI columns, single-row compact ranges, measured axes/plot margins and tighter Strategy/Trades columns. Reuse shared state, renderer and native scrolling. |
| Desktop compatibility | UI-13 | Include narrow pinned desktop in the first batch's regression gate; complete remaining desktop/detail-grid work as its own bounded follow-up if needed. Preserve desktop and Desktop-site pin/hover behavior. |
| Bounded scrollbar/rail-fit correction | UI-20 | Hide forced WebKit scrollbar buttons that appear as fake doubles; retain native tracks/thumbs, use a `6px` rail track and align collapsed `34px` links with the logo while excluding active drag. Broader Android/Desktop-site scrollbar investigation remains queued. |
| Pull-to-refresh | UI-15 | Defer until scroll ownership and chart/sidebar gestures are stable. Investigate browser-native behavior first; no generator/engine invocation or custom gesture competing with chart scrub. |

Prefer existing CSS grid/flex ownership and shrinkable tracks/cards. Keep the range control in one row with `All/1Y/1Q/1M/1W/1D`; keep wide table overflow inside labelled, keyboard-reachable native regions. Preserve the accepted `dvh`/safe-area/visual-viewport behavior. Do not add global `preventDefault`, zoom restrictions, framework/dependency changes or a parallel router.

## Acceptance and evidence plan

Test representative 320/375/390/430 px phones, tablet portrait/landscape, 980 px Chrome Desktop-site and narrow 600/768/1024 px pinned desktop; include a normal wide desktop reference. Use both themes, reduced motion, keyboard focus and an attached-mouse scenario. Exact layout thresholds are prototype outcomes, not assumed from the old 1100 px proposal.

- Card/plot/header/range bounds stay inside the actual content clip area across PHONE, tablet rail, Desktop-site and resize. PHONE shows two KPI columns, one horizontal range row, readable non-overlapping X dates, measured Y-axis margin, a larger plot with less waste and tighter Strategy/Trades columns. Only exceptional pinned-desktop remaining content below `240px` may use one KPI column and a contained horizontal range scroller. Confine other necessary horizontal overflow to tables.
- Settings and navigation controls remain visible/reachable with browser bars, OS navigation, safe areas and the on-screen keyboard. Preserve the user-accepted safe-area behavior; new navigation/density still requires focused browser and user verification.
- All accepted sidebar and chart interactions pass, including direct touch navigation, Overview logo action, 500 ms mouse dwell, drag/cancel, full-drag re-entry hold, retained scrub details and vertical scrolling around/through the plot.
- The authorized PHONE contract has no rail/pin/shift. More alone opens the full-logo overlay; drag close/reverse, outside/empty/Escape/destination dismissal work. Tablets retain adaptive rail; Desktop and Chrome Desktop-site retain desktop sidebar/pin preferences. Keep the candidate Awaiting User Verification after release.
- Equity values, date/range semantics, peak identities, calculation code and all source data remain unchanged. Canvas bitmap/cache width follows its actual container after responsive changes; no missing or invented markers.
- Before any later release: focused native-browser proof, full exact-commit CI, reviewed runtime manifest, fresh owner base/readback, existing production URL only, retained live evidence and Awaiting User Verification status.

Production is the D-30 release above. UI-14/UI-19/UI-05 are Published / Awaiting User Verification; live 30-case verification passed 30/30. UI-19 safe areas and UI-18 outside-chart dismissal are User Verified; broader UI-18/UI-20 audits remain queued. UI-21 dynamic range/query work, BUILD-01 backend, UI-15, Library redesign, bridge, uploads, engines and another site remain excluded.
