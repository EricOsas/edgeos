/* Run in Chrome (MCP format: script), perform hover/pin/unpin, then run again. */
/* ponytail: Browser evidence only; physical-phone acceptance remains a separate check. */
(() => {
  if (window.__edgeTransitions) return window.__edgeTransitions.check();
  const rail = document.querySelector('.rail');
  const shell = document.querySelector('.shell');
  const canvas = document.querySelector('#eq-canvas');
  const label = rail.querySelector('.rail-link span');
  const word = rail.querySelector('.brand-word');
  const square = rail.querySelector('.brand-sq');
  const ctx = canvas.getContext('2d');
  const runs = [];
  let active = null;
  let path = [];
  const assert = (ok, message) => { if (!ok) throw new Error(message); };
  for (const name of ['beginPath', 'moveTo', 'lineTo', 'stroke', 'fillText', 'drawImage']) {
    const original = ctx[name];
    ctx[name] = function (...args) {
      if (active && !active.done) {
        if (name === 'beginPath') path = [];
        if (['moveTo', 'lineTo'].includes(name) && path.length < 3) path.push(args);
        if (name === 'stroke' && path.length === 2 && path[0][0] === path[1][0] && !ctx.getLineDash().length) {
          active.lines.push({ t: performance.now(), width: canvas.width, x: path[0][0] });
        }
        if (name === 'fillText') active.text.push({ t: performance.now(), width: canvas.width, text: String(args[0]), x: args[1], y: args[2] });
        if (name === 'drawImage') active.blits++;
      }
      return original.apply(this, args);
    };
  }
  const gradient = CanvasRenderingContext2D.prototype.createLinearGradient;
  CanvasRenderingContext2D.prototype.createLinearGradient = function (...args) {
    if (active && !active.done) active.plotBuilds.push({ t: performance.now(), width: canvas.width });
    return gradient.apply(this, args);
  };
  function capture(action, pointerTouch = false) {
    if (active && !active.done) { active.cancelled = true; active.done = true; }
    const run = active = { action, start: performance.now(), frames: [], text: [], lines: [], plotBuilds: [], blits: 0, done: false,
      theme: document.documentElement.dataset.theme, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      pointerTouch, touch: pointerTouch || matchMedia('(pointer: coarse)').matches, viewport: [innerWidth, innerHeight, devicePixelRatio] };
    runs.push(run);
    function sample() {
      if (run.done) return;
      const r = rail.getBoundingClientRect(), l = label.getBoundingClientRect(), link = label.parentElement.getBoundingClientRect();
      const logo = el => ({ visible: getComputedStyle(el).display !== 'none' && Number(getComputedStyle(el).opacity) > 0,
        x: (el === word ? el.querySelector('.brand-edge') : el).getBoundingClientRect().left - r.left });
      run.frames.push({ t: performance.now(), width: canvas.getBoundingClientRect().width, bitmap: canvas.width,
        railWidth: r.width, labelWidth: l.width, opacity: Number(getComputedStyle(label).opacity),
        clippedWidth: Math.max(0, Math.min(r.right, link.right, l.right) - Math.max(r.left, link.left, l.left)),
        word: logo(word), square: logo(square), pinVisible: getComputedStyle(rail.querySelector('#pin-toggle')).display !== 'none' });
      const animating = [...shell.getAnimations(), ...rail.getAnimations()].some(a => ['grid-template-columns', 'width'].includes(a.transitionProperty));
      if ((performance.now() - run.start < 650 || animating) && performance.now() - run.start < 5000) requestAnimationFrame(sample);
      else run.done = true;
    }
    sample();
  }
  document.querySelector('#pin-toggle').addEventListener('click', () => capture(shell.classList.contains('rail-pinned') ? 'unpin' : 'pin'), true);
  rail.addEventListener('pointerenter', e => { if (e.target === rail && e.pointerType !== 'touch' && !shell.classList.contains('rail-pinned')) capture('expand'); }, true);
  rail.addEventListener('pointerleave', e => { if (e.target === rail && e.pointerType !== 'touch' && !shell.classList.contains('rail-pinned')) capture('collapse'); }, true);
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || !rail.offsetWidth || shell.classList.contains('rail-pinned')) return;
    const opening = rail.contains(e.target), width = rail.getBoundingClientRect().width;
    if (opening ? width < 219 : width > 56) capture(opening ? 'expand' : 'collapse', true);
  }, true);
  window.__edgeTransitions = { runs, check() {
    const results = [];
    for (const run of runs.filter(r => r.done && !r.cancelled)) {
      const first = run.frames[0], last = run.frames.at(-1);
      const summary = { action: run.action, theme: run.theme, reduced: run.reduced, touch: run.touch,
        viewport: run.viewport, frames: run.frames.length, first, last };
      if (run.pointerTouch) {
        summary.startDelay = run.frames.find(f => Math.abs(f.railWidth - first.railWidth) > 1)?.t - run.start;
        assert(summary.startDelay < 100, `Touch ${run.action}: animation did not start promptly (${summary.startDelay}ms)`);
      }
      if (['pin', 'unpin'].includes(run.action)) {
        const low = Math.min(first.width, last.width), high = Math.max(first.width, last.width);
        const paints = run.text.filter(p => p.width / devicePixelRatio > low + 1 && p.width / devicePixelRatio < high - 1);
        const widths = [...new Set(paints.map(p => p.width))];
        summary.axisPaintWidths = widths;
        summary.blits = run.blits;
        summary.plotBuilds = run.plotBuilds.length;
        summary.maxFrameGap = Math.max(0, ...run.frames.slice(1).filter(f => f.t - run.start < 400).map((f, i) => f.t - run.frames[i].t));
        if (!run.reduced) {
          assert(widths.length >= 4, `${run.action}: axes did not repaint continuously (${widths.length} intermediate widths)`);
          assert(summary.maxFrameGap < 100, `${run.action}: frame stall ${summary.maxFrameGap.toFixed(1)}ms`);
          assert(run.plotBuilds.filter(p => widths.includes(p.width)).length === 0, `${run.action}: expensive plot rebuilt mid-transition`);
        }
        assert(run.text.filter(p => p.y < 260).every(p => p.x === 88), `${run.action}: Y-axis margin changed`);
        const dates = [...new Set(run.text.filter(p => p.y > 260).map(p => p.text))];
        summary.dates = dates;
        for (const width of [...new Set(run.text.map(p => p.width))]) {
          const atWidth = run.text.filter(p => p.width === width && p.y > 260);
          assert(new Set(atWidth.map(p => p.text)).size === dates.length, `${run.action}: X-axis ticks changed at width ${width}`);
          assert(atWidth.some(p => p.x === 96) && atWidth.some(p => p.x === width / devicePixelRatio - 24), `${run.action}: X-axis plot boundaries stale`);
          const lines = run.lines.filter(p => p.width === width);
          assert(lines.some(p => p.x === 96.5) && lines.some(p => Math.abs(p.x - (Math.round(width / devicePixelRatio - 24) + .5)) < 1), `${run.action}: vertical grid boundaries stale`);
        }
      }
      if (run.action === 'collapse' && run.pointerTouch) {
        const closing = run.frames.filter(f => f.railWidth > 75 && f.railWidth < first.railWidth - 1);
        summary.labelSamples = closing.map(f => ({ width: f.railWidth, labelWidth: f.labelWidth, opacity: f.opacity, clippedWidth: f.clippedWidth }));
        if (!run.reduced) {
          assert(closing.length >= 2, 'Touch collapse: intermediate panel widths not captured');
          assert(closing.every(f => f.labelWidth > 0 && f.opacity > 0), 'Touch collapse: labels blank while rail still expanded');
          assert(closing.every(f => Math.abs(f.opacity - (f.railWidth - 52) / 168) < .15), 'Touch collapse: label fade not synchronized with rail');
        } else assert(run.frames.filter(f => f.railWidth < 53).every(f => f.opacity === 0), 'Reduced-motion touch collapse: label fade remained active');
        assert(last.railWidth < 56 && last.opacity === 0, 'Touch collapse: final labels/rail state incorrect');
      }
      if (run.action === 'collapse') {
        assert(run.frames.every(f => Number(f.word.visible) + Number(f.square.visible) === 1), 'Collapse: exactly one logo must be visible');
        assert(run.frames.filter(f => f.square.visible).every(f => Math.abs(f.square.x - 10) < 1), 'Collapse: compact EOS moved away from left anchor');
        assert(run.frames.filter(f => f.railWidth > 57).every(f => f.word.visible && !f.square.visible && Math.abs(f.word.x - 12) < 1),
          'Collapse: expanded logo disappeared or moved before panel closed');
        assert(run.frames.filter(f => f.railWidth > 57).every(f => f.pinVisible), 'Collapse: pin control disappeared before panel closed');
        assert(last.square.visible && !last.word.visible, 'Collapse: final compact logo incorrect');
      }
      results.push(summary);
    }
    if (runs.length && runs.every(r => r.done) && canvas._equityLayout) {
      assert(canvas._equityLayout.width === canvas.parentElement.clientWidth && canvas._equityLayout.height === canvas.parentElement.clientHeight,
        'Final plot bitmap not repainted at native dimensions');
    }
    return { armed: true, results };
  } };
  return { armed: true };
})();
