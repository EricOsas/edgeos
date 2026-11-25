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

test('connections map the label, masked email and written status without carrying secrets', () => {
  const mapped = view.mapConnections({
    connections: [{
      id: 'c1', label: 'Main', email_masked: 'o***@example.com', status: 'active',
      last_attempt_at: '2026-11-24T06:00:00Z', last_error_code: null,
      email: 'owner@example.com', password: 'super-secret'
    }]
  });
  assert.deepEqual(JSON.parse(JSON.stringify(mapped)), [{
    id: 'c1', label: 'Main', emailMasked: 'o***@example.com', status: 'active',
    statusText: 'Active', statusClass: 'pos', lastAttemptText: '2026-11-24 06:00 UTC', lastError: null
  }]);
  const serialized = JSON.stringify(mapped);
  assert.ok(!serialized.includes('super-secret'), 'password must never reach the view model');
  assert.ok(!serialized.includes('owner@example.com'), 'plaintext email must never reach the view model');
  assert.ok(!Object.prototype.hasOwnProperty.call(mapped[0], 'password'));
});

test('every connection status has a written label and a non-colour class', () => {
  const cases = [
    ['active', 'Active', 'pos'],
    ['pending', 'Pending', 'warn'],
    ['stale', 'Stale', 'warn'],
    ['failed', 'Failed', 'neg'],
    ['deferred', 'Deferred', 'warn'],
    ['retired', 'Retired', 'neu'],
    ['unverified', 'Unverified', 'warn'],
    ['mystery', 'Unknown', 'neu'],
    [undefined, 'Unknown', 'neu']
  ];
  for (const [status, text, tone] of cases) {
    const mapped = view.mapConnections({ connections: [{ status }] })[0];
    assert.equal(mapped.statusText, text, String(status));
    assert.equal(mapped.statusClass, tone, String(status));
    assert.ok(mapped.statusText.length > 0, 'status is never colour alone');
  }
});

test('connections tolerate missing payloads and missing rows', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(view.mapConnections(null))), []);
  assert.deepEqual(JSON.parse(JSON.stringify(view.mapConnections({}))), []);
  assert.deepEqual(JSON.parse(JSON.stringify(view.mapConnections({ connections: null }))), []);
  const missing = view.mapConnections({ connections: [{}] })[0];
  assert.equal(missing.emailMasked, '—');
  assert.equal(missing.statusText, 'Unknown');
  assert.equal(missing.lastAttemptText, '—');
  assert.equal(missing.lastError, null);
});

test('submit failures follow the API contract', () => {
  const label = view.connectionFailure(400, { error: 'invalid_label' });
  assert.equal(label.action, 'message');
  assert.equal(label.code, 'invalid_label');
  assert.equal(label.message, 'Label is invalid (invalid_label).');

  const email = view.connectionFailure(400, { error: 'invalid_email' });
  assert.equal(email.message, 'Email is invalid (invalid_email).');

  const password = view.connectionFailure(400, { error: 'invalid_password' });
  assert.equal(password.message, 'Password is invalid (invalid_password).');

  const other = view.connectionFailure(400, { error: 'invalid-json' });
  assert.match(other.message, /invalid-json/);

  const unconfigured = view.connectionFailure(503, { error: 'credentials_unconfigured' });
  assert.equal(unconfigured.message, 'Credential storage is not configured on the server');

  const expired = view.connectionFailure(401, { error: 'unauthenticated' });
  assert.equal(expired.action, 'signin');
  assert.equal(expired.message, 'Your session expired. Sign in again.');

  const failed = view.connectionFailure(500, null);
  assert.match(failed.message, /Try again/);

  assert.equal(view.connectionFailure(400, null).message, 'The connection details were rejected. Check the form and try again.');
});

test('load, disconnect and network messages stay retryable and never mention secrets', () => {
  assert.equal(view.connectionLoadFailure(503), 'Credential storage is not configured on the server');
  assert.match(view.connectionLoadFailure(500), /Try again/);
  assert.equal(view.disconnectFailure(401), 'Your session expired. Sign in again.');
  assert.match(view.disconnectFailure(500), /Try again/);
  assert.match(view.networkFailure(), /check your connection/i);
  assert.match(view.networkFailure(), /try again/i);
});

test('accounts carry a provider badge name for the Accounts table', () => {
  assert.equal(view.providerName('myfxbook'), 'Myfxbook');
  assert.equal(view.providerName('DIRECT-MT5'), 'Direct MT5');
  assert.equal(view.providerName(''), 'Unknown provider');
  const account = view.map({ accounts: [{ account_id: 'a9', label: 'Live', provider: 'myfxbook' }] }).accounts[0];
  assert.equal(account.provider, 'Myfxbook');
  assert.equal(account.providerKey, 'myfxbook');
});

test('provider state is Linked from the connection, independent of account count', () => {
  const available = view.providerState([]);
  assert.equal(available.linked, false);
  assert.equal(available.statusText, 'Available');
  assert.equal(available.emailMasked, '');
  assert.deepEqual(JSON.parse(JSON.stringify(available.ids)), []);

  const linked = view.providerState([
    { id: 'c1', emailMasked: 'o***@example.com', status: 'unverified' },
    { id: 'c2', emailMasked: 'x***@example.com', status: 'active' }
  ]);
  assert.equal(linked.linked, true);
  assert.equal(linked.statusText, 'Linked');
  assert.equal(linked.emailMasked, 'o***@example.com');
  assert.equal(linked.extraCount, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(linked.ids)), ['c1', 'c2']);
  assert.equal(view.providerState(null).linked, false);
});

test('Accounts empty states name the provider and only offer sync when linked', () => {
  assert.equal(view.NO_PROVIDER_MESSAGE, 'No providers linked yet. Connect Myfxbook in Settings > Integrations.');
  assert.equal(view.LINKED_NO_ACCOUNTS_MESSAGE, 'Myfxbook is linked, but no accounts have been discovered yet.');
  assert.deepEqual(JSON.parse(JSON.stringify(view.accountsEmptyState(false, 0))), {
    kind: 'no-provider', message: view.NO_PROVIDER_MESSAGE, showSync: false
  });
  assert.deepEqual(JSON.parse(JSON.stringify(view.accountsEmptyState(true, 0))), {
    kind: 'linked-no-accounts', message: view.LINKED_NO_ACCOUNTS_MESSAGE, showSync: true
  });
  assert.equal(view.accountsEmptyState(true, 3), null);
  assert.equal(view.accountsEmptyState(null, 0), null);
});

test('sync summaries print linked, discovered, synced and failed counts', () => {
  const summary = view.syncSummary({ linked: 2, discovered: 3, synced: 3, failed: 0, error_codes: [] });
  assert.match(summary, /linked 2/);
  assert.match(summary, /discovered 3/);
  assert.match(summary, /synced 3/);
  assert.match(summary, /failed 0/);
  const partial = view.syncSummary({ linked: 1, discovered: 1, synced: 0, failed: 1, error_codes: ['rate-limited'] });
  assert.match(partial, /error codes: rate-limited/);
  assert.match(view.syncSummary(null), /linked 0.*discovered 0.*synced 0.*failed 0/);
  assert.match(view.syncSummary({ linked: -1, failed: 'x' }), /linked 0.*failed 0/);
});

test('sync failures distinguish missing storage, a missing route and an expired session', () => {
  assert.equal(view.syncFailure(404).message, 'Sync is not available yet');
  assert.equal(view.syncFailure(503).message, 'Credential storage is not configured on the server');
  assert.equal(view.syncFailure(401).action, 'signin');
  assert.match(view.syncFailure(500).message, /Try again/);
});

test('the integration session pill is always written state, never colour alone', () => {
  assert.equal(view.integrationSessionText('signed-in'), 'Owner session active');
  assert.equal(view.integrationSessionText('signed-out'), 'Sign in required');
  assert.match(view.integrationSessionText('unknown'), /Checking/);
});
