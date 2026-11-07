Stable ID: **UI-02**
Priority: **P1**
Status: **awaiting-user-verification**

## Scope and preserved requirements

## UI-02 — Theme transition synchronisation

The main page and cards change theme promptly, but the sidebar lags.

Synchronise the whole interface.

## Acceptance criteria

Satisfy preserved requirements above; verify affected behavior in Chrome at relevant desktop/mobile sizes and both themes, with keyboard/reduced-motion checks where applicable. Capture evidence and commit. Delivered implementation remains open as Awaiting User Verification until personal live acceptance.

## Dependencies

[GOV-01](https://github.com/EricOsas/edgeos/issues/1); isolated correction may proceed without [DISC-01](https://github.com/EricOsas/edgeos/issues/22).

## Evidence and source

[Master directive](https://github.com/EricOsas/edgeos/blob/main/docs/requirements/MASTER-DIRECTIVE-2026-11-06.md) is preserved verbatim. See docs/BACKLOG.md, docs/DECISIONS.md, docs/PROJECT-INDEX.md and relevant research documents for current interpretation, history and evidence.

Implementation has not been accepted merely because this issue exists. Keep open until user verification; record failed attempts on this same issue.


## Verified local candidate — 2026-11-07

Commit: `c73796e0e19e182bf772aab50650180cac113048`.

Root cause: sidebar background/shadow transitioned for 350ms, while navigation/time-control colors transitioned for 150ms and main surfaces/canvas changed promptly. applyTheme now temporarily sets a shared 0ms palette duration, then restores normal interaction durations after two animation frames. Width/grid/opacity timing, colors and reduced-motion rules are unchanged.

Baseline first fully matching sampled frames: dark 412.3ms / light 370.3ms. Candidate: zero mismatched sidebar/card/link frames in both directions (28 samples each); system theme switching with visible equity canvas also matches from every observed frame (30 light / 29 dark samples). Native Tab then Enter activates Dark. Existing missing visible focus outline is queued under UI-05; do not claim focus styling fixed. Both-theme desktop/mobile Desktop-site and reduced-motion checks show no console errors.

[Browser evidence](https://github.com/EricOsas/edgeos/blob/c73796e0e19e182bf772aab50650180cac113048/docs/research/evidence/UI-01-UI-02-browser-proof.json).

No production deployment in this consolidation pass. Keep open Awaiting User Verification. New light foundation/sidebar contrast, constant selected-nav highlight and dark eos/os white lettering remain queued in UI-04/UI-05, outside this patch.

