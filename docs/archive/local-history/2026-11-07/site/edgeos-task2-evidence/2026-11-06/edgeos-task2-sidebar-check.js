/* Run once to arm, then after mouse interactions settle (MCP format: script). */
/* ponytail: Browser-only check; use MCP captures for viewport and visual proof. */
(async () => {
  await new Promise(resolve => setTimeout(resolve, 700));
  const rail = document.querySelector('.rail');
  const shell = document.querySelector('.shell');
  const canvas = document.querySelector('.canvas');
  const assert = (ok, message) => { if (!ok) throw new Error(message); };
  assert(rail && shell && canvas, 'Sidebar elements missing');
  if (!window.__edgeMotion) {
    const motion = window.__edgeMotion = { runs: [] };
    rail.querySelector('.pin-toggle').addEventListener('click', () => {
      const start = performance.now();
      const run = { action: shell.classList.contains('rail-pinned') ? 'unpin' : 'pin', frames: [], done: false };
      motion.runs.push(run);
      const sample = () => {
        const dt = performance.now() - start;
        run.frames.push({ dt, gridWidth: parseFloat(getComputedStyle(shell).gridTemplateColumns) });
        if (dt < 650) requestAnimationFrame(sample);
        else run.done = true;
      };
      requestAnimationFrame(sample);
    }, true);
  }
  const railStyle = getComputedStyle(rail);
  const shellStyle = getComputedStyle(shell);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const theme = document.documentElement.dataset.theme;
  if (railStyle.display === 'none') {
    /* ponytail: hidden mobile rail ends this check; add drawer assertions with a drawer task. */
    return { theme, reduced, railHidden: true };
  }
  const pinned = shell.classList.contains('rail-pinned');
  const hovered = rail.matches(':hover');
  const expanded = pinned || hovered;
  const width = rail.getBoundingClientRect().width;
  const gridWidth = parseFloat(shellStyle.gridTemplateColumns);
  const visible = selector => {
    const element = rail.querySelector(selector);
    const style = getComputedStyle(element);
    return style.display !== 'none' && Number(style.opacity) > 0;
  };
  assert(Math.abs(width - (expanded ? 220 : 55)) < 1,
    `Rail width ${width}; expected ${expanded ? 220 : 55}`);
  assert(Math.abs(gridWidth - (pinned ? 220 : 55)) < 1,
    `Grid track ${gridWidth}; expected ${pinned ? 220 : 55}`);
  assert(Math.abs(canvas.getBoundingClientRect().x - shell.getBoundingClientRect().x - gridWidth) < 1,
    'Canvas must follow pinned grid track, not hover width');
  assert(railStyle.position === 'relative', 'Rail positioning must remain relative');
  assert(visible('.brand-word') === expanded, 'Expanded logo state incorrect');
  assert(visible('.brand-sq') === !expanded, 'Compact logo state incorrect');
  for (const style of [railStyle, shellStyle]) {
    const duration = parseFloat(style.transitionDuration);
    assert(reduced ? duration === 0 : duration >= 0.3 && duration <= 0.35,
      `Unexpected ${reduced ? 'reduced' : 'normal'} transition duration: ${style.transitionDuration}`);
  }
  for (const run of window.__edgeMotion?.runs || []) {
    if (reduced || !run.done || !['pin', 'unpin'].includes(run.action)) continue;
    assert(run.frames.filter(frame => frame.gridWidth > 56 && frame.gridWidth < 219).length >= 3,
      `${run.action} grid track must interpolate`);
    const durationMs = parseFloat(shellStyle.transitionDuration) * 1000;
    const gaps = run.frames.slice(1).map((frame, index) =>
      Math.max(0, Math.min(frame.dt, durationMs) - run.frames[index].dt));
    const stall = Math.max(...gaps);
    assert(stall < 100, `${run.action} transition stalled for ${Math.round(stall)}ms`);
  }
  return { theme, reduced, pinned, hovered, width, gridWidth, position: railStyle.position };
})();

