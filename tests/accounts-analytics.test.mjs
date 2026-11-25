import test from 'node:test';
import assert from 'node:assert/strict';
import { buildEquityCurve, attributeByStrategy, reconcile } from '../services/accounts/analytics.mjs';

const REGISTRY = {
  strategies: [
    {
      id: 'london',
      name: 'London Breakout',
      variants: [
        { key: 'A', magic: 42 },
        { key: 'B', comment: 'London B' }
      ]
    }
  ]
};

const codes = (result) => result.issues.map((item) => item.code);

test('the equity curve adds closing P&L chronologically and keeps floating P&L separate', () => {
  const curve = buildEquityCurve({
    startEquity: 1000,
    history: [
      { ticket: '1', close_at: '2026-11-20T15:00:00Z', profit: 10, balance: 999999 },
      { ticket: '2', close_at: '2026-11-20T16:00:00Z', profit: 5 },
      { ticket: '3', close_at: '2026-11-21T09:00:00Z', profit: -2.5 },
      { ticket: 'open-1', close_at: '2026-11-21T10:00:00Z', floating_pl: 100 }
    ]
  });

  assert.equal(curve.start_equity, 1000);
  assert.equal(curve.realized_pnl, 12.5);
  assert.equal(curve.floating_pnl, 100);
  assert.equal(curve.ending_equity, 1012.5, 'ending equity comes from startEquity plus realized P&L, never balance');
  assert.deepEqual(curve.points.map(({ date, realized_equity, cumulative_pnl }) => ({ date, realized_equity, cumulative_pnl })), [
    { date: '2026-11-20', realized_equity: 1015, cumulative_pnl: 15 },
    { date: '2026-11-21', realized_equity: 1012.5, cumulative_pnl: 12.5 }
  ]);
  assert.equal(curve.points[1].floating_pnl, 100);
  assert.deepEqual(codes(curve), ['floating-only']);
});

test('two variants of one strategy attribute separately and their combined total reconciles', () => {
  const history = [
    { ticket: 'a1', magic: 42, close_at: '2026-11-20T10:00:00Z', profit: 10 },
    { ticket: 'b1', comment: 'London B', close_at: '2026-11-20T11:00:00Z', profit: 5 },
    { ticket: 'a2', magic: '42', close_at: '2026-11-20T12:00:00Z', profit: -2 }
  ];
  const attribution = attributeByStrategy({ history, registry: REGISTRY });
  const curve = buildEquityCurve({ history, startEquity: 1000 });

  assert.deepEqual(attribution.buckets.map(({ strategy, strategy_id, variant, realized_pnl, trades }) => ({ strategy, strategy_id, variant, realized_pnl, trades })), [
    { strategy: 'London Breakout', strategy_id: 'london', variant: 'A', realized_pnl: 8, trades: 2 },
    { strategy: 'London Breakout', strategy_id: 'london', variant: 'B', realized_pnl: 5, trades: 1 }
  ]);
  assert.equal(attribution.total_pnl, 13);
  assert.equal(attribution.unattributed.trades, 0);
  assert.equal(attribution.buckets.reduce((sum, bucket) => sum + bucket.realized_pnl, 0), 13);
  assert.deepEqual(reconcile({ curve, attribution }), { ok: true, expected: 13, actual: 13 });
});

test('missing history yields an explicit issue and an empty, honest curve', () => {
  const curve = buildEquityCurve({ startEquity: 500 });
  assert.deepEqual(curve.points, []);
  assert.equal(curve.realized_pnl, 0);
  assert.equal(curve.floating_pnl, 0);
  assert.equal(curve.ending_equity, 500);
  assert.deepEqual(codes(curve), ['missing-history']);

  const attribution = attributeByStrategy({ registry: REGISTRY });
  assert.equal(attribution.total_pnl, 0);
  assert.deepEqual(attribution.buckets, []);
  assert.deepEqual(attribution.unattributed, { key: 'unattributed', strategy_id: null, strategy: 'unattributed', variant: null, realized_pnl: 0, trades: 0 });
  assert.deepEqual(codes(attribution), ['missing-history']);
  assert.deepEqual(reconcile({ curve, attribution }), { ok: true, expected: 0, actual: 0 });
});

test('rows missing P&L or a close time are reported, never silently dropped', () => {
  const curve = buildEquityCurve({
    startEquity: 100,
    history: [
      { ticket: 'no-pnl', close_at: '2026-11-20T10:00:00Z' },
      { ticket: 'no-time', profit: 3 },
      { ticket: 'ok', close_at: '2026-11-20T12:00:00Z', profit: 2 }
    ]
  });

  assert.equal(curve.realized_pnl, 2);
  assert.equal(curve.ending_equity, 102);
  assert.deepEqual(codes(curve), ['missing-pnl', 'missing-close-time']);
  assert.deepEqual(curve.points.map(({ date, realized_equity, cumulative_pnl }) => ({ date, realized_equity, cumulative_pnl })), [
    { date: '2026-11-20', realized_equity: 102, cumulative_pnl: 2 }
  ]);
});

test('duplicate rows are excluded from the count but reported with their first index', () => {
  const history = [
    { ticket: 'd1', magic: 42, close_at: '2026-11-20T10:00:00Z', profit: 10 },
    { ticket: 'd1', magic: 42, close_at: '2026-11-20T10:00:00Z', profit: 10 },
    { ticket: 'd1', magic: 42, close_at: '2026-11-20T10:00:00Z', profit: 99 }
  ];
  const curve = buildEquityCurve({ history, startEquity: 1000 });
  const attribution = attributeByStrategy({ history, registry: REGISTRY });

  assert.equal(curve.realized_pnl, 10);
  assert.equal(curve.points[0].trades, 1);
  const duplicates = curve.issues.filter((item) => item.code === 'duplicate');
  assert.equal(duplicates.length, 2);
  assert.deepEqual(duplicates.map(({ index, ticket, first_index, conflict }) => ({ index, ticket, first_index, conflict })), [
    { index: 1, ticket: 'd1', first_index: 0, conflict: false },
    { index: 2, ticket: 'd1', first_index: 0, conflict: true }
  ]);
  assert.equal(attribution.total_pnl, 10);
  assert.deepEqual(reconcile({ curve, attribution }), { ok: true, expected: 10, actual: 10 });
});

test('out-of-order rows are reported and sorted into chronological daily points', () => {
  const history = [
    { ticket: 'o2', magic: 42, close_at: '2026-11-21T10:00:00Z', profit: 5 },
    { ticket: 'o1', magic: 42, close_at: '2026-11-20T10:00:00Z', profit: 10 },
    { ticket: 'o3', magic: 42, close_at: '2026-11-22T10:00:00Z', profit: -3 }
  ];
  const curve = buildEquityCurve({ history, startEquity: 1000 });
  const attribution = attributeByStrategy({ history, registry: REGISTRY });

  assert.deepEqual(curve.points.map(({ date, realized_equity, cumulative_pnl }) => ({ date, realized_equity, cumulative_pnl })), [
    { date: '2026-11-20', realized_equity: 1010, cumulative_pnl: 10 },
    { date: '2026-11-21', realized_equity: 1015, cumulative_pnl: 15 },
    { date: '2026-11-22', realized_equity: 1012, cumulative_pnl: 12 }
  ]);
  const outOfOrder = curve.issues.filter((item) => item.code === 'out-of-order');
  assert.equal(outOfOrder.length, 1);
  assert.equal(outOfOrder[0].index, 1);
  assert.equal(outOfOrder[0].ticket, 'o1');
  assert.equal(attribution.total_pnl, 12);
  assert.deepEqual(reconcile({ curve, attribution }), { ok: true, expected: 12, actual: 12 });
});

test('an empty account produces no points, no invented buckets and reconciles at zero', () => {
  const curve = buildEquityCurve({ history: [], startEquity: 1000 });
  const attribution = attributeByStrategy({ history: [], registry: REGISTRY });

  assert.deepEqual(curve, {
    start_equity: 1000,
    realized_pnl: 0,
    floating_pnl: 0,
    ending_equity: 1000,
    points: [],
    issues: []
  });
  assert.equal(attribution.total_pnl, 0);
  assert.deepEqual(attribution.buckets, []);
  assert.equal(attribution.unattributed.trades, 0);
  assert.deepEqual(attribution.issues, []);
  assert.deepEqual(reconcile({ curve, attribution }), { ok: true, expected: 0, actual: 0 });
});

test('reconcile reports a mismatch instead of hiding it', () => {
  const curve = { realized_pnl: 10, points: [] };
  const attribution = { buckets: [{ key: 'x::A', strategy: 'X', realized_pnl: 9 }], unattributed: { realized_pnl: 0 } };
  assert.deepEqual(reconcile({ curve, attribution }), { ok: false, expected: 10, actual: 9 });
});

test('unmapped trades land in an explicit unattributed bucket and still reconcile', () => {
  const history = [
    { ticket: 'u1', magic: 999, close_at: '2026-11-20T10:00:00Z', profit: 7 },
    { ticket: 'u2', comment: 'Mystery', close_at: '2026-11-20T11:00:00Z', profit: 3 },
    { ticket: 'm1', magic: 42, close_at: '2026-11-20T12:00:00Z', profit: 10 }
  ];
  const attribution = attributeByStrategy({ history, registry: { strategies: [{ id: 'london', name: 'London Breakout', variants: [{ key: 'A', magic: 42 }] }] } });
  const curve = buildEquityCurve({ history, startEquity: 1000 });

  assert.deepEqual(attribution.buckets.map(({ strategy, variant, realized_pnl, trades }) => ({ strategy, variant, realized_pnl, trades })), [
    { strategy: 'London Breakout', variant: 'A', realized_pnl: 10, trades: 1 },
    { strategy: 'unattributed', variant: null, realized_pnl: 10, trades: 2 }
  ]);
  assert.equal(attribution.unattributed.trades, 2);
  assert.equal(attribution.unattributed.realized_pnl, 10);
  assert.equal(attribution.total_pnl, 20);
  assert.equal(attribution.issues.filter((item) => item.code === 'unattributed').length, 2);
  assert.deepEqual(reconcile({ curve, attribution }), { ok: true, expected: 20, actual: 20 });
});
