/* Synthetic account UI regression: login ordering, filtering, detail, sign-out scope, Add login and Forget. */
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
  const json = body => new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  const account = (id, label, credential) => ({
    account_id: id, label, provider: 'myfxbook', base_currency: 'USD',
    connection: { id: 'broker-' + id, credential_id: credential, source_method: 'ea-publisher', status: 'active', last_success_at: '2026-11-24T06:00:00Z' },
    latest: { observed_at: '2026-11-24T06:00:00Z', balance: 1000, equity: 1010, floating_pl: 10, currency: 'USD', positions_count: 0 },
    freshness: { state: 'fresh', age_minutes: 30 }, last_trade_at: '2026-11-23T15:00:00Z', open_positions: [],
    history: [
      { symbol: 'EURUSD', side: 'buy', volume: 0.1, close_price: 1.1, close_at: '2026-11-21T14:00:00Z', timeText: '2026-11-21 14:00', price: 1.1, profit: 5, comment: 'trend' },
      { symbol: 'GBPUSD', side: 'sell', volume: 0.2, close_price: 1.3, close_at: '2026-11-22T14:00:00Z', timeText: '2026-11-22 14:00', price: 1.3, profit: -2, comment: 'mean reversion' },
      { symbol: 'USDJPY', side: 'buy', volume: 0.1, close_price: 150, close_at: '2026-11-23T14:00:00Z', timeText: '2026-11-23 14:00', price: 150, profit: 7, comment: 'carry' },
      ...Array.from({ length: 21 }, (_, i) => ({ symbol: 'AUDUSD', side: i % 2 ? 'sell' : 'buy', volume: 0.1, close_price: 0.65, close_at: '2026-10-' + String(28 - (i % 20)).padStart(2, '0') + 'T12:00:00Z', profit: i % 3 ? 4 : -3, comment: 'synthetic row ' + i }))
    ]
  });
  const accounts = [account('B1', 'Live B', 'login-b')];
  const deletes = [];
  let rejectDelete = false;
  const connections = [
    { id: 'login-a', label: 'Main login', email_masked: 'a***@syntheticproviderdomainwithaverylongunbrokenlabel.example.com', status: 'active', last_attempt_at: '2026-11-24T06:00:00Z', last_error_code: null },
    { id: 'login-b', label: 'Second login', email_masked: 'b***@example.com', status: 'active', last_attempt_at: '2026-11-24T06:00:00Z', last_error_code: null }
  ];
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const raw = typeof input === 'string' ? input : input.url;
    const url = new URL(raw, location.href).pathname;
    if (url === '/api/accounts') return Promise.resolve(json({ generated_at: '2026-11-24T12:00:00.000Z', accounts }));
    if (url === '/api/connections') return Promise.resolve(json({ connections }));
    if (url.indexOf('/api/accounts/opening-balances') === 0) return Promise.resolve(json({ opening_balances: [] }));
    if (url.indexOf('/api/accounts/') === 0) {
      const id = decodeURIComponent(url.slice('/api/accounts/'.length));
      const found = accounts.find(item => item.account_id === id);
      return Promise.resolve(found ? json({ account: found, history: found.history, open_orders: [] }) : json({ message: 'not found' }));
    }
    if (url.indexOf('/api/connections/') === 0) {
      const id = decodeURIComponent(url.slice('/api/connections/'.length));
      const index = connections.findIndex(item => item.id === id);
      if (init && init.method === 'DELETE') {
        deletes.push(id);
        if (rejectDelete) return Promise.resolve(new Response(null, { status: 500 }));
        if (index >= 0) connections.splice(index, 1);
      }
      return Promise.resolve(new Response(null, { status: 204 }));
    }
    return realFetch(input, init);
  };
  const go = section => {
    if (document.documentElement.dataset.navigation === 'phone' && !document.querySelector('.shell').classList.contains('rail-open')) $('#phone-more').click();
    $('.rail-link[data-section="' + section + '"]').click();
  };
  const headerActionAligned = (action, label) => {
    const a = action.getBoundingClientRect(), t = $('#acc-title').getBoundingClientRect(), s = $('#acc-subtitle').getBoundingClientRect();
    assert(Math.abs((a.top + a.height / 2) - (t.top + t.height / 2)) <= 10, label + ' shares the page-title row');
    assert(a.bottom <= s.top + 4, label + ' stays above the page subtitle');
    assert(t.bottom <= s.top + 2, 'The page subtitle sits below the page title');
  };
  go('accounts');
  await wait(() => $('#acc-state').textContent === 'Connected' && $$('.src-tile').length, 'sources loaded');
  await wait(() => !$('#acc-signout').hidden, 'sign-out scope');
  assert(!$('#acc-signout').hidden, 'Sign out is visible on the Accounts overview');
  headerActionAligned($('#acc-signout'), 'Sign out');
  $('.src-tile').click();
  await wait(() => $('#acc-provider-view').hidden === false && $$('.login-row').length === 2, 'provider logins');
  headerActionAligned($('#acc-back'), 'Back to sources');
  const providerLogo = $('#acc-provider-logo'), providerName = $('#acc-title');
  assert(providerLogo && providerName, 'Provider heading exposes its logo and name');
  providerLogo.loading = 'eager';
  try { await providerLogo.decode(); } catch { /* The wait below reports a genuinely broken image. */ }
  await wait(() => providerLogo && !providerLogo.hidden && providerLogo.complete && providerLogo.naturalWidth > 0, 'provider logo image');
  assert(providerLogo && !providerLogo.hidden && providerLogo.complete && providerLogo.naturalWidth > 0, 'Provider logo renders in the login-page header');
  assert(providerLogo.closest('.acc-heading-lockup') && providerLogo.closest('.acc-heading-lockup').contains(providerName), 'Provider logo lives in the page heading lockup');
  const logoRect = providerLogo.getBoundingClientRect(), nameRect = providerName.getBoundingClientRect();
  assert(logoRect.right <= nameRect.left + 1 && logoRect.top < nameRect.bottom && logoRect.bottom > nameRect.top, 'Provider logo sits left of its page heading');
  assert($('#acc-signout').hidden, 'Sign out leaves the provider page');
  assert($$('.login-row').map(row => row.dataset.connectionId).join(',') === 'login-a,login-b', 'Logins start in provider order');
  $$('.login-row')[0].click();
  await wait(() => !$('#acc-empty').hidden && !$('#acc-empty-sync').hidden, 'unsynced login empty state');
  if (innerWidth >= 980) {
    const empty = $('#acc-empty').getBoundingClientRect(), sync = $('#acc-empty-sync').getBoundingClientRect();
    assert(empty.right - sync.right < 24, 'Unsynced login uses the card width and places the Sync action near the far edge');
  }
  $$('.login-row')[1].click();
  await wait(() => $$('.login-row')[0].dataset.connectionId === 'login-b', 'selected login lifted');
  assert($$('.login-row')[0].getAttribute('aria-pressed') === 'true', 'Selected login exposes pressed state');
  assert($$('.login-row').length === 2 && $$('#acc-cards-wrap .acc-card').length === 1, 'Only the selected login accounts are shown');
  assert($('#acc-cards-wrap .acc-card').textContent.indexOf('Live B') >= 0, 'Selected login filters the account card');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) assert($$('.login-row').every(row => !row.getAnimations().some(animation => animation.id === 'login-reorder')), 'Reduced motion skips the login reorder animation');
  assert($$('#acc-cards-wrap canvas[data-acc-spark]').length === 1, 'The card keeps its recorded account curve');
  assert($$('#acc-options input[data-acc-view]').map(input => input.dataset.accView).join(',') === 'tiles,cards', 'Accounts exposes only Tiles and Cards');
  assert($('#acc-options .lib-radio-group') && !$('.acc-view-switch'), 'Accounts uses the same native view group as the Library');
  const options = $('#acc-options');
  $('#acc-options-toggle').click();
  assert(options.open, 'Accounts options opens for measurement');
  const accGroup = options.querySelector('.lib-radio-group');
  const width = accGroup.getBoundingClientRect().width;
  const available = $('#acc-sort').getBoundingClientRect().width;
  const choices = [...accGroup.querySelectorAll('label')].map(label => label.getBoundingClientRect().width);
  assert(available > 0 && Math.abs(width - available) <= 1, 'Accounts View fills the card (' + width + ' of ' + available + 'px)');
  assert(choices.length === 2 && Math.min(...choices) >= width / 2 - 6 && Math.abs(choices[0] - choices[1]) <= 1, 'Accounts View divides the full width evenly');
  $('label[for="acc-option-tiles"]').click();
  await wait(() => $('#acc-cards-wrap').classList.contains('tiles'), 'account tiles');
  assert($('input[data-acc-view="tiles"]').checked && !$('input[data-acc-view="cards"]').checked, 'The selected view is the checked radio');
  assert($('#acc-cards-wrap .acc-card') && getComputedStyle($('#acc-cards-wrap .acc-card-spark')).height === '44px', 'Tiles keep a small account curve');
  $('label[for="acc-option-cards"]').click();
  await wait(() => $('#acc-cards-wrap').classList.contains('cards'), 'account cards');
  options.close();
  $('#acc-cards-wrap .acc-card').click();
  await wait(() => $('#acc-detail-body').hidden === false && $('#acc-title').textContent === 'Live B', 'account detail');
  headerActionAligned($('#acc-back'), 'Back to login');
  assert($('#acc-signout').hidden, 'Sign out leaves the account detail page');
  {
    const assetBody = $('#accounts .acc-assets-body'), assetCard = assetBody.closest('.card');
    const padding = getComputedStyle(assetCard);
    assert(assetCard.clientWidth - parseFloat(padding.paddingLeft) - parseFloat(padding.paddingRight) - assetBody.clientWidth < 2, 'Assets chart and legend use the full card body, including half-width Windows');
    const legend = $('#acc-assets-legend').getBoundingClientRect();
    assert(assetBody.getBoundingClientRect().right - legend.right < 2, 'Assets text extends to the available card edge');
  }
  assert($('#acc-open-table').closest('.tablewrap').hidden, 'Empty open-trades table is hidden');
  assert(!$('#acc-open-empty').hidden, 'A clean empty open-trades card is shown');
  const tiles = $$('#acc-history-list .trade-tile');
  assert(tiles.length === 24, 'History renders one compact tile per provider row');
  const historyFrame = $('#acc-history-frame');
  assert(historyFrame.clientHeight < historyFrame.scrollHeight && getComputedStyle(historyFrame).overflowY === 'auto', 'History scrolls inside a bounded frame (' + historyFrame.clientHeight + '/' + historyFrame.scrollHeight + '/' + getComputedStyle(historyFrame).overflowY + ')');
  assert(tiles[0].textContent.includes('EURUSD') && tiles[0].textContent.includes('Buy') && tiles[0].textContent.includes('$5.00') && tiles[0].textContent.includes('trend'), 'A history tile keeps instrument, side, price, P&L and attribution');
  {
    const chips = tiles.map(tile => tile.querySelector('.trade-side')).filter(Boolean);
    assert(chips.length === tiles.length, 'Every history tile keeps its Buy/Sell chip');
    assert(chips.every(chip => {
      const card = chip.closest('.trade-tile').getBoundingClientRect(), box = chip.getBoundingClientRect();
      return Math.abs((box.top + box.height / 2) - (card.top + card.height / 2)) <= 2;
    }), 'Buy/Sell chips stay vertically centred in every history card');
  }
  {
    const frameRect = historyFrame.getBoundingClientRect();
    assert(tiles.every(tile => {
      const rect = tile.getBoundingClientRect();
      return rect.width <= frameRect.width + 1 && rect.right <= frameRect.right + 1 && tile.scrollWidth <= tile.clientWidth + 1;
    }), 'History tiles never widen the scroll frame');
    const firstMeta = tiles[0].querySelector('.trade-meta');
    const items = [...firstMeta.querySelectorAll('.trade-meta-item')];
    assert(items.length === 3 && firstMeta.scrollWidth <= firstMeta.clientWidth + 1, 'Time, price and comment fit without horizontal clipping');
    if (innerWidth <= 560) {
      const time = items[0].getBoundingClientRect(), price = items[1].getBoundingClientRect();
      assert(price.top >= time.bottom - 1, 'Price and comment fall below the time row on a phone');
      assert(firstMeta.getBoundingClientRect().right <= tiles[0].getBoundingClientRect().right + 1, 'Wrapped metadata stays inside the card');
    }
  }
  $('#acc-back').click();
  await wait(() => $('#acc-provider-view').hidden === false && $$('.login-row').length === 2, 'back to provider');
  assert($('#acc-signout').hidden, 'Back to provider still hides Sign out');
  $('#acc-back').click();
  await wait(() => $('#acc-source-view').hidden === false, 'back to sources');
  assert(!$('#acc-signout').hidden, 'Sign out returns on the Accounts overview');
  go('settings');
  await wait(() => $('#settings').style.display !== 'none', 'settings');
  const cutout = $('#open-integrations');
  const logos = [...cutout.querySelectorAll('img')];
  assert(logos.length === 2 && logos.every(img => img.complete && img.naturalWidth > 0), 'Both platform marks render in Settings');
  const activeRail = $('.rail-link[data-section="settings"]');
  assert(getComputedStyle(activeRail, '::before').content === 'none', 'The sidebar highlight has no auxiliary left marker');
  assert(getComputedStyle(activeRail.querySelector('svg')).fill === getComputedStyle(activeRail.querySelector('svg')).stroke, 'The selected gear uses the accent fill');
  if (innerWidth >= 1200) {
    const heights = $$('#settings > .grid > .card').slice(0, 3).map(card => card.offsetHeight);
    assert(Math.max(...heights) > Math.min(...heights), 'Settings cards in the same row have intrinsic heights');
  }
  cutout.click();
  await wait(() => $('#integrations').open && $('#int-provider-picker') && !$('#int-provider-picker').hidden, 'integrations provider tiles');
  assert($('#int-myfxbook-view').hidden && $('#int-login-view').hidden, 'Opening Integrations reveals tiles, not any credential UI');
  $('[data-int-provider="direct-mt5"]').click();
  assert(!$('#int-mt5-view').hidden && $('#int-mt5-view').textContent.includes('Unavailable') && $('#int-myfxbook-view').hidden, 'Direct MT5 has its own explicitly unavailable view');
  const hasProviderMark = file => {
    const mark = $('#integrations > .title-row #integrations-logo');
    const title = $('#integrations-title');
    const image = mark?.getBoundingClientRect(), text = title?.getBoundingClientRect();
    return !mark?.hidden && mark?.naturalWidth > 0 && mark.getAttribute('src').endsWith(file) && image.width >= 24 && image.right <= text.left && image.top < text.bottom && image.bottom > text.top;
  };
  await wait(() => hasProviderMark('metatrader5.png'), 'Direct MT5 logo in the top Settings dialog header');
  {
    const surfaceProbe = document.createElement('span');
    surfaceProbe.style.background = 'var(--raised)';
    document.body.append(surfaceProbe);
    const surface = getComputedStyle(surfaceProbe).backgroundColor;
    surfaceProbe.remove();
    const marks = [$('#integrations-logo'), $('[data-int-provider="direct-mt5"] img')];
    assert(marks.every(mark => {
      const paint = getComputedStyle(mark);
      return paint.backgroundColor === surface && parseFloat(paint.borderRadius) >= 8;
    }), 'MT5 marks sit in theme-aware rounded tiles, never a hard-coded white square');
  }
  $('#int-provider-back').click();
  assert(document.activeElement.dataset.intProvider === 'direct-mt5' && $('#integrations-logo').hidden, 'Back returns focus to the tile and hides the heading logo');
  $('[data-int-provider="myfxbook"]').click();
  await wait(() => !$('#int-myfxbook-view').hidden && $('[data-int-action="add"]'), 'dedicated Myfxbook view');
  await wait(() => hasProviderMark('myfxbook.png'), 'Myfxbook logo in the top Settings dialog header');
  const bounds = el => el.getBoundingClientRect();
  const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  const row = $('.int-login-item');
  const arrow = $('#int-provider-back svg');
  assert(arrow?.getAttribute('aria-hidden') === 'true' && bounds(arrow).width >= 16, 'All providers has a decorative, legible back icon');
  const back = bounds($('#int-provider-back')), icon = bounds(arrow);
  assert(Math.abs(icon.top + icon.height / 2 - back.top - back.height / 2) <= 1, 'Back icon is vertically aligned');
  const rail = row.querySelector('.int-login-actions'), buttons = [...rail.querySelectorAll('button')].map(bounds);
  const railRect = bounds(rail), rowRect = bounds(row), body = bounds(row.querySelector('.int-login-id'));
  const compact = innerWidth <= 820;
  if (compact) {
    assert(railRect.left - rowRect.left < 15 && rowRect.right - railRect.right < 15 && railRect.top > body.bottom, 'Compact login actions span the card below the text');
  } else {
    assert(railRect.left > bounds(row.querySelector('.pill')).right && Math.abs(railRect.top + railRect.height / 2 - rowRect.top - rowRect.height / 2) < 2, 'Desktop login actions stay in the original right column');
  }
  assert(buttons.length === 2 && Math.abs(buttons[0].width - buttons[1].width) < 2 && buttons.every(b => b.height >= (compact ? 44 : 36)), 'Both layouts use equal padded buttons');
  const emailText = document.createRange();
  emailText.selectNodeContents(row.querySelector('.int-login-id .muted-label'));
  const badge = bounds(row.querySelector('.pill'));
  assert([...emailText.getClientRects()].every(rect => !overlaps(rect, badge) && rect.right <= bounds(row).right), 'Long masked emails stay readable without intersecting Active');
  if (innerWidth <= 720) {
    const title = bounds($('#integrations-title')), close = bounds($('#integrations-close')), subtitle = bounds($('#integrations .title-sub'));
    assert(close.top < title.bottom && close.bottom > title.top && close.left >= title.right - 1 && close.bottom <= subtitle.top + 1, 'Mobile Close sits by the title, above the subtitle');
  }
  const luminance = rgb => rgb.match(/\d+/g).slice(0, 3).map(n => Number(n)/255).map(n => n <= .04045 ? n/12.92 : ((n+.055)/1.055)**2.4).reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);
  const buttonContrast = selector => {
    const style = getComputedStyle($(selector));
    const [a, b] = [luminance(style.backgroundColor), luminance(style.color)].sort((x, y) => x - y);
    return (b + .05) / (a + .05);
  };
  const originalTheme = document.documentElement.dataset.theme;
  const addLabel = '[data-int-action="add"]';
  assert(buttonContrast(addLabel) >= 4.5, 'Add login has an accessible label in the current theme');
  assert(buttonContrast('.rail .brand-sq') >= 4.5, 'Brand badge has an accessible label in the current theme');
  $('#theme-options [data-theme-val="' + (originalTheme === 'dark' ? 'light' : 'dark') + '"]').click();
  await frame();
  assert(buttonContrast(addLabel) >= 4.5, 'Add login label remains accessible in the other theme');
  assert(buttonContrast('.rail .brand-sq') >= 4.5, 'Brand badge remains accessible in the other theme');
  $('#theme-options [data-theme-val="' + originalTheme + '"]').click();
  await frame();
  if (document.documentElement.dataset.theme === 'dark') {
    assert(getComputedStyle($('[data-int-action="add"]')).color === 'rgb(255, 255, 255)', 'Dark Add login label is white');
  }
  $('[data-int-action="add"]').click();
  await wait(() => !$('#int-login-view').hidden && hasProviderMark('myfxbook.png'), 'Add login and matching provider mark');
  assert(document.activeElement.id === 'int-myfxbook-email', 'Add login focuses the email field');
  assert($$('#int-myfxbook-email').length === 1, 'Add login has exactly one email field');
  assert(buttonContrast('#int-myfxbook-submit') >= 4.5, 'Connect has an accessible label in the current theme');
  $('#int-myfxbook-back').click();
  const loginRow = $('.int-login-item');
  loginRow.querySelector('[data-int-action="rename"]').click();
  assert(loginRow.querySelector('.int-login-id input') === document.activeElement, 'Rename keeps focus in the login text area');
  assert(loginRow.querySelector('.int-login-edit [data-int-action="rename-save"]') && loginRow.querySelector('.int-login-edit [data-int-action="rename-cancel"]'), 'Existing inline nickname editor is retained');
  loginRow.querySelector('[data-int-action="rename-cancel"]').click();
  assert($('.int-login-item strong').textContent === 'Main login' && deletes.length === 0, 'Cancelling rename leaves the linked login unchanged');
  const forget = $('[data-int-action="remove"]');
  forget.click();
  await wait(() => $('#int-forget').open, 'Forget confirmation');
  assert($('#int-forget-message').textContent.includes('Main login') && deletes.length === 0, 'Confirmation identifies the login before any request');
  $('#int-forget-cancel').click();
  await wait(() => !$('#int-forget').open, 'cancelled confirmation');
  assert(deletes.length === 0 && connections.length === 2 && document.activeElement === forget, 'Cancel preserves profiles and returns focus');
  rejectDelete = true;
  forget.click(); $('#int-forget-confirm').click();
  await wait(() => $('#int-status').textContent.includes('Could not remove'), 'failed delete');
  assert(deletes.join(',') === 'login-a' && connections.length === 2 && $$('#int-myfxbook-logins .int-login-item').length === 2, 'Failed deletion only targeted the chosen profile and preserved the visible logins');
  rejectDelete = false;
  forget.click(); $('#int-forget-confirm').click();
  await wait(() => $$('#int-myfxbook-logins .int-login-item').length === 1, 'Confirmed Forget removes one login');
  assert(deletes.join(',') === 'login-a,login-a' && connections.length === 1 && connections[0].id === 'login-b', 'Confirm does not touch a different login');
  return { sources: true, filtering: true, signoutScope: true, detail: true, addLogin: true, forget: true, reducedMotion, optionWidths: { available, width, choices } };
}
