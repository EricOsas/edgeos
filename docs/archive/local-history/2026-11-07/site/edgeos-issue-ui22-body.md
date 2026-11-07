Stable ID: **UI-22**
Priority: **P2**
Status: **backlog**

## Scope

User requested the equity-curve load animation observed on QuantLab's algorithm catalog for all EdgeOS equity curves. Inspect and record the actual reference animation before implementation; verify its timing and behavior instead of inferring from a static screenshot.

Inventory Overview canvas, strategy detail canvas, SVG and PNG/report chart surfaces. Use a restrained reveal that preserves complete data, calculations, scale, labels, formatting and style. Do not fabricate missing curves or treat a static report image as mutable data.

## Acceptance criteria

- Every existing equity-chart surface gets an appropriate initial-load reveal; unavailable curves retain an explicit empty state.
- No replay on sidebar hover, pin/unpin, resize, theme change or crosshair movement.
- No expensive full-series redraw each animation frame; respect reduced motion and usable no-JavaScript content.
- Capture intermediate frames and timing at 375px, 768px and 1440px in both themes. Verify no console errors, axis/grid jumps, chart stalls, data changes or TASK-02 regressions.
- Compare reference recording with candidate before any approved production release. Keep issue open Awaiting User Verification until personal live acceptance.

## Dependencies and boundaries

[DISC-01](https://github.com/EricOsas/edgeos/issues/22) reference research; [UI-01](https://github.com/EricOsas/edgeos/issues/3) marker integrity; accepted [TASK-02](https://github.com/EricOsas/edgeos/issues/2) resizing/sidebar behavior. Current consolidation pass queues this enhancement without implementing or deploying it. No second here.now site.

## Evidence

Reference: https://api-quantlab.com/algorithmen . Direct user request and attached reference screenshot; actual motion recording/timing must be linked once observed. See docs/research/PRODUCT-REFERENCE-AUDIT.md and final pass report for verified inspection boundaries.
