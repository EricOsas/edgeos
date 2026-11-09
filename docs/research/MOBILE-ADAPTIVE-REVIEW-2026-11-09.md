# Adaptive mobile: live-test candidate and private review harness

**Published, awaiting personal verification:** https://keen-mango-7h4k.here.now/ — version `01M6ZW5PA9ESRC2PSYZW1MS1XY`, source `c60362123d3544611608ade04051ad1bbbff3dc7`. [Exact-source CI passed](https://github.com/EricOsas/edgeos/actions/runs/42597803168). [Independent owner release proof](evidence/UI-14-19-mobile-release-2026-11-09.json) verifies all 24 asset hashes, sizes and types, with 21 unchanged. Only HTML, app CSS and app JS changed. **All 28 production browser cases passed**; [results and live screenshots](evidence/mobile-adaptive-live-2026-11-09/). No physical-device acceptance is claimed.

The user superseded the prototype-only stop during this task: **“Ignore this, publish to the site so i can test it on my phone.”** This authorizes the bounded UI-14 + UI-19 candidate and the two UI-05 carry-overs at the existing site. It does not constitute personal verification. TASK-02, UI-04, UI-07 and UI-18's delivered chart criterion remain accepted; the broader UI-18 audit remains queued.

Later in the same task the user explicitly requested one UI-18 follow-up: a subsequent touch outside the equity chart dismisses its retained tooltip. The candidate clears both the tooltip and selection marker on that outside touch; normal release still retains details, inside touches still select, and cancellation releases capture. This adds a single passive dismissal listener under the existing canvas listener guard, without changing calculations or gesture ownership.

The user's short-height screenshot then added a bounded UI-20/rail-fit correction: remove the forced double scrollbar arrow buttons and align the collapsed links with the logo. The candidate retains native scroll tracks/thumbs, uses a 6 px rail scrollbar, and centers the collapsed links in 34 px boxes at the logo's 10 px left inset. Dragging uses the existing expanding layout so labels continue to reveal. The broader scrollbar audit remains queued. The GitHub CLI preference was saved in both the machine and repository `AGENTS.md` files at the user's request.

Accepted starting release: `01M6ZNS3ZSDJHAY2BKCBT1DBT4`, source `7bbe5a4cf6344edbe202e36345c3a62a29de6bb2`, [CI](https://github.com/EricOsas/edgeos/actions/runs/42583776733). Publication evidence is appended after the release gates pass.

## Review and phone checks

- Existing site: https://keen-mango-7h4k.here.now/ (no second site).
- Private [review harness](../prototypes/mobile-adaptive-review.html). Local file: `C:\Users\Administrator\Documents\Websites\edgeos\docs\prototypes\mobile-adaptive-review.html`.
- Serve the repository root: `python -m http.server 8770 --bind 127.0.0.1`, then open http://127.0.0.1:8770/docs/prototypes/mobile-adaptive-review.html . The harness needs HTTP to reuse the app's files; double-clicking a file URL is insufficient.
- [Local screenshots and browser evidence](evidence/mobile-adaptive-local-2026-11-09/). Each image name identifies profile, theme and state. The JSON retains failures as well as successful checks when applicable.

The harness offers explicitly labelled **test fixtures**, not product preferences: viewport size, device presentation, theme, simulated insets, and an unpinned marker comparison. It composes the current application with only a mode constant and a private storage prefix. There is one existing navigation and gesture owner. It fails if the known source adapter no longer matches. The harness and all evidence stay outside the 24-file runtime package.

On the phone, check: default icon rail; first-tap navigation; empty-space touch and continuous edge drag; narrow overlay closes on a destination; wider shift stays open on a destination; outside/Escape dismissal; reload collapse; Settings at the bottom in landscape; controls above the keyboard/browser bars; chart scrub/release and ordinary vertical scrolling. Then enable Chrome Desktop-site and confirm pinning, hover with a mouse and dragging still work. Both themes need personal checks.

## Presentation recommendation and limits

Presentation is fixed from device signals at page load, independent of width and the last pointer used:

| Signals | Candidate presentation |
| --- | --- |
| UA Client Hints `mobile: true`, or explicit Android/iPhone/iPad/iPod agent | Dedicated mobile |
| Desktop-style iPadOS (`MacIntel` plus multiple touch points) | Dedicated mobile heuristic |
| Desktop Chrome agent, including Android Chrome Desktop-site's desktop-style agent and false mobile hint | Desktop |
| Windows/Mac/Linux ordinary or hybrid desktop, even at 320/600/768 px | Desktop |
| Unknown or contradictory signals without the explicit mobile indicators above | Desktop fallback |

Touch support alone never selects mobile. A mouse attached to a mobile/tablet presentation still gets the accepted 500 ms hover, leave and edge-drag behavior. Connecting a mouse does not silently add a pin preference or reclassify the screen. Rotation changes only available geometry. There is no universal 1100 px cutoff and no new product mode switch.

Browsers expose no standardized “Desktop-site is enabled” flag. UA/Client Hint spoofing and tablet defaults differ by browser/version. Chrome can reduce its agent; iPadOS resembles a Mac; a remote environment could imitate a touch Mac. The iPad heuristic and ambiguous Android tablet Desktop-site signals require physical confirmation. A desktop-looking unknown falls back to desktop behavior with pinning, rather than guessing from touch or width. Browser emulation proves these explicit signal branches, not every physical browser's signals. A fallback user preference is deliberately not introduced.

Alternatives considered: a width-only breakpoint misclassifies narrow desktop and 980 px Desktop-site; a coarse-pointer test misclassifies hybrid devices; a persistent user mode switch adds an unrequested preference. Device signals with documented uncertainty preserve the established desktop contract best for this bounded phone-test release.

## Adaptive sidebar contract

Dedicated mobile always starts collapsed and unpinned, without a pin toggle. It ignores and preserves any saved desktop pin value. Expanding is temporary and never writes a mobile pin preference.

- Under **600 CSS px**: expansion overlays the content; selecting a destination collapses it.
- At **600 CSS px and above**: expansion shifts the content; selecting a destination keeps it open. Reload resets it. The 600 threshold is a geometry choice (220 px expanded rail plus approximately 380 px canvas), applied only after presentation classification.
- Existing direct icon navigation, empty-space touch, edge drag/cancel and full-drag re-entry hold remain with the existing state owner. Outside press and Escape dismiss temporary expansion. Mouse hover retains ordinary leave dismissal.
- Desktop and Desktop-site retain saved pinning and their accepted overlay/hover/drag behavior at 980 px and at narrower widths.

Wider persistence alternatives: close after each destination saves screen space but adds repeated reopening; stay until dismissed supports repeated navigation. The latter was explicitly preferred in the user's earlier answer and is the live candidate. It is session-only expansion, never permanent mobile pinning.

## Content, viewport and focus

Container queries respond to the **remaining canvas width**, so narrow pinned desktop receives the same content-fit repairs as mobile. Cards have shrinkable grid tracks; range/theme controls and headings wrap. Library search fits its container. Wide tables keep labelled, focusable native horizontal scroll regions. There is no global horizontal clipping to conceal layout failures. The existing chart calculations, dataset, number formatting, account values and routes are preserved.

The shell uses `100vh` then `100svh` then `100dvh`, with a visual-viewport height while scale is 1 to accommodate keyboard resizing that does not resize the layout viewport. Pinch zoom removes that override and retains native zoom/panning. `viewport-fit=cover` plus all four `env(safe-area-inset-*)` values pads the shell while the existing page background extends behind system areas. Sidebar and content scroll independently; short viewports keep Settings reachable through native rail scrolling. No new gesture handler competes with equity touch scrubbing or vertical scrolling.

Toolbar expansion/collapse, notches, OS navigation bars and actual IME focus movement remain physical-device checks. The private inset fixture (24 top / 34 bottom) and short viewport images demonstrate reserved space and reachability, not physical safe-area reporting. No zoom restriction, new bottom navigation, drawer or pull-to-refresh was added.

## UI-05 carry-over

Pinned selected navigation now has a **3 × 18 px rounded marker**, centered vertically within the nav item. The accepted raised selection surface remains. The marker replaces the full-height inset edge only when pinned. Collapsed/unpinned selection remains accepted as-is; the private “collapsed/expanded pill specimen” lets the user compare that optional extension without shipping it.

The brand container clipped the pin outline: the 28 px button's top clearance was smaller than the 2 px outline plus 2 px offset. Removing that container's overflow clip keeps the complete outline visible without moving the logo or changing its width-driven handoff. The outer rail still clips its own horizontal overflow. Tab/Enter, both themes and pinned/unpinned expanded states are checked.

## Evidence boundaries and remaining review

The browser matrix covers 320, 375, 390, 430, 600, 768 and 1024 px mobile; 980 px Desktop-site; 1440 px desktop; 600 px pinned desktop; hybrid input; 850 × 390 landscape; keyboard-height approximation; both themes and reduced motion. It checks fit on Overview/Settings/Library, native table containment, navigation persistence, storage preservation, pin focus geometry, the marker and intermediate drag geometry. Gesture cases use native Chrome CDP pointer input.

Pre-release evidence retains the first two failed runs: the initial run found the mobile pin visibility rule losing to the logo rule; the second run exposed an incorrect test expectation that normal release hides retained details. The runtime chart release behavior was already correct. The visibility rule was fixed at its owner and the test was corrected. Review also corrected a late grid declaration overriding the existing 980/1024 two-column layout. Relevant cases were rerun after those changes; the later outside-touch requirement has its own native gesture assertions.

Approval still required after the live check: real Android/iPhone mode signals and Desktop-site behavior; physical insets/toolbars/keyboard/rotation; the 600 px geometry breakpoint; marker aesthetics. UI-14/UI-19/UI-05 and the bounded UI-18/UI-20 follow-ups remain open Awaiting User Verification. Broader Library/Monitor redesign, scrollbar audits and pull-to-refresh remain separate work.

## Final local verification

- **28/28 adaptive cases passed**, including the new retained-details / outside-touch dismissal / next-inside-touch checks, and the corrected 980/1024 layout. [Results](evidence/mobile-adaptive-local-2026-11-09/results.json).
- **2/2 private fixture sequences passed** in light/dark: simulated safe insets, same-page portrait/landscape rotation, shorter browser viewport, focused search at keyboard height, and collapsed/expanded pill specimens. [Results and eight screenshots](evidence/mobile-adaptive-fixtures-2026-11-09/).
- **6/6 existing UI-18 chart regression cases passed**: continuous scrubbing, retained release point, capture cancellation, new gesture recovery, mouse hover, native vertical scrolling and unchanged data/axes. [Results](evidence/mobile-adaptive-legacy-chart-2026-11-09/results.json).
- Source proof permits only the requested outside-touch observer in the existing chart code; calculations and downstream renderers match accepted `7bbe5a4`. Seven classification signal profiles and the fixture mismatch guard pass. The one sidebar state owner and separate review storage are checked.
- Publisher safety: 28 isolated gates passed. Cloud coverage: 24 runtime assets and 120 private archive records, including cache versions, passed.

`attempt-1.json`, `attempt-2.json` and `attempt-3.json` retain the earlier failures. The third attempt tapped the native scrollbar as its outside target and then reused stale chart coordinates; the corrected input touches actual page padding and reacquires the chart bounds. No chart handler change was needed for that test correction. Failure-labelled PNGs are historical failed-run captures; normal state PNGs and `results.json` are final local evidence.

The later user-requested scrollbar pass added explicit box/icon alignment assertions. `attempt-4.json` retains the caught intermediate alignment regression: invisible touch labels still occupied flex width. Fixed padding now anchors the icon independently of that retained label width, preserving the accepted label fade/drag behavior. Native browser readback confirms logo and icon centers at x=27, link bounds x=10..44, and hidden scrollbar buttons. The final matrix and fixture captures were refreshed after this correction.
