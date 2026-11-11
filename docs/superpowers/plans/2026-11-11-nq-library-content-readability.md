# NQ / Library Content and Readability Implementation Plan

## Execution checkpoint — 2026-11-11

This table is the current execution record; the detailed checkboxes below preserve the originally authored plan. [Implementation/visual report](../../research/NQ-LIBRARY-2026-11-11.md), [sanitized local verification](../../research/evidence/NQ-LIBRARY-2026-11-11.json) and [D-33 release proof](../../research/evidence/NQ-LIBRARY-release-2026-11-11.json) contain the evidence.

| Planned work | Current result |
| --- | --- |
| Task 1: baseline and failing source proof | Complete. Six before captures; the current contract rejects immutable baseline content because NQ's source reference is absent. |
| Task 2: source-bound copy | Complete. Exact approved revision, eight mechanisms, source/result separation; every existing parameter value preserved. |
| Task 3: existing renderer/disclosure/navigation owners | Complete. Validated/escaped optional content and pre-fetch state reset; async identity guard retained. |
| Task 4: browser, data and visual gates | Complete. Focused 12/12, native 4/4, text-spacing 4/4, fixtures 5/5, detail 6/6, navigation 16/16, compatibility 18/18 in each browser, Chromium 101 NQ 6/6. Non-deploying suite passes, including the publisher's current 35 cases. |
| Task 5: review and local evidence | Complete. Independent product review found no Critical/Important defect; both test findings corrected. Before/after screenshot review and fresh final native Chrome proof pass. |
| Task 5: commit/CI/release/live/user gate | Delivery complete; user verification pending. Source `111a6bb`, exact-source CI success, D-32 base reconciliation, D-33 publication, 26 owner assets and live 68/68 verified. UI-14/LIB-01 remain open for the user's live test. |

The old owner-region blocker below is conditional history: a fresh owner GET now succeeds. CTX-02 remains plan-only; [Myfxbook](../../research/MYFXBOOK-FIRST-SLICE-2026-11-11.md) is the next product-design priority, with encrypted credential custody chosen by the user.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. The current session executes the runtime slice inline; a separate agent owns CTX-02 planning.

**Goal:** Deliver the approved UI-14/LIB-01 content/readability slice while preserving D-32 navigation, data and chart behavior.

**Architecture:** Extend the current vanilla profile renderer and native disclosure. Only the inspected NT8 NQ profile gains optional `source_reference` and `sections` fields; other profiles keep their existing content. Keep source-default explanation separate from historical-result attribution.

**Tech Stack:** HTML, existing CSS tokens, browser JavaScript, JSON, Node assertions and native Chrome DevTools/CDP.

---

## Authority and boundaries

- [Five explicit approvals](../../research/evidence/REVIEW-APPROVALS-2026-11-11.json) authorize this implementation; no repeated design question is needed.
- [Approved mechanism and layout](../../research/ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md), sections 1 and 4. Source revision `aaedab7ef29183d722e53377257de1443c38349a`, SHA-256 `2a9be5cadf668a77d37a6db01376c6caaa3441757dd931f37f8b1994e8b0a6f1`.
- Current NT8 profile already records target 0.8 and Fixed 1 contract; retain every parameter value. Provider showcase 6 contracts/0.3 ATR, older descriptions and unmapped historical results remain separate.
- Work in the existing project checkout under its normal main-branch delivery protocol. Preserve user/parallel-agent files and stage only the reviewed batch.
- Existing design system governs this component repair. Use native disclosure, 13px readable copy, 1.6 leading, 12–16px separation, 44px summary target and existing muted/text/accent tokens. No new design system is needed.
- Full Library gallery/tabs, identity/query foundations, trading logic and CTX-02 implementation are outside this slice.

## File ownership

| File | Responsibility |
|---|---|
| `index.html` | Phone label and visible profile/version note |
| `css/app.css` | Scoped disclosure rhythm, full summary text, long-reference wrapping |
| `js/app.js` | Header asset deduplication, optional mechanism rendering, stale-state reset |
| `data/strategy-profiles.json` | Sanitized, exact-source NT8 NQ explanatory content only |
| `tests/strategy-data-check.mjs` | Existing public-profile allowlist extended for the exact NQ exemplar |
| `tests/nq-library-devtools.js` | User-visible source/result separation, cross-profile reset and readable disclosure |
| `docs/research/evidence/NQ-LIBRARY-2026-11-11.json` | Sanitized verification/release boundary and screenshot hashes |
| Governance/index files | Approval, delivery and next-gate checkpoint |

## Task 1 — Capture baseline and meaningful failing proof

- [x] Read fresh Git/GitHub state and query current Graphify ownership. Baseline main: `7fc641c`; graph native owners include `renderStrategyProfile`, `renderDetail`, `renderLibrary`.
- [x] Run `node tests/strategy-data-check.mjs` and `node tests/mobile-adaptive-check.mjs`: both pass before changes.
- [ ] Capture the existing NQ detail in native Chrome at phone/tablet/desktop widths and both themes; keep images local.
- [ ] Extend the existing public-profile test to require the exact approved source reference for `NT8::NQ Precision Bot`, while rejecting those fields on other profiles. The first assertion is:

```js
assert.deepEqual(profiles['NT8::NQ Precision Bot'].source_reference, {
  implementation: 'NQPrecisionBot',
  revision: 'aaedab7ef29183d722e53377257de1443c38349a',
  sha256: '2a9be5cadf668a77d37a6db01376c6caaa3441757dd931f37f8b1994e8b0a6f1'
}, 'NQ mechanism must identify the inspected source, not the historical result');
```

- [ ] Run `node tests/strategy-data-check.mjs`; expected failure: NQ source reference is undefined. Preserve this red result in the evidence log.

## Task 2 — Persist the source-bound copy deck

Modify only the NT8 NQ entry. Keep `parameters`, `parameter_basis` and all other strategy entries byte/content-equivalent. Add the `source_reference` object above and this complete `sections` array:

```json
[
  {"heading":"Thesis / market premise","text":"Tests directional movement beyond a completed opening range, conditional on volume and volatility filters. A durable opening-session effect is a hypothesis, not a demonstrated edge."},
  {"heading":"Setup / session","text":"Builds the default 09:30–09:45 Eastern-time range from completed ETH minutes: minute starts at or after RangeStart and before RangeEnd. Signal data is minute-based; execution is driven by price prints. Feed, contract roll and warm-up coverage remain run-specific."},
  {"heading":"Signal / trigger","text":"At the configured trigger, a fresh print strictly above the range high selects long; strictly below the low selects short. A print inside or exactly on the boundary gives no entry. The configured-time trigger has a five-second grace window; minute OHLC cannot prove that print or fill sequence."},
  {"heading":"Entry conditions","text":"Requires a ready range, an eligible same-day completed-minute snapshot, positive ATR and enough history. Trading must be enabled, the position flat, the session unused, and entry/close, startup and recovery states ready."},
  {"heading":"Filters / confirmation","text":"The ATR regime is short ATR divided by long ATR, using Wilder-style true-range updates. Relative volume compares the last completed minute with a rolling mean that includes it; the volume queue resets each day. Enabled bands can reject entry. Confirmation uses snapshots ending at or before evaluation, never the unfinished minute."},
  {"heading":"Exit logic","text":"Plans tick-rounded ATR stop and target distances from the decision price, with native protection per entry execution and an optional holding deadline. Timer and print paths enforce that deadline. Recorded fills, brackets and exit reasons are required for historical stop/target analysis; current ATR cannot reconstruct them."},
  {"heading":"Risk / position sizing","text":"Supports fixed native contracts or a floored cash-budget quantity based on stop distance × native point value plus reserved costs. A quantity below one skips entry. Cash mode checks actual-fill risk; fixed sizing does not mean the cash budget was enforced."},
  {"heading":"Invalidation / limits","text":"An invalid range, failed filters, missed trigger, insufficient budget or disabled, suspended, pending, closing or unresolved recovery state can block entry. Normally one session decision/entry is allowed. Source safeguards are not broker/VPS acceptance, and the historical results are not mapped to this source revision."}
]
```

- [ ] Set summary to `A filtered Eastern-session opening-range breakout with a print-time trigger, ATR-based protection and an optional time close.`
- [ ] Set variant to `Inspected NT8 source aaedab7`; identify the exact revision/hash in the disclosure and visibly state that historical-result mapping is unverified.
- [ ] Preserve source/default notes and unknowns. Do not transfer NT8 mechanism claims onto MT5.

## Task 3 — Extend the current view owners

- [ ] In `index.html`, change only the phone Library link's visible span to `Library`; retain `aria-label="Strategy Library"` and all five link owners. Add directly after the summary:

```html
<p id="profile-version-note" class="chart-caption profile-provenance" hidden></p>
```

- [ ] In `renderDetail`, replace the subtitle assignment with `$("#detail-sub").textContent = s.platform;`; the Base asset card remains the sole instrument metadata owner.
- [ ] In `renderStrategyProfile`, reset the version note to empty/hidden, reset the subtitle to platform and unhide generic rules before awaiting the profile. Validate optional sections as nonempty `{heading,text}` strings and reference as a nonempty implementation plus 40/64 lowercase-hex revision/hash. Invalid content follows the existing unavailable-profile catch.
- [ ] Render the optional sections through the existing escaped paragraph path:

```js
const paragraphs = text => text.split(/\n\n+/).map(part => '<p>' + esc(part) + '</p>').join('');
$("#profile-thesis").innerHTML = profile.sections
  ? profile.sections.map(section => '<section class="profile-mechanism"><h4>' + esc(section.heading) + '</h4>' + paragraphs(section.text) + '</section>').join('')
  : paragraphs(profile.thesis);
$("#profile-rules").hidden = !!profile.sections;
```

- [ ] After complete validation, when a source reference exists:

```js
const reference = profile.source_reference;
$("#detail-sub").textContent = strategy.platform + ' · ' + reference.implementation + ' · Source ' + reference.revision.slice(0, 7);
$("#profile-version-note").textContent = 'Mechanism: inspected source ' + reference.revision.slice(0, 7) + '. Historical results are not mapped to this revision.';
$("#profile-version-note").hidden = false;
$("#profile-source-note").textContent = 'Source revision ' + reference.revision + '. SHA-256 ' + reference.sha256 + '. ' + profile.source_note;
```

- [ ] Keep the existing asynchronous identity guard and generic profile fallback. No changes to chart, selection, trade, formatting or metrics owners.
- [ ] Use this scoped spacing, retaining native details/summary semantics:

```css
.profile-summary { font-size: 13px; line-height: 1.6; }
.profile-provenance { margin: 12px 0 0; overflow-wrap: anywhere; }
.profile-details { margin-top: 12px; font-size: 13px; line-height: 1.6; }
.profile-details summary { box-sizing: border-box; min-height: 44px; padding: 10px 0; line-height: 24px; cursor: pointer; color: var(--accent-muted); width: fit-content; }
.profile-details[open] summary { margin-bottom: 12px; }
.profile-mechanism + .profile-mechanism { margin-top: 16px; }
.profile-details h4 { margin: 0 0 8px; font-size: 13px; font-weight: 600; }
.profile-details p { margin: 0 0 12px; }
.profile-details li + li { margin-top: 8px; }
#profile-source-note { overflow-wrap: anywhere; }
```

- [ ] Remove the obsolete compact-summary font-size override so its full short sentence remains readable. Update cache tags from exact file SHA-256 prefixes after runtime edits.

## Task 4 — Verify actual behavior and preserved data

- [ ] Run the extended data gate; expected: all 19 identities, 9,988 completed trades, daily metrics, NQ source contract and privacy allowlist pass.
- [ ] Use native Chrome DevTools for 390×844, 768×1024 and 1440×1000 in both themes, plus 320px, phone landscape, reduced motion, keyboard and text-spacing overrides. Assert one-line Library, accessible name, exact eight sections, instrument absent from header/present in its card, source/result boundary, disclosure ≥44px, 12–16px expanded-content separation, and no document overflow.
- [ ] Switch NT8 NQ → MT5 NQ → Sigma; verify no source/section state leaks and Sigma's existing no-stop wording stays intact. Exercise invalid-profile and delayed-response fixtures against the actual renderer; no private data enters artifacts.
- [ ] Re-run `tests/strategy-detail-devtools.js` across relevant layouts to preserve second activation/period restore, top-right Close, equity/metrics/trade scope and unavailable states. Check native More dismissal and keyboard disclosure activation separately.
- [ ] Run `node tests/layout-compatibility-check.mjs <verified-chrome-path> http://127.0.0.1:8765/ <local-evidence-directory>` with actual positional arguments, using the installed Chromium 101 and modern Chrome paths recovered from prior evidence. The earlier argument-free invocation was a harness usage error, not a product failure.
- [ ] Run existing non-deploying CI commands, `git diff --check`, cloud coverage and publisher's 28 isolated gates. Compare all trading data/chart bytes and all profile parameter arrays against baseline.
- [ ] Inspect local before/after screenshots. Record a scoped critique: mechanism hierarchy, disclosure proximity, text fit/contrast, and preserved navigation/chart geometry. Correct observable issues within this slice.

## Task 5 — Delivery and checkpoint

- [ ] Self-review approved scope, privacy, asynchronous state reset and browser evidence. Obtain bounded independent review if the available subagent transport works; an inaccessible item is never retried.
- [ ] Update evidence/governance and canonical issues using `gh` and `--body-file`. Stage reviewed files only, commit and push normally, then verify the exact-source Static checks run.
- [ ] Export the reviewed 26-asset package from committed blobs; verify exact hashes and paths. Follow `docs/DEPLOYMENT.md` with a fresh authenticated owner base, never the saved D-32 version alone.
- [ ] If owner access is still region-blocked, record the concrete blocker and retain the verified candidate without finalization. When release is possible, verify returned owner version, all public assets and live browser behavior.
- [ ] Runtime issues remain open for user verification after delivery. CTX-02 stays at its separate planning/authorization gate. Refresh changed allowlisted continuity sources and current local structural graph; do not change health-report implementation in this slice.

## Plan self-review

Approved requirements map to Tasks 2–4; release/user acceptance maps to Task 5. Optional source fields are confined to the exact NT8 exemplar. Current scalar thesis/rules remain a backward-compatible fallback. Short summary plus ordinary text wrapping avoids clipped sentences; native summary owns toggle/focus. Existing trading values and handlers are protected by baseline reconciliation and browser regression gates.
