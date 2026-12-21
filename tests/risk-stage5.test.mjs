import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const source = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
function engine() {
  const start = source.indexOf('  /* RISK5-ENGINE-START */');
  const end = source.indexOf('  /* RISK5-ENGINE-END */');
  assert(start >= 0 && end > start, 'Stage 5 engine block exists');
  return vm.runInNewContext(source.slice(start, end) + '\n({RK5, rkSha256Hex, rkStage5Identity, rkStage5Seed, rk5PathLength, rk5SessionDate, rk5TradingDayBasis, rk5ActivityDayCounts, rk5PathMetrics, rk5FillBlocks, rk5Rng, rk5Quantile, rk5Percentiles, rk5BlockBootstrap, rk5Dd95Star, rk5Permutations, rk5Analyse})');
}
const num = v => Number(v);
const fixture = (n, step = 7) => Array.from({ length: n }, (_, i) => ((i * step) % 23) - 11);

const strategy = { platform: 'NT8', name: 'Synthetic Sample', instrument: 'NQ', commission_cashflow_sum_usd: -100, quality: { profit_semantics: 'Net of commission' } };
const profile = { parameters: [{ name: 'Band multiplier', value: '1.7' }, { name: 'Sizing', value: 'Fixed 1 contract' }] };
const rowsOf = values => values.map((net_pnl, i) => ({ exit_timestamp: '2020-01-' + String((i % 28) + 1).padStart(2, '0') + ' 10:00:00', net_pnl, quantity: 1 }));

function context(api, values, extra = {}) {
  const rows = rowsOf(values);
  return {
    key: 'test-key',
    identity: api.rkStage5Identity(strategy, profile, rows),
    values: Float64Array.from(values),
    rows,
    length: api.rk5PathLength(values.length, 60),
    days: 60,
    trading: { available: true, days: 60, basis: 'test declared session calendar' },
    variable: false,
    quantityNote: '',
    scope: values.length + ' completed trades',
    scopeDetail: values.length + ' trades · 60 recorded trading days',
    meanMedian: '$0 / $0',
    unavailable: ['deferred-marker'],
    ...extra
  };
}
const tick = { async tick() {} };

test('SHA-256 matches the standard vectors and Node for unicode input', () => {
  const api = engine();
  assert.equal(api.rkSha256Hex(''), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  assert.equal(api.rkSha256Hex('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  for (const text of ['Sigma ORB', 'NQ × 252 ÷ D', 'naïve ☃', 'x'.repeat(200)]) {
    assert.equal(api.rkSha256Hex(text), crypto.createHash('sha256').update(text, 'utf8').digest('hex'), text);
  }
});

test('Stage 5 identity records missing version and derives reproducible method seeds', () => {
  const api = engine();
  const rows = rowsOf(fixture(30));
  const identity = api.rkStage5Identity(strategy, profile, rows);
  assert.equal(identity.strategyKey, 'NT8::Synthetic Sample');
  assert.equal(identity.evidenceClass, 'LEGACY-RISK-EVIDENCE');
  assert.equal(identity.identityComplete, false);
  assert.equal(identity.components.strategy_version, null);
  assert.equal(identity.components.config_hash, crypto.createHash('sha256').update(JSON.stringify({ platform: 'NT8', instrument: 'NQ', parameters: profile.parameters })).digest('hex'));
  assert(identity.missing.some(line => line.startsWith('strategy_version')));
  assert(identity.concatOrder.includes('stage_code'));
  const a = api.rkStage5Seed(identity, api.RK5.stageA);
  const b = api.rkStage5Seed(identity, api.RK5.stageB);
  assert.equal(a, api.rkStage5Seed(api.rkStage5Identity(strategy, profile, rows), api.RK5.stageA));
  assert.notEqual(a, b);
  assert(Number.isInteger(a) && a >= 0 && a <= 0xffffffff);
  const changed = api.rkStage5Identity({ ...strategy, commission_cashflow_sum_usd: -250 }, profile, rows);
  assert.notEqual(api.rkStage5Seed(changed, api.RK5.stageA), a);
  const otherFeed = api.rkStage5Identity(strategy, profile, rows.slice(1));
  assert.notEqual(api.rkStage5Seed(otherFeed, api.RK5.stageA), a);
  const noProfile = api.rkStage5Identity(strategy, null, rows);
  assert.equal(noProfile.components.config_hash, null);
  assert(noProfile.missing.some(line => line.startsWith('config_hash')));
});

test('Path metrics match a hand-worked drawdown fixture', () => {
  const api = engine();
  const m = api.rk5PathMetrics(Float64Array.from([10, -4, -8, 3, 10, -2]), 6);
  assert.equal(m.maxDd, 12);
  assert.equal(m.worstStreak, 2);
  assert.equal(m.troughAt, 3);
  assert.equal(m.recoveryAt, 5);
  assert.equal(m.final, 9);
  const open = api.rk5PathMetrics(Float64Array.from([5, -6]), 2);
  assert.equal(open.maxDd, 6);
  assert.equal(open.recoveryAt, null);
});

test('Path length is round(N x 252 / D) only from an established trading-day count D', () => {
  const api = engine();
  assert.equal(api.rk5PathLength(1066, 1783), 151);
  assert.equal(api.rk5PathLength(1760, 1786), 248);
  assert.equal(api.rk5PathLength(10, 0), 0);
  assert.equal(api.rk5PathLength(100, 252), 100);
  assert.equal(api.rk5PathLength(100, 504), 50);
});

test('Zero SHA-256 prefix seed is preserved exactly and zero is a valid RNG state', () => {
  const start = source.indexOf('  /* RISK5-ENGINE-START */');
  const end = source.indexOf('  /* RISK5-ENGINE-END */');
  const zeroApi = vm.runInNewContext(source.slice(start, end) +
    '\n;rkSha256Hex = function () { return "00000000" + "0".repeat(56); }; ({RK5, rkStage5Seed, rk5Rng});');
  const identity = { components: { strategy_version: null, config_hash: null, feed_revision_hash: null, cost_hash: null } };
  assert.equal(zeroApi.rkStage5Seed(identity, zeroApi.RK5.stageA), 0);
  assert.equal(zeroApi.rkStage5Seed(identity, zeroApi.RK5.stageB), 0);
  const rng0 = zeroApi.rk5Rng(0);
  assert.equal(rng0(), ((0 * 1664525 + 0x3c6ef35f) >>> 0) / 0x100000000);
  assert.notEqual(zeroApi.rk5Rng(0)(), zeroApi.rk5Rng(1)());
});

test('Trading-day basis honours platform session boundaries, holidays, zero-trade sessions and the selected period', () => {
  const api = engine();
  const nt8 = {
    platform: 'NT8', boundary: '17:00',
    sessions: ['2020-12-30', '2020-12-31', '2021-01-04', '2021-01-05']
  };
  assert.equal(api.rk5SessionDate('2020-12-31T16:59:59', nt8), '2020-12-31');
  assert.equal(api.rk5SessionDate('2020-12-30T17:00:00', nt8), '2020-12-31');
  assert.equal(api.rk5SessionDate('2021-01-03T18:00:00', nt8), '2021-01-04');
  assert.equal(api.rk5SessionDate('2021-01-01T10:00:00', nt8), null, 'exchange holiday rejected');
  assert.equal(api.rk5SessionDate('2021-01-02T10:00:00', nt8), null, 'closed weekend rejected');

  const full = api.rk5TradingDayBasis('NT8', ['2020-12-30T10:00:00', '2021-01-05T10:00:00'], nt8);
  assert.equal(full.available, true);
  assert.equal(full.days, 4, 'includes zero-trade sessions 2020-12-31 and 2021-01-04');
  assert.match(full.basis, /NT8 declared session calendar/);
  assert.equal(api.rk5PathLength(10, full.days), 630);

  const period = api.rk5TradingDayBasis('NT8', ['2021-01-04T10:00:00', '2021-01-05T10:00:00'], nt8);
  assert.equal(period.available, true);
  assert.equal(period.days, 2, 'selected-period filtering keeps only its own sessions');
  assert.equal(full.days, 4, 'a filtered scope never mutates the full-scope count');

  const activeOnly = api.rk5TradingDayBasis('NT8', ['2020-12-30T10:00:00', '2021-01-05T10:00:00'], nt8);
  assert.equal(activeOnly.days, 4, 'D is not inferred from dates that traded');
  assert.equal(api.rk5ActivityDayCounts([
    { date: '2020-12-30', closed_rows: 2, source_events: 4 },
    { date: '2020-12-31', closed_rows: 0, source_events: 0 },
    { date: '2021-01-04', closed_rows: 1, source_events: 2 }
  ]).active, 2);
  assert.equal(api.rk5ActivityDayCounts([
    { date: '2020-12-30', closed_rows: 2, source_events: 4 },
    { date: '2020-12-31', closed_rows: 0, source_events: 0 }
  ]).zero, 1, 'zero-trade rows are counted separately');

  const mt5 = { platform: 'MT5', boundary: '00:00', sessions: ['2021-12-31', '2022-01-03'] };
  assert.equal(api.rk5SessionDate('2021-12-31T23:59:00', mt5), '2021-12-31');
  const mt5Scope = api.rk5TradingDayBasis('MT5', ['2021-12-31T23:59:00', '2022-01-03T00:01:00'], mt5);
  assert.equal(mt5Scope.days, 2, 'broker session boundary keeps year-end dates on their own server day');
  assert.doesNotMatch(mt5Scope.basis, /Monday-Friday/);

  const mismatched = api.rk5TradingDayBasis('NT8', ['2020-12-30T10:00:00'], mt5);
  assert.equal(mismatched.available, false);
  assert.match(mismatched.reason, /^UNAVAILABLE/);
});

test('Malformed declared calendars fail closed instead of inflating or mis-sorting D', () => {
  const api = engine();
  const ts = ['2021-01-04T10:00:00', '2021-01-05T10:00:00'];
  const bad = [
    [{ platform: 'NT8', sessions: ['2021-01-04', '2021-01-05'] }, /explicit HH:MM session boundary/],
    [{ platform: 'NT8', boundary: '', sessions: ['2021-01-04', '2021-01-05'] }, /explicit HH:MM session boundary/],
    [{ platform: 'NT8', boundary: '5pm', sessions: ['2021-01-04', '2021-01-05'] }, /boundary/],
    [{ platform: 'NT8', boundary: '24:00', sessions: ['2021-01-04', '2021-01-05'] }, /boundary/],
    [{ platform: 'NT8', boundary: '17:60', sessions: ['2021-01-04', '2021-01-05'] }, /boundary/],
    [{ platform: 'NT8', boundary: '17:00:00', sessions: ['2021-01-04', '2021-01-05'] }, /boundary/],
    [{ platform: 'NT8', boundary: '17:00', sessions: ['2021-01-04', '2021-02-30'] }, /non-existent/],
    [{ platform: 'NT8', boundary: '17:00', sessions: ['2021-02-29'] }, /non-existent/],
    [{ platform: 'NT8', boundary: '17:00', sessions: ['2021-01-04', '01/05/2021'] }, /invalid session date/],
    [{ platform: 'NT8', boundary: '17:00', sessions: ['2021-01-04', '2021-01-04', '2021-01-05'] }, /more than once/],
    [{ platform: 'NT8', boundary: '17:00', sessions: ['2021-01-05', '2021-01-04'] }, /strictly ascending/],
    [{ platform: 'NT8', boundary: '17:00', sessions: ['2021-01-04', '2021-01-05', '2021-01-04'] }, /strictly ascending/]
  ];
  for (const [calendar, pattern] of bad) {
    const basis = api.rk5TradingDayBasis('NT8', ts, calendar);
    assert.equal(basis.available, false, JSON.stringify(calendar));
    assert.equal(basis.days, null);
    assert.match(basis.reason, /^UNAVAILABLE/);
    assert.match(basis.reason, pattern);
  }
  assert.equal(api.rk5SessionDate('2021-01-04T10:00:00', { boundary: 'nope', sessions: ['2021-01-04'] }), null, 'malformed boundary never silently compares');
});

test('Malformed or time-less export timestamps fail closed instead of defaulting to midnight', () => {
  const api = engine();
  const calendar = { platform: 'NT8', boundary: '17:00', sessions: ['2021-01-04', '2021-01-05'] };
  for (const ts of ['2021-01-04', '2021-01-04 10', '2021-01-04 25:00:00', '2021-01-04 ab:cd:ef', '2021-01-04T10:00:99', '2021-02-30 10:00:00', null, '']) {
    assert.equal(api.rk5SessionDate(ts, calendar), null, JSON.stringify(ts));
    const basis = api.rk5TradingDayBasis('NT8', [ts], calendar);
    assert.equal(basis.available, false, JSON.stringify(ts));
    assert.equal(basis.days, null);
    assert.match(basis.reason, /^UNAVAILABLE/);
    assert.match(basis.reason, /timestamp/);
  }
  assert.equal(api.rk5SessionDate('2021-01-04 16:59:59', calendar), '2021-01-04');
  assert.equal(api.rk5SessionDate('2021-01-04 17:00:00', calendar), '2021-01-05');
  assert.equal(api.rk5SessionDate('2021-01-04 10:00:00', { sessions: ['2021-01-04'] }), null, 'missing boundary rejected here too');
  assert.equal(api.rk5TradingDayBasis('NT8', ['2021-01-04 10:00:00'], calendar).available, true);
  const midnight = { platform: 'MT5', boundary: '00:00', sessions: ['2021-12-31', '2022-01-03'] };
  const explicit = api.rk5TradingDayBasis('MT5', ['2021-12-31 23:59:00', '2022-01-03 00:01:00'], midnight);
  assert.equal(explicit.available, true);
  assert.equal(explicit.boundary, '00:00');
  assert.match(explicit.basis, /boundary 00:00/);
});

test('Export timestamps accept only the exact export-clock grammar', () => {
  const api = engine();
  const calendar = { platform: 'NT8', boundary: '17:00', sessions: ['2021-01-04', '2021-01-05'] };
  for (const ts of ['2021-01-04 10:00', '2021-01-04 10:00:59', '2021-01-04T10:00', '2021-01-04T10:00:59']) {
    assert.equal(api.rk5SessionDate(ts, calendar), '2021-01-04', ts);
  }
  assert.equal(api.rk5SessionDate('2021-01-04T17:00:00', calendar), '2021-01-05', 'NT8 boundary still rolls forward');
  for (const ts of [
    '2021-01-04 10:00:00Z', '2021-01-04T10:00:00Z', '2021-01-04 10:00Z',
    '2021-01-04 10:00:00+02:00', '2021-01-04T10:00+02:00',
    '2021-01-04 10:00:00.5', '2021-01-04 10:00:59.999',
    ' 2021-01-04 10:00:00', '2021-01-04 10:00:00 ', '2021-01-04 10:00:00\n', '2021-01-04 10:00:00\r', '2021-01-04 10:00:00\r\n',
    '2021-01-04 24:00:00', '2021-01-04 10:60:00', '2021-01-04 10:00:60', '2021-01-04 10'
  ]) {
    assert.equal(api.rk5SessionDate(ts, calendar), null, JSON.stringify(ts));
    const basis = api.rk5TradingDayBasis('NT8', [ts], calendar);
    assert.equal(basis.available, false, JSON.stringify(ts));
    assert.equal(basis.days, null);
    assert.match(basis.reason, /^UNAVAILABLE/);
    assert.match(basis.reason, /timestamp/);
  }
  const explicit = { platform: 'MT5', boundary: '00:00', sessions: ['2021-12-31', '2022-01-03'] };
  assert.equal(api.rk5SessionDate('2022-01-03T00:00', explicit), '2022-01-03', 'explicit midnight still valid');
});

test('Every current real exit_timestamp matches the exact export-clock grammar', () => {
  const api = engine();
  const data = JSON.parse(fs.readFileSync(new URL('../data/strategy-trades.json', import.meta.url), 'utf8'));
  const grammar = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?(?![\s\S])/;
  let rows = 0;
  for (const key of Object.keys(data)) {
    const platform = data[key].platform;
    const stamps = (data[key].rows || []).map(row => row.exit_timestamp);
    const matchable = stamps.filter(ts => typeof ts === 'string' && grammar.test(ts));
    assert.equal(matchable.length, stamps.length, key + ' has only exact-grammar exit timestamps');
    rows += stamps.length;
    if (!stamps.length) continue;
    const calendar = { platform, boundary: '00:00', sessions: [...new Set(stamps.map(ts => ts.slice(0, 10)))].sort() };
    for (const ts of stamps) assert.ok(api.rk5SessionDate(ts, calendar), key + ' ' + ts);
  }
  assert.equal(rows, 14246, 'verified current real exit_timestamp row count');
});

test('Runtime data without a verified platform calendar keeps Method A path length and results UNAVAILABLE', async () => {
  const api = engine();
  const data = JSON.parse(fs.readFileSync(new URL('../data/strategy-trades.json', import.meta.url), 'utf8'));
  for (const key of ['NT8::Sigma ORB', 'MT5::NQ Precision Bot']) {
    const entry = data[key];
    const platform = entry.platform;
    assert.equal(entry.trading_calendar, undefined, key + ' carries no verified session calendar');
    const basis = api.rk5TradingDayBasis(platform, entry.rows.map(row => row.exit_timestamp), entry.trading_calendar || null);
    assert.equal(basis.available, false, key + ' D is not approximated');
    assert.match(basis.reason, /^UNAVAILABLE/);
    assert.match(basis.reason, /Monday–Friday calendar/);
    assert.equal(basis.days, null);
  }

  const values = fixture(40);
  const ctx = context(api, values, {
    length: null,
    days: null,
    trading: { available: false, days: null, reason: 'UNAVAILABLE — test missing platform calendar' }
  });
  const result = await api.rk5Analyse(ctx, tick, () => {}, { paths: 32, outer: 3, permutations: 20 });
  assert.equal(result.methodA.available, false);
  assert.equal(result.methodA.blocks.length, 0);
  assert(result.methodA.unavailable.includes('UNAVAILABLE — test missing platform calendar'));
  assert.equal(result.methodB.available, true, 'Method B still runs for fixed-size trades');
});

test('Block resampling copies only whole consecutive source blocks', () => {
  const api = engine();
  const src = Float64Array.from(Array.from({ length: 40 }, (_, i) => i + 1));
  const rng = api.rk5Rng(12345);
  const out = new Float64Array(60);
  api.rk5FillBlocks(src, 5, 60, rng, out);
  for (let i = 0; i < out.length; i += 5) {
    const first = out[i];
    const start = src.indexOf(first);
    assert(start >= 0, 'value comes from the sample');
    for (let k = 0; k < 5 && i + k < out.length; k++) {
      const expect = start + k < src.length ? src[start + k] : null;
      if (expect !== null) assert.equal(out[i + k], expect, 'block stays contiguous');
    }
  }
  assert.throws(() => api.rk5FillBlocks(src, 41, 10, rng, out));
});

test('Block bootstrap is deterministic, ordered and rejects impossible block lengths', async () => {
  const api = engine();
  assert.deepEqual(Array.from(api.RK5.blocks), [5, 10, 20]);
  assert.equal(api.RK5.paths, 5000);
  assert.equal(api.RK5.outer, 500);
  assert.equal(api.RK5.outerBlock, 10);
  assert.equal(api.RK5.innerBlock, 10);
  assert.equal(api.RK5.permutations, 10000);
  const src = Float64Array.from(fixture(120));
  const a = await api.rk5BlockBootstrap(src, 10, 60, 987654321, { paths: 200 });
  const b = await api.rk5BlockBootstrap(src, 10, 60, 987654321, { paths: 200 });
  assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)));
  const c = await api.rk5BlockBootstrap(src, 10, 60, 123456789, { paths: 200 });
  assert.notEqual(a.dd95, c.dd95);
  const p = a.percentiles;
  const keys = ['1', '5', '10', '25', '50', '75', '90', '95', '99'];
  for (let i = 1; i < keys.length; i++) assert(p[keys[i - 1]] <= p[keys[i]], 'percentiles ascend');
  assert.equal(a.dd95, p['95']);
  assert.equal(a.paths, 200);
  assert.equal(a.length, 60);
  await assert.rejects(() => api.rk5BlockBootstrap(src, 121, 60, 1, { paths: 10 }), /Block length exceeds sample length/);
  await assert.rejects(() => api.rk5BlockBootstrap(src, 10, 9, 1, { paths: 10 }), /Block length exceeds sample length/);
});

test('DD95* runs the documented outer/inner counts and reports the 90th percentile', async () => {
  const api = engine();
  const src = Float64Array.from(fixture(80));
  const result = await api.rk5Dd95Star(src, 50, 42, tick, { outer: 8, paths: 40 });
  assert.equal(result.outer, 8);
  assert.equal(result.paths, 40);
  assert.equal(result.outerBlock, 10);
  assert.equal(result.innerBlock, 10);
  assert(Number.isFinite(result.dd95Star));
  assert(result.dd95Star >= result.median, '90th percentile is not below the median');
  assert(result.median >= result.p05);
  const repeat = await api.rk5Dd95Star(src, 50, 42, tick, { outer: 8, paths: 40 });
  assert.equal(result.dd95Star, repeat.dd95Star);
});

test('Trade-order permutations keep the multiset and the final aggregate P&L', async () => {
  const api = engine();
  const values = fixture(40);
  const src = Float64Array.from(values);
  const before = Array.from(src);
  const a = await api.rk5Permutations(src, 20241201, tick, { paths: 300 });
  const b = await api.rk5Permutations(src, 20241201, tick, { paths: 300 });
  assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)));
  const sum = values.reduce((total, v) => total + v, 0);
  assert.equal(a.finalNet, sum);
  assert.equal(a.lastFinal, sum);
  assert.deepEqual(Array.from(src), before);
  assert.equal(a.historical.maxDd, api.rk5PathMetrics(src, src.length).maxDd);
  const keys = ['1', '5', '10', '25', '50', '75', '90', '95', '99'];
  for (let i = 1; i < keys.length; i++) {
    assert(a.percentiles.maxDd[keys[i - 1]] <= a.percentiles.maxDd[keys[i]]);
    assert(a.percentiles.streak[keys[i - 1]] <= a.percentiles.streak[keys[i]]);
  }
  assert(a.recoveredShare >= 0 && a.recoveredShare <= 1);
  assert.equal(a.percentiles.maxDd['50'], (await api.rk5Permutations(src, 20241201, tick, { paths: 300 })).percentiles.maxDd['50']);
});

test('Stage 5 analysis reports unusable blocks and variable sizing instead of approximating', async () => {
  const api = engine();
  const values = fixture(40);
  const ctx = context(api, values);
  const result = await api.rk5Analyse(ctx, tick, () => {}, { paths: 64, outer: 4, permutations: 50 });
  assert.equal(result.identity.evidenceClass, 'LEGACY-RISK-EVIDENCE');
  assert.equal(result.methodA.available, true);
  assert.equal(result.methodA.blocks.length, 3);
  assert.equal(result.methodA.conservativeDd95, Math.max.apply(null, result.methodA.blocks.map(run => run.dd95)));
  assert.equal(result.methodA.dd95Star.outer, 4);
  assert.equal(result.methodB.available, true);
  assert.equal(result.methodB.paths, 50);
  assert(result.unavailable.includes('deferred-marker'));
  assert(result.seeds.methodA !== result.seeds.methodB);

  const short = context(api, fixture(12));
  const shortResult = await api.rk5Analyse(short, tick, () => {}, { paths: 32, outer: 3, permutations: 20 });
  assert.deepEqual(Array.from(shortResult.methodA.blocks, run => run.block), [5, 10]);
  assert(shortResult.methodA.unavailable.some(line => line.startsWith('20-trade blocks')));

  const variable = context(api, values, { variable: true, quantityNote: '78 distinct quantities from 0.5 to 25.3' });
  const variableResult = await api.rk5Analyse(variable, tick, () => {}, { paths: 64, outer: 4, permutations: 50 });
  assert.equal(variableResult.methodA.available, true);
  assert.equal(variableResult.methodB.available, false);
  assert(variableResult.methodB.reason.startsWith('UNAVAILABLE'));
  assert(variableResult.methodB.reason.includes('formula cannot be reconstructed'));
  assert(variableResult.unavailable.some(line => line.includes('UNAVAILABLE — this report sizes each trade differently')));
});

test('Cancellation and progress reach the inner loops', async () => {
  const api = engine();
  const src = Float64Array.from(fixture(60));
  let calls = 0;
  const cancel = { async tick() { calls++; throw new Error('cancelled'); } };
  await assert.rejects(() => api.rk5BlockBootstrap(src, 5, 40, 7, { paths: 2048 }, cancel), /cancelled/);
  assert.equal(calls, 1);
  const seen = [];
  const progress = { async tick(done, total) { seen.push([done, total]); } };
  await api.rk5Dd95Star(src, 40, 9, progress, { outer: 6, paths: 20 });
  assert.equal(seen.length, 6);
  assert.deepEqual(seen[seen.length - 1], [6, 6]);
  for (let i = 1; i < seen.length; i++) assert(seen[i][0] > seen[i - 1][0]);
});

test('Platforms and feeds stay separate in identity and seed', () => {
  const api = engine();
  const values = fixture(30);
  const nt8 = api.rkStage5Identity(strategy, profile, rowsOf(values));
  const mt5 = api.rkStage5Identity({ ...strategy, platform: 'MT5' }, profile, rowsOf(values));
  assert.equal(nt8.strategyKey, 'NT8::Synthetic Sample');
  assert.equal(mt5.strategyKey, 'MT5::Synthetic Sample');
  assert.notEqual(api.rkStage5Seed(nt8, api.RK5.stageA), api.rkStage5Seed(mt5, api.RK5.stageA));
  const shorter = api.rkStage5Identity(strategy, profile, rowsOf(values.slice(0, 20)));
  assert.notEqual(shorter.components.feed_revision_hash, nt8.components.feed_revision_hash);
});
