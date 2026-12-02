/* Evaluate in a real Chrome page after Overview data loads. Native input is checked by the driver. */
async () => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const wait = async (predicate, label) => {
    const until = performance.now() + 10000;
    while (!predicate()) { if (performance.now() > until) throw Error('Timed out: ' + label); await frame(); }
    await frame();
  };
  const number = text => Number(text.replace(/\u2212/g, '-').replace(/[^\d.-]/g, ''));
  const nav = () => $(document.documentElement.dataset.navigation === 'phone' ? '.phone-link[data-section="strategy-library"]' : '.rail-link[data-section="strategy-library"]');
  const cards = () => all('#library-cards .lib-card');
  const canvases = () => all('#library-cards canvas');
  const modes = all('#lib-options input[data-lib-view]');
  const response = await fetch('data/strategies.json');
  assert(response.ok, 'Original public research source loads');
  const records = (await response.json()).strategies;
  const byKey = new Map(records.map(s => [s.platform + '::' + s.name, s]));
  const variantName = name => /^(.*) \((Extremely low|Low|Moderate|High|Very high)\)$/.exec(name);
  const groupKey = s => { const v = variantName(s.name); return v ? s.platform + '::' + v[1] + '::' + (s.instrument || '') : s.platform + '::' + s.name; };
  const groups = new Map();
  records.forEach(s => { const key = groupKey(s); if (!groups.has(key)) groups.set(key, []); groups.get(key).push(s); });
  const groupCount = groups.size;
  const cardStrategy = card => { const select = card.querySelector('.lib-variant-select'); return byKey.get(select ? card.dataset.family.split('::')[0] + '::' + select.value : card.dataset.strategy); };
  /* Resource Timing entries arrive at completion; use request start time to exclude earlier Settings traffic. */
  let resourceStart = performance.now();
  nav().click();
  await wait(() => cards().length === groupCount, 'default cards');
  const title = card => card.querySelector('.lib-card-top > :first-child').firstChild.textContent.trim();
  const isAlphabetical = () => cards().every((card, i, list) => !i || title(list[i - 1]).localeCompare(title(card), undefined, {numeric:true,sensitivity:'base'}) <= 0);
  assert(isAlphabetical(), 'Library starts A–Z even when the Monitor is sorted by P&L');
  assert($('#lib-options input[data-lib-view="cards"]').checked, 'Cards is the fresh default');
  assert($('#lib-platform [data-lib-platform="all"]').getAttribute('aria-pressed') === 'true', 'All is the fresh default');
  assert(modes.length === 2 && modes.map(b => b.dataset.libView).join(',') === 'tiles,cards', 'Exactly Tiles/Cards, no removed List or Grid');
  assert(modes.every(input => !input.getClientRects().length && input.labels[0]?.querySelector('svg') && input.labels[0].title), 'View controls stay inside the options card as named icons');
  assert(!$('#lib-view') && !$('#lib-platform [data-lib-view]'), 'The toolbar exposes only search and platform beside the options card');
  assert($('#lib-options-toggle').getClientRects().length > 0, 'The options control stays in the toolbar');
  if (innerWidth > 600) assert($('#lib-platform').getClientRects().length > 0, 'Platform stays in the toolbar above the small-phone breakpoint');
  else assert($('#lib-options-platform').contains($('#lib-platform')), 'Small phones keep the single platform filter inside the options card');
  assert($('#lib-search-panel').hidden && !$('#lib-filter').getClientRects().length && $('#lib-search-toggle').getAttribute('aria-expanded') === 'false', 'Search starts collapsed at every width');
  assert(canvases().length === [...groups.values()].filter(members => Array.isArray(members[0].curve) && members[0].curve.length > 1).length, 'Every available card curve exists');
  const checkPeriod = (card, source) => {
    if (!source.curve || source.curve.length < 2) return;
    const first = source.curve[0].d, last = source.curve.at(-1).d;
    const period = card.querySelector('.lib-card-period');
    assert(period?.querySelector('[aria-hidden="true"]')?.textContent === first.slice(0, 7) + ' - ' + last.slice(0, 7), 'Card shows the actual endpoint months');
    const full = period.querySelector('.sr-only')?.textContent || '';
    assert(full.includes(first) && full.includes(last), 'Complete recorded dates remain accessible');
    const meta = card.querySelector('.lib-card-meta').getBoundingClientRect(), p = period.getBoundingClientRect();
    assert(Math.abs(p.left - meta.left) <= 1 && p.top >= meta.bottom && p.bottom <= card.querySelector('.lib-curve-plot').getBoundingClientRect().top, 'Period sits below the asset and above the curve, left-aligned');
    assert(!card.querySelector('figcaption'), 'The card keeps no dead below-curve caption');
    const figure = card.querySelector('.lib-curve');
    if (figure) assert(figure.children.length === 1 && figure.firstElementChild.classList.contains('lib-curve-plot'), 'The curve figure holds only its plot, with no empty bottom frame');
    const figs = card.querySelector('.lib-figs'), plot = card.querySelector('.lib-curve-plot');
    if (figs && plot && !card.closest('#library-cards').classList.contains('tiles')) {
      assert(parseFloat(getComputedStyle(figs).borderTopWidth) === 0, 'Metrics carry no second separator under the chart');
      const metricGap = parseFloat(getComputedStyle(card).rowGap);
      const measuredGap = figs.getBoundingClientRect().top - plot.getBoundingClientRect().bottom;
      assert(Math.abs(measuredGap - metricGap) <= 2, 'The chart x-axis and metrics keep one quiet shared gap (' + metricGap + ' vs ' + measuredGap + ')');
    }
  };
  for (const card of cards()) {
    const source = cardStrategy(card);
    assert(source, 'Canonical strategy/platform identity retained');
    const figures = card.querySelectorAll('.lib-fig b');
    assert(Math.abs(number(figures[0].textContent) - source.total_net_pnl_usd) < .005, 'Card net P&L equals original source');
    assert(Math.abs(number(figures[3].textContent) - Math.abs(source.max_drawdown_usd)) < .005, 'Card drawdown equals original source');
    checkPeriod(card, source);
  }
  const familyCard = cards().find(card => card.dataset.family);
  if (familyCard) {
    const familyKey = familyCard.dataset.family;
    const select = familyCard.querySelector('.lib-variant-select');
    const members = groups.get(familyKey);
    assert(select && members && select.options.length === members.length, 'Family exposes every frequency tier in one control');
    assert([...select.options].map(option => option.textContent).join('|') === 'Extremely low|Low|Moderate|High|Very high', 'Frequency tiers stay in authored order');
    const low = members[1];
    select.value = low.name; select.dispatchEvent(new Event('change', {bubbles:true}));
    await wait(() => { const next = cards().find(card => card.dataset.family === familyKey)?.querySelector('.lib-variant-select'); return next && next.value === low.name; }, 'family selection persists');
    const refreshed = cards().find(card => card.dataset.family === familyKey);
    checkPeriod(refreshed, low);
    assert(Math.abs(number(refreshed.querySelector('.lib-fig b').textContent) - low.total_net_pnl_usd) < .005, 'Changing tier swaps to that tier\'s recorded values');
    const top = refreshed.querySelector('.lib-card-top');
    const side = refreshed.querySelector('.lib-card-side');
    const trigger = side.querySelector('.lib-variant-trigger');
    const platform = side.querySelector('.platform-tag');
    const caption = refreshed.querySelector('.lib-card-title .lib-tier-caption');
    const titleEl = refreshed.querySelector('.lib-card-title .lib-title-open');
    const cardRect = refreshed.getBoundingClientRect();
    const triggerRect = trigger.getBoundingClientRect();
    const platformRect = platform.getBoundingClientRect();
    const captionRect = caption.getBoundingClientRect();
    const captionVisible = caption.getClientRects().length > 0;
    const metaEl = refreshed.querySelector('.lib-card-meta');
    const metaRect = metaEl.getBoundingClientRect();
    const titleRect = titleEl.getBoundingClientRect();
    const titleStackRect = refreshed.querySelector('.lib-card-title').getBoundingClientRect();
    assert(getComputedStyle(top).alignItems === 'flex-start', 'Family title starts at the top of its card in both themes');
    assert(getComputedStyle(side).position === 'absolute', 'Variant picker is taken out of the title row flow');
    assert(top.getBoundingClientRect().height <= titleStackRect.height + 2, 'Variant picker does not expand the title row');
    assert(triggerRect.height <= 32, 'Variant picker stays compact at this viewport');
    const sibling = cards().find(card => !card.dataset.family);
    if (sibling) {
      const siblingCard = sibling.getBoundingClientRect();
      const siblingTitle = sibling.querySelector('.lib-card-title strong, .lib-card-title .lib-title-open').getBoundingClientRect();
      const siblingMeta = sibling.querySelector('.lib-card-meta').getBoundingClientRect();
      assert(Math.abs((titleRect.top - cardRect.top) - (siblingTitle.top - siblingCard.top)) <= 1.5, 'Family title starts on the same line as single-strategy cards');
      if (!captionVisible) assert(Math.abs((metaRect.top - cardRect.top) - (siblingMeta.top - siblingCard.top)) <= 1.5, 'Family meta starts on the same line as single-strategy cards when the tier is inline');
    }
    assert(platformRect.bottom <= triggerRect.top + 1 && triggerRect.top - platformRect.bottom <= 6 && Math.abs(platformRect.right - triggerRect.right) <= 2, 'Platform chip is right-aligned directly above the variant picker');
    const available = parseFloat(getComputedStyle($('.canvas')).getPropertyValue('--content-width'));
    assert((Number(getComputedStyle(refreshed.querySelector('.lib-variant-select')).opacity) === 0) === (available <= 400), 'Only genuinely tight Library capacity uses the chevron-only picker');
    assert(platformRect.right > cardRect.left + cardRect.width / 2, 'Platform chip stays on the card\'s right side');
    if (captionVisible) assert(captionRect.top >= titleRect.bottom - 1, 'Variant specification text sits underneath the strategy name');
    else assert(metaEl.textContent.includes(select.selectedOptions[0].textContent) && metaEl.textContent.includes('XAUUSD'), 'Inline tier and asset stay visible when the separate caption is hidden');
  }
  const gotobi = cards().find(card => /^Gotobi/i.test(cardStrategy(card)?.name || ''));
  if (gotobi) {
    const source = cardStrategy(gotobi);
    const label = gotobi.querySelector('.lib-card-title strong, .lib-card-title .lib-title-open').textContent.trim();
    assert(!label.includes(source.instrument), 'Gotobi card name omits the asset already shown in its details slot');
    assert(gotobi.querySelector('.lib-card-meta').textContent.includes(source.instrument), 'Gotobi card still names the traded asset underneath');
  }

  let first = canvases().find(c => c.dataset.reveal === 'pending');
  if (!first) {
    /* Every curve here may already have revealed; a Library re-entry starts a fresh cycle that can be sampled. */
    const away = document.documentElement.dataset.navigation === 'phone' ? $('.phone-link[data-section="overview"]') : $('.rail-link[data-section="overview"]');
    away.click();
    await wait(() => document.querySelector('.canvas').dataset.section === 'overview', 'Overview before a fresh reveal cycle');
    resourceStart = performance.now();
    nav().click();
    await wait(() => cards().length > 0, 'Library cards after a fresh reveal cycle');
    first = canvases().find(c => c.dataset.reveal === 'pending');
  }
  assert(first, 'A pending curve is available for the intermediate-frame check');
  const sampleReveal = async canvas => {
    const frames = [], limit = performance.now() + 3000;
    while (performance.now() < limit) {
      frames.push({clip:getComputedStyle(canvas).clipPath,state:canvas.dataset.reveal});
      if (canvas.dataset.reveal === 'complete' && frames.length > 2) break;
      await frame();
    }
    return frames;
  };
  first.parentElement.scrollIntoView({block:'center'});
  let motion = await sampleReveal(first);
  if (!motion.some(f => f.state === 'running')) {
    /* The reveal can finish between frames on a slow engine; a fresh cycle restarts the native clip animation. */
    const away = document.documentElement.dataset.navigation === 'phone' ? $('.phone-link[data-section="overview"]') : $('.rail-link[data-section="overview"]');
    away.click();
    await wait(() => document.querySelector('.canvas').dataset.section === 'overview', 'Overview before the motion sample');
    resourceStart = performance.now();
    nav().click();
    await wait(() => cards().length > 0, 'Library cards before the motion sample');
    first = canvases().find(c => c.dataset.reveal === 'pending') || first;
    first.parentElement.scrollIntoView({block:'center'});
    motion = await sampleReveal(first);
  }
  assert(motion.some(f => f.state === 'running') && new Set(motion.map(s=>s.clip)).size > 3, 'Intermediate native reveal frames actually change');
  await wait(() => first.dataset.reveal === 'complete', 'first reveal completion');
  const candidate = canvases().find(c => c.dataset.reveal === 'pending');
  let scrolledReveal = false;
  if (candidate) {
    candidate.parentElement.scrollIntoView({block:'center'});
    await wait(() => candidate.dataset.reveal === 'complete', 'newly scrolled-in curve');
    scrolledReveal = true;
  }
  first.parentElement.scrollIntoView({block:'center'}); await frame(); await frame();
  assert(first.dataset.reveal === 'complete' && first.getAnimations().length === 0, 'Scroll-back does not replay completed curves');
  const theme = document.documentElement.dataset.theme;
  $('#theme-options [data-theme-val="' + (theme === 'dark' ? 'light' : 'dark') + '"]').click();
  await frame(); await frame();
  assert(first.dataset.reveal === 'complete' && first.getAnimations().length === 0, 'Theme redraw does not replay');
  $('#theme-options [data-theme-val="' + theme + '"]').click();

  const choose = (kind, value) => {
    if (kind === 'platform') { $('#lib-platform button[data-lib-platform="' + value + '"]').click(); return; }
    /* View lives only in the options card, mirroring Accounts. */
    $('#lib-options-toggle').click();
    $('#lib-options input[data-lib-view="' + value + '"]').click();
    $('#lib-options').close();
  };
  $('.canvas').scrollTop = 0;
  const cardHeight = cards()[0].getBoundingClientRect().height;
  choose('view','tiles');
  const tileCanvases = all('#library-cards .lib-tile-curve canvas');
  const availableCurves = [...groups.values()].filter(members => Array.isArray(members[0].curve) && members[0].curve.length > 1).length;
  assert(cards().length === groupCount && tileCanvases.length === availableCurves && !all('#library-cards .lib-curve canvas').length && !all('#library-cards .lib-tile-mark').length && $('#library-cards').classList.contains('tiles'), 'Tiles are content rows with an animated small curve in place of the file mark');
  tileCanvases[0]?.parentElement.scrollIntoView({block:'center'});
  await wait(() => tileCanvases.some(c => c.dataset.reveal === 'complete'), 'a visible tile curve reveals');
  assert(tileCanvases.every(c => c.dataset.reveal), 'Tile curves use the shared reveal lifecycle rather than staying static');
  assert(getComputedStyle(tileCanvases[0].parentElement).getPropertyValue('-webkit-mask-image') === 'none', 'The tile curve has no edge fade');
  assert(isAlphabetical(), 'Tiles retain A–Z order');
  const tileHeight = cards()[0].getBoundingClientRect().height;
  assert(tileHeight < cardHeight - 20, 'Tiles remain visibly denser than Cards, including two-up phone screens');
  for (const card of cards()) {
    const source = cardStrategy(card);
    if (!source?.curve || source.curve.length < 2) continue;
    const first = source.curve[0].d, last = source.curve.at(-1).d;
    const identity = card.querySelector('.lib-identity'), meta = card.querySelector('.lib-card-meta');
    const period = card.querySelector('.lib-card-period'), tileCurve = card.querySelector('.lib-tile-curve');
    assert(period && identity?.contains(period) && card.querySelectorAll('.lib-card-period').length === 1, 'Tile period lives once inside the tile identity');
    assert(period.querySelector('[aria-hidden="true"]')?.textContent === first.slice(0, 7) + ' - ' + last.slice(0, 7), 'Tile shows the actual endpoint months');
    const full = period.querySelector('.sr-only')?.textContent || '';
    assert(full.includes(first) && full.includes(last), 'Tile keeps complete recorded dates accessible');
    const identityRect = identity.getBoundingClientRect(), metaRect = meta.getBoundingClientRect();
    const periodRect = period.getBoundingClientRect(), curveRect = tileCurve.getBoundingClientRect();
    assert(periodRect.top >= identityRect.top - 1 && periodRect.bottom <= identityRect.bottom + 1 && periodRect.left >= identityRect.left - 1 && periodRect.right <= identityRect.right + 1, 'Tile period stays inside the identity block');
    assert(periodRect.top >= metaRect.bottom - 1 && periodRect.bottom <= curveRect.top + 1, 'Tile period sits under the asset text and above the curve');
    assert(!card.querySelector('figcaption'), 'The tile keeps no duplicate period caption');
  }
  choose('view','cards');
  assert(canvases()[0].dataset.reveal === 'complete' && !canvases()[0].getAnimations().length, 'Changing view retains completed reveal keys');
  for (const platform of ['MT5','NT8','all']) {
    choose('platform',platform);
    const expected = [...groups.values()].filter(members => platform === 'all' || members[0].platform === platform).length;
    await wait(() => cards().length === expected, 'Exact ' + platform + ' card scope');
    assert(cards().length === expected, 'Exact ' + platform + ' card scope');
  }
  choose('view','cards');
  $('#lib-search-toggle').click();
  const input = $('#lib-filter');
  assert(!$('#lib-search-panel').hidden && document.activeElement === input, 'Expanding search focuses its input');
  const rect = input.getBoundingClientRect(), pane = $('.canvas').getBoundingClientRect();
  assert(rect.width >= Math.min(160,pane.width-40) && rect.left >= pane.left && rect.right <= pane.right, 'Search is usable and contained');
  input.value = 'no-such-strategy-xyz'; input.dispatchEvent(new Event('input',{bubbles:true}));
  assert(!cards().length && !$('#lib-empty').hidden, 'No matches is an honest empty state');
  input.value = records[0].name + ' ' + records[0].platform; input.dispatchEvent(new Event('input',{bubbles:true}));
  canvases()[0]?.parentElement.scrollIntoView({block:'center'}); await frame();
  await wait(() => canvases()[0]?.dataset.reveal === 'running','filter starts a new reveal');
  await wait(() => canvases()[0]?.dataset.reveal === 'complete','filtered reveal');
  input.value = 'gold'; input.dispatchEvent(new Event('input',{bubbles:true})); await frame();
  assert(!$('#lib-search-clear').hidden, 'Typing reveals the in-field clear control');
  $('#lib-search-clear').click(); await frame();
  assert(input.value === '' && !$('#lib-search-panel').hidden && cards().length === groupCount && $('#lib-search-clear').hidden, 'Clear empties the query without closing the open field');
  $('#lib-search-toggle').click();
  assert($('#lib-search-panel').hidden && input.value === '' && cards().length === groupCount, 'Collapsing search removes an invisible query');
  const options = $('#lib-options');
  $('#lib-options-toggle').click();
  assert(options.open, 'Library options opens for measurement');
  const box = options.getBoundingClientRect();
  assert(box.left >= 15 && box.right <= innerWidth-15 && box.top >= 0 && box.bottom <= innerHeight, 'Chooser stays inside the viewport');
  assert(options.contains(document.activeElement), 'Native dialog contains initial focus');
  const available = $('#lib-sort').getBoundingClientRect().width;
  const measureGroup = (group, selector, count, label) => {
    const width = group.getBoundingClientRect().width;
    const choices = [...group.querySelectorAll(selector)].map(choice => choice.getBoundingClientRect().width);
    assert(available > 0 && Math.abs(width - available) <= 1, label + ' fills the card (' + width + ' of ' + available + 'px)');
    assert(choices.length === count && Math.min(...choices) >= width / count - 6 && Math.max(...choices) - Math.min(...choices) <= 1, label + ' divides the full width evenly');
    return { available, width, choices };
  };
  const optionWidths = { view: measureGroup(options.querySelector('.lib-radio-group'), 'label', 2, 'View') };
  if (innerWidth <= 600) optionWidths.platform = measureGroup(options.querySelector('#lib-platform'), 'button', 3, 'Platform');
  options.close();
  const selected = cardStrategy(cards()[0]);
  if (cards()[0].dataset.family) cards()[0].querySelector('.lib-title-open').click(); else cards()[0].click();
  await wait(() => $('#detail-canvas')?._equityLayout?.series?.length,'card detail');
  assert(JSON.stringify($('#detail-canvas')._equityLayout.series.map(p=>({d:p.d,v:p.v}))) === JSON.stringify(selected.curve.map(p=>({d:p.d,v:p.v}))), 'Detail keeps the full same recorded curve');
  $('#detail-close').click();
  canvases()[0]?.parentElement.scrollIntoView({block:'center'}); await frame();
  await wait(() => canvases()[0]?.dataset.reveal === 'running','Library re-entry starts a new cycle');
  await wait(() => canvases()[0]?.dataset.reveal === 'complete','re-entry completes');
  const reentered = canvases()[0];
  if (cards()[0].dataset.family) cards()[0].querySelector('.lib-variant-select').focus(); else cards()[0].focus();
  assert(getComputedStyle(cards()[0]).clipPath === 'none', 'Only the canvas is clipped, never card focus');
  assert($('.canvas').scrollWidth <= $('.canvas').clientWidth+1, 'No page horizontal overflow');
  for (const card of cards()) {
    const source = cardStrategy(card);
    assert(source && Math.abs(number(card.querySelector('.lib-fig b').textContent) - source.total_net_pnl_usd) < .005, 'Re-entry still displays original source values');
  }
  const leaked = performance.getEntriesByType('resource').filter(e=>e.startTime>=resourceStart).map(e=>new URL(e.name,location.href).pathname).filter(path=>/\/api\/(?:accounts|provider|connections)|\/data\/accounts\.json/.test(path));
  assert(!leaked.length, 'Library made no account/provider/private-snapshot requests: ' + leaked.slice(0,4).join(', '));
  assert(!(window.__devtoolsErrors||[]).length,'No uncaught errors');
  const gotobiDetail = cards().find(card => /^Gotobi/i.test(cardStrategy(card)?.name || ''));
  if (gotobiDetail) {
    const source = cardStrategy(gotobiDetail);
    gotobiDetail.click();
    await wait(() => $('#detail-title').textContent.trim() && !$('#detail').hidden, 'Gotobi detail');
    assert(!$('#detail-title').textContent.includes(source.instrument), 'Gotobi detail heading does not repeat its asset');
    assert($('#profile-asset').textContent.trim() === source.instrument, 'Gotobi detail still shows the traded asset in its own slot');
    $('#detail-close').click();
  }
  $('.canvas').scrollTop = 0;
  return {passed:true,viewDefaults:'cards/all',strategies:records.length,groups:groupCount,cardHeight,tileHeight,scrolledReveal,motionSamples:motion.filter((_,i)=>i%4===0),sourceValuesVerified:true,privateRequests:0,searchContained:true,viewSwitchDoesNotReplay:true,optionWidths};
}
