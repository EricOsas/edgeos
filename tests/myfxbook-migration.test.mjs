import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const SCHEMA = 'services/myfxbook/backend/schema.sql';
const MIGRATION = 'services/myfxbook/backend/migrations/2026-11-22-sync-storage.sql';

const fresh = () => {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys=ON');
  db.exec(fs.readFileSync(SCHEMA, 'utf8'));
  db.exec(fs.readFileSync(MIGRATION, 'utf8'));
  return db;
};
const seed = (db) => {
  db.prepare('INSERT INTO owners(id,github_id) VALUES (?,?)').run('o1', 1);
  db.prepare('INSERT INTO profiles(owner_id,id,label,status,created_at) VALUES (?,?,?,?,?)').run('o1', 'p1', 'Primary', 'verified', 1);
};

test('the migration applies to the existing schema and is idempotent', () => {
  const db = fresh();
  db.exec(fs.readFileSync(MIGRATION, 'utf8'));
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('account_snapshots','account_history','account_daily','open_positions','open_order_book','monitored_accounts','sync_state','sync_runs') ORDER BY name").all().map((row) => row.name);
  assert.deepEqual(tables, ['account_daily', 'account_history', 'account_snapshots', 'monitored_accounts', 'open_order_book', 'open_positions', 'sync_runs', 'sync_state']);
  db.close();
});

test('the status query has an owner-scoped index', () => {
  const db = fresh();
  const index = db.prepare("SELECT name, sql FROM sqlite_master WHERE type='index' AND name='sync_runs_owner_started'").get();
  assert.ok(index, 'index must exist');
  assert.match(index.sql, /owner_id, started_at DESC/);
  db.close();
});

test('every profile-owned table cascades when the profile is removed', () => {
  const db = fresh();
  seed(db);
  const now = Math.floor(Date.now() / 1000);
  db.prepare('INSERT INTO account_snapshots(owner_id,profile_id,provider_account_id,name) VALUES (?,?,?,?)').run('o1', 'p1', 'a1', 'Acct');
  db.prepare('INSERT INTO account_history(owner_id,profile_id,provider_account_id,provider_trade_id) VALUES (?,?,?,?)').run('o1', 'p1', 'a1', 't1');
  db.prepare('INSERT INTO account_daily(owner_id,profile_id,provider_account_id,trade_date,value) VALUES (?,?,?,?,?)').run('o1', 'p1', 'a1', '2025-11-20', 1);
  db.prepare('INSERT INTO open_positions(owner_id,profile_id,provider_account_id,position_id,run_id) VALUES (?,?,?,?,?)').run('o1', 'p1', 'a1', 'p1', 'r1');
  db.prepare('INSERT INTO open_order_book(owner_id,profile_id,provider_account_id,order_id,run_id) VALUES (?,?,?,?,?)').run('o1', 'p1', 'a1', 'o1', 'r1');
  db.prepare('INSERT INTO monitored_accounts(owner_id,profile_id,provider_account_id) VALUES (?,?,?)').run('o1', 'p1', 'a1');
  db.prepare('INSERT INTO sync_state(owner_id,profile_id,provider_account_id) VALUES (?,?,?)').run('o1', 'p1', 'a1');
  db.prepare('INSERT INTO sync_runs(id,owner_id,profile_id,provider_account_id,started_at,outcome) VALUES (?,?,?,?,?,?)').run('r1', 'o1', 'p1', 'a1', now, 'ok');

  db.prepare('DELETE FROM profiles WHERE owner_id=? AND id=?').run('o1', 'p1');
  for (const table of ['account_snapshots', 'account_history', 'account_daily', 'open_positions', 'open_order_book', 'monitored_accounts', 'sync_state', 'sync_runs']) {
    assert.equal(db.prepare(`SELECT count(*) n FROM ${table}`).get().n, 0, `${table} must not outlive its profile`);
  }
  db.close();
});

test('an observation cannot be attached to a profile that does not exist', () => {
  const db = fresh();
  seed(db);
  assert.throws(() => db.prepare('INSERT INTO account_snapshots(owner_id,profile_id,provider_account_id) VALUES (?,?,?)').run('o1', 'missing', 'a1'),
    /FOREIGN KEY constraint failed/);
  db.close();
});

test('sync_runs requires an account and a known outcome', () => {
  const db = fresh();
  seed(db);
  const now = Math.floor(Date.now() / 1000);
  assert.throws(() => db.prepare('INSERT INTO sync_runs(id,owner_id,profile_id,started_at,outcome) VALUES (?,?,?,?,?)').run('r1', 'o1', 'p1', now, 'ok'),
    /NOT NULL constraint failed/);
  assert.throws(() => db.prepare('INSERT INTO sync_runs(id,owner_id,profile_id,provider_account_id,started_at,outcome) VALUES (?,?,?,?,?,?)').run('r2', 'o1', 'p1', 'a1', now, 'made-up'),
    /CHECK constraint failed/);
  db.close();
});

test('the documented rollback removes only new objects', () => {
  const db = fresh();
  seed(db);
  db.exec(`
    DROP INDEX IF EXISTS sync_runs_owner_started;
    DROP TABLE IF EXISTS sync_runs;
    DROP TABLE IF EXISTS sync_state;
    DROP TABLE IF EXISTS monitored_accounts;
    DROP TABLE IF EXISTS open_order_book;
    DROP TABLE IF EXISTS open_positions;
    DROP TABLE IF EXISTS account_daily;
    DROP TABLE IF EXISTS account_history;
    DROP TABLE IF EXISTS account_snapshots;`);
  const remaining = db.prepare("SELECT count(*) n FROM sqlite_master WHERE type='table' AND name IN ('owners','profiles','credentials','sessions','audit_events','rate_limits','oauth_states','oauth_identities')").get().n;
  assert.equal(remaining, 8, 'every pre-existing table survives the rollback');
  assert.equal(db.prepare('SELECT count(*) n FROM profiles').get().n, 1, 'and so does the data');
  db.close();
});

test('the migration creates nothing in a table that already exists', () => {
  const db = fresh();
  const before = db.prepare("SELECT count(*) n FROM sqlite_master WHERE type='table'").get().n;
  db.exec(fs.readFileSync(MIGRATION, 'utf8'));
  assert.equal(db.prepare("SELECT count(*) n FROM sqlite_master WHERE type='table'").get().n, before, 're-running is a no-op');
  db.close();
});

test('the rollback is documented as destructive, not as a harmless reversal', () => {
  const sql = fs.readFileSync(MIGRATION, 'utf8');
  assert.match(sql, /Rollback is DESTRUCTIVE/);
  assert.ok(sql.includes('get-history returns only the latest'), 'the reason the data cannot be replayed is stated');
  // Every dropped object is one of the tables the sync owns; none may be an existing table.
  const dropped = [...sql.matchAll(/DROP TABLE IF EXISTS (\w+);/g)].map((match) => match[1]);
  assert.equal(dropped.length, 8);
  assert.ok(sql.includes('These eight tables'), 'the warning names as many tables as are dropped');
  for (const table of dropped) {
    assert.ok(!/^(owners|profiles|credentials|sessions|audit_events|rate_limits|oauth_identities)$/.test(table), table + ' is not owned by this migration');
  }
});
