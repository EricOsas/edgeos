// Read-only analytics report over closed-trade history.
//
// Portfolio equity includes every valid trade. Strategy buckets include only
// confidently attributed trades, and everything unmatched stays visible in an
// explicit `unattributed` bucket, per the attribution ruling: never guess a
// variant, never drop a trade, and never rank `unattributed` as a strategy.
//
// Historical equity needs a declared starting point. An owner-provided opening
// balance supplies it; the first observed balance never does, and a missing
// balance stays a reported issue instead of silently becoming zero.

import { attributeByStrategy, buildEquityCurve, reconcile } from './analytics.mjs';

const HISTORY_SQL = [
  'SELECT h.ticket, h.symbol, h.side, h.volume, h.open_at, h.close_at,',
  '       h.open_price, h.close_price, h.profit, h.comment, h.magic,',
  '       c.id AS connection_id, c.account_id AS account_id, a.label AS account_label',
  'FROM history_trades h',
  'JOIN connections c ON c.id = h.connection_id',
  'JOIN accounts a ON a.id = c.account_id',
  'ORDER BY h.close_at ASC, h.ticket ASC'
].join(' ');

const BALANCE_SQL = 'SELECT connection_id, amount, currency, effective_at, source FROM connection_opening_balances';

export async function loadHistory(db) {
  const rows = await db.prepare(HISTORY_SQL).all();
  return (rows?.results ?? []).map((row) => ({
    ticket: row.ticket,
    symbol: row.symbol,
    side: row.side,
    volume: row.volume,
    open_at: row.open_at,
    close_at: row.close_at,
    open_price: row.open_price,
    close_price: row.close_price,
    profit: row.profit,
    comment: row.comment,
    magic: row.magic,
    connection_id: row.connection_id,
    account_id: row.account_id,
    account: row.account_label
  }));
}

export async function loadOpeningBalances(db) {
  const rows = await db.prepare(BALANCE_SQL).all();
  return rows?.results ?? [];
}

export function resolveStartEquity({ history = [], balances = [] } = {}) {
  const ids = [...new Set(history.map((row) => row.connection_id).filter((id) => typeof id === 'string' && id))];
  if (ids.length === 0) {
    return { start_equity: 0, source: 'no-history', missing_connection_ids: [], connections: 0 };
  }
  const byId = new Map(balances.filter((row) => row && typeof row.connection_id === 'string').map((row) => [row.connection_id, row]));
  const missing = ids.filter((id) => !byId.has(id));
  if (missing.length > 0) {
    return { start_equity: null, source: 'missing-opening-balance', missing_connection_ids: missing, connections: ids.length };
  }
  let total = 0;
  for (const id of ids) {
    const amount = Number(byId.get(id).amount);
    if (!Number.isFinite(amount)) {
      return { start_equity: null, source: 'invalid-opening-balance', missing_connection_ids: [id], connections: ids.length };
    }
    total += amount;
  }
  return { start_equity: total, source: 'owner-provided', missing_connection_ids: [], connections: ids.length };
}

export function buildReport({ history = [], registry = { strategies: [] }, openingBalances = [], now = 0 } = {}) {
  const opening = resolveStartEquity({ history, balances: openingBalances });
  const startEquity = opening.start_equity === null ? undefined : opening.start_equity;
  const curve = buildEquityCurve({ history, startEquity });
  const attribution = attributeByStrategy({ history, registry });
  const reconciliation = reconcile({ curve, attribution });

  const ranked = attribution.buckets
    .filter((bucket) => bucket.strategy !== 'unattributed')
    .sort((a, b) => b.realized_pnl - a.realized_pnl);

  return {
    generated_at: new Date(now).toISOString(),
    trades: history.length,
    registry_configured: Array.isArray(registry?.strategies) ? registry.strategies.length > 0 : Boolean(registry),
    opening_balance: opening,
    curve,
    attribution,
    strategy_ranking: ranked,
    reconciliation
  };
}

export async function buildAnalyticsReport({ db, now = 0, registry } = {}) {
  const history = await loadHistory(db);
  const openingBalances = await loadOpeningBalances(db);
  return buildReport({ history, registry, openingBalances, now });
}
