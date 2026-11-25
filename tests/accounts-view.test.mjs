import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const SOURCE = readFileSync(new URL('../js/accounts-view.js', import.meta.url), 'utf8');
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(SOURCE, sandbox);
const view = sandbox.EdgeOSAccountsView;

const PAYLOAD = {
  generated_at: '2026-11-24T12:00:00.000Z',
  accounts: [{
    account_id: 'a1', label: 'Live A', base_currency: 'USD',
    connection: { id: 'c1', source_method: 'ea-publisher', status: 'active', last_success_at: '2026-11-24T06:00:00Z' },
    latest: { observed_at: '2026-11-24T06:00:00Z', balance: 1000.5, equity: 1002.25, floating_pl: 1.75,
               currency: 'USD', positions_count: 1, field_coverage: {} },
    freshness: { state: 'fresh', age_minutes: 360 },
    open_positions: [{ ticket: '9001', symbol: 'EURUSD', side: 'buy', volume: 0.1,
                       current_price: 1.1005, unrealized_pl: 0.5, opened_at: '2026-11-24T05:00:00Z' }]
  }]
};

test('the payload maps to the view model the Accounts section renders', () => {
  const mapped = view.map(PAYLOAD);
  assert.equal(mapped.accounts.length, 1);
  const account = mapped.accounts[0];
  assert.equal(account.maskedBrokerId, 'Live A');
  assert.equal(account.balance, 1000.5);
  assert.equal(account.equity, 1002.25);
  assert.equal(account.floatingPl, 1.75);
  assert.equal(account.currency, 'USD');
  assert.equal(account.sourceMethod, 'ea-publisher');
  assert.equal(account.freshness, 'fresh');
  assert.equal(account.freshnessText, 'Fresh');
  assert.equal(account.ageMinutes, 360);
  assert.equal(account.providerLastUpdateText, '2026-11-24 06:00 UTC');
  assert.equal(account.fetchedAtUtc, '2026-11-24 12:00 UTC');
  assert.equal(mapped.generatedText, '2026-11-24 12:00 UTC');
  assert.deepEqual(JSON.parse(JSON.stringify(account.openTrades)), [{
    symbol: 'EURUSD', action: 'Buy', volume: 0.1, price: 1.1005,
    profit: 0.5, timeText: '2026-11-24 05:00 UTC'
  }]);
});

test('missing or malformed values become null, never zero', () => {
  const account = view.map({ accounts: [{ account_id: 'a2', latest: null, open_positions: null }] }).accounts[0];
  assert.equal(account.balance, null);
  assert.equal(account.equity, null);
  assert.equal(account.floatingPl, null);
  assert.equal(account.currency, null);
  assert.equal(account.providerLastUpdateText, '—');
  assert.equal(account.freshness, 'unknown');
  assert.equal(account.freshnessText, 'Unknown');
  assert.deepEqual(JSON.parse(JSON.stringify(account.openTrades)), []);
  assert.equal(view.map({}).accounts.length, 0);
  assert.equal(view.map(null).accounts.length, 0);
});

test('response status maps to the view states', () => {
  assert.equal(view.stateFor(200), 'ok');
  assert.equal(view.stateFor(401), 'signed-out');
  assert.equal(view.stateFor(501), 'signed-out');
  assert.equal(view.stateFor(503), 'unconfigured');
  assert.equal(view.stateFor(500), 'error');
  assert.equal(view.stateFor(0), 'error');
});

test('freshness is a written label, never colour alone', () => {
  assert.equal(view.freshnessText('fresh'), 'Fresh');
  assert.equal(view.freshnessText('stale'), 'Stale');
  assert.equal(view.freshnessText('unknown'), 'Unknown');
  assert.equal(view.freshnessText(undefined), 'Unknown');
  const stale = view.map({ accounts: [{ freshness: { state: 'stale', age_minutes: 900 } }] }).accounts[0];
  assert.equal(stale.freshnessText, 'Stale');
});

test('signed-out copy distinguishes an expired session from a first sign-in', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(view.signedOutCopy(true))), {
    state: 'Sign-in required', message: 'Your session expired. Sign in again.'
  });
  assert.deepEqual(JSON.parse(JSON.stringify(view.signedOutCopy(false))), {
    state: 'Sign-in required', message: 'Sign in to view your live accounts. Account data is served only to the owner.'
  });
});

test('timestamps are normalized to UTC text and invalid input is an em dash', () => {
  assert.equal(view.utcText('2026-11-24T06:05:00Z'), '2026-11-24 06:05 UTC');
  assert.equal(view.utcText('not-a-date'), '—');
  assert.equal(view.utcText(null), '—');
});
