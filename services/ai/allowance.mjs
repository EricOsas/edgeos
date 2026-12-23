/* Read-only, owner-scoped Coarena daily free allowance. Never picks a key for inference. */
const ORIGIN = 'https://coarena.ai';
const MAX_KEYS = 16;
const MICROS = 1_000_000;
const UNAVAILABLE = { status: 'unavailable', dailyRemainingUsd: null };

function readKeys(raw) {
  if (typeof raw !== 'string' || raw.length > 8192) return [];
  try {
    const keys = JSON.parse(raw);
    if (!Array.isArray(keys) || keys.length > MAX_KEYS || !keys.every(key => typeof key === 'string' && /^coa_[a-zA-Z0-9_-]{12,180}$/.test(key))) return [];
    return [...new Set(keys)];
  } catch { return []; }
}

function asMicros(value) {
  if (typeof value === 'string' && /^\d{1,8}(?:\.\d{1,6})?$/.test(value)) value = Number(value);
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 100_000) return null;
  return Math.round(value * MICROS);
}

async function fetchAllowance(key, fetchImpl) {
  async function get(path) {
    const response = await fetchImpl(ORIGIN + path, {
      method: 'GET', redirect: 'error', signal: AbortSignal.timeout(4500),
      headers: { Accept: 'application/json', Authorization: 'Bearer ' + key }
    });
    if (!response.ok) return null;
    return response.json();
  }
  try {
    const [identity, limits] = await Promise.all([get('/api/me'), get('/api/v1/limits')]);
    const id = identity?.user?.id;
    const accountId = typeof id === 'string' && id.trim() ? id : Number.isSafeInteger(id) ? String(id) : '';
    const amount = asMicros(limits?.data?.today?.left_usd);
    return accountId && limits?.data?.plan === 'free' && amount !== null ? { accountId, amount } : null;
  } catch { return null; }
}

export async function readDailyAllowance(env, fetchImpl = globalThis.fetch) {
  const keys = readKeys(env?.COARENA_ALLOWANCE_KEYS);
  if (!keys.length) return UNAVAILABLE;
  const byAccount = new Map();
  // At most six in-flight provider requests and 32 subrequests per owner lookup.
  for (let start = 0; start < keys.length; start += 3) {
    const results = await Promise.all(keys.slice(start, start + 3).map(key => fetchAllowance(key, fetchImpl)));
    for (const row of results) {
      if (!row) return UNAVAILABLE;
      const previous = byAccount.get(row.accountId);
      byAccount.set(row.accountId, previous === undefined ? row.amount : Math.min(previous, row.amount));
    }
  }
  return { status: 'available', dailyRemainingUsd: [...byAccount.values()].reduce((sum, amount) => sum + amount, 0) / MICROS };
}
