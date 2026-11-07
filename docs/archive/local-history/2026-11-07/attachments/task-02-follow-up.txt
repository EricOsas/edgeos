# EdgeOS Task 2 — final sidebar and equity-chart corrections

Production: https://keen-mango-7h4k.here.now/

The user has confirmed:
- Mobile browser Desktop-site hover expansion works correctly.
- Desktop hover, pin and unpin animations now work correctly.
- Desktop pinned and expanded EOS/EdgeOS logos are correct.
- Windows reduced-motion settings were checked.
- `window.matchMedia('(prefers-reduced-motion: reduce)').matches` returned `false` in the user's browser.
- Desktop sidebar animations are now visually correct.
- Two defects remain:
  1. Equity-chart axis text and vertical grid lines do not resize continuously during desktop pin/unpin. They appear to wait until the sidebar animation finishes, then shift suddenly.
  2. On a physical phone using the browser's Desktop-site mode, tapping the sidebar expands it correctly. However, tapping outside to collapse it makes navigation labels disappear too early, before the panel visibly starts moving. The panel then slides closed with icons only and blank navigation-label space.

## 1. Scope

Fix only these two remaining defects:
- Continuous equity-chart axis/gridline resizing during desktop sidebar pin/unpin.
- Navigation-label disappearance timing when collapsing the sidebar by tapping outside in mobile Desktop-site mode.

Do not redesign the sidebar, chart, mobile navigation or overall layout.

## 2. Desktop equity-chart correction

The previous release deliberately skips chart ResizeObserver redraws while the shell's `grid-template-columns` transition is active, then redraws when the transition ends.

Investigate this scheduling logic in `js/app.js` and the chart rendering implementation.

Identify exactly which elements are delayed:
- X-axis labels and text.
- Y-axis labels and text.
- Vertical grid lines.
- Associated axis or plot boundaries.

Confirm whether their positions and dimensions remain stale during the 350ms sidebar transition.

Implement the smallest reliable correction:
- Axis text and grid lines must track the chart's changing dimensions throughout desktop pin/unpin.
- No sudden final repositioning when the sidebar transition ends.
- Preserve chart data, calculations, scale, formatting, styling and visual hierarchy.
- Avoid expensive full-series redraws on every resize frame.
- Prefer a lightweight axis/layout update during the transition, or another proven approach that preserves smooth interpolation without blocking browser animation frames.
- Do not simply remove the redraw guard if that reintroduces the previous performance problem.
- Keep the final-size redraw as a safety check if necessary.
- Respect `prefers-reduced-motion`.

## 3. Mobile Desktop-site sidebar collapse correction

Important distinction:

The user's phone is using the browser's **Desktop site** mode. This is not the ordinary mobile layout or mobile navigation drawer.

The intended behavior in this mode is:
- Mouse hover expands and collapses the sidebar when a mouse is used.
- Touching/clicking the sidebar expands it.
- Tapping outside the sidebar collapses it.
- There is currently no pin animation in this mobile Desktop-site interaction. That is intentional. Do not add pin/unpin behavior or introduce a new pin control here.

The expansion currently works correctly. The defect occurs during outside-tap collapse.

Investigate:
- Which state/class changes immediately when the outside area is tapped.
- Whether navigation labels receive `display:none`, `visibility:hidden`, zero width, or zero opacity immediately.
- Whether the panel width transition starts later than the label state change.
- Any CSS transition delays, selectors or JavaScript callbacks that cause the labels to disappear before the panel begins moving.

Correct the timing so:
- Navigation labels remain visible as the panel begins collapsing.
- Labels fade or clip in coordination with the panel's width reduction.
- There is no sudden blank-label/icon-only state while the panel is still visibly expanded.
- Labels finish disappearing naturally as the panel reaches its collapsed width.
- Expansion remains as smooth as it is now.
- Outside-tap dismissal remains reliable.
- No requirement to hold the touch or click button.
- Do not change the ordinary mobile drawer or desktop pin behavior.

Do not solve this by making labels permanently visible, allowing text to overflow the collapsed rail, or delaying the entire panel movement unnecessarily. Synchronize label visibility with the actual panel transition.

## 4. Preserve accepted behavior

Treat the following as accepted and frozen:
- Desktop hover expansion and collapse.
- Desktop pin/unpin animation and content movement.
- Desktop pinned expanded logo visibility and positioning.
- Mobile Desktop-site mouse-hover expansion and collapse.
- Mobile Desktop-site touch-to-expand behavior.
- Both light and dark themes.
- Existing reduced-motion accessibility behavior.

Do not modify these unless strictly necessary for the two fixes. If a change is necessary, explain why and retest the affected behavior.

No changes to trading data, strategy engines, calculations, backtests, execution logic or strategy configurations.

## 5. Browser verification

Use the connected browser and test the exact production design.

### Desktop — 1440×1000

Test both light and dark themes:
1. Hover to expand.
2. Move pointer away to collapse.
3. Pin the sidebar.
4. Move pointer outside the pinned sidebar.
5. Unpin while pointer is over the sidebar.
6. Move pointer away and confirm collapse.

For the chart:
- Capture intermediate measurements or frames proving axis text and vertical grid lines follow the changing chart dimensions continuously.
- Confirm no sudden jump at transition end.
- Confirm no redraw stalls or visible jaggedness.

### Mobile browser Desktop-site mode — physical phone

Test on the user's actual phone, not only viewport emulation:
1. Enable the browser's Desktop site setting.
2. Tap the sidebar to expand it.
3. Confirm all navigation labels remain visible.
4. Tap outside the sidebar.
5. Watch the labels and panel throughout collapse.
6. Confirm labels disappear smoothly in sync with the panel, not before it starts moving.
7. Repeat expansion and collapse several times.

Test both themes if practical.

Do not claim physical-phone acceptance based on desktop emulation or synthetic touch events. If physical-device access is unavailable, report that limitation and provide a candidate for the user to test.

### Accessibility and regression checks

- Reduced motion: transitions suppressed, but all final states remain correct.
- Desktop hover, pin/unpin and pinned logo remain correct.
- Mobile Desktop-site hover and touch collapse remain correct.
- Ordinary mobile drawer remains unchanged.
- No console errors.

## 6. Release conditions

Do not publish unless the browser tests demonstrate the corrections.

If tests pass, publish in place to the existing `keen-mango-7h4k` site. Never create another here.now site.

Report:
- Root cause of each defect.
- Exact code changes.
- Before/after chart measurements or frame evidence.
- Mobile label/panel timing evidence.
- Both-theme test results.
- Physical-device test status.
- Commit and live deployment version.

Do not claim Task 2 complete. The user's live confirmation remains the acceptance criterion.

## Explicitly deferred

Do not implement the subtle browser UI/address-bar theme tint in this patch. It remains a separate queued enhancement.

Do not start any other queued UI tasks.