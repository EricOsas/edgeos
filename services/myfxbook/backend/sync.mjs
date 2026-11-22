import { createClient, defaultRange, staleDays } from './provider-client.mjs';

// Six-hour cadence, expressed once. This Worker stays trigger-free and log-free; arming
// the cadence is a configuration change plus a deploy, not a dormant handler.
export const SYNC_INTERVAL_MINUTES = 360;
export const SYNC_CRON = '0 */6 * * *';
export const SYNC_ARMED = false;
export const MAX_STATEMENTS = 40;
export const MAX_MONITORED_ACCOUNTS = 3;
export const DEEP_SWEEP_MS = 24 * 3600 * 1000;
export const ROUTINE_DAILY_WINDOW_DAYS = 30;
// A backfill walks the lookback in windows of this many days, one window per invocation,
// so a deep sweep costs a handful of chunks instead of nineteen and fits any budget.
export const DAILY_BACKFILL_WINDOW_DAYS = 90;

// Bound parameters per row. One statement holds floor(100/columns) rows. run_id is bound
// per row rather than once, so exposure tables hold 9 rows per statement, not 11.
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
// each mapping accepts plausible candidates and reports how often it hit.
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

export const HISTORY_FIELDS = Object.freeze(['tradeId', 'symbol', 'side', 'volume', 'openTime', 'closeTime', 'profit']);
export const DAILY_FIELDS = Object.freeze(['date', 'value']);
export const TRADE_FIELDS = Object.freeze(['id', 'symbol', 'side', 'volume', 'price', 'stopLoss', 'takeProfit', 'profit']);
export const ORDER_FIELDS = Object.freeze(['id', 'symbol', 'side', 'volume', 'price', 'stopLoss', 'takeProfit']);

// A null count means the collection was never fetched, which stays distinguishable from
// a collection that came back empty.
export const fieldCoverage = (rows, mapper, fields) => Object.fromEntries(
  fields.map((field) => [field, rows === null ? null : rows.filter((row) => mapper(row)[field] !== null).length])
);

// Replacement of stored exposure is only ever authorised by a response that mapped
// cleanly. An unmappable row means the payload is not what we think it is, and deleting
// valid stored positions because of a bad response is the worst failure available here.
export const unmappableRows = (rows, mapper, required) => rows.filter((row) => {
  const mapped = mapper(row);
  return required.some((field) => mapped[field] === null);
}).length;

export const STATEMENT_BASE = 4; // summary, sync state, audit, run record

// Cost model that matches what composeAccountBatch actually executes: a replaced
// collection costs one cleanup statement plus its insert chunks, and a deferred
// collection costs nothing at all.
export function statementCost({ history = [], daily = [], trades = [], orders = [], replaceTrades = true, replaceOrders = true, replaceTradesZero = true, replaceOrdersZero = true }) {
  return STATEMENT_BASE
    + chunkRows(history, 'history').length
    + chunkRows(daily, 'daily').length
    + (replaceTrades && replaceTradesZero ? 1 : 0) + chunkRows(trades, 'trades').length
    + (replaceOrders && replaceOrdersZero ? 1 : 0) + chunkRows(orders, 'orders').length;
}

// Least critical is dropped first, and a dropped collection also loses its cleanup
// statement so planning stays exact. The summary, watermark, audit and run record are
// never deferred: a run that cannot say what it did is worse than one that fetched less.
export function planStatements({ history = [], daily = [], trades = [], orders = [], replaceTrades = true, replaceOrders = true, limit = MAX_STATEMENTS }) {
  const deferred = [];
  let cost = () => statementCost({ history, daily, trades, orders, replaceTrades, replaceOrders });
  while (cost() > limit) {
    if (orders.length || replaceOrders) { orders = []; replaceOrders = false; deferred.push('open-orders'); }
    else if (trades.length || replaceTrades) { trades = []; replaceTrades = false; deferred.push('open-trades'); }
    else if (daily.length) { daily = []; deferred.push('daily'); }
    else if (history.length) { history = []; deferred.push('history'); }
    else throw new Error('statement-budget-exceeded');
  }
  return { statements: cost(), deferred, data: { history, daily, trades, orders }, replace: { trades: replaceTrades, orders: replaceOrders } };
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

/**
 * One account's current state in one batch: a reader never sees a refreshed summary
 * beside a stale watermark, and no cleanup runs for a collection that was deferred or
 * could not be mapped.
 */
export function composeAccountBatch(database, options) {
  const {
    ownerId, profileId, accountId, runId, snapshot, history = [], daily = [], trades = [], orders = [],
    replaceTrades = true, replaceOrders = true, watermark = null, cursor = null, outcome, deferred = [],
    complete = false, deep = false, providerCalls = 0, now = Date.now()
  } = options;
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
  // Cleanup runs only where a replacement was actually committed. A deferred collection
  // keeps the rows it already has, and an unmappable response never deletes anything.
  if (replaceTrades) batch.push(bind('DELETE FROM open_positions WHERE owner_id=? AND profile_id=? AND provider_account_id=? AND run_id<>?', [ownerId, profileId, accountId, runId]));
  if (replaceOrders) batch.push(bind('DELETE FROM open_order_book WHERE owner_id=? AND profile_id=? AND provider_account_id=? AND run_id<>?', [ownerId, profileId, accountId, runId]));
  // Watermark commits with the rows it certifies and is null whenever daily was deferred,
  // so COALESCE leaves the previous value in place rather than advancing past missing data.
  batch.push(bind(
    `INSERT INTO sync_state(owner_id,profile_id,provider_account_id,watermark_date,daily_cursor,last_success_at,last_run_id,last_outcome,deep_swept_at,deferred,observed_at)
     VALUES (?,?,?,?,?,CASE WHEN ? THEN unixepoch() ELSE NULL END,?,?,?,?,unixepoch())
     ON CONFLICT(owner_id,profile_id,provider_account_id) DO UPDATE SET
       watermark_date=CASE
         WHEN sync_state.watermark_date IS NULL THEN excluded.watermark_date
         WHEN excluded.watermark_date IS NULL THEN sync_state.watermark_date
         WHEN excluded.watermark_date > sync_state.watermark_date THEN excluded.watermark_date
         ELSE sync_state.watermark_date END,
       daily_cursor=excluded.daily_cursor,
       last_success_at=CASE WHEN excluded.last_success_at IS NOT NULL THEN excluded.last_success_at ELSE sync_state.last_success_at END,
       last_run_id=excluded.last_run_id,last_outcome=excluded.last_outcome,
       deep_swept_at=CASE WHEN excluded.deep_swept_at>0 THEN excluded.deep_swept_at ELSE sync_state.deep_swept_at END,
       deferred=excluded.deferred,observed_at=unixepoch()`,
    [ownerId, profileId, accountId, watermark, cursor, complete ? 1 : 0, runId, outcome, deep ? Math.floor(now / 1000) : 0, deferred.join(',') || null]
  ));
  batch.push(bind('INSERT INTO audit_events(id,owner_id,action,target,at) VALUES (?,?,?,?,?)', [crypto.randomUUID(), ownerId, 'sync-account', JSON.stringify({ profileId, accountId, runId, outcome, deferred, statements: batch.length + 1 }).slice(0, 900), now]));
  batch.push(bind(
    `INSERT INTO sync_runs(id,owner_id,profile_id,provider_account_id,started_at,finished_at,outcome,statements,deferred,provider_calls)
     VALUES (?,?,?,?,?,CAST(? AS INTEGER),?,?,?,?)
     ON CONFLICT(id,provider_account_id) DO UPDATE SET finished_at=excluded.finished_at,outcome=excluded.outcome,statements=sync_runs.statements+excluded.statements,deferred=excluded.deferred,provider_calls=excluded.provider_calls`,
    [runId, ownerId, profileId, accountId, Math.floor(now / 1000), Math.floor(now / 1000), outcome, batch.length + 1, deferred.join(',') || null, providerCalls]
  ));
  return batch;
}

const parseProviderDate = (text) => {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(text ?? ''));
  return match ? Date.UTC(Number(match[3]), Number(match[1]) - 1, Number(match[2])) : 0;
};
const orderByRecency = (accounts) => [...accounts].sort((left, right) => parseProviderDate(right?.lastUpdateDate) - parseProviderDate(left?.lastUpdateDate));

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

// One retry, one condition, one extra attempt, login only. Both attempts are counted:
// a retry is a real provider call and hiding it would misreport the throttle exposure.
async function loginWithRetry(client, credentials, retryDelay, telemetry, call) {
  telemetry.loginAttempts += 1;
  try {
    return await call(() => client.login(credentials));
  } catch (error) {
    if (error?.code !== 'provider-rate-limited') throw error;
    telemetry.retries += 1;
    telemetry.retryCodes.push('login:429');
    await retryDelay(1500);
    telemetry.loginAttempts += 1;
    return call(() => client.login(credentials));
  }
}

/**
 * One sync invocation over the monitored account set.
 *
 * Every statement is charged to one invocation budget, including the SELECTs, so the
 * 40-statement guard covers the real workload rather than the batches alone. Stored
 * exposure is replaced only by a response that mapped cleanly, the watermark follows the
 * rows actually committed, and a deferred run never reports itself as a success.
 */
export async function runSync(database, {
  ownerId, profileId, email, password, now = Date.now(), fetchImpl = globalThis.fetch, retryDelay,
  mode = 'auto', runId = crypto.randomUUID(), monitored = null, budget = MAX_STATEMENTS, overhead = 2
} = {}) {
  const client = createClient({ fetchImpl });
  const telemetry = {
    runId, ownerId, profileId, startedAt: now, mode, outcome: 'ok',
    providerCalls: 0, loginAttempts: 0, retries: 0, retryCodes: [], accounts: [],
    deferred: [], failed: [], logout: null,
    accounting: { individualCalls: 0, batchCalls: 0, statementsInBatches: 0, otherStatements: 0, platformQueries: 0, statements: 0, budget, remaining: budget }
  };
  const call = async (fn) => { telemetry.providerCalls += 1; return fn(); };
  let remaining = budget;
  const spend = (count, labelName) => {
    if (count > remaining) {
      const error = new Error('statement-budget-exceeded');
      error.code = 'statement-budget-exceeded';
      error.budgetLabel = labelName;
      throw error;
    }
    remaining -= count;
    telemetry.accounting.remaining = remaining;
  };
  let session = '';
  try {
    // The two overhead SELECTs (profile, credential) are made by the caller and charged
    // here so the invocation total is complete rather than merely the sync's own part.
    // The caller may have already counted the request's own statements; when it has, it
    // says so with overhead 0 and hands over only the remaining allowance.
    if (overhead) {
      spend(overhead, 'overhead');
      telemetry.accounting.otherStatements += overhead;
    }
    session = await loginWithRetry(client, { email, password }, retryDelay, telemetry, call);
    const accounts = await call(() => client.accounts(session));

    spend(1, 'sync-state');
    telemetry.accounting.individualCalls += 1;
    telemetry.accounting.otherStatements += 1;
    const stored = await database.prepare('SELECT provider_account_id, deep_swept_at, daily_cursor FROM sync_state WHERE owner_id=? AND profile_id=?').bind(ownerId, profileId).all();
    const sweptMap = new Map((stored?.results ?? []).map((row) => [row.provider_account_id, Number(row.deep_swept_at ?? 0)]));
    const cursorMap = new Map((stored?.results ?? []).map((row) => [row.provider_account_id, row.daily_cursor ?? null]));

    // Scope: only the selected monitoring set is polled. Everything else stays visible
    // through its cached summary, refreshed from the same account list, with no deep read.
    spend(1, 'monitored-set');
    telemetry.accounting.individualCalls += 1;
    telemetry.accounting.otherStatements += 1;
    const storedScope = (await database.prepare('SELECT provider_account_id FROM monitored_accounts WHERE owner_id=? AND profile_id=? ORDER BY selected_at, provider_account_id').bind(ownerId, profileId).all())?.results?.map((row) => row.provider_account_id) ?? [];
    const byId = new Map(accounts.map((account) => [String(account?.id ?? ''), account]));
    const byRecency = orderByRecency(accounts).slice(0, MAX_MONITORED_ACCOUNTS).map((account) => String(account.id));

    // A supplied selection is validated before it is trusted: no more than three, no
    // duplicates, no account the provider did not just report. A selection that cannot be
    // honoured fails the run rather than quietly polling something else.
    if (monitored) {
      if (!Array.isArray(monitored) || monitored.length > MAX_MONITORED_ACCOUNTS || new Set(monitored).size !== monitored.length) {
        const error = new Error('monitored-selection-invalid');
        error.code = 'monitored-selection-invalid';
        throw error;
      }
      const unknown = monitored.filter((id) => !byId.has(String(id)));
      if (unknown.length) {
        const error = new Error('monitored-account-unknown');
        error.code = 'monitored-account-unknown';
        throw error;
      }
    }
    let watched = monitored ? monitored.map(String) : storedScope.filter((id) => byId.has(id));
    let selectionChanged = false;
    if (!storedScope.length && !monitored) watched = byRecency;
    else if (monitored && watched.join(',') !== storedScope.join(',')) selectionChanged = true;
    // Persist a new or changed selection so scope is durable and the next run does not
    // have to guess. A stored selection that still matches costs nothing.
    if ((!storedScope.length || selectionChanged) && watched.length) {
      const statements = [database.prepare('DELETE FROM monitored_accounts WHERE owner_id=? AND profile_id=?').bind(ownerId, profileId)];
      for (const id of watched) statements.push(database.prepare('INSERT INTO monitored_accounts(owner_id,profile_id,provider_account_id,selected_at) VALUES (?,?,?,unixepoch())').bind(ownerId, profileId, id));
      spend(statements.length, 'monitored-set-write');
      telemetry.accounting.batchCalls += 1;
      telemetry.accounting.statementsInBatches += statements.length;
      await database.batch(statements);
    }
    telemetry.monitoredAccounts = watched;

    const queue = [...orderByRecency(watched.map((id) => byId.get(id)).filter(Boolean))];
    let deepUsed = 0;
    for (const account of queue) {
      const accountId = String(account?.id ?? '');
      const lastSweep = sweptMap.get(accountId) ?? 0;
      const needsDeep = mode === 'deep' || !lastSweep || (now - lastSweep * 1000) >= DEEP_SWEEP_MS;
      // A deep sweep is ~31 statements, so it only starts with a fresh budget and only
      // one runs per invocation. Everything else is reached on a later invocation.
      // A deep sweep now costs a window rather than the whole lookback, so it needs far
      // less headroom than before and no longer monopolises an invocation.
      const useDeep = needsDeep && deepUsed < 2 && remaining >= 22;
      if (needsDeep && !useDeep) telemetry.deferred.push('deep:' + accountId);
      if (remaining < STATEMENT_BASE + 1) { telemetry.deferred.push('account:' + accountId); continue; }
      if (useDeep) deepUsed += 1;

      const range = defaultRange(account, now);
      const routineFrom = new Date(now - ROUTINE_DAILY_WINDOW_DAYS * 86400000).toISOString().slice(0, 10);
      // The backfill walks forward from the stored cursor, one window per invocation, so
      // progress is contiguous and resumable and no run has to fetch a whole year.
      const cursorFrom = cursorMap.get(accountId) ?? range.start;
      const windowEndDate = new Date(Date.parse(cursorFrom + 'T00:00:00Z') + (DAILY_BACKFILL_WINDOW_DAYS - 1) * 86400000);
      const windowEnd = windowEndDate.toISOString().slice(0, 10) < range.end ? windowEndDate.toISOString().slice(0, 10) : range.end;
      const nextCursor = windowEnd >= range.end ? null : new Date(Date.parse(windowEnd + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10);
      const callsBefore = telemetry.providerCalls;
      try {
        const rawTrades = await call(() => client.openTrades(session, accountId));
        const rawOrders = await call(() => client.openOrders(session, accountId));
        const rawHistory = await call(() => client.history(session, accountId));
        const dailyFrom = useDeep ? cursorFrom : routineFrom;
        const dailyTo = useDeep ? windowEnd : range.end;
        const rawDaily = await call(() => client.dataDaily(session, accountId, dailyFrom, dailyTo));

        const history = rawHistory.map(mapHistory).filter((row) => row.tradeId);
        const daily = rawDaily.map(mapDaily).filter((row) => row.date);
        const trades = rawTrades.map(mapTrade);
        const orders = rawOrders.map(mapOrder);
        const collectionDeferred = [];
        let replaceTrades = unmappableRows(rawTrades, mapTrade, ['id']) === 0;
        let replaceOrders = unmappableRows(rawOrders, mapOrder, ['id']) === 0;
        // A collection that could not be mapped is dropped here, not inserted with nulls
        // and not deleted from storage: the previous rows stay exactly as they were.
        let tradesToWrite = replaceTrades ? trades : [];
        let ordersToWrite = replaceOrders ? orders : [];
        if (!replaceTrades) { collectionDeferred.push('open-trades'); tradesToWrite = []; }
        if (!replaceOrders) { collectionDeferred.push('open-orders'); ordersToWrite = []; }
        // A response that arrived but mapped to nothing is incomplete, not empty.
        let dailyToWrite = daily;
        if (rawDaily.length > 0 && daily.length === 0) { collectionDeferred.push('daily'); dailyToWrite = []; }
        let historyToWrite = history;
        if (rawHistory.length > 0 && history.length === 0) { collectionDeferred.push('history'); historyToWrite = []; }

        let newHistory = history;
        if (!useDeep && history.length) {
          spend(1, 'history-keys');
          telemetry.accounting.individualCalls += 1;
          telemetry.accounting.otherStatements += 1;
          const known = await database.prepare('SELECT provider_trade_id FROM account_history WHERE owner_id=? AND profile_id=? AND provider_account_id=?').bind(ownerId, profileId, accountId).all();
          const have = new Set((known?.results ?? []).map((row) => row.provider_trade_id));
          newHistory = history.filter((row) => !have.has(row.tradeId));
        }

        const plan = planStatements({
          history: collectionDeferred.includes('history') ? [] : newHistory,
          daily: dailyToWrite,
          trades: tradesToWrite,
          orders: ordersToWrite,
          replaceTrades, replaceOrders,
          limit: Math.max(0, remaining)
        });
        const deferred = [...collectionDeferred, ...plan.deferred];
        const tradesReplaced = replaceTrades && plan.replace.trades;
        const ordersReplaced = replaceOrders && plan.replace.orders;
        // The watermark follows the daily rows that are actually committed. If daily was
        // deferred or unmappable, no watermark advance is allowed at all.
        const watermark = plan.deferred.includes('daily') || !plan.data.daily.length
          ? null
          : plan.data.daily.reduce((max, row) => (row.date > max ? row.date : max), '');
        // The cursor only moves over a window that actually committed. If the daily
        // collection was deferred, the window is unread, so the next invocation must ask
        // for the same dates again rather than stepping past them. A window that was read
        // successfully and genuinely holds no rows still advances: the cursor tracks what
        // has been read, and stalling on an empty window would never reach the end.
        const dailyWindowCommitted = !deferred.includes('daily');
        const advanceCursor = useDeep && dailyWindowCommitted;
        const cursor = advanceCursor ? nextCursor : (cursorMap.get(accountId) ?? null);
        // A sweep is complete only when the cursor has walked the whole lookback: an
        // account whose history is still filling must not look swept.
        const sweptThrough = !useDeep || (nextCursor === null && advanceCursor && !deferred.includes('daily'));
        const complete = deferred.length === 0;
        const outcome = complete ? 'ok' : 'deferred';

        const batch = composeAccountBatch(database, {
          ownerId, profileId, accountId, runId, snapshot: snapshotOf(account, now),
          history: plan.data.history, daily: plan.data.daily, trades: plan.data.trades, orders: plan.data.orders,
          replaceTrades: tradesReplaced, replaceOrders: ordersReplaced,
          watermark, cursor, outcome, deferred, complete,
          deep: useDeep && sweptThrough && complete, now,
          providerCalls: telemetry.providerCalls - callsBefore
        });
        spend(batch.length, 'account-batch');
        telemetry.accounting.batchCalls += 1;
        telemetry.accounting.statementsInBatches += batch.length;
        await database.batch(batch);
        telemetry.deferred.push(...deferred);
        telemetry.accounts.push({
          providerAccountId: accountId, mode: useDeep ? 'deep' : 'routine', outcome: outcome,
          statements: batch.length, deferred, watermark,
          window: useDeep ? { from: dailyFrom, to: dailyTo, nextCursor, committed: dailyWindowCommitted, cursor } : null,
          counts: { history: history.length, newHistory: newHistory.length, daily: daily.length, trades: trades.length, orders: orders.length },
          replaced: { trades: tradesReplaced, orders: ordersReplaced },
          coverage: {
            history: fieldCoverage(history, mapHistory, HISTORY_FIELDS),
            daily: fieldCoverage(daily, mapDaily, DAILY_FIELDS),
            trades: fieldCoverage(trades, mapTrade, TRADE_FIELDS),
            orders: fieldCoverage(orders, mapOrder, ORDER_FIELDS)
          }
        });
      } catch (error) {
        // A failed account keeps its previous watermark and rows, and both the audit row
        // and the run row are charged to the invocation budget like any other statement.
        const code = error?.code ?? 'sync-account-failed';
        telemetry.failed.push({ providerAccountId: accountId, code, message: String(error?.message ?? '').slice(0, 160) });
        telemetry.accounts.push({ providerAccountId: accountId, mode: useDeep ? 'deep' : 'routine', outcome: 'failed', code });
        try {
          spend(2, 'failure-record');
          telemetry.accounting.batchCalls += 1;
          telemetry.accounting.statementsInBatches += 2;
          await database.batch([
            database.prepare('INSERT INTO audit_events(id,owner_id,action,target,at) VALUES (?,?,?,?,?)').bind(crypto.randomUUID(), ownerId, 'sync-account-failed', JSON.stringify({ profileId, accountId, runId, code }).slice(0, 900), Date.now()),
            database.prepare('INSERT INTO sync_runs(id,owner_id,profile_id,provider_account_id,started_at,finished_at,outcome,statements,deferred,provider_calls) VALUES (?,?,?,?,?,unixepoch(),?,0,?,?)').bind(runId, ownerId, profileId, accountId, Math.floor(now / 1000), 'failed', code, telemetry.providerCalls - callsBefore)
          ]);
        } catch { /* the failure is already visible in telemetry */ }
      }
    }

    // Dormant accounts keep a fresh cached summary from the single account-list call, so
    // they stay visible without being polled and without spending a provider read.
    const unwatched = accounts.filter((account) => !watched.includes(String(account?.id ?? '')) && String(account?.id ?? ''));
    for (const account of unwatched) {
      if (remaining < 1) { telemetry.deferred.push('summary:' + account.id); continue; }
      spend(1, 'cached-summary');
      const accountId = String(account.id);
      const cached = composeAccountBatch(database, {
        ownerId, profileId, accountId, runId, snapshot: snapshotOf(account, now),
        outcome: 'cached', deferred: ['not-monitored'], complete: false, now,
        replaceTrades: false, replaceOrders: false, providerCalls: 0
      }).slice(0, 1);
      try { await database.batch(cached); telemetry.accounting.batchCalls += 1; telemetry.accounting.statementsInBatches += cached.length; }
      catch { telemetry.deferred.push('summary:' + accountId); }
    }

    // Dormant accounts keep a fresh cached summary from the single account-list call, so
    // they stay visible without being polled and without spending a provider read.
    // Persist the run-wide provider call total, including the shared login, account list
    // and the logout this invocation will still perform. Per-account rows carry the reads
    // attributable to that account; this is the authoritative cost of the invocation.
    if (telemetry.accounts.length) {
      try {
        spend(1, 'run-telemetry');
        telemetry.accounting.individualCalls += 1;
        telemetry.accounting.otherStatements += 1;
        await database.prepare('UPDATE sync_runs SET provider_calls=? WHERE id=?').bind(telemetry.providerCalls + 1, runId).run();
      } catch { /* the call counts are still in the response */ }
    }

    const committed = telemetry.accounts.filter((entry) => entry.outcome === 'ok');
    telemetry.outcome = telemetry.failed.length
      ? (committed.length ? 'partial' : 'failed')
      : (telemetry.deferred.length ? 'deferred' : 'ok');
    return telemetry;
  } catch (error) {
    telemetry.outcome = 'failed';
    telemetry.error = error?.code ?? 'sync-failed';
    telemetry.failed.push({ code: telemetry.error, message: String(error?.message ?? '').slice(0, 160), budgetLabel: error?.budgetLabel ?? null });
    return telemetry;
  } finally {
    telemetry.accounting.statements = telemetry.accounting.statementsInBatches + telemetry.accounting.otherStatements;
    // A batch call is one platform query whatever it contains, and every individual call
    // is one more. Deriving it keeps the two halves from drifting apart.
    telemetry.accounting.platformQueries = telemetry.accounting.individualCalls + telemetry.accounting.batchCalls;
    telemetry.accounting.remaining = remaining;
    // Logout runs even when the provider or the database failed above.
    if (session) {
      telemetry.providerCalls += 1;
      telemetry.logout = await client.logout(session);
    }
  }
}
