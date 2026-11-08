# TASK-02: preserved requirements and acceptance history

Canonical issue: [TASK-02](https://github.com/EricOsas/edgeos/issues/2). Status: **Closed / User Verified**. On 2026-11-08 the user physically confirmed the full-width drag hold/re-entry, 500 ms hover, empty-space mobile Desktop-site touch, compact/expanded logos and previous navigation/logo-click behavior at release `01M6YFCEE7VJ5TQ6EX00DYE41W`. [Confirmation](../research/evidence/TASK-02-user-verification-2026-11-08.json) and [production evidence](../research/evidence/TASK-02-sidebar-refinement-release-2026-11-08.json). Earlier pending statements below remain historical. The new Overview touch-scrubbing defect belongs only to UI-18; do not reopen or modify this sidebar implementation.

## Original corrective scope

Original user attachment: `C:/Users/Administrator/.codex/attachments/65817999-19d7-4515-80a4-a2238183de32/Pasted text.txt` (203-line corrective directive). Continue from `23af875`, compare previous working `e2b8aaf`, diagnose actual MCP connection and browser state before editing. Do not claim completion or deploy without Chrome proof.

Restore mouse hover expansion/collapse in mobile browser Desktop-site layout; no held button or click-only substitute. Preserve ordinary touch behavior/top drawer. Full desktop unpinned hover overlays content; pin/unpin smoothly moves grid/main content; unpin under pointer keeps hover until leave. Timing around 300–350 ms; preserve positioning mode and reduced-motion accessibility.

Pinned logo wins over collapsed selectors: collapsed unpinned uses compact EOS; hovered or pinned uses expanded EdgeOS even with pointer outside. Exactly one intended logo presentation, no centering jump, theme-specific text colors preserved.

Investigate `prefers-reduced-motion`, computed shell/rail transitions/grid tracks/widths, JS state/pointer events and overriding CSS. Screenshots alone do not prove animation. Test exact production URL, light/dark, PC mouse and mobile Desktop-site pointer; record intermediate dimensions/timing. Publish only verified scoped changes to existing site, then repeat live verification. User acceptance remains final gate.

## Later chart correction

User accepted desktop hover/pin/unpin, mobile Desktop-site mouse hover and expanded pinned logo. User checked Windows reduced-motion and observed `matchMedia('(prefers-reduced-motion: reduce)').matches === false`.

Remaining chart report: x/y axis text, vertical grid and plot boundaries stayed stale during the 350 ms shell grid transition because ResizeObserver redraw was deliberately guarded until transition end. Required correction: continuous lightweight layout/axis geometry without expensive full-series redraw each frame; preserve data/scales/format/style and final-size safety redraw, reduced motion and all accepted sidebar behavior. Both-theme intermediate-frame/measurement proof at 1440×1000 required. No browser-chrome color enhancement in that patch.

## Android Chrome touch-dismissal follow-up

User reports on physical Android Chrome Desktop-site mode persisted after reload/reboot/cache clearing: tap opens unpinned sidebar promptly; outside tap first hides pin/unpin and changes EdgeOS to compact EOS, sometimes near panel middle, then panel collapse starts roughly one second later. Nav labels later closed correctly while compact logo did not. Closing felt less responsive than opening.

Updated directive attachment: `C:/Users/Administrator/.codex/attachments/a8c7f0f2-30ed-4101-8564-4882291f64f5/Pasted text.txt`; local preserved follow-up: `C:/Users/Administrator/Documents/site/edgeos-task2-followup-directives.md`.

Latest candidate handles dismissal on pointer input and synchronizes state; commit `74bb8fb321015500c29ce942f305cde496981fdc`, version `01M6REW6B7WSZ9CKZV7RC7QTRJ`. Recorded emulation onset 30.7 ms light / 23.5 ms dark, desktop/reduced-motion checks passed in cumulative report. These results do not substitute for user's physical Android confirmation.

Earlier corrective release chain: `c5bf753`, `5e29aeb`, `691ea70`, `a0887cc`, `74bb8fb`. Full measured root causes, code changes and screenshots: `C:/Users/Administrator/Documents/site/edgeos-task2-final-corrections-report.md`; diagnostics/additional preparation: `edgeos-task2-mcp-diagnostics.md`; evidence: `edgeos-task2-evidence/` under the same local root.

## Scope retained outside TASK-02

Mobile top drawer, general touchscreen detection, narrow pinned sidebar, pull-to-refresh, KPI definitions, currency/%/R controls, Monitor/detail redesign, peak markers and other theme issues stay in UI backlog. User permits separate mobile/desktop presentations if cleaner, but current request leaves responsive redesign for later; DISC-01/UI-14 compare alternatives rather than changing accepted behavior.

Completed preparation outside original repair: local Guides/AI Labs research, design-source-priority document, personal design-guide learning, actual design MCP reference verification, Chrome-first browser selection and here.now publishing/session knowledge. No full visual audit/redesign, new framework/site or queued feature is authorized by that preparation.
