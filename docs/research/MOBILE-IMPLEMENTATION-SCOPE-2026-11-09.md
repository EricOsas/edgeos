# Mobile implementation scope — 2026-11-09

Current reconciliation: the later user directive explicitly supersedes this document's original scoping-only stop and authorizes the bounded UI-14/UI-19 implementation, two UI-05 carry-overs, one UI-18 outside-touch dismissal and one UI-20/rail-fit criterion for the existing site. Implementation is in progress; production remains `01M6ZNS3ZSDJHAY2BKCBT1DBT4`, runtime source `7bbe5a4cf6344edbe202e36345c3a62a29de6bb2`, with [CI 42583776733](https://github.com/EricOsas/edgeos/actions/runs/42583776733), until a new gated release succeeds. No new source commit exists yet because this scope arrived during staging. TASK-02, UI-04, UI-07 and UI-18's delivered retained-scrub criterion are user verified. UI-18's added criterion dismisses tooltip and marker on later outside touch while inside tap selects. UI-20's bounded criterion hides forced WebKit scrollbar buttons, keeps native tracks/thumbs, uses a `6px` rail track and aligns collapsed links with the logo without changing drag expansion. Broader UI-18/UI-20 audits remain queued and calculations/data stay unchanged. [Current review contract](MOBILE-ADAPTIVE-REVIEW-2026-11-09.md). The original scoping context below remains preserved as history.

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

[Decision D-15](../DECISIONS.md) and the [revised directive, adaptive mobile section](../requirements/REVISED-PRODUCT-ARCHITECTURE-2026-11-07.md) select an adaptive sidebar. The old drawer/account-first [review prototype](../prototypes/review.html) is historical. Its approval cannot stand in for a revised mobile prototype.

Dedicated mobile is specified as permanently unpinned, with no mobile pin toggle: collapsed rail by default, temporary overlay at narrow touch widths, temporary content shift while expanded at wider mobile/tablet widths, and collapse after narrow destination selection. Desktop and browser Desktop-site pin behavior must remain intact. The November 7 [adaptive document](MOBILE-ADAPTIVE-SIDEBAR.md) contains unapproved wide-pin, saved-preference, separate-opener and 1100 px threshold proposals. A universal 1100 px pin cutoff would alter the existing Desktop-site behavior exercised at 980 px in Chrome/CDP tests; preserve the user-accepted pin semantics. Continuous edge dragging is already implemented, rather than a future swipe feature.

The implementation must distinguish dedicated mobile presentation from desktop/Chrome Desktop-site presentation on touch devices and tablets. Touch capability alone cannot determine this; an attached mouse must retain mouse hover behavior. After mobile presentation is classified, the user-selected wider behavior applies at a `600px` viewport-width threshold: expansion shifts content, stays open until dismissed and resets on reload, with no saved mobile preference or permanent pin. Below the threshold it overlays and destination selection collapses it. Content responsiveness uses container queries; the threshold does not classify device mode or measure remaining content width. Preserve 980px Chrome Desktop-site, narrow desktop and the accepted opening routes—mouse hover, edge dragging and empty-space tapping.

## Proposed implementation sequence

| Stage | Existing owner | Bounded result and entry gate |
|---|---|---|
| Adaptive-mobile implementation and contract | UI-14, linked DISC-01 | Implement the selected adaptive direction on current pages/data under the authorized bounded contract. No drawer replacement, Monitor/Library redesign or second site. |
| First proposed production batch | UI-14 + UI-19 | After current theme acceptance and prototype review: content fits the remaining width; browser-safe height/background/insets; reachable rail/Settings; approved dedicated-mobile expansion/dismissal. Reuse shared state, renderer, native scrolling and accepted gestures. |
| Desktop compatibility | UI-13 | Include narrow pinned desktop in the first batch's regression gate; complete remaining desktop/detail-grid work as its own bounded follow-up if needed. Preserve desktop and Desktop-site pin/hover behavior. |
| Bounded scrollbar/rail-fit correction | UI-20 | Hide forced WebKit scrollbar buttons that appear as fake doubles; retain native tracks/thumbs, use a `6px` rail track and align collapsed `34px` links with the logo while excluding active drag. Broader Android/Desktop-site scrollbar investigation remains queued. |
| Pull-to-refresh | UI-15 | Defer until scroll ownership and chart/sidebar gestures are stable. Investigate browser-native behavior first; no generator/engine invocation or custom gesture competing with chart scrub. |

Prefer existing CSS grid/flex ownership, shrinkable tracks/cards and wrapped controls. Keep wide table overflow inside labelled, keyboard-reachable native regions. Evaluate `100dvh` with a `100vh` fallback, appropriate safe-area insets and `viewport-fit=cover` in the reviewed viewport contract. Do not add global `preventDefault`, zoom restrictions, framework/dependency changes or a parallel router.

## Acceptance and evidence plan

Test representative 320/375/390/430 px phones, tablet portrait/landscape, 980 px Chrome Desktop-site and narrow 600/768/1024 px pinned desktop; include a normal wide desktop reference. Use both themes, reduced motion, keyboard focus and an attached-mouse scenario. Exact layout thresholds are prototype outcomes, not assumed from the old 1100 px proposal.

- Card/plot/header/range bounds stay inside the actual content clip area, including pin, temporary expansion, rotation and resize. Range dates and actions remain reachable; vertical page scrolling stays native. Confine necessary horizontal overflow to tables rather than hiding clipped content.
- Settings and sidebar controls remain visible/reachable with browser bars expanded/collapsed, OS navigation, safe areas and the on-screen keyboard. Confirm background continuity and unobscured focus; real Android and iPhone evidence is a separate gate from Chrome emulation.
- All accepted sidebar and chart interactions pass, including direct touch navigation, Overview logo action, 500 ms mouse dwell, drag/cancel, full-drag re-entry hold, retained scrub details and vertical scrolling around/through the plot.
- The authorized dedicated-mobile contract hides pin, uses default collapsed state and closes narrow temporary expansion after navigation. Wider temporary expansion stays open until dismissed and resets on reload. Desktop and Chrome Desktop-site pin preferences remain usable. Keep the candidate Awaiting User Verification after release.
- Equity values, date/range semantics, peak identities, calculation code and all source data remain unchanged. Canvas bitmap/cache width follows its actual container after responsive changes; no missing or invented markers.
- Before any later release: focused native-browser proof, full exact-commit CI, reviewed runtime manifest, fresh owner base/readback, existing production URL only, retained live evidence and Awaiting User Verification status.

UI-14/UI-19, the two bounded UI-05 refinements, the bounded UI-18 outside-touch dismissal and bounded UI-20/rail-fit criteria are in progress. The user authorized one gated release to the existing site for physical verification; that authorization does not include UI-15, broader UI-18/UI-20 audits, Library, bridge, uploads, engines or another site.
