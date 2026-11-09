# Adaptive mobile sidebar

Revised 2026-11-07. Adaptive sidebar is the user's chosen direction; the prior top drawer recommendation is superseded. Share routes, data, selection and tokens across layouts. Design specification only; revised prototype and production mobile rewrite remain queued after review.

2026-11-09 reconciliation: [current mobile scope](MOBILE-IMPLEMENTATION-SCOPE-2026-11-09.md) separates authoritative dedicated-mobile requirements from the older proposals below. The revised directive requires dedicated mobile to remain unpinned with no pin toggle; desktop/Chrome Desktop-site pin behavior is preserved. The 1100 px cutoff, saved mobile preference and separate expansion control below are historical proposals, not approved implementation rules. The revised prototype must resolve presentation-mode classification and wider-mobile persistence. TASK-02 has since delivered accepted edge dragging, 500 ms hover and empty-space touch opening; the old future-swipe wording is historical.

## Historical November 7 proposal

## States and ownership

| State | Panel | Main content | Exit |
|---|---|---|---|
| Collapsed | 55px icon rail; direct labelled destinations | Full remaining width | Explicit expansion control or desktop mouse hover |
| Wide hover / explicit expansion | 220px temporary panel | Does not shift | Pointer exit, close control, Escape or outside dismissal for explicit expansion |
| Wide pinned | 220px persistent panel | Grid shifts with panel | Unpin; keep hover expansion until mouse exits |
| Narrow expanded | 220px temporary overlay attached to rail | No additional shift | Close, outside pointer, Escape or destination selection |

Proposed prototype threshold for persistent content shift is 1100px, a review recommendation based on keeping the data field usable at narrow desktop/tablet widths. Test 375, 768, 1024 and 1440px. Production breakpoints require measured acceptance and must preserve accepted TASK-02 desktop/desktop-site mouse behavior.

Collapsed icons navigate on the first touch/click; they do not require expansion first. A separate always-reachable 44px control expands labels. Pin becomes available while expanded and is effective only at wide widths. A saved wide preference can be retained separately while narrow presentation uses an overlay.

## Touch, mouse, keyboard and gestures

- Mouse hover is driven by actual pointer type, including a mouse attached to a touchscreen device. Do not classify the whole device as permanently touch-only.
- Touch does not expand merely from entering a destination. Explicit expansion and outside dismissal override sticky hover. Vertical rail scrolling remains native.
- A future horizontal edge/rail swipe may expand/close after clear horizontal intent and cancellation handling; it must not consume vertical scrolling or trigger a destination click. Later prototype must demonstrate buttons and outside dismissal; swipe remains a documented production choice.
- Tab reaches direct destinations and expansion/pin controls. Native Enter/Space activates buttons. Escape closes temporary expansion and returns focus to the expansion control when closing would hide focus.
- Active destination uses aria-current. All icons have labels; focus remains visible and unobscured. Do not trap keyboard focus in a persistent sidebar.

## Motion and branding

Reuse 350ms cubic-bezier(0.16, 1, 0.3, 1) panel/grid motion. The logo handoff follows actual panel width, in both directions, independently of pointer state. Compact eos stays at its left anchor; expanded edge/os and pin control persist while enough panel width remains. Reduced motion uses immediate final states.

TASK-02's local compact-collapse repair generalises the existing width-based logo rule from touch to mouse. This does not authorise production navigation redesign. Physical Android/live acceptance remains separate.

## Themes and viewport

Light page is brighter than cards. Collapsed/hover sidebar matches page; pinned sidebar is darker. Active highlight uses a constant token across every state. Dark compact eos and expanded os are white; light logo colors remain the approved colors. Later prototype must show this direction; production UI-04/UI-05 stay separate scoped work.

Use 100dvh with a 100vh fallback, native scrolling, safe-area insets and no zoom restriction. Keep tables in labelled internal scroll regions; charts/tabs fit the remaining width. Preserve visible scrollbars and keyboard access.

## Acceptance

Actual browser screenshots plus intermediate geometry in both themes; no page overflow at 375/768/1024/1440; first-tap collapsed destinations; expansion/outside/Escape; wide pin/unpin and narrow overlay; visible focus and reduced motion. A screenshot or synthetic touch event is not physical Android acceptance. UI-14 owns production adaptive navigation; UI-13/UI-18/UI-19/UI-20 own linked layout/interaction/viewport checks.
