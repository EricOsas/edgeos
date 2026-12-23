// Encrypted Myfxbook site credentials for the Accounts feature.
//
// The sealed value never leaves the Worker: responses carry a masked email only.
// A missing or malformed key disables every credential route instead of falling
// back to plaintext storage, so an unconfigured deployment cannot silently leak.

const VERSION = 'v1';
const KEY_BYTES = 32;
const IV_BYTES = 12;
const MAX_LABEL = 64;
const MAX_EMAIL = 254;
const MAX_PASSWORD = 512;

function b64url(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function unb64url(text) {
  if (typeof text !== 'string' || !/^[A-Za-z0-9_-]*$/.test(text)) return null;
  const padded = text.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (text.length % 4)) % 4);
  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

export function credentialKeyBytes(env) {
  const raw = env?.ACCOUNTS_CREDENTIAL_KEY;
  if (typeof raw !== 'string' || raw.length === 0) return null;
  const bytes = unb64url(raw.trim());
  if (!bytes || bytes.length !== KEY_BYTES) return null;
  return bytes;
}

export async function credentialKey(env) {
  const bytes = credentialKeyBytes(env);
  if (!bytes) return null;
  return crypto.subtle.importKey('raw', bytes, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

export function validateConnectionLabel(value) {
  const label = typeof value === 'string' ? value.trim() : '';
  return label.length > 0 && label.length <= MAX_LABEL ? label : null;
}

export function validateConnectionInput(body) {
  const label = validateConnectionLabel(body?.label);
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (label === null) return { ok: false, field: 'label' };
  if (email.length === 0 || email.length > MAX_EMAIL || !email.includes('@')) return { ok: false, field: 'email' };
  if (password.length === 0 || password.length > MAX_PASSWORD) return { ok: false, field: 'password' };
  return { ok: true, label, email, password };
}

export function maskEmail(email) {
  if (typeof email !== 'string') return '***';
  const at = email.lastIndexOf('@');
  if (at <= 0 || at === email.length - 1) return '***';
  const local = [...email.slice(0, at)];
  const tail = local.length >= 6 ? 2 : local.length >= 3 ? 1 : 0;
  const head = Math.min(local.length - tail - 1, local.length >= 6 ? 3 : local.length >= 4 ? 2 : 1);
  return local.slice(0, head).join('') + '***' + (tail ? local.slice(-tail).join('') : '') + email.slice(at);
}

export async function sealCredential({ ownerId, connectionId, email, password }, key) {
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const plaintext = new TextEncoder().encode(JSON.stringify({ email, password }));
  const aad = new TextEncoder().encode(ownerId + ':' + connectionId);
  const sealed = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: aad }, key, plaintext);
  return VERSION + '.' + b64url(iv) + '.' + b64url(new Uint8Array(sealed));
}

export async function openCredential(value, { ownerId, connectionId }, key) {
  if (typeof value !== 'string') return null;
  const parts = value.split('.');
  if (parts.length !== 3 || parts[0] !== VERSION) return null;
  const iv = unb64url(parts[1]);
  const body = unb64url(parts[2]);
  if (!iv || iv.length !== IV_BYTES || !body) return null;
  const aad = new TextEncoder().encode(ownerId + ':' + connectionId);
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv, additionalData: aad }, key, body);
    const parsed = JSON.parse(new TextDecoder().decode(plain));
    if (typeof parsed?.email !== 'string' || typeof parsed?.password !== 'string') return null;
    return { email: parsed.email, password: parsed.password };
  } catch {
    return null;
  }
}
