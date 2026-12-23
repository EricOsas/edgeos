import test from 'node:test';
import assert from 'node:assert/strict';
import { handleAccountsRequest } from '../services/accounts/api.mjs';
import { credentialKey, maskEmail, openCredential, sealCredential } from '../services/accounts/credentials.mjs';

const ORIGIN = 'https://edgeos-ai.osamwonyi10.workers.dev';
const openGate = async () => ({ ok: true, ownerId: 'owner' });

function makeKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fakeDb() {
  const rows = [];
  return {
    rows,
    prepare(sql) {
      const state = { sql, args: [] };
      const api = {
        bind(...args) { state.args = args; return api; },
        async run() {
          if (sql.startsWith('INSERT INTO myfxbook_credentials')) {
            const [id, owner_id, label, email_masked, credential_ciphertext, credential_version, status, created_at, updated_at] = state.args;
            rows.push({ id, owner_id, label, email_masked, credential_ciphertext, credential_version, status, created_at, updated_at });
            return { success: true, meta: { changes: 1 } };
          }
          if (sql.startsWith('UPDATE myfxbook_credentials SET label')) {
            const [label, updated_at, id, owner] = state.args;
            const row = rows.find((candidate) => candidate.id === id && candidate.owner_id === owner);
            if (!row) return { success: true, meta: { changes: 0 } };
            row.label = label; row.updated_at = updated_at;
            return { success: true, meta: { changes: 1 } };
          }
          if (sql.startsWith('DELETE FROM myfxbook_credentials')) {
            const [id, owner] = state.args;
            const before = rows.length;
            for (let i = rows.length - 1; i >= 0; i -= 1) {
              if (rows[i].id === id && rows[i].owner_id === owner) rows.splice(i, 1);
            }
            return { success: true, meta: { changes: before - rows.length } };
          }
          throw new Error('unexpected run: ' + sql);
        },
        async all() {
          if (!sql.startsWith('SELECT')) throw new Error('unexpected all: ' + sql);
          return { results: rows.filter((r) => r.owner_id === state.args[0]) };
        }
      };
      return api;
    }
  };
}

function jsonRequest(path, method, body) {
  return new Request(ORIGIN + path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}

test('sealed credential round-trips and rejects tampering or a different connection', async () => {
  const key = await credentialKey({ ACCOUNTS_CREDENTIAL_KEY: makeKey() });
  const sealed = await sealCredential({ ownerId: 'owner', connectionId: 'c1', email: 'a@b.com', password: 'p@ss' }, key);
  assert.match(sealed, /^v1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
  assert.deepEqual(await openCredential(sealed, { ownerId: 'owner', connectionId: 'c1' }, key), { email: 'a@b.com', password: 'p@ss' });
  assert.equal(await openCredential(sealed, { ownerId: 'owner', connectionId: 'c2' }, key), null);
  const parts = sealed.split('.');
  const flipped = parts[2].slice(0, -2) + (parts[2].slice(-2) === 'AA' ? 'BB' : 'AA');
  assert.equal(await openCredential(parts[0] + '.' + parts[1] + '.' + flipped, { ownerId: 'owner', connectionId: 'c1' }, key), null);
});

test('a missing or malformed key disables credentials with 503 and writes nothing', async () => {
  for (const env of [{}, { ACCOUNTS_CREDENTIAL_KEY: 'short' }]) {
    const db = fakeDb();
    const response = await handleAccountsRequest(jsonRequest('/api/connections', 'POST', { label: 'Main', email: 'a@b.com', password: 'p' }), { ...env, ACCOUNTS_DB: db }, { gate: openGate });
    assert.equal(response.status, 503);
    assert.equal((await response.json()).error, 'credentials_unconfigured');
    assert.equal(db.rows.length, 0);
  }
});

test('POST stores ciphertext only and never echoes the password', async () => {
  const db = fakeDb();
  const env = { ACCOUNTS_DB: db, ACCOUNTS_CREDENTIAL_KEY: makeKey() };
  const response = await handleAccountsRequest(jsonRequest('/api/connections', 'POST', { label: 'Main', email: 'trader@example.com', password: 'secret-pass' }), env, { gate: openGate });
  assert.equal(response.status, 201);
  const body = await response.json();
  const raw = JSON.stringify(body);
  assert.equal(body.email_masked, 'tra***er@example.com');
  assert.equal(raw.includes('secret-pass'), false);
  assert.equal(raw.includes('trader@example.com'), false);
  assert.equal(db.rows.length, 1);
  assert.equal(db.rows[0].credential_ciphertext.includes('secret-pass'), false);
  const key = await credentialKey(env);
  assert.deepEqual(await openCredential(db.rows[0].credential_ciphertext, { ownerId: 'owner', connectionId: db.rows[0].id }, key), { email: 'trader@example.com', password: 'secret-pass' });
});

test('GET lists masked connections without ciphertext or plaintext email', async () => {
  const db = fakeDb();
  const env = { ACCOUNTS_DB: db, ACCOUNTS_CREDENTIAL_KEY: makeKey() };
  await handleAccountsRequest(jsonRequest('/api/connections', 'POST', { label: 'One', email: 'one@example.com', password: 'x' }), env, { gate: openGate });
  await handleAccountsRequest(jsonRequest('/api/connections', 'POST', { label: 'Two', email: 'two@other.org', password: 'y' }), env, { gate: openGate });
  const response = await handleAccountsRequest(new Request(ORIGIN + '/api/connections'), env, { gate: openGate });
  assert.equal(response.status, 200);
  const raw = await response.text();
  assert.equal(raw.includes('example.com') && raw.includes('one@'), false);
  assert.equal(raw.includes('v1.'), false);
  const body = JSON.parse(raw);
  assert.equal(body.connections.length, 2);
  assert.deepEqual(body.connections.map((c) => c.email_masked), ['o***e@example.com', 't***o@other.org']);
});

test('deleting one connection leaves the other decryptable', async () => {
  const db = fakeDb();
  const env = { ACCOUNTS_DB: db, ACCOUNTS_CREDENTIAL_KEY: makeKey() };
  const first = await (await handleAccountsRequest(jsonRequest('/api/connections', 'POST', { label: 'One', email: 'one@example.com', password: 'p1' }), env, { gate: openGate })).json();
  const second = await (await handleAccountsRequest(jsonRequest('/api/connections', 'POST', { label: 'Two', email: 'two@other.org', password: 'p2' }), env, { gate: openGate })).json();
  const removed = await handleAccountsRequest(new Request(ORIGIN + '/api/connections/' + first.id, { method: 'DELETE' }), env, { gate: openGate });
  assert.equal(removed.status, 204);
  const key = await credentialKey(env);
  const surviving = db.rows.find((r) => r.id === second.id);
  assert.deepEqual(await openCredential(surviving.credential_ciphertext, { ownerId: 'owner', connectionId: second.id }, key), { email: 'two@other.org', password: 'p2' });
  assert.equal(db.rows.length, 1);
  const missing = await handleAccountsRequest(new Request(ORIGIN + '/api/connections/nope', { method: 'DELETE' }), env, { gate: openGate });
  assert.equal(missing.status, 404);
});

test('invalid input is rejected and unauthenticated writes never touch storage', async () => {
  const db = fakeDb();
  const env = { ACCOUNTS_DB: db, ACCOUNTS_CREDENTIAL_KEY: makeKey() };
  const bad = await handleAccountsRequest(jsonRequest('/api/connections', 'POST', { label: '', email: 'a@b.com', password: 'p' }), env, { gate: openGate });
  assert.equal(bad.status, 400);
  assert.equal((await bad.json()).error, 'invalid_label');
  const noEmail = await handleAccountsRequest(jsonRequest('/api/connections', 'POST', { label: 'x', email: 'nope', password: 'p' }), env, { gate: openGate });
  assert.equal((await noEmail.json()).error, 'invalid_email');
  const denied = await handleAccountsRequest(jsonRequest('/api/connections', 'POST', { label: 'x', email: 'a@b.com', password: 'p' }), env);
  assert.equal(denied.status, 401);
  assert.equal(db.rows.length, 0);
});

test('maskEmail hides the local part and keeps the domain', () => {
  assert.equal(maskEmail('trader@example.com'), 'tra***er@example.com');
  assert.equal(maskEmail('one@example.com'), 'o***e@example.com');
  assert.equal(maskEmail('nope'), '***');
  assert.equal(maskEmail('user@'), '***');
  assert.equal(maskEmail(null), '***');
});

test('PATCH renames one connection without touching its sealed credential', async () => {
  const db = fakeDb();
  const env = { ACCOUNTS_DB: db, ACCOUNTS_CREDENTIAL_KEY: makeKey() };
  const created = await (await handleAccountsRequest(jsonRequest('/api/connections', 'POST', { label: 'Myfxbook', email: 'one@example.com', password: 'p1' }), env, { gate: openGate })).json();
  const before = db.rows[0].credential_ciphertext;
  const renamed = await handleAccountsRequest(jsonRequest('/api/connections/' + created.id, 'PATCH', { label: '  Funded account  ' }), env, { gate: openGate });
  assert.equal(renamed.status, 200);
  assert.deepEqual(await renamed.json(), { id: created.id, label: 'Funded account' });
  assert.equal(db.rows[0].label, 'Funded account');
  assert.equal(db.rows[0].credential_ciphertext, before);
  const blank = await handleAccountsRequest(jsonRequest('/api/connections/' + created.id, 'PATCH', { label: '   ' }), env, { gate: openGate });
  assert.equal(blank.status, 400);
  const missing = await handleAccountsRequest(jsonRequest('/api/connections/nope', 'PATCH', { label: 'Nope' }), env, { gate: openGate });
  assert.equal(missing.status, 404);
});
