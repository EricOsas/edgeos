# [zai-assist] Batch 1 — WEB-01 heading hierarchy + head hardening (2026-12-14)

Provenance: delivered by the **Z.ai assistant** (Eric's IM-side AI) at Eric's direct request
while his laptop (the OpenCode agent host) is down, **not** by the OpenCode/DeepAI agent.
Scope was user-confirmed before implementation: fix the verified WEB-01/UI-08/UI-18/UI-09
gaps, stay out of the strategy-detail Results-tab lane the agent last touched (open PR #53)
and out of `js/app.js` / `css/app.css` (not round-trippable from the assistant environment).
Guidance frame: [googlechrome/modern-web-guidance](https://github.com/googlechrome/modern-web-guidance)
(Baseline "widely available" features only; every shipped feature is Baseline-widely-available
and was browser-verified before push).

Every commit in this batch is prefixed **`[zai-assist]`** so the implementation agent can
attribute, grep and revert these changes at any time.

## Delivered items

1. **Heading hierarchy (#46 WEB-01, P2)** — 16 `.card-head` headings promoted `h3 → h2`
   across Overview (Portfolio equity, Strategy monitor, Needs attention), Accounts
   (Accounts, Account growth, Assets traded, Open trades and orders, Recent history),
   Settings (Accounts, Data & Sync, Timezone & reporting, Theme, Display) and Integrations
   (Myfxbook logins, Native MT5 connector, Connection details). This removes every
   `h1 → h3` skipped-level violation outside the strategy-detail view. Pre-existing correct
   outlines (Portfolio book heads, Research workspace) and the dialog-surface h1 convention
   are unchanged and are now pinned by a regression test.
2. **Pixel-neutral parity rule** — a small commented `<style>` block before the
   `css/app.css` link replicates `.card-head h3` metrics (16px/600/var(--text)/
   letter-spacing 0 + `overflow-wrap: anywhere` + the `:where(.canvas.compact)` 14px
   override) for promoted h2s via `.card-head h2:not(.acc-page-title)`. The `:not()` guard
   keeps the pre-existing `.acc-page-title` h2s and `.sr-frame` h2s on their own app.css
   rules; app.css wins equal-specificity ties because the block precedes the link.
3. **Content-Security-Policy (#46 WEB-01)** — added as a `<meta http-equiv>` (static assets
   carry no CSP header from the Worker today). `default-src 'self'`;
   `script-src 'self'` + sha256 hashes of the two known inline scripts (startup theme boot,
   service-worker registration); `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`
   ('unsafe-inline' is required by the pervasive `style=""` attributes; hashed styles were
   rejected as high-churn for the implementation agent); `font-src` fonts.gstatic.com;
   `img-src 'self' data:` (SVG favicon); `connect-src 'self'` + the `edgeos-ai-endpoint`
   origin; `object-src 'none'; base-uri 'self'; form-action 'self'; worker-src 'self'`.
   No frame-ancestors/sandbox/report-uri (ignored in meta CSP).
4. **theme-color (#9 UI-08, bounded)** — two `<meta name="theme-color">` entries with
   `prefers-color-scheme` media: dark `#0b0d12`, light `#f5f7fb` (the exact `--ground`
   tokens). This is the browser-supported part of UI-08. Research conclusion recorded below:
   browsers do not expose a usable system-accent palette to ordinary websites, so the
   adaptive-accent part of UI-08 cannot ship honestly today.
5. **Favicon** — inline SVG data-URI `<link rel="icon">`: accent-blue rounded square
   (#4b8ff7) with a single white "e" (legible at 16px, high contrast on both light and dark
   tab strips; verified visually at 16/32/64px and against a dark strip). No new runtime
   asset file, no `.assetsignore`/publisher-package change. Safari gets no icon (SVG favicon
   unsupported there) — same as before, no regression.
6. **UI-18 bounded button audit + fixes (#18, P1)** — headless sweep of all surfaces at
   1440px and 390px, both themes. All 33 visible buttons on the audited surfaces have
   accessible names and ≥24px hit areas. Fixes: explicit `type="button"` added to 14
   out-of-lane buttons (6 Overview time-range, 3 Settings theme, pin-toggle, phone-more,
   acc-signout, acc-back, btn-refresh) and one markup typo (`class="small small
   muted-label"` → `class="small muted-label"`). `#monitor-prev`'s `cursor: default` was
   verified intentional (`aria-disabled="true"` on page 1), not a defect.

## Verification evidence (local replica of exact HEAD bytes, 127.0.0.1:8765)

- Byte-identity: pre-change baseline `git hash-object index.html` = `4e73cc6a45415bf4770754a9b8bcd1ae2149952b`
  (the then-HEAD blob); shipped file local `git hash-object` = `b6226e669dbe11858919addfefb7f38580b5b788`,
  all 77 changed lines matching the shipped diff (+47/−30 exactly); data/*.json sha256 prefixes
  match the tokens embedded in js/app.js, and css/js/sw bytes match the live cache tokens
  (`css/app.css?v=4fda3be358a9`, `js/app.js?v=f2ebcf58efe3`).
- **Pixel diff vs production**: 0 differing pixels of 1,296,000 at 1440×900 dark theme,
  after both edit passes (semantics-only changes are visually invisible).
- **Computed-style parity**: every promoted h2 computes `16px / 600 / lh 24.8px / margins 0 /
  overflow-wrap anywhere` — identical to the untouched strategy-detail `.card-head` h3
  reference in the same render; `.acc-page-title` h2s keep `700 / 20.8px`. Compact mode
  (390px, `.canvas.compact`): 14px, matching the h3 override.
- **Accessibility tree** (headless Chrome): `heading "Overview" [level=1]` →
  `heading "Portfolio equity" [level=2]`, `heading "Strategy monitor" [level=2]`.
- **Console/errors**: zero console messages and zero page errors across: cold boot, all 8
  nav views, the Integrations sheet, a strategy-detail deep link (`#detail/MT5/Gold X9
  (Very high)`), the Library options dialog open/close, theme switching, and 390/1440
  viewports. No CSP violations.
- **Favicon**: visually verified via VLM at 16/32/64px and on a dark strip (first candidate
  rejected: dark mark illegible at 16px and low-contrast on dark strips).
- **Regression gate**: `tests/heading-outline-check.mjs` passes on the shipped file and
  fails on the pre-change file (negative control; first failing assert: "Portfolio equity
  must appear 1x as h2, found 0"). Landed on main as `cd45ad5`; the `checks.yml` wiring is
  prepared but blocked by the integration's missing `workflows` permission (details in the
  revert guide) — until wired, run it locally: `node tests/heading-outline-check.mjs`.

## Boundaries recorded for the implementation agent (not touched, deliberately)

- **Strategy-detail lane** (PR #53 area): the 3 remaining `.card-head` h3s (Strategy
  profile, Strategy equity, Showcase run) and 15 showcase `h4` subheads keep `h1 → h3` skips;
  9 buttons there still lack `type="button"` (detail-close, 5 detail tabs, trades
  retry/prev/next). Fold these into the agent's next detail batch — the new test allows
  exactly this list.
- **UI-09 KPI definitions (#10)**: Max Drawdown peak→trough dates + elapsed duration are
  delivered and verified live (e.g. `2024-08-06 → 2024-10-17 · 72d`). The 3–4-word KPI
  definitions require `renderKpis()` in `js/app.js` (both the Overview strip `#kpis` and the
  Accounts strip `#acc-kpis` are JS-rendered) — out of the assistant's reachable surface.
  Spec for the agent: add a `title`/`aria-label`-style short definition per KPI cell
  (suggested: Total P&L → "net of all costs"; Positive-day P&L → "sum of winning days";
  Winning days → "share of profitable days"; Max drawdown → "largest peak-to-trough loss")
  in the same `esc()`-safe pattern as the existing labels.
- **UI-08 adaptive accent (#9)**: no browser/OS API exposes a wallpaper-derived or system
  accent palette to ordinary websites (`accent-color` CSS only affects form controls, and
  the site uses custom controls). Per the issue's own guidance ("Do not claim unsupported
  APIs exist"), the honest outcome is: keep the default brand palette; browser-chrome tint
  via `theme-color` is shipped. Manual theme toggling does not re-write the static metas
  (they follow `prefers-color-scheme` only) — acceptable because the default theme tracks
  the system; note if stricter sync is wanted, app.js would need to update the metas on toggle.
- **`css/design-tokens.css` is dead runtime code**: not linked from index.html and not
  @imported by app.css (verified against HEAD bytes; its `.nav/.topbar/.kpi-tile` classes
  do not exist in the live markup). It remains in the deploy whitelist and publisher
  package. Recorded for a future cleanup decision; not removed in this batch.
- **Heading census after batch**: 14 h1 (8 views + detail view + 6 dialog headings, plus
  the JS-populated chat-history-dialog container with none), 22 h2, 18 h3, 15 h4, 1 h5.
  The h5 is `#detail-period-title` inside Net-P&L-by-period (h4 section → h5, no skip).

## Revert guide

- Commit 1 `b1ec40f` (index.html): revert restores h3 card heads, removes CSP/theme-color/favicon
  and the parity `<style>` — the file is self-contained, safe to revert alone.
- Commit `cd45ad5` (`tests/heading-outline-check.mjs`): revert together with commit 1 (the
  test asserts commit 1's state).
- `checks.yml` wiring — blocked at push time: the GitHub App integration lacks the
  `workflows` permission (403 on `.github/workflows/*`), so the two-line diff must be
  applied by the owner (or after re-granting the permission): in the "Check JavaScript
  syntax" step add `node --check tests/heading-outline-check.mjs`; in the "Check adaptive
  source invariants" step add `node tests/heading-outline-check.mjs` after
  `node tests/ui-corrections-check.mjs`. Base blob `946d93a5452e3add16dcce884dd3863cf61f5110`.
- The handoff document commit (this file): doc-only.
- **If any inline `<script>` in index.html is edited later, its CSP sha256 hash must be
  recomputed in the same commit** — `tests/heading-outline-check.mjs` enforces this once
  wired into CI; until then run it locally (`node tests/heading-outline-check.mjs`).

## Registry impact

#46 (WEB-01): headings subset + CSP shipped → remains open for Baseline policy record,
LCP/INP/CLS measurement and the remaining detail-lane items; propose
Awaiting-User-Verification for the shipped subset. #9 (UI-08): bounded theme-color +
research conclusion recorded → propose Awaiting-User-Verification, issue stays open for
the owner's live check. #18 (UI-18): audit + bounded fixes shipped, broader audit remains
backlog. #10 (UI-09): Max DD verified live; definitions spec handed to the agent.
