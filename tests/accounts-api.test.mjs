import test from 'node:test';
import assert from 'node:assert/strict';
import { handleAccountsRequest } from '../services/accounts/api.mjs';

const ORIGIN_BASE = 'https://edgeos-ai.osamwonyi10.workers.dev';

function req(path, method = 'GET') {
  return new Request(ORIGIN_BASE + path, { method });
}

function fakeDb({ snapshot = [], positions = [], fail = false } = {}) {
  return {
    prepare(sql) {
      return {
        async all() {
          if (fail) throw new Error('D1_ERROR: internal detail that must not leak');
          return { results: sql.includes('FROM open_positions p') ? positions : snapshot };
        }
      };
    }
  };
}

const openGate = async () => ({ ok: true });

test('unauthenticated GET /api/accounts is refused without touching storage', async () => {
  let touched = false;
  const env = {};
  Object.defineProperty(env, 'ACCOUNTS_DB', {
    get() { touched = true; return fakeDb(); }
  });
  const response = await handleAccountsRequest(req('/api/accounts'), env);
  assert.equal(response.status, 401);
  const body = await response.json();
  assert.equal(body.error, 'unauthenticated');
  assert.equal(touched, false, 'storage must not be read before the gate passes');
  assert.equal(response.headers.get('Cache-Control'), 'no-store, no-cache, must-revalidate');
  assert.equal(response.headers.get('X-Content-Type-Options'), 'nosniff');
});

test('the github auth mode is selected but unimplemented, and fails closed with 501', async () => {
  const response = await handleAccountsRequest(req('/api/accounts'), { ACCOUNTS_AUTH_MODE: 'github' });
  assert.equal(response.status, 501);
  assert.equal((await response.json()).error, 'auth-not-selected');
});

test('passphrase mode without its secrets still denies the snapshot', async () => {
  const response = await handleAccountsRequest(req('/api/accounts'), { ACCOUNTS_AUTH_MODE: 'passphrase' });
  assert.equal(response.status, 401);
});

test('an unknown auth mode string is treated as deny', async () => {
  const response = await handleAccountsRequest(req('/api/accounts'), { ACCOUNTS_AUTH_MODE: 'open-sesame' });
  assert.equal(response.status, 401);
});

test('POST /api/session without a selected mode answers 501', async () => {
  const response = await handleAccountsRequest(req('/api/session', 'POST'), {});
  assert.equal(response.status, 501);
  assert.equal((await response.json()).error, 'auth-not-selected');
});

test('health reports configuration without exposing data', async () => {
  const response = await handleAccountsRequest(req('/api/accounts/health'), {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.deepEqual(Object.keys(body).sort(), ['auth', 'configured', 'ok', 'schema']);
  assert.equal(body.configured, false);
  assert.equal(body.auth, 'deny');
});

test('unknown accounts subpaths are 404 and unrelated paths are not handled', async () => {
  assert.equal((await handleAccountsRequest(req('/api/accounts/secret'), {})).status, 404);
  assert.equal(await handleAccountsRequest(req('/api/ai/health'), {}), null);
  assert.equal(await handleAccountsRequest(req('/js/app.js'), {}), null);
});

test('wrong methods are rejected', async () => {
  assert.equal((await handleAccountsRequest(req('/api/accounts', 'POST'), {})).status, 405);
  assert.equal((await handleAccountsRequest(req('/api/accounts/health', 'POST'), {})).status, 405);
});

test('a passing gate returns the normalized snapshot', async () => {
  const snapshot = [{
    id: 'acct_1', label: 'Live A', provider: 'myfxbook', broker: 'IC Markets', base_currency: 'USD',
    connection_id: 'conn_1', source_method: 'ea-publisher', status: 'active',
    last_success_at: '2026-11-24T06:15:00Z', stale_after_minutes: 390,
    observed_at: '2026-11-24T06:15:00Z', balance: 1000.5, equity: 1002.25, floating_pl: 1.75,
    gain_pct: 0.1, drawdown_pct: 2.5, currency: 'USD', positions_count: 1,
    field_coverage: '{"magic":"unavailable"}'
  }];
  const positions = [{
    connection_id: 'conn_1', ticket: '9001', symbol: 'EURUSD', side: 'buy', volume: 0.1,
    open_price: 1.1, current_price: 1.1005, stop_loss: null, take_profit: 1.12,
    unrealized_pl: 0.5, opened_at: '2026-11-24T05:00:00Z'
  }];
  const now = Date.parse('2026-11-24T07:00:00Z');
  const response = await handleAccountsRequest(req('/api/accounts'), {}, {
    gate: openGate, db: fakeDb({ snapshot, positions }), now
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.accounts.length, 1);
  const account = body.accounts[0];
  assert.equal(account.account_id, 'acct_1');
  assert.equal(account.connection.source_method, 'ea-publisher');
  assert.equal(account.latest.equity, 1002.25);
  assert.deepEqual(account.latest.field_coverage, { magic: 'unavailable' });
  assert.deepEqual(account.open_positions, [{
    ticket: '9001', symbol: 'EURUSD', side: 'buy', volume: 0.1, open_price: 1.1,
    current_price: 1.1005, stop_loss: null, take_profit: 1.12, unrealized_pl: 0.5,
    opened_at: '2026-11-24T05:00:00Z'
  }]);
  assert.equal(account.freshness.state, 'fresh');
  assert.equal(account.freshness.age_minutes, 45);
  assert.equal(body.generated_at, '2026-11-24T07:00:00.000Z');
});

test('old observations are reported as stale, never silently fresh', async () => {
  const snapshot = [{
    id: 'acct_2', label: 'Live B', provider: 'myfxbook', broker: null, base_currency: null,
    connection_id: 'conn_2', source_method: 'mt5-native', status: 'active',
    last_success_at: '2026-11-23T00:00:00Z', stale_after_minutes: 390,
    observed_at: '2026-11-23T00:00:00Z', balance: null, equity: null, floating_pl: null,
    gain_pct: null, drawdown_pct: null, currency: null, positions_count: null,
    field_coverage: 'not-json'
  }];
  const body = await (await handleAccountsRequest(req('/api/accounts'), {}, {
    gate: openGate, db: fakeDb({ snapshot }), now: Date.parse('2026-11-24T12:00:00Z')
  })).json();
  assert.equal(body.accounts[0].freshness.state, 'stale');
  assert.equal(body.accounts[0].freshness.age_minutes, 2160);
  assert.equal(body.accounts[0].latest.balance, null);
  assert.deepEqual(body.accounts[0].latest.field_coverage, {});
});

test('missing storage is a 503 and a storage failure is a 500 with no internals', async () => {
  const noDb = await handleAccountsRequest(req('/api/accounts'), {}, { gate: openGate });
  assert.equal(noDb.status, 503);
  const failing = await handleAccountsRequest(req('/api/accounts'), {}, { gate: openGate, db: fakeDb({ fail: true }) });
  assert.equal(failing.status, 500);
  const text = await failing.text();
  assert.equal(text.includes('D1_ERROR'), false, 'storage internals must not leak');
  assert.equal(text.includes('internal detail'), false);
});

test('a connection with no observation yet returns nulls and unknown freshness', async () => {
  const snapshot = [{
    id: 'acct_3', label: 'New', provider: 'myfxbook', broker: null, base_currency: null,
    connection_id: 'conn_3', source_method: 'unknown', status: 'pending',
    last_success_at: null, stale_after_minutes: null,
    observed_at: null, balance: null, equity: null, floating_pl: null, gain_pct: null,
    drawdown_pct: null, currency: null, positions_count: null, field_coverage: null
  }];
  const body = await (await handleAccountsRequest(req('/api/accounts'), {}, {
    gate: openGate, db: fakeDb({ snapshot })
  })).json();
  assert.equal(body.accounts[0].latest, null);
  assert.deepEqual(body.accounts[0].freshness, { state: 'unknown', age_minutes: null });
  assert.deepEqual(body.accounts[0].open_positions, []);
});
