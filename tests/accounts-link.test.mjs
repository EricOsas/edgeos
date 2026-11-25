import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { handleAccountsRequest } from '../services/accounts/api.mjs';
import { credentialKey, sealCredential } from '../services/accounts/credentials.mjs';
import { syncCredential } from '../services/accounts/link.mjs';

const SCHEMA = readFileSync(new URL('../services/accounts/schema.sql', import.meta.url), 'utf8');
const NOW = Date.parse('2026-11-24T12:00:00Z');
const STAMP = new Date(NOW).toISOString();
const OWNER = 'owner';
const EMAIL = 'trader@example.com';
const PASSWORD = 'secret-pass-value';
const ORIGIN = 'https://edgeos-ai.osamwonyi10.workers.dev';

function makeKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function makeDb() {
  const raw = new DatabaseSync(':memory:');
  raw.exec(SCHEMA);
  const wrap = (st) => ({
    run: (...args) => st.run(...args),
    all: (...args) => ({ results: st.all(...args) }),
    first: (...args) => st.get(...args) ?? null
  });
  return {
    raw,
    prepare(sql) {
      const st = raw.prepare(sql);
      const direct = wrap(st);
      return {
        ...direct,
        bind(...bound) {
          const boundStatement = wrap(st);
          return {
            run: () => boundStatement.run(...bound),
            all: () => boundStatement.all(...bound),
            first: () => boundStatement.first(...bound)
          };
        }
      };
    },
    async batch(list) {
      raw.exec('BEGIN');
      try {
        for (const statement of list) { if (typeof statement.run !== 'function') throw new TypeError('D1 batch expects prepared statements'); statement.run(); }
        raw.exec('COMMIT');
      } catch (error) {
        raw.exec('ROLLBACK');
        throw error;
      }
    }
  };
}

async function seedCredential(db, env, { id = 'cred1', email = EMAIL, password = PASSWORD } = {}) {
  const key = await credentialKey(env);
  const sealed = await sealCredential({ ownerId: OWNER, connectionId: id, email, password }, key);
  db.raw
    .prepare('INSERT INTO myfxbook_credentials (id, owner_id, label, email_masked, credential_ciphertext, credential_version, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(id, OWNER, 'Main', 't***@example.com', sealed, 'v1', 'unverified', '2026-11-20T00:00:00Z', '2026-11-20T00:00:00Z');
  return sealed;
}

async function expectedId(prefix, providerRef) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('myfxbook:' + providerRef));
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  return prefix + hex;
}

function payload(observedAt = STAMP) {
  return {
    ok: true,
    observation: {
      observed_at: observedAt, source_method: 'ea-publisher', balance: 1000, equity: 1002.5,
      floating_pl: 2.5, gain_pct: 0.25, drawdown_pct: 3, currency: 'USD', positions_count: 0,
      field_coverage: {}
    },
    positions: [],
    orders: [],
    history: []
  };
}

function fakeProvider({ accounts = [{ id: '4321', name: 'Live A', currency: 'USD' }], listError, readResult } = {}) {
  const reads = [];
  return {
    reads,
    async listAccounts() {
      if (listError) throw listError;
      return { ok: true, accounts };
    },
    async read(key) {
      reads.push(key);
      return typeof readResult === 'function' ? readResult(key) : (readResult ?? payload());
    }
  };
}

function openGate() {
  return async () => ({ ok: true, ownerId: OWNER });
}

function syncRequest(body) {
  return new Request(ORIGIN + '/api/accounts/sync', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}

test('discovery creates the account and connection rows, then runs a sync end to end', async () => {
  const db = makeDb();
  const env = { ACCOUNTS_CREDENTIAL_KEY: makeKey() };
  const sealed = await seedCredential(db, env);
  const provider = fakeProvider();
  const factoryCalls = [];
  const providerFactory = (deps) => { factoryCalls.push(deps); return provider; };

  const summary = await syncCredential({ db, credentialId: 'cred1', env, now: NOW, providerFactory, sleep: async () => {} });

  assert.deepEqual(summary, { linked: 1, discovered: 1, synced: 1, failed: 0, error_codes: [] });
  const account = db.raw.prepare('SELECT * FROM accounts').get();
  assert.equal(account.id, await expectedId('acct_', '4321'));
  assert.equal(account.label, 'Live A');
  assert.equal(account.provider, 'myfxbook');
  assert.equal(account.account_number, '4321');
  assert.equal(account.base_currency, 'USD');
  const connection = db.raw.prepare('SELECT * FROM connections').get();
  assert.equal(connection.id, await expectedId('conn_', '4321'));
  assert.equal(connection.account_id, account.id);
  assert.equal(connection.source_method, 'ea-publisher');
  assert.equal(connection.provider_ref, '4321');
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM account_observations').get().n, 1);
  assert.equal(provider.reads.length, 1);
  assert.equal(provider.reads[0].providerRef, '4321');
  assert.equal(provider.reads[0].connectionId, connection.id);
  assert.equal(factoryCalls.length, 1);
  assert.deepEqual(factoryCalls[0].credentials, { email: EMAIL, password: PASSWORD });
  const credential = db.raw.prepare("SELECT status, last_attempt_at, last_error_code FROM myfxbook_credentials WHERE id = 'cred1'").get();
  assert.equal(credential.status, 'active');
  assert.equal(credential.last_attempt_at, STAMP);
  assert.equal(credential.last_error_code, null);
  const raw = JSON.stringify(summary);
  assert.equal(raw.includes(PASSWORD), false);
  assert.equal(raw.includes(EMAIL), false);
  assert.equal(raw.includes(sealed), false);
});

test('the default provider factory discovers accounts through its fetch dependency', async () => {
  const db = makeDb();
  const env = { ACCOUNTS_CREDENTIAL_KEY: makeKey() };
  await seedCredential(db, env);
  const seen = [];
  const fetch = async (url) => {
    const parsed = new URL(String(url));
    seen.push(parsed.pathname);
    if (parsed.pathname.endsWith('/login.json')) {
      assert.equal(parsed.searchParams.get('email'), EMAIL);
      assert.equal(parsed.searchParams.get('password'), PASSWORD);
      return Response.json({ session: 'session-token' });
    }
    if (parsed.pathname.endsWith('/get-my-accounts.json')) {
      return Response.json({ accounts: [{ id: 4321, name: 'Live A', currency: 'USD', balance: 1000, equity: 1002.5 }] });
    }
    if (parsed.pathname.endsWith('/get-open-trades.json')) return Response.json({ openTrades: [] });
    if (parsed.pathname.endsWith('/get-history.json')) return Response.json({ history: [] });
    if (parsed.pathname.endsWith('/logout.json')) return Response.json({});
    throw new Error('unexpected endpoint ' + parsed.pathname);
  };

  const summary = await syncCredential({ db, credentialId: 'cred1', env, now: NOW, fetch, sleep: async () => {} });

  assert.deepEqual(summary, { linked: 1, discovered: 1, synced: 1, failed: 0, error_codes: [] });
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM accounts').get().n, 1);
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM connections').get().n, 1);
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM account_observations').get().n, 1);
  assert.equal(db.raw.prepare("SELECT status FROM myfxbook_credentials WHERE id = 'cred1'").get().status, 'active');
  assert.ok(seen.includes('/api/login.json'));
  assert.ok(seen.includes('/api/get-my-accounts.json'));
});

test('a rate limited provider defers the credential and preserves it', async () => {
  const db = makeDb();
  const env = { ACCOUNTS_CREDENTIAL_KEY: makeKey() };
  await seedCredential(db, env);
  const providerFactory = () => ({
    listAccounts: async () => { throw Object.assign(new Error('too many requests'), { code: 'rate-limited' }); },
    read: async () => { throw new Error('read must not run after a deferred discovery'); }
  });

  const summary = await syncCredential({ db, credentialId: 'cred1', env, now: NOW, providerFactory });

  assert.equal(summary.failed, 1);
  assert.deepEqual(summary.error_codes, ['rate-limited']);
  const credential = db.raw.prepare("SELECT status, last_error_code, credential_ciphertext FROM myfxbook_credentials WHERE id = 'cred1'").get();
  assert.equal(credential.status, 'deferred');
  assert.equal(credential.last_error_code, 'rate-limited');
  assert.ok(credential.credential_ciphertext, 'the encrypted credential must be preserved');
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM accounts').get().n, 0);
});

test('an unauthorized provider marks the credential failed and returns a code only', async () => {
  const db = makeDb();
  const env = { ACCOUNTS_CREDENTIAL_KEY: makeKey() };
  const sealed = await seedCredential(db, env);
  const thrown = Object.assign(new Error('invalid login for ' + EMAIL + ' ' + PASSWORD), { code: 'unauthorized' });
  const providerFactory = () => ({
    listAccounts: async () => { throw thrown; },
    read: async () => { throw new Error('read must not run after a failed discovery'); }
  });

  const summary = await syncCredential({ db, credentialId: 'cred1', env, now: NOW, providerFactory });

  assert.deepEqual(summary, { linked: 0, discovered: 0, synced: 0, failed: 1, error_codes: ['unauthorized'] });
  const credential = db.raw.prepare("SELECT status, last_attempt_at, last_error_code FROM myfxbook_credentials WHERE id = 'cred1'").get();
  assert.equal(credential.status, 'failed');
  assert.equal(credential.last_attempt_at, STAMP);
  assert.equal(credential.last_error_code, 'unauthorized');
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM accounts').get().n, 0);
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM connections').get().n, 0);
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM account_observations').get().n, 0);
  const raw = JSON.stringify(summary);
  assert.equal(raw.includes(PASSWORD), false);
  assert.equal(raw.includes(EMAIL), false);
  assert.equal(raw.includes(sealed), false);
  assert.equal(raw.includes('invalid login'), false);
});

test('a second sync of the same credential reuses the same ids and adds no duplicates', async () => {
  const db = makeDb();
  const env = { ACCOUNTS_CREDENTIAL_KEY: makeKey() };
  await seedCredential(db, env);
  const provider = fakeProvider();
  const providerFactory = () => provider;

  const first = await syncCredential({ db, credentialId: 'cred1', env, now: NOW, providerFactory, sleep: async () => {} });
  const firstConnection = db.raw.prepare('SELECT id FROM connections').get().id;
  const second = await syncCredential({ db, credentialId: 'cred1', env, now: NOW, providerFactory, sleep: async () => {} });

  assert.equal(first.linked, 1);
  assert.equal(second.linked, 1);
  assert.equal(second.discovered, 1);
  assert.equal(second.synced, 1);
  assert.equal(second.failed, 0);
  assert.deepEqual(second.error_codes, []);
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM accounts').get().n, 1);
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM connections').get().n, 1);
  assert.equal(db.raw.prepare('SELECT id FROM connections').get().id, firstConnection);
  assert.equal(db.raw.prepare('SELECT id FROM accounts').get().id, await expectedId('acct_', '4321'));
  assert.equal(db.raw.prepare("SELECT status FROM connections WHERE id = ?").get(firstConnection).status, 'active');
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM account_observations').get().n, 1);
  assert.equal(db.raw.prepare("SELECT status FROM myfxbook_credentials WHERE id = 'cred1'").get().status, 'active');
});

test('POST /api/accounts/sync is session gated and syncs one credential with no secret in the response', async () => {
  const db = makeDb();
  const env = { ACCOUNTS_CREDENTIAL_KEY: makeKey() };
  const sealed = await seedCredential(db, env);
  const provider = fakeProvider();
  const deps = { gate: openGate(), db, now: NOW, providerFactory: () => provider, sleep: async () => {} };

  const denied = await handleAccountsRequest(syncRequest({ connection_id: 'cred1' }), env, { db, now: NOW, providerFactory: () => provider });
  assert.equal(denied.status, 401);

  const response = await handleAccountsRequest(syncRequest({ connection_id: 'cred1' }), env, deps);
  assert.equal(response.status, 200);
  const text = await response.text();
  assert.equal(text.includes(PASSWORD), false);
  assert.equal(text.includes(EMAIL), false);
  assert.equal(text.includes(sealed), false);
  assert.deepEqual(JSON.parse(text), { linked: 1, discovered: 1, synced: 1, failed: 0, error_codes: [] });
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM accounts').get().n, 1);
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM connections').get().n, 1);
});

test('POST with no credential id syncs every owner credential and an empty owner returns zeros', async () => {
  const emptyDb = makeDb();
  const env = { ACCOUNTS_CREDENTIAL_KEY: makeKey() };
  const emptyResponse = await handleAccountsRequest(syncRequest(), env, { gate: openGate(), db: emptyDb, now: NOW });
  assert.equal(emptyResponse.status, 200);
  assert.deepEqual(await emptyResponse.json(), { linked: 0, discovered: 0, synced: 0, failed: 0, error_codes: [] });

  const db = makeDb();
  await seedCredential(db, env);
  const provider = fakeProvider();
  const response = await handleAccountsRequest(syncRequest({}), env, {
    gate: openGate(), db, now: NOW, providerFactory: () => provider, sleep: async () => {}
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { linked: 1, discovered: 1, synced: 1, failed: 0, error_codes: [] });
});

test('a missing key is 503 credentials_unconfigured and an unknown connection is 404', async () => {
  const db = makeDb();
  const noKey = await handleAccountsRequest(syncRequest({ connection_id: 'cred1' }), { ACCOUNTS_DB: db }, { gate: openGate(), db, now: NOW });
  assert.equal(noKey.status, 503);
  assert.equal((await noKey.json()).error, 'credentials_unconfigured');

  const env = { ACCOUNTS_CREDENTIAL_KEY: makeKey() };
  await seedCredential(db, env);
  const missing = await handleAccountsRequest(syncRequest({ connection_id: 'other' }), env, { gate: openGate(), db, now: NOW });
  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).error, 'not-found');

  const bad = await handleAccountsRequest(syncRequest({ connection_id: 5 }), env, { gate: openGate(), db, now: NOW });
  assert.equal(bad.status, 400);
  assert.equal((await bad.json()).error, 'invalid_connection_id');
});

test('a credential owned by someone else is not found, and thrown errors carry no secret', async () => {
  const db = makeDb();
  const env = { ACCOUNTS_CREDENTIAL_KEY: makeKey() };
  await seedCredential(db, env, { id: 'cred-other' });
  const providerFactory = () => fakeProvider();

  await assert.rejects(
    () => syncCredential({ db, credentialId: 'cred-other', ownerId: 'another-owner', env, now: NOW, providerFactory }),
    (error) => {
      assert.equal(error.code, 'not-found');
      assert.equal(String(error.message).includes(PASSWORD), false);
      return true;
    }
  );
  assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM accounts').get().n, 0);

  const broken = { prepare() { throw new Error('driver exploded with ' + PASSWORD); } };
  await assert.rejects(
    () => syncCredential({ db: broken, credentialId: 'cred-other', env, now: NOW }),
    (error) => {
      assert.equal(error.code, 'storage-failed');
      assert.equal(String(error.message).includes(PASSWORD), false);
      return true;
    }
  );
});

test('a provider failure through the route is a code-only 200 response', async () => {
  const db = makeDb();
  const env = { ACCOUNTS_CREDENTIAL_KEY: makeKey() };
  const sealed = await seedCredential(db, env);
  const thrown = Object.assign(new Error('login failed for ' + EMAIL + ' using ' + PASSWORD), { code: 'unauthorized' });
  const response = await handleAccountsRequest(syncRequest({ connection_id: 'cred1' }), env, {
    gate: openGate(),
    db,
    now: NOW,
    providerFactory: () => ({
      listAccounts: async () => { throw thrown; },
      read: async () => { throw new Error('must not read'); }
    })
  });
  assert.equal(response.status, 200);
  const text = await response.text();
  assert.deepEqual(JSON.parse(text), { linked: 0, discovered: 0, synced: 0, failed: 1, error_codes: ['unauthorized'] });
  assert.equal(text.includes(PASSWORD), false);
  assert.equal(text.includes(EMAIL), false);
  assert.equal(text.includes(sealed), false);
  assert.equal(text.includes('login failed'), false);
  assert.equal(db.raw.prepare("SELECT last_error_code FROM myfxbook_credentials WHERE id = 'cred1'").get().last_error_code, 'unauthorized');
});