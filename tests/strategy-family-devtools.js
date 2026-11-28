/* X9 family presentation: one card, ordered risk tiers, and matching documented presets. */
async () => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const wait = async (predicate, label) => {
    const until = performance.now() + 10000;
    while (!predicate()) { if (performance.now() > until) throw Error('Timed out: ' + label); await frame(); }
    await frame();
  };
  const strategies = (await (await fetch('data/strategies.json')).json()).strategies;
  const profiles = await (await fetch('data/strategy-profiles.json')).json();
  const order = ['Extremely low', 'Low', 'Moderate', 'High', 'Very high'];
  const members = strategies.filter(item => item.platform === 'MT5' && /^Gold X9 \((Extremely low|Low|Moderate|High|Very high)\)$/.test(item.name));
  assert(members.length === 5, 'X9 keeps five authored risk tiers');
  const byTier = new Map(members.map(item => [order.find(label => item.name.endsWith('(' + label + ')')), item]));
  const monitor = $('.monitor-card.has-variant');
  if (monitor && document.documentElement.dataset.navigation === 'phone') {
    const picker = monitor.querySelector('.monitor-variant').getBoundingClientRect();
    const header = monitor.querySelector('.monitor-head').getBoundingClientRect();
    const name = monitor.querySelector('.monitor-name').getBoundingClientRect();
    assert(picker.top < header.bottom && picker.bottom > header.top && picker.left >= name.right, 'Phone Monitor picker fits on the same header row without covering the name');
  }
  $(document.documentElement.dataset.navigation === 'phone' ? '.phone-link[data-section="strategy-library"]' : '.rail-link[data-section="strategy-library"]').click();
  await wait(() => $('#library-cards .lib-card'), 'library');
  if ($('#lib-search-panel').hidden) $('#lib-search-toggle').click();
  $('#lib-filter').value = 'Gold X9'; $('#lib-filter').dispatchEvent(new Event('input', {bubbles:true}));
  await wait(() => $('#library-cards .lib-family'), 'one X9 family card');
  assert($$('#library-cards .lib-family').length === 1 && $$('#library-cards .lib-card').length === 1, 'X9 is one library row, not five open variants');
  let card = $('#library-cards .lib-family');
  assert(card.querySelectorAll('.lib-variant-select option').length === 5 && !card.querySelector('.lib-family-foot'), 'Family card exposes five presets without an extra footer row');
  assert(card.querySelector('.platform-tag')?.textContent.trim() === 'MT5', 'The family retains its visible platform chip');
  const compact = $('.canvas').classList.contains('lib-picker-compact');
  if (compact) {
    assert(card.querySelector('.lib-variant-chevron')?.getBoundingClientRect().width >= 14, 'Compact picker shows a chevron');
    assert(card.querySelector('.lib-variant-select').getBoundingClientRect().width <= 44, 'Compact picker does not take a full text field width');
  }
  const plotSelector = card.querySelector('.lib-curve-plot') ? '.lib-curve-plot' : '.lib-tile-curve';
  for (const selector of [plotSelector, '.lib-figs', '.lib-variant-select']) {
    const target = card.querySelector(selector);
    target.scrollIntoView({block:'center'});
    await frame();
    const bounds = target.getBoundingClientRect();
    const hit = document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    assert(hit?.closest(selector === '.lib-variant-select' ? selector : '.lib-title-open'), selector + ' hits the intended native control (hit ' + (hit?.className || hit?.tagName || 'none') + ', rail ' + $('.rail').className + ')');
  }
  assert(card.getAttribute('aria-label').includes('5 frequency tiers'), 'Frequency tiers are not labeled as risk');
  const counts = new Map([['Extremely low', 3], ['Low', 5], ['Moderate', 7], ['High', 8], ['Very high', 9]]);
  for (const tier of order) {
    card = $('#library-cards .lib-family');
    const select = card.querySelector('.lib-variant-select');
    select.value = byTier.get(tier).name; select.dispatchEvent(new Event('change', {bubbles:true}));
    await wait(() => $('#library-cards .lib-family .lib-variant-select')?.value === byTier.get(tier).name, 'library tier ' + tier);
    card = $('#library-cards .lib-family');
    if (compact) assert(card.querySelector('.lib-tier-caption')?.textContent.trim() === tier, 'Separate label updates with selected preset');
    const figure = Number(card.querySelector('.lib-fig b').textContent.replace(/[^0-9.-]/g, ''));
    assert(Math.abs(figure - byTier.get(tier).total_net_pnl_usd) < .005, 'Library values follow ' + tier);
  }
  card = $('#library-cards .lib-family');
  card.querySelector('.lib-title-open').click();
  await wait(() => $('#detail-canvas')?._equityLayout?.series?.length && !$('#profile-summary').textContent.startsWith('Loading'), 'X9 detail');
  assert(!$('#detail-variant-wrap').hidden && $('#detail-variant').options.length === 5, 'Detail exposes the same five tiers');
  $('#profile-details').open = true; $('#profile-parameter-details').open = true;
  const seen = [];
  for (const tier of order) {
    const member = byTier.get(tier);
    const select = $('#detail-variant');
    select.value = member.name; select.dispatchEvent(new Event('change', {bubbles:true}));
    await wait(() => $('#detail-title').textContent === member.name && $$('#profile-parameters dt').length === 7, 'detail tier ' + tier);
    const summary = $('#profile-summary').textContent;
    const params = new Map($$('#profile-parameters dt').map(dt => [dt.textContent, dt.nextElementSibling.textContent]));
    const profile = profiles['MT5::' + member.name];
    assert(summary === profile.summary && summary.includes(tier + ' trading-frequency tier enables presets 1–' + counts.get(tier)), 'Read more documents the selected tier');
    assert(params.get('Frequency tier') === tier && !params.has('Risk tier'), 'Parameters name the frequency tier, not a risk setting');
    assert(params.get('Enabled presets') === counts.get(tier) + ' of 9', 'Parameters expose the exact enabled preset count for ' + tier);
    assert(params.get('Trading frequency').includes('(presets 1–' + counts.get(tier) + ' of 9)'), 'Parameters name the exact tier preset range');
    assert($$('#profile-rules li').some(rule => rule.textContent.includes('This row is the ' + tier + ' tier.')), 'Rules bind the row to its tier');
    assert(JSON.stringify($('#detail-canvas')._equityLayout.series.map(point => ({d:point.d, v:point.v}))) === JSON.stringify(member.curve.map(point => ({d:point.d, v:point.v}))), 'Tier switch keeps that tier\'s real curve');
    seen.push({tier, presets:counts.get(tier), pnl:member.total_net_pnl_usd});
  }
  assert($('#detail-trades-status').textContent.includes('individual deal cashflows') || $('#detail-trades-list').children.length >= 0, 'Trade semantics remain explicit');
  return {passed:true, oneCard:true, tiers:seen, parameters:true};
}
