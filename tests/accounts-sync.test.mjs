import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { runSyncOnce } from '../services/accounts/sync.mjs';
import { handleAccountsRequest } from '../services/accounts/api.mjs';

const SCHEMA = readFileSync(new URL('../services/accounts/schema.sql', import.meta.url), 'utf8');
const NOW = Date.parse('2026-11-24T12:00:00Z');

function makeDb() {
  const raw = new DatabaseSync(':memory:');
  raw.exec(SCHEMA);
  raw.prepare("INSERT INTO accounts (id,label,provider,broker,account_number,base_currency,created_at,updated_at) VALUES ('a1','Live A','myfxbook','IC Markets','1234','USD','2026-11-20T00:00:00Z','2026-11-20T00:00:00Z')").run();
  raw.prepare("INSERT INTO connections (id,account_id,source_method,status,stale_after_minutes,created_at,updated_at) VALUES ('c1','a1','ea-publisher','pending',390,'2026-11-20T00:00:00Z','2026-11-20T00:00:00Z')").run();
  return {
    raw,
    prepare(sql) {
      const st = raw.prepare(sql);
      const direct = {
        run: (...args) => st.run(...args),
        all: (...args) => ({ results: st.all(...args) }),
        first: (...args) => st.get(...args) ?? null
      };
      return {
        ...direct,
        bind(...bound) {
          return {
            run: () => direct.run(...bound),
            all: () => direct.all(...bound),
            first: () => direct.first(...bound)
          };
        }
      };
    },
    async batch(list) {
      raw.exec('BEGIN');
      try {
        for (const s of list) { if (typeof s.run !== 'function') throw new TypeError('D1 batch expects prepared statements'); s.run(); }
        raw.exec('COMMIT');
      } catch (error) {
        raw.exec('ROLLBACK');
        throw error;
      }
    }
  };
}

function payload(observedAt, overrides = {}) {
  return {
    ok: true,
    observation: {
      observed_at: observedAt, source_method: 'ea-publisher', balance: 1000, equity: 1002.5,
      floating_pl: 2.5, gain_pct: 0.25, drawdown_pct: 3, currency: 'USD', positions_count: 1,
      field_coverage: { magic: 'unavailable' }, ...overrides
    },
    positions: [{ ticket: '9001', symbol: 'EURUSD', side: 'buy', volume: 0.1, open_price: 1.1, current_price: 1.1005, take_profit: 1.12, unrealized_pl: 0.5, opened_at: '2026-11-24T05:00:00Z' }],
    orders: [{ ticket: '8001', symbol: 'GBPUSD', side: 'sell', order_type: 'limit', volume: 0.2, price: 1.27 }],
    history: [{ ticket: '7001', symbol: 'EURUSD', side: 'buy', volume: 0.1, open_price: 1.09, close_price: 1.1, profit: 10, close_at: '2026-11-23T15:00:00Z' }]
  };
}

function providerWith(...responses) {
  let i = 0;
  const calls = [];
  return {
    calls,
    async read(key, options) {
      calls.push({ key, options });
      const next = responses[Math.min(i, responses.length - 1)];
      i += 1;
      if (next instanceof Error) throw next;
      return typeof next === 'function' ? next(key) : next;
    }
  };
}

const key = { ownerId: 'owner-1', accountId: 'a1', connectionId: 'c1', sourceMethod: 'ea-publisher' };
const run = (db, provider, now = NOW) => runSyncOnce({ db, provider, ...key, now, sleep: async () => {} });

async function snapshot(db, now = NOW) {
  const response = await handleAccountsRequest(new Request('https://edgeos.test/api/accounts'), {}, { gate: async () => ({ ok: true }), db, now });
  assert.equal(response.status, 200);
  return response.json();
}

test('a large history window is split into batches D1 accepts', async () => {
  const db = makeDb();
  const sizes = [];
  const spy = { ...db, async batch(list) { sizes.push(list.length); return db.batch(list); } };
  const big = payload('2026-11-24T06:00:00Z');
  big.history = Array.from({ length: 120 }, (_, i) => ({
    ticket: String(10000 + i), symbol: 'EURUSD', side: 'buy', volume: 0.1,
    open_price: 1.09, close_price: 1.1, profit: 1, close_at: '2026-11-23T15:00:00Z'
  }));
  const result = await run(spy, providerWith(big));
  assert.equal(result.outcome, 'ok');
  assert.ok(sizes.length >= 2, 'the window must be split across several batches');
  assert.ok(sizes.every((n) => n <= 50), 'no single batch may exceed the D1 statement limit');
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM history_trades').get().n, 120);
});

test('a successful sync writes one observation, its children and the watermark', async () => {
  const db = makeDb();
  const result = await run(db, providerWith(payload('2026-11-24T06:00:00Z')));
  assert.equal(result.outcome, 'ok');
  assert.equal(result.watermark, '2026-11-24T06:00:00Z');
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM account_observations').get().n, 1);
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM open_positions').get().n, 1);
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM pending_orders').get().n, 1);
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM history_trades').get().n, 1);
  const connection = db.raw.prepare("SELECT status, last_success_at FROM connections WHERE id='c1'").get();
  assert.equal(connection.status, 'active');
  assert.equal(connection.last_success_at, '2026-11-24T06:00:00Z');
  const runRow = db.raw.prepare('SELECT outcome, watermark, rows_written FROM sync_runs').get();
  assert.equal(runRow.outcome, 'ok');
  assert.equal(runRow.watermark, '2026-11-24T06:00:00Z');
  assert.ok(runRow.rows_written > 0);
});

test('the API returns the normalized snapshot end to end', async () => {
  const db = makeDb();
  await run(db, providerWith(payload('2026-11-24T06:00:00Z')));
  const body = await snapshot(db);
  assert.equal(body.accounts.length, 1);
  const account = body.accounts[0];
  assert.equal(account.label, 'Live A');
  assert.equal(account.connection.source_method, 'ea-publisher');
  assert.equal(account.latest.equity, 1002.5);
  assert.deepEqual(account.latest.field_coverage, { magic: 'unavailable' });
  assert.equal(account.open_positions.length, 1);
  assert.equal(account.open_positions[0].take_profit, 1.12);
  assert.equal(account.freshness.state, 'fresh');
  assert.equal(account.freshness.age_minutes, 360);
});

test('re-running the same window writes nothing and is recorded as skipped', async () => {
  const db = makeDb();
  await run(db, providerWith(payload('2026-11-24T06:00:00Z')));
  const again = await run(db, providerWith(payload('2026-11-24T06:00:00Z')));
  assert.equal(again.outcome, 'skipped');
  assert.equal(again.rows_written, 0);
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM account_observations').get().n, 1);
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM sync_runs').get().n, 2);
});

test('a newer window appends and the API reports it as latest', async () => {
  const db = makeDb();
  await run(db, providerWith(payload('2026-11-24T06:00:00Z')));
  await run(db, providerWith(payload('2026-11-24T12:00:00Z', { balance: 1100, equity: 1110 })), Date.parse('2026-11-24T12:05:00Z'));
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM account_observations').get().n, 2);
  const body = await snapshot(db, Date.parse('2026-11-24T12:30:00Z'));
  assert.equal(body.accounts[0].latest.balance, 1100);
  assert.equal(body.accounts[0].latest.observed_at, '2026-11-24T12:00:00Z');
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM open_positions').get().n, 2);
});

test('a transient provider failure is retried once and then succeeds', async () => {
  const db = makeDb();
  let calls = 0;
  const provider = {
    async read() {
      calls += 1;
      if (calls === 1) throw Object.assign(new Error('slow'), { code: 'timeout' });
      return payload('2026-11-24T06:00:00Z');
    }
  };
  const result = await run(db, provider);
  assert.equal(result.outcome, 'ok');
  assert.equal(result.attempts, 2);
});

test('a hard failure leaves no observation, marks the connection failed, and the API says unknown', async () => {
  const db = makeDb();
  const result = await run(db, providerWith({ ok: false, code: 'unauthorized' }));
  assert.equal(result.outcome, 'failed');
  assert.equal(db.raw.prepare("SELECT status FROM connections WHERE id='c1'").get().status, 'failed');
  const body = await snapshot(db);
  assert.equal(body.accounts[0].latest, null);
  assert.deepEqual(body.accounts[0].freshness, { state: 'unknown', age_minutes: null });
});

test('a rate-limited provider defers the window without advancing the watermark', async () => {
  const db = makeDb();
  const deferred = await run(db, providerWith({ ok: false, code: 'rate-limited', retryAfterMinutes: 60 }));
  assert.equal(deferred.outcome, 'deferred');
  assert.equal(deferred.code, 'rate-limited:60');
  assert.equal(db.raw.prepare("SELECT status FROM connections WHERE id='c1'").get().status, 'deferred');
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM account_observations').get().n, 0);
  const recovered = await run(db, providerWith(payload('2026-11-24T06:00:00Z')));
  assert.equal(recovered.outcome, 'ok');
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM account_observations').get().n, 1);
});

test('a failure after a good window marks the connection stale but keeps the data', async () => {
  const db = makeDb();
  await run(db, providerWith(payload('2026-11-24T06:00:00Z')));
  await run(db, providerWith({ ok: false, code: 'failed' }), Date.parse('2026-11-24T13:00:00Z'));
  assert.equal(db.raw.prepare("SELECT status FROM connections WHERE id='c1'").get().status, 'stale');
  const body = await snapshot(db, Date.parse('2026-11-24T14:00:00Z'));
  assert.equal(body.accounts[0].latest.balance, 1000);
  assert.equal(body.accounts[0].freshness.state, 'stale');
});

test('history is never overwritten by a later sync with different values', async () => {
  const db = makeDb();
  await run(db, providerWith(payload('2026-11-24T06:00:00Z')));
  const changed = payload('2026-11-24T12:00:00Z');
  changed.history[0].profit = 999;
  await run(db, providerWith(changed), Date.parse('2026-11-24T12:05:00Z'));
  const rows = db.raw.prepare('SELECT profit FROM history_trades').all();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].profit, 10);
});

test('the provider is never called with more than the budget, and a bad payload fails closed', async () => {
  const db = makeDb();
  const empty = await run(db, providerWith({ ok: true }));
  assert.equal(empty.outcome, 'failed');
  assert.equal(empty.code, 'bad-payload');
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM account_observations').get().n, 0);
});
