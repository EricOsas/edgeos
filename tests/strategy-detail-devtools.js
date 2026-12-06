/* Run with Chrome DevTools evaluate_script. Native input is checked separately. */
async () => {
  const $ = selector => document.querySelector(selector);
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  const wait = async (test, label) => {
    const deadline = performance.now() + 10000;
    while (!test()) {
      if (performance.now() > deadline) throw Error('Timed out: ' + label);
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  };
  const equal = (a, b) => a.length === b.length && a.every((point, index) => point.d === b[index].d && Math.abs(point.v - b[index].v) < 1e-8);
  const number = text => Number(text.replace(/\u2212/g, '-').replace(/[^\d.-]/g, ''));
  const [source, activity] = await Promise.all(['data/strategies.json', 'data/strategy-trades.json'].map(async path => {
    const response = await fetch(path);
    assert(response.ok, path + ' loads');
    return response.json();
  }));
  await wait(() => $('#eq-canvas')?._equityLayout, 'Overview chart');
  const phone = document.documentElement.dataset.navigation === 'phone';
  const columns = getComputedStyle($('#kpis')).gridTemplateColumns.split(' ').length;
  const rangeRows = new Set([...document.querySelectorAll('#overview .time-btn')].map(button => Math.round(button.getBoundingClientRect().y))).size;
  if (phone) {
    assert(columns === 2 && rangeRows === 1, 'Phone keeps two KPI columns and one range row');
    assert(parseFloat(getComputedStyle($('.kpi-value')).fontSize) <= 17, 'Compact phone values');
  }
  assert($('.canvas').scrollWidth <= $('.canvas').clientWidth + 1, 'No page horizontal overflow');
  const monitorPanel = $('#monitor-cards').parentElement, monitorStyle = getComputedStyle(monitorPanel);
  const monitorAvailable = monitorPanel.clientWidth - parseFloat(monitorStyle.paddingLeft) - parseFloat(monitorStyle.paddingRight);
  assert($('#monitor-cards').getBoundingClientRect().width >= monitorAvailable - 1, 'Monitor tiles fill the panel');
  assert(!$('#overview-sub') && $('.rail-link[data-section="builder"]'), 'Overview period removed and sidebar Builder present');
  for (const section of ['overview', 'portfolio']) assert($('.rail-link[data-section="' + section + '"] svg').innerHTML === $('.phone-link[data-section="' + section + '"] svg').innerHTML, 'Shared ' + section + ' icon');
  assert(getComputedStyle($('.settings-icon')).stroke !== 'none' && getComputedStyle($('.settings-icon')).fill === 'none', 'Inactive Settings gear is outlined and hollow');
  $('#overview .time-btn[data-range="1m"]').click();
  const portfolio = $('#eq-canvas')._equityLayout.series.map(point => ({...point}));
  const row = $('#monitor-cards .monitor-card'), selected = source.strategies.find(strategy => strategy.platform + '::' + strategy.name === row.dataset.strategy);
  row.querySelector('.monitor-select').click();
  const daily = {}; let previous = 0, total = 0;
  for (const point of selected.curve) { daily[point.d] = point.v - previous; previous = point.v; }
  const expected = portfolio.map(point => ({d:point.d, v:total += daily[point.d] || 0}));
  assert(equal($('#eq-canvas')._equityLayout.series, expected), 'Selected Overview curve matches source and period');
  assert(Math.abs(number($('#kpis .kpi-value').textContent) - total) < .005, 'Selected Overview KPI');
  const shownName = row.classList.contains('has-variant') ? selected.name.replace(/ \(([^()]+)\)$/, ' · $1') : selected.name;
  assert($('#overview-equity-title').textContent === shownName + ' · ' + selected.platform + ' equity', 'Selected chart identifies strategy, frequency tier and platform');
  row.querySelector('.monitor-select').click();
  assert(row.querySelector('.monitor-select').getAttribute('aria-pressed') === 'false' && $('#overview-equity-title').textContent === 'Portfolio equity' && equal($('#eq-canvas')._equityLayout.series, portfolio), 'Second tap clears selection and restores portfolio');
  $('#overview .time-btn[data-range="all"]').click();
  $(phone ? '.phone-link[data-section="strategy-library"]' : '.rail-link[data-section="strategy-library"]').click();
  const checked = [];
  for (const strategy of source.strategies.filter(item => item.name === 'NQ Precision Bot' || item.platform === 'MT5' && item.name === 'Tokyo Coil')) {
    if ($('#lib-search-toggle').getAttribute('aria-expanded') !== 'true') $('#lib-search-toggle').click();
    /* Closing the detail re-renders the Library and restores its previous query, so re-apply the filter on the live input until this strategy's card exists. */
    let ready = false;
    for (let attempt = 0; attempt < 6 && !ready; attempt++) {
      const input = $('#lib-filter');
      input.value = strategy.name + ' ' + strategy.platform;
      input.dispatchEvent(new Event('input', {bubbles:true}));
      const until = performance.now() + 1200;
      while (performance.now() < until) {
        const card = $('#library-cards .lib-card');
        const key = card ? card.dataset.strategy || card.dataset.family || '' : '';
        if (key.includes(strategy.platform) && key.includes(strategy.name)) { ready = true; break; }
        await new Promise(resolve => setTimeout(resolve, 50));
      }
    }
    assert(ready, 'Filtered card ' + strategy.platform + ' ' + strategy.name + ' appears');
    $('#library-cards .lib-card').click();
    await wait(() => $('#detail-canvas')?._equityLayout && !$('#profile-summary').textContent.startsWith('Loading'), 'Strategy profile and chart');
    const header = $('#detail > .title-row').getBoundingClientRect(), close = $('#detail-close').getBoundingClientRect();
    assert(Math.abs(close.right - header.right) <= 1 && Math.abs(close.top - header.top) <= 1, 'Strategy close button stays at header top right');
    assert(!$('#profile-details').open && $('#profile-summary').textContent.length > 20, 'Capped source-backed profile');
    $('#profile-details').open = true;
    assert($('#profile-thesis').textContent.length > 20 && !$('#strategy-profile input'), 'Read-only thesis and parameters');
    const parameterCard = $('#profile-details .profile-parameter-details');
    assert(parameterCard, 'Parameters card is present');
    parameterCard.open = true;
    if (document.documentElement.dataset.theme === 'light') {
      const rgb = value => (value.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
      const lum = value => rgb(value).map(c => { const v = c / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; })
        .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
      const ratio = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + .05) / (lo + .05); };
      const frame = getComputedStyle(parameterCard).borderTopColor;
      const divider = getComputedStyle(parameterCard.querySelector('summary')).borderBottomColor;
      assert(parseFloat(getComputedStyle(parameterCard).borderTopWidth) === 1, 'Parameters frame stays a one-pixel rule');
      assert(ratio(frame, 'rgb(255, 255, 255)') >= 1.5, 'Light Parameters frame is visible on white (' + ratio(frame, 'rgb(255, 255, 255)').toFixed(2) + ':1)');
      assert(ratio(divider, 'rgb(255, 255, 255)') >= 1.5, 'Light Parameters header divider is visible (' + ratio(divider, 'rgb(255, 255, 255)').toFixed(2) + ':1)');
    }
    parameterCard.open = false;
    $('#profile-details').open = false;
    await wait(() => { const series = $('#detail-canvas')._equityLayout?.series; return series && equal(series, strategy.curve); }, 'Detail chart shows the ' + strategy.platform + ' ' + strategy.name + ' curve');
    assert($('#detail-summary').contains($('#detail-metrics')) && $('#detail-equity-card').contains($('#detail-canvas')), 'Metrics and equity live in their own cards');
    assert($('#detail-summary').getBoundingClientRect().top <= $('#detail-equity-card').getBoundingClientRect().top, 'Summary card precedes the equity card');
    const note = $('#detail-equity-note'), title = note.previousElementSibling;
    assert(note.getBoundingClientRect().y >= title.getBoundingClientRect().bottom && parseFloat(getComputedStyle(note).fontSize) < parseFloat(getComputedStyle(title).fontSize), 'Date is smaller text beneath title');
    if (phone) assert(new Set([...document.querySelectorAll('#detail .time-btn')].map(button => Math.round(button.getBoundingClientRect().y))).size === 1, 'Detail range fits one row');
    $('#detail .time-btn[data-range="1m"]').click();
    await wait(() => { const cells = [...document.querySelectorAll('#detail-metrics .showcase-metric')]; return cells.length === 17 && cells.every(cell => cell.children.length === 2); }, 'Filtered metrics');
    const entry = activity[strategy.platform + '::' + strategy.name];
    const cutoff = Date.parse(strategy.curve.at(-1).d) - 30 * 86400000;
    const days = entry.daily_activity.filter(day => Date.parse(day.date) > cutoff); let sum = 0;
    const series = days.map(day => ({d:day.date, v:sum += day.net_pnl}));
    assert(equal($('#detail-canvas')._equityLayout.series, series), 'Filtered real daily curve');
    assert(Math.abs(number(document.querySelector('#detail-metrics .showcase-metric dd').textContent) - sum) < .005, 'Metrics follow selected period');
    $('#detail-trades').scrollIntoView();
    await wait(() => !$('#detail-trades-status').textContent.startsWith('Loading'), 'Trades');
    if (entry.available) {
      const dates = new Set(days.map(day => day.date));
      assert(document.querySelectorAll('#detail-trades-list .trade-tile').length === Math.min(50, entry.rows.filter(trade => dates.has(trade.exit_timestamp.slice(0, 10))).length), 'Trades follow selected exit dates');
      assert(getComputedStyle($('#detail-trades-wrap')).overflowY === 'auto', 'Completed trades stay inside a scroll frame');
    } else assert($('#detail-trades-status').textContent.includes('individual deal cashflows'), 'Unavailable completed trades are explicit');
    checked.push({strategy:strategy.platform + '::' + strategy.name, points:strategy.curve.length, completedTradesAvailable:entry.available});
    $('#detail .time-btn[data-range="all"]').click();
    $('#detail-close').click();
    await wait(() => document.querySelector('.canvas').dataset.section !== 'detail', 'Library returns after closing detail');
  }
  assert(!(window.__devtoolsErrors || []).length, 'No page errors');
  return {passed:true, viewport:{width:innerWidth,height:innerHeight}, phone, columns, rangeRows, strategies:checked, nativeInput:'checked separately'};
}
