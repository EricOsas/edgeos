Stable ID: **UI-01**
Priority: **P1**
Status: **awaiting-user-verification**

## Scope and preserved requirements

## UI-01 — Equity chart peak-marker integrity

At non-fullscreen viewport sizes, pinning the sidebar causes some high/peak dots on the equity curve to disappear. Unpinning restores them.

Investigate chart geometry, rendering, resizing and clipping.

The chart must display the same correct data regardless of sidebar state or viewport.

## Acceptance criteria

Satisfy preserved requirements above; verify affected behavior in Chrome at relevant desktop/mobile sizes and both themes, with keyboard/reduced-motion checks where applicable. Capture evidence and commit. Delivered implementation remains open as Awaiting User Verification until personal live acceptance.

## Dependencies

[GOV-01](https://github.com/EricOsas/edgeos/issues/1); isolated correction may proceed without [DISC-01](https://github.com/EricOsas/edgeos/issues/22).

## Evidence and source

[Master directive](https://github.com/EricOsas/edgeos/blob/main/docs/requirements/MASTER-DIRECTIVE-2026-11-06.md) is preserved verbatim. See docs/BACKLOG.md, docs/DECISIONS.md, docs/PROJECT-INDEX.md and relevant research documents for current interpretation, history and evidence.

Implementation has not been accepted merely because this issue exists. Keep open until user verification; record failed attempts on this same issue.


## Verified local candidate — 2026-11-07

Commit: `c73796e0e19e182bf772aab50650180cac113048`.

Root cause: pixel-gap suppression chose different record-high dots when chart width changed. The interim cache-only candidate still selected 72 versus 49 dots on fresh 1440px/1024px loads. Final candidate draws all 409 strict record highs from 1,791 unchanged points, retaining existing radius/color and cached plot resizing. At 1024px, final container/layout/bitmap widths are 869 / 704 / 869 across unpinned/pinned/unpinned, with 409 painted dots throughout. At 1440px: 1273 / 1108 / 1273, also 409. DPR2 and 980px touch-capable Desktop-site emulation retain identical membership. Native axes/grid checks prove continuous intermediate-width repaint, with one full-series rebuild only at final size. Both themes and reduced motion checked; no console errors.

[Browser evidence](https://github.com/EricOsas/edgeos/blob/c73796e0e19e182bf772aab50650180cac113048/docs/research/evidence/UI-01-UI-02-browser-proof.json). Gold markers may visually merge during long rising runs because valid highs are no longer hidden; user visual review remains required.

No production deployment in this consolidation pass. This is a locally verified candidate, not user acceptance. TASK-02 physical Android Chrome touch dismissal remains separate and open.

