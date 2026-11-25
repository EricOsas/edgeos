# Library presentation and curve reveal implementation plan

> **For agentic workers:** Follow the executing-plans / TDD checkpoints below; one writer owns the existing UI files. No production deployment, push or merge is authorized by this plan.

**Goal:** Deliver the owner's 2026-11-25 List / Tiles / Cards Library correction, including icon controls, All / MT5 / NT8 filtering, on-demand search and once-per-cycle card-curve reveals.

**Authority/design:** Direct owner request in this thread, with local-only design review approved by the continuing ChatGPT coordinator at `https://chatgpt.com/c/6b074665-e174-83ea-833e-829e94af97bc`. The coordinator clarified that view switches do not reset completed reveals. Ordinary scroll, resize and theme changes never replay them. Library re-entry, strategy open and actual platform/search filter changes reset the cycle. No current visual/user acceptance is implied.

**Architecture:** Retain the vanilla `js/app.js` Library renderer and existing records. One in-memory view/platform/query state drives inline buttons and the narrow-screen native dialog. Cards include a 120px canvas using each implementation's original recorded research-P&L curve; Tiles are compact horizontal content rows without plots; List retains its complete table. IntersectionObserver on `.canvas` triggers a native time-based clip reveal, with explicit observer/animation cleanup and fully static reduced-motion/failure states. A scroll timeline would rewind on scrolling and is deliberately not used for this once-per-cycle effect.

**Tech stack:** Existing HTML/CSS/JavaScript, Canvas, ResizeObserver, IntersectionObserver, Web Animations and native `<dialog>`; Chrome 101 floor, no package/framework/polyfill addition.

## Files and boundaries

- Modify `index.html`: right-aligned icon view/platform controls, hidden-until-open search, compact chooser and result/empty states. Preserve Accounts and all existing navigation/detail elements.
- Modify `js/app.js`: Library-only state, rendering, curve drawing/reveal lifecycle, search and dialog handlers; bounded hooks in existing route/theme/content-width owners. Do not edit trading/account calculations or source data.
- Modify `css/app.css`: distinct Card/Tile density, contained responsive toolbar/search/dialog, accessible focus/44px targets and static reduced-motion state. Preserve the interrupted Accounts corrections.
- Tests: `tests/library-view.test.mjs`, runnable browser checks and the existing NQ profile gate; full `tests/*.test.mjs` and public/privacy/data checks.
- Canonical checkpoint: existing state/backlog/changelog and `AI-HANDOFF.md`; append dated evidence, never replace historical records or rewrite the original proposal.

## Checkpoints

- [x] Read governance, fresh Git/issues, existing Graphify and current source; verify no active peer writer.
- [x] Baseline `node --test tests/*.test.mjs`: 245 pass / 0 fail; internal Wrangler manifest proof skipped and not claimed.
- [x] RED `node --test tests/library-view.test.mjs`: 0 pass / 6 fail; old Grid default, missing Tiles/storage behavior, shared filtering and reveal lifecycle caught.
- [x] Implement Cards default, retain in-memory selection if preference storage fails, filter by exact platform plus text without modifying records.
  ```js
  const rows = sortRows(STATE.strategies).filter(s =>
    (STATE.libPlatform === 'all' || !STATE.libPlatform || s.platform === STATE.libPlatform) &&
    (s.name + ' ' + s.platform + ' ' + (s.instrument || '')).toLowerCase().includes((STATE.libFilter || '').toLowerCase()));
  ```
- [x] Implement independent, once-per-cycle native reveals; cancel stale work before replacing cards; redraw on size/theme changes without clearing completed keys. Missing/malformed curves show unavailable, not invented points; source dates/values/endpoints remain unchanged.
  ```js
  // View change retains completed keys. Navigation or a real filter change clears them.
  clearLibraryCurves(false);
  // Reveal only the canvas; the keyboard-focusable card is never clipped.
  canvas.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}], {duration:900,easing:'linear'});
  ```
- [x] Implement native dialog and Chrome-101-compatible light dismissal requiring press/release outside its bounds. Use native focus containment/Escape; no custom focus trap. Search starts closed, focuses on expansion and clears an invisible query on collapse.
  ```js
  options.showModal();
  // Native close/form-method=dialog owns close and Escape.
  searchToggle.setAttribute('aria-expanded', String(open));
  input.hidden = !open;
  ```
- [x] GREEN targeted tests, then full suite; compute HTML cache references with Node SHA-256 after CRLF→LF normalization.
  ```sh
  node --test tests/library-view.test.mjs
  node --test tests/*.test.mjs
  node --check js/app.js
  node tests/strategy-data-check.mjs
  node tests/ui-corrections-check.mjs
  ```
- [x] Observe desktop/phone in both themes, distinct Tiles/Cards, All/MT5/NT8 counts, search/empty/reset, keyboard operation, dialog close/Escape/light dismissal, reduced motion and intermediate line-reveal frames. Verify source-key/endpoint parity and no account/provider calls from Library. Chrome 101 evidence is separate from physical-device acceptance.
- [ ] Independently review the finished local diff within the same brief; record exact results and unresolved findings before a local commit. Explicitly stage only this bounded batch; no deployment, shared-history rewrite or broad staging.

## Preservation correction

The initial plan message incorrectly said the Myfxbook login form was missing. Fresh source/DOM verification found one working copy inside Integrations; the interrupted edit correctly removed a duplicate from Settings. Preserve it and verify its opening route. No form restoration or backend change is required.

**Local result (2026-11-25):** `node --test tests/*.test.mjs` 256/256 and Chrome 101 matrix 18/18; local-only screenshots and evidence are recorded in `AI-HANDOFF.md`. No production deployment or user acceptance is implied. The independent-review checkpoint above remains open until a second reviewer records findings.

**DeepAI**
