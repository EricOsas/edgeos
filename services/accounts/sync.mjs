/**
 * Accounts sync: one connection, one window, bounded and idempotent.
 *
 * The provider is injected. Production supplies the Myfxbook reader; tests supply a fake
 * that can fail, defer, rate-limit or repeat. Nothing here knows about Myfxbook.
 */

export const SYNC_CADENCE_MINUTES = 360;
export const MAX_ATTEMPTS = 2;
/* D1 caps how many statements one batch() may carry. */
const BATCH_LIMIT = 50;
export const DEFAULT_BUDGET = 40;

const RETRYABLE = new Set(['timeout', 'rate-limited', 'unavailable']);

function id(prefix, ...parts) {
  return prefix + ':' + parts.join(':');
}

function iso(ms) {
  return new Date(ms).toISOString();
}

function num(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export async function runSyncOnce({ db, provider, ownerId, accountId, connectionId, credentialId, providerRef, sourceMethod, now = Date.now(), budget = DEFAULT_BUDGET, sleep = ms => new Promise(r => setTimeout(r, ms)) }) {
  const startedAt = iso(now);
  const key = { ownerId, accountId, connectionId, credentialId, providerRef };
  let attempts = 0;
  let lastError = null;

  while (attempts < MAX_ATTEMPTS) {
    attempts += 1;
    let result;
    try {
      result = await provider.read(key, { budget, now });
    } catch (error) {
      result = { ok: false, code: error?.code === 'timeout' ? 'timeout' : 'failed', message: 'provider threw' };
    }
    if (result?.ok) {
      return commit({ db, key, result, startedAt, attempts, budget, now });
    }
    lastError = result ?? { ok: false, code: 'failed' };
    if (lastError.code === 'rate-limited' || lastError.code === 'deferred') {
      return settle({ db, key, outcome: 'deferred', code: lastError.code, startedAt, attempts, budget, now, retryAfterMinutes: lastError.retryAfterMinutes ?? SYNC_CADENCE_MINUTES });
    }
    if (!RETRYABLE.has(lastError.code) || attempts >= MAX_ATTEMPTS) {
      return settle({ db, key, outcome: 'failed', code: lastError.code ?? 'failed', startedAt, attempts, budget, now });
    }
    await sleep(250 * attempts);
  }
  return settle({ db, key, outcome: 'failed', code: lastError?.code ?? 'failed', startedAt, attempts, budget, now });
}

/* One scheduled pass: the oldest-attempted live connections first, retired ones never. */
export async function runScheduledSync({ db, provider, ownerId, now = Date.now(), budget = DEFAULT_BUDGET, limit = 10, sleep } = {}) {
  const listed = await db
    .prepare("SELECT id, account_id, source_method, provider_ref, credential_id FROM connections WHERE status != 'retired' ORDER BY last_attempt_at IS NOT NULL, last_attempt_at ASC, created_at ASC LIMIT ?")
    .bind(limit).all();
  const rows = (listed && listed.results) || [];
  const results = [];
  for (const row of rows) {
    const outcome = await runSyncOnce({
      db,
      provider,
      ownerId,
      accountId: row.account_id,
      connectionId: row.id,
      credentialId: row.credential_id,
      providerRef: row.provider_ref,
      sourceMethod: row.source_method,
      now,
      budget,
      sleep
    });
    results.push({ connectionId: row.id, ...outcome });
  }
  const count = (value) => results.filter((item) => item.outcome === value).length;
  return {
    connections: rows.length,
    ok: count('ok'),
    skipped: count('skipped'),
    deferred: count('deferred'),
    failed: count('failed'),
    results
  };
}

async function commit({ db, key, result, startedAt, attempts, budget, now }) {
  const observation = result.observation;
  if (!observation?.observed_at) {
    return settle({ db, key, outcome: 'failed', code: 'bad-payload', startedAt, attempts, budget, now });
  }
  const latest = await db.prepare('SELECT observed_at FROM account_observations WHERE connection_id = ? ORDER BY observed_at DESC LIMIT 1').bind(key.connectionId).all();
  const newest = latest?.results?.[0]?.observed_at ?? null;
  if (newest && newest >= observation.observed_at) {
    return settle({ db, key, outcome: 'skipped', code: 'no-new-window', startedAt, attempts, budget, now, rows: 0 });
  }
  const statements = [
    { sql: 'INSERT INTO account_observations (id, connection_id, observed_at, source_method, balance, equity, floating_pl, gain_pct, drawdown_pct, currency, positions_count, field_coverage) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)', params: [id('obs', key.connectionId, observation.observed_at), key.connectionId, observation.observed_at, observation.source_method ?? key.sourceMethod ?? 'unknown', num(observation.balance), num(observation.equity), num(observation.floating_pl), num(observation.gain_pct), num(observation.drawdown_pct), observation.currency ?? null, Number.isInteger(observation.positions_count) ? observation.positions_count : (result.positions?.length ?? null), JSON.stringify(observation.field_coverage ?? {})] },
    { sql: 'DELETE FROM open_positions WHERE connection_id = ? AND observed_at = ?', params: [key.connectionId, observation.observed_at] },
    { sql: 'DELETE FROM pending_orders WHERE connection_id = ? AND observed_at = ?', params: [key.connectionId, observation.observed_at] },
    ...(result.positions ?? []).map(p => ({
      sql: 'INSERT INTO open_positions (id, connection_id, observed_at, ticket, symbol, side, volume, open_price, current_price, stop_loss, take_profit, unrealized_pl, opened_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)',
      params: [id('pos', key.connectionId, observation.observed_at, p.ticket), key.connectionId, observation.observed_at, String(p.ticket), p.symbol, p.side ?? null, num(p.volume), num(p.open_price), num(p.current_price), num(p.stop_loss), num(p.take_profit), num(p.unrealized_pl), p.opened_at ?? null]
    })),
    ...(result.orders ?? []).map(o => ({
      sql: 'INSERT INTO pending_orders (id, connection_id, observed_at, ticket, symbol, side, order_type, volume, price, stop_loss, take_profit, placed_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
      params: [id('ord', key.connectionId, observation.observed_at, o.ticket), key.connectionId, observation.observed_at, String(o.ticket), o.symbol, o.side ?? null, o.order_type ?? null, num(o.volume), num(o.price), num(o.stop_loss), num(o.take_profit), o.placed_at ?? null]
    })),
    { sql: "DELETE FROM history_trades WHERE connection_id = ? AND (ticket IS NULL OR ticket = '')", params: [key.connectionId] },
    ...(result.history ?? []).map(h => ({
      sql: 'INSERT INTO history_trades (id, connection_id, ticket, symbol, side, volume, open_at, close_at, open_price, close_price, profit, comment, magic) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(connection_id, ticket) DO NOTHING',
      params: [id('hist', key.connectionId, h.ticket), key.connectionId, String(h.ticket), h.symbol ?? null, h.side ?? null, num(h.volume), h.open_at ?? null, h.close_at ?? null, num(h.open_price), num(h.close_price), num(h.profit), h.comment ?? null, h.magic ?? null]
    })),
    { sql: 'DELETE FROM history_trades WHERE connection_id = ? AND id NOT IN (SELECT id FROM history_trades WHERE connection_id = ? ORDER BY COALESCE(close_at, open_at) DESC, id DESC LIMIT 200)', params: [key.connectionId, key.connectionId] },
    { sql: "UPDATE connections SET status = 'active', last_attempt_at = ?, last_success_at = ?, updated_at = ? WHERE id = ?", params: [iso(now), observation.observed_at, iso(now), key.connectionId] }
  ];
  /* D1's batch() takes prepared statements, not {sql, params} objects, and it rejects
     oversized batches; a large history window would otherwise fail as d1_error. */
  const prepared = statements.map((statement) => db.prepare(statement.sql).bind(...statement.params));
  for (let offset = 0; offset < prepared.length; offset += BATCH_LIMIT) {
    await db.batch(prepared.slice(offset, offset + BATCH_LIMIT));
  }
  const written = statements.length;
  await db.prepare('INSERT INTO sync_runs (id, connection_id, started_at, finished_at, outcome, error_code, request_budget, requests_used, rows_written, watermark) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING')
    .bind(id('run', key.connectionId, startedAt, 'ok', attempts), key.connectionId, startedAt, iso(now), 'ok', null, budget, attempts, written, observation.observed_at)
    .run();
  return { outcome: 'ok', attempts, rows_written: written, watermark: observation.observed_at };
}

async function settle({ db, key, outcome, code, startedAt, attempts, budget, now, retryAfterMinutes = null, rows = 0 }) {
  const existing = await db.prepare('SELECT COUNT(*) AS n FROM account_observations WHERE connection_id = ?').bind(key.connectionId).all();
  const hasData = (existing?.results?.[0]?.n ?? 0) > 0;
  const status = outcome === 'deferred' ? 'deferred' : (hasData ? 'stale' : 'failed');
  await db.prepare('UPDATE connections SET status = ?, last_attempt_at = ?, updated_at = ? WHERE id = ?').bind(status, iso(now), iso(now), key.connectionId).run();
  const errorCode = retryAfterMinutes ? code + ':' + retryAfterMinutes : code;
  await db.prepare('INSERT INTO sync_runs (id, connection_id, started_at, finished_at, outcome, error_code, request_budget, requests_used, rows_written, watermark) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING')
    .bind(id('run', key.connectionId, startedAt, outcome, attempts), key.connectionId, startedAt, iso(now), outcome, errorCode, budget, attempts, rows, null)
    .run();
  return { outcome, attempts, rows_written: rows, code: errorCode };
}
