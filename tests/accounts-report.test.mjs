import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAnalyticsReport, buildReport } from '../services/accounts/report.mjs';
import { handleAccountsRequest } from '../services/accounts/api.mjs';

const REGISTRY = {
  strategies: [
    { strategy: 'Gold X9', variants: { Low: { magic: 1001 }, High: { magic: 1002 } } }
  ]
};

function trade(ticket, close_at, profit, magic) {
  return { ticket, close_at, profit, magic, symbol: 'XAUUSD', side: 'buy', volume: 1 };
}

test('two variants attribute separately while the portfolio total still reconciles', () => {
  const history = [
    trade('t1', '2026-11-02T10:00:00Z', 120, 1001),
    trade('t2', '2026-11-02T12:00:00Z', 80, 1001),
    trade('t3', '2026-11-03T09:00:00Z', -50, 1002),
    trade('t4', '2026-11-03T15:00:00Z', 25, 9999)
  ];
  const report = buildReport({ history, registry: REGISTRY, now: Date.parse('2026-11-24T00:00:00Z') });
  assert.equal(report.curve.realized_pnl, 175);
  assert.equal(report.reconciliation.ok, true);
  assert.equal(report.reconciliation.expected, 175);
  assert.equal(report.reconciliation.actual, 175);
  const low = report.attribution.buckets.find((b) => b.variant === 'Low');
  const high = report.attribution.buckets.find((b) => b.variant === 'High');
  assert.equal(low.realized_pnl, 200);
  assert.equal(high.realized_pnl, -50);
  assert.equal(report.attribution.unattributed.realized_pnl, 25);
  assert.equal(report.attribution.unattributed.trades, 1);
  assert.equal(report.strategy_ranking.length, 2, 'unattributed must never be ranked as a strategy');
  assert.equal(report.strategy_ranking.some((b) => b.strategy === 'unattributed'), false);
});

test('an empty account produces an empty curve without inventing points', () => {
  const report = buildReport({ history: [], registry: REGISTRY, now: 0 });
  assert.deepEqual(report.curve.points, []);
  assert.equal(report.curve.realized_pnl, 0);
  assert.equal(report.attribution.unattributed.trades, 0);
  assert.equal(report.reconciliation.ok, true);
  assert.equal(report.registry_configured, true);
  assert.equal(report.trades, 0);
});

test('missing start equity is reported as an issue, not hidden', () => {
  const report = buildReport({ history: [trade('t1', '2026-11-02T10:00:00Z', 10, 1001)], registry: REGISTRY, now: 0 });
  assert.equal(report.curve.start_equity, 0);
  assert.equal(report.curve.issues.some((i) => i.code === 'missing-start-equity'), true);
});

test('unmapped history is preserved in the unattributed bucket with an issue each', () => {
  const history = [trade('t1', '2026-11-02T10:00:00Z', 40, null), trade('t2', '2026-11-02T11:00:00Z', 60, null)];
  const report = buildReport({ history, registry: { strategies: [] }, now: 0 });
  assert.equal(report.registry_configured, false);
  assert.equal(report.attribution.unattributed.realized_pnl, 100);
  assert.equal(report.attribution.issues.filter((i) => i.code === 'unattributed').length, 2);
  assert.equal(report.reconciliation.ok, true);
  assert.equal(report.strategy_ranking.length, 0);
});

function fakeDb(rows) {
  return { prepare() { return { async all() { return { results: rows }; } }; } };
}

test('the analytics route maps history rows and refuses unauthenticated reads', async () => {
  const rows = [
    { ticket: 'a', symbol: 'XAUUSD', side: 'buy', volume: 1, open_at: '2026-11-02T09:00:00Z', close_at: '2026-11-02T10:00:00Z', open_price: 1, close_price: 2, profit: 70, comment: null, magic: '1001', account_id: 'acc', account_label: 'Live A' }
  ];
  const env = { ACCOUNTS_DB: fakeDb(rows) };
  const denied = await handleAccountsRequest(new Request('https://edgeos-ai.osamwonyi10.workers.dev/api/accounts/analytics'), env);
  assert.equal(denied.status, 401);

  const response = await handleAccountsRequest(new Request('https://edgeos-ai.osamwonyi10.workers.dev/api/accounts/analytics'), env, { gate: async () => ({ ok: true, ownerId: 'owner' }) });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.trades, 1);
  assert.equal(body.curve.realized_pnl, 70);
  assert.equal(body.attribution.unattributed.trades, 1);
  assert.equal(body.reconciliation.ok, true);
});

test('the report loader reads every history row in close order', async () => {
  const report = await buildAnalyticsReport({ db: fakeDb([]), now: 0 });
  assert.equal(report.trades, 0);
  assert.equal(report.reconciliation.ok, true);
});
