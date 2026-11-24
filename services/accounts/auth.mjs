/**
 * Owner gate for the accounts API.
 *
 * The final authentication method is deliberately not implemented: the owner has not chosen
 * between a passphrase session and GitHub OAuth. What exists here is the boundary every
 * accounts route goes through, and it fails closed. Adding a real verifier means replacing
 * the body of ownerGate; no route changes.
 */

export const AUTH_MODES = ['deny', 'passphrase', 'github'];

export function authMode(env) {
  const raw = String(env?.ACCOUNTS_AUTH_MODE ?? 'deny').trim().toLowerCase();
  return AUTH_MODES.includes(raw) ? raw : 'deny';
}

export async function ownerGate(request, env) {
  const mode = authMode(env);
  if (mode === 'deny') {
    return { ok: false, status: 401, code: 'unauthenticated', message: 'Owner session required' };
  }
  return {
    ok: false,
    status: 501,
    code: 'auth-not-selected',
    message: 'Authentication mode is selected but not implemented yet'
  };
}
