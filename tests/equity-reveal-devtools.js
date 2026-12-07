/* #36: the equity chart grows from the starting balance/time, rescaling to each historical balance instead of the final one. */
async () => {
  const $ = selector => document.querySelector(selector);
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const wait = async (predicate, label, timeout = 15000) => {
    const until = performance.now() + timeout;
    while (!predicate()) { if (performance.now() > until) throw Error('Timed out: ' + label); await frame(); }
    await frame();
  };
  const domainFor = (vals, index) => {
    let min = 0, max = 0;
    for (let i = 0; i <= index; i++) { if (vals[i] < min) min = vals[i]; if (vals[i] > max) max = vals[i]; }
    const pad = (max - min || 1) * 0.15;
    return { top: max + pad, bot: min - pad };
  };
  const collect = async (canvas) => {
    assert(canvas._equityLayout && canvas._equityLayout.vals.length > 10, 'Chart data is available before the reveal');
    canvas._equityAnimated = false;
    canvas._equityLayout = null;
    canvas._redraw();
    const layout = canvas._equityLayout;
    const ctx = canvas.getContext('2d');
    assert(canvas._equityReveal && canvas._equityReveal.running, 'A fresh chart starts the reveal');
    const dpr = canvas.width / Math.max(1, canvas.parentElement.clientWidth);
    const frames = [];
    const started = canvas._equityReveal.starts;
    while (canvas._equityReveal.running) {
      await frame();
      const r = canvas._equityReveal, l = canvas._equityLayout;
      if (!l || !r.running) break;
      frames.push({ index: r.index, top: r.top, bot: r.bot, t: Math.round(performance.now() - started) });
    }
    await frame();
    return { frames, started, layout, dpr };
  };
  const probeIntermediate = async (canvas) => {
    const n = canvas._equityLayout.vals.length;
    canvas._equityAnimated = false;
    canvas._equityLayout = null;
    canvas._redraw();
    const target = Math.round(n * 0.4);
    while (canvas._equityReveal.running && canvas._equityReveal.index < target) await frame();
    const r = canvas._equityReveal, l = canvas._equityLayout;
    assert(r.running && r.index > 0 && r.index < n - 1, 'The probe catches an intermediate reveal frame');
    const ctx = canvas.getContext('2d');
    const dpr = canvas.width / Math.max(1, canvas.parentElement.clientWidth);
    const plotW = l.width - l.leftPad - l.rightPad, plotH = l.height - l.topPad - l.bottomPad;
    const edge = l.leftPad + (r.index / Math.max(1, n - 1)) * plotW;
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const alphaAt = (x, y) => pixels[(Math.min(canvas.height - 1, Math.max(0, Math.round(y * dpr))) * canvas.width + Math.min(canvas.width - 1, Math.max(0, Math.round(x * dpr)))) * 4 + 3];
    const blank = [0.12, 0.37, 0.62, 0.87].every(f => alphaAt(edge + 8, l.topPad + f * plotH) === 0);
    let pathBlue = 0;
    if (r.index > 0 && r.index < n - 1) {
      const sampleX = Math.max(l.leftPad + 4, edge - 24);
      const sampleIndex = Math.round((sampleX - l.leftPad) / plotW * (n - 1));
      const sampleY = l.topPad + (1 - (l.vals[sampleIndex] - r.bot) / (r.top - r.bot)) * plotH;
      const px = Math.round(sampleX * dpr), py = Math.round(sampleY * dpr);
      for (let dx = -4; dx <= 4; dx++) {
        for (let dy = -8; dy <= 8; dy++) {
          const i = ((Math.min(canvas.height - 1, Math.max(0, py + dy)) * canvas.width) + Math.min(canvas.width - 1, Math.max(0, px + dx))) * 4;
          const red = pixels[i], green = pixels[i + 1], blue = pixels[i + 2], alpha = pixels[i + 3];
          if (alpha > 150 && ((blue > red + 25 && blue > green + 15) || (red > 140 && red > blue + 40 && green > blue + 15))) pathBlue++;
        }
      }
    }
    return { index: r.index, top: r.top, bot: r.bot, blank, pathBlue };
  };
  const canvas = $('#eq-canvas');
  await wait(() => canvas?._equityLayout, 'Overview chart');
  const overview = await collect(canvas);
  assert(performance.now() - canvas._equityReveal.startedAt >= 1260, 'The completed reveal is slightly slower than the former 1.2s cadence');
  const n = overview.layout.vals.length;
  assert(overview.frames.length >= 4, 'The reveal is observable across several frames, not a single jump');
  assert(overview.frames.some(f => f.index > 0 && f.index < n - 1), 'The chart shows an intermediate historical prefix');
  const indexes = overview.frames.map(f => f.index);
  assert(indexes.every((value, i) => i === 0 || value >= indexes[i - 1]), 'The reveal advances forward through time without replay');
  for (const f of overview.frames) {
    const expected = domainFor(overview.layout.vals, f.index);
    assert(Math.abs(f.top - expected.top) < 1e-6 && Math.abs(f.bot - expected.bot) < 1e-6, 'Each frame scales to that historical prefix balance, not the final balance');
  }
  const early = overview.frames.find(f => f.index > 0 && f.index < n - 1);
  const final = domainFor(overview.layout.vals, n - 1);
  assert(Math.abs(early.top - final.top) > 1 || Math.abs(early.bot - final.bot) > 1, 'An intermediate frame has a different vertical domain from the final frame');
  const probe = await probeIntermediate(canvas);
  assert(probe.blank, 'No future curve is painted to the right of the reveal edge');
  assert(probe.pathBlue > 0, 'A reveal frame paints the historical curve itself, not an isolated endpoint dot');
  while (canvas._equityReveal.running) await frame();
  assert(Math.abs(canvas._equityReveal.top - final.top) < 1e-6 && Math.abs(canvas._equityReveal.bot - final.bot) < 1e-6 && !canvas._equityReveal.running, 'The reveal ends on the ordinary complete chart');
  const finalPixels = canvas.toDataURL();
  canvas._equityAnimated = true;
  canvas._equityLayout = null;
  canvas._redraw();
  await wait(() => canvas._equityLayout, 'Static redraw');
  await frame();
  assert(canvas.toDataURL() === finalPixels, 'The final reveal frame is pixel-identical to the ordinary static chart');

  let starts = canvas._equityReveal.starts;
  const replay = async (chart, action, label) => {
    const previous = chart._equityReveal.starts;
    action();
    await wait(() => chart._equityReveal.starts === previous + 1, label + ' starts once');
    await wait(() => !chart._equityReveal.running, label + ' completes');
    assert(chart._equityReveal.starts === previous + 1, label + ' does not double-start');
  };
  canvas.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: canvas.getBoundingClientRect().left + 120, clientY: canvas.getBoundingClientRect().top + 80 }));
  await frame();
  assert(canvas._equityReveal.starts === starts, 'Hover does not replay the reveal');
  const theme = document.documentElement.dataset.theme;
  $('#theme-options [data-theme-val="' + (theme === 'dark' ? 'light' : 'dark') + '"]').click();
  await wait(() => canvas._equityLayout && canvas._equityLayout.isLight === (theme === 'dark'), 'Theme redraw');
  assert(canvas._equityReveal.starts === starts, 'Theme change does not replay the reveal');
  $('#theme-options [data-theme-val="' + theme + '"]').click();
  await wait(() => canvas._equityLayout && canvas._equityLayout.isLight === (theme === 'light'), 'Theme restore');

  const allTime = $('#overview .time-btn[data-range="all"]');
  const lastYear = $('#overview .time-btn[data-range="1y"]');
  await replay(canvas, () => lastYear.click(), 'Overview range change');
  const sameRange = canvas._equityReveal.starts;
  lastYear.click(); await frame();
  assert(canvas._equityReveal.starts === sameRange, 'Re-selecting the same range does not replay');
  await replay(canvas, () => allTime.click(), 'Overview range restore');
  const card = $('#monitor-grid .monitor-select') || $('.monitor-select');
  await replay(canvas, () => card.click(), 'Overview strategy selection');
  await replay(canvas, () => $('.monitor-card.selected .monitor-select').click(), 'Overview portfolio restore');
  $('.rail-link[data-section="settings"]').click();
  await replay(canvas, () => $('.rail-link[data-section="overview"]').click(), 'Overview route re-entry');
  starts = canvas._equityReveal.starts;

  const pin = $('#pin-toggle');
  if (pin && pin.offsetParent) {
    const shell = document.querySelector('.shell');
    const pinned = shell.classList.contains('rail-pinned');
    pin.click();
    await wait(() => shell.classList.contains('rail-pinned') !== pinned, 'Sidebar pin');
    await frame(); await frame();
    assert(canvas._equityReveal.starts === starts, 'Sidebar pin does not replay the reveal');
    pin.click();
    await wait(() => shell.classList.contains('rail-pinned') === pinned, 'Sidebar unpin');
  }

  const beforeReduced = canvas._equityReveal.starts;
  const nativeMatchMedia = window.matchMedia;
  window.matchMedia = query => /prefers-reduced-motion/.test(query) ? { matches: true, media: query, addEventListener() {}, removeEventListener() {} } : nativeMatchMedia.call(window, query);
  canvas._equityAnimated = false;
  canvas._equityLayout = null;
  canvas._redraw();
  await wait(() => canvas._equityLayout, 'Reduced-motion chart');
  window.matchMedia = nativeMatchMedia;
  assert(canvas._equityReveal.starts === beforeReduced, 'Reduced motion skips the reveal entirely');
  assert(!canvas._equityReveal.running && canvas._equityReveal.index === canvas._equityLayout.vals.length - 1, 'Reduced motion paints the complete final chart immediately');

  let detailFrames = [];
  let watching = true;
  const watchDetail = () => {
    const detail = $('#detail-canvas');
    if (detail && detail._equityReveal && detail._equityReveal.running) {
      detailFrames.push({ index: detail._equityReveal.index, top: detail._equityReveal.top, bot: detail._equityReveal.bot });
    }
    if (watching) requestAnimationFrame(watchDetail);
  };
  requestAnimationFrame(watchDetail);
  $('.rail-link[data-section="strategy-library"]').click();
  await wait(() => $('#strategy-library') && getComputedStyle($('#strategy-library')).display !== 'none' && $('#library-cards .lib-card[data-strategy]'), 'Library cards');
  $('#library-cards .lib-card[data-strategy]').click();
  const detailCanvas = $('#detail-canvas');
  await wait(() => detailCanvas && detailCanvas._equityLayout, 'Strategy detail chart');
  await wait(() => detailCanvas._equityReveal && !detailCanvas._equityReveal.running, 'Strategy detail reveal');
  watching = false;
  assert(detailFrames.length >= 2, 'The strategy detail chart also reveals progressively');
  assert(detailFrames.some(f => f.index > 0 && f.index < detailCanvas._equityLayout.vals.length - 1), 'The detail reveal shows an intermediate historical prefix');
  assert(detailCanvas._equityReveal.starts === 1, 'The initial detail chart reveals once');
  $('#detail-trades-tab').click();
  await replay(detailCanvas, () => $('#detail-equity-tab').click(), 'Detail Equity tab return');
  await replay(detailCanvas, () => $('#detail .time-btn[data-range="1y"]').click(), 'Detail range change');
  const nextDetail = () => {
    $('#detail-close').click();
    const cards = [...document.querySelectorAll('#library-cards .lib-card[data-strategy]')];
    const next = cards.find(card => card.querySelector('canvas') && card.dataset.strategy !== cards[0].dataset.strategy);
    assert(next, 'Another strategy has a recorded curve');
    next.click();
  };
  await replay(detailCanvas, nextDetail, 'Different strategy detail');
  return {
    passed: true,
    overviewFrames: overview.frames.length,
    overviewIntermediate: overview.frames.filter(f => f.index > 0 && f.index < n - 1).length,
    overviewPrefixDomain: { top: early.top, bot: early.bot },
    overviewFinalDomain: { top: canvas._equityReveal.top, bot: canvas._equityReveal.bot },
    detailFrames: detailFrames.length,
    detailStarts: detailCanvas._equityReveal.starts,
    reducedMotion: 'immediate final chart',
    theme,
    viewport: innerWidth + 'x' + innerHeight
  };
}