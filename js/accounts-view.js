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
  root.EdgeOSAccountsView = {
    map: map, stateFor: stateFor, utcText: utcText,
    freshnessText: freshnessText, signedOutCopy: signedOutCopy,
    connection: connection, mapConnections: mapConnections,
    connectionStatusText: connectionStatusText, connectionStatusClass: connectionStatusClass,
    connectionFailure: connectionFailure, connectionLoadFailure: connectionLoadFailure,
    disconnectFailure: disconnectFailure, networkFailure: networkFailure
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
