import { authMode, ownerGate, startSession, clearSessionCookie } from './auth.mjs';
import { readAccount, readSnapshot } from './store.mjs';
import { credentialKey, maskEmail, openCredential, sealCredential, validateConnectionInput, validateConnectionLabel } from './credentials.mjs';
import { buildAnalyticsReport } from './report.mjs';
import { normalizeCode, syncCredential } from './link.mjs';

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
// Only the authenticated owner listing re-derives legacy one-letter masks, with a bounded decryption budget.
const MAX_LEGACY_MASKS = 8;

export async function handleAccountsRequest(request, env, deps = {}) {
  const url = new URL(request.url);
  if (!owns(url.pathname)) return null;

  const gate = deps.gate ?? ownerGate;
  const dbOf = () => deps.db ?? env?.ACCOUNTS_DB;
  const keyOf = deps.credentialKey ?? (() => credentialKey(env));
  const now = deps.now ?? Date.now();
  const crossSite = (() => {
    const origin = request.headers.get('Origin');
    if (!origin) return false;
    try { return new URL(origin).origin !== url.origin; } catch { return false; }
  })();

  if (url.pathname === '/api/accounts/health') {
    if (request.method !== 'GET') return json(405, { error: 'method-not-allowed' });
    return json(200, { ok: true, configured: Boolean(dbOf()), auth: authMode(env), schema: 1 });
  }

  if (url.pathname === '/api/session') {
    if (request.method === 'DELETE') {
      return json(200, { ok: true }, { 'Set-Cookie': clearSessionCookie(url, crossSite) });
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
    const started = await startSession(body?.passphrase, env, url, now, crossSite);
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
          .prepare('SELECT ' + CONNECTION_COLUMNS + ', credential_ciphertext FROM myfxbook_credentials WHERE owner_id = ? ORDER BY created_at ASC, id ASC')
          .bind(ownerId)
          .all();
        let budget = MAX_LEGACY_MASKS;
        const connections = await Promise.all((rows?.results ?? []).map(async (row) => {
          let email_masked = row.email_masked;
          if (budget > 0 && /^.\*{3}@/u.test(email_masked)) {
            budget--;
            const opened = await openCredential(row.credential_ciphertext, { ownerId, connectionId: row.id }, key);
            if (opened) email_masked = maskEmail(opened.email);
          }
          return {
            id: row.id,
            label: row.label,
            email_masked,
            status: row.status,
            last_attempt_at: row.last_attempt_at ?? null,
            last_error_code: row.last_error_code ?? null
          };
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
        const id = decodeURIComponent(match[1]);
        if (request.method === 'PATCH') {
          let body;
          try {
            body = await request.json();
          } catch {
            return json(400, { error: 'invalid-json', message: 'A JSON body with a label is required' });
          }
          const label = validateConnectionLabel(body?.label);
          if (label === null) return json(400, { error: 'invalid_label', message: 'Invalid label' });
          const result = await db
            .prepare('UPDATE myfxbook_credentials SET label = ?, updated_at = ? WHERE id = ? AND owner_id = ?')
            .bind(label, new Date(now).toISOString(), id, ownerId)
            .run();
          const changes = result?.meta?.changes ?? result?.changes ?? 0;
          return changes > 0 ? json(200, { id, label }) : json(404, { error: 'not-found' });
        }
        if (request.method !== 'DELETE') return json(405, { error: 'method-not-allowed' });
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

  if (url.pathname === '/api/accounts/opening-balances') {
    const obGate = await gate(request, env);
    if (!obGate.ok) return json(obGate.status, { error: obGate.code, message: obGate.message });
    const obDb = dbOf();
    if (!obDb) return json(503, { error: 'storage-unavailable', message: 'Account storage is not bound' });

    if (request.method === 'GET') {
      try {
        const rows = await obDb.prepare('SELECT connection_id, amount, currency, effective_at, source, updated_at FROM connection_opening_balances ORDER BY connection_id ASC').all();
        return json(200, { opening_balances: rows?.results ?? [] });
      } catch {
        return json(500, { error: 'storage-failed', message: 'Opening balances could not be read' });
      }
    }

    if (request.method !== 'POST') return json(405, { error: 'method-not-allowed' });
    let body;
    try {
      body = await request.json();
    } catch {
      return json(400, { error: 'invalid-json', message: 'A JSON body with connection_id, amount and effective_at is required' });
    }
    const connectionId = typeof body?.connection_id === 'string' ? body.connection_id.trim() : '';
    const amount = Number(body?.amount);
    const effectiveAt = typeof body?.effective_at === 'string' ? body.effective_at.trim() : '';
    const currency = typeof body?.currency === 'string' && body.currency.trim() ? body.currency.trim().toUpperCase() : null;
    if (!connectionId) return json(400, { error: 'invalid_connection_id', message: 'Invalid connection_id' });
    if (!Number.isFinite(amount)) return json(400, { error: 'invalid_amount', message: 'Invalid amount' });
    if (!/^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)?$/.test(effectiveAt)) {
      return json(400, { error: 'invalid_effective_at', message: 'Invalid effective_at' });
    }
    if (currency !== null && !/^[A-Z]{3}$/.test(currency)) return json(400, { error: 'invalid_currency', message: 'Invalid currency' });
    const stamp = new Date(now).toISOString();
    try {
      await obDb.prepare('INSERT INTO connection_opening_balances (connection_id, amount, currency, effective_at, source, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(connection_id) DO UPDATE SET amount = excluded.amount, currency = excluded.currency, effective_at = excluded.effective_at, source = excluded.source, updated_at = excluded.updated_at')
        .bind(connectionId, amount, currency, effectiveAt, 'owner-provided', stamp, stamp)
        .run();
      return json(201, { connection_id: connectionId, amount, currency, effective_at: effectiveAt, source: 'owner-provided' });
    } catch {
      return json(400, { error: 'unknown_connection', message: 'No such connection, or the balance could not be stored' });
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

  if (url.pathname === '/api/accounts/sync') {
    if (request.method !== 'POST') return json(405, { error: 'method-not-allowed' });
    const syncGate = await gate(request, env);
    if (!syncGate.ok) return json(syncGate.status, { error: syncGate.code, message: syncGate.message });
    const syncDb = dbOf();
    if (!syncDb) return json(503, { error: 'storage-unavailable', message: 'Account storage is not bound' });
    const syncKey = await keyOf();
    if (!syncKey) {
      return json(503, { error: 'credentials_unconfigured', message: 'Credential storage is not configured' });
    }
    const syncOwner = syncGate.ownerId ?? 'owner';

    let body = {};
    const raw = await request.text();
    if (raw && raw.trim()) {
      try {
        body = JSON.parse(raw);
      } catch {
        return json(400, { error: 'invalid-json', message: 'A JSON body with an optional connection_id is required' });
      }
    }
    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
      return json(400, { error: 'invalid-json', message: 'A JSON body with an optional connection_id is required' });
    }
    const requested = body.connection_id;
    if (requested !== undefined && (typeof requested !== 'string' || !requested.trim())) {
      return json(400, { error: 'invalid_connection_id', message: 'Invalid connection_id' });
    }
    const connectionId = typeof requested === 'string' ? requested.trim() : null;
    const options = {
      db: syncDb,
      env,
      now,
      ownerId: syncOwner,
      key: syncKey,
      providerFactory: deps.providerFactory,
      budget: deps.budget,
      sleep: deps.sleep
    };

    if (connectionId) {
      try {
        return json(200, await syncCredential({ ...options, credentialId: connectionId }));
      } catch (error) {
        const code = normalizeCode(error?.code);
        if (code === 'not-found') return json(404, { error: 'not-found', message: 'No such connection' });
        if (code === 'credentials_unconfigured') {
          return json(503, { error: 'credentials_unconfigured', message: 'Credential storage is not configured' });
        }
        if (code === 'storage-unavailable') {
          return json(503, { error: 'storage-unavailable', message: 'Account storage is not bound' });
        }
        return json(500, { error: 'storage-failed', message: 'Account sync could not run' });
      }
    }

    let ids;
    try {
      const listed = await syncDb
        .prepare('SELECT id FROM myfxbook_credentials WHERE owner_id = ? ORDER BY created_at ASC, id ASC')
        .bind(syncOwner)
        .all();
      ids = (listed?.results ?? []).map((row) => row.id).filter((id) => typeof id === 'string' && id);
    } catch {
      return json(500, { error: 'storage-failed', message: 'Credential storage could not be read' });
    }

    const totals = { linked: 0, discovered: 0, synced: 0, failed: 0, error_codes: [] };
    for (const id of ids) {
      try {
        const part = await syncCredential({ ...options, credentialId: id });
        totals.linked += part.linked;
        totals.discovered += part.discovered;
        totals.synced += part.synced;
        totals.failed += part.failed;
        for (const code of part.error_codes) {
          if (!totals.error_codes.includes(code)) totals.error_codes.push(code);
        }
      } catch (error) {
        totals.failed += 1;
        const code = normalizeCode(error?.code);
        if (!totals.error_codes.includes(code)) totals.error_codes.push(code);
      }
    }
    return json(200, totals);
  }

  const accountMatch = /^\/api\/accounts\/([^/]+)$/.exec(url.pathname);
  if (accountMatch) {
    if (request.method !== 'GET') return json(405, { error: 'method-not-allowed' });
    const decision = await gate(request, env);
    if (!decision.ok) return json(decision.status, { error: decision.code, message: decision.message });
    const db = dbOf();
    if (!db) return json(503, { error: 'storage-unavailable', message: 'Account storage is not bound' });
    let id = '';
    try { id = decodeURIComponent(accountMatch[1]); } catch { return json(400, { error: 'invalid-account-id' }); }
    if (!id) return json(400, { error: 'invalid-account-id' });
    try {
      const account = await readAccount(db, id, now);
      if (!account) return json(404, { error: 'not-found', message: 'No such account' });
      return json(200, account);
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
