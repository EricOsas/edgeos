async () => {
  const $ = selector => document.querySelector(selector);
  const assert = (value, label) => { if (!value) throw Error(label); };
  const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const wait = async predicate => {
    const deadline = performance.now() + 12000;
    while (!predicate()) {
      if (performance.now() > deadline) throw Error('Data did not render');
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    await frame();
  };
  await wait(() => $('#library-tabs').children.length);
  $('.rail-link[data-section="overview"]').click();
  await frame();
  assert($('#kpis').children.length === 4 && $('#monitor-cards .monitor-card').length > 0, 'Overview renders KPIs and monitor tiles');
  $('.rail-link[data-section="strategy-library"]').click();
  if ($('#lib-search-panel').hidden) $('#lib-search-toggle').click();
  $('#lib-filter').value = 'Tokyo Coil';
  $('#lib-filter').dispatchEvent(new Event('input', {bubbles: true}));
  $('#library-cards .lib-card').click();
  await wait(() => $('#profile-parameters').children.length > 0);
  const outer = $('#profile-details'), inner = $('#profile-parameter-details');
  outer.querySelector('summary').click();
  inner.querySelector('summary').click();
  await frame();
  assert(inner.open, 'Parameters expand');
  outer.querySelector('summary').click();
  await frame();
  outer.querySelector('summary').click();
  await frame();
  assert(!inner.open, 'Parent collapse resets Parameters');
  const summary = inner.querySelector('summary');
  assert(getComputedStyle(summary).marginBottom === '0px', 'Closed Parameters has no phantom bottom gap');
  assert(getComputedStyle(summary, '::after').content.includes('+'), 'Closed Parameters shows plus');
  inner.open = true;
  await frame();
  assert(getComputedStyle(summary, '::after').content.includes('−'), 'Open Parameters shows minus');
  const parent = getComputedStyle($('#strategy-profile')), child = getComputedStyle($('.profile-subcard'));
  assert(parent.backgroundColor !== child.backgroundColor && child.borderTopStyle === 'solid', 'Nested surfaces have distinct fill and border');
  if (innerWidth >= 900) {
    const main = $('.detail-equity-main').getBoundingClientRect(), metrics = $('.detail-metrics-panel').getBoundingClientRect();
    const chart = $('#detail-canvas').parentElement.getBoundingClientRect(), range = $('#detail-time-range').getBoundingClientRect();
    assert(Math.abs(main.bottom - metrics.bottom) < 2, 'Equity column fills Metrics height');
    assert(chart.height > 260 && Math.abs(chart.bottom - range.top + 10) < 2, 'Chart fills free vertical space');
  } else {
    const main = $('.detail-equity-main').getBoundingClientRect(), metrics = $('.detail-metrics-panel').getBoundingClientRect();
    assert(metrics.top >= main.bottom, 'Narrow layout stacks Metrics below equity');
    assert(document.documentElement.scrollWidth <= innerWidth, 'No page overflow');
  }
  assert(getComputedStyle(outer.querySelector('summary')).userSelect === 'none', 'Read more resists text selection');
  return {passed: true, width: innerWidth, theme: document.documentElement.dataset.theme};
}
