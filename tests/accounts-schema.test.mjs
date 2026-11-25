import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const SQL = readFileSync(new URL('../services/accounts/schema.sql', import.meta.url), 'utf8');
const TABLES = ['account_observations', 'accounts', 'audit_log', 'connection_opening_balances', 'connections', 'history_trades', 'myfxbook_credentials', 'open_positions', 'pending_orders', 'sync_runs'];

function freshDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(SQL);
  return db;
}

function names(db) {
  return db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all().map(r => r.name);
}

test('the schema applies cleanly and creates exactly the expected tables', () => {
  const db = freshDb();
  assert.deepEqual(names(db), TABLES);
  for (const table of TABLES) {
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM ' + table).get().n, 0, table + ' must ship empty');
  }
});

test('the schema is idempotent', () => {
  const db = freshDb();
  db.exec(SQL);
  assert.deepEqual(names(db), TABLES);
});

test('account data cannot be stored without the three supported source methods', () => {
  const db = freshDb();
  db.prepare("INSERT INTO accounts (id,label,created_at,updated_at) VALUES ('a1','Live','2026-11-24T00:00:00Z','2026-11-24T00:00:00Z')").run();
  for (const method of ['ea-publisher', 'mt5-native', 'unknown']) {
    db.prepare("INSERT INTO connections (id,account_id,source_method,created_at,updated_at) VALUES (?,?,'" + method + "','2026-11-24T00:00:00Z','2026-11-24T00:00:00Z')").run('c_' + method, 'a1');
  }
  assert.throws(() => db.prepare("INSERT INTO connections (id,account_id,source_method,created_at,updated_at) VALUES ('c_bad','a1','broker-feed','2026-11-24T00:00:00Z','2026-11-24T00:00:00Z')").run(), /CHECK/);
  assert.throws(() => db.prepare("INSERT INTO connections (id,account_id,source_method,created_at,updated_at) VALUES ('c_dupe','a1','ea-publisher','2026-11-24T00:00:00Z','2026-11-24T00:00:00Z')").run(), /UNIQUE/);
});

test('observations are unique per connection and timestamp, and provenance is mandatory', () => {
  const db = freshDb();
  db.prepare("INSERT INTO accounts (id,label,created_at,updated_at) VALUES ('a1','Live','2026-11-24T00:00:00Z','2026-11-24T00:00:00Z')").run();
  db.prepare("INSERT INTO connections (id,account_id,source_method,created_at,updated_at) VALUES ('c1','a1','mt5-native','2026-11-24T00:00:00Z','2026-11-24T00:00:00Z')").run();
  const insert = "INSERT INTO account_observations (id,connection_id,observed_at,source_method,balance,equity,field_coverage) VALUES (?,?,'2026-11-24T06:00:00Z','mt5-native',?,?,?)";
  db.prepare(insert).run('o1', 'c1', 1000, 1010, '{"magic":"unavailable"}');
  assert.throws(() => db.prepare(insert).run('o2', 'c1', 1000, 1010, '{}'), /UNIQUE/);
  assert.throws(() => db.prepare("INSERT INTO account_observations (id,connection_id,observed_at,source_method) VALUES ('o3','c1','2026-11-24T07:00:00Z',NULL)").run(), /NOT NULL/);
  const row = db.prepare("SELECT balance, equity, field_coverage FROM account_observations WHERE id='o1'").get();
  assert.equal(row.balance, 1000);
  assert.equal(JSON.parse(row.field_coverage).magic, 'unavailable');
});

test('open positions and history are keyed by ticket so a re-sync cannot duplicate them', () => {
  const db = freshDb();
  db.prepare("INSERT INTO accounts (id,label,created_at,updated_at) VALUES ('a1','Live','2026-11-24T00:00:00Z','2026-11-24T00:00:00Z')").run();
  db.prepare("INSERT INTO connections (id,account_id,source_method,created_at,updated_at) VALUES ('c1','a1','ea-publisher','2026-11-24T00:00:00Z','2026-11-24T00:00:00Z')").run();
  db.prepare("INSERT INTO history_trades (id,connection_id,ticket,symbol,profit) VALUES ('h1','c1','777','EURUSD',12.5)").run();
  assert.throws(() => db.prepare("INSERT INTO history_trades (id,connection_id,ticket,symbol,profit) VALUES ('h2','c1','777','EURUSD',12.5)").run(), /UNIQUE/);
  db.prepare("INSERT INTO open_positions (id,connection_id,observed_at,ticket,symbol) VALUES ('p1','c1','2026-11-24T06:00:00Z','777','EURUSD')").run();
  db.prepare("INSERT INTO open_positions (id,connection_id,observed_at,ticket,symbol) VALUES ('p2','c1','2026-11-24T12:00:00Z','777','EURUSD')").run();
  assert.throws(() => db.prepare("INSERT INTO open_positions (id,connection_id,observed_at,ticket,symbol) VALUES ('p3','c1','2026-11-24T06:00:00Z','777','EURUSD')").run(), /UNIQUE/);
});

test('deleting an account removes its connections and observations', () => {
  const db = freshDb();
  db.prepare("INSERT INTO accounts (id,label,created_at,updated_at) VALUES ('a1','Live','2026-11-24T00:00:00Z','2026-11-24T00:00:00Z')").run();
  db.prepare("INSERT INTO connections (id,account_id,source_method,created_at,updated_at) VALUES ('c1','a1','ea-publisher','2026-11-24T00:00:00Z','2026-11-24T00:00:00Z')").run();
  db.prepare("INSERT INTO account_observations (id,connection_id,observed_at,source_method) VALUES ('o1','c1','2026-11-24T06:00:00Z','ea-publisher')").run();
  db.prepare("DELETE FROM accounts WHERE id='a1'").run();
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM connections').get().n, 0);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM account_observations').get().n, 0);
});

test('no credential-shaped columns and no data statements in the schema file', () => {
  const db = freshDb();
  const forbidden = /pass(word)?|secret|token|api_?key|cookie|session_id/i;
  for (const table of TABLES) {
    for (const column of db.prepare('PRAGMA table_info(' + table + ')').all()) {
      assert.equal(forbidden.test(column.name), false, table + '.' + column.name + ' looks like a credential');
    }
  }
  assert.equal(/^\s*(INSERT|UPDATE|DELETE|REPLACE)\b/im.test(SQL), false, 'schema must never carry account data');
  assert.match(SQL, /PRAGMA foreign_keys = ON/);
});
