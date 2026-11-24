import { ownerGate } from './auth.mjs';

const SNAPSHOT_SQL = [
  'SELECT a.id, a.label, a.provider, a.broker, a.base_currency,',
  '       c.id AS connection_id, c.source_method, c.status, c.last_success_at, c.stale_after_minutes,',
  '       o.observed_at, o.balance, o.equity, o.floating_pl, o.gain_pct, o.drawdown_pct,',
  '       o.currency, o.positions_count, o.field_coverage',
  'FROM accounts a',
  'JOIN connections c ON c.account_id = a.id',
  'LEFT JOIN account_observations o',
  '  ON o.connection_id = c.id',
  ' AND o.observed_at = (SELECT MAX(observed_at) FROM account_observations WHERE connection_id = c.id)',
  'ORDER BY a.label, c.source_method'
].join(' ');

const POSITIONS_SQL = [
  'SELECT p.connection_id, p.ticket, p.symbol, p.side, p.volume, p.open_price, p.current_price,',
  '       p.stop_loss, p.take_profit, p.unrealized_pl, p.opened_at',
  'FROM open_positions p',
  'JOIN connections c ON c.id = p.connection_id',
  'WHERE p.observed_at = (SELECT MAX(observed_at) FROM account_observations WHERE connection_id = p.connection_id)',
  'ORDER BY c.account_id, p.symbol, p.ticket'
].join(' ');

const DEFAULT_STALE_MINUTES = 390;

function num(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function freshness(observedAt, staleAfterMinutes, now) {
  if (!observedAt) return { state: 'unknown', age_minutes: null };
  const observed = Date.parse(observedAt);
  if (!Number.isFinite(observed)) return { state: 'unknown', age_minutes: null };
  const limit = Number.isFinite(staleAfterMinutes) && staleAfterMinutes > 0 ? staleAfterMinutes : DEFAULT_STALE_MINUTES;
  const age = Math.max(0, Math.round((now - observed) / 60000));
  return { state: age > limit ? 'stale' : 'fresh', age_minutes: age };
}

function coverage(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export async function readSnapshot(db, now = Date.now()) {
  const snapshot = await db.prepare(SNAPSHOT_SQL).all();
  const positions = await db.prepare(POSITIONS_SQL).all();
  const byConnection = new Map();
  for (const row of positions?.results ?? []) {
    if (!byConnection.has(row.connection_id)) byConnection.set(row.connection_id, []);
    byConnection.get(row.connection_id).push({
      ticket: row.ticket,
      symbol: row.symbol,
      side: row.side ?? null,
      volume: num(row.volume),
      open_price: num(row.open_price),
      current_price: num(row.current_price),
      stop_loss: num(row.stop_loss),
      take_profit: num(row.take_profit),
      unrealized_pl: num(row.unrealized_pl),
      opened_at: row.opened_at ?? null
    });
  }
  const accounts = (snapshot?.results ?? []).map(row => ({
    account_id: row.id,
    label: row.label,
    provider: row.provider,
    broker: row.broker ?? null,
    base_currency: row.base_currency ?? null,
    connection: {
      id: row.connection_id,
      source_method: row.source_method,
      status: row.status,
      last_success_at: row.last_success_at ?? null
    },
    latest: row.observed_at ? {
      observed_at: row.observed_at,
      balance: num(row.balance),
      equity: num(row.equity),
      floating_pl: num(row.floating_pl),
      gain_pct: num(row.gain_pct),
      drawdown_pct: num(row.drawdown_pct),
      currency: row.currency ?? null,
      positions_count: Number.isInteger(row.positions_count) ? row.positions_count : null,
      field_coverage: coverage(row.field_coverage)
    } : null,
    freshness: freshness(row.observed_at, row.stale_after_minutes, now),
    open_positions: byConnection.get(row.connection_id) ?? []
  }));
  return { generated_at: new Date(now).toISOString(), accounts };
}

export { ownerGate };
