# Claude-informed Builder first slice — implementation plan

**Status:** approved by direct owner instruction (option A, 2026-11-28); first slice implemented and published in `7d10932` (2026-11-28). This plan preceded code.

## Goal

Make the Builder feel like a warm editorial workspace rather than a generic dark chatbox, while preserving the approved composer scale, the three-model allowlist, advisory-only behavior, and every existing data/API boundary. The owner's specific corrections are part of the slice: Buy/Sell chips centred in trade cards, a dimmer two-level composer frame, a send control that matches the site accent, a standalone New chat control, visible local history, and backdrop dismissal for popups.

## Scope

Builder route only, plus the two shared corrections that the owner named: trade-card chip alignment and generic popup dismissal.

In scope: local conversation sessions and history list, New chat, mobile history drawer, warm paper/serif/reading-column styling, message presentation, composer state styling, send styling, and the approved existing composer geometry.

Out of scope: Claude branding or exact palette/font copying; changes to the model allowlist, API, prompts, chat transport, account data or backend; cloud-synced history; delete/rename of saved chats; global retheme of Overview/Accounts/Settings.

## Data model

Replace the single stored conversation with a versioned local list:

```js
{
  version: 1,
  activeId: "uuid" | null,
  sessions: [
    { id, title, messages: [{ role: "user"|"assistant", text }], updatedAt }
  ]
}
```

- Storage key `edgeos:builder:chats:v1`; active key `edgeos:builder:active` (or one object).
- Migrate the existing `edgeos:builder:chat:history` and `:title` values once, then remove the old keys.
- Cap at 30 sessions and 80 messages per session; fail closed on malformed storage.
- Never store credentials, model responses beyond the visible conversation, or account data.
- New chat creates no empty stored session until the first message. It clears the active view but keeps prior sessions.

## UI and layout

- Desktop: `chat-shell` is a warm paper surface with a 220–236px history rail and a 620–700px reading column. The rail contains a visible **New chat** button, "Recent" list, active state and empty state. No repeated cards.
- Mobile: a compact top bar exposes **History** and **New chat**. History opens the same rail as an off-canvas drawer with a backdrop; tapping outside or Escape closes it.
- Remove the plus button that hid New chat inside "Chat options". New chat is a first-class control, never nested in an attachments/options menu.
- Message rows use a small mono role label; assistant text uses the editorial serif, user text remains compact sans in a quiet paper bubble.
- Composer: permanent 1px frame in both states. Unstarted uses the faint rule; started uses the stronger navigation-active line. Focus adds only the existing low-opacity accent glow. No 2px bright accent border.
- Send: quiet navigation-active surface with accent icon at rest; fills with the site accent on hover/focus. Not a brighter independent blue.
- Trade cards: `.trade-side` is vertically centred against the full card at every width; mobile keeps the wrapped metadata stack.
- All open `<dialog>` elements dismiss when the pointer lands outside their bounds, except any future explicitly marked static confirmation. Native Escape remains.

## Typography and tokens

- Add Source Serif 4 (400/500) with `display=swap` and a Georgia fallback; use it only for Builder headings and assistant prose.
- Warm light tokens: paper `#f7f4ee`, surface `#fffdf8`, ink `#24211d`, muted `#6f675d`, rule `#e3dbce`, strong rule `#cfc3b2`.
- Warm dark tokens: paper `#1b1916`, surface `#23201c`, ink `#f1e9dd`, muted `#b0a596`, rule `#3a342c`, strong rule `#4a4237`.
- Keep the site accent for focus/links; no terracotta clone of Claude's identity.
- Both themes are explicit; no pure-white surface in dark mode.

## Files

- `index.html` — Builder shell/history markup, font link, cache-bust.
- `css/app.css` — scoped Builder tokens/layout/typography, composer states, send, trade chip centring.
- `js/app.js` — session storage/migration, history rendering, New chat, dark/light neutral state, generic dialog backdrop close.
- `tests/ai-composer-devtools.js` — new frame geometry/state, standalone New chat, history rail basics.
- `tests/accounts-ui-devtools.js` — trade chip vertical centre at 390/768/1440.
- New focused browser test for session persistence/history if the existing harness cannot cover it without a reload.
- Release docs after verification.

## Acceptance

1. At 390, 465, 768 and 1440 in both themes, the Builder has no horizontal overflow; assistant prose is readable at the approved measure; composer remains 80px high, 14px radius, 8px padding, 21px input, 28px send.
2. New chat is a visible control at every width; it is never inside the options/attachments button. Prior sessions remain listed and reopenable after reload.
3. Unstarted composer uses the faint frame; started uses the stronger nav-line frame; focus remains visible, including forced-colors; no bright 2px accent border.
4. Send button uses the site accent treatment, not a brighter fill.
5. Buy/Sell chip vertical centre is within 2px of card centre at 390, 768 and 1440.
6. Backdrop click closes open dialogs; Escape still works; no accidental close when clicking inside.
7. Node suite and Chrome 150/Chromium 101 browser gates pass; exact 12-asset publication and both-origin readback are repeated.

## Rollback

Revert the implementation commit, restore the previous 12 assets and republish. Never force-push. The previous live release remains `10c1743` / here.now `01M8GPAH77FT5T3WPS5AP0TR38`.

## Implementation record — 2026-11-28

Delivered in source `7d10932f15da77f79ba918a3ba79c64e56245cda` and published to both origins as `01M8GVAKM4XHXFE2DF6KSBW94N` / Worker `bb46ac80-0d12-4afa-9cce-617cf48c1071`. [Release record](../DEPLOYMENT.md#2026-11-28--claude-informed-builder-first-slice-7d10932).

Implemented: local session model with caps/migration, New chat, desktop Recent rail, mobile History drawer, message roles and serif prose, two-level 1px composer frame, quiet send, outside-click dialog dismissal, centered trade chips, and scoped warm-paper tokens/typography.

Verification: 265/265 Node tests; Chrome 150 at 390/465/768/1440; Chromium 101 at 390/1440; live Builder and Accounts at 390/1440 on both origins; exact 12-asset readback on here.now and exact 11-asset-plus-root readback on the Worker. One Worker Accounts 390 provider-logo wait passed on immediate rerun.

Deferred as planned: cloud-synced history, delete/rename, exact Claude branding, global retheme, API/prompt/transport changes, and any credential/allowance/backend work.

Rollback remains source `10c1743` / here.now `01M8GPAH77FT5T3WPS5AP0TR38`, with a scoped revert and exact republish; never force-push.

