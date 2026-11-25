/* Maps the authenticated /api/accounts payload to the Accounts view model.
   Pure: no DOM, no fetch. Loaded before js/app.js; exposes EdgeOSAccountsView. */
(function (root) {
  function finite(value) {
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
  }
  function utcText(iso) {
    if (!iso) return '—';
    const ms = Date.parse(iso);
    if (!Number.isFinite(ms)) return '—';
    return new Date(ms).toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
  }
  function freshnessText(state) {
    if (state === 'fresh') return 'Fresh';
    if (state === 'stale') return 'Stale';
    return 'Unknown';
  }
  function signedOutCopy(expired) {
    return expired
      ? { state: 'Sign-in required', message: 'Your session expired. Sign in again.' }
      : { state: 'Sign-in required', message: 'Sign in to view your live accounts. Account data is served only to the owner.' };
  }
  function action(side) {
    const s = String(side || '').toLowerCase();
    if (s === 'buy') return 'Buy';
    if (s === 'sell') return 'Sell';
    return '—';
  }
  function trade(position) {
    return {
      symbol: position.symbol || '—',
      action: action(position.side),
      volume: finite(position.volume),
      price: finite(position.current_price),
      profit: finite(position.unrealized_pl),
      timeText: utcText(position.opened_at)
    };
  }
  function account(item, generatedAt) {
    const latest = item && item.latest ? item.latest : null;
    const connection = item && item.connection ? item.connection : {};
    const positions = Array.isArray(item && item.open_positions) ? item.open_positions : [];
    return {
      id: item && item.account_id ? item.account_id : '',
      maskedBrokerId: item && item.label ? item.label : 'Account',
      demo: false,
      balance: latest ? finite(latest.balance) : null,
      equity: latest ? finite(latest.equity) : null,
      floatingPl: latest ? finite(latest.floating_pl) : null,
      currency: (latest && latest.currency) || (item && item.base_currency) || null,
      sourceMethod: connection.source_method || 'unknown',
      status: connection.status || 'pending',
      freshness: (item && item.freshness && item.freshness.state) || 'unknown',
      freshnessText: freshnessText((item && item.freshness && item.freshness.state) || 'unknown'),
      ageMinutes: item && item.freshness && Number.isFinite(item.freshness.age_minutes) ? item.freshness.age_minutes : null,
      providerLastUpdateText: latest ? utcText(latest.observed_at) : '—',
      fetchedAtUtc: utcText(generatedAt),
      attribution: 'Unattributed',
      openTrades: positions.map(trade),
      openOrders: [],
      recentHistory: [],
      possibleGap: false
    };
  }
  function map(payload) {
    const generatedAt = payload && payload.generated_at ? payload.generated_at : null;
    const list = payload && Array.isArray(payload.accounts) ? payload.accounts : [];
    return {
      generatedAt: generatedAt,
      generatedText: utcText(generatedAt),
      accounts: list.map(function (item) { return account(item, generatedAt); })
    };
  }
  function stateFor(status) {
    if (status === 200) return 'ok';
    if (status === 401) return 'signed-out';
    if (status === 501) return 'signed-out';
    if (status === 503) return 'unconfigured';
    return 'error';
  }
  root.EdgeOSAccountsView = {
    map: map, stateFor: stateFor, utcText: utcText,
    freshnessText: freshnessText, signedOutCopy: signedOutCopy
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
