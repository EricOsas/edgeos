/* #36: the inner account equity chart reveals its recorded balance path progressively. */
async () => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const wait = async (predicate, label, timeout = 15000) => {
    const until = performance.now() + timeout;
    while (!predicate()) { if (performance.now() > until) throw Error('Timed out: ' + label); await frame(); }
    await frame();
  };
  const json = body => new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  const history = Array.from({ length: 24 }, (_, i) => ({
    symbol: i % 2 ? 'EURUSD' : 'GBPUSD', side: i % 2 ? 'sell' : 'buy', volume: 0.1, close_price: 1.1,
    close_at: '2026-10-' + String(1 + i).padStart(2, '0') + 'T14:00:00Z', profit: i % 4 === 0 ? -6 : 8 + i, comment: 'synthetic reveal row ' + i
  }));
  const account = {
    account_id: 'B1', label: 'Live B', provider: 'myfxbook', base_currency: 'USD',
    connection: { id: 'broker-B1', credential_id: 'login-b', source_method: 'ea-publisher', status: 'active', last_success_at: '2026-11-24T06:00:00Z' },
    latest: { observed_at: '2026-11-24T06:00:00Z', balance: 1000, equity: 1010, floating_pl: 10, currency: 'USD', positions_count: 0 },
    freshness: { state: 'fresh', age_minutes: 30 }, last_trade_at: '2026-11-24T06:00:00Z', open_positions: [], history
  };
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const raw = typeof input === 'string' ? input : input.url;
    const url = new URL(raw, location.href).pathname;
    if (url === '/api/accounts') return Promise.resolve(json({ generated_at: '2026-11-24T12:00:00.000Z', accounts: [account] }));
    if (url === '/api/connections') return Promise.resolve(json({ connections: [{ id: 'login-b', label: 'Second login', email_masked: 'b***@example.com', status: 'active', last_attempt_at: '2026-11-24T06:00:00Z', last_error_code: null }] }));
    if (url.indexOf('/api/accounts/opening-balances') === 0) return Promise.resolve(json({ opening_balances: [] }));
    if (url.indexOf('/api/accounts/') === 0) return Promise.resolve(json({ account, history, open_orders: [] }));
    return realFetch(input, init);
  };
  const go = section => {
    if (document.documentElement.dataset.navigation === 'phone' && !$('.shell').classList.contains('rail-open')) $('#phone-more').click();
    $('.rail-link[data-section="' + section + '"]').click();
  };
  go('accounts');
  await wait(() => $('#acc-state').textContent === 'Connected' && $$('.src-tile').length, 'sources loaded');
  $('.src-tile').click();
  await wait(() => $('#acc-provider-view').hidden === false && $$('.login-row').length === 1, 'provider login');
  $$('.login-row')[0].click();
  await wait(() => $$('#acc-cards-wrap .acc-card').length === 1, 'account card');
  $('#acc-cards-wrap .acc-card').click();
  const canvas = $('#acc-equity-canvas');
  await wait(() => $('#acc-detail-body').hidden === false && canvas && canvas._equityLayout, 'account detail chart');
  await wait(() => !canvas._equityReveal.running, 'account reveal');
  assert(canvas._equityReveal.starts >= 1, 'Opening the account starts its chart reveal');
  const initialStarts = canvas._equityReveal.starts;
  $('#acc-back').click();
  await wait(() => $('#acc-cards-wrap .acc-card') && $('#acc-detail-body').hidden, 'return to account list');
  $('#acc-cards-wrap .acc-card').click();
  await wait(() => canvas._equityReveal.starts === initialStarts + 1, 'reopening the same account replays');
  const frames = [];
  const n = canvas._equityLayout.vals.length;
  while (canvas._equityReveal.running) {
    await frame();
    if (canvas._equityReveal.running) frames.push({ index: canvas._equityReveal.index, top: canvas._equityReveal.top, bot: canvas._equityReveal.bot });
  }
  assert(canvas._equityReveal.starts === initialStarts + 1, 'The account equity chart reveal starts once per account opening');
  assert(frames.length >= 2, 'The account equity chart reveals across multiple frames');
  assert(frames.some(f => f.index > 0 && f.index < n - 1), 'The account reveal shows an intermediate recorded balance path');
  const final = { top: canvas._equityReveal.top, bot: canvas._equityReveal.bot };
  let min = 0, max = 0;
  canvas._equityLayout.vals.forEach(v => { if (v < min) min = v; if (v > max) max = v; });
  const pad = (max - min || 1) * 0.15;
  assert(Math.abs(final.top - (max + pad)) < 1e-6 && Math.abs(final.bot - (min - pad)) < 1e-6, 'The account recap ends on its complete recorded domain');
  return { passed: true, frames: frames.length, intermediate: frames.filter(f => f.index > 0 && f.index < n - 1).length, observations: n, starts: canvas._equityReveal.starts, viewport: innerWidth + 'x' + innerHeight };
}