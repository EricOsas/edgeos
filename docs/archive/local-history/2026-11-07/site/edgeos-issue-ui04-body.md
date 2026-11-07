Stable ID: **UI-04**
Priority: **P1**
Status: **backlog**

## Scope and preserved requirements

Improve light mode through reusable design tokens: page background, card/panel separation, surfaces, borders, opacity, shadows, text contrast and overall brightness.

## User clarifications — 2026-11-07

- Light-mode page background must be brighter than cards, matching the accepted page/card hierarchy in dark mode.
- Light sidebar background when collapsed/unpinned or hover-expanded must match the main page background.
- Pinned light sidebar background must be darker than the main page background, with clear panel separation.
- Coordinate with [UI-05](https://github.com/EricOsas/edgeos/issues/7): selected navigation highlight color remains constant across sidebar states; the sidebar background supplies the contrast change.
- Preserve accepted dark page/card/sidebar surfaces and all accepted sidebar geometry, logo visibility and animations.

These additions are scheduled, not implemented in the UI-01/UI-02 patch. Record them in the work log and finished fix report.

## Acceptance criteria

Verify computed page/card/sidebar colors across collapsed, hover-expanded, pinned and unpinned states at desktop/mobile widths in Chrome. Light page is brighter than cards; pinned sidebar is darker than page; collapsed/hover background matches page. Selected highlight uses the same computed color in every state. Check readable text, keyboard focus and reduced motion in both themes. Capture before/after evidence and commit; keep issue open Awaiting User Verification until personal live acceptance.

## Dependencies

[DISC-01](https://github.com/EricOsas/edgeos/issues/22) design-system direction; UI-05 control contrast depends on these tokens.

## Evidence and history

[Master directive](https://github.com/EricOsas/edgeos/blob/main/docs/requirements/MASTER-DIRECTIVE-2026-11-06.md) preserved verbatim. Original UI-04 scope retained above; later direct user clarifications refine it. See docs/BACKLOG.md, docs/DECISIONS.md and docs/CHANGELOG.md. No implementation is accepted because this issue exists. Record failures here; do not close without user verification.
