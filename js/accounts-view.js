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
  /* Provider timestamps are broker-local wall clock: never relabel them as UTC. */
  function brokerText(value) {
    if (!value) return '—';
    const raw = String(value);
    const iso = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(raw);
    if (iso) return iso[1] + ' ' + iso[2] + ' broker';
    const ms = Date.parse(raw);
    if (!Number.isFinite(ms)) return raw;
    return new Date(ms).toISOString().replace('T', ' ').slice(0, 16) + ' broker';
  }
  function freshnessText(state) {
    if (state === 'fresh') return 'Fresh';
    if (state === 'stale') return 'Stale';
    return 'Unknown';
  }
  function signedOutCopy(expired) {
    return expired
      ? { state: 'Signed out', message: 'Session expired. Sign in again.' }
      : { state: 'Signed out', message: 'Sign in to view accounts.' };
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
      timeText: brokerText(position.opened_at)
    };
  }
  function providerName(value) {
    const raw = String(value || '').trim().toLowerCase();
    if (raw === 'myfxbook') return 'Myfxbook';
    if (raw === 'mt5' || raw === 'direct-mt5' || raw === 'direct_mt5') return 'Direct MT5';
    if (!raw) return 'Unknown provider';
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }
  function account(item, generatedAt) {
    const latest = item && item.latest ? item.latest : null;
    const connection = item && item.connection ? item.connection : {};
    const positions = Array.isArray(item && item.open_positions) ? item.open_positions : [];
    const history = Array.isArray(item && item.history) ? item.history.map(historyRow) : [];
    return {
      id: item && item.account_id ? item.account_id : '',
      maskedBrokerId: item && item.label ? item.label : 'Account',
      provider: providerName(item && item.provider),
      providerKey: String((item && item.provider) || 'unknown').toLowerCase(),
      demo: false,
      balance: latest ? finite(latest.balance) : null,
      equity: latest ? finite(latest.equity) : null,
      floatingPl: latest ? finite(latest.floating_pl) : null,
      gainPct: latest ? finite(latest.gain_pct) : null,
      drawdownPct: latest ? finite(latest.drawdown_pct) : null,
      positionsCount: latest && Number.isInteger(latest.positions_count) ? latest.positions_count : null,
      currency: (latest && latest.currency) || (item && item.base_currency) || null,
      connectionId: typeof connection.id === 'string' ? connection.id : '',
      credentialId: typeof connection.credential_id === 'string' ? connection.credential_id : '',
      sourceMethod: connection.source_method || 'unknown',
      status: connection.status || 'pending',
      freshness: (item && item.freshness && item.freshness.state) || 'unknown',
      freshnessText: freshnessText((item && item.freshness && item.freshness.state) || 'unknown'),
      ageMinutes: item && item.freshness && Number.isFinite(item.freshness.age_minutes) ? item.freshness.age_minutes : null,
      providerLastUpdateText: latest ? utcText(latest.observed_at) : '—',
      lastSuccessAt: connection.last_success_at || null,
      lastSuccessText: utcText(connection.last_success_at),
      lastTradeAt: item && item.last_trade_at ? item.last_trade_at : null,
      lastTradeText: item && item.last_trade_at ? brokerText(item.last_trade_at) : '—',
      fetchedAtUtc: utcText(generatedAt),
      attribution: 'Unattributed',
      openTrades: positions.map(trade),
      openOrders: [],
      recentHistory: history,
      possibleGap: false
    };
  }
  /* Single-account payload: the account plus its provider history and pending orders. */
  function historyRow(row) {
    const item = row && typeof row === 'object' ? row : {};
    return {
      symbol: item.symbol || '—',
      action: action(item.side),
      volume: finite(item.volume),
      price: finite(item.close_price),
      closedAt: item.close_at || item.open_at || null,
      profit: finite(item.profit),
      timeText: brokerText(item.close_at || item.open_at),
      comment: item.comment || null,
      magic: item.magic || null
    };
  }
  function orderRow(row) {
    const item = row && typeof row === 'object' ? row : {};
    return {
      symbol: item.symbol || '—',
      action: action(item.side),
      volume: finite(item.volume),
      price: finite(item.price),
      profit: null,
      timeText: utcText(item.placed_at),
      orderType: item.order_type || null
    };
  }
  function mapDetail(payload) {
    const generatedAt = payload && payload.generated_at ? payload.generated_at : null;
    const base = account(payload && payload.account ? payload.account : null, generatedAt);
    return Object.assign({}, base, {
      recentHistory: (payload && Array.isArray(payload.history) ? payload.history : []).map(historyRow),
      openOrders: (payload && Array.isArray(payload.open_orders) ? payload.open_orders : []).map(orderRow),
      possibleGap: false
    });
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
  /* Connection rows are rebuilt from explicit fields so a password or plaintext email
     can never ride along from a response into the DOM. */
  function connectionStatusText(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'active') return 'Active';
    if (s === 'pending') return 'Pending';
    if (s === 'stale') return 'Stale';
    if (s === 'failed') return 'Failed';
    if (s === 'deferred') return 'Deferred';
    if (s === 'retired') return 'Retired';
    if (s === 'unverified') return 'Unverified';
    return 'Unknown';
  }
  function connectionStatusClass(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'active') return 'pos';
    if (s === 'failed') return 'neg';
    if (s === 'pending' || s === 'stale' || s === 'deferred' || s === 'unverified') return 'warn';
    return 'neu';
  }
  function connection(item) {
    const row = item && typeof item === 'object' ? item : {};
    return {
      id: typeof row.id === 'string' ? row.id : '',
      label: typeof row.label === 'string' && row.label ? row.label : 'Myfxbook connection',
      emailMasked: typeof row.email_masked === 'string' && row.email_masked ? row.email_masked : '—',
      status: typeof row.status === 'string' ? row.status : 'unknown',
      statusText: connectionStatusText(row.status),
      statusClass: connectionStatusClass(row.status),
      lastAttemptText: utcText(row.last_attempt_at),
      lastError: typeof row.last_error_code === 'string' ? row.last_error_code : null
    };
  }
  function mapConnections(payload) {
    const list = payload && Array.isArray(payload.connections) ? payload.connections : [];
    return list.map(function (item) { return connection(item); });
  }
  function connectionFieldMessage(code) {
    if (code === 'invalid_label') return 'Label is invalid (invalid_label).';
    if (code === 'invalid_email') return 'Email is invalid (invalid_email).';
    if (code === 'invalid_password') return 'Password is invalid (invalid_password).';
    if (code) return 'The connection was rejected (' + code + ').';
    return 'The connection details were rejected. Check the form and try again.';
  }
  function connectionFailure(status, body) {
    const code = body && typeof body.error === 'string' ? body.error : '';
    if (status === 401) {
      return { action: 'signin', code: code, message: 'Your session expired. Sign in again.' };
    }
    if (status === 503) {
      return { action: 'message', code: code, message: 'Credential storage is not configured on the server' };
    }
    if (status === 400) {
      return { action: 'message', code: code, message: connectionFieldMessage(code) };
    }
    return { action: 'message', code: code, message: 'Could not add the Myfxbook connection. Try again.' };
  }
  function connectionLoadFailure(status) {
    if (status === 503) return 'Credential storage is not configured on the server';
    return 'Myfxbook connections could not be loaded. Try again.';
  }
  function disconnectFailure(status) {
    if (status === 401) return 'Your session expired. Sign in again.';
    return 'Could not disconnect this Myfxbook connection. Try again.';
  }
  function networkFailure() {
    return 'Network error. Check your connection and try again.';
  }
  /* Provider-first integrations: one row per provider, independent of discovered accounts. */
  function providerState(connections) {
    const list = Array.isArray(connections) ? connections.filter(function (item) {
      return item && typeof item === 'object';
    }) : [];
    const ids = [];
    const emails = [];
    list.forEach(function (item) {
      const id = typeof item.id === 'string' ? item.id : '';
      if (id) ids.push(id);
      const email = typeof item.emailMasked === 'string' && item.emailMasked
        ? item.emailMasked
        : typeof item.email_masked === 'string' ? item.email_masked : '';
      if (email && email !== '—') emails.push(email);
    });
    return {
      linked: list.length > 0,
      statusText: list.length > 0 ? 'Linked' : 'Available',
      statusClass: list.length > 0 ? 'pos' : 'neu',
      emailMasked: emails.length ? emails[0] : '',
      extraCount: emails.length > 1 ? emails.length - 1 : 0,
      count: list.length,
      ids: ids
    };
  }
  const NO_PROVIDER_MESSAGE = 'No providers linked yet. Connect Myfxbook in Settings > Integrations.';
  const LINKED_NO_ACCOUNTS_MESSAGE = 'Myfxbook is linked, but no accounts have been discovered yet.';
  function accountsEmptyState(linked, accountCount) {
    const count = typeof accountCount === 'number' && Number.isFinite(accountCount) && accountCount > 0
      ? Math.floor(accountCount) : 0;
    if (linked === false) return { kind: 'no-provider', message: NO_PROVIDER_MESSAGE, showSync: false };
    if (linked === true && count === 0) return { kind: 'linked-no-accounts', message: LINKED_NO_ACCOUNTS_MESSAGE, showSync: true };
    return null;
  }
  function syncCount(value) {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
  }
  function syncSummary(body) {
    const codes = body && Array.isArray(body.error_codes)
      ? body.error_codes.filter(function (code) { return typeof code === 'string' && code; }).slice(0, 6)
      : [];
    let text = 'Sync complete: linked ' + syncCount(body && body.linked) +
      ' · discovered ' + syncCount(body && body.discovered) +
      ' · synced ' + syncCount(body && body.synced) +
      ' · failed ' + syncCount(body && body.failed);
    if (codes.length) text += ' · error codes: ' + codes.join(', ');
    return text + '.';
  }
  function syncFailure(status) {
    if (status === 401) return { action: 'signin', message: 'Your session expired. Sign in again.' };
    if (status === 404) return { action: 'message', message: 'Sync is not available yet' };
    if (status === 503) return { action: 'message', message: 'Credential storage is not configured on the server' };
    return { action: 'message', message: 'Sync failed. Try again.' };
  }
  function integrationSessionText(state) {
    if (state === 'signed-in') return 'Owner session active';
    if (state === 'signed-out') return 'Sign in required';
    return 'Checking session…';
  }
  root.EdgeOSAccountsView = {
    map: map, mapDetail: mapDetail, stateFor: stateFor, utcText: utcText,
    freshnessText: freshnessText, signedOutCopy: signedOutCopy,
    connection: connection, mapConnections: mapConnections,
    connectionStatusText: connectionStatusText, connectionStatusClass: connectionStatusClass,
    connectionFailure: connectionFailure, connectionLoadFailure: connectionLoadFailure,
    disconnectFailure: disconnectFailure, networkFailure: networkFailure,
    providerName: providerName, providerState: providerState,
    accountsEmptyState: accountsEmptyState, syncSummary: syncSummary,
    syncFailure: syncFailure, integrationSessionText: integrationSessionText,
    NO_PROVIDER_MESSAGE: NO_PROVIDER_MESSAGE, LINKED_NO_ACCOUNTS_MESSAGE: LINKED_NO_ACCOUNTS_MESSAGE
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
