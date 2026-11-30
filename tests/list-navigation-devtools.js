/* Exact list restoration: synthetic account responses stay in this browser only. */
async () => {
  const $ = selector => document.querySelector(selector);
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const wait = async (predicate, label) => {
    const until = performance.now() + 10000;
    while (!predicate()) { if (performance.now() > until) throw Error('Timed out: ' + label); await frame(); }
    await frame(); await frame();
  };
  const go = id => $('.rail-link[data-section="' + id + '"]').click();
  const canvas = $('.canvas');
  go('strategy-library');
  await wait(() => $('#library-cards .lib-card'), 'Library loaded');
  $('#lib-filter').value = ' ';
  $('#lib-filter').dispatchEvent(new Event('input', { bubbles: true }));
  canvas.scrollTop = Math.min(473, canvas.scrollHeight - canvas.clientHeight);
  const before = canvas.scrollTop;
  assert(before > 100, 'Library fixture has meaningful scrolling');
  const card = [...document.querySelectorAll('#library-cards .lib-card')].find(e => e.getBoundingClientRect().top >= canvas.getBoundingClientRect().top);
  (card.querySelector('.lib-title-open') || card).click();
  await wait(() => $('#detail').style.display !== 'none', 'strategy detail');
  $('#detail-close').click();
  await wait(() => $('#strategy-library').style.display !== 'none', 'Library Close return');
  assert($('#lib-filter').value === ' ', 'Detail Close preserves the active Library filter');
  assert(Math.abs(canvas.scrollTop - before) <= 1, 'Detail Close restores the exact Library scroll position: ' + JSON.stringify({ before, actual: canvas.scrollTop, saved: history.state?.edgeosLibraryList?.top, max: canvas.scrollHeight - canvas.clientHeight }));
  history.forward();
  await wait(() => $('#detail').style.display !== 'none', 'strategy Forward');
  assert($('#detail-title').textContent.trim().length > 0, 'Forward restores the strategy identity');
  history.back();
  await wait(() => $('#strategy-library').style.display !== 'none', 'Library browser Back');
  assert(Math.abs(canvas.scrollTop - before) <= 1 && $('#lib-filter').value === ' ', 'Browser Back restores Library position and filter');
  const choose = (selector, value) => {
    const control = $(selector);
    assert(control instanceof HTMLSelectElement, selector + ' is a native sort control');
    control.value = value;
    assert(control.value === value, selector + ' exposes ' + value);
    control.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const libraryCards = () => [...document.querySelectorAll('#library-cards .lib-card')];
  const libraryOrder = libraryCards();
  $('#lib-options-toggle').click();
  assert($('#lib-options').open && $('#lib-options-toggle').getClientRects().length, 'Library sort is reachable from its options button');
  choose('#lib-sort', 'name-desc');
  assert(libraryCards()[0] !== libraryOrder[0] && libraryCards().every(node => libraryOrder.includes(node)), 'Library reverses name ordering by moving existing cards');
  assert($('#lib-filter').value === ' ', 'Library sort preserves filtering');
  choose('#lib-sort', 'name-asc');
  assert(libraryCards().every((node, index) => node === libraryOrder[index]), 'Library can restore name ascending without replacing cards');
  $('#lib-options').close();

  const realFetch = window.fetch.bind(window);
  const accounts = Array.from({ length: 18 }, (_, i) => ({
    account_id: 'fixture-' + i, label: 'Synthetic account ' + (i + 1), provider: 'myfxbook', base_currency: 'USD',
    connection: { id: 'broker-' + i, credential_id: 'fixture-login', status: 'active', source_method: 'ea-publisher', last_success_at: i === 0 ? null : '2026-11-' + String(23 + i % 2) + 'T06:00:00Z' },
    latest: { balance: 1000, equity: 1000, floating_pl: 0, currency: 'USD', positions_count: 0, observed_at: '2026-11-24T06:00:00Z' },
    history: [], open_positions: []
  }));
  const json = body => new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  window.fetch = (input, init) => {
    const path = new URL(typeof input === 'string' ? input : input.url, location.href).pathname;
    if (path.startsWith('/api/') && (init?.method || 'GET') !== 'GET') throw Error('Unexpected account mutation');
    if (path === '/api/accounts') return Promise.resolve(json({ accounts }));
    if (path === '/api/connections') return Promise.resolve(json({ connections: [{ id: 'fixture-login', label: 'Synthetic login', email_masked: 's***@example.com', status: 'active' }] }));
    if (path.startsWith('/api/accounts/opening-balances')) return Promise.resolve(json({ opening_balances: [] }));
    if (path.startsWith('/api/accounts/')) {
      const account = accounts.find(a => a.account_id === decodeURIComponent(path.split('/').pop()));
      return Promise.resolve(json({ account: { ...account, open_positions: [
        { symbol: 'XAUUSD', side: 'buy', current_price: 1200, unrealized_pl: 12, opened_at: '2026-11-19T20:00:00' },
        { symbol: 'ZB', side: 'buy', current_price: null, unrealized_pl: null, opened_at: null },
        { symbol: 'GBPUSD', side: 'sell', current_price: 1.21, unrealized_pl: -5, opened_at: '2026-11-18T12:00:00' }
      ] }, history: [], open_orders: [{ symbol: 'US30', side: 'buy', price: 300, placed_at: '2026-11-01T00:00:00Z' }] }));
    }
    return realFetch(input, init);
  };
  try {
    go('accounts');
    await wait(() => $('#acc-provider-grid .src-tile') && !$('#acc-provider-grid .src-tile').disabled, 'synthetic account sources');
    $('#acc-provider-grid .src-tile').click();
    await wait(() => $('#acc-login-list .login-row'), 'synthetic login');
    $('#acc-login-list .login-row').click();
    await wait(() => document.querySelectorAll('#acc-cards-wrap .acc-card').length === 18, 'synthetic accounts');
    canvas.scrollTop = Math.min(587, canvas.scrollHeight - canvas.clientHeight);
    const accountTop = canvas.scrollTop;
    assert(accountTop > 100, 'Account fixture has meaningful scrolling');
    const accountCard = [...document.querySelectorAll('#acc-cards-wrap .acc-card')].find(e => e.getBoundingClientRect().top >= canvas.getBoundingClientRect().top);
    accountCard.click();
    await wait(() => !$('#acc-detail-body').hidden, 'synthetic account detail');
    $('#acc-back').click();
    await wait(() => $('#acc-detail-body').hidden && !$('#acc-provider-view').hidden, 'account in-page Back');
    assert($('#acc-login-list .login-row[aria-pressed="true"]')?.dataset.connectionId === 'fixture-login', 'Account Back retains the selected login');
    assert(Math.abs(canvas.scrollTop - accountTop) <= 1, 'Account Back restores the exact account-list position');
    history.forward();
    await wait(() => !$('#acc-detail-body').hidden, 'account Forward');
    history.back();
    await wait(() => $('#acc-detail-body').hidden && !$('#acc-provider-view').hidden, 'account browser Back');
    assert(Math.abs(canvas.scrollTop - accountTop) <= 1, 'Browser Back restores the exact account-list position');
    const accountCards = () => [...document.querySelectorAll('#acc-cards-wrap .acc-card')];
    const original = accountCards();
    const label = node => node.querySelector('.acc-card-id strong').textContent;
    const order = () => accountCards().map(label);
    const missing = accounts[0].label;
    const accountOptions = $('#acc-options-toggle');
    assert(accountOptions && accountOptions.getBoundingClientRect().left > $('#acc-accounts-heading').getBoundingClientRect().left, 'Accounts options are right aligned');
    accountOptions.click();
    assert($('#acc-options').open, 'Accounts opens its options dialog');
    choose('#acc-sort', 'sync-desc');
    const latest = accounts.filter(a => a.connection.last_success_at?.includes('-24T')).map(a => a.label);
    assert(order().slice(0, latest.length).every((name, i) => name === latest[i]) && order().at(-1) === missing, 'Descending sync is stable, with missing dates last');
    choose('#acc-sort', 'sync-asc');
    assert(order()[0] === accounts[2].label && order().at(-1) === missing, 'Ascending sync also keeps missing dates last');
    assert(accountCards().every(node => original.includes(node)), 'Account sorting reorders the existing cards');
    assert($('#acc-login-list .login-row[aria-pressed="true"]')?.dataset.connectionId === 'fixture-login', 'Sorting preserves the selected login');
    choose('#acc-sort', 'provider');
    assert(accountCards().every((node, i) => node === original[i]), 'Provider order can be restored');
    choose('#acc-sort', 'name-desc');
    const savedOrder = order();
    $('#acc-options').close();
    canvas.scrollTop = accountTop;
    accountCards().find(e => e.getBoundingClientRect().top >= canvas.getBoundingClientRect().top).click();
    const tradeRows = () => [...document.querySelectorAll('#acc-open-table tbody tr')];
    await wait(() => tradeRows().length === 4 && !$('#acc-detail-body').hidden, 'synthetic open positions and orders');
    const rendered = tradeRows();
    const symbols = () => tradeRows().map(row => row.cells[0].textContent).join(',');
    const mobileTable = getComputedStyle($('#acc-open-table thead')).display === 'none';
    if (mobileTable) {
      assert($('#acc-open-sort')?.getClientRects().length, 'Stacked open-trades table has a visible sort control');
      choose('#acc-open-sort', 'price-asc');
    } else {
      assert($('#acc-open-table button[data-open-sort="price"]'), 'Price column has a native sort button');
      $('#acc-open-table button[data-open-sort="price"]').click();
    }
    assert(symbols() === 'GBPUSD,US30,XAUUSD,ZB', 'Raw price sorts numerically, missing prices last');
    assert($('#acc-open-table th[aria-sort="ascending"] button').dataset.openSort === 'price', 'Only the sorted header announces direction');
    if (mobileTable) choose('#acc-open-sort', 'price-desc');
    else $('#acc-open-table button[data-open-sort="price"]').click();
    assert(symbols() === 'XAUUSD,US30,GBPUSD,ZB' && tradeRows().every(row => rendered.includes(row)), 'Descending keeps missing last and moves existing rows');
    if (mobileTable) choose('#acc-open-sort', 'time-asc');
    else $('#acc-open-table button[data-open-sort="time"]').click();
    assert(symbols() === 'GBPUSD,XAUUSD,US30,ZB', 'Time sorting never mixes broker-local and UTC clocks');
    assert($('#acc-open-table th[aria-sort="other"] button').dataset.openSort === 'time', 'Mixed-clock ordering is not announced as a single chronology');
    $('#acc-back').click();
    await wait(() => $('#acc-detail-body').hidden && !$('#acc-provider-view').hidden, 'sorted account list return');
    assert(Math.abs(canvas.scrollTop - accountTop) <= 1 && JSON.stringify(order()) === JSON.stringify(savedOrder), 'Account Back keeps the selected sort and exact position');
  } finally { window.fetch = realFetch; }
  return { passed: true, libraryScroll: before };
}
