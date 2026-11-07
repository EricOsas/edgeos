# EdgeOS design-source priority

Historical Task 2 contract from `23af875`, retained below. Latest [revised directive](requirements/REVISED-PRODUCT-ARCHITECTURE-2026-11-07.md) and later [decisions](DECISIONS.md) supersede older product proposals. Current batch ends at review; no deployment or new module implementation.

## Source order

1. Latest user instructions and pasted Task 2 acceptance criteria. Sidebar behavior, accessibility, verification and exact in-place deployment requirements take priority.
2. Previous working `e2b8aaf` interaction, diff to `23af875`, and observed Chrome runtime. Restore the regressed behavior without reverting unrelated changes.
3. Existing EdgeOS markup, state handling, CSS tokens, theme-specific logo colours and `../../edgeos-design/design-model.yaml`. Keep existing visual language.
4. Relevant engineering guidance in `C:/Users/Administrator/Documents/site/Guides`: native platform features, live interaction checks, responsive widths, console inspection and reduced-motion handling.
5. General layout tutorials and component examples, only when consistent with this corrective task.
6. `SMWD - Layout Library.fig` as optional visual reference. It supplies no sidebar animation specification.

The user clarified that no Design MCP was previously used. Local Guides establish the reference direction; actual Chrome verification remains required. UI Skills MCP is now connected and its `emilkowalski/animation-performance` skill was consulted. Inspo is available for future visual research; this repair follows the existing design.

## Behavior contract

- Unpinned mouse hover expands rail from 55px to 220px, then collapses on leave, without shifting the page or requiring a held mouse button.
- Pinning expands the grid track and shifts the page. Unpinning reverses the page shift while retaining hover expansion until the pointer leaves.
- Use 350ms easing for normal motion. Keep rail positioning constant through every interaction.
- Pinned state owns expanded logo and alignment, including when the pointer is outside. Exactly one logo remains visible. Theme logo colours stay unchanged.
- Mobile Desktop mode means the browser's Desktop site layout, as clarified by the user. It keeps the same mouse hover contract. Ordinary mobile touch mode and its top drawer remain unchanged.
- Reduced motion keeps the final interaction states while suppressing spatial animation. Verify both preference values; never assume the host setting.
- During a grid transition, defer chart-observer redraws to the existing transition-end handler so resize work cannot stall pinning. Chart data and controls keep their existing behavior.

## Guide coverage and relevant references

Initial context-mode pass covered 28 text files (493,447 bytes), plus the 98,786,338-byte Figma archive. All 90 ZIP entries were checked. Its `canvas.fig` graph is binary `fig-kiwi`; graph not decoded. Archive metadata and image inventory do not establish an animation contract. Later Elementor transcripts and the HTML product brief were also read; illustrative figures never replace production data.

- `10k-websites-skill/10k-websites/SKILL.md`, lines 42 and 170: verify the exact live address, interactions, screenshots, console, phone widths and reduced motion.
- `10k-websites-skill/10k-websites/references/scrub-pipeline.md`, lines 385–387: verify reduced motion and react to preference changes.
- `10k-websites-skill/10k-websites/references/design-package.md`, line 66: reduced motion shows final states and stops motion drives.
- `5 MCP servers every Claude Code user needs right now.txt`, line 1: Chrome DevTools and Playwright provide runtime inspection and testing; no Design MCP supplied.
- `AI Labs/Claude Design Crash Course for Beginners (plus a few cool ticks).txt`, line 1: existing code, files, fonts and logos can establish design sources.
- `AI Labs/Github #1 Trending Skill's Author Just Fixed Claude's Design Problem.txt`, line 1: [UI Skills](https://www.ui-skills.com/mcp/docs) and [Inspo](https://github.com/Nutlope/inspo) are named MCPs. UI Skills exposes `list_skills`/`get_skill`; Inspo supplies visual references.
- `AI Labs/Insane Claude Design Skills You Need To Build Beautiful Websites.txt`, line 1: [Shadcn MCP](https://ui.shadcn.com/docs/mcp) supplies registry/component discovery. Its component stack does not authorize migrating this plain HTML/CSS site.
- [Emil Kowalski animation performance](https://www.ui-skills.com/skills/emilkowalski/animation-performance): keep the required width/grid behavior and defer expensive chart redraws during the transition.

## Tools and release gate

Use context-mode, systematic-debugging, focused browser checks and here-now deployment workflow. Chrome DevTools MCP and Playwright MCP were restored by installing the existing package's matching Chromium headless shell revision 1252. Capture files use the MCP-approved temporary directory because workspace roots are not negotiated by the current client.

Final browser work uses Chrome DevTools only. No new front-end dependency is needed. Preserve every displayed data value, data file and calculation, including formulas inside `js/app.js`; the JavaScript repair changes redraw scheduling only.

Before commit or publication: Chrome must verify desktop and explicit mobile Desktop mode with trusted mouse events, zero buttons held, both light and dark themes, interpolated dimensions, pin/unpin behavior and logo state. Confirm ordinary mobile touch mode remains intact. Then commit/push to `EricOsas/edgeos:main`, publish in-place to `https://keen-mango-7h4k.here.now/`, reopen that exact URL and repeat the browser checks.

Report emulation accurately: wide touch-capable layout plus trusted mouse input does not establish a physical handset test. Existing narrow mobile/grid defects remain queued. Separate mobile/desktop layout ownership can help that later task while retaining shared content, data and tokens.

Publish a runtime-only asset folder with the verified live `baseVersionId`. Upload errors must abort before finalize; credentials and access settings remain private.

