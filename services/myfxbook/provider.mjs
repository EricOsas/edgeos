// Documented Myfxbook API v1 adapter. Secrets stay in the URL query — never echoed, never logged.
const BASE = 'https://www.myfxbook.com/api/';
const ENDPOINTS = new Set([
  'login.json', 'logout.json', 'get-my-accounts.json',
  'get-open-trades.json', 'get-open-orders.json', 'get-history.json',
  'get-data-daily.json', 'get-login.json'
]);

function redact(text, secrets) {
  let out = String(text || '');
  for (const secret of secrets) if (secret) out = out.split(secret).join('[redacted]');
  return out.replace(/session=[^&\s"']+/gi, 'session=[redacted]');
}

export function createProvider({ fetchImpl = globalThis.fetch, timeoutMs = 20000 } = {}) {
  async function call(endpoint, params, secrets) {
    if (!ENDPOINTS.has(endpoint)) throw new Error(`Endpoint not allowlisted: ${endpoint}`);
    const url = new URL(endpoint, BASE);
    for (const [key, value] of Object.entries(params)) {
      if (value != null) url.searchParams.set(key, String(value));
    }
    let response;
    try {
      response = await fetchImpl(url, { redirect: 'error', signal: AbortSignal.timeout(timeoutMs) });
    } catch {
      throw new Error('provider-unavailable');
    }
    if (!response.ok) throw new Error(`provider-http-${response.status}`);
    let body;
    try { body = await response.json(); } catch { throw new Error('invalid-response'); }
    if (!body || typeof body !== 'object') throw new Error('invalid-response');
    if (body.error === true) {
      throw new Error('provider-error: ' + redact(body.message, secrets).slice(0, 160));
    }
    return body;
  }

  return {
    async login({ email, password }) {
      const body = await call('login.json', { email, password }, [email, password]);
      if (typeof body.session !== 'string' || !body.session) throw new Error('invalid-response');
      return body.session;
    },
    async logout(session) {
      try { await call('logout.json', { session }, [session]); } catch { /* local deletion is authoritative */ }
    },
    accounts: session => call('get-my-accounts.json', { session }, [session]),
    openTrades: (session, id) => call('get-open-trades.json', { session, id }, [session]),
    openOrders: (session, id) => call('get-open-orders.json', { session, id }, [session]),
    history: (session, id) => call('get-history.json', { session, id }, [session]),
    daily: (session, id, start, end) => call('get-data-daily.json', { session, id, start, end }, [session])
  };
}
