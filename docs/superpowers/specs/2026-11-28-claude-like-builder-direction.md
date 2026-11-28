# Claude-informed Builder direction (proposed, not approved)

**Status:** proposal only. This is not an approved design, and no implementation may start from it until the owner explicitly selects a scope. It does not authorize copying Claude's name, logo, wordmark, exact palette or proprietary typefaces.

## Why this is separate from the accent frame

The owner's report is accurate: sharing an 80px composer and a chatbox does not create a Claude-like feel. Those are scale matches, not a visual system. A real resemblance comes from the page's editorial rhythm, warmth, typography and reading column. Changing only the composer border cannot deliver it, and pretending otherwise would repeat the same miss.

## What creates the feel (observable, not cosmetic)

1. **Warm paper, not cool application chrome.** Light canvas is a soft off-white with a faint warm cast; dark is a warm charcoal, not blue-black. Boxes disappear in favor of the page surface and hairline rules.
2. **Editorial display type.** Builder headings and assistant prose use one restrained serif; controls and data stay in Public Sans/IBM Plex Mono. Serif is used for reading, not for buttons or numbers.
3. **One calm reading column.** Desktop has a narrow conversation index and a bounded reading measure (about 620–680px), with generous top/bottom space. Mobile is a single column with 20px gutters. There are no repeated card grids.
4. **Quiet controls.** Flat icon buttons, 1px dividers, no heavy shadows, no gradient/glow decoration. The accent is used for focus and one primary action, not every surface.
5. **A composer that belongs to the page.** Keep the owner-approved 80px height, 14px radius, 8px padding, 21px input, 28px controls and permanent accent frame. It sits on the paper as a framed writing area, not a floating widget.
6. **Human message cadence.** Assistant responses read as short editorials: small mono role label, serif body, generous line-height, no chat bubbles. User messages are compact sans text aligned to the same measure.

## Proposed first slice

Scope: **Builder only**, light and dark, CSS custom properties scoped to the Builder section. No change to the three-model allowlist, API, prompts, routing, chat storage, composer geometry or global site theme.

- Introduce one display serif (proposal: Source Serif 4 or Newsreader, one family, two weights) loaded only on the Builder route if practical.
- Replace Builder card containers with a warm paper surface, hairline dividers and a single reading column; add a quiet left index on wide desktop.
- Restyle message presentation (role label + serif assistant text, no bubbles).
- Keep the existing accent frame and blue functional accent; optionally use a muted clay tone only for editorial labels, subject to owner choice.
- Preserve all current focus, forced-colors, reduced-motion and keyboard behavior.

**Non-goals:** Claude branding or exact color/font copying; global retheme of Overview, Accounts or Settings; moving the composer; changing model controls; motion-heavy transitions; any data or backend change.

## Acceptance gate

- Captured at 390, 465, 768 and 1440 in both themes, with the owner comparing the Builder to the reference rather than to a checklist.
- Composer remains 80px high, 14px radius, 8px padding, 21px textarea, 28px send, with the permanent accent frame.
- No horizontal overflow; body text at least 4.5:1, UI boundaries at least 3:1; visible keyboard focus; forced-colors fallback.
- No console errors, no model/API/account mutation, no data changes, and a one-commit visual rollback.

## Decision requested

- **A.** Approve the full Builder-only first slice above, with a written implementation plan before code.
- **B.** Approve only the type-and-surface layer (warm paper + serif headings/assistant text), keeping the current layout.
- **C.** Keep the current Builder and proceed to #12/#21 Overview work first.
- **D.** Provide a reference screenshot and name the exact surfaces/scope to change.

