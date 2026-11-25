import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createMyfxbookProvider } from '../services/accounts/providers/myfxbook.mjs';
import { runSyncOnce } from '../services/accounts/sync.mjs';
import { handleAccountsRequest } from '../services/accounts/api.mjs';

const NOW = Date.parse('2026-11-24T12:00:00Z');
const CREDS = { email: 'owner@example.test', password: 'secret-value' };

const ACCOUNTS_REPLY = { error: false, accounts: [{ id: 4321, name: 'Live A', balance: '10432.50', equity: '10450.75', currency: 'USD', gain: '4.3', drawdown: '2.1' }] };
const TRADES_REPLY = { error: false, openTrades: [{
  ticket: 9001, symbol: 'EURUSD', action: 'buy', volume: 0.1, openPrice: 1.1, currentPrice: 1.1005,
  takeProfit: 1.12, profit: 12.5, openTime: '2026-11-24T05:00:00Z'
}] };
const HISTORY_REPLY = { error: false, history: [{
  ticket: 7001, symbol: 'EURUSD', action: 'buy', volume: 0.1, openPrice: 1.09, closePrice: 1.1,
  profit: 10, closeTime: '2026-11-23T15:00:00Z'
}] };

function fakeFetch(plan) {
  const calls = [];
  const impl = async (url) => {
    const parsed = new URL(url);
    calls.push({ path: parsed.pathname, params: Object.fromEntries(parsed.searchParams) });
    const step = plan[parsed.pathname];
    if (typeof step === 'function') return step();
    if (step === 'throw') throw new Error('socket hang up');
    return { ok: true, status: 200, json: async () => step };
  };
  impl.calls = calls;
  return impl;
}

function provider(plan, overrides = {}) {
  const fetchImpl = fakeFetch(plan);
  return {
    instance: createMyfxbookProvider({ fetch: fetchImpl, credentials: CREDS, now: () => NOW, ...overrides }),
    calls: fetchImpl.calls
  };
}

const HAPPY = {
  '/api/login.json': { error: false, session: 'session-1', accountId: 1 },
  '/api/get-my-accounts.json': ACCOUNTS_REPLY,
  '/api/get-open-trades.json': TRADES_REPLY,
  '/api/get-history.json': HISTORY_REPLY,
  '/api/logout.json': { error: false }
};

const KEY = { ownerId: 'owner-1', accountId: 'a1', connectionId: 'c1', providerRef: '4321', sourceMethod: 'ea-publisher' };

test('a provider read normalizes the account, the open trade and the history row', async () => {
  const { instance, calls } = provider(HAPPY);
  const result = await instance.read(KEY);
  assert.equal(result.ok, true);
  assert.equal(result.observation.balance, 10432.5);
  assert.equal(result.observation.equity, 10450.75);
  assert.equal(result.observation.floating_pl, 18.25);
  assert.equal(result.observation.currency, 'USD');
  assert.equal(result.observation.observed_at, '2026-11-24T12:00:00.000Z');
  assert.equal(result.observation.source_method, 'ea-publisher');
  assert.deepEqual(result.observation.field_coverage, { magic: 'unavailable' });
  assert.deepEqual(result.positions, [{
    ticket: '9001', symbol: 'EURUSD', side: 'buy', volume: 0.1, open_price: 1.1,
    current_price: 1.1005, take_profit: 1.12, unrealized_pl: 12.5, opened_at: '2026-11-24T05:00:00Z'
  }]);
  assert.equal(result.history.length, 1);
  assert.equal(result.history[0].profit, 10);
  assert.deepEqual(result.orders, []);
  assert.deepEqual(calls.map((c) => c.path), ['/api/login.json', '/api/get-my-accounts.json', '/api/get-open-trades.json', '/api/get-history.json', '/api/logout.json']);
  assert.equal(calls[0].params.email, CREDS.email);
  assert.match(calls[3].params.start, /^2026-10-25$/);
});

test('history rows without tickets stay distinct and keep broker-local time', async () => {
  const reply = { error: false, history: [
    { symbol: 'EURUSD', action: 'buy', volume: 0.1, openPrice: 1.09, closePrice: 1.1, profit: 10, openTime: '11/23/2026 09:00', closeTime: '11/23/2026 15:00' },
    { symbol: 'GBPUSD', action: 'sell', volume: 0.2, openPrice: 1.27, closePrice: 1.26, profit: 20, openTime: '11/24/2026 08:00', closeTime: '11/24/2026 11:00' }
  ] };
  const { instance } = provider({ ...HAPPY, '/api/get-history.json': reply });
  const result = await instance.read(KEY);
  assert.equal(result.history.length, 2);
  assert.notEqual(result.history[0].ticket, result.history[1].ticket);
  assert.equal(result.history[0].close_at, '2026-11-23T15:00:00');
  assert.equal(result.history[1].close_at, '2026-11-24T11:00:00');
});

test('missing credentials fail closed without touching the network', async () => {
  const { instance, calls } = provider(HAPPY, { credentials: null });
  const result = await instance.read(KEY);
  assert.equal(result.ok, false);
  assert.equal(result.code, 'unconfigured');
  assert.equal(calls.length, 0);
});

test('a rejected login is unauthorized and never leaks the password', async () => {
  const { instance, calls } = provider({ '/api/login.json': { error: true, message: 'Invalid email or password' } });
  const result = await instance.read(KEY);
  assert.equal(result.code, 'unauthorized');
  assert.ok(!JSON.stringify(result).includes(CREDS.password));
  assert.equal(calls.length, 1);
  assert.ok(!calls.some((c) => c.path.endsWith('/logout.json')));
});

test('HTTP 429 becomes a deferred rate limit with a retry window', async () => {
  const { instance } = provider({ '/api/login.json': () => ({ ok: false, status: 429, json: async () => ({}) }) });
  const result = await instance.read(KEY);
  assert.equal(result.code, 'rate-limited');
  assert.equal(result.retryAfterMinutes, 60);
});

test('an account the provider does not list is not-found, not a zero balance', async () => {
  const { instance } = provider({ ...HAPPY, '/api/get-my-accounts.json': { error: false, accounts: [{ id: 9999, balance: '5' }] } });
  const result = await instance.read(KEY);
  assert.equal(result.code, 'not-found');
});

test('a network failure is retryable, not a silent empty snapshot', async () => {
  const { instance } = provider({ '/api/login.json': 'throw' });
  const result = await instance.read(KEY);
  assert.equal(result.code, 'unavailable');
});

test('the adapter contract feeds the sync handler end to end', async () => {
  const raw = new DatabaseSync(':memory:');
  raw.exec(readFileSync(new URL('../services/accounts/schema.sql', import.meta.url), 'utf8'));
  raw.prepare("INSERT INTO accounts (id,label,created_at,updated_at) VALUES ('a1','Live A','2026-11-20T00:00:00Z','2026-11-20T00:00:00Z')").run();
  raw.prepare("INSERT INTO connections (id,account_id,source_method,provider_ref,created_at,updated_at) VALUES ('c1','a1','ea-publisher','4321','2026-11-20T00:00:00Z','2026-11-20T00:00:00Z')").run();
  const db = {
    raw,
    prepare(sql) {
      const st = raw.prepare(sql);
      return {
        run: (...a) => st.run(...a),
        all: (...a) => ({ results: st.all(...a) }),
        first: (...a) => st.get(...a) ?? null,
        bind(...a) {
          return {
            run: () => st.run(...a),
            all: () => ({ results: st.all(...a) }),
            first: () => st.get(...a)
          };
        }
      };
    },
    async batch(list) { raw.exec('BEGIN'); try { for (const s of list) { if (typeof s.run !== 'function') throw new TypeError('D1 batch expects prepared statements'); s.run(); } raw.exec('COMMIT'); } catch (e) { raw.exec('ROLLBACK'); throw e; } }
  };
  const { instance } = provider(HAPPY);
  const result = await runSyncOnce({ db, provider: instance, ...KEY, now: NOW });
  assert.equal(result.outcome, 'ok');
  assert.equal(result.watermark, '2026-11-24T12:00:00.000Z');
  const response = await handleAccountsRequest(new Request('https://edgeos.test/api/accounts'), {}, { gate: async () => ({ ok: true }), db, now: NOW + 60000 });
  const body = await response.json();
  assert.equal(body.accounts[0].latest.balance, 10432.5);
  assert.equal(body.accounts[0].latest.field_coverage.magic, 'unavailable');
  assert.equal(body.accounts[0].open_positions.length, 1);
  assert.equal(body.accounts[0].open_positions[0].symbol, 'EURUSD');
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM history_trades').get().n, 1);
});
