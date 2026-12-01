import test from 'node:test';
import assert from 'node:assert/strict';
import { handleAccountsRequest } from '../services/accounts/api.mjs';
import { SESSION_COOKIE, SESSION_SECONDS, ownerGate, startSession } from '../services/accounts/auth.mjs';

const PASSPHRASE = 'correct horse battery';
const SECRET = 'session-secret-for-tests';
const ENV = { ACCOUNTS_AUTH_MODE: 'passphrase', ACCOUNTS_PASSPHRASE: PASSPHRASE, ACCOUNTS_SESSION_SECRET: SECRET };
const URL_HTTPS = new URL('https://edgeos.test/api/session');
const NOW = Date.parse('2026-11-24T12:00:00Z');

function storage() {
  let reads = 0;
  return {
    reads: () => reads,
    db: {
      prepare() {
        reads += 1;
        return { all: async () => ({ results: [] }), first: async () => null, run: async () => ({}) };
      }
    }
  };
}

async function session(passphrase, env = ENV, url = URL_HTTPS, now = NOW, crossSite = false) {
  return startSession(passphrase, env, url, now, crossSite);
}

test('the right passphrase issues an HttpOnly, SameSite, Secure cookie', async () => {
  const result = await session(PASSPHRASE);
  assert.equal(result.ok, true);
  assert.match(result.cookie, new RegExp('^' + SESSION_COOKIE + '=\\d+\\.[0-9a-f]{64};'));
  assert.match(result.cookie, /HttpOnly/);
  assert.match(result.cookie, /SameSite=Lax/);
  assert.match(result.cookie, /Secure/);
  assert.match(result.cookie, new RegExp('Max-Age=' + SESSION_SECONDS));
  assert.equal(result.expiresAt, new Date((Math.floor(NOW / 1000) + SESSION_SECONDS) * 1000).toISOString());
});

test('a wrong passphrase is rejected without a cookie', async () => {
  const result = await session('nope');
  assert.equal(result.ok, false);
  assert.equal(result.status, 401);
  assert.equal(result.code, 'invalid-passphrase');
  assert.equal(result.cookie, undefined);
});

test('a cookie from a local origin omits Secure so local proof works', async () => {
  const result = await session(PASSPHRASE, ENV, new URL('http://127.0.0.1:8787/api/session'));
  assert.equal(result.ok, true);
  assert.doesNotMatch(result.cookie, /Secure/);
});

test('the issued cookie passes the gate and a tampered one does not', async () => {
  const issued = await session(PASSPHRASE);
  const value = issued.cookie.split(';')[0];
  const good = await ownerGate(new Request('https://edgeos.test/api/accounts', { headers: { cookie: value } }), ENV, NOW);
  assert.equal(good.ok, true);
  const tampered = value.replace(/\.[0-9a-f]{6}/, '.000000');
  const bad = await ownerGate(new Request('https://edgeos.test/api/accounts', { headers: { cookie: tampered } }), ENV, NOW);
  assert.equal(bad.ok, false);
  assert.equal(bad.status, 401);
});

test('an expired session is refused even with a valid signature', async () => {
  const issued = await session(PASSPHRASE);
  const value = issued.cookie.split(';')[0];
  const later = NOW + (SESSION_SECONDS + 1) * 1000;
  const decision = await ownerGate(new Request('https://edgeos.test/api/accounts', { headers: { cookie: value } }), ENV, later);
  assert.equal(decision.ok, false);
  assert.equal(decision.code, 'session-expired');
});

test('passphrase mode without secrets is not configured and denies', async () => {
  const unconfigured = await session(PASSPHRASE, { ACCOUNTS_AUTH_MODE: 'passphrase' });
  assert.equal(unconfigured.status, 501);
  const decision = await ownerGate(new Request('https://edgeos.test/api/accounts'), { ACCOUNTS_AUTH_MODE: 'passphrase' }, NOW);
  assert.equal(decision.ok, false);
  assert.equal(decision.status, 401);
});

test('the API issues the cookie and then serves the snapshot with it', async () => {
  const store = storage();
  /* The gate compares the cookie against its own clock; bind both to the test clock
     so this proof cannot expire a week after NOW and stay green only briefly. */
  const gate = (request, env) => ownerGate(request, env, NOW);
  const login = await handleAccountsRequest(
    new Request('https://edgeos.test/api/session', { method: 'POST', body: JSON.stringify({ passphrase: PASSPHRASE }) }),
    ENV,
    { db: store.db, now: NOW, gate }
  );
  assert.equal(login.status, 200);
  const cookie = login.headers.get('set-cookie').split(';')[0];
  assert.equal((await login.json()).ok, true);

  const denied = await handleAccountsRequest(new Request('https://edgeos.test/api/accounts'), ENV, { db: store.db, now: NOW, gate });
  assert.equal(denied.status, 401);
  assert.equal(store.reads(), 0, 'an unauthenticated request must never touch storage');

  const served = await handleAccountsRequest(
    new Request('https://edgeos.test/api/accounts', { headers: { cookie } }),
    ENV,
    { db: store.db, now: NOW, gate }
  );
  assert.equal(served.status, 200);
  assert.ok(store.reads() > 0);
});

test('a wrong passphrase through the API returns 401 and no cookie', async () => {
  const response = await handleAccountsRequest(
    new Request('https://edgeos.test/api/session', { method: 'POST', body: JSON.stringify({ passphrase: 'wrong' }) }),
    ENV,
    { db: storage().db, now: NOW }
  );
  assert.equal(response.status, 401);
  assert.equal(response.headers.get('set-cookie'), null);
  assert.equal((await response.json()).error, 'invalid-passphrase');
});

test('DELETE /api/session clears the cookie', async () => {
  const response = await handleAccountsRequest(new Request('https://edgeos.test/api/session', { method: 'DELETE' }), ENV, { now: NOW });
  assert.equal(response.status, 200);
  assert.match(response.headers.get('set-cookie'), /Max-Age=0/);
});

test('a cross-site request gets a partitioned SameSite=None cookie', async () => {
  const result = await session(PASSPHRASE, ENV, URL_HTTPS, NOW, true);
  assert.equal(result.ok, true);
  assert.match(result.cookie, /SameSite=None/);
  assert.match(result.cookie, /Partitioned/);
  assert.match(result.cookie, /Secure/);
  const cleared = await handleAccountsRequest(
    new Request('https://edgeos.test/api/session', { method: 'DELETE', headers: { Origin: 'https://keen-mango-7h4k.here.now' } }),
    ENV,
    { now: NOW }
  );
  assert.match(cleared.headers.get('set-cookie'), /SameSite=None/);
  assert.match(cleared.headers.get('set-cookie'), /Partitioned/);
  assert.match(cleared.headers.get('set-cookie'), /Max-Age=0/);
});

test('the Worker adds credentialed CORS for accounts and preflight', async () => {
  const worker = (await import('../services/ai/worker.mjs')).default;
  const origin = 'https://keen-mango-7h4k.here.now';
  const health = await worker.fetch(new Request('https://edgeos.test/api/accounts/health', { headers: { Origin: origin } }), {});
  assert.equal(health.status, 200);
  assert.equal(health.headers.get('access-control-allow-origin'), origin);
  assert.equal(health.headers.get('access-control-allow-credentials'), 'true');
  const preflight = await worker.fetch(new Request('https://edgeos.test/api/connections', { method: 'OPTIONS', headers: { Origin: origin } }), {});
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), origin);
  assert.equal(preflight.headers.get('access-control-allow-credentials'), 'true');
  assert.match(preflight.headers.get('access-control-allow-methods'), /DELETE/);
  const blocked = await worker.fetch(new Request('https://edgeos.test/api/accounts/health', { headers: { Origin: 'https://evil.test' } }), {});
  assert.equal(blocked.status, 403);
  assert.equal(blocked.headers.get('access-control-allow-origin'), null);
});
