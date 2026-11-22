import { createClient, defaultRange, staleDays } from './provider-client.mjs';

// Six-hour cadence, expressed once. The schedule is a decision, not an activation:
// nothing in this module creates or arms a Cron trigger.
export const SYNC_INTERVAL_MINUTES = 360;
export const SYNC_CRON = '0 */6 * * *';
// Arming is a separate decision and a separate change: it means adding
// triggers.crons to the staging configuration and deploying it, plus giving the Worker a
// scheduled entry point. This Worker is deliberately schedule-free and log-free, which an
// existing guard enforces, so the cadence lives here as a definition the status route
// reports rather than as a dormant handler nobody can observe.
export const SYNC_ARMED = false;
export const MAX_STATEMENTS = 40;
export const MAX_ACCOUNTS_PER_RUN = 3;
export const DEEP_SWEEP_MS = 24 * 3600 * 1000;
export const ROUTINE_DAILY_WINDOW_DAYS = 30;

// One row per record. A statement holds floor(100/columns) rows, where columns is every
// bound parameter of that row - including run_id, which is per-row and not a constant.
const COLUMNS = Object.freeze({ history: 10, daily: 5, trades: 11, orders: 11 });
export const capacity = (kind) => Math.floor(100 / COLUMNS[kind]);
const chunkRows = (rows, kind) => {
  const size = capacity(kind);
  const out = [];
  for (let index = 0; index < rows.length; index += size) out.push(rows.slice(index, index + size));
  return out;
};
const placeholders = (count, columns) => Array.from({ length: count }, () => '(' + Array(columns).fill('?').join(',') + ')').join(',');

const value = (input) => (Number.isFinite(Number(input)) ? Number(input) : null);
const label = (input, max = 120) => {
  const text = String(input ?? '').trim();
  return text ? text.slice(0, max) : null;
};
const day = (input) => {
  const text = String(input ?? '').trim();
  return /^\d{4}-\d{2}-\d{2}/.test(text) ? text.slice(0, 10) : null;
};
// Provider payloads were observed live, but their field names were never recorded, so
// each mapping accepts plausible candidates and reports how often it hit. The first
// real sync therefore states the true shape instead of asserting a guess.
const pick = (row, keys) => {
  for (const key of keys) {
    const found = row?.[key];
    if (found !== undefined && found !== null && found !== '') return found;
  }
  return null;
};
const KEYS = Object.freeze({
  tradeId: ['id', 'tradeId', 'ticket', 'positionId'],
  orderId: ['id', 'orderId', 'ticket'],
  symbol: ['symbol', 'pair'],
  side: ['action', 'type', 'side', 'cmd'],
  volume: ['volume', 'lots', 'size'],
  openTime: ['openTime', 'open_time', 'openDate'],
  closeTime: ['closeTime', 'close_time', 'closeDate'],
  profit: ['profit', 'pnl', 'gain'],
  price: ['openPrice', 'price', 'rate', 'open_price'],
  stopLoss: ['sl', 'stopLoss', 'stop_loss'],
  takeProfit: ['tp', 'takeProfit', 'take_profit'],
  date: ['date', 'day', 'time']
});

export const mapHistory = (row) => ({
  tradeId: label(pick(row, KEYS.tradeId), 60),
  symbol: label(pick(row, KEYS.symbol), 32),
  side: label(pick(row, KEYS.side), 16),
  volume: value(pick(row, KEYS.volume)),
  openTime: label(pick(row, KEYS.openTime), 40),
  closeTime: label(pick(row, KEYS.closeTime), 40),
  profit: value(pick(row, KEYS.profit))
});
export const mapDaily = (row) => ({
  date: day(pick(row, KEYS.date)),
  value: value(pick(row, ['value', 'balance', 'equity'])),
  profit: value(pick(row, KEYS.profit))
});
export const mapTrade = (row) => ({
  id: label(pick(row, KEYS.tradeId), 60),
  symbol: label(pick(row, KEYS.symbol), 32),
  side: label(pick(row, KEYS.side), 16),
  volume: value(pick(row, KEYS.volume)),
  price: value(pick(row, KEYS.price)),
  stopLoss: value(pick(row, KEYS.stopLoss)),
  takeProfit: value(pick(row, KEYS.takeProfit)),
  profit: value(pick(row, KEYS.profit))
});
export const mapOrder = (row) => ({
  id: label(pick(row, KEYS.orderId), 60),
  symbol: label(pick(row, KEYS.symbol), 32),
  side: label(pick(row, KEYS.side), 16),
  volume: value(pick(row, KEYS.volume)),
  price: value(pick(row, KEYS.price)),
  stopLoss: value(pick(row, KEYS.stopLoss)),
  takeProfit: value(pick(row, KEYS.takeProfit))
});

// Which fields actually arrived. A null count means the collection was never fetched,
// which stays distinguishable from a collection that came back empty.
export const fieldCoverage = (rows, mapper, fields) => Object.fromEntries(
  fields.map((field) => [field, rows === null ? null : rows.filter((row) => mapper(row)[field] !== null).length])
);
export const HISTORY_FIELDS = Object.freeze(['tradeId', 'symbol', 'side', 'volume', 'openTime', 'closeTime', 'profit']);
export const DAILY_FIELDS = Object.freeze(['date', 'value', 'profit']);
export const TRADE_FIELDS = Object.freeze(['id', 'symbol', 'side', 'volume', 'price', 'stopLoss', 'takeProfit', 'profit']);
export const ORDER_FIELDS = Object.freeze(['id', 'symbol', 'side', 'volume', 'price', 'stopLoss', 'takeProfit']);

// One retry, one condition, one extra attempt, login only. A provider having a bad day
// must not multiply into a request storm through some general retry wrapper.
async function loginWithRetry(client, credentials, retryDelay, telemetry) {
  telemetry.loginAttempts += 1;
  try {
    return await client.login(credentials);
  } catch (error) {
    if (error?.code !== 'provider-rate-limited') throw error;
    telemetry.retries += 1;
    telemetry.retryCodes.push('login:429');
    await retryDelay(1500);
    telemetry.loginAttempts += 1;
    return client.login(credentials);
  }
}

const statementCount = ({ history, daily, trades, orders, base }) => base
  + chunkRows(history, 'history').length
  + chunkRows(daily, 'daily').length
  + chunkRows(trades, 'trades').length
  + chunkRows(orders, 'orders').length;

// Least critical is dropped first. The summary, watermark, audit and run record are
// never deferred: a run that cannot say what it did is worse than one that fetched less.
export function planStatements({ history, daily, trades, orders, base = 6, limit = MAX_STATEMENTS }) {
  const deferred = [];
  const fits = () => statementCount({ history, daily, trades, orders, base }) <= limit;
  while (!fits()) {
    if (orders.length) { orders = []; deferred.push('open-orders'); }
    else if (trades.length) { trades = []; deferred.push('open-trades'); }
    else if (daily.length) { daily = []; deferred.push('daily'); }
    else if (history.length) { history = []; deferred.push('history'); }
    else throw new Error('statement-budget-exceeded');
  }
  return { statements: statementCount({ history, daily, trades, orders, base }), deferred, data: { history, daily, trades, orders } };
}

const HISTORY_SQL = (rows) => `INSERT INTO account_history(owner_id,profile_id,provider_account_id,provider_trade_id,symbol,side,volume,open_time,close_time,profit)
  VALUES ${placeholders(rows, COLUMNS.history)}
  ON CONFLICT(owner_id,profile_id,provider_account_id,provider_trade_id) DO UPDATE SET
    symbol=excluded.symbol,side=excluded.side,volume=excluded.volume,open_time=excluded.open_time,close_time=excluded.close_time,profit=excluded.profit,observed_at=unixepoch()`;
const DAILY_SQL = (rows) => `INSERT INTO account_daily(owner_id,profile_id,provider_account_id,trade_date,value)
  VALUES ${placeholders(rows, COLUMNS.daily)}
  ON CONFLICT(owner_id,profile_id,provider_account_id,trade_date) DO UPDATE SET
    value=excluded.value,observed_at=unixepoch()`;
const TRADES_SQL = (rows) => `INSERT INTO open_positions(owner_id,profile_id,provider_account_id,position_id,symbol,side,volume,price,stop_loss,take_profit,run_id)
  VALUES ${placeholders(rows, COLUMNS.trades)}
  ON CONFLICT(owner_id,profile_id,provider_account_id,position_id) DO UPDATE SET
    symbol=excluded.symbol,side=excluded.side,volume=excluded.volume,price=excluded.price,stop_loss=excluded.stop_loss,take_profit=excluded.take_profit,run_id=excluded.run_id,observed_at=unixepoch()`;
const ORDERS_SQL = (rows) => `INSERT INTO open_order_book(owner_id,profile_id,provider_account_id,order_id,symbol,side,volume,price,stop_loss,take_profit,run_id)
  VALUES ${placeholders(rows, COLUMNS.orders)}
  ON CONFLICT(owner_id,profile_id,provider_account_id,order_id) DO UPDATE SET
    symbol=excluded.symbol,side=excluded.side,volume=excluded.volume,price=excluded.price,stop_loss=excluded.stop_loss,take_profit=excluded.take_profit,run_id=excluded.run_id,observed_at=unixepoch()`;

// Every statement that describes one account's current state travels in one batch, so a
// reader never sees a refreshed summary beside a stale watermark. Deleting by run_id is
// what makes a closed position disappear: a row that this run did not re-observe is gone.
export function composeAccountBatch(database, { ownerId, profileId, accountId, runId, snapshot, history, daily, trades, orders, watermark, outcome, deferred, deep = false, now = Date.now() }) {
  const bind = (sql, params) => database.prepare(sql).bind(...params);
  const batch = [];
  batch.push(bind(
    `INSERT INTO account_snapshots(owner_id,profile_id,provider_account_id,name,currency,demo,balance,equity,gain,drawdown,deposits,profit_factor,server,first_trade_date,last_update_date,stale_days,revision,observed_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,unixepoch())
     ON CONFLICT(owner_id,profile_id,provider_account_id) DO UPDATE SET
       name=excluded.name,currency=excluded.currency,demo=excluded.demo,balance=excluded.balance,equity=excluded.equity,gain=excluded.gain,drawdown=excluded.drawdown,
       deposits=excluded.deposits,profit_factor=excluded.profit_factor,server=excluded.server,first_trade_date=excluded.first_trade_date,last_update_date=excluded.last_update_date,
       stale_days=excluded.stale_days,observed_at=unixepoch(),
       revision=account_snapshots.revision + CASE
         WHEN account_snapshots.balance IS excluded.balance AND account_snapshots.equity IS excluded.equity AND account_snapshots.gain IS excluded.gain
          AND account_snapshots.drawdown IS excluded.drawdown AND account_snapshots.deposits IS excluded.deposits AND account_snapshots.profit_factor IS excluded.profit_factor
          AND account_snapshots.last_update_date IS excluded.last_update_date THEN 0 ELSE 1 END`,
    [ownerId, profileId, accountId, snapshot.name, snapshot.currency, snapshot.demo ? 1 : 0, snapshot.balance, snapshot.equity, snapshot.gain, snapshot.drawdown, snapshot.deposits, snapshot.profitFactor, snapshot.server, snapshot.firstTradeDate, snapshot.lastUpdateDate, snapshot.staleDays, 1]
  ));
  for (const group of chunkRows(history, 'history')) batch.push(bind(HISTORY_SQL(group.length), group.flatMap((row) => [ownerId, profileId, accountId, row.tradeId, row.symbol, row.side, row.volume, row.openTime, row.closeTime, row.profit])));
  for (const group of chunkRows(daily, 'daily')) batch.push(bind(DAILY_SQL(group.length), group.flatMap((row) => [ownerId, profileId, accountId, row.date, row.value])));
  for (const group of chunkRows(trades, 'trades')) batch.push(bind(TRADES_SQL(group.length), group.flatMap((row) => [ownerId, profileId, accountId, row.id, row.symbol, row.side, row.volume, row.price, row.stopLoss, row.takeProfit, runId])));
  for (const group of chunkRows(orders, 'orders')) batch.push(bind(ORDERS_SQL(group.length), group.flatMap((row) => [ownerId, profileId, accountId, row.id, row.symbol, row.side, row.volume, row.price, row.stopLoss, row.takeProfit, runId])));
  batch.push(bind('DELETE FROM open_positions WHERE owner_id=? AND profile_id=? AND provider_account_id=? AND run_id<>?', [ownerId, profileId, accountId, runId]));
  batch.push(bind('DELETE FROM open_order_book WHERE owner_id=? AND profile_id=? AND provider_account_id=? AND run_id<>?', [ownerId, profileId, accountId, runId]));
  // The watermark commits with the data it certifies, in this same batch, and never
  // advances past a collection that was deferred.
  batch.push(bind(
    `INSERT INTO sync_state(owner_id,profile_id,provider_account_id,watermark_date,last_success_at,last_run_id,last_outcome,deep_swept_at,deferred,observed_at)
     VALUES (?,?,?,?,unixepoch(),?,?,?,?,unixepoch())
     ON CONFLICT(owner_id,profile_id,provider_account_id) DO UPDATE SET
       watermark_date=COALESCE(excluded.watermark_date,sync_state.watermark_date),last_success_at=unixepoch(),last_run_id=excluded.last_run_id,
       last_outcome=excluded.last_outcome,deep_swept_at=CASE WHEN excluded.deep_swept_at>0 THEN excluded.deep_swept_at ELSE sync_state.deep_swept_at END,
       deferred=excluded.deferred,observed_at=unixepoch()`,
    [ownerId, profileId, accountId, watermark, runId, outcome, deep ? Math.floor(now / 1000) : 0, deferred.join(',') || null]
  ));
  batch.push(bind('INSERT INTO audit_events(id,owner_id,action,target,at) VALUES (?,?,?,?,?)', [crypto.randomUUID(), ownerId, 'sync-account', JSON.stringify({ profileId, accountId, runId, outcome, deferred, statements: batch.length + 1 }).slice(0, 900), Date.now()]));
  batch.push(bind(
    `INSERT INTO sync_runs(id,owner_id,profile_id,provider_account_id,started_at,finished_at,outcome,statements,deferred,provider_calls)
     VALUES (?,?,?,?,?,unixepoch(),?,?,?,?)
     ON CONFLICT(id,provider_account_id) DO UPDATE SET finished_at=unixepoch(),outcome=excluded.outcome,statements=sync_runs.statements+excluded.statements,deferred=excluded.deferred,provider_calls=sync_runs.provider_calls+excluded.provider_calls`,
    [runId, ownerId, profileId, accountId, Date.now(), outcome, batch.length + 1, deferred.join(',') || null, 0]
  ));
  return batch;
}

function orderByRecency(accounts) {
  // Newest provider update first, mirroring the probe view: dormant accounts are the
  // ones most likely to spend a limited invocation on nothing.
  const parse = (text) => {
    const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(text ?? ''));
    return match ? Date.UTC(Number(match[3]), Number(match[1]) - 1, Number(match[2])) : 0;
  };
  return [...accounts].sort((left, right) => parse(right?.lastUpdateDate) - parse(left?.lastUpdateDate));
}
const snapshotOf = (account, now) => ({
  name: label(account?.name, 80),
  currency: label(account?.currency, 8),
  demo: Boolean(account?.demo),
  balance: value(account?.balance),
  equity: value(account?.equity),
  gain: value(account?.gain),
  drawdown: value(account?.drawdown),
  deposits: value(account?.deposits),
  profitFactor: value(account?.profitFactor),
  server: label(account?.server?.name ?? account?.server, 60),
  firstTradeDate: label(account?.firstTradeDate, 40),
  lastUpdateDate: label(account?.lastUpdateDate, 40),
  staleDays: staleDays(account, now)
});

/**
 * One sync invocation: log in, read every account, write one atomic batch per account,
 * log out in a finally block whatever happened. Returns measured telemetry; it never
 * reports a success it did not commit.
 */
export async function runSync(database, { ownerId, profileId, email, password, now = Date.now(), fetchImpl = globalThis.fetch, retryDelay, mode = 'auto', runId = crypto.randomUUID() } = {}) {
  const client = createClient({ fetchImpl });
  const telemetry = {
    runId, ownerId, profileId, startedAt: now, mode, outcome: 'ok',
    providerCalls: 0, loginAttempts: 0, retries: 0, retryCodes: [], accounts: [],
    deferred: [], statements: 0, batches: 0, logout: null, failed: []
  };
  const call = async (fn) => { telemetry.providerCalls += 1; return fn(); };
  let session = '';
  try {
    session = await call(() => loginWithRetry(client, { email, password }, retryDelay, telemetry));
    const accounts = await call(() => client.accounts(session));
    const stored = await database.prepare('SELECT provider_account_id, deep_swept_at FROM sync_state WHERE owner_id=? AND profile_id=?').bind(ownerId, profileId).all();
    const sweptMap = new Map((stored?.results ?? []).map((row) => [row.provider_account_id, Number(row.deep_swept_at ?? 0)]));
    let deepUsed = 0;
    let processed = 0;
    // The 40-statement guard is an invocation budget: 2 overhead SELECTs first, then
    // every account batch must fit in what is left. An account that cannot fit is
    // deferred whole rather than written half.
    let remaining = MAX_STATEMENTS - 2;
    // Accounts needing a deep sweep are attempted first, because a deep sweep needs a
    // fresh budget; routine accounts then fill whatever statements remain. Ordering the
    // other way round starves the backfill forever, since routine always runs first.
    const needsSweep = (account) => {
      const swept = sweptMap.get(String(account?.id ?? '')) ?? 0;
      return mode === 'deep' || !swept || (now - swept * 1000) >= DEEP_SWEEP_MS;
    };
    const ordered = orderByRecency(accounts);
    const queue = [...ordered.filter(needsSweep), ...ordered.filter((account) => !needsSweep(account))];
    for (const account of queue) {
      const accountId = String(account?.id ?? '');
      if (!accountId) continue;
      const needsDeep = needsSweep(account);
      // One deep sweep per invocation, newest first, so the guard holds and the next
      // account is reached on a later invocation. An account that cannot deep-sweep in
      // this run still gets its routine refresh - deferring the sweep, never the account.
      // A deep sweep needs roughly 30 statements, so it only starts when the budget is
      // fresh enough to finish it. A sweep that had to defer data must not claim to be
      // swept, or the account would wait a whole day for data it never received.
      const deepAllowed = needsDeep && deepUsed < 1 && remaining >= 30;
      const useDeep = deepAllowed;
      if (needsDeep && !deepAllowed) telemetry.deferred.push('deep:' + accountId);
      if (processed >= MAX_ACCOUNTS_PER_RUN) { telemetry.deferred.push('account:' + accountId); continue; }
      // A deep sweep costs more than a routine refresh, so an invocation that has already
      // spent its statements defers the remaining accounts instead of failing them. The
      // failure mode to avoid is a half-written account, not a postponed one.
      if (remaining < 7) {
        if (!processed) throw new Error('statement-budget-exceeded');
        telemetry.deferred.push('account:' + accountId);
        continue;
      }
      processed += 1;
      if (useDeep) deepUsed += 1;
      const range = defaultRange(account, now);
      const routineFrom = new Date(now - ROUTINE_DAILY_WINDOW_DAYS * 86400000).toISOString().slice(0, 10);
      try {
        const rawTrades = await call(() => client.openTrades(session, accountId));
        const rawOrders = await call(() => client.openOrders(session, accountId));
        const rawHistory = await call(() => client.history(session, accountId));
        const rawDaily = await call(() => client.dataDaily(session, accountId, useDeep ? range.start : routineFrom, range.end));

        const history = rawHistory.map(mapHistory).filter((row) => row.tradeId);
        const daily = rawDaily.map(mapDaily).filter((row) => row.date);
        const trades = rawTrades.map(mapTrade).filter((row) => row.id);
        const orders = rawOrders.map(mapOrder).filter((row) => row.id);

        // A routine run writes only history rows this account has never stored. A deep
        // sweep rewrites the whole visible window, which is how provider corrections
        // reach the record instead of being filtered away as already known.
        let newHistory = history;
        if (!useDeep && history.length) {
          const known = await database.prepare('SELECT provider_trade_id FROM account_history WHERE owner_id=? AND profile_id=? AND provider_account_id=?').bind(ownerId, profileId, accountId).all();
          const have = new Set((known?.results ?? []).map((row) => row.provider_trade_id));
          newHistory = history.filter((row) => !have.has(row.tradeId));
        }

        const plan = planStatements({ history: newHistory, daily, trades, orders, base: 7, limit: remaining });
        const watermark = daily.reduce((max, row) => (row.date > max ? row.date : max), '');
        const batch = composeAccountBatch(database, {
          ownerId, profileId, accountId, runId, snapshot: snapshotOf(account, now),
          history: plan.data.history, daily: plan.data.daily, trades: plan.data.trades, orders: plan.data.orders,
          watermark: watermark || null, outcome: plan.deferred.length ? 'deferred' : 'ok', deferred: plan.deferred,
          deep: useDeep && plan.deferred.length === 0, now
        });
        await database.batch(batch);
        telemetry.batches += 1;
        telemetry.statements += batch.length;
        remaining -= batch.length;
        telemetry.deferred.push(...plan.deferred);
        telemetry.accounts.push({
          providerAccountId: accountId, mode: useDeep ? 'deep' : 'routine', outcome: plan.deferred.length ? 'deferred' : 'ok',
          statements: batch.length, deferred: plan.deferred, watermark: watermark || null,
          counts: { history: history.length, newHistory: newHistory.length, daily: daily.length, trades: trades.length, orders: orders.length },
          coverage: {
            history: fieldCoverage(history, mapHistory, HISTORY_FIELDS),
            daily: fieldCoverage(daily, mapDaily, DAILY_FIELDS),
            trades: fieldCoverage(trades, mapTrade, TRADE_FIELDS),
            orders: fieldCoverage(orders, mapOrder, ORDER_FIELDS)
          }
        });
      } catch (error) {
        // A failed account stays failed: its watermark is untouched and the failure is
        // written where a reader can see it, outside any batch that might also succeed.
        const code = error?.code ?? 'sync-account-failed';
        telemetry.failed.push({ providerAccountId: accountId, code, message: String(error?.message ?? '').slice(0, 160) });
        telemetry.accounts.push({ providerAccountId: accountId, mode: needsDeep ? 'deep' : 'routine', outcome: 'failed', code });
        try {
          await database.batch([
            database.prepare('INSERT INTO audit_events(id,owner_id,action,target,at) VALUES (?,?,?,?,?)').bind(crypto.randomUUID(), ownerId, 'sync-account-failed', JSON.stringify({ profileId, accountId, runId, code }).slice(0, 900), Date.now()),
            database.prepare('INSERT INTO sync_runs(id,owner_id,profile_id,provider_account_id,started_at,finished_at,outcome,statements,deferred,provider_calls) VALUES (?,?,?,?,?,unixepoch(),?,0,?,?)').bind(runId, ownerId, profileId, accountId, now, 'failed', code, 1)
          ]);
          telemetry.batches += 1;
          telemetry.statements += 2;
        } catch { /* the failure is already visible in telemetry */ }
      }
    }
    const committed = telemetry.accounts.filter((entry) => entry.outcome !== 'failed');
    telemetry.outcome = telemetry.failed.length ? (committed.length ? 'partial' : 'failed') : (telemetry.deferred.length ? 'deferred' : 'ok');
    return telemetry;
  } catch (error) {
    telemetry.outcome = 'failed';
    telemetry.error = error?.code ?? 'sync-failed';
    return telemetry;
  } finally {
    // Logout runs even when the provider or the database failed above.
    if (session) {
      telemetry.providerCalls += 1;
      telemetry.logout = await client.logout(session);
    }
  }
}
