import test from 'node:test';
import assert from 'node:assert/strict';
import { validateConnect, normalizeAccountView, buildSnapshot, maskBrokerId } from '../services/myfxbook/contracts.mjs';
import { createProvider } from '../services/myfxbook/provider.mjs';

test('an EA-published account needs only Myfxbook site credentials', () => {
  assert.deepEqual(validateConnect({ email: 'owner@example.invalid', password: 'TEST-ONLY', sourceMethod: 'ea-publisher' }),
    { email: 'owner@example.invalid', password: 'TEST-ONLY', sourceMethod: 'ea-publisher' });
});

test('broker and unknown secret fields fail closed', () => {
  for (const field of ['masterPassword', 'investorPassword', 'brokerPassword', 'session', 'ownerId', 'accountId', 'extra']) {
    assert.throws(() => validateConnect({ email: 'owner@example.invalid', password: 'TEST-ONLY', [field]: 'TEST-ONLY' }), undefined, field);
  }
});

test('masked broker id keeps only the last four characters', () => {
  assert.equal(maskBrokerId('1234567890'), '••••7890');
  assert.equal(maskBrokerId('12'), '••••');
  assert.equal(maskBrokerId(null), '••••');
});

test('broker-local update text never becomes a guessed UTC timestamp', () => {
  const view = normalizeAccountView({ id: 7, currency: 'USD', lastUpdateDate: '2026-11-01 10:00:00' },
    { sourceMethod: 'ea-publisher', expectedPublisherMinutes: 5, fetchedAtUtc: '2026-11-01T12:00:00Z' });
  assert.equal(view.providerLastUpdateText, '2026-11-01 10:00:00');
  assert.equal(view.brokerTimezone.status, 'unresolved');
  assert.equal(view.fetchedAtUtc, '2026-11-01T12:00:00Z');
  assert.equal(view.attribution, 'Unattributed');
  assert.equal(view.maskedBrokerId, '••••');
  assert.equal(view.historyCoverage, 'last-50-provider-transactions');
});

test('unknown source method degrades to unknown, not to a claim', () => {
  const view = normalizeAccountView({ id: 1 }, { sourceMethod: 'guessed' });
  assert.equal(view.sourceMethod, 'unknown');
  assert.equal(view.sourceMethodProvenance, 'owner-reported');
});

test('non-finite provider numbers become null instead of fake values', () => {
  const view = normalizeAccountView({ id: 1, balance: 'NaN', equity: Infinity, profit: 12.5 });
  assert.equal(view.balance, null);
  assert.equal(view.equity, null);
  assert.equal(view.profit, 12.5);
});

test('rows keep kind and never invent an id', () => {
  const view = normalizeAccountView({ id: 1 }, { recentHistory: [{ symbol: 'NQ', profit: 10 }] });
  assert.equal(view.recentHistory.length, 1);
  assert.equal(view.recentHistory[0].kind, 'history');
  assert.equal('id' in view.recentHistory[0], false);
});

test('snapshot carries no credential or session text', () => {
  const text = JSON.stringify(buildSnapshot({ state: 'disconnected', message: 'x', nowUtc: 'now' }));
  assert.equal(/session|password|TEST-ONLY/i.test(text), false);
});

test('provider rejects endpoints outside the documented allowlist', async () => {
  const provider = createProvider({ fetchImpl: async () => { throw new Error('must not fetch'); } });
  await assert.rejects(() => provider.login({ email: 'a@b.invalid', password: 'x' }).then(() => provider.accounts('s')), () => true);
});

test('provider errors never echo the secret', async () => {
  const provider = createProvider({
    fetchImpl: async () => ({ ok: true, json: async () => ({ error: true, message: 'bad session=abc password=TEST-ONLY' }) })
  });
  await assert.rejects(() => provider.login({ email: 'a@b.invalid', password: 'TEST-ONLY' }),
    error => !error.message.includes('TEST-ONLY') && !error.message.includes('session=abc'));
});

test('provider maps a network failure to provider-unavailable', async () => {
  const provider = createProvider({ fetchImpl: async () => { throw new Error('ECONNRESET'); } });
  await assert.rejects(() => provider.login({ email: 'a@b.invalid', password: 'x' }), /provider-unavailable/);
});
