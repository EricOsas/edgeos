// Read-only analytics report over closed-trade history.
//
// Portfolio equity includes every valid trade. Strategy buckets include only
// confidently attributed trades, and everything unmatched stays visible in an
// explicit `unattributed` bucket, per the attribution ruling: never guess a
// variant, never drop a trade, and never rank `unattributed` as a strategy.

import { attributeByStrategy, buildEquityCurve, reconcile } from './analytics.mjs';

const HISTORY_SQL = [
  'SELECT h.ticket, h.symbol, h.side, h.volume, h.open_at, h.close_at,',
  '       h.open_price, h.close_price, h.profit, h.comment, h.magic,',
  '       c.account_id AS account_id, a.label AS account_label',
  'FROM history_trades h',
  'JOIN connections c ON c.id = h.connection_id',
  'JOIN accounts a ON a.id = c.account_id',
  'ORDER BY h.close_at ASC, h.ticket ASC'
].join(' ');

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
    account_id: row.account_id,
    account: row.account_label
  }));
}

export function buildReport({ history = [], registry = { strategies: [] }, now = 0 } = {}) {
  const curve = buildEquityCurve({ history, startEquity: null });
  const attribution = attributeByStrategy({ history, registry });
  const reconciliation = reconcile({ curve, attribution });

  const ranked = attribution.buckets
    .filter((bucket) => bucket.strategy !== 'unattributed')
    .sort((a, b) => b.realized_pnl - a.realized_pnl);

  return {
    generated_at: new Date(now).toISOString(),
    trades: history.length,
    registry_configured: Array.isArray(registry?.strategies) ? registry.strategies.length > 0 : Boolean(registry),
    curve,
    attribution,
    strategy_ranking: ranked,
    reconciliation
  };
}

export async function buildAnalyticsReport({ db, now = 0, registry } = {}) {
  const history = await loadHistory(db);
  return buildReport({ history, registry, now });
}
