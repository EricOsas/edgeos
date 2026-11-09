# Mobile implementation scope — 2026-11-09

This is scoping only, requested after UI-04/UI-05 publication. The user plans to live-verify the theme work in the morning. Production remains `01M6YRJY253650Y5W6ZKSY16E2`, runtime source `0ac266b102da6048b8000e7b1c053771bba8b695`; UI-04/UI-05 remain Awaiting User Verification. No mobile runtime change or publication is authorized by this scoping work.

## Existing behavior and measured gaps

Production has one shared 55→220 px rail, routes and data model. TASK-02 already supplies intentional 500 ms mouse hover, direct first-touch destinations, Overview logo navigation, empty-space touch expansion, dynamic edge dragging, cancellation, outside/Escape dismissal, width-based logos and the full-drag mouse re-entry hold. UI-18's user-verified equity scrubbing retains details after release and permits native vertical scrolling/pinch zoom. Reuse these owners; do not create a second navigation controller or change their accepted input semantics.

[Chrome DevTools observations](evidence/UI-14-19-mobile-scope-browser-2026-11-09.json) distinguish actual browser measurements from device assumptions:

| Observed layout | Measurement | Implication |
|---|---|---|
| 390×850 phone emulation, compact rail | Content client width 335 px, scroll width 417 px, horizontal overflow hidden. Overview card reaches x=472.45 and equity/range controls x=452.45 in a 390 px viewport. | Content is clipped; checking only document scroll width would miss it. Card, header/range and chart sizing need to follow remaining content width. |
| 850×390 landscape emulation | Main content fits horizontally. Settings ends at y=389.98; rail scroll height 414 px exceeds its 390 px client height. | Verify Settings and edge controls against real browser/OS bottom areas; native rail scrolling must remain usable. |
| 600×850 narrow desktop, pinned rail | Content client width 380 px, scroll width 466 px; Overview card reaches x=686.16. | The same content-fit problem also needs desktop compatibility checks under UI-13. |

The source uses `100vh`, lacks runtime safe-area handling and bases responsive rules on viewport width rather than remaining content width. Non-wrapping range controls and intrinsic grid/card sizes are the likely owners of clipping. Later detail-grid rules also override intended stacking at some intermediate widths. Relevant entry points: [shell/rail CSS](../../css/app.css), [shared state/input handlers](../../js/app.js), and [viewport/table markup](../../index.html). These observations do not prove Android toolbar, iPhone notch, virtual-keyboard or physical gesture behavior.

## Navigation authority and review decisions

[Decision D-15](../DECISIONS.md) and the [revised directive, adaptive mobile section](../requirements/REVISED-PRODUCT-ARCHITECTURE-2026-11-07.md) select an adaptive sidebar. The old drawer/account-first [review prototype](../prototypes/review.html) is historical. Its approval cannot stand in for a revised mobile prototype.

Dedicated mobile is specified as permanently unpinned, with no mobile pin toggle: collapsed rail by default, temporary overlay at narrow touch widths, temporary content shift while expanded at wider mobile/tablet widths, and collapse after narrow destination selection. Desktop and browser Desktop-site pin behavior must remain intact. The November 7 [adaptive document](MOBILE-ADAPTIVE-SIDEBAR.md) contains unapproved wide-pin, saved-preference, separate-opener and 1100 px threshold proposals. A universal 1100 px pin cutoff would alter the existing Desktop-site behavior exercised at 980 px in Chrome/CDP tests; preserve the user-accepted pin semantics. Continuous edge dragging is already implemented, rather than a future swipe feature.

The revised prototype must resolve how dedicated mobile presentation is distinguished from desktop/Chrome Desktop-site presentation on touch devices and tablets. Touch capability alone cannot determine this; an attached mouse must retain mouse hover behavior. Wider-mobile persistence remains an explicit open decision in the directive. Preserve desktop preferences without inventing mobile persistence. Keep the latest accepted opening routes—mouse hover, edge dragging and empty-space tapping—and do not introduce another opener without reviewed scope.

## Proposed implementation sequence

| Stage | Existing owner | Bounded result and entry gate |
|---|---|---|
| Revised mobile prototype and contract | UI-14, linked DISC-01 | Show the selected adaptive direction on current pages/data. Review narrow/wide temporary expansion, mode distinction, dismissal, reachability and persistence policy before implementation. No drawer replacement, Monitor/Library redesign or second site. |
| First proposed production batch | UI-14 + UI-19 | After current theme acceptance and prototype review: content fits the remaining width; browser-safe height/background/insets; reachable rail/Settings; approved dedicated-mobile expansion/dismissal. Reuse shared state, renderer, native scrolling and accepted gestures. |
| Desktop compatibility | UI-13 | Include narrow pinned desktop in the first batch's regression gate; complete remaining desktop/detail-grid work as its own bounded follow-up if needed. Preserve desktop and Desktop-site pin/hover behavior. |
| Native scrollbar investigation | UI-20 | Test actual Android Chrome Desktop-site thumb/track, wheel, touch and keyboard support after the shell is stable. Improve only working controls; no decorative replacement. |
| Pull-to-refresh | UI-15 | Defer until scroll ownership and chart/sidebar gestures are stable. Investigate browser-native behavior first; no generator/engine invocation or custom gesture competing with chart scrub. |

Prefer existing CSS grid/flex ownership, shrinkable tracks/cards and wrapped controls. Keep wide table overflow inside labelled, keyboard-reachable native regions. Evaluate `100dvh` with a `100vh` fallback, appropriate safe-area insets and `viewport-fit=cover` in the reviewed viewport contract. Do not add global `preventDefault`, zoom restrictions, framework/dependency changes or a parallel router.

## Acceptance and evidence plan

Test representative 320/375/390/430 px phones, tablet portrait/landscape, 980 px Chrome Desktop-site and narrow 600/768/1024 px pinned desktop; include a normal wide desktop reference. Use both themes, reduced motion, keyboard focus and an attached-mouse scenario. Exact layout thresholds are prototype outcomes, not assumed from the old 1100 px proposal.

- Card/plot/header/range bounds stay inside the actual content clip area, including pin, temporary expansion, rotation and resize. Range dates and actions remain reachable; vertical page scrolling stays native. Confine necessary horizontal overflow to tables rather than hiding clipped content.
- Settings and sidebar controls remain visible/reachable with browser bars expanded/collapsed, OS navigation, safe areas and the on-screen keyboard. Confirm background continuity and unobscured focus; real Android and iPhone evidence is a separate gate from Chrome emulation.
- All accepted sidebar and chart interactions pass, including direct touch navigation, Overview logo action, 500 ms mouse dwell, drag/cancel, full-drag re-entry hold, retained scrub details and vertical scrolling around/through the plot.
- The reviewed dedicated-mobile contract hides pin, uses default collapsed state and closes narrow temporary expansion after navigation. Desktop and Chrome Desktop-site pin preferences remain usable. Do not mark this contract verified before mode/persistence decisions and the revised prototype are reviewed.
- Equity values, date/range semantics, peak identities, calculation code and all source data remain unchanged. Canvas bitmap/cache width follows its actual container after responsive changes; no missing or invented markers.
- Before any later release: focused native-browser proof, full exact-commit CI, reviewed runtime manifest, fresh owner base/readback, existing production URL only, retained live evidence and Awaiting User Verification status.

UI-14/UI-19 and related mobile issues remain Backlog. This scope is ready for review; it does not start implementation or automatically schedule another release after the morning theme verification.
