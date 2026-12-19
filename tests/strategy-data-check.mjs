import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
const read = file => fs.readFileSync(new URL('../' + file, import.meta.url));
const strategies = JSON.parse(read('data/strategies.json')).strategies;
const bytes = read('data/strategy-trades.json'), data = JSON.parse(bytes);
const proof = JSON.parse(read('docs/research/STRATEGY-TRADES-PROVENANCE-2026-11-09.json'));
const canonical = Buffer.from(bytes.toString('utf8').replace(/\r\n/g, '\n'));
assert.equal(createHash('sha256').update(canonical).digest('hex'), proof.export_sha256);
assert.equal(Object.keys(data).length, strategies.length);
let count = 0, available = 0;
for (const strategy of strategies) {
  const key = strategy.platform + '::' + strategy.name, item = data[key];
  assert(item && item.platform === strategy.platform && item.strategy === strategy.name);
  assert.deepEqual(Object.keys(item).sort(), ['available','daily_activity','platform','rows','strategy']);
  assert(Array.isArray(item.daily_activity) && item.daily_activity.length);
  let activityDate = '', activityNet = 0, activityEvents = 0, activityClosed = 0;
  for (const day of item.daily_activity) {
    assert.deepEqual(Object.keys(day).sort(), ['closed_rows','date','net_pnl','source_events']);
    assert(/^\d{4}-\d{2}-\d{2}$/.test(day.date) && day.date > activityDate);
    assert(Number.isFinite(day.net_pnl) && Number.isInteger(day.source_events) && day.source_events >= 0 && Number.isInteger(day.closed_rows) && day.closed_rows >= 0 && day.closed_rows <= day.source_events);
    activityDate = day.date; activityNet += Math.round(day.net_pnl * 100); activityEvents += day.source_events; activityClosed += day.closed_rows;
  }
  assert.equal(activityNet, Math.round(strategy.total_net_pnl_usd * 100), key + ' daily net');
  assert.equal(activityEvents, strategy.trades, key + ' source events');
  assert.equal(activityClosed, strategy.closed_trades, key + ' closed rows');
  assert(Array.isArray(item.rows));
  if (!item.available) { assert.equal(strategy.platform, 'MT5'); assert.equal(item.rows.length, 0); continue; }
  available++;
  let cents = 0, previous = '';
  for (const row of item.rows) {
    assert.deepEqual(Object.keys(row).sort(), ['entry_timestamp','exit_timestamp','instrument','net_pnl','quantity','side']);
    assert(Number.isFinite(row.net_pnl) && Number.isFinite(row.quantity) && row.quantity > 0);
    assert(!Number.isNaN(Date.parse(row.entry_timestamp)) && !Number.isNaN(Date.parse(row.exit_timestamp)));
    assert(row.entry_timestamp <= row.exit_timestamp && row.exit_timestamp >= previous);
    assert(['LONG','SHORT'].includes(row.side));
    previous = row.exit_timestamp; cents += Math.round(row.net_pnl * 100); count++;
  }
  assert.equal(item.rows.length, strategy.closed_trades, key + ' closed count');
  assert.equal(item.rows.length, strategy.trades, key + ' count');
  assert.equal(cents, Math.round(strategy.total_net_pnl_usd * 100), key + ' net P&L');
  assert(Math.abs(strategy.curve.at(-1).v - strategy.total_net_pnl_usd) < .001, key + ' curve endpoint');
}
assert.equal(strategies.length, 29);
assert.equal(available, 14); assert.equal(count, 14246);
assert.equal(Object.values(data).filter(item => item.available).length, available);
console.log('PASS: 14,246 true completed trades; 29 strategy counts/net totals match; 15 explicit unavailable groups; six-field privacy allowlist and provenance hash pass.');
const appSource = read('js/app.js').toString();
assert(!appSource.includes('\uFFFD'), 'No replacement characters in runtime text');
const metricStart = appSource.indexOf('  function strategyPeriodMetrics(');
const metricEnd = appSource.indexOf('\n  function detailMetricRows(', metricStart);
assert(metricStart >= 0 && metricEnd > metricStart, 'Isolate the pure daily-metric function from surrounding browser UI code');
const metricSource = appSource.slice(metricStart, metricEnd);
const summarize = vm.runInNewContext(metricSource + '\nstrategyPeriodMetrics');
for (const strategy of strategies) {
  const calculated = summarize(data[strategy.platform + '::' + strategy.name].daily_activity);
  for (const field of ['total_net_pnl_usd','daily_profit_factor','daily_sharpe_252','max_drawdown_usd','net_profit_to_max_drawdown','positive_days_share','daily_pnl_std_usd','active_days','trades','closed_trades']) {
    const precision = field === 'positive_days_share' ? 1 : 2;
    assert.equal(Number(calculated[field].toFixed(precision)), strategy[field], strategy.platform + '::' + strategy.name + ' ' + field + ' at recorded precision');
  }
}
const fixture = summarize([-10,0,20,-5].map((net_pnl, i) => ({date:'2026-11-0' + (i+1),net_pnl,source_events:1,closed_rows:1})));
assert.equal(fixture.max_drawdown_usd, 5, 'Recorded detail drawdown starts at the first daily balance');
assert.equal(fixture.active_days, 3, 'Zero-net days are excluded from active days');
assert(Math.abs(fixture.positive_days_share - 100/3) < 1e-12);
assert.equal(summarize([]).daily_sharpe_252, 0);
assert.equal(summarize([{date:'2026-11-01',net_pnl:10,source_events:1,closed_rows:1}]).daily_pnl_std_usd, 0);
console.log('PASS: daily activity counts and original metric formulas reconcile across all 29 strategies; zero-day, first-loss and short-period cases pass.');
const profiles = JSON.parse(read('data/strategy-profiles.json'));
assert.deepEqual(Object.keys(profiles).sort(), strategies.map(s => s.platform + '::' + s.name).sort());
assert.deepEqual(profiles['NT8::NQ Precision Bot'].source_reference, {
  implementation: 'NQPrecisionBot',
  revision: 'aaedab7ef29183d722e53377257de1443c38349a',
  sha256: '2a9be5cadf668a77d37a6db01376c6caaa3441757dd931f37f8b1994e8b0a6f1'
}, 'NQ mechanism must identify the inspected source, not the historical result');
for (const [key, profile] of Object.entries(profiles)) {
  const fields = ['parameter_basis','parameter_note','parameters','rules','source_note','summary','thesis','variant'];
  if (key === 'NT8::NQ Precision Bot') {
    fields.push('source_reference', 'sections');
    assert.deepEqual(profile.sections.map(section => section.heading), ['Thesis / market premise','Setup / session','Signal / trigger','Entry conditions','Filters / confirmation','Exit logic','Risk / position sizing','Invalidation / limits']);
    for (const section of profile.sections) {
      assert.deepEqual(Object.keys(section).sort(), ['heading','text']);
      assert(typeof section.text === 'string' && section.text.trim(), key + ' mechanism text');
    }
  }
  assert.deepEqual(Object.keys(profile).sort(), fields.sort());
  for (const field of ['summary','thesis','source_note','parameter_note','variant']) assert(typeof profile[field] === 'string' && profile[field].trim(), key + ' ' + field);
  assert(['recorded_test_inputs','implementation_defaults','unavailable'].includes(profile.parameter_basis), key + ' parameter provenance');
  assert(Array.isArray(profile.rules) && profile.rules.length && profile.rules.every(text => typeof text === 'string' && text.trim()));
  assert(Array.isArray(profile.parameters));
  for (const parameter of profile.parameters) {
    assert.deepEqual(Object.keys(parameter).sort(), ['name','value']);
    assert(typeof parameter.name === 'string' && parameter.name.trim() && typeof parameter.value === 'string' && parameter.value.trim());
  }
  if (profile.parameter_basis === 'unavailable') assert.equal(profile.parameters.length, 0);
  if (profile.parameter_basis === 'implementation_defaults') assert(/not|unverified|unavailable/i.test(profile.parameter_note), key + ' historical attribution boundary');
  assert(!/[A-Z]:[\\/]|account[ _-]?(?:id|number)\s*[:=]|Magic(?:Number|C1)?\s*[:=]/i.test(JSON.stringify(profile)), key + ' public profile privacy');
}
console.log('PASS: all 29 profile identities, exact NQ mechanism source, read-only parameter provenance, public field allowlist and unavailable-record semantics.');
