import { authMode, ownerGate, startSession, clearSessionCookie } from './auth.mjs';
import { readSnapshot } from './store.mjs';
import { credentialKey, maskEmail, sealCredential, validateConnectionInput } from './credentials.mjs';
import { buildAnalyticsReport } from './report.mjs';

const HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store, no-cache, must-revalidate',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer'
};

function json(status, body, extra = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...HEADERS, ...extra } });
}

function empty(status) {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } });
}

function owns(pathname) {
  return pathname === '/api/accounts' || pathname.startsWith('/api/accounts/')
    || pathname === '/api/connections' || pathname.startsWith('/api/connections/')
    || pathname === '/api/session';
}

const CONNECTION_COLUMNS = 'id, label, email_masked, status, last_attempt_at, last_error_code';

export async function handleAccountsRequest(request, env, deps = {}) {
  const url = new URL(request.url);
  if (!owns(url.pathname)) return null;

  const gate = deps.gate ?? ownerGate;
  const dbOf = () => deps.db ?? env?.ACCOUNTS_DB;
  const keyOf = deps.credentialKey ?? (() => credentialKey(env));
  const now = deps.now ?? Date.now();

  if (url.pathname === '/api/accounts/health') {
    if (request.method !== 'GET') return json(405, { error: 'method-not-allowed' });
    return json(200, { ok: true, configured: Boolean(dbOf()), auth: authMode(env), schema: 1 });
  }

  if (url.pathname === '/api/session') {
    if (request.method === 'DELETE') {
      return json(200, { ok: true }, { 'Set-Cookie': clearSessionCookie(url) });
    }
    if (request.method !== 'POST') return json(405, { error: 'method-not-allowed' });
    if (authMode(env) !== 'passphrase') {
      const error = authMode(env) === 'deny' ? 'auth-not-selected' : 'auth-not-implemented';
      return json(501, { error, message: 'Owner authentication is not available' });
    }
    let body;
    try {
      body = await request.json();
    } catch {
      return json(400, { error: 'invalid-json', message: 'A JSON body with a passphrase is required' });
    }
    const started = await startSession(body?.passphrase, env, url, now);
    if (!started.ok) return json(started.status, { error: started.code, message: started.message });
    return json(200, { ok: true, expires_at: started.expiresAt }, { 'Set-Cookie': started.cookie });
  }

  if (url.pathname === '/api/connections' || url.pathname.startsWith('/api/connections/')) {
    const decision = await gate(request, env);
    if (!decision.ok) return json(decision.status, { error: decision.code, message: decision.message });

    const db = dbOf();
    if (!db) return json(503, { error: 'storage-unavailable', message: 'Account storage is not bound' });

    const key = await keyOf();
    if (!key) {
      return json(503, { error: 'credentials_unconfigured', message: 'Credential storage is not configured' });
    }
    const ownerId = decision.ownerId ?? 'owner';

    try {
      if (url.pathname === '/api/connections' && request.method === 'GET') {
        const rows = await db
          .prepare('SELECT ' + CONNECTION_COLUMNS + ' FROM myfxbook_credentials WHERE owner_id = ? ORDER BY created_at ASC, id ASC')
          .bind(ownerId)
          .all();
        const connections = (rows?.results ?? []).map((row) => ({
          id: row.id,
          label: row.label,
          email_masked: row.email_masked,
          status: row.status,
          last_attempt_at: row.last_attempt_at ?? null,
          last_error_code: row.last_error_code ?? null
        }));
        return json(200, { connections });
      }

      if (url.pathname === '/api/connections' && request.method === 'POST') {
        let body;
        try {
          body = await request.json();
        } catch {
          return json(400, { error: 'invalid-json', message: 'A JSON body with label, email and password is required' });
        }
        const input = validateConnectionInput(body);
        if (!input.ok) return json(400, { error: 'invalid_' + input.field, message: 'Invalid ' + input.field });

        const id = crypto.randomUUID();
        const sealed = await sealCredential({ ownerId, connectionId: id, email: input.email, password: input.password }, key);
        const stamp = new Date(now).toISOString();
        await db
          .prepare('INSERT INTO myfxbook_credentials (id, owner_id, label, email_masked, credential_ciphertext, credential_version, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
          .bind(id, ownerId, input.label, maskEmail(input.email), sealed, 'v1', 'unverified', stamp, stamp)
          .run();
        return json(201, { id, label: input.label, email_masked: maskEmail(input.email), status: 'unverified' });
      }

      const match = /^\/api\/connections\/([^/]+)$/.exec(url.pathname);
      if (match) {
        if (request.method !== 'DELETE') return json(405, { error: 'method-not-allowed' });
        const id = decodeURIComponent(match[1]);
        const result = await db
          .prepare('DELETE FROM myfxbook_credentials WHERE id = ? AND owner_id = ?')
          .bind(id, ownerId)
          .run();
        const changes = result?.meta?.changes ?? result?.changes ?? 0;
        return changes > 0 ? empty(204) : json(404, { error: 'not-found' });
      }

      return json(405, { error: 'method-not-allowed' });
    } catch {
      return json(500, { error: 'storage-failed', message: 'Credential storage could not be used' });
    }
  }

  if (url.pathname === '/api/accounts/analytics') {
    if (request.method !== 'GET') return json(405, { error: 'method-not-allowed' });
    const analyticsGate = await gate(request, env);
    if (!analyticsGate.ok) return json(analyticsGate.status, { error: analyticsGate.code, message: analyticsGate.message });
    const analyticsDb = dbOf();
    if (!analyticsDb) return json(503, { error: 'storage-unavailable', message: 'Account storage is not bound' });
    try {
      return json(200, await buildAnalyticsReport({ db: analyticsDb, now }));
    } catch {
      return json(500, { error: 'storage-failed', message: 'Account storage could not be read' });
    }
  }

  if (url.pathname !== '/api/accounts') {
    return json(404, { error: 'not-found' });
  }
  if (request.method !== 'GET') return json(405, { error: 'method-not-allowed' });

  const decision = await gate(request, env);
  if (!decision.ok) return json(decision.status, { error: decision.code, message: decision.message });

  const db = dbOf();
  if (!db) return json(503, { error: 'storage-unavailable', message: 'Account storage is not bound' });

  try {
    return json(200, await readSnapshot(db, now));
  } catch {
    return json(500, { error: 'storage-failed', message: 'Account storage could not be read' });
  }
}
