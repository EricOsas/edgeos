/* Link a stored Myfxbook credential to real accounts.
   Discovery logs in with the decrypted credential, lists the provider accounts, and then
   reuses the existing bounded sync contract for every discovered account. Provider failures
   are reduced to adapter codes; passwords, ciphertext and provider messages never leave this
   module. */

import { credentialKey, openCredential } from './credentials.mjs';
import { createMyfxbookProvider } from './providers/myfxbook.mjs';
import { DEFAULT_BUDGET, runSyncOnce } from './sync.mjs';

export const PROVIDER = 'myfxbook';
export const SOURCE_METHOD = 'ea-publisher';
export const PROVIDER_BASE_URL = 'https://www.myfxbook.com/api';

const CODE = /^[a-z][a-z0-9_-]{0,31}$/;
const STALE_AFTER_MINUTES = 390;
const PASSTHROUGH = new Set(['storage-unavailable', 'credentials_unconfigured', 'not-found']);

const ACCOUNT_UPSERT = [
  'INSERT INTO accounts (id, label, provider, broker, account_number, base_currency, created_at, updated_at)',
  "VALUES (?, ?, 'myfxbook', NULL, ?, ?, ?, ?)",
  'ON CONFLICT(id) DO UPDATE SET',
  '  label = excluded.label,',
  '  account_number = excluded.account_number,',
  '  base_currency = COALESCE(excluded.base_currency, accounts.base_currency),',
  '  updated_at = excluded.updated_at'
].join(' ');

const CONNECTION_UPSERT = [
  'INSERT INTO connections (id, account_id, source_method, provider_ref, credential_id, provider_timezone, status, stale_after_minutes, last_attempt_at, last_success_at, created_at, updated_at)',
  "VALUES (?, ?, 'ea-publisher', ?, ?, NULL, 'pending', ?, NULL, NULL, ?, ?)",
  'ON CONFLICT(id) DO UPDATE SET',
  '  account_id = excluded.account_id,',
  '  provider_ref = excluded.provider_ref,',
  '  credential_id = COALESCE(excluded.credential_id, connections.credential_id),',
  '  updated_at = excluded.updated_at'
].join(' ');

const CREDENTIAL_SQL = 'SELECT id, owner_id, credential_ciphertext FROM myfxbook_credentials WHERE id = ? AND owner_id = ?';

function failure(code) {
  const error = new Error(code);
  error.code = code;
  return error;
}

export function normalizeCode(value) {
  const first = String(value ?? '').split(':')[0].toLowerCase();
  return CODE.test(first) ? first : 'failed';
}

function emptySummary() {
  return { linked: 0, discovered: 0, synced: 0, failed: 0, error_codes: [] };
}

function addCode(summary, code) {
  if (!summary.error_codes.includes(code)) summary.error_codes.push(code);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/* Account and connection ids are content-derived, so a re-sync can never duplicate a row. */
export async function idsFor(providerRef) {
  const hex = await sha256Hex(PROVIDER + ':' + String(providerRef));
  return { accountId: 'acct_' + hex, connectionId: 'conn_' + hex };
}

function classify(message) {
  const text = String(message || '').toLowerCase();
  if (/invalid|incorrect|denied|credentials|session/.test(text)) return 'unauthorized';
  if (/limit|too many|throttl/.test(text)) return 'rate-limited';
  return 'failed';
}

function stringOrNull(value) {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

/* Minimal read-only listing against the documented Myfxbook v1 endpoints. The sync adapter
   itself stays responsible for observations; this only resolves the account references. */
async function listMyfxbookAccounts({ fetch: fetchImpl = globalThis.fetch, credentials, baseUrl = PROVIDER_BASE_URL } = {}) {
  if (!credentials || !credentials.email || !credentials.password) return { ok: false, code: 'unconfigured' };
  if (typeof fetchImpl !== 'function') return { ok: false, code: 'unavailable' };

  async function call(path, params) {
    let response;
    try {
      const query = new URLSearchParams(params).toString();
      response = await fetchImpl(baseUrl + path + '?' + query, {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(20000)
      });
    } catch {
      return { ok: false, code: 'unavailable' };
    }
    if (response.status === 429) return { ok: false, code: 'rate-limited' };
    if (response.status === 401) return { ok: false, code: 'unauthorized' };
    if (!response.ok) return { ok: false, code: 'unavailable' };
    let body;
    try { body = await response.json(); } catch { return { ok: false, code: 'unavailable' }; }
    if (body && body.error === true) return { ok: false, code: classify(body.message) };
    return { ok: true, body };
  }

  const login = await call('/login.json', { email: credentials.email, password: credentials.password });
  if (!login.ok) return login;
  const session = login.body && login.body.session;
  if (typeof session !== 'string' || !session) return { ok: false, code: 'unauthorized' };

  try {
    const listing = await call('/get-my-accounts.json', { session });
    if (!listing.ok) return listing;
    const rows = Array.isArray(listing.body && listing.body.accounts) ? listing.body.accounts : [];
    const accounts = [];
    for (const row of rows) {
      const ref = row && (row.id ?? row.accountId);
      if (ref === undefined || ref === null || String(ref).trim() === '') continue;
      const providerRef = String(ref).trim();
      accounts.push({
        provider_ref: providerRef,
        label: stringOrNull(row.name) || stringOrNull(row.accountName) || ('Myfxbook ' + providerRef),
        currency: stringOrNull(row.currency)
      });
    }
    return { ok: true, accounts };
  } finally {
    await call('/logout.json', { session });
  }
}

/* The factory keeps the decrypted credential in memory only for the duration of one call. */
export function defaultProviderFactory(deps = {}) {
  const reader = createMyfxbookProvider(deps);
  if (typeof reader.listAccounts === 'function') return reader;
  return { ...reader, listAccounts: () => listMyfxbookAccounts(deps) };
}

function normalizeAccounts(raw) {
  if (!Array.isArray(raw)) return null;
  const seen = new Set();
  const accounts = [];
  for (const item of raw) {
    const value = item && (item.provider_ref ?? item.providerRef ?? item.id);
    if (value === undefined || value === null) continue;
    const providerRef = String(value).trim();
    if (!providerRef || seen.has(providerRef)) continue;
    seen.add(providerRef);
    accounts.push({
      provider_ref: providerRef,
      label: stringOrNull(item.label) || stringOrNull(item.name) || ('Myfxbook ' + providerRef),
      currency: stringOrNull(item.currency)
    });
  }
  return accounts;
}

async function loadCredential(db, credentialId, ownerId) {
  const statement = ownerId
    ? db.prepare(CREDENTIAL_SQL).bind(credentialId, ownerId)
    : db.prepare('SELECT id, owner_id, credential_ciphertext FROM myfxbook_credentials WHERE id = ?').bind(credentialId);
  const rows = await statement.all();
  return rows?.results?.[0] ?? null;
}

const TRANSIENT = new Set(['rate-limited', 'unavailable']);

/* Rate limiting and provider outages are temporary: the connection is deferred and
   retried later, while the encrypted credential is preserved untouched. */
function statusFor(code) {
  return TRANSIENT.has(code) ? 'deferred' : 'failed';
}

async function markCredential(db, row, status, stamp, errorCode) {
  await db
    .prepare('UPDATE myfxbook_credentials SET status = ?, last_attempt_at = ?, last_error_code = ?, updated_at = ? WHERE id = ? AND owner_id = ?')
    .bind(status, stamp, errorCode, stamp, row.id, row.owner_id)
    .run();
}

async function claimSkipped(db, connectionId) {
  await db.prepare("UPDATE connections SET status = 'active' WHERE id = ? AND status = 'stale'").bind(connectionId).run();
}

async function execute({ db, credentialId, env, now = Date.now(), providerFactory, budget = DEFAULT_BUDGET, sleep, ownerId, key, fetch: fetchImpl } = {}) {
  const store = db ?? env?.ACCOUNTS_DB;
  if (!store) throw failure('storage-unavailable');
  if (typeof credentialId !== 'string' || !credentialId) throw failure('not-found');

  const secretKey = key ?? await credentialKey(env);
  if (!secretKey) throw failure('credentials_unconfigured');

  const row = await loadCredential(store, credentialId, ownerId);
  if (!row) throw failure('not-found');
  const stamp = new Date(now).toISOString();

  const credentials = await openCredential(row.credential_ciphertext, { ownerId: row.owner_id, connectionId: row.id }, secretKey);
  if (!credentials) {
    await markCredential(store, row, 'failed', stamp, 'credentials-unreadable');
    return { ...emptySummary(), failed: 1, error_codes: ['credentials-unreadable'] };
  }

  const factory = providerFactory ?? defaultProviderFactory;
  const deps = { fetch: fetchImpl ?? globalThis.fetch, credentials: { email: credentials.email, password: credentials.password }, now: () => now };
  let provider;
  try {
    provider = await factory(deps);
  } catch (error) {
    const code = normalizeCode(error?.code ?? error?.message);
    await markCredential(store, row, statusFor(code), stamp, code);
    return { ...emptySummary(), failed: 1, error_codes: [code] };
  }

  let listing;
  try {
    if (typeof provider?.listAccounts !== 'function') throw failure('unconfigured');
    listing = await provider.listAccounts();
  } catch (error) {
    listing = { ok: false, code: normalizeCode(error?.code ?? error?.message) };
  }
  if (!listing || listing.ok !== true) {
    const code = normalizeCode(listing?.code);
    await markCredential(store, row, statusFor(code), stamp, code);
    return { ...emptySummary(), failed: 1, error_codes: [code] };
  }

  const accounts = normalizeAccounts(listing.accounts);
  if (!accounts) {
    await markCredential(store, row, 'failed', stamp, 'bad-payload');
    return { ...emptySummary(), failed: 1, error_codes: ['bad-payload'] };
  }

  const summary = emptySummary();
  summary.discovered = accounts.length;
  /* Myfxbook throttles per client: space the per-connection reads instead of firing
     every account at once, which turns a healthy link into a rate-limited one. */
  const wait = typeof sleep === 'function' ? sleep : (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  let index = 0;

  for (const account of accounts) {
    if (index > 0) await wait(2500);
    index += 1;
    const ids = await idsFor(account.provider_ref);
    await store
      .prepare(ACCOUNT_UPSERT)
      .bind(ids.accountId, account.label, account.provider_ref, account.currency, stamp, stamp)
      .run();
    await store
      .prepare(CONNECTION_UPSERT)
      .bind(ids.connectionId, ids.accountId, account.provider_ref, credentialId, STALE_AFTER_MINUTES, stamp, stamp)
      .run();
    summary.linked += 1;

    const attempt = async () => {
      try {
        return await runSyncOnce({
          db: store,
          provider,
          ownerId: row.owner_id,
          accountId: ids.accountId,
          connectionId: ids.connectionId,
          providerRef: account.provider_ref,
          sourceMethod: SOURCE_METHOD,
          now,
          budget,
          sleep
        });
      } catch (error) {
        return { outcome: 'failed', code: normalizeCode(error?.code ?? error?.message) };
      }
    };
    let outcome = await attempt();
    /* Myfxbook throttles bursts: one paced retry keeps a transient limit from deferring an account until the next cron run. */
    if (outcome?.outcome !== 'ok' && outcome?.outcome !== 'skipped' && TRANSIENT.has(normalizeCode(outcome?.code))) {
      await wait(6000);
      outcome = await attempt();
    }

    if (outcome?.outcome === 'ok') {
      summary.synced += 1;
    } else if (outcome?.outcome === 'skipped') {
      summary.synced += 1;
      await claimSkipped(store, ids.connectionId);
    } else {
      summary.failed += 1;
      addCode(summary, normalizeCode(outcome?.code));
    }
  }

  if (summary.failed === 0) {
    await markCredential(store, row, 'active', stamp, null);
  } else {
    const firstCode = summary.error_codes[0] ?? 'failed';
    const persistent = summary.error_codes.some((code) => !TRANSIENT.has(code));
    await markCredential(store, row, persistent ? 'failed' : 'deferred', stamp, firstCode);
  }
  return summary;
}

/* Public entry point. Unexpected storage errors are replaced by a code so no driver message,
   query text or bound value can escape to a caller. */
export async function syncCredential(args = {}) {
  try {
    return await execute(args);
  } catch (error) {
    const code = typeof error?.code === 'string' ? error.code : '';
    throw failure(PASSTHROUGH.has(code) ? code : 'storage-failed');
  }
}

export { emptySummary };