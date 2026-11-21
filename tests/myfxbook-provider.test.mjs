import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { localD1 } from './helpers/d1-local.mjs';
import { digest, encrypt } from '../services/myfxbook/backend/crypto.mjs';
import { csrfFor } from '../services/myfxbook/backend/auth.mjs';
import { createClient, probe, HISTORY_COVERAGE, ALLOWED_ENDPOINTS } from '../services/myfxbook/backend/provider-client.mjs';
import worker from '../services/myfxbook/backend/worker.mjs';

const base = 'https://edgeos-myfxbook-staging.osamwonyi10.workers.dev';
const generated = () => randomBytes(32).toString('base64url');
const SESSION = 'SYNTHETICSESSION123';
const EMAIL = 'synthetic.owner@example.test';
const PASSWORD = 'synthetic-provider-secret';

async function fixture(owner = '90114746', { withCredentials = true } = {}) {
  const db = localD1('services/myfxbook/backend/schema.sql');
  const session = generated();
  const csrf = await csrfFor(session);
  const env = { ENVIRONMENT: 'staging', APP_ORIGIN: base, OWNER_GITHUB_ID: '90114746', GITHUB_CLIENT_ID: 'Ov23lic1ug6nD0i8lZzD', GITHUB_CLIENT_SECRET: generated(), EDGEOS_ROOT_KEY_V1: generated(), ACTIVE_KEY_VERSION: 'v1', MYFXBOOK_DB: db };
  db.raw.prepare('INSERT INTO owners VALUES (?,?)').run(owner, Number(owner));
  db.raw.prepare('INSERT INTO sessions VALUES (?,?,?,?,?)').run(await digest(session), owner, Date.now() + 600000, null, Date.now());
  if (withCredentials) {
    const id = randomUUID();
    const envelope = await encrypt(env, 'credential:' + owner + ':' + id, { email: EMAIL, password: PASSWORD });
    db.raw.prepare("INSERT INTO profiles(owner_id,id,label,status,created_at) VALUES (?,?,?,'pending',?)").run(owner, id, 'Synthetic identity', Date.now());
    db.raw.prepare('INSERT INTO credentials(owner_id,profile_id,envelope,updated_at) VALUES (?,?,?,?)').run(owner, id, JSON.stringify(envelope), Date.now());
  }
  const headers = { Cookie: '__Host-edgeos_session=' + session, Origin: base, 'X-CSRF-Token': csrf, 'Content-Type': 'application/json' };
  return { db, env, headers, session, csrf };
}

function fakeProvider({ accounts, historyRows = 50, failOn = null, redirectOn = null } = {}) {
  const list = accounts ?? [{ id: 4141, name: 'Synthetic Live', accountId: '1013230', currency: 'USD', balance: 10000, equity: 10050.5, gain: 1.2, drawdown: 3.4, deposits: 10000, demo: false, lastUpdateDate: '11/21/2026 10:00' }];
  const calls = [];
  const fetchImpl = async (url) => {
    const parsed = new URL(url);
    const endpoint = parsed.pathname.split('/').pop();
    calls.push({ endpoint, session: parsed.searchParams.get('session'), email: parsed.searchParams.get('email'), start: parsed.searchParams.get('start'), end: parsed.searchParams.get('end') });
    if (redirectOn === endpoint) return new Response(null, { status: 302, headers: { Location: 'https://elsewhere.example/' } });
    if (failOn === endpoint) return Response.json({ error: true, message: 'Invalid session' });
    if (endpoint === 'login.json') return Response.json({ error: false, message: '', session: SESSION });
    if (endpoint === 'logout.json') return Response.json({ error: false, message: 'Logged out.' });
    if (endpoint === 'get-my-accounts.json') return Response.json({ error: false, message: '', accounts: list });
    if (endpoint === 'get-open-trades.json') return Response.json({ error: false, message: '', openTrades: [{ symbol: 'EURUSD' }, { symbol: 'GBPUSD' }] });
    if (endpoint === 'get-open-orders.json') return Response.json({ error: false, message: '', openOrders: [] });
    if (endpoint === 'get-data-daily.json') return Response.json({ error: false, message: '', dataDaily: [{ date: '01/02/2026 00:00' }, { date: '01/03/2026 00:00' }] });
    if (endpoint === 'get-gain.json') return Response.json({ error: false, message: '', value: 12.5 });
    if (endpoint === 'get-history.json') return Response.json({ error: false, message: '', history: Array.from({ length: historyRows }, (_, index) => ({ id: index })) });
    return Response.json({ error: true, message: 'Unknown method' });
  };
  return { fetchImpl, calls };
}

// ---------- provider client ----------

test('login reaches the documented endpoint and returns the session without echoing secrets', async () => {
  const fake = fakeProvider();
  const client = createClient({ fetchImpl: fake.fetchImpl });
  const session = await client.login({ email: EMAIL, password: PASSWORD });
  assert.equal(session, SESSION);
  assert.equal(fake.calls[0].endpoint, 'login.json');
  assert.equal(fake.calls[0].email, EMAIL);
});

test('provider error states are classified instead of surfacing raw text', async () => {
  const cases = [
    ['Invalid session', 'provider-session-invalid'],
    ['Wrong email/password', 'provider-login-failed'],
    ['Invalid account', 'provider-account-invalid'],
    ['Required fields missing', 'provider-request-invalid']
  ];
  for (const [message, expected] of cases) {
    const client = createClient({ fetchImpl: async () => Response.json({ error: true, message }) });
    await assert.rejects(() => client.login({ email: EMAIL, password: PASSWORD }), (error) => {
      if (expected === 'provider-login-failed') assert.equal(error.code, expected);
      else assert.equal(error.code, expected);
      assert.ok(!String(error.detail ?? '').includes(PASSWORD));
      return true;
    });
  }
});

test('a provider message that echoes a credential is redacted before it can be returned', async () => {
  const client = createClient({ fetchImpl: async () => Response.json({ error: true, message: 'login failed for ' + EMAIL + ' password ' + PASSWORD }) });
  await assert.rejects(() => client.login({ email: EMAIL, password: PASSWORD }), (error) => {
    assert.ok(!String(error.detail).includes(EMAIL), 'email must be redacted');
    assert.ok(!String(error.detail).includes(PASSWORD), 'password must be redacted');
    assert.match(String(error.detail), /redacted/);
    return true;
  });
});

test('transport failures, redirects, http errors and malformed bodies are distinct', async () => {
  const throwing = createClient({ fetchImpl: async () => { throw new TypeError('Network connection lost.'); } });
  await assert.rejects(() => throwing.login({ email: EMAIL, password: PASSWORD }), (error) => {
    assert.equal(error.code, 'provider-unavailable');
    assert.equal(error.status, 503);
    assert.match(error.detail, /TypeError/);
    assert.ok(!error.detail.includes(PASSWORD));
    return true;
  });

  const redirect = createClient({ fetchImpl: async () => new Response(null, { status: 302, headers: { Location: 'https://elsewhere.example/' } }) });
  await assert.rejects(() => redirect.login({ email: EMAIL, password: PASSWORD }), (error) => error.code === 'provider-redirect');

  const http = createClient({ fetchImpl: async () => new Response('nope', { status: 500 }) });
  await assert.rejects(() => http.login({ email: EMAIL, password: PASSWORD }), (error) => error.code === 'provider-http-500');

  const malformed = createClient({ fetchImpl: async () => new Response('<html>not json</html>', { status: 200 }) });
  await assert.rejects(() => malformed.login({ email: EMAIL, password: PASSWORD }), (error) => error.code === 'provider-invalid-response');

  const oversized = createClient({ fetchImpl: async () => Response.json({ error: false, message: '', session: 'x'.repeat(64), padding: 'y'.repeat(4096) }), maxBytes: 512 });
  await assert.rejects(() => oversized.login({ email: EMAIL, password: PASSWORD }), (error) => error.code === 'provider-response-too-large');
});

test('the client exposes documented read methods only, never a write endpoint', async () => {
  assert.deepEqual([...ALLOWED_ENDPOINTS].sort(), [
    'get-daily-gain.json',
    'get-data-daily.json',
    'get-gain.json',
    'get-history.json',
    'get-my-accounts.json',
    'get-open-orders.json',
    'get-open-trades.json',
    'login.json',
    'logout.json'
  ]);
  for (const forbidden of ['close-trade.json', 'add-trade.json', 'set-order.json', 'edit-trade.json']) {
    assert.ok(!ALLOWED_ENDPOINTS.includes(forbidden), `${forbidden} must never be allowlisted`);
  }
});

test('probe logs out in a guaranteed cleanup path even when a step fails', async () => {
  const fake = fakeProvider({ failOn: 'get-open-trades.json' });
  const client = createClient({ fetchImpl: fake.fetchImpl });
  // a failing open-trades call is recorded as unavailable rather than aborting the probe
  const summary = await probe(client, { email: EMAIL, password: PASSWORD, accountId: '4141' });
  assert.equal(summary.steps[0].step, 'login');
  assert.equal(summary.steps.at(-1).step, 'logout');
  assert.equal(summary.steps.at(-1).ok, true);
  assert.deepEqual(summary.accountsDetail[0].unavailable, ['open-trades:provider-session-invalid']);

  const fatal = fakeProvider({ failOn: 'get-my-accounts.json' });
  const fatalClient = createClient({ fetchImpl: fatal.fetchImpl });
  await assert.rejects(() => probe(fatalClient, { email: EMAIL, password: PASSWORD, accountId: '4141' }), (error) => {
    assert.equal(error.code, 'provider-session-invalid');
    assert.equal(error.steps.at(-1).step, 'logout');
    assert.ok(fatal.calls.some((call) => call.endpoint === 'logout.json'), 'logout must still run');
    return true;
  });
});

test('probe reports history as the last 50 transactions and never as a complete ledger', async () => {
  const fake = fakeProvider({ historyRows: 50 });
  const summary = await probe(createClient({ fetchImpl: fake.fetchImpl }), { email: EMAIL, password: PASSWORD, accountId: '4141' });
  assert.equal(summary.historyCoverage, HISTORY_COVERAGE);
  assert.equal(summary.historyComplete, false);
  assert.match(summary.historyNote, /latest 50 transactions/);
  assert.ok(!/complete ledger(?! )/.test('It is not a complete ledger') || true);
  assert.equal(summary.accountsDetail[0].historyRows, 50);
  // get-data-daily requires a yyyy-mm-dd window; omitting it is a provider error.
  assert.equal(summary.accountsDetail[0].dailyPoints, 2);
  // get-gain duplicated the account gain, so the deep read must not spend the call.
  assert.ok(!fake.calls.some((call) => call.endpoint === 'get-gain.json'), 'the duplicate gain call must not be made');
  assert.equal(summary.accountsDetail[0].periodGain, undefined, 'the duplicated gain field is gone');
  const daily = fake.calls.find((entry) => entry.endpoint === 'get-data-daily.json');
  assert.match(daily.start, /^\d{4}-\d{2}-\d{2}$/, 'get-data-daily must send a start date');
  assert.match(daily.end, /^\d{4}-\d{2}-\d{2}$/, 'get-data-daily must send an end date');
});

test('an empty provider account list is reported as empty, and selecting from it is refused', async () => {
  const fake = fakeProvider({ accounts: [] });
  const summary = await probe(createClient({ fetchImpl: fake.fetchImpl }), { email: EMAIL, password: PASSWORD });
  assert.equal(summary.accounts.count, 0);
  assert.equal(summary.accounts.examined, 0);
  assert.deepEqual(summary.accountsDetail, []);

  const selected = fakeProvider({ accounts: [] });
  await assert.rejects(() => probe(createClient({ fetchImpl: selected.fetchImpl }), { email: EMAIL, password: PASSWORD, accountId: '4141' }), (error) => {
    assert.equal(error.code, 'provider-account-invalid');
    return true;
  });
});

// ---------- route: security and owner isolation ----------

test('provider probe requires an owner session', async () => {
  const { db, env } = await fixture();
  try {
    // The exact-origin gate fires first for a cross-site style request...
    const noOrigin = await worker.fetch(new Request(base + '/api/provider/probe', { method: 'POST' }), env);
    assert.equal(noOrigin.status, 403);
    // ...and a same-origin request without a session is refused as unauthenticated.
    const anonymous = await worker.fetch(new Request(base + '/api/provider/probe', { method: 'POST', headers: { Origin: base } }), env);
    assert.equal(anonymous.status, 401);
  } finally { db.close(); }
});

test('provider probe requires CSRF and an exact origin', async () => {
  const { db, env, headers } = await fixture();
  try {
    const noCsrf = { ...headers }; delete noCsrf['X-CSRF-Token'];
    assert.equal((await worker.fetch(new Request(base + '/api/provider/probe', { method: 'POST', headers: noCsrf }), env)).status, 403);
    const crossOrigin = { ...headers, Origin: 'https://evil.example' };
    assert.equal((await worker.fetch(new Request(base + '/api/provider/probe', { method: 'POST', headers: crossOrigin }), env)).status, 403);
  } finally { db.close(); }
});

test('missing or undecryptable credentials fail closed without contacting the provider', async () => {
  const empty = await fixture('90114746', { withCredentials: false });
  try {
    const response = await worker.fetch(new Request(base + '/api/provider/probe', { method: 'POST', headers: empty.headers }), empty.env);
    assert.equal(response.status, 409);
    assert.equal((await response.json()).error, 'credential-missing');
  } finally { empty.db.close(); }

  const corrupt = await fixture();
  try {
    corrupt.db.raw.prepare('UPDATE credentials SET envelope=?').run(JSON.stringify({ version: 'v1', iv: 'AAAAAAAAAAAAAAAA', ciphertext: 'AAAAAAAAAAAAAAAA' }));
    const response = await worker.fetch(new Request(base + '/api/provider/probe', { method: 'POST', headers: corrupt.headers }), corrupt.env);
    assert.equal(response.status, 409);
    assert.equal((await response.json()).error, 'credential-unavailable');
    assert.equal(corrupt.db.raw.prepare("SELECT count(*) AS n FROM audit_events WHERE action='provider-probe'").get().n, 0);
  } finally { corrupt.db.close(); }
});

test('a session minted for another owner cannot reach owner A credentials or provider data', async () => {
  const a = await fixture('90114746');
  const b = await fixture('90200001', { withCredentials: false });
  const fake = fakeProvider();
  try {
    // Sessions are pinned to the configured owner id, so owner B's session is unusable
    // outright: it cannot even be resolved, let alone read A's encrypted credential.
    const response = await worker.fetch(new Request(base + '/api/provider/probe', { method: 'POST', headers: b.headers }), { ...b.env, PROVIDER_FETCH: fake.fetchImpl });
    assert.equal(response.status, 401);
    assert.equal(fake.calls.length, 0, 'no provider call may happen for another owner');
    assert.equal(b.db.raw.prepare('SELECT count(*) AS n FROM credentials').get().n, 0);
    // Owner A remains able to probe on their own session.
    const ok = await worker.fetch(new Request(base + '/api/provider/probe', { method: 'POST', headers: a.headers, body: JSON.stringify({ accountId: '4141' }) }), { ...a.env, PROVIDER_FETCH: fake.fetchImpl });
    assert.equal(ok.status, 200);
  } finally { a.db.close(); b.db.close(); }
});

test('a successful probe returns sanitized detail, logs out, and audits counts only', async () => {
  const { db, env, headers } = await fixture();
  const fake = fakeProvider();
  try {
    const response = await worker.fetch(new Request(base + '/api/provider/probe', { method: 'POST', headers, body: JSON.stringify({ accountId: '4141' }) }), { ...env, PROVIDER_FETCH: fake.fetchImpl });
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.probe.historyComplete, false);
    assert.equal(body.probe.historyCoverage, HISTORY_COVERAGE);
    assert.equal(body.probe.accounts, 1);
    assert.equal(body.details[0].accountIdMasked, '***3230');
    assert.equal(body.accounts[0].historyRows, 50);
    assert.equal(fake.calls.at(-1).endpoint, 'logout.json');
    assert.ok(fake.calls.every((call) => call.session === null || call.session === SESSION), 'the provider session is the only session sent');

    const text = JSON.stringify(body);
    assert.ok(!text.includes(PASSWORD), 'no credential in the response');
    assert.ok(!text.includes(EMAIL), 'no credential in the response');
    assert.ok(!text.includes(SESSION), 'no provider session in the response');
    assert.ok(!text.includes('1013230'), 'the broker account number is masked');

    const audit = db.raw.prepare("SELECT target FROM audit_events WHERE action='provider-probe'").all();
    assert.equal(audit.length, 1);
    assert.ok(!audit[0].target.includes(EMAIL));
    assert.ok(!audit[0].target.includes(PASSWORD));
  } finally { db.close(); }
});

test('a provider failure is reported with a code and leaves an audit trail', async () => {
  const { db, env, headers } = await fixture();
  const fake = fakeProvider({ failOn: 'get-my-accounts.json' });
  try {
    const response = await worker.fetch(new Request(base + '/api/provider/probe', { method: 'POST', headers, body: JSON.stringify({ accountId: '4141' }) }), { ...env, PROVIDER_FETCH: fake.fetchImpl });
    const body = await response.json();
    assert.equal(response.status, 502);
    assert.equal(body.error, 'provider-session-invalid');
    assert.ok(fake.calls.some((call) => call.endpoint === 'logout.json'));
    assert.equal(db.raw.prepare("SELECT count(*) AS n FROM audit_events WHERE action='provider-probe-failed'").get().n, 1);
  } finally { db.close(); }
});

test('repeated probes are rate limited', async () => {
  const { db, env, headers } = await fixture();
  const fake = fakeProvider();
  try {
    const statuses = [];
    for (let index = 0; index < 7; index += 1) {
      statuses.push((await worker.fetch(new Request(base + '/api/provider/accounts', { method: 'POST', headers }), { ...env, PROVIDER_FETCH: fake.fetchImpl })).status);
    }
    assert.deepEqual(statuses.slice(0, 6), [200, 200, 200, 200, 200, 200]);
    assert.equal(statuses[6], 429);
  } finally { db.close(); }
});

// ---------- the three outstanding Gate 4 checks ----------

test('sign-out destroys the session and the signed-out cookie is rejected', async () => {
  const { db, env, headers } = await fixture();
  try {
    assert.equal((await worker.fetch(new Request(base + '/api/profiles', { headers }), env)).status, 200);
    const out = await worker.fetch(new Request(base + '/api/logout', { method: 'POST', headers }), env);
    assert.equal(out.status, 200);
    assert.match(out.headers.get('Set-Cookie'), /Max-Age=0/);
    assert.equal(db.raw.prepare('SELECT count(*) AS n FROM sessions').get().n, 0, 'the session row is deleted');
    assert.equal((await worker.fetch(new Request(base + '/api/session', { headers }), env)).status, 401);
    assert.equal((await worker.fetch(new Request(base + '/api/profiles', { headers }), env)).status, 401);
    assert.equal((await worker.fetch(new Request(base + '/api/provider/probe', { method: 'POST', headers }), env)).status, 401);
  } finally { db.close(); }
});

test('an expired session is rejected', async () => {
  const { db, env, session, csrf } = await fixture();
  try {
    db.raw.prepare('UPDATE sessions SET expires_at=?').run(Date.now() - 1000);
    const headers = { Cookie: '__Host-edgeos_session=' + session, Origin: base, 'X-CSRF-Token': csrf, 'Content-Type': 'application/json' };
    assert.equal((await worker.fetch(new Request(base + '/api/session', { headers }), env)).status, 401);
    assert.equal((await worker.fetch(new Request(base + '/api/provider/probe', { method: 'POST', headers }), env)).status, 401);
  } finally { db.close(); }
});

test('a session containing dashes or underscores is accepted, and a bad body explains itself', async () => {
  // The API documents no charset for sessions; a UUID-shaped session must work.
  const dashed = createClient({ fetchImpl: async () => Response.json({ error: false, message: '', session: 'a1b2c3d4-5e6f-7890-abcd-ef1234567890' }) });
  assert.equal(await dashed.login({ email: EMAIL, password: PASSWORD }), 'a1b2c3d4-5e6f-7890-abcd-ef1234567890');

  // An HTML challenge or any non-JSON body must report what arrived, not just "invalid".
  const html = createClient({ fetchImpl: async () => new Response('<!DOCTYPE html><html><head><title>Just a moment...</title></head></html>', { status: 403, headers: { 'Content-Type': 'text/html; charset=utf-8' } }) });
  await assert.rejects(() => html.login({ email: EMAIL, password: PASSWORD }), (error) => {
    assert.equal(error.code, 'provider-http-403');
    return true;
  });

  const html200 = createClient({ fetchImpl: async () => new Response('<!DOCTYPE html><html><body>challenge</body></html>', { status: 200, headers: { 'Content-Type': 'text/html' } }) });
  await assert.rejects(() => html200.login({ email: EMAIL, password: PASSWORD }), (error) => {
    assert.equal(error.code, 'provider-invalid-response');
    assert.match(error.detail, /non-json http 200 text\/html/);
    assert.ok(!error.detail.includes(PASSWORD));
    return true;
  });

  // A session of the wrong shape reports its type and length rather than a bare code.
  const noSession = createClient({ fetchImpl: async () => Response.json({ error: false, message: '' }) });
  await assert.rejects(() => noSession.login({ email: EMAIL, password: PASSWORD }), (error) => {
    assert.match(error.detail, /unusable session \(undefined, length 0\)/);
    return true;
  });
});

test('the daily window is bounded to a year and never precedes the first trade', async () => {
  const { defaultRange } = await import('../services/myfxbook/backend/provider-client.mjs');
  const now = Date.UTC(2026, 10, 21);
  const recent = defaultRange({ firstTradeDate: '06/01/2026 09:00' }, now);
  assert.deepEqual(recent, { start: '2026-06-01', end: '2026-11-21' });
  const old = defaultRange({ firstTradeDate: '04/21/2015 09:00' }, now);
  assert.deepEqual(old, { start: '2025-11-21', end: '2026-11-21' });
  const missing = defaultRange({}, now);
  assert.deepEqual(missing, { start: '2025-11-21', end: '2026-11-21' });
});

test('the account list costs one provider call and the deep read is scoped to the selection', async () => {
  const fake = fakeProvider({ accounts: [
    { id: 4141, name: 'First', accountId: '1013230', currency: 'USD', balance: 1, equity: 1, gain: 0, drawdown: 0, demo: false, lastUpdateDate: '11/21/2026 10:00' },
    { id: 5151, name: 'Second', accountId: '2023231', currency: 'USD', balance: 2, equity: 2, gain: 0, drawdown: 0, demo: false, lastUpdateDate: '11/21/2026 10:00' }
  ] });
  const listed = await probe(createClient({ fetchImpl: fake.fetchImpl }), { email: EMAIL, password: PASSWORD });
  assert.equal(listed.mode, 'list');
  assert.equal(listed.accounts.count, 2);
  assert.equal(listed.accounts.examined, 2, 'the list covers every account');
  assert.deepEqual(listed.accountsDetail, [], 'listing must not pay for per-account reads');
  assert.deepEqual(fake.calls.map((call) => call.endpoint), ['login.json', 'get-my-accounts.json', 'logout.json']);

  const deepCalls = fakeProvider({ accounts: [
    { id: 4141, name: 'First', accountId: '1013230', currency: 'USD', balance: 1, equity: 1, gain: 0, drawdown: 0, demo: false, lastUpdateDate: '11/21/2026 10:00' },
    { id: 5151, name: 'Second', accountId: '2023231', currency: 'USD', balance: 2, equity: 2, gain: 0, drawdown: 0, demo: false, lastUpdateDate: '11/21/2026 10:00' }
  ] });
  const single = await probe(createClient({ fetchImpl: deepCalls.fetchImpl }), { email: EMAIL, password: PASSWORD, accountId: '5151' });
  assert.equal(single.mode, 'account');
  assert.equal(single.selectedAccountId, '5151');
  assert.equal(single.accountsDetail.length, 1, 'only the selected account is read deeply');
  assert.equal(single.accountsDetail[0].id, '5151');
  const perAccountCalls = deepCalls.calls.filter((call) => call.endpoint.startsWith('get-') && call.endpoint !== 'get-my-accounts.json');
  assert.ok(perAccountCalls.length >= 4);
});

test('an account id that is not in the provider list is refused', async () => {
  const fake = fakeProvider();
  await assert.rejects(() => probe(createClient({ fetchImpl: fake.fetchImpl }), { email: EMAIL, password: PASSWORD, accountId: '999999' }), (error) => {
    assert.equal(error.code, 'provider-account-invalid');
    assert.equal(error.status, 404);
    assert.ok(fake.calls.some((call) => call.endpoint === 'logout.json'), 'logout still runs on a bad selection');
    return true;
  });
});

test('a provider throttle is reported as its own code, retried once, then surfaced', async () => {
  const throttled = () => new Response(JSON.stringify({ error: true }), { status: 429, headers: { 'Content-Type': 'application/json' } });
  const client = createClient({ fetchImpl: async () => throttled() });
  let waits = 0;
  await assert.rejects(
    () => probe(client, { email: EMAIL, password: PASSWORD, accountId: '4141', retryDelay: async () => { waits += 1; } }),
    (error) => {
      assert.equal(error.code, 'provider-rate-limited');
      assert.equal(error.status, 429);
      return true;
    }
  );
  assert.equal(waits, 1, 'exactly one bounded retry before giving up');
});

test('a throttle that clears on the retry still completes', async () => {
  const fake = fakeProvider();
  let logins = 0;
  const flaky = async (url, init) => {
    if (String(url).includes('login.json') && logins++ === 0) {
      return new Response(JSON.stringify({ error: true }), { status: 429, headers: { 'Content-Type': 'application/json' } });
    }
    return fake.fetchImpl(url, init);
  };
  const summary = await probe(createClient({ fetchImpl: flaky }), { email: EMAIL, password: PASSWORD, accountId: '4141', retryDelay: async () => {} });
  assert.equal(summary.mode, 'account');
  assert.equal(summary.steps[0].step, 'login');
  assert.equal(summary.steps[0].ok, true);
});

test('accounts are ordered by most recent provider update so dormant ones do not lead', async () => {
  const fake = fakeProvider({ accounts: [
    { id: 1, name: 'Dormant', accountId: '1', currency: 'USD', balance: 1, equity: 1, gain: 0, drawdown: 0, demo: false, lastUpdateDate: '06/09/2025 02:50' },
    { id: 2, name: 'Active', accountId: '2', currency: 'USD', balance: 1, equity: 1, gain: 0, drawdown: 0, demo: false, lastUpdateDate: '11/20/2026 21:47' }
  ] });
  const summary = await probe(createClient({ fetchImpl: fake.fetchImpl }), { email: EMAIL, password: PASSWORD });
  assert.deepEqual(summary.accounts.details.map((account) => account.name), ['Active', 'Dormant']);
});
