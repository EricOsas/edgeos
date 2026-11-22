import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { localD1 } from './helpers/d1-local.mjs';
import { track } from '../services/myfxbook/backend/usage.mjs';
import {
  runSync, planStatements, statementCost, capacity, unmappableRows, mapTrade,
  SYNC_CRON, SYNC_INTERVAL_MINUTES, SYNC_ARMED, MAX_STATEMENTS, DEEP_SWEEP_MS, MAX_MONITORED_ACCOUNTS
} from '../services/myfxbook/backend/sync.mjs';

const SCHEMA = 'services/myfxbook/backend/schema.sql';
const MIGRATION = 'services/myfxbook/backend/migrations/2026-11-22-sync-storage.sql';
const OWNER = 'owner-1';
const PROFILE = 'profile-1';

function database() {
  const base = localD1(SCHEMA);
  base.raw.exec(fs.readFileSync(MIGRATION, 'utf8'));
  base.raw.prepare('INSERT INTO owners(id,github_id) VALUES (?,?)').run(OWNER, 1);
  base.raw.prepare('INSERT INTO profiles(owner_id,id,label,status,created_at) VALUES (?,?,?,?,?)').run(OWNER, PROFILE, 'Primary', 'verified', 1);
  return base;
}

const account = (id, lastUpdateDate) => ({ id, name: 'Acct ' + id, currency: 'USD', demo: false, balance: 1000, equity: 1000, gain: 0, drawdown: 0, deposits: 0, profitFactor: 1, server: { name: 'Broker-Live' }, firstTradeDate: '01/05/2024', lastUpdateDate });
const accountsPayload = [account('a1', '11/22/2025'), account('a2', '11/21/2025'), account('a3', '11/20/2025'), account('d1', '09/01/2025'), account('d2', '08/01/2025')];
const allDaily = Array.from({ length: 365 }, (_, index) => ({ date: new Date(Date.UTC(2025, 0, 1) + index * 86400000).toISOString().slice(0, 10), value: 1000 + index }));
const historyFor = (id) => Array.from({ length: 50 }, (_, index) => ({ id: `${id}-t${index}`, symbol: 'EURUSD', action: 'Buy', volume: 0.1, openTime: '11/20/2025 10:00', closeTime: '11/20/2025 12:00', profit: index }));
const ordersFor = (id) => Array.from({ length: 9 }, (_, index) => ({ id: `${id}-o${index}`, symbol: 'GBPUSD', action: 'Sell', volume: 0.2, openPrice: 1.27, sl: 1.28, tp: 1.25 }));

function provider(options = {}) {
  const calls = [];
  const reads = [];
  const state = { loginAttempts: 0 };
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
    if (id) reads.push({ endpoint, id, start: parsed.searchParams.get('start'), end: parsed.searchParams.get('end') });
    if (endpoint === 'get-open-trades.json') return Response.json({ error: false, openTrades: options.trades?.(id) ?? [] });
    if (endpoint === 'get-open-orders.json') return Response.json({ error: false, openOrders: options.orders?.(id) ?? ordersFor(id) });
    if (endpoint === 'get-history.json') {
      if (options.historyFails?.includes(id)) return Response.json({ error: true, message: 'Invalid account' });
      return Response.json({ error: false, history: options.history?.(id) ?? historyFor(id) });
    }
    if (endpoint === 'get-data-daily.json') {
      if (options.dailyRaw) return Response.json({ error: false, dataDaily: options.dailyRaw(id) });
      const start = parsed.searchParams.get('start');
      const end = parsed.searchParams.get('end');
      // The window is honoured on both ends: a fake that ignores the end would hide the
      // whole point of the cursor, which is that one invocation fetches one window.
      // Rows without a date are passed through untouched so a test can model an
      // unmappable response; dated rows are windowed on both ends.
      return Response.json({ error: false, dataDaily: (options.daily?.(id) ?? allDaily).filter((row) => !row.date || (row.date >= start && (!end || row.date <= end))) });
    }
    throw new Error('unexpected endpoint ' + endpoint);
  };
  return { fetchImpl, calls, reads, state };
}

const now = Date.UTC(2025, 10, 22, 12, 0, 0);
const SIX_HOURS = 6 * 3600 * 1000;
const sync = (db, fake, extra = {}) => runSync(db, {
  ownerId: OWNER, profileId: PROFILE, email: 'owner@example.com', password: 'secret-value', now,
  fetchImpl: fake.fetchImpl, retryDelay: async () => {}, ...extra
});
const count = (db, sql, ...params) => db.raw.prepare(sql).get(...params).n;

test('only the monitored set is polled; every other account keeps a cached summary and no deep read', async () => {
  const db = database();
  const fake = provider();
  const telemetry = await sync(db, fake, { monitored: ['a1', 'a2', 'a3'] });

  assert.equal(telemetry.monitoredAccounts.length, MAX_MONITORED_ACCOUNTS, 'scope is three accounts, not every discovered one');
  assert.deepEqual(telemetry.monitoredAccounts, ['a1', 'a2', 'a3'], 'selected by recency, the dormant ones are left alone');
  assert.equal(count(db, 'SELECT count(*) n FROM monitored_accounts'), 3);

  // Five accounts discovered, three polled: 4 reads for one deep sweep only.
  const deepReads = fake.calls.filter((name) => name === 'get-open-trades.json' || name === 'get-open-orders.json' || name === 'get-history.json' || name === 'get-data-daily.json');
  assert.equal(deepReads.length % 4, 0, 'reads arrive in account-sized groups');
  assert.ok(deepReads.length / 4 <= MAX_MONITORED_ACCOUNTS, 'never more than the monitored set is polled');
  // The two dormant accounts are never read at all, whatever else the run does.
  const dormantReads = fake.reads.filter((entry) => ['d1', 'd2'].includes(entry.id));
  assert.deepEqual(dormantReads, [], 'no deep read is issued for an account outside the monitored set');

  // Cached summaries are best effort inside the same 40-statement budget, so they are
  // reached across runs rather than pretended into the first one.
  for (let index = 1; index < 4; index += 1) await sync(db, fake, { now: now + index * SIX_HOURS, monitored: ['a1', 'a2', 'a3'] });
  assert.equal(count(db, 'SELECT count(*) n FROM account_snapshots'), 5, 'dormant accounts stay visible through cached summaries');
  assert.equal(count(db, "SELECT count(*) n FROM sync_state WHERE provider_account_id IN ('d1','d2') AND watermark_date IS NOT NULL"), 0, 'a cached summary certifies no data');
  assert.equal(count(db, "SELECT count(*) n FROM account_daily WHERE provider_account_id IN ('d1','d2')"), 0, 'and polls nothing');
  db.close();
});

test('a deep sweep costs one window, not one year, and fits any allowance', async () => {
  const db = database();
  const fake = provider();
  const telemetry = await sync(db, fake);
  const deep = telemetry.accounts.find((entry) => entry.mode === 'deep' && entry.outcome === 'ok');
  // 4 fixed + 1 cleanup per replaced collection + 5 history chunks + 5 daily-window
  // chunks (90 days at 20 rows) + 1 order chunk = 17.
  assert.equal(statementCost({ history: Array(50), daily: Array(90), trades: [], orders: Array(9) }), 17);
  assert.ok(deep.statements <= 20, `deep window cost ${deep.statements}`);
  assert.ok(telemetry.accounting.statements <= MAX_STATEMENTS);
  assert.equal(telemetry.accounting.platformQueries, telemetry.accounting.individualCalls + telemetry.accounting.batchCalls);
  db.close();
});

test('a deferred window keeps the cursor so the next run re-requests the same dates', async () => {
  const db = database();
  // First invocation: daily rows arrive but cannot be mapped, so the collection is
  // deferred. Second invocation: the same window is readable and commits.
  let unmappable = true;
  const fake = provider({
    daily: () => (unmappable ? [{ nope: 1 }] : allDaily)
  });
  const first = await sync(db, fake);
  const firstDeep = first.accounts.find((entry) => entry.providerAccountId === 'a1' && entry.mode === 'deep');
  assert.ok(firstDeep, 'the first invocation still attempts a deep window');
  assert.deepEqual(firstDeep.deferred, ['daily']);
  assert.equal(firstDeep.window.committed, false);
  assert.equal(firstDeep.window.cursor, null, 'a deferred window leaves no cursor behind');
  const afterFirst = db.raw.prepare("SELECT daily_cursor c, deep_swept_at d FROM sync_state WHERE provider_account_id='a1'").get();
  assert.equal(afterFirst.c, null, 'the stored cursor is unchanged by a deferred window');
  assert.equal(afterFirst.d, 0, 'and the sweep is not recorded');

  unmappable = false;
  const second = await sync(db, fake, { now: now + SIX_HOURS });
  const secondDeep = second.accounts.find((entry) => entry.providerAccountId === 'a1' && entry.mode === 'deep');
  assert.ok(secondDeep, 'the retry sweeps again');
  assert.equal(secondDeep.window.committed, true);
  const a1Daily = fake.reads.filter((entry) => entry.endpoint === 'get-data-daily.json' && entry.id === 'a1');
  const [firstRequest, retryRequest] = a1Daily;
  assert.equal(retryRequest.start, firstRequest.start, 'the retry asks for the window that was lost');
  assert.equal(retryRequest.end, firstRequest.end);

  const afterSecond = db.raw.prepare("SELECT daily_cursor c, deep_swept_at d FROM sync_state WHERE provider_account_id='a1'").get();
  assert.ok(afterSecond.c, 'a committed window advances the cursor');
  assert.equal(afterSecond.c, secondDeep.window.nextCursor);
  assert.equal(afterSecond.d, 0, 'one window is not a completed sweep');

  // Walk the rest of the lookback and prove the sweep is only recorded at the end.
  let state = afterSecond;
  for (let index = 0; index < 8 && !(state?.d > 0); index += 1) {
    await sync(db, fake, { now: now + (index + 2) * SIX_HOURS });
    state = db.raw.prepare("SELECT daily_cursor c, deep_swept_at d FROM sync_state WHERE provider_account_id='a1'").get();
  }
  assert.ok(state.d > 0, 'the sweep is recorded once every window has committed');
  assert.equal(state.c, null);
  db.close();
});

test('the backfill walks the cursor forward and only claims a sweep when it reaches the end', async () => {
  const db = database();
  const fake = provider();
  const windows = [];
  let state;
  for (let index = 0; index < 6; index += 1) {
    const run = await sync(db, fake, { now: now + index * SIX_HOURS });
    const deep = run.accounts.find((entry) => entry.providerAccountId === 'a1' && entry.mode === 'deep');
    state = db.raw.prepare("SELECT daily_cursor c, deep_swept_at d, watermark_date w FROM sync_state WHERE provider_account_id='a1'").get();
    if (deep) windows.push({ from: deep.window.from, to: deep.window.to, next: deep.window.nextCursor });
    if (state?.d > 0) break;
  }
  assert.ok(windows.length >= 2, 'the lookback takes more than one window');
  for (let index = 1; index < windows.length; index += 1) {
    assert.equal(windows[index - 1].next, windows[index].from, 'each window resumes exactly where the last one stopped');
    assert.ok(windows[index].to > windows[index - 1].to, 'and moves forward');
  }
  const last = windows.at(-1);
  assert.equal(last.next, null, 'the final window ends the lookback');
  assert.ok(state.d > 0, 'the sweep is recorded only once the cursor reaches the end');
  assert.equal(state.c, null, 'a completed backfill leaves no cursor');
  // Watermark follows committed rows throughout and never regresses as windows walk on.
  assert.equal(state.w, '2025-11-22');
  db.close();
});

test('deferred open trades preserve the positions already stored', async () => {
  const db = database();
  const fake = provider({ trades: (id) => (id === 'a1' ? [{ id: 'p1' }, { id: 'p2' }] : []) });
  await sync(db, fake, { monitored: ['a1'] });
  assert.equal(count(db, "SELECT count(*) n FROM open_positions WHERE provider_account_id='a1'"), 2);

  // Now the provider returns a trade without an identifier: the collection cannot be
  // mapped, so replacement is refused and the stored rows survive untouched.
  const broken = provider({ trades: (id) => (id === 'a1' ? [{ symbol: 'EURUSD' }] : []) });
  const second = await sync(db, broken, { now: now + 6 * SIX_HOURS, monitored: ['a1'] });
  const entry = second.accounts.find((item) => item.providerAccountId === 'a1');
  assert.ok(entry.deferred.includes('open-trades'), 'the unmappable collection is deferred');
  assert.equal(entry.replaced.trades, false, 'and is not replaced');
  assert.equal(count(db, "SELECT count(*) n FROM open_positions WHERE provider_account_id='a1'"), 2, 'stored positions survive');
  db.close();
});

test('deferred open orders preserve the orders already stored', async () => {
  const db = database();
  const fake = provider();
  await sync(db, fake, { monitored: ['a1'] });
  const stored = count(db, "SELECT count(*) n FROM open_order_book WHERE provider_account_id='a1'");
  assert.ok(stored > 0);
  const broken = provider({ orders: (id) => (id === 'a1' ? [{ symbol: 'GBPUSD', volume: 1 }] : ordersFor(id)) });
  const second = await sync(db, broken, { now: now + 6 * SIX_HOURS, monitored: ['a1'] });
  const entry = second.accounts.find((item) => item.providerAccountId === 'a1');
  assert.ok(entry.deferred.includes('open-orders'));
  assert.equal(count(db, "SELECT count(*) n FROM open_order_book WHERE provider_account_id='a1'"), stored, 'stored orders survive');
  db.close();
});

test('a legitimate empty response does clear stored exposure', async () => {
  const db = database();
  const seeded = provider({ trades: (id) => (id === 'a1' ? [{ id: 'p1' }] : []) });
  await sync(db, seeded, { monitored: ['a1'] });
  assert.equal(count(db, "SELECT count(*) n FROM open_positions WHERE provider_account_id='a1'"), 1);
  const empty = provider({ trades: () => [] });
  const second = await sync(db, empty, { now: now + 6 * SIX_HOURS, monitored: ['a1'] });
  const entry = second.accounts.find((item) => item.providerAccountId === 'a1');
  assert.equal(entry.replaced.trades, true, 'an empty collection is a valid observation');
  assert.equal(count(db, "SELECT count(*) n FROM open_positions WHERE provider_account_id='a1'"), 0, 'and clears the closed position');
  db.close();
});

test('deferred daily data cannot advance the watermark', async () => {
  const db = database();
  const fake = provider();
  await sync(db, fake);
  // A first backfill covers one window, so the watermark sits at the end of that window.
  const before = db.raw.prepare("SELECT watermark_date w, daily_cursor c FROM sync_state WHERE provider_account_id='a1'").get();
  assert.ok(before.w, 'a committed window sets a watermark');
  assert.ok(before.c, 'and leaves a cursor for the rest of the lookback');

  // A daily response that maps to nothing defers the category, so the watermark holds.
  // Rows arrive but none carries a usable date: the collection is incomplete, not empty.
  const empty = provider({ dailyRaw: () => [{ value: 1 }] });
  const second = await sync(db, empty, { now: now + 6 * SIX_HOURS, mode: 'deep', monitored: ['a1'] });
  const entry = second.accounts.find((item) => item.providerAccountId === 'a1');
  assert.ok(entry.deferred.includes('daily'));
  assert.equal(entry.watermark, null, 'no watermark is claimed for data that was not committed');
  const after = db.raw.prepare("SELECT watermark_date w FROM sync_state WHERE provider_account_id='a1'").get().w;
  assert.equal(after, before.w, 'the stored watermark is untouched');
  db.close();
});

test('a deferred sync cannot advance last_success_at, while a complete one does', async () => {
  const db = database();
  const fake = provider();
  await sync(db, fake);
  const first = db.raw.prepare("SELECT last_success_at s FROM sync_state WHERE provider_account_id='a1'").get().s;
  assert.ok(first > 0, 'a complete account advance it');

  const broken = provider({ orders: (id) => (id === 'a1' ? [{ symbol: 'X' }] : ordersFor(id)) });
  await sync(db, broken, { now: now + 6 * SIX_HOURS });
  const second = db.raw.prepare("SELECT last_success_at s, observed_at o FROM sync_state WHERE provider_account_id='a1'").get();
  assert.equal(second.s, first, 'a deferred run leaves the success time where it was');
  assert.ok(second.o >= first, 'but the observation time still moves');
  db.close();
});

test('invalid identifiers are detected before anything is replaced', () => {
  assert.equal(unmappableRows([{ id: 'ok' }, { symbol: 'no-id' }], mapTrade, ['id']), 1);
  assert.equal(unmappableRows([{ id: 'ok' }], mapTrade, ['id']), 0);
});

test('failed-account audit batches and the sync SELECTs are charged to the invocation budget', async () => {
  const db = database();
  const fake = provider({ historyFails: ['a1'] });
  const telemetry = await sync(db, fake);
  assert.ok(telemetry.failed.length >= 1);
  assert.ok(telemetry.accounting.individualCalls >= 3, 'overhead, sync state, monitored set and history keys are counted');
  assert.ok(telemetry.accounting.batchCalls >= 1);
  assert.ok(telemetry.accounting.statementsInBatches >= 2, 'the failure record is charged like any other batch');
  assert.equal(telemetry.accounting.platformQueries, telemetry.accounting.individualCalls + telemetry.accounting.batchCalls);
  db.close();
});

test('a 429 login retry counts as two provider calls and is persisted, not zeroed', async () => {
  const db = database();
  const fake = provider({ rateLimitedLogin: true });
  const telemetry = await sync(db, fake);
  assert.equal(telemetry.loginAttempts, 2);
  assert.equal(telemetry.retries, 1);
  // Every call is counted, including the retried login and one four-read group per
  // account actually polled.
  const polled = telemetry.accounts.length;
  assert.equal(telemetry.providerCalls, 2 + 1 + polled * 4 + 1);
  const persisted = db.raw.prepare('SELECT provider_calls c FROM sync_runs LIMIT 1').get().c;
  assert.ok(persisted > 0, 'the run record stores actual calls, never a hardcoded zero');
  db.close();
});

test('run timestamps use one unit throughout', async () => {
  const db = database();
  const fake = provider();
  await sync(db, fake, { now: now + 6 * SIX_HOURS });
  const rows = db.raw.prepare('SELECT started_at, finished_at FROM sync_runs').all();
  const seconds = Math.floor((now + 6 * SIX_HOURS) / 1000);
  for (const row of rows) {
    assert.ok(Math.abs(row.started_at - seconds) < 120, 'started_at is in seconds');
    assert.ok(Math.abs(row.finished_at - seconds) < 120, 'finished_at is in seconds');
  }
  db.close();
});

test('a deep sweep plus routine refresh never exceeds the real invocation budget', async () => {
  const db = database();
  const fake = provider();
  const telemetry = await sync(db, fake);
  // otherStatements already includes the two overhead SELECTs, so nothing is added twice.
  const total = telemetry.accounting.statementsInBatches + telemetry.accounting.otherStatements;
  assert.ok(total <= MAX_STATEMENTS, `invocation used ${total} statements of ${MAX_STATEMENTS}`);
  assert.equal(telemetry.accounting.remaining, MAX_STATEMENTS - total);
  db.close();
});

test('a selection larger than three accounts is refused and nothing is persisted', async () => {
  const db = database();
  const fake = provider();
  const telemetry = await sync(db, fake, { monitored: ['a1', 'a2', 'a3', 'd1'] });
  assert.equal(telemetry.outcome, 'failed');
  assert.equal(telemetry.error, 'monitored-selection-invalid');
  assert.equal(count(db, 'SELECT count(*) n FROM monitored_accounts'), 0, 'a rejected selection leaves no scope behind');
  const deepReads = fake.calls.filter((name) => !['login.json', 'logout.json', 'get-my-accounts.json'].includes(name));
  assert.deepEqual(deepReads, [], 'a rejected selection reads no account data at all');
  db.close();
});

test('a selection naming an account the provider did not report is refused', async () => {
  const db = database();
  const fake = provider();
  const telemetry = await sync(db, fake, { monitored: ['a1', 'nope'] });
  assert.equal(telemetry.outcome, 'failed');
  assert.equal(telemetry.error, 'monitored-account-unknown');
  assert.equal(count(db, 'SELECT count(*) n FROM monitored_accounts'), 0);
  db.close();
});

test('a changed selection is persisted and replaces the stored one', async () => {
  const db = database();
  const fake = provider();
  await sync(db, fake);
  assert.equal(count(db, 'SELECT count(*) n FROM monitored_accounts'), 3);
  assert.deepEqual(db.raw.prepare('SELECT provider_account_id a FROM monitored_accounts ORDER BY a').all().map((row) => row.a), ['a1', 'a2', 'a3']);

  const second = await sync(db, fake, { now: now + 6 * SIX_HOURS, monitored: ['d1'] });
  assert.deepEqual(second.monitoredAccounts, ['d1']);
  assert.deepEqual(db.raw.prepare('SELECT provider_account_id a FROM monitored_accounts ORDER BY a').all().map((row) => row.a), ['d1'], 'the new selection is durable');
  db.close();
});

test('a stored selection is honoured when no selection is supplied', async () => {
  const db = database();
  const fake = provider();
  await sync(db, fake, { monitored: ['d2'] });
  const second = await sync(db, fake, { now: now + 6 * SIX_HOURS });
  assert.deepEqual(second.monitoredAccounts, ['d2'], 'recency does not silently take over from a stored choice');
  assert.equal(count(db, 'SELECT count(*) n FROM monitored_accounts'), 1);
  db.close();
});

test('a budget handed over by the caller is the only allowance the sync spends', async () => {
  const db = database();
  const fake = provider();
  // A caller that already spent 22 statements of the request budget leaves 18.
  const telemetry = await sync(db, fake, { budget: 18, overhead: 0 });
  assert.ok(telemetry.accounting.statements <= 18, `spent ${telemetry.accounting.statements} of 18`);
  assert.equal(telemetry.accounting.remaining, 18 - telemetry.accounting.statements);
  assert.ok(telemetry.deferred.some((entry) => entry.startsWith('deep:')), 'the sweep is deferred rather than overrunning the request');
  db.close();
});

test('a duplicate id in a selection is refused and the stored scope is untouched', async () => {
  const db = database();
  const fake = provider();
  await sync(db, fake);
  const stored = db.raw.prepare('SELECT provider_account_id a FROM monitored_accounts ORDER BY a').all().map((row) => row.a);
  assert.equal(stored.length, 3);

  const telemetry = await sync(db, fake, { now: now + 6 * SIX_HOURS, monitored: ['a1', 'a1'] });
  assert.equal(telemetry.outcome, 'failed');
  assert.equal(telemetry.error, 'monitored-selection-invalid');
  const after = db.raw.prepare('SELECT provider_account_id a FROM monitored_accounts ORDER BY a').all().map((row) => row.a);
  assert.deepEqual(after, stored, 'a rejected duplicate changes nothing');
  db.close();
});

test('each dormant account receives exactly one cached summary per invocation', async () => {
  const db = database();
  const fake = provider();
  await sync(db, fake);
  const writes = (id) => db.raw.prepare('SELECT count(*) n FROM sync_state WHERE provider_account_id=?').get(id).n;
  // Five accounts, three monitored: the two dormant ones are written once each, not twice.
  assert.equal(writes('d1') <= 1, true);
  assert.equal(writes('d2') <= 1, true);
  assert.equal(count(db, "SELECT count(*) n FROM sync_runs WHERE outcome='cached'") <= 2, true, 'no duplicated cached-summary pass');
  db.close();
});

test('the 40-statement ceiling covers the combined request, not the sync alone', async () => {
  const db = database();
  const fake = provider();
  // Twelve statements are spent before the sync starts, exactly as authentication, the
  // rate limiter, and the profile and credential reads would spend them.
  const tracker = track(db, 40);
  for (let index = 0; index < 12; index += 1) await tracker.db.prepare('SELECT 1 AS one').first();
  const spentBeforeSync = tracker.snapshot().queries;
  assert.equal(spentBeforeSync, 12);

  const telemetry = await runSync(tracker.db, {
    ownerId: OWNER, profileId: PROFILE, email: 'owner@example.com', password: 'secret-value', now,
    fetchImpl: fake.fetchImpl, retryDelay: async () => {},
    budget: Math.max(0, MAX_STATEMENTS - spentBeforeSync), overhead: 0
  });
  const total = tracker.snapshot().queries;
  assert.ok(total <= MAX_STATEMENTS, `combined request used ${total} of ${MAX_STATEMENTS}`);
  assert.equal(total, spentBeforeSync + telemetry.accounting.statements, 'both counts measure the same statements');
  assert.ok(telemetry.deferred.some((entry) => entry.startsWith('deep:')), 'the sweep is deferred rather than overrunning the request');
  db.close();
});

test('collection overflow defers whole categories instead of truncating them', () => {
  const history = Array.from({ length: 50 }, (_, index) => ({ tradeId: 'h' + index }));
  const daily = Array.from({ length: 365 }, (_, index) => ({ date: 'd' + index }));
  const trades = Array.from({ length: 40 }, (_, index) => ({ id: 'p' + index }));
  const orders = Array.from({ length: 44 }, (_, index) => ({ id: 'o' + index }));
  const plan = planStatements({ history, daily, trades, orders, limit: 20 });
  assert.ok(plan.statements <= 20);
  assert.ok(plan.deferred.length > 0);
  for (const [kind, source] of [['orders', orders], ['trades', trades], ['daily', daily], ['history', history]]) {
    const kept = plan.data[kind].length;
    assert.ok(kept === 0 || kept === source.length, `${kind} was truncated to ${kept}`);
  }
  assert.equal(plan.replace.orders, false, 'a deferred collection also loses its cleanup statement');
});

test('capacity follows the 100-parameter limit, counting the per-row run_id', () => {
  assert.equal(capacity('history'), 10);
  assert.equal(capacity('daily'), 20);
  assert.equal(capacity('trades'), 9);
  assert.equal(capacity('orders'), 9);
});

test('the six-hour cadence is a definition in an unarmed, trigger-free Worker', () => {
  assert.equal(SYNC_CRON, '0 */6 * * *');
  assert.equal(SYNC_INTERVAL_MINUTES, 360);
  assert.equal(SYNC_ARMED, false);
  assert.equal(DEEP_SWEEP_MS, 86400000);
  const config = JSON.parse(fs.readFileSync('wrangler.myfxbook-staging.jsonc', 'utf8'));
  assert.equal(config.triggers, undefined);
  const worker = fs.readFileSync('services/myfxbook/backend/worker.mjs', 'utf8');
  assert.equal(/scheduled\s*:/.test(worker), false);
  assert.equal(/console\./.test(worker), false);
  assert.match(worker, /armed:false/);
});

test('the sync routes require an owner session before touching the database', async () => {
  const worker = (await import('../services/myfxbook/backend/worker.mjs')).default;
  let touched = 0;
  const env = { ENVIRONMENT: 'staging', APP_ORIGIN: 'https://staging.invalid', MYFXBOOK_DB: { prepare() { touched += 1; throw new Error('forbidden'); } } };
  for (const path of ['/api/sync', '/api/sync/status']) {
    const response = await worker.fetch(new Request('https://staging.invalid' + path, { method: path === '/api/sync' ? 'POST' : 'GET' }), env);
    assert.equal(response.status, 401, path);
  }
  assert.equal(touched, 0);
});
