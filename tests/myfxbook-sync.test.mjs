import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { localD1 } from './helpers/d1-local.mjs';
import {
  runSync, planStatements, capacity, SYNC_CRON, SYNC_INTERVAL_MINUTES, SYNC_ARMED, MAX_STATEMENTS, DEEP_SWEEP_MS, MAX_ACCOUNTS_PER_RUN
} from '../services/myfxbook/backend/sync.mjs';

const SCHEMA = 'services/myfxbook/backend/schema.sql';
const MIGRATION = 'services/myfxbook/backend/migrations/2026-11-22-sync-storage.sql';
const OWNER = 'owner-1';
const PROFILE = 'profile-1';

// The schema under test is the existing one plus the proposed migration, so a failure
// here is a real incompatibility rather than a difference in test fixtures.
function database() {
  const base = localD1(SCHEMA);
  base.raw.exec(fs.readFileSync(MIGRATION, 'utf8'));
  base.raw.prepare('INSERT INTO owners(id,github_id) VALUES (?,?)').run(OWNER, 1);
  base.raw.prepare('INSERT INTO profiles(owner_id,id,label,status,created_at) VALUES (?,?,?,?,?)').run(OWNER, PROFILE, 'Primary', 'verified', 1);
  return base;
}

const accountsPayload = [
  { id: 'a1', name: 'Alpha', currency: 'USD', demo: false, balance: 1000, equity: 1010, gain: 10, drawdown: 2, deposits: 500, profitFactor: 1.4, server: { name: 'Broker-Live' }, firstTradeDate: '01/05/2024', lastUpdateDate: '11/22/2025' },
  { id: 'a2', name: 'Beta', currency: 'USD', demo: true, balance: 2000, equity: 1990, gain: -10, drawdown: 5, deposits: 800, profitFactor: 0.9, server: { name: 'Broker-Demo' }, firstTradeDate: '02/05/2024', lastUpdateDate: '11/21/2025' },
  { id: 'a3', name: 'Gamma', currency: 'EUR', demo: false, balance: 3000, equity: 3000, gain: 0, drawdown: 0, deposits: 300, profitFactor: 1, server: { name: 'Broker-Live' }, firstTradeDate: '03/05/2024', lastUpdateDate: '11/20/2025' }
];
const allDaily = Array.from({ length: 365 }, (_, index) => ({ date: new Date(Date.UTC(2025, 0, 1) + index * 86400000).toISOString().slice(0, 10), value: 1000 + index }));
const historyFor = (id) => Array.from({ length: 13 }, (_, index) => ({ id: `${id}-t${index}`, symbol: 'EURUSD', action: 'Buy', volume: 0.1, openTime: '11/20/2025 10:00', closeTime: '11/20/2025 12:00', profit: index }));
const ordersFor = (id) => Array.from({ length: 9 }, (_, index) => ({ id: `${id}-o${index}`, symbol: 'GBPUSD', action: 'Sell', volume: 0.2, openPrice: 1.27, sl: 1.28, tp: 1.25 }));

// A provider stand-in that answers only documented endpoints, honours the daily window
// the client asks for, and records every call so behaviour and cost are both assertable.
function provider(options = {}) {
  const calls = [];
  const state = { loginAttempts: 0, historyFails: new Set(options.historyFails ?? []) };
  const fetchImpl = async (url) => {
    const parsed = new URL(String(url));
    const endpoint = parsed.pathname.split('/').pop();
    calls.push(endpoint);
    assert.match(String(url), /^https:\/\/www\.myfxbook\.com\/api\//, 'no request may leave the documented provider base');
    if (endpoint === 'login.json') {
      state.loginAttempts += 1;
      if (options.rateLimitedLogin && state.loginAttempts === 1) return new Response('too many', { status: 429 });
      if (options.loginFails) return Response.json({ error: true, message: 'Wrong email/password' });
      return Response.json({ error: false, session: 'session-token-value' });
    }
    if (endpoint === 'logout.json') return Response.json({ error: false });
    if (endpoint === 'get-my-accounts.json') return Response.json({ error: false, accounts: accountsPayload });
    const id = parsed.searchParams.get('id');
    if (endpoint === 'get-open-trades.json') return Response.json({ error: false, openTrades: [] });
    if (endpoint === 'get-open-orders.json') return Response.json({ error: false, openOrders: ordersFor(id) });
    if (endpoint === 'get-history.json') {
      if (state.historyFails.has(id)) return Response.json({ error: true, message: 'Invalid account' });
      return Response.json({ error: false, history: historyFor(id) });
    }
    if (endpoint === 'get-data-daily.json') {
      const start = parsed.searchParams.get('start');
      return Response.json({ error: false, dataDaily: allDaily.filter((row) => row.date >= start) });
    }
    throw new Error('unexpected endpoint ' + endpoint);
  };
  return { fetchImpl, calls, state, get loginAttempts() { return state.loginAttempts; } };
}

const now = Date.UTC(2025, 10, 22, 12, 0, 0);
const SIX_HOURS = 6 * 3600 * 1000;
const sync = (db, fake, extra = {}) => runSync(db, {
  ownerId: OWNER, profileId: PROFILE, email: 'owner@example.com', password: 'secret-value', now,
  fetchImpl: fake.fetchImpl, retryDelay: async () => {}, ...extra
});
const count = (db, sql, ...params) => db.raw.prepare(sql).get(...params).n;

test('every account is reached within three runs, one atomic batch per account, then routine covers all three', async () => {
  const db = database();
  const fake = provider();
  const runs = [];
  for (let index = 0; index < 4; index += 1) runs.push(await sync(db, fake, { now: now + index * SIX_HOURS }));

  // A deep sweep is 28 statements and a routine refresh 11, so the 40-statement guard
  // allows one deep account plus a routine one, or all three routine. Three deep sweeps
  // in one invocation is not achievable and is not pretended here.
  assert.deepEqual(runs[0].accounts.map((entry) => entry.mode), ['deep', 'routine']);
  assert.equal(runs[1].accounts[0].mode, 'deep');
  assert.equal(runs[2].accounts[0].mode, 'deep');
  assert.deepEqual(runs.slice(0, 3).map((run) => run.accounts[0].providerAccountId), ['a1', 'a2', 'a3'], 'the sweep backlog advances instead of restarting');

  assert.equal(count(db, 'SELECT count(*) n FROM account_snapshots'), 3);
  assert.equal(count(db, 'SELECT count(*) n FROM account_daily'), 3 * 365, 'each account keeps its full daily series');
  assert.equal(count(db, 'SELECT count(*) n FROM account_history'), 3 * 13);
  assert.equal(count(db, 'SELECT count(*) n FROM open_order_book'), 3 * 9);
  assert.equal(count(db, 'SELECT count(*) n FROM open_positions'), 0, 'an empty collection writes no rows');
  assert.equal(count(db, 'SELECT count(*) n FROM sync_state'), 3);


  const fourth = runs[3];
  assert.equal(fourth.outcome, 'ok');
  assert.equal(fourth.accounts.length, 3, 'once every sweep is current, all three refresh in one invocation');
  assert.equal(fourth.accounts.every((entry) => entry.mode === 'routine'), true);
  assert.equal(fourth.providerCalls, 15, 'login, account list, four reads per account, logout');
  assert.ok(fourth.statements <= MAX_STATEMENTS, `routine used ${fourth.statements} of ${MAX_STATEMENTS}`);
  assert.equal(count(db, 'SELECT count(*) n FROM account_daily'), 3 * 365, 'routine rows upsert rather than duplicate');
  // One row per account processed, keyed (run, account), so a run is never missing from
  // the record even when only some of its accounts committed or fitted the budget.
  const processedRows = runs.reduce((sum, run) => sum + run.accounts.length, 0);
  assert.equal(count(db, 'SELECT count(*) n FROM sync_runs'), processedRows, 'exactly one run row per account processed');
  assert.equal(count(db, 'SELECT count(DISTINCT id) n FROM sync_runs'), 4, 'four invocations, four run ids');
  assert.equal(fake.calls.filter((name) => name === 'logout.json').length, 4, 'every invocation logs out exactly once');
  db.close();
});

test('the watermark commits with the data it certifies, and only advances on committed rows', async () => {
  const db = database();
  const fake = provider();
  await sync(db, fake);
  const state = db.raw.prepare('SELECT provider_account_id, watermark_date, deep_swept_at FROM sync_state').all();
  assert.equal(state.length, 2, 'only the accounts whose batches committed have state');
  for (const row of state) assert.equal(row.watermark_date, '2025-12-31', 'watermark is the newest daily date committed');
  const swept = state.filter((row) => row.deep_swept_at > 0);
  assert.equal(swept.length, 1, 'only the account that was actually swept records a sweep, never the routine one');
  // The newest daily row in the table must agree with what the watermark claims.
  const newest = db.raw.prepare('SELECT max(trade_date) d FROM account_daily WHERE provider_account_id=?').get(state[0].provider_account_id);
  assert.equal(newest.d, state[0].watermark_date);
  db.close();
});

test('a rate-limited login is retried exactly once, then succeeds', async () => {
  const db = database();
  const fake = provider({ rateLimitedLogin: true });
  const telemetry = await sync(db, fake);
  assert.equal(telemetry.loginAttempts, 2);
  assert.equal(telemetry.retries, 1);
  assert.deepEqual(telemetry.retryCodes, ['login:429']);
  assert.notEqual(telemetry.outcome, 'failed');
  assert.ok(count(db, 'SELECT count(*) n FROM account_snapshots') >= 1, 'the retry actually bought data');
  db.close();
});

test('a login failure writes nothing and never claims a session it did not get', async () => {
  const db = database();
  const fake = provider({ loginFails: true });
  const telemetry = await sync(db, fake);
  assert.equal(telemetry.outcome, 'failed');
  assert.equal(telemetry.error, 'provider-login-failed');
  assert.equal(telemetry.loginAttempts, 1, 'a credential rejection is not retried');
  assert.equal(count(db, 'SELECT count(*) n FROM account_snapshots'), 0);
  assert.equal(count(db, 'SELECT count(*) n FROM sync_state'), 0);
  assert.equal(fake.calls.includes('logout.json'), false, 'no session means nothing to revoke');
  db.close();
});

test('one failing account stays visibly failed while the others commit, and logout still runs', async () => {
  const db = database();
  const fake = provider({ historyFails: ['a1'] });
  const telemetry = await sync(db, fake);
  assert.equal(telemetry.outcome, 'partial');
  assert.deepEqual(telemetry.failed.map((entry) => entry.providerAccountId), ['a1']);
  assert.equal(count(db, 'SELECT count(*) n FROM sync_state WHERE provider_account_id=?', 'a1'), 0, 'a failed account keeps no watermark');
  assert.equal(count(db, 'SELECT count(*) n FROM account_snapshots WHERE provider_account_id=?', 'a1'), 0, 'and no partial summary');
  assert.equal(count(db, 'SELECT count(*) n FROM account_snapshots WHERE provider_account_id=?', 'a2'), 1, 'the healthy account is untouched by the failure');
  assert.equal(count(db, "SELECT count(*) n FROM audit_events WHERE action='sync-account-failed'"), 1);
  assert.equal(telemetry.logout.ok, true);
  db.close();
});

test('a D1 batch failure rolls the whole account back and reports no partial success', async () => {
  const db = database();
  const fake = provider();
  const realBatch = db.batch.bind(db);
  let injected = false;
  db.batch = async (statements) => {
    if (!injected) { injected = true; throw new Error('injected-batch-failure'); }
    return realBatch(statements);
  };
  const telemetry = await sync(db, fake);
  assert.equal(telemetry.outcome, 'partial');
  assert.ok(telemetry.failed.length >= 1);
  const rolledBack = telemetry.failed[0].providerAccountId;
  assert.equal(count(db, 'SELECT count(*) n FROM account_snapshots WHERE provider_account_id=?', rolledBack), 0);
  assert.equal(count(db, 'SELECT count(*) n FROM account_daily WHERE provider_account_id=?', rolledBack), 0);
  assert.equal(count(db, 'SELECT count(*) n FROM sync_state WHERE provider_account_id=?', rolledBack), 0, 'no watermark without data');
  assert.equal(telemetry.logout.ok, true, 'logout runs even when the database fails');
  db.close();
});

test('repeating a run neither duplicates rows nor rewrites history it already holds', async () => {
  const db = database();
  const fake = provider();
  await sync(db, fake);
  await sync(db, fake, { now: now + SIX_HOURS });
  await sync(db, fake, { now: now + 2 * SIX_HOURS });
  const before = count(db, 'SELECT count(*) n FROM account_history');
  const fourth = await sync(db, fake, { now: now + 3 * SIX_HOURS });
  assert.equal(count(db, 'SELECT count(*) n FROM account_history'), before, 'upsert, not append');
  const rewritten = fourth.accounts.reduce((sum, entry) => sum + entry.counts.newHistory, 0);
  assert.equal(rewritten, 0, 'a routine run writes no already-known history row');
  assert.ok(fourth.statements <= MAX_STATEMENTS);
  db.close();
});

test('collection overflow defers whole categories instead of truncating them', () => {
  const history = Array.from({ length: 50 }, (_, index) => ({ tradeId: 'h' + index }));
  const daily = Array.from({ length: 365 }, (_, index) => ({ date: 'd' + index }));
  const trades = Array.from({ length: 40 }, (_, index) => ({ id: 'p' + index }));
  const orders = Array.from({ length: 44 }, (_, index) => ({ id: 'o' + index }));
  const plan = planStatements({ history, daily, trades, orders, base: 7, limit: 20 });
  assert.ok(plan.statements <= 20);
  assert.ok(plan.deferred.length > 0, 'the ceiling is reported, not hidden');
  // A deferred category is emptied wholesale; it is never quietly shortened.
  for (const [kind, source] of [['orders', orders], ['trades', trades], ['daily', daily], ['history', history]]) {
    const kept = plan.data[kind].length;
    assert.ok(kept === 0 || kept === source.length, `${kind} was truncated to ${kept}`);
  }
});

test('capacity follows the 100-parameter limit, counting the per-row run_id', () => {
  assert.equal(capacity('history'), 10);
  assert.equal(capacity('daily'), 20);
  // trades and orders bind 11 parameters per row, including run_id, so 9 rows fit.
  assert.equal(capacity('trades'), 9);
  assert.equal(capacity('orders'), 9);
});

test('the six-hour schedule is defined in code and armed nowhere', () => {
  assert.equal(SYNC_CRON, '0 */6 * * *');
  assert.equal(SYNC_INTERVAL_MINUTES, 360);
  assert.equal(DEEP_SWEEP_MS, 86400000);
  assert.equal(MAX_ACCOUNTS_PER_RUN, 3);
  const config = JSON.parse(fs.readFileSync('wrangler.myfxbook-staging.jsonc', 'utf8'));
  assert.equal(config.triggers, undefined, 'no Cron trigger may be declared while the schedule is unarmed');
  // An existing guard keeps this Worker free of schedules and logging, so arming must
  // never be a dormant handler hiding in the entry point: it is a config change plus a
  // deploy, and the status route reports the schedule as unarmed until that happens.
  const worker = fs.readFileSync('services/myfxbook/backend/worker.mjs', 'utf8');
  assert.equal(/scheduled\s*:/.test(worker), false, 'no dormant scheduled handler in the entry point');
  assert.equal(/console\./.test(worker), false, 'the staging Worker still logs nothing');
  assert.match(worker, /armed:false/, 'the status route reports the schedule as unarmed');
  assert.equal(SYNC_ARMED, false);
});

test('the sync routes require an owner session before touching the database', async () => {
  const worker = (await import('../services/myfxbook/backend/worker.mjs')).default;
  let touched = 0;
  const env = { ENVIRONMENT: 'staging', APP_ORIGIN: 'https://staging.invalid', MYFXBOOK_DB: { prepare() { touched += 1; throw new Error('forbidden'); } } };
  for (const path of ['/api/sync', '/api/sync/status']) {
    const response = await worker.fetch(new Request('https://staging.invalid' + path, { method: path === '/api/sync' ? 'POST' : 'GET' }), env);
    assert.equal(response.status, 401, path);
  }
  assert.equal(touched, 0, 'an unauthenticated sync never reaches the database');
});
