Stable ID: **UI-05**
Priority: **P1**
Status: **backlog**

## Scope and preserved requirements

Merge previous UI-06 into UI-05; no duplicate UI-06 issue. Improve selected time-range control, theme selector, sidebar pin/unpin control, appropriate light-grey default/selected surfaces, readable normal text/icons, contrasting hover surfaces with white text/icons where appropriate, and coherent focus/pressed/selected states.

## User clarifications — 2026-11-07

- Light-mode selected navigation highlight must keep one color when collapsed/unpinned, hover-expanded, pinned and unpinned again. Current pinned highlight appears dimmer than collapsed/hover; correct the contrast through sidebar surface tokens from [UI-04](https://github.com/EricOsas/edgeos/issues/6).
- Dark compact `eos` lettering and expanded `os` lettering must be white. Light logo colors stay as-is.
- The dark-logo lettering request narrowly overrides the original instruction to leave dark colors unchanged. Preserve every other accepted dark surface, control, logo visibility/position and sidebar animation.

These additions are scheduled, not implemented in the UI-01/UI-02 patch. Include them in the work log and finished fix report.

## Acceptance criteria

Verify selected navigation highlight computed color is identical across collapsed, hover-expanded, pinned and unpinned states, with readable contrast against the UI-04 surfaces. Verify dark compact `eos` and expanded `os` computed text color is white; compare light logo colors with baseline. Check all retained time/theme/pin controls, keyboard focus and reduced motion at desktop/mobile sizes in both themes. Capture evidence and commit; keep issue open Awaiting User Verification until personal live acceptance.

## Dependencies

UI-04 tokens; preserve accepted dark-theme behavior except explicitly requested logo lettering. UI-06 remains merged here.

## Evidence and history

[Master directive](https://github.com/EricOsas/edgeos/blob/main/docs/requirements/MASTER-DIRECTIVE-2026-11-06.md) preserved verbatim. Original dark-color freeze is retained as history; later direct user instruction supplies the narrow exception. See docs/BACKLOG.md, docs/DECISIONS.md and docs/CHANGELOG.md. No implementation is accepted because this issue exists. Record failures here; do not close without user verification.
