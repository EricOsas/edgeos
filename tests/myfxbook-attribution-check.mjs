import assert from 'node:assert/strict';
import { normalizeAccountView } from '../services/myfxbook/contracts.mjs';
import '../js/attribution.js';
const { realizedCurves, strategyKey } = globalThis.EdgeOSAttribution;
const account = normalizeAccountView({ id: 1, accountId: '1234' }, {
  recentHistory: [{ symbol: 'EURUSD', magicNumber: 42, commentary: '  London breakout  ', profit: 1.25, openTime: '2026-11-14 10:00' }]
});
assert.deepEqual({ magic: account.recentHistory[0].magic, comment: account.recentHistory[0].comment }, {
  magic: 42, comment: 'London breakout'
});
const curves = realizedCurves([
  { magic: 42, comment: 'ignored when magic exists', profit: 10, timeText: '2026-11-14T10:00:00Z' },
  { comment: 'London', profit: -4, timeText: '2026-11-14T10:02:00Z' },
  { magic: 42, profit: 3, timeText: '2026-11-14T10:01:00Z' },
  { symbol: 'EURUSD', profit: 99, timeText: '2026-11-14T10:03:00Z' },
  { magic: 7, profit: null, timeText: '2026-11-14T10:04:00Z' },
  { magic: 8, profit: 8, timeText: 'not-a-time' }
]);
assert.equal(strategyKey({ magic: 0, comment: 'fallback' }), 'Magic #0');
assert.deepEqual(curves.series.map(({ key, trades, net, points }) => ({ key, trades, net, values: points.map(p => p.v) })), [
  { key: 'Magic #42', trades: 2, net: 13, values: [10, 13] },
  { key: 'London', trades: 1, net: -4, values: [-4] }
]);
assert.deepEqual(curves.combined.map(p => p.v), [10, 13, 9]);
assert.equal(curves.skipped, 3);
assert.throws(() => realizedCurves([null]), { name: 'TypeError', message: 'Trade history rows must be objects' });
assert.deepEqual(realizedCurves({ recentHistory: [] }), { series: [], combined: [], skipped: 0 });
console.log('Myfxbook attribution and realized-curve aggregation: pass.');
