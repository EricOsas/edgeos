# Session scope split — scroll chaining + navigation/copy pass

Worktree: `accent-release` (branch `fix/accent-ring-mobile-meta`, HEAD `c1dcfd1`, ahead 1).
Uncommitted tree mixes two authors. This file attributes every edit so the workspace work can
be committed on its own.

Working-tree diff size at time of writing:

```
css/app.css |  567 ++++++++++++++++---
index.html  |  444 ++++++++++++---
js/app.js   | 1796 +++++++++++++++++++++++++++++++++++++++++++++++++++++------
3 files changed, 2488 insertions(+), 319 deletions(-)
```

Hunk ownership by file (hunks from `git diff -U0`):

| File | Hunks | Mine | Other author |
| --- | --- | --- | --- |
| `css/app.css` | 53 | 13 (+1 shared) | 39 |
| `index.html` | 30 | 8 | 22 |
| `js/app.js` | 79 | 2 | 77 |

## 1. Edits independent of the other author (split cleanly)

These touch rules and elements that already exist in `HEAD`.

### `css/app.css`

| Line | Change |
| --- | --- |
| 461 | `.title-sub`: was `12px`, `margin-left:10px`, `white-space:nowrap` inline; now `display:block`, `max-width:72ch`, `margin-top:6px`, `14px`, `line-height:1.45` |
| 1437 | narrow override: was `display:inline-block`; now `display:block; margin-left:0` |
| 816 | `.trade-frame`: removed `overscroll-behavior: contain` (block 813–821 now has none) |
| 1692 | `.research-table-wrap`: removed `overscroll-behavior: contain` |
| 2135 | `.chat-side-label`: 10px + `.12em` + uppercase → 11px, normal spacing |
| 2172 | `.chat-head .muted-label`: 9.5px + `.1em` + uppercase → 11px, normal |
| 2180 | `.chat-role`: 9.5px + `.1em` + uppercase → 11px, normal |
| 2200 | `.chat-note`: `.6875rem` → `.75rem` |
| 2214 | `.chat-composer textarea`: height/min-height 21px → 22px |
| 2218 | `.chat-actions`: raised `min-height` (32px) |
| 2220 | `.chat-send select`: `min-height` 28→32px, padding `2px 6px`, r8, 12px, `max-width:150px` |
| 2222 | `.chat-go`: 28×28 → 32×32, r8 |
| 2168 | new rule `[data-navigation="phone"] .chat-go { 48px }` |
| 2169 | new rule `[data-navigation="phone"] .chat-composer textarea { 16px }` |

### `index.html`

| Line | Change |
| --- | --- |
| 82 | rail label `Strategy Builder` → `Builder` |
| 90 | rail label `Accounts book` → `Accounts` |
| 108 | phone builder `aria-label="Strategy Builder preview"` → `"Builder"` |
| 122 | added Overview `.title-sub` (section had none) |
| 174 | Strategy Library `.title-sub` → `Every recorded backtest, NT8 and MT5, with the source export it came from.` |
| 288 | Portfolio `.title-sub` → `Provider accounts and prop-firm books, kept as separate books.`; `Accounts book` heading → `Accounts` (`portfolio-accounts-heading`) |
| 301 | Research `.title-sub` → `Per strategy: its source, its recorded run, its deployments and any AI review.`; h1 `Research` → `Strategy Research`; dropped trailing `.research-local-note`; added `<noscript>` line |
| 675 | Settings `.title-sub` → `Source data, integrations, timezone and display.` |

Unchanged on purpose: `#research-ai-open` stays the single "Research with AI" control; `.research-result-card` base block kept (picker rows use `research-result-card sr-picker-row`).

### `js/app.js`

| Hunk | Change |
| --- | --- |
| `@@ -2895,3 +2965,4 @@` | dropped `$("#research-chat").disabled = …` and `renderResearchChats()` from the reset path |
| `@@ -3005,9 +4128,9 @@` | `#research-ai-open` binds `srAiStart` directly; removed the run-view `#research-chat` handler wiring |

## 2. Edits inside the other author's newly added code (not separably committable)

`css/app.css @@ -1650,0 +1732,349 @@` is one 349-line pure-addition block: the whole Strategy
Research workspace (`.sr-*`). `.sr-readme`, `.sr-file-view`, `.sr-ai-thread`, `.sr-bt-side`,
`.sr-ai-composer`, `.sr-ai-actions` do not exist in `HEAD`, so they arrived from the other author.
My changes below modify those new lines. Git sees one addition hunk; a revert cannot separate them.

| Line | Selector | My change |
| --- | --- | --- |
| 1754 | `.sr-ai-thread` | removed `overscroll-behavior: contain` |
| 1757 | `.sr-ai-composer .input` | 15px editor, `line-height:1.55`, `min-height:64px` |
| 1759 | `.sr-ai-actions select` | `min-height:32px` |
| 1760 | `.sr-ai-actions .btn` | `min-height:40px` |
| 1838 | `.sr-readme` | removed `overscroll-behavior: contain` |
| 1914 | `.sr-file-view` | removed `overscroll-behavior: contain` |
| 1970 | `.sr-bt-side` | removed `overscroll-behavior: contain` |

Same pattern in the other files: the Research workspace markup (`index.html` `@@ -289,2 +290,8 @@`
and `@@ -295,3 +301,2 @@`) and the research-panel logic in `js/app.js` are the other author's
additions that carry my one-line edits.

## 3. Intentionally kept `overscroll-behavior`

Final audit of the file (line → value):

| Line | Value | Reason |
| --- | --- | --- |
| 59 | `overscroll-behavior-y: none` | page/app shell, pre-existing |
| 443 | `overscroll-behavior-y: contain` | `#main-content`, the page scroller itself |
| 982 | `contain` | `#lib-options`/`#acc-options` popovers |
| 985 | `contain` | `dialog:modal` |
| 999 | `contain` | dialog backdrop layer |
| 1227 | `contain` (`-x`) | `.monitor-frame`, horizontal only |
| 1442 | `contain` (`-x`) | `.tablewrap` |
| 1703 / 1721 | `contain` | `.research-picker` + backdrops |
| 1868 | `contain` (`-x`) | `.sr-tablist` |
| 1976 | `contain` (`-x`) | `.sr-table-scroll` |
| 1997 | `contain` (`-x`) | `.sr-rtabs` |
| 2011 | `contain` (`-x`) | `.sr-opt-params-wrap` |
| 2046 | `contain` (`-x`) | `.sr-project-list`, `.sr-session-list` |
| 2086 | `contain` | `.chat-history-dialog` |
| 2400 | `contain` | `dialog.settings-sheet` |

The `-x`-only declarations are horizontal scrollers; they cannot trap vertical wheel chaining.

## 4. Evidence this session

Browser `tab_2425c8d7-d669-44b3-bc45-54e086c539a5` against the static server on `127.0.0.1:8162`
(PID 3760, shell `sh_241b69f05001WH0UDUkoSjmhOe`):

- rail labels `["Overview","Strategy Library","Builder","Portfolio","Accounts","Research","Settings"]`, phone `["Overview","Strategy Library","Builder","Portfolio"]`
- every `.title-sub`: `display:block`, `14px`, width 309–494px, 6px under `h1`
- chat labels: `11px`, `text-transform:none`, `letter-spacing:normal`
- computed `overscroll-behavior-y`: `.sr-readme` / `.sr-file-view` / `.sr-ai-thread` → `auto`; `#main-content` → `contain`
- anti-slop scan for uppercase text under 11px in rail + Builder → no matches
- zero console errors, dark and light, 1008×706 and 390×844

Not proven: real wheel chaining. The browser tool's scroll action targets the window scroller, and
this page scrolls `#main-content`, so the probe could not deliver a wheel event over a pane.
Requires a manual wheel test or CDP input at coordinates.

## 5. Split options

1. **Joint commit** — one commit, both scopes named in the message. Nothing lost, no manual revert.
2. **Other author commits first, then me** — they must first revert the 14 independent edits (section 1) and the 7 in-workspace edits (section 2), commit the workspace, then I re-apply. Highest fidelity, most manual steps.
3. **Commit now, attribute in the message** — same as 1 with a body listing both scopes.

Sections 1 and 2 are the full revert list for option 2.

_OpenCode — EdgeOS implementation agent, 2026-12-04_
