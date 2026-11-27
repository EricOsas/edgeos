/**
 * Owner gate for the accounts API.
 *
 * Mode `passphrase`: the owner posts a passphrase once and receives an HMAC-signed, HttpOnly
 * cookie. No password is stored in the browser, no broker credential is involved, and the gate
 * still fails closed when the mode or its secrets are missing.
 */

export const AUTH_MODES = ['deny', 'passphrase', 'github'];
export const SESSION_COOKIE = 'edgeos_accounts_session';
export const SESSION_SECONDS = 7 * 24 * 60 * 60;

export function authMode(env) {
  const raw = String(env?.ACCOUNTS_AUTH_MODE ?? 'deny').trim().toLowerCase();
  return AUTH_MODES.includes(raw) ? raw : 'deny';
}

export function authConfigured(env) {
  return Boolean(env?.ACCOUNTS_PASSPHRASE && env?.ACCOUNTS_SESSION_SECRET);
}

const encoder = new TextEncoder();

function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return toHex(new Uint8Array(signature));
}

async function digest(value) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(String(value))));
}

/* Constant-time comparison so a wrong passphrase leaks nothing but its own failure. */
function equalBytes(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) diff |= a[index] ^ b[index];
  return diff === 0;
}

function cookieSecure(url) {
  return !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname);
}

function readCookie(request, name) {
  const header = request.headers.get('cookie') || '';
  for (const part of header.split(';')) {
    const trimmed = part.trim();
    const index = trimmed.indexOf('=');
    if (index > 0 && trimmed.slice(0, index) === name) return trimmed.slice(index + 1);
  }
  return null;
}

export async function startSession(passphrase, env, url, now = Date.now(), crossSite = false) {
  if (!authConfigured(env)) {
    return { ok: false, status: 501, code: 'auth-not-configured', message: 'Owner passphrase is not configured' };
  }
  const given = await digest(passphrase ?? '');
  const expected = await digest(env.ACCOUNTS_PASSPHRASE);
  if (!equalBytes(given, expected)) {
    return { ok: false, status: 401, code: 'invalid-passphrase', message: 'Passphrase rejected' };
  }
  const exp = Math.floor(now / 1000) + SESSION_SECONDS;
  const signature = await hmacHex(env.ACCOUNTS_SESSION_SECRET, 'v1:' + exp);
  const parts = [
    SESSION_COOKIE + '=' + exp + '.' + signature,
    'Path=/',
    'HttpOnly',
    'SameSite=' + (crossSite && cookieSecure(url) ? 'None' : 'Lax'),
    'Max-Age=' + SESSION_SECONDS
  ];
  if (cookieSecure(url)) {
    parts.push('Secure');
    if (crossSite) parts.push('Partitioned');
  }
  return { ok: true, expiresAt: new Date(exp * 1000).toISOString(), cookie: parts.join('; ') };
}

export function clearSessionCookie(url, crossSite = false) {
  const parts = [SESSION_COOKIE + '=', 'Path=/', 'HttpOnly', 'SameSite=' + (crossSite && url && cookieSecure(url) ? 'None' : 'Lax'), 'Max-Age=0'];
  if (url && cookieSecure(url)) {
    parts.push('Secure');
    if (crossSite) parts.push('Partitioned');
  }
  return parts.join('; ');
}

export async function ownerGate(request, env, now = Date.now()) {
  const mode = authMode(env);
  if (mode === 'deny') {
    return { ok: false, status: 401, code: 'unauthenticated', message: 'Owner session required' };
  }
  if (mode !== 'passphrase') {
    return { ok: false, status: 501, code: 'auth-not-selected', message: 'Selected authentication method is not implemented' };
  }
  if (!authConfigured(env)) {
    return { ok: false, status: 401, code: 'unauthenticated', message: 'Owner session required' };
  }
  const raw = readCookie(request, SESSION_COOKIE);
  if (!raw) return { ok: false, status: 401, code: 'unauthenticated', message: 'Owner session required' };
  const separator = raw.indexOf('.');
  if (separator <= 0) return { ok: false, status: 401, code: 'invalid-session', message: 'Owner session invalid' };
  const expText = raw.slice(0, separator);
  const signature = raw.slice(separator + 1).toLowerCase();
  const exp = Number(expText);
  if (!Number.isFinite(exp)) return { ok: false, status: 401, code: 'invalid-session', message: 'Owner session invalid' };
  if (exp * 1000 <= now) return { ok: false, status: 401, code: 'session-expired', message: 'Owner session expired' };
  const expected = await hmacHex(env.ACCOUNTS_SESSION_SECRET, 'v1:' + expText);
  if (!equalBytes(encoder.encode(signature), encoder.encode(expected))) {
    return { ok: false, status: 401, code: 'invalid-session', message: 'Owner session invalid' };
  }
  return { ok: true, ownerId: 'owner' };
}
