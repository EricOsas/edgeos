(async () => {
  await document.fonts.ready;
  await new Promise(resolve => setTimeout(resolve, 600));
  const rail = document.querySelector('.rail');
  const shell = document.querySelector('.shell');
  const canvas = document.querySelector('.canvas');
  const visible = selector => {
    const style = getComputedStyle(rail.querySelector(selector));
    return style.display !== 'none' && Number(style.opacity) > 0;
  };
  const sample = () => ({
    railWidth: rail.getBoundingClientRect().width,
    gridWidth: parseFloat(getComputedStyle(shell).gridTemplateColumns),
    canvasX: canvas.getBoundingClientRect().x,
    position: getComputedStyle(rail).position,
    iconX: [...rail.querySelectorAll('.rail-link svg')].map(el => el.getBoundingClientRect().x),
    wordVisible: visible('.brand-word'), sqVisible: visible('.brand-sq'),
    wordX: rail.querySelector('.brand-word').getBoundingClientRect().x,
    pinned: shell.classList.contains('rail-pinned'), hovered: rail.matches(':hover')
  });
  const data = window.__edgeMotion = {
    theme: document.documentElement.dataset.theme, viewport: [innerWidth, innerHeight],
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    railTransition: getComputedStyle(rail).transition,
    shellTransition: getComputedStyle(shell).transition, initial: sample(), runs: [], transitions: []
  };
  const record = (action, event) => {
    const start = performance.now();
    const run = { action, start: sample(), frames: [], done: false,
      event: { type: event.type, buttons: event.buttons, pointerType: event.pointerType, trusted: event.isTrusted } };
    data.runs.push(run);
    const frame = () => {
      const dt = performance.now() - start;
      run.frames.push({ dt, railWidth: rail.getBoundingClientRect().width,
        gridWidth: parseFloat(getComputedStyle(shell).gridTemplateColumns),
        iconX: rail.querySelector('.rail-link svg').getBoundingClientRect().x });
      if (dt < 650) requestAnimationFrame(frame);
      else { run.end = sample(); run.done = true; }
    };
    requestAnimationFrame(frame);
  };
  rail.addEventListener('pointerenter', event => record(shell.classList.contains('rail-pinned') ? 'pinned-enter' : 'hover-enter', event));
  rail.addEventListener('pointerleave', event => record(shell.classList.contains('rail-pinned') ? 'pinned-leave' : 'hover-leave', event));
  rail.querySelector('.pin-toggle').addEventListener('click', event => record(shell.classList.contains('rail-pinned') ? 'unpin' : 'pin', event), true);
  for (const el of [rail, shell]) for (const type of ['transitionrun', 'transitionend', 'transitioncancel']) {
    el.addEventListener(type, event => {
      if (event.target === el) data.transitions.push({ type, property: event.propertyName, elapsed: event.elapsedTime, time: performance.now() });
    });
  }
  return { ready: true, theme: data.theme, reduced: data.reduced, viewport: data.viewport };
})()
