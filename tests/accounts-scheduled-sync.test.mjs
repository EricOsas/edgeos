import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { runScheduledSync } from '../services/accounts/sync.mjs';

const SCHEMA = readFileSync(new URL('../services/accounts/schema.sql', import.meta.url), 'utf8');
const NOW = Date.parse('2026-11-24T12:00:00Z');

function makeDb(connections) {
  const raw = new DatabaseSync(':memory:');
  raw.exec(SCHEMA);
  for (const [index, connection] of connections.entries()) {
    raw.prepare("INSERT INTO accounts (id,label,created_at,updated_at) VALUES (?,?,?,?)")
      .run('a' + index, 'Account ' + index, '2026-11-20T00:00:00Z', '2026-11-20T00:00:00Z');
    raw.prepare("INSERT INTO connections (id,account_id,source_method,provider_ref,status,last_attempt_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)")
      .run('c' + index, 'a' + index, 'ea-publisher', 'ref-' + index, connection.status || 'pending', connection.lastAttempt || null, '2026-11-20T00:00:00Z', '2026-11-20T00:00:00Z');
  }
  return {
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
}

const payload = (ref) => ({
  ok: true,
  observation: { observed_at: '2026-11-24T06:00:00Z', source_method: 'ea-publisher', balance: 100, equity: 101, currency: 'USD', positions_count: 0, field_coverage: {} },
  positions: [],
  orders: [],
  history: []
});

function provider() {
  const seen = [];
  return {
    seen,
    async read(key) { seen.push(key.connectionId); return payload(key.providerRef); }
  };
}

test('a scheduled pass syncs live connections oldest-first and never touches retired ones', async () => {
  const db = makeDb([
    { lastAttempt: '2026-11-24T00:00:00Z' },
    { status: 'retired' },
    { lastAttempt: '2026-11-23T00:00:00Z' }
  ]);
  const reader = provider();
  const summary = await runScheduledSync({ db, provider: reader, ownerId: 'o', now: NOW, sleep: async () => {} });
  assert.equal(summary.connections, 2);
  assert.equal(summary.ok, 2);
  assert.deepEqual(reader.seen, ['c2', 'c0']);
  assert.equal(db.raw.prepare("SELECT COUNT(*) AS n FROM account_observations").get().n, 2);
  assert.equal(db.raw.prepare("SELECT status FROM connections WHERE id='c1'").get().status, 'retired');
});

test('the limit bounds a pass and one failure does not stop the rest', async () => {
  const db = makeDb([{}, {}, {}]);
  let call = 0;
  const flaky = {
    async read() {
      call += 1;
      if (call === 1) return { ok: false, code: 'unauthorized' };
      return payload('x');
    }
  };
  const limited = await runScheduledSync({ db, provider: flaky, ownerId: 'o', now: NOW, limit: 2, sleep: async () => {} });
  assert.equal(limited.connections, 2);
  assert.equal(limited.failed, 1);
  assert.equal(limited.ok, 1);
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM sync_runs').get().n, 2);
});

test('a deferred provider leaves the connection deferred and the pass still reports it', async () => {
  const db = makeDb([{}]);
  const summary = await runScheduledSync({ db, provider: { async read() { return { ok: false, code: 'rate-limited', retryAfterMinutes: 30 }; } }, ownerId: 'o', now: NOW, sleep: async () => {} });
  assert.equal(summary.deferred, 1);
  assert.equal(db.raw.prepare("SELECT status FROM connections WHERE id='c0'").get().status, 'deferred');
});

test('an empty deployment is a no-op, not an error', async () => {
  const db = makeDb([]);
  const summary = await runScheduledSync({ db, provider: provider(), ownerId: 'o', now: NOW });
  assert.deepEqual({ connections: summary.connections, ok: summary.ok, failed: summary.failed }, { connections: 0, ok: 0, failed: 0 });
});
