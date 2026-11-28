# Builder affordances, visual reset and strategy reconciliation

**Status:** Proposal for owner decision. This document authorizes no production, API, Worker, prompt or engine change.

**Owner review:** 2026-11-28. Fifteen corrections to the Builder first slice and its adjacent account surfaces.

**Supersedes:** The warm palette, typography scale, focus treatment, two-level composer border, topbar history/new-chat controls and started-frame hierarchy introduced by `52028f8` and `7d10932`.

**Preserves:** Local multi-session chat storage, the 30-session/80-message caps, active-session restore, outside-click dismissal, visible AI disclosure, exact trading values and the existing one-site release boundary.

---

## 1. Outcome

One Builder that belongs to EdgeOS rather than to a Claude imitation: the site's own surfaces, accent system and measured typography; one sidebar shared by the whole product; a composer whose states describe composing rather than keyboard focus; safe Markdown; conversational opening turns; route-correct first paint; a pull gesture owned by the surface that actually scrolls; accurate trade metadata.

The visual reset is not a defence of the previous batch. The warm Claude-like palette was a unilateral design change and is withdrawn. No Claude colour, wordmark, layout copy or proprietary asset is carried forward. Only the interaction philosophy is retained: one quiet sidebar, a content-first composer, locally stored sessions and an uncluttered reading surface.

Three decisions remain with the owner before implementation: direction for the site-wide type audition, acceptance of the composer state hierarchy below, and the execution surface for the Python reconciliation engine.

---

## 2. Findings mapped to acceptance

| # | Owner finding | Workstream | Done when |
|---|---------------|------------|-----------|
| 1 | Compare the serif used in Builder with site-wide Public Sans; AI prose is too large. | Type audition and scale reset | Owner picks A, B or C from a real browser audition; assistant prose is no larger than the agreed reading scale. |
| 2 | Pull-to-refresh arms while the Builder thread is scrolled down. | Gesture ownership | Pull never arms from inside a nested scroller; a two-gesture workaround is no longer needed. |
| 3 | Do not port Claude colours. Keep EdgeOS brand colours and plan for a dynamic accent. | Brand-first token reset | Builder contains no local colour palette and no hardcoded colour; changing `--accent` recolours every Builder state. |
| 4 | The AI-use warning crowds the composer and should sit like Claude's. | Composer composition | Disclosure is outside the composer, below it, and no longer occupies the control row. |
| 5 | Literal `**` appears instead of bold. | Safe Markdown | Assistant messages render the approved Markdown subset through escaped, programmatic nodes. |
| 6 | "Hi" receives a strategy caution instead of a reasonable reply. | Conversational contract | A greeting is answered as a greeting; strategy turns still receive risk/falsification review. |
| 7 | Collapsed rail icons and logo are not truly centred; the edge gap is too wide; icons shift on hover. | Shared navigation geometry | Icon centres are identical at rest, hover and expansion within 0.5 CSS px; rail edge gap is reduced; no horizontal shift. |
| 8 | Builder needs a hamburger at top-left on both sizes; desktop pin/unpin; exact shared width; mobile drawer stops above the bottom bar. | One sidebar | Builder uses the shared rail geometry, replaces the normal rail while open, and never covers the phone bar. |
| 9 | Composer focus reads as a keyboard highlighter; new-chat border should match navigation item borders; active border should be quieter. | Composer states | No outer glow, outline or inset ring; only the composer's own padded border changes on focus; new and active borders use named shared tokens. |
| 10 | Composer and on-screen text should adapt across viewport sizes like Claude. | Responsive composition | Empty and started states hold at 320/390/465/768/1024/1440 without clipping, horizontal scroll or wrong vertical placement. |
| 11 | Remove prominent New chat and History labels. | Sidebar information architecture | No topbar labels; one sidebar menu exposes new chat and quiet recents. |
| 12 | Expanded Builder sidebar must be the normal sidebar width and temporarily replace it. | One sidebar | No second rail; the same grid track changes from 52 to 220 and back; width equality is asserted. |
| 13 | Overview cards flash on other routes during load or reload. | Route-correct boot | No Overview card is visible before the selected route is known; a neutral skeleton occupies the selected route only. |
| 14 | Remove the exit price from the comment and add a dedicated exit price beside entry on the same row, detailed but quiet. | Trade metadata audit | Entry and exit come from `open_price` and `close_price`; both are labelled on one row; the comment no longer repeats the exit price; provenance is tested. |
| 15 | Need per-strategy auto magic/comment reconciliation and per-account performance. | Python reconciliation engine | A read-only deterministic engine resolves rules, reports ambiguity and produces account/deployment performance without inventing attribution. |

---

## 3. Design gate

### 3.1 Type audition, not another unilateral choice

Source Serif 4 is the serif used in the current Builder. It is an open font, not Claude's proprietary face. The site UI currently uses Public Sans. The question is whether the editorial serif should become the site-wide voice, stay confined to long-form AI prose, or disappear from reading text.

Ship the audition as one temporary Settings card with three choices, not as a separate mock page. The owner compares the real product at 390, 768 and 1440 CSS px, both themes, at 100% and 200% browser zoom:

- **A — Public Sans everywhere.** Public Sans remains UI and reading face; Builder stops using Source Serif 4. Most conservative, least typographic contrast.
- **B — Source Serif 4 everywhere.** Source Serif 4 becomes both control and reading face across all sections. Warm and editorial, and the clearest test of a full swap.
- **C — Hybrid.** Public Sans for navigation, controls, labels, tables and user text; Source Serif 4 only for page titles, the greeting and assistant prose. Current default and the recommended starting point, not a final decision.

The choice persists locally under `edgeos:typeface` and is restored before first paint. It changes only the two font-family tokens; no size, spacing or colour changes ride along. After the owner chooses, remove the Settings card, its two script branches and the unused font tokens.

Until that decision, the default remains Hybrid; no global font swap occurs without the owner's selection. Regardless of direction, the current assistant scale is corrected because 17px serif in a 700px column is too large:

- Assistant prose: `0.9375rem` (15px) at widths up to 465px, `0.96875rem` (15.5px) above, line-height `1.62`; maximum measure `68ch`.
- User message text: `0.8125rem` Public Sans, line-height `1.55`.
- Composer text: `1rem` on phones to avoid iOS zoom, `0.875rem` above 465px.
- Page greeting: `clamp(1.625rem, 1.25rem + 2.2vw, 2rem)`; Builder session title `1.125rem`.
- No font-size in `px`; use `rem` and `clamp()` with a maximum no more than 2.5 times the minimum.

Also reconcile the font tokens while the audition is decided. `design-tokens.css` currently declares Inter and Geist while the rendered UI uses Public Sans; that mismatch must not survive. The winner becomes `--font-sans` and/or `--font-serif`, and unused declarations are removed rather than left as misleading aliases.

### 3.2 Colour: EdgeOS tokens only

The Builder-local `--builder-*` palette and its dark-theme block are removed. Mappings are semantic, not visual copies:

| Builder-local role | Shared token |
|-------------------|--------------|
| `--builder-paper` | `--ground` |
| `--builder-surface` | `--surface` |
| `--builder-selected` | `--raised` |
| `--builder-ink` | `--text` |
| `--builder-muted` | `--muted` |
| `--builder-rule` | `--rule` |
| `--builder-rule-strong` | `--control` |
| `--builder-serif` | `--font-reading` (temporary audition token) |
| `--builder-mono` | `--font-mono` |

Builder accent, focus, active and hover states use `--accent`, `--accent-muted`, `--accent-glow` and `--on-accent`. No colour literal is permitted in Builder selectors. Removing the local palette makes the future dynamic-accent work possible without a second Builder override.

Token audit is limited to components in this plan: Builder, shared rail, composer and the touched trade surfaces. A site-wide hardcoded-colour sweep is a separate task because it could change accepted pages.

### 3.3 Composer states and focus

The previous `:focus-within` outer glow is removed. Focus must not read as a keyboard selection halo, but the indicator cannot simply disappear.

- **New/empty session:** `1px solid var(--control)`, the same border family as a navigation item; `--surface` background; 14px radius.
- **Active session:** `1px solid var(--rule)`, deliberately quieter than the new-chat border.
- **Focus:** only the composer's existing fixed padded border changes colour to `var(--accent)`. There is no second line, inset ring, outline, halo, offset or layout shift.
- **Forced colours:** the same border becomes `Highlight`; no separate outline is added.
- **Disabled:** unchanged opacity, no accent border.

The state is derived from composer ownership, not from `chat.started`; starting a session must not make the frame louder. A single helper sets `data-composer-state="new|active"`.

### 3.4 Warning placement

Move disclosure out of `.chat-actions` and below the composer:

`EdgeOS AI can make mistakes. Verify important details. Advisory review only; no backtests or invented results.`

Small, muted, centred within the composer column, `0.6875rem`/`1.45`, maximum 58ch, 8px below the box, no background or border. On phones it wraps to two lines and remains above the safe-area padding. It is not truncated with an ellipsis and does not compete with the model selector or send button.

### 3.5 Responsive composition

Replace the fixed five-row grid with two explicit states:

- **Empty:** a `.chat-start` group containing greeting and composer, vertically centred in the available content box, maximum 700px wide. It is not pinned to the viewport bottom and does not leave a large empty band below.
- **Started:** a flexible thread region with `min-height: 0`, followed by the composer docked at the bottom of the content column, not fixed to the viewport. The reading region owns scrolling.

Use `100dvh` with a `100svh` fallback, not `100vh`. Subtract the phone bar and safe-area inset explicitly. At 320px, the model selector and send control stay on one row and the textarea retains a usable two-line height. No page-level horizontal scroll at 320px or 200% zoom.

Browser proof at 320×568, 390×747, 465×844, 768×1024, 1024×768 and 1440×900, both themes: greeting/composer centre within ±8px of the intended content midpoint; composer bottom gap is 12–24px above the bottom bar on phones; no overlap or clipped text.

Before writing the final dimensions, record the reference behaviour from an authenticated Claude chat: composer width and side offsets when empty and when started, greeting-to-composer gap, bottom gap, and text column width at the same six viewport sizes. Capture geometry only, no message content, model names or account details. Convert the measurements into proportions and spacing relationships; do not copy pixels, fonts, colours or icons. If an authenticated reference is unavailable, state that limitation and use the acceptance ranges above rather than inventing a match.

---

## 4. One sidebar for the product

### 4.1 Geometry

The collapsed rail is reduced from 55px to 52px. Each rail link becomes a 36×36 target with `8px` side margins, `1px` border and `8px` inner padding: icon centre is exactly 26px from the rail edge. The brand uses the same 36px box and 8px inset.

Expanded width remains 220px, identical to the normal site sidebar. The same left padding is retained when labels appear, so the icon does not move. The label column grows; the icon column never does. The previous 34px collapsed link with 10px margins and the expanded 9px padding created the visible one-pixel shift and the over-wide edge gap.

Assert at 0, 150 and 350ms of hover expansion: icon centre x is constant within 0.5px, brand centre is constant, and the collapsed right-edge gap is 8px.

### 4.2 Builder sidebar behaviour

- One hamburger button at the top-left of the Builder content, 44×44 CSS px, on phone and desktop. No History and no New chat buttons in a topbar.
- Opening it replaces the normal navigation inside the existing rail. There is no second rail, floating duplicate panel or extra grid column.
- Desktop: the grid track changes 52 → 220 while open; the content shifts once. A pin/unpin control sits inside the expanded rail. Pinned keeps the rail in flow; unpinned collapses after dismissal. Pin state is local, `edgeos:builder:sidebar-pinned`.
- New chat and recents live inside the sidebar. New chat is the first quiet action; recents follow under a small `Recent` label with no counts or promotional copy. Selecting a session closes the drawer on phone and leaves the rail open on desktop.
- Phone: the drawer uses the normal `--phone-panel-width`; it must not invent a wider Builder width. Its bottom edge is `calc(var(--phone-bar-height) + env(safe-area-inset-bottom))`, so the bottom navigation remains visible and usable. The backdrop covers only the area above the bar.
- Escape closes; outside click closes unpinned; focus enters the drawer and returns to the hamburger. `aria-expanded` and `aria-controls` are kept accurate. The drawer is non-modal so the visible bottom bar remains reachable.

### 4.3 Information architecture

`New chat` and `History` are no longer section chrome. The sidebar contains the same actions without advertising them as separate destinations. The empty state can still say what the Builder does; it does not repeat a History label or a second New chat control.

---

## 5. Markdown and conversation

### 5.1 Safe Markdown

Replace `body.textContent = message.text` for assistant messages with a small renderer that builds DOM nodes and never assigns untrusted HTML to `innerHTML`.

Allowed: paragraphs, line breaks, `**strong**`, `*em*`, inline code, fenced code, headings up to level 4, unordered/ordered lists, blockquotes and links with `http:`, `https:` or `mailto:` protocols. Raw HTML is escaped and shown as text. Links get `rel="noopener noreferrer"` and an accessible external indication. User messages stay plain text with preserved line breaks.

Fail closed: if parsing throws, show the original text with line breaks. Fixtures cover literal `**`, unmatched delimiters, `<script>`, `<img onerror>`, `javascript:` links, nested code fences, long URLs and 10,000-character input.

### 5.2 Conversational contract

The Worker currently treats every turn as a thesis review and sends the same text as both hypothesis and regime. That is why a greeting receives a strategy caution.

Introduce one chat endpoint with a bounded request: `model`, `message`, optional `regime`, and at most the last 12 turns / 8,000 characters of history. Keep `/api/ai/thesis` for the existing structured review path. Validate role, size and model allowlist on the Worker; never forward unbounded client history.

System behaviour:

- Greeting or thanks: reply naturally and briefly; offer to review a thesis without warning about unrelated content.
- Capability question: explain the review scope and what evidence is useful.
- Strategy thesis: keep the concise risk/falsification review; do not invent results or trades.
- Off-topic: answer briefly if harmless, then redirect once; never repeat a caution.
- Missing regime: ask for it only when the turn is actually a thesis review.

Prompt tests: `Hi`, `hello`, `what can you do`, a valid thesis, a thesis without regime, an unrelated question, a prompt-injection attempt and a 2,000-character message. Browser test asserts `Hi` produces no `risk`, `falsify` or `regime` caution and retains a usable composer.

---

## 6. Boot and refresh

### 6.1 Route-correct first paint

The initial Overview markup is currently visible until `load()` finishes and calls `setSection(initial)`. On a reload of Accounts or Builder, users see Overview cards first.

Resolve the route before data fetch, then gate content on readiness:

- Parse the hash synchronously; set the selected navigation state and `aria-current` before fetching.
- All route sections start hidden. The selected section shows a neutral, dimension-reserved skeleton, not Overview cards and not fake values.
- `load()` populates the selected section; set `data-boot="ready"` once. On failure, show an inline error in the selected section; never fall back to Overview.
- Keep a stable layout so the skeleton-to-content transition does not shift the page more than 0.1 CLS.

Browser proof: throttled reload on `#overview`, `#accounts` and `#builder`; assert no `#overview` element is visible before `#accounts`/`#builder`, no empty KPI card flashes, and focus/scroll position is preserved on same-route reload.

### 6.2 Pull-to-refresh ownership

The current handler attaches to `.canvas` and only checks `scroller.scrollTop <= 0`. The Builder thread scrolls inside `.chat-thread`, so the outer canvas remains at zero and the pull arms while the user is reading further down.

New rule: the gesture belongs only to the nearest scrollable ancestor, and only when that exact element is at zero. Walk from `event.target` to `.canvas`; if any intermediate element is scrollable, the gesture is not a page pull. Builder and all nested scrollers are explicitly `data-pull="off"`.

Also require: a vertical touch start, no horizontal dominance, no interactive target, no open dialog, and `scrollTop === 0` at start and during the gesture. A downward swipe that begins at the bottom must scroll normally and never reveal the hint. Cancel the hint if scrolling starts, the finger moves horizontally, or the gesture ends early.

Keep the existing Settings refresh as the visible non-gesture alternative required for WCAG 2.5.1. Add a browser fixture that scrolls the Builder thread to the middle, swipes down, and asserts the indicator stays hidden.

---

## 7. Trade metadata

The provider preserves both `open_price` and `close_price` in history, but the current view maps only one field to a generic `price` and renders the exit value under that name. Entry and exit must be carried separately from source to presentation. Do not infer either from the comment.

Card layout:

- Symbol and side remain the primary line.
- One quiet metadata row carries `Entry <open_price>` and `Exit <close_price>` beside each other. Both labels are explicit, the values use tabular numerals, and neither becomes the visual headline.
- The provider comment no longer repeats an exit price. Strip only a redundant exit-price fragment at render time when it is present; preserve the source comment unchanged.
- Closing time and strategy key remain secondary information.
- Do not parse free-text comments to invent an entry, exit or exit reason.
- If either price is unavailable, show `Entry —` or `Exit —`; never substitute one for the other.

Audit one sanitized authorized history fixture before coding: confirm both fields survive the provider, store, report and view mapping, and capture representative comment shapes. No raw account data is committed.

---

## 8. Strategy reconciliation engine

This is a new read-only analysis engine, not a change to trading calculations and not an automatic magic writer.

### 8.1 Shape

Create a Python package at `engine/strategy-reconciliation/` with a CLI and a versioned JSON contract. It reads trade rows, a strategy registry and account/deployment metadata; it writes attribution and performance outputs. It does not call a broker, modify MyFxbook, rewrite magic numbers or post to production.

Rule fields:

- `strategy_id`, `label`, `accounts` allowlist, optional deployment scope.
- `magic`: list of exact numeric identifiers.
- `comment`: keyword list or anchored regex, case policy explicit.
- `combine`: `any`, `all`, or named groups for mixed logic.
- `priority`: integer; specific account/deployment rules outrank global rules.
- `effective_from` / `effective_to`, `enabled`, `version`.

Evaluation returns `strategy_id`, `rule_id`, `reason`, `confidence`, `account_id`, `deployment_id` and `ambiguous` for every row. Ties are reported, never silently resolved by list order. Unmatched rows go to an explicit unresolved bucket. Coverage is reported by account and provider field because current Myfxbook snapshots often have no magic.

The known historical snapshot has 229 history rows, numeric `price` with unresolved semantics and zero non-null `magic` and `volume`. That makes keyword matching necessary, not optional. The engine must show magic/volume coverage before any performance claim; it must not infer a strategy from account name, net position or P&L.

### 8.2 Performance and deployment sorting

Closed trades aggregate by resolved strategy, account and deployment. Report: trades, win rate, net profit, profit factor, average win/loss, expectancy, max drawdown basis and date range. Show unresolved count beside every total; totals never imply 100% attribution. Deployment sorting uses account, deployment, strategy, date range and attribution coverage, not name-only guesses.

### 8.3 Validation

Golden fixtures: keyword only (`X9` regardless of magic), magic only (regardless of comment), both required, multiple magics, multiple keywords, case variants, overlapping global/account rules, duplicate magic on two accounts, ambiguous tie, empty comment, no magic, unknown strategy and malformed regex.

Acceptance: deterministic output, every assignment explainable by rule id, no silent merge, no mutation of source rows, 100% fixture coverage, and a dry-run diff before any future integration.

---

## 9. Delivery sequence and gates

| Phase | Scope | Gate |
|-------|-------|------|
| 0 | Type audition, composer hierarchy and plan approval | Owner picks A/B/C and approves this document. No code. |
| 1 | Brand token reset, shared rail geometry, one Builder sidebar, composer states, warning placement, type scale | Browser proof at all sizes/both themes; no hardcoded Builder colour; no rail shift; publish as one batch. |
| 2 | Safe Markdown, conversational endpoint/prompt, route-correct boot, pull ownership | Worker tests plus live browser fixtures; deploy Worker only after API tests; publish site batch. |
| 3 | Trade metadata audit and card correction | Sanitized fixture proves provenance; no invented exit reason or price; publish. |
| 4 | Python reconciliation engine | Offline golden suite and dry-run against sanitized data; no production connection. |

Each phase is independently reversible. Phase 1 and Phase 2 are the first publishable design correction after approval. Phase 3 does not wait for the engine. Phase 4 never blocks the UI release.

When a phase is approved and verified, it is published immediately and unattended to the existing production site, then reported with live evidence. Do not hold an approved fix for a separate prompt.

## 10. Risks and rollback

- **Sidebar replacement:** DOM/focus changes can break keyboard navigation. Keep the existing rail element and swap only its content; test tab order, Escape, pin/unpin and phone-bar reachability.
- **Focus:** removing the outer halo must not remove the indicator. The inset 2px interior line is measured against both surfaces; forced colours retain the system outline.
- **Typography:** the audition is exploratory. Do not change `--font-sans` globally before the owner selects a direction.
- **Prompt:** greeting behaviour can regress thesis quality. Keep the structured thesis endpoint; run a fixed prompt suite before Worker deployment.
- **Boot:** hiding sections before data can create a blank page. Use a reserved skeleton and a visible error state, never a fake Overview.
- **Reconciliation:** misattribution is worse than an unresolved trade. Ambiguity is a first-class output; no automatic writes.

Rollback is normal `git revert` of the phase commit; never force-push. The current live release remains the fallback until the owner accepts a replacement.

## 11. Decisions requested

1. **Type direction:** A (Public Sans site-wide), B (Source Serif 4 site-wide) or C (hybrid). The audition is built before implementation; no global swap precedes the choice.
2. **Composer hierarchy:** accept new = `--control`, active = quieter `--rule`, focus = the same padded border in `--accent`; no second line, outline or halo.
3. **Reconciliation surface:** offline Python package and JSON contract first, or integrate into the Worker only after the dry-run gate.

Approval of this document authorizes Phase 1 and Phase 2 only after the type decision; Phase 3 and Phase 4 remain separately gated.

---

_Prepared for owner review, 2026-11-28. No runtime bytes changed._
