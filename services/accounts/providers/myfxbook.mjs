/* Myfxbook read-only provider adapter.
   Credentials are injected by the caller and are never logged, stored here, or returned in errors.
   It satisfies the provider contract services/accounts/sync.mjs already consumes. */

export const DEFAULT_BASE_URL = 'https://www.myfxbook.com/api';
const DEFAULT_HISTORY_DAYS = 30;

function numberOrNull(value) {
  const n = typeof value === 'string' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) ? n : null;
}

function stringOrNull(value) {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function classify(message) {
  const text = String(message || '').toLowerCase();
  if (/invalid|incorrect|denied|credentials|session/.test(text)) return 'unauthorized';
  if (/limit|too many|throttl/.test(text)) return 'rate-limited';
  return 'failed';
}

/* Myfxbook returns broker-local "MM/DD/YYYY HH:mm". Store a sortable, zone-free ISO
   string so history ordering is honest; the interface labels it as broker time. */
function brokerIso(value) {
  const raw = stringOrNull(value);
  if (!raw) return null;
  const us = /^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(raw);
  if (us) {
    const pad = (n) => String(n).padStart(2, '0');
    return us[3] + '-' + pad(us[1]) + '-' + pad(us[2]) + 'T' + pad(us[4]) + ':' + us[5] + ':' + (us[6] || '00');
  }
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(raw)) return raw.length === 16 ? raw + ':00' : raw;
  return raw;
}

/* Myfxbook history rows carry no ticket, so identity falls back to stable provider fields.
   Without this every row collides on the same empty ticket and only one survives. */
function tradeTicket(trade, fallbackFields) {
  const direct = trade && (trade.ticket ?? trade.id);
  if (direct !== undefined && direct !== null && String(direct).trim() !== '') return String(direct).trim();
  return fallbackFields.map((field) => String(field ?? '')).join('|');
}

function sideOf(action) {
  const a = String(action || '').toLowerCase();
  if (a === 'buy' || a === 'long') return 'buy';
  if (a === 'sell' || a === 'short') return 'sell';
  /* An unrecognised action is stored as NULL: the column only accepts the two sides,
     and guessing one would invent trade direction. */
  return null;
}

export function createMyfxbookProvider(deps = {}) {
  const fetchImpl = deps.fetch || fetch;
  const baseUrl = deps.baseUrl || DEFAULT_BASE_URL;
  const getCredentials = deps.credentials;
  const now = deps.now || (() => Date.now());
  const historyDays = deps.historyDays || DEFAULT_HISTORY_DAYS;

  async function call(path, params) {
    const query = new URLSearchParams(params).toString();
    let response;
    try {
      response = await fetchImpl(baseUrl + path + '?' + query, { headers: { accept: 'application/json' } });
    } catch (error) {
      return { ok: false, code: 'unavailable', detail: 'network' };
    }
    if (response.status === 429) return { ok: false, code: 'rate-limited', retryAfterMinutes: 60, detail: 'http-429' };
    if (!response.ok) return { ok: false, code: response.status === 401 ? 'unauthorized' : 'unavailable', detail: 'http-' + response.status };
    let body;
    try { body = await response.json(); } catch (error) { return { ok: false, code: 'unavailable', detail: 'bad-json' }; }
    if (body && body.error === true) {
      return { ok: false, code: classify(body.message), detail: stringOrNull(body.message) || 'provider-error' };
    }
    return { ok: true, body };
  }

  async function read(key) {
    const credentials = typeof getCredentials === 'function' ? getCredentials() : getCredentials;
    if (!credentials || !credentials.email || !credentials.password) {
      return { ok: false, code: 'unconfigured', detail: 'credentials-missing' };
    }
    if (!key || !key.providerRef) return { ok: false, code: 'not-found', detail: 'provider-ref-missing' };

    const login = await call('/login.json', { email: credentials.email, password: credentials.password });
    if (!login.ok) return login;
    const session = login.body && login.body.session;
    if (!session) return { ok: false, code: 'unauthorized', detail: 'no-session' };

    try {
      const accounts = await call('/get-my-accounts.json', { session });
      if (!accounts.ok) return accounts;
      const list = Array.isArray(accounts.body && accounts.body.accounts) ? accounts.body.accounts : [];
      const account = list.find((item) => String(item.id) === String(key.providerRef));
      if (!account) return { ok: false, code: 'not-found', detail: 'account-not-in-provider' };

      const trades = await call('/get-open-trades.json', { session, id: String(key.providerRef) });
      if (!trades.ok) return trades;
      const openTrades = Array.isArray(trades.body && trades.body.openTrades) ? trades.body.openTrades : [];

      const end = new Date(now());
      const start = new Date(end.getTime() - historyDays * 24 * 60 * 60 * 1000);
      const history = await call('/get-history.json', {
        session,
        id: String(key.providerRef),
        start: start.toISOString().slice(0, 10),
        end: end.toISOString().slice(0, 10)
      });
      if (!history.ok) return history;
      const transactions = Array.isArray(history.body && history.body.history) ? history.body.history : [];

      const positions = openTrades.map((trade) => ({
        ticket: tradeTicket(trade, [trade.symbol, trade.action, trade.openTime, trade.openPrice, trade.volume]),
        symbol: stringOrNull(trade.symbol),
        side: sideOf(trade.action),
        volume: numberOrNull(trade.volume),
        open_price: numberOrNull(trade.openPrice ?? trade.open_price),
        current_price: numberOrNull(trade.currentPrice ?? trade.current_price ?? trade.closePrice),
        take_profit: numberOrNull(trade.takeProfit ?? trade.tp),
        unrealized_pl: numberOrNull(trade.profit),
        opened_at: stringOrNull(trade.openTime ?? trade.open_time)
      }));

      const mappedHistory = transactions.map((trade) => ({
        ticket: tradeTicket(trade, [trade.symbol, trade.action, trade.openTime, trade.closeTime, trade.openPrice, trade.closePrice, trade.profit, trade.volume]),
        symbol: stringOrNull(trade.symbol),
        side: sideOf(trade.action),
        volume: numberOrNull(trade.volume),
        open_price: numberOrNull(trade.openPrice ?? trade.open_price),
        close_price: numberOrNull(trade.closePrice ?? trade.close_price),
        profit: numberOrNull(trade.profit),
        comment: stringOrNull(trade.comment),
        magic: stringOrNull(trade.magic),
        open_at: brokerIso(trade.openTime ?? trade.open_time),
        close_at: brokerIso(trade.closeTime ?? trade.close_time)
      }));

      const coverage = {};
      if (!openTrades.some((trade) => numberOrNull(trade.magic) !== null)) coverage.magic = 'unavailable';
      if (!positions.some((position) => position.volume !== null)) coverage.volume = 'unavailable';
      if (!positions.some((position) => position.take_profit !== null)) coverage.take_profit = 'unavailable';

      const balance = numberOrNull(account.balance);
      const equity = numberOrNull(account.equity);
      return {
        ok: true,
        observation: {
          observed_at: new Date(now()).toISOString(),
          source_method: 'ea-publisher',
          balance,
          equity,
          floating_pl: balance !== null && equity !== null ? +(equity - balance).toFixed(2) : null,
          gain_pct: numberOrNull(account.gain),
          drawdown_pct: numberOrNull(account.drawdown),
          currency: stringOrNull(account.currency),
          positions_count: positions.length,
          field_coverage: coverage
        },
        positions,
        orders: [],
        history: mappedHistory
      };
    } finally {
      await call('/logout.json', { session }).catch(() => {});
    }
  }

  return { read };
}
