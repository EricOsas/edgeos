// Read-only Myfxbook provider client for the staging Worker.
//
// Two constraints drive the shape of this module:
//  1. Myfxbook sessions are IP-bound (API v1.38). A session created inside one
//     Worker invocation may be invalid in the next one, because egress leaves from
//     a different colo. So a session is created, used and revoked inside a single
//     operation and is never persisted or reused.
//  2. workerd implements fetch redirect modes 'follow' and 'manual' only, and
//     forbids timers in global scope. Redirects are requested 'manual' and rejected
//     explicitly, and every signal is created per call.
//
// Nothing here writes to D1, and nothing here can reach an order route: the methods
// are the documented read endpoints plus login/logout.

const BASE = 'https://www.myfxbook.com/api/';

// Documented v1 methods only. Anything else is refused before a request is built.
// Exported so a regression test can assert that no write endpoint ever joins this list.
export const ALLOWED_ENDPOINTS = Object.freeze([
  'login.json',
  'logout.json',
  'get-my-accounts.json',
  'get-open-trades.json',
  'get-open-orders.json',
  'get-history.json',
  'get-daily-gain.json',
  'get-gain.json',
  'get-data-daily.json'
]);
const ALLOWED = new Set(ALLOWED_ENDPOINTS);

// get-history is documented as "limited to the last 50 transactions". This constant
// travels with every result so no caller can present it as a complete ledger.
export const HISTORY_COVERAGE = 'last-50-provider-transactions';
export const HISTORY_IS_COMPLETE = false;

export class ProviderError extends Error {
  constructor(code, status = 502, detail) {
    super(code);
    this.code = code;
    this.status = status;
    if (detail) this.detail = detail;
  }
}

function redact(value, secrets) {
  let out = String(value ?? '');
  for (const secret of secrets) {
    const text = String(secret ?? '');
    if (text) out = out.split(text).join('[redacted]');
  }
  return out.replace(/session=[^&\s"']+/gi, 'session=[redacted]');
}

// Printable, bounded, and never able to carry a credential.
function sanitize(value) {
  return String(value ?? '')
    .replace(/[^A-Za-z0-9 ._:,/[\]()-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 140);
}

function classifyMessage(message) {
  const text = String(message ?? '').toLowerCase();
  if (text.includes('invalid session')) return 'provider-session-invalid';
  if (text.includes('wrong email') || text.includes('wrong password') || text.includes('password')) return 'provider-login-failed';
  if (text.includes('invalid account')) return 'provider-account-invalid';
  if (text.includes('missing') || text.includes('required')) return 'provider-request-invalid';
  return 'provider-rejected';
}

// get-data-daily, get-gain and get-daily-gain all require start/end as yyyy-mm-dd;
// omitting them returns "Required fields missing" even with a valid session.
const LOOKBACK_DAYS = 365;
const dateOnly = (date) => date.toISOString().slice(0, 10);
function parseProviderDate(text) {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(text ?? ''));
  if (!match) return null;
  const stamp = Date.UTC(Number(match[3]), Number(match[1]) - 1, Number(match[2]));
  return Number.isFinite(stamp) ? new Date(stamp) : null;
}
// The window is anchored to the account's own last update, not to today: an account
// that stopped updating months ago returns nothing for a window that starts after its
// last data point. Bounded to a year and never before the first trade so the payload
// stays inside the Worker response budget.
export function defaultRange(account, now = Date.now()) {
  const lastUpdate = parseProviderDate(account?.lastUpdateDate);
  const end = lastUpdate && lastUpdate.getTime() <= now ? lastUpdate : new Date(now);
  const floor = end.getTime() - LOOKBACK_DAYS * 86400000;
  const first = parseProviderDate(account?.firstTradeDate);
  const start = first ? Math.max(first.getTime(), floor) : floor;
  return { start: dateOnly(new Date(start)), end: dateOnly(end) };
}
export const staleDays = (account, now = Date.now()) => {
  const lastUpdate = parseProviderDate(account?.lastUpdateDate);
  if (!lastUpdate) return null;
  return Math.max(0, Math.floor((now - lastUpdate.getTime()) / 86400000));
};

const rowsOf = (value, keys) => {
  if (Array.isArray(value)) return value;
  if (value && typeof value === 'object') {
    for (const key of keys) if (Array.isArray(value[key])) return value[key];
    const values = Object.values(value).filter((entry) => entry && typeof entry === 'object');
    if (values.length) return values;
  }
  return [];
};

export function createClient({ fetchImpl = globalThis.fetch, timeoutMs = 15000, maxBytes = 262144 } = {}) {
  const stats = { calls: 0, bytes: 0, durations: [] };

  async function call(endpoint, params, secrets) {
    if (!ALLOWED.has(endpoint)) throw new ProviderError('provider-endpoint-rejected', 500);
    const url = new URL(endpoint, BASE);
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
    }
    const started = Date.now();
    let response;
    try {
      response = await fetchImpl(url, {
        redirect: 'manual',
        signal: AbortSignal.timeout(timeoutMs),
        headers: { Accept: 'application/json', 'User-Agent': 'EdgeOS-Myfxbook-Staging' }
      });
    } catch (cause) {
      const name = String(cause?.name ?? 'Error').replace(/[^A-Za-z]/g, '');
      throw new ProviderError('provider-unavailable', 503, sanitize(`${name}: ${redact(cause?.message, secrets)}`));
    } finally {
      stats.calls += 1;
      stats.durations.push(Date.now() - started);
    }
    if (response.type === 'opaqueredirect' || response.status === 0 || (response.status >= 300 && response.status < 400)) {
      throw new ProviderError('provider-redirect', 502);
    }
    if (response.status === 429) throw new ProviderError('provider-rate-limited', 429, 'the provider refused the request as too frequent');
    if (!response.ok) throw new ProviderError(`provider-http-${response.status}`, 502);

    const reader = response.body?.getReader();
    if (!reader) throw new ProviderError('provider-invalid-response', 502);
    let length = 0;
    const chunks = [];
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        length += value.byteLength;
        if (length > maxBytes) { await reader.cancel(); throw new ProviderError('provider-response-too-large', 502); }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
    stats.bytes += length;
    const bytes = new Uint8Array(length);
    let at = 0;
    for (const chunk of chunks) { bytes.set(chunk, at); at += chunk.length; }

    let body;
    try { body = JSON.parse(new TextDecoder().decode(bytes)); }
    catch {
      // Say what actually arrived: status, content type and a sanitized prefix. Without
      // this an HTML challenge page is indistinguishable from a malformed provider body.
      const prefix = sanitize(redact(new TextDecoder().decode(bytes.slice(0, 80)), secrets));
      const type = sanitize(response.headers.get('content-type') ?? 'unknown');
      throw new ProviderError('provider-invalid-response', 502, sanitize(`non-json http ${response.status} ${type} body ${prefix}`));
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ProviderError('provider-invalid-response', 502);
    if (body.error === true || body.error === 'true') {
      throw new ProviderError(classifyMessage(body.message), 502, sanitize(redact(body.message, secrets)));
    }
    return body;
  }

  return {
    stats,
    async login({ email, password }) {
      const body = await call('login.json', { email, password }, [email, password]);
      // The documented example is alphanumeric, but the API publishes no charset for
      // sessions, so only require a plausible opaque token rather than rejecting a
      // session that merely contains a dash or underscore.
      if (typeof body.session !== 'string' || !/^\S{8,256}$/.test(body.session)) {
        throw new ProviderError('provider-invalid-response', 502, sanitize(`login returned an unusable session (${typeof body.session}, length ${String(body.session ?? '').length})`));
      }
      return body.session;
    },
    // Cleanup must never mask the original failure, so logout reports instead of throwing.
    async logout(session) {
      try { await call('logout.json', { session }, [session]); return { ok: true }; }
      catch (error) { return { ok: false, code: error.code ?? 'provider-logout-failed' }; }
    },
    async accounts(session) {
      const body = await call('get-my-accounts.json', { session }, [session]);
      const list = rowsOf(body.accounts ?? body, ['accounts']);
      return list;
    },
    async openTrades(session, id) { const body = await call('get-open-trades.json', { session, id }, [session]); return rowsOf(body.openTrades ?? body, ['openTrades']); },
    async openOrders(session, id) { const body = await call('get-open-orders.json', { session, id }, [session]); return rowsOf(body.openOrders ?? body, ['openOrders']); },
    async history(session, id) { const body = await call('get-history.json', { session, id }, [session]); return rowsOf(body.history ?? body, ['history']); },
    // get-daily-gain nests its rows one level deeper: dailyGain: [[ {date,value,profit} ]]
    async dailyGain(session, id, start, end) {
      const body = await call('get-daily-gain.json', { session, id, start, end }, [session]);
      return rowsOf(body.dailyGain ?? body, ['dailyGain']).flat(1);
    },
    async dataDaily(session, id, start, end) { const body = await call('get-data-daily.json', { session, id, start, end }, [session]); return rowsOf(body.dataDaily ?? body, ['dataDaily']); },
    // The documented response field is 'value', not 'gain'.
    async gain(session, id, start, end) {
      const body = await call('get-gain.json', { session, id, start, end }, [session]);
      const value = typeof body.value === 'number' ? body.value : Number(body.value);
      return Number.isFinite(value) ? value : null;
    }
  };
}

const money = (value) => (Number.isFinite(Number(value)) ? Number(value) : null);
const maskAccount = (value) => {
  const text = String(value ?? '');
  return text.length <= 4 ? '[hidden]' : `***${text.slice(-4)}`;
};

// login -> discover -> representative detail/perf/trades/history -> logout, always.
// Every invocation logs in fresh because sessions are IP-bound and never stored, so a
// short bounded retry absorbs a momentary 429 instead of inventing a cached session.
async function loginWithRetry(client, credentials, retryDelay) {
  try {
    return await client.login(credentials);
  } catch (error) {
    if (error?.code !== 'provider-rate-limited') throw error;
    await retryDelay(1500);
    return client.login(credentials);
  }
}

export async function probe(client, { email, password, accountId = null, retryDelay = (ms) => new Promise((resolve) => setTimeout(resolve, ms)) } = {}) {
  const started = Date.now();
  const steps = [];
  let session = '';
  let failure = null;
  let summary = null;

  try {
    let at = Date.now();
    session = await loginWithRetry(client, { email, password }, retryDelay);
    steps.push({ step: 'login', ok: true, ms: Date.now() - at });

    at = Date.now();
    const accounts = await client.accounts(session);
    steps.push({ step: 'accounts', ok: true, ms: Date.now() - at, count: accounts.length });

    // Every account's summary comes back from the single get-my-accounts call, so the
    // list is always complete. Only the deep read is scoped to the selected account.
    const details = accounts.map((account) => ({
      id: String(account.id ?? ''),
      name: String(account.name ?? '').slice(0, 80),
      accountIdMasked: maskAccount(account.accountId),
      currency: String(account.currency ?? '').slice(0, 8),
      demo: Boolean(account.demo),
      balance: money(account.balance),
      equity: money(account.equity),
      gain: money(account.gain),
      drawdown: money(account.drawdown),
      deposits: money(account.deposits),
      profitFactor: money(account.profitFactor),
      server: String(account.server?.name ?? '').slice(0, 60) || null,
      firstTradeDate: String(account.firstTradeDate ?? '').slice(0, 40),
      lastUpdateDate: String(account.lastUpdateDate ?? '').slice(0, 40),
      staleDays: staleDays(account)
    }));

    // Most accounts on a long-lived login are dormant. Order by last update so the ones
    // actually in use lead, and let the date state staleness without raising an alarm.
    const recency = (entry) => parseProviderDate(entry.lastUpdateDate)?.getTime() ?? 0;
    details.sort((left, right) => recency(right) - recency(left));

    const selected = accountId ? accounts.filter((account) => String(account.id) === String(accountId)) : [];
    if (accountId && !selected.length) throw new ProviderError('provider-account-invalid', 404, 'the selected account is not in this provider account list');

    const perAccount = [];
    for (const account of selected) {
      const range = defaultRange(account);
      const row = { id: String(account.id ?? ''), openTrades: 0, openOrders: 0, dailyPoints: 0, dailyFirst: null, dailyLast: null, historyRows: 0, periodStart: range.start, periodEnd: range.end, unavailable: [] };
      try { row.openTrades = (await client.openTrades(session, account.id)).length; } catch (error) { row.unavailable.push('open-trades:' + (error.code ?? 'failed')); }
      try { row.openOrders = (await client.openOrders(session, account.id)).length; } catch (error) { row.unavailable.push('open-orders:' + (error.code ?? 'failed')); }
      try {
        const points = await client.dataDaily(session, account.id, range.start, range.end);
        row.dailyPoints = points.length;
        if (points.length) {
          row.dailyFirst = String(points[0]?.date ?? '').slice(0, 40);
          row.dailyLast = String(points[points.length - 1]?.date ?? '').slice(0, 40);
        }
      } catch (error) { row.unavailable.push('data-daily:' + (error.code ?? 'failed')); }
      // get-gain duplicated the account gain already returned by get-my-accounts
      // (-8 vs -8, 178.14 vs 178.14 on the real accounts), so the deep read is four
      // provider calls instead of five. The method stays available for window queries.
      try { row.historyRows = (await client.history(session, account.id)).length; } catch (error) { row.unavailable.push('history:' + (error.code ?? 'failed')); }
      perAccount.push(row);
    }

    summary = {
      mode: accountId ? 'account' : 'list',
      selectedAccountId: accountId ? String(accountId) : null,
      accounts: { count: accounts.length, examined: details.length, details },
      accountsDetail: perAccount,
      historyCoverage: HISTORY_COVERAGE,
      historyComplete: HISTORY_IS_COMPLETE,
      historyNote: 'get-history returns only the latest 50 transactions. It is not a complete execution ledger and must not be presented as one.'
    };
  } catch (error) {
    failure = error instanceof ProviderError ? error : new ProviderError('provider-failure', 502, sanitize(error?.message));
  } finally {
    if (session) {
      const out = await client.logout(session);
      session = '';
      steps.push({ step: 'logout', ok: out.ok, ...(out.code ? { code: out.code } : {}) });
    }
  }

  if (failure) {
    failure.steps = steps;
    throw failure;
  }
  summary.steps = steps;
  summary.providerCalls = client.stats.calls;
  summary.providerBytes = client.stats.bytes;
  summary.totalMs = Date.now() - started;
  return summary;
}
