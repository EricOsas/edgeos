import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const appPath = fileURLToPath(new URL('../js/app.js', import.meta.url));
const htmlPath = fileURLToPath(new URL('../index.html', import.meta.url));
const appSource = fs.readFileSync(appPath, 'utf8');
const htmlSource = fs.readFileSync(htmlPath, 'utf8');
const blockStart = appSource.indexOf('// PROP-CLOCK-PURE-START');
const blockEnd = appSource.indexOf('// PROP-CLOCK-PURE-END');
assert.ok(blockStart > 0 && blockEnd > blockStart, 'pure Apex clock markers must exist in js/app.js');
const pureBlock = appSource.slice(blockStart, blockEnd);
const api = vm.runInNewContext(pureBlock + ';({ propParseWallTime, propApexAccessWindow, propApexActivationDeadline, propEvaluateApexClock, propFormatEt, propAddCalendarDays })');
const { propParseWallTime, propApexAccessWindow, propApexActivationDeadline, propEvaluateApexClock } = api;

const ET = 'America/New_York';
const purchase = { date: '2026-01-05', time: '09:00', timeZone: ET };
const passed = { date: '2026-01-20', time: '18:30', timeZone: ET };
function clock(overrides = {}) {
  return propEvaluateApexClock({
    purchase,
    officialPassed: passed,
    targetReachedDate: '2026-01-20',
    lastClose: { date: '2026-02-03', time: '17:59', timeZone: ET },
    ...overrides
  });
}
const utc = (year, monthIndex, day, hour, minute = 0, second = 0, milli = 0) => Date.UTC(year, monthIndex, day, hour, minute, second, milli);

test('purchase timestamp is incomplete or invalid when any input is missing or the zone is invalid', () => {
  assert.equal(propParseWallTime({ date: '', time: '09:00', timeZone: ET }).error, 'missing-date');
  assert.equal(propParseWallTime({ date: '2026-01-05', time: '', timeZone: ET }).error, 'missing-time');
  assert.equal(propParseWallTime({ date: '2026-01-05', time: '09:00', timeZone: '' }).error, 'missing-timezone');
  assert.equal(propParseWallTime({ date: '2026-01-05', time: '09:00', timeZone: 'Mars/Olympus' }).error, 'invalid-timezone');
  assert.equal(propParseWallTime({ date: '2026-02-30', time: '09:00', timeZone: ET }).error, 'invalid-date');
  assert.equal(propParseWallTime({ date: '2026-01-05', time: '24:00', timeZone: ET }).error, 'invalid-time');
  for (const bad of [
    { date: '', time: '09:00', timeZone: ET },
    { date: '2026-01-05', time: '', timeZone: ET },
    { date: '2026-01-05', time: '09:00', timeZone: '' }
  ]) {
    const result = clock({ purchase: bad });
    assert.equal(result.access.status, 'unavailable');
    assert.equal(result.officialPassed.status, 'unavailable');
    assert.equal(result.activation.status, 'unavailable');
    assert.equal(result.activation.deadlineUtc, null);
  }
});

test('purchase date is Day 1 and Day 30 expires at 6:00 PM ET', () => {
  const window = propApexAccessWindow(purchase);
  assert.equal(window.ok, true);
  assert.equal(window.day1Date, '2026-01-05');
  assert.equal(window.day30Date, '2026-02-03');
  assert.equal(window.expiresEt, '2026-02-03 18:00 ET');
  assert.equal(window.expiresUtc, utc(2026, 1, 3, 23, 0));
  assert.equal(window.purchaseUtc, utc(2026, 0, 5, 14, 0));
});

test('DST: Day 30 expiry follows ET wall clock, not fixed 24-hour arithmetic', () => {
  const springPurchase = { date: '2026-03-01', time: '10:00', timeZone: ET };
  const window = propApexAccessWindow(springPurchase);
  assert.equal(window.day30Date, '2026-03-30');
  assert.equal(window.expiresEt, '2026-03-30 18:00 ET');
  assert.equal(window.expiresUtc, utc(2026, 2, 30, 22, 0));
  assert.notEqual(window.expiresUtc, utc(2026, 2, 30, 23, 0));
  assert.notEqual((window.expiresUtc - window.purchaseUtc) % 86400000, 0, 'DST crossing must not be a fixed 24-hour multiple');
});

test('explicit timezone conversion, DST gap rejection and fall-back ambiguity', () => {
  const gap = propParseWallTime({ date: '2026-03-08', time: '02:30', timeZone: ET });
  assert.equal(gap.ok, false);
  assert.equal(gap.error, 'nonexistent-local-time');
  const overlap = propParseWallTime({ date: '2026-11-01', time: '01:30', timeZone: ET });
  assert.equal(overlap.ok, true);
  assert.equal(overlap.ambiguous, true);
  assert.equal(overlap.utc, utc(2026, 10, 1, 5, 30), 'ambiguous fall-back resolves to the earlier EDT instant');
  const tokyo = propParseWallTime({ date: '2026-03-06', time: '01:00', timeZone: 'Asia/Tokyo' });
  assert.equal(tokyo.utc, utc(2026, 2, 5, 16, 0));
  assert.equal(tokyo.et, '2026-03-05 11:00 ET');
  const utcZone = propParseWallTime({ date: '2026-03-05', time: '18:30', timeZone: 'UTC' });
  assert.equal(utcZone.et, '2026-03-05 13:30 ET');
});

test('access period boundaries: Day 30 before 6:00 PM ET passes; 18:00, 18:01, 23:59 and Day 31 fail', () => {
  const cases = [
    ['2026-02-03', '17:59', 'pass', 30],
    ['2026-02-03', '18:00', 'fail', 30],
    ['2026-02-03', '18:01', 'fail', 30],
    ['2026-02-03', '23:59', 'fail', 30],
    ['2026-02-04', '09:00', 'fail', 31]
  ];
  for (const [date, time, expected] of cases) {
    const result = clock({ lastClose: { date, time, timeZone: ET } });
    assert.equal(result.access.status, expected, `${date} ${time} ET`);
    if (expected === 'fail') assert.ok(result.access.reason.length > 0);
  }
});

test('access period exclusive expiry boundary: 17:59:59.999 ET passes; 18:00:00.000 ET and later fail', () => {
  const at = (date, utcMs) => propEvaluateApexClock({
    purchase,
    officialPassed: passed,
    targetReachedDate: '2026-01-20',
    lastClose: { date, utc: utcMs }
  });
  assert.equal(at('2026-02-03', utc(2026, 1, 3, 22, 59, 59, 999)).access.status, 'pass', 'Day 30 17:59:59.999 ET');
  assert.equal(at('2026-02-03', utc(2026, 1, 3, 23, 0, 0, 0)).access.status, 'fail', 'Day 30 18:00:00.000 ET');
  assert.equal(at('2026-02-03', utc(2026, 1, 3, 23, 0, 0, 1)).access.status, 'fail', 'Day 30 18:00:00.001 ET');
  assert.equal(at('2026-02-03', utc(2026, 1, 4, 4, 59, 0, 0)).access.status, 'fail', 'Day 30 23:59 ET');
  assert.equal(at('2026-02-02', utc(2026, 1, 3, 4, 59, 0, 0)).access.status, 'pass', 'Day 29 23:59 ET');
  assert.equal(at('2026-02-04', utc(2026, 1, 4, 5, 0, 0, 0)).access.status, 'fail', 'Day 31 00:00 ET');
});

test('weekends are counted inside the 30 consecutive calendar days', () => {
  const friday = { date: '2026-01-09', time: '09:00', timeZone: ET };
  const window = propApexAccessWindow(friday);
  assert.equal(window.day30Date, '2026-02-07', 'Day 30 is a Saturday');
  assert.equal(window.expiresEt, '2026-02-07 18:00 ET');
  const result = clock({ purchase: friday, lastClose: { date: '2026-02-07', time: '12:00', timeZone: ET } });
  assert.equal(result.access.status, 'pass');
  assert.equal(result.access.elapsedDays, 30);
});

test('missing official Passed stays unavailable even when the recorded run reached its target', () => {
  const result = clock({
    officialPassed: { date: '', time: '', timeZone: '' },
    targetReachedDate: '2026-01-20'
  });
  assert.equal(result.officialPassed.status, 'unavailable');
  assert.match(result.officialPassed.reason, /Official Passed not recorded/);
  assert.equal(result.activation.status, 'unavailable');
  assert.equal(result.activation.deadlineUtc, null);
  assert.equal(result.targetReachedDate, '2026-01-20', 'target achievement evidence is preserved separately');
});

test('official Passed is distinct from the recorded target-achievement date', () => {
  const result = clock({ officialPassed: { date: '2026-01-21', time: '18:30', timeZone: ET }, targetReachedDate: '2026-01-20' });
  assert.equal(result.officialPassed.status, 'recorded');
  assert.equal(result.officialPassed.et, '2026-01-21 18:30 ET');
  assert.equal(result.targetReachedDate, '2026-01-20');
  assert.notEqual(result.officialPassed.et.slice(0, 10), result.targetReachedDate);
});

test('official Passed preceding the recorded target-achievement date is unavailable', () => {
  const result = clock({ officialPassed: { date: '2026-01-19', time: '18:30', timeZone: ET }, targetReachedDate: '2026-01-20' });
  assert.equal(result.officialPassed.status, 'unavailable');
  assert.match(result.officialPassed.reason, /precedes the recorded target-achievement date/);
  assert.equal(result.activation.status, 'unavailable');
});

test('official Passed before purchase is unavailable', () => {
  const result = clock({ officialPassed: { date: '2026-01-05', time: '08:59', timeZone: ET }, targetReachedDate: '2026-01-04' });
  assert.equal(result.officialPassed.status, 'unavailable');
  assert.match(result.officialPassed.reason, /precedes the Evaluation purchase/);
  assert.equal(result.activation.status, 'unavailable');
  assert.ok(result.chronology.errors.includes('passed-before-purchase'));
});

test('last close predating purchase or lacking source session semantics is unavailable', () => {
  const negative = clock({ lastClose: { date: '2026-01-05', time: '08:00', timeZone: ET } });
  assert.equal(negative.access.status, 'unavailable');
  assert.match(negative.access.reason, /predates the purchase date/);
  const earlierDate = clock({ lastClose: { date: '2026-01-04', time: '09:00', timeZone: ET } });
  assert.equal(earlierDate.access.status, 'unavailable');
  const dateOnly = clock({ lastClose: { date: '2026-01-20' } });
  assert.equal(dateOnly.access.status, 'unavailable');
  assert.match(dateOnly.access.reason, /unknown source trading-day assignment/);
});

test('official Passed on the final access day still yields the 7-day activation deadline', () => {
  const result = clock({
    officialPassed: { date: '2026-02-03', time: '18:30', timeZone: ET },
    targetReachedDate: '2026-02-03',
    lastClose: { date: '2026-02-03', time: '17:59', timeZone: ET }
  });
  assert.equal(result.access.status, 'pass');
  assert.equal(result.officialPassed.status, 'recorded');
  assert.equal(result.activation.status, 'not-recorded');
  assert.equal(result.activation.deadlineEt, '2026-02-10 18:00 ET');
  assert.equal(result.activation.deadlineUtc, utc(2026, 1, 10, 23, 0));
});

test('PA activation deadline is official Passed + 7 calendar days at 6:00 PM ET; obsolete 11:59 PM fails', () => {
  const deadline = propApexActivationDeadline(passed);
  assert.equal(deadline.ok, true);
  assert.equal(deadline.passedEtDate, '2026-01-20');
  assert.equal(deadline.day7Date, '2026-01-27');
  assert.equal(deadline.deadlineEt, '2026-01-27 18:00 ET');
  assert.equal(deadline.deadlineUtc, utc(2026, 0, 27, 23, 0));
  const obsolete = utc(2026, 0, 28, 4, 59);
  assert.ok(obsolete > deadline.deadlineUtc, '11:59 PM ET on day 7 is after the official 6:00 PM ET deadline');
  const result = clock();
  assert.equal(result.activation.status, 'not-recorded');
  assert.notEqual(result.activation.status, 'pass');
  assert.match(result.activation.deadlineEt, /18:00 ET$/);
  assert.equal('status' in result.activation && result.activation.status === 'pass', false, 'activation must never be reported as Passed without a record');
});

test('activation deadline converts ET wall time across DST using the passed ET date', () => {
  const tokyoPassed = { date: '2026-03-06', time: '01:00', timeZone: 'Asia/Tokyo' };
  const result = clock({ officialPassed: tokyoPassed, targetReachedDate: '2026-03-05' });
  assert.equal(result.officialPassed.status, 'recorded');
  assert.equal(result.officialPassed.etDate, '2026-03-05');
  assert.equal(result.activation.deadlineEt, '2026-03-12 18:00 ET');
  assert.equal(result.activation.deadlineUtc, utc(2026, 2, 12, 22, 0));
});

test('pure block has no ambiguous local string parsing and prop UI never fills Passed from targetDate', () => {
  assert.doesNotMatch(pureBlock, /Date\.parse\s*\(/, 'date parsing must not rely on Date.parse');
  assert.doesNotMatch(pureBlock, /getTimezoneOffset\s*\(/, 'browser-local timezone arithmetic is forbidden');
  assert.doesNotMatch(pureBlock, /new Date\(\s*["'`]/, 'no string Date construction');
  const propRegion = appSource.slice(appSource.indexOf('const PROP_PRESETS'), appSource.indexOf('function setDetailTab'));
  assert.doesNotMatch(propRegion, /Date\.parse\s*\(/, 'prop logic must not use Date.parse');
  assert.doesNotMatch(propRegion, /#prop-start\b|prop-start-field|propStart\b/);
  assert.doesNotMatch(appSource, /propOfficialPassed[^\n;]*targetDate/, 'official Passed must never be populated from targetDate');
  assert.match(propRegion, /https:\/\/apextraderfunding\.com\/help-center\/eod-accounts\/eod-evaluations\//);
  assert.match(propRegion, /evaluation-plan-fees-and-access-explained/);
  assert.match(propRegion, /pa-activation-process-deadline-explained/);
  assert.match(propRegion, /retrieved: "2026-12-14"/);
  for (const id of ['prop-purchase-date', 'prop-purchase-time', 'prop-purchase-tz', 'prop-passed-date', 'prop-passed-time', 'prop-passed-tz']) {
    assert.match(htmlSource, new RegExp(`id="${id}"`), `index.html must include ${id}`);
  }
  assert.doesNotMatch(htmlSource, /id="prop-start"/);
  assert.match(htmlSource, /js\/app\.js\?v=55665895fb6b/);
});
