import { authMode, ownerGate } from './auth.mjs';
import { readSnapshot } from './store.mjs';

const HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store, no-cache, must-revalidate',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer'
};

function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: HEADERS });
}

function owns(pathname) {
  return pathname === '/api/accounts' || pathname.startsWith('/api/accounts/') || pathname === '/api/session';
}

export async function handleAccountsRequest(request, env, deps = {}) {
  const url = new URL(request.url);
  if (!owns(url.pathname)) return null;

  const gate = deps.gate ?? ownerGate;
  const dbOf = () => deps.db ?? env?.ACCOUNTS_DB;
  const now = deps.now ?? Date.now();

  if (url.pathname === '/api/accounts/health') {
    if (request.method !== 'GET') return json(405, { error: 'method-not-allowed' });
    return json(200, { ok: true, configured: Boolean(dbOf()), auth: authMode(env), schema: 1 });
  }

  if (url.pathname === '/api/session') {
    if (request.method !== 'POST') return json(405, { error: 'method-not-allowed' });
    if (authMode(env) === 'deny') {
      return json(501, { error: 'auth-not-selected', message: 'Owner authentication is not configured' });
    }
    return json(501, { error: 'auth-not-implemented', message: 'Selected authentication method is not implemented' });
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
