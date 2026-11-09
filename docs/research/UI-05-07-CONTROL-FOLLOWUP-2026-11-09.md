# UI-05/UI-07 — control, keyboard and warning contrast follow-up

## Latest user acceptance and next-batch carry-over

On 2026-11-09 the user confirmed all delivered behavior at `01M6ZNS3ZSDJHAY2BKCBT1DBT4` except the pin button's keyboard focus outline clipping at the top after Enter activation. [User screenshot](evidence/UI-05-pin-focus-user-2026-11-09.png); [acceptance record](evidence/UI-05-07-user-acceptance-2026-11-09.json). UI-07 is Closed/User Verified. UI-05's delivered control, pin/nav, arrow-key and logo behavior is accepted; the issue stays open only for this remaining focus-outline defect.

The user explicitly requests fixing this with the next authorized batch, not as a standalone change/release. Carry UI-05 into that batch's scope and acceptance checks. The proposed mobile UI-14/UI-19 batch still requires its revised-prototype review; this carry-over does not start mobile implementation.

Deferred acceptance criterion: after keyboard focus and Enter activation, the pin button's complete focus outline must remain visible on all sides, including the top, in both themes and pinned/unpinned states. Verify Tab/Enter, pin/unpin and focus retention in the existing desktop/mobile-layout keyboard checks. Preserve the accepted control styles, sidebar geometry/motion/navigation and option-arrow behavior. Root cause investigation, code changes and native browser proof belong to that later batch; this update does not claim the clipping is fixed.

Earlier delivery and awaiting-verification statements below remain historical. Runtime and production remain unchanged.

The user accepted the light page, card/pinned-sidebar and unpinned-sidebar surfaces, unpinned navigation highlighting and white dark logo lettering on 2026-11-09. UI-04 is user verified. Their remaining feedback authorizes this bounded follow-up and the Needs attention screenshot repair. UI-05/UI-07 remain open for personal live acceptance after release.

Both themes now use grey normal/selected control surfaces with a distinct selected border and blue/white hover or press. Keyboard focus retains its visible outline. Pinning fills the sidebar icon pane and changes its action label to Unpin sidebar; unpinning restores the outline and Pin sidebar label. Pinned navigation has a raised surface and blue edge, preserving accepted unpinned colors.

Left/Right moves focus and activates the adjacent enabled button within the current time-range, theme or Library view group, wrapping at either end. Tab and modified shortcuts retain their existing behavior. Buttons expose pressed state; Library/Live Monitor selection is refreshed at the shared section owner. No new keyboard behavior is attached to chart or page scrolling.

The screenshot's warning titles used hard-coded `#c7c9d0`; supporting text also measured only 4.47:1 on the dark card. Both lines now inherit theme text. Checks require 4.5:1 normal-text contrast and 3:1 for the pinned blue indicator, including existing warning badge text/background. Alert conditions, warning semantics, source data and calculations are unchanged.

The [saved mobile scope](MOBILE-IMPLEMENTATION-SCOPE-2026-11-09.md) is tracked and retained for the later reviewed UI-14/UI-19 batch. No mobile layout implementation is included here.

## Verification and release

The initial [12-case baseline](evidence/UI-05-07-controls-red-2026-11-09.json) reproduced the control, pin/nav, arrow and warning failures. A [first implementation matrix](evidence/UI-05-07-controls-first-attempt-2026-11-09.json) passed the new keyboard and warning cases but exposed the legacy pinned-icon foreground rule; it was removed at its owner. Touch-state checks now explicitly tap outside before sampling the resting pin. These failed attempts remain evidence, not claimed passes.

All [12 final local control cases](evidence/UI-05-07-controls-local-2026-11-09.json) passed at 390, 980 and 1280 px, both themes and both motion settings. They cover native mouse/touch activation, grey selection after pointer exit, readable blue hover, pin/unpin semantics/icon, pinned marker, keyboard arrows/wrap/disabled/modifier behavior, Library selection, warning row contrast, System theme and unchanged equity values/peak identities after range restoration. Eight JS syntax checks, 28 isolated publisher safety cases, 24 runtime/cache checks, 120 archived-record checks, one Python AST parse and whitespace validation passed.

All [12 local sidebar regressions](evidence/UI-05-07-sidebar-local-2026-11-09.json) and [six local chart regressions](evidence/UI-05-07-chart-local-2026-11-09.json) passed. Native Chrome DevTools separately confirmed Right-arrow range activation, pin fill/foreground, the pinned marker and readable warning rows; the warning screenshot was visually inspected inline. Its file-path writer rejected both configured local roots, so generated matrix captures are retained through the existing runner. Source checks confirm the equity calculation, equity renderer and strategy renderer are byte-identical to the prior source; data and design tokens are unchanged.

Published source `7bbe5a4cf6344edbe202e36345c3a62a29de6bb2` after [exact-commit CI success](https://github.com/EricOsas/edgeos/actions/runs/42583776733) to [production](https://keen-mango-7h4k.here.now/) at `01M6ZNS3ZSDJHAY2BKCBT1DBT4`. The reviewed package matched committed blobs exactly. Fresh owner baseline and independent post-publication readback verified all 24 hashes, sizes and types; only HTML/CSS/JS changed, 21 assets unchanged. [Release proof](evidence/UI-05-07-controls-release-2026-11-09.json). Public CSS/JS/dataset hashes and cache references match the source.

All 30 production cases passed: [12 control cases](evidence/UI-05-07-controls-live-2026-11-09.json), [12 sidebar regressions](evidence/UI-05-07-sidebar-live-2026-11-09.json) and [six chart regressions](evidence/UI-05-07-chart-live-2026-11-09.json). [Native DevTools](evidence/UI-05-07-native-live-2026-11-09.json) separately confirms grey resting selection, pin fill/action, blue pinned navigation and readable warning lines in both themes, plus Right/Left range activation. [Selected-control hover](evidence/UI-05-07-selected-hover-live-2026-11-09.json) is blue/white for both the active range and pinned button. The initial native screenshot writer/path and Windows command-length failures did not change runtime; matrix captures and inline visual inspection provide the retained visual proof.

Physical Android/iPhone acceptance is the user's gate; browser emulation does not establish it. UI-05/UI-07 remain Awaiting User Verification; UI-04 is Closed/User Verified. The saved mobile scope is unchanged and available for its later reviewed batch.

**Codex — EdgeOS implementation agent**
