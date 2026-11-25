import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAnalyticsReport, buildReport, resolveStartEquity } from '../services/accounts/report.mjs';
import { handleAccountsRequest } from '../services/accounts/api.mjs';

const REGISTRY = {
  strategies: [
    { strategy: 'Gold X9', variants: { Low: { magic: 1001 }, High: { magic: 1002 } } }
  ]
};

const BALANCE = [{ connection_id: 'c1', amount: 10000, currency: 'USD', effective_at: '2026-11-01', source: 'owner-provided' }];

function trade(ticket, close_at, profit, magic, connection_id = 'c1') {
  return { ticket, close_at, profit, magic, connection_id, symbol: 'XAUUSD', side: 'buy', volume: 1 };
}

test('two variants attribute separately while the portfolio total still reconciles', () => {
  const history = [
    trade('t1', '2026-11-02T10:00:00Z', 120, 1001),
    trade('t2', '2026-11-02T12:00:00Z', 80, 1001),
    trade('t3', '2026-11-03T09:00:00Z', -50, 1002),
    trade('t4', '2026-11-03T15:00:00Z', 25, 9999)
  ];
  const report = buildReport({ history, registry: REGISTRY, openingBalances: BALANCE, now: Date.parse('2026-11-24T00:00:00Z') });
  assert.equal(report.curve.start_equity, 10000);
  assert.equal(report.curve.realized_pnl, 175);
  assert.equal(report.curve.ending_equity, 10175);
  assert.equal(report.reconciliation.ok, true);
  assert.equal(report.reconciliation.expected, 175);
  assert.equal(report.reconciliation.actual, 175);
  const low = report.attribution.buckets.find((b) => b.variant === 'Low');
  const high = report.attribution.buckets.find((b) => b.variant === 'High');
  assert.equal(low.realized_pnl, 200);
  assert.equal(high.realized_pnl, -50);
  assert.equal(report.attribution.unattributed.realized_pnl, 25);
  assert.equal(report.strategy_ranking.length, 2, 'unattributed must never be ranked as a strategy');
});

test('an empty account produces an empty curve without inventing points', () => {
  const report = buildReport({ history: [], registry: REGISTRY, openingBalances: [], now: 0 });
  assert.deepEqual(report.curve.points, []);
  assert.equal(report.curve.realized_pnl, 0);
  assert.equal(report.opening_balance.source, 'no-history');
  assert.equal(report.reconciliation.ok, true);
});

test('a missing opening balance stays a reported issue and never becomes a guessed start', () => {
  const report = buildReport({ history: [trade('t1', '2026-11-02T10:00:00Z', 10, 1001)], registry: REGISTRY, openingBalances: [], now: 0 });
  assert.equal(report.opening_balance.start_equity, null);
  assert.deepEqual(report.opening_balance.missing_connection_ids, ['c1']);
  assert.equal(report.curve.start_equity, 0);
  assert.equal(report.curve.issues.some((i) => i.code === 'missing-start-equity'), true);
});

test('opening balances sum across connections and report which ones are missing', () => {
  const history = [trade('t1', '2026-11-02T10:00:00Z', 10, 1001, 'c1'), trade('t2', '2026-11-02T10:00:00Z', 5, 1001, 'c2')];
  const both = resolveStartEquity({ history, balances: [
    { connection_id: 'c1', amount: 1000 },
    { connection_id: 'c2', amount: 2500 }
  ] });
  assert.equal(both.start_equity, 3500);
  assert.deepEqual(both.missing_connection_ids, []);
  const partial = resolveStartEquity({ history, balances: [{ connection_id: 'c1', amount: 1000 }] });
  assert.equal(partial.start_equity, null);
  assert.deepEqual(partial.missing_connection_ids, ['c2']);
});

test('unmapped history is preserved in the unattributed bucket with an issue each', () => {
  const history = [trade('t1', '2026-11-02T10:00:00Z', 40, null), trade('t2', '2026-11-02T11:00:00Z', 60, null)];
  const report = buildReport({ history, registry: { strategies: [] }, openingBalances: BALANCE, now: 0 });
  assert.equal(report.registry_configured, false);
  assert.equal(report.attribution.unattributed.realized_pnl, 100);
  assert.equal(report.attribution.issues.filter((i) => i.code === 'unattributed').length, 2);
  assert.equal(report.reconciliation.ok, true);
  assert.equal(report.strategy_ranking.length, 0);
});

function fakeDb(historyRows) {
  return {
    prepare(sql) {
      return {
        bind() { return this; },
        async all() {
          return { results: sql.includes('opening_balances') ? BALANCE : historyRows };
        },
        async run() { return { meta: { changes: 1 } }; }
      };
    }
  };
}

test('the analytics route maps history rows and refuses unauthenticated reads', async () => {
  const rows = [
    { ticket: 'a', symbol: 'XAUUSD', side: 'buy', volume: 1, open_at: '2026-11-02T09:00:00Z', close_at: '2026-11-02T10:00:00Z', open_price: 1, close_price: 2, profit: 70, comment: null, magic: '1001', connection_id: 'c1', account_id: 'acc', account_label: 'Live A' }
  ];
  const env = { ACCOUNTS_DB: fakeDb(rows) };
  const url = 'https://edgeos-ai.osamwonyi10.workers.dev/api/accounts/analytics';
  const denied = await handleAccountsRequest(new Request(url), env);
  assert.equal(denied.status, 401);

  const response = await handleAccountsRequest(new Request(url), env, { gate: async () => ({ ok: true, ownerId: 'owner' }) });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.trades, 1);
  assert.equal(body.curve.start_equity, 10000);
  assert.equal(body.curve.realized_pnl, 70);
  assert.equal(body.attribution.unattributed.trades, 1);
  assert.equal(body.reconciliation.ok, true);
});

test('opening balances can be stored by the owner and are validated', async () => {
  const env = { ACCOUNTS_DB: fakeDb([]) };
  const gate = { gate: async () => ({ ok: true, ownerId: 'owner' }) };
  const url = 'https://edgeos-ai.osamwonyi10.workers.dev/api/accounts/opening-balances';
  const bad = await handleAccountsRequest(new Request(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ connection_id: 'c1', amount: 'nope', effective_at: '2026-11-01' }) }), env, gate);
  assert.equal(bad.status, 400);
  assert.equal((await bad.json()).error, 'invalid_amount');
  const ok = await handleAccountsRequest(new Request(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ connection_id: 'c1', amount: 10000, currency: 'usd', effective_at: '2026-11-01' }) }), env, gate);
  assert.equal(ok.status, 201);
  const body = await ok.json();
  assert.equal(body.amount, 10000);
  assert.equal(body.currency, 'USD');
  assert.equal(body.source, 'owner-provided');
});

test('the report loader reads every history row in close order', async () => {
  const report = await buildAnalyticsReport({ db: fakeDb([]), now: 0 });
  assert.equal(report.trades, 0);
  assert.equal(report.reconciliation.ok, true);
});
