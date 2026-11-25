import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { scheduled } from '../services/ai/worker.mjs';

const SCHEMA = readFileSync(new URL('../services/accounts/schema.sql', import.meta.url), 'utf8');
const NOW = Date.parse('2026-11-24T12:00:00Z');
const OBSERVED = '2026-11-24T06:00:00Z';
const EMAIL = 'owner@example.test';
const PASSWORD = 'hunter2-do-not-log';

function makeDb() {
  const raw = new DatabaseSync(':memory:');
  raw.exec(SCHEMA);
  raw.prepare('INSERT INTO accounts (id,label,created_at,updated_at) VALUES (?,?,?,?)')
    .run('a0', 'Account 0', '2026-11-20T00:00:00Z', '2026-11-20T00:00:00Z');
  raw.prepare("INSERT INTO connections (id,account_id,source_method,provider_ref,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?)")
    .run('c0', 'a0', 'ea-publisher', 'ref-0', 'pending', '2026-11-20T00:00:00Z', '2026-11-20T00:00:00Z');
  return {
    raw,
    prepare(sql) {
      const statement = raw.prepare(sql);
      return {
        run: (...args) => statement.run(...args),
        all: (...args) => ({ results: statement.all(...args) }),
        first: (...args) => statement.get(...args) ?? null,
        bind(...args) {
          return {
            run: () => statement.run(...args),
            all: () => ({ results: statement.all(...args) }),
            first: () => statement.get(...args)
          };
        }
      };
    },
    async batch(list) {
      raw.exec('BEGIN');
      try {
        for (const statement of list) { if (typeof statement.run !== 'function') throw new TypeError('D1 batch expects prepared statements'); statement.run(); }
        raw.exec('COMMIT');
      } catch (error) {
        raw.exec('ROLLBACK');
        throw error;
      }
    }
  };
}

function payload() {
  return {
    ok: true,
    observation: { observed_at: OBSERVED, source_method: 'ea-publisher', balance: 1000, equity: 1010, currency: 'USD', positions_count: 1, field_coverage: {} },
    positions: [{ ticket: 'p1', symbol: 'EURUSD', side: 'buy', volume: 0.1, open_price: 1.1, current_price: 1.11, unrealized_pl: 10 }],
    orders: [],
    history: [{ ticket: 'h1', symbol: 'EURUSD', side: 'buy', volume: 0.1, open_price: 1.1, close_price: 1.12, profit: 20, close_at: '2026-11-20T10:00:00Z' }]
  };
}

function recordingProvider() {
  const seen = [];
  return {
    seen,
    async read(key) { seen.push(key.connectionId); return payload(); }
  };
}

function captureLogger() {
  const lines = [];
  const record = (...args) => lines.push(args.map(arg => typeof arg === 'string' ? arg : JSON.stringify(arg)).join(' '));
  return { lines, logger: { warn: record, log: record, error: record } };
}

const enabled = (db) => ({ ACCOUNTS_SYNC_ENABLED: 'true', ACCOUNTS_DB: db });

test('the scheduled export is unarmed unless the deployment opts in explicitly', async () => {
  let touched = 0;
  const db = { prepare() { touched += 1; throw new Error('must not touch storage'); } };
  const provider = { async read() { touched += 1; throw new Error('must not read'); } };
  for (const env of [{}, { ACCOUNTS_SYNC_ENABLED: 'false' }, { ACCOUNTS_SYNC_ENABLED: 'TRUE' }]) {
    const result = await scheduled({}, env, {}, { provider, now: NOW });
    assert.equal(result, undefined);
  }
  assert.equal(touched, 0);
});

test('an opted-in deployment runs exactly one scheduled pass', async () => {
  const db = makeDb();
  const provider = recordingProvider();
  const result = await scheduled({}, enabled(db), {}, { provider, now: NOW });
  assert.equal(result.enabled, true);
  assert.equal(result.connections, 1);
  assert.equal(result.ok, 1);
  assert.deepEqual(provider.seen, ['c0']);
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM account_observations').get().n, 1);
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM sync_runs').get().n, 1);
});

test('a throwing provider is caught and logged without leaking its values', async () => {
  const db = makeDb();
  const { lines, logger } = captureLogger();
  const provider = {
    async read() {
      const error = new Error(`login failed for ${EMAIL} with ${PASSWORD}`);
      error.code = EMAIL;
      throw error;
    }
  };
  const result = await scheduled({}, enabled(db), {}, { provider, logger, now: NOW, sleep: async () => {} });
  assert.equal(result.failed, 1);
  assert.equal(db.raw.prepare("SELECT status FROM connections WHERE id='c0'").get().status, 'failed');
  assert.ok(lines.length > 0);
  const logged = lines.join('\n');
  assert.equal(logged.includes(EMAIL), false);
  assert.equal(logged.includes(PASSWORD), false);
  assert.equal(logged.includes('login failed'), false);
  assert.match(logged, /\[accounts-scheduled\]/);
});

test('repeating the same window writes no duplicate records', async () => {
  const db = makeDb();
  const provider = recordingProvider();
  const first = await scheduled({}, enabled(db), {}, { provider, now: NOW });
  const second = await scheduled({}, enabled(db), {}, { provider, now: NOW });
  assert.equal(first.ok, 1);
  assert.equal(second.skipped, 1);
  assert.equal(second.stale, 0);
  for (const table of ['account_observations', 'open_positions', 'history_trades']) {
    assert.equal(db.raw.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n, 1, table);
  }
  assert.equal(db.raw.prepare("SELECT status FROM connections WHERE id='c0'").get().status, 'active');
});

test('a failure after a successful window marks the connection stale, explicitly and once', async () => {
  const db = makeDb();
  let mode = 'ok';
  const provider = {
    async read() {
      if (mode === 'ok') return payload();
      return { ok: false, code: 'unavailable' };
    }
  };
  const { lines, logger } = captureLogger();
  await scheduled({}, enabled(db), {}, { provider, logger, now: NOW, sleep: async () => {} });
  mode = 'fail';
  const result = await scheduled({}, enabled(db), {}, { provider, logger, now: NOW, sleep: async () => {} });
  assert.equal(result.failed, 1);
  assert.equal(result.stale, 1);
  assert.equal(db.raw.prepare("SELECT status FROM connections WHERE id='c0'").get().status, 'stale');
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM account_observations').get().n, 1);
  assert.ok(lines.some(line => line.includes('pass incomplete') && line.includes('"stale":1')));
});
