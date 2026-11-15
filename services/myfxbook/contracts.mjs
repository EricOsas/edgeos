// Myfxbook → EdgeOS allowlisted account view. No credentials, no raw provider payloads.
export const SCHEMA = 'edgeos-accounts/1';
export const SOURCE_METHODS = ['ea-publisher', 'mt5-native', 'unknown'];
export const ALLOWED_CONNECT_KEYS = ['email', 'password', 'sourceMethod'];
const FORBIDDEN_KEYS = ['masterPassword', 'investorPassword', 'brokerPassword', 'session', 'ownerId', 'accountId'];

export function validateConnect(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Connect payload must be an object');
  for (const key of Object.keys(input)) {
    if (FORBIDDEN_KEYS.includes(key)) throw new Error(`Broker/provider secret field is not accepted: ${key}`);
    if (!ALLOWED_CONNECT_KEYS.includes(key)) throw new Error(`Unexpected connect field: ${key}`);
  }
  const { email, password, sourceMethod = 'ea-publisher' } = input;
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+$/.test(email)) throw new Error('Valid email required');
  if (typeof password !== 'string' || !password) throw new Error('Password required');
  if (!SOURCE_METHODS.includes(sourceMethod)) throw new Error('Unknown source method');
  return { email, password, sourceMethod };
}

export function maskBrokerId(value) {
  const text = value == null ? '' : String(value);
  if (!text) return '••••';
  return text.length <= 4 ? '••••' : `••••${text.slice(-4)}`;
}

const finite = value => typeof value === 'number' && Number.isFinite(value) ? value : null;

// providerLocalText is broker-local and never converted to a guessed UTC instant.
export function normalizeAccountView(account, context = {}) {
  if (!account || typeof account !== 'object') throw new Error('Invalid provider account');
  const id = account.id == null ? null : String(account.id);
  if (!id) throw new Error('Provider account id required');
  return {
    id,
    platform: typeof account.type === 'string' ? account.type : null,
    currency: typeof account.currency === 'string' ? account.currency : null,
    maskedBrokerId: maskBrokerId(account.accountId),
    sourceMethod: SOURCE_METHODS.includes(context.sourceMethod) ? context.sourceMethod : 'unknown',
    sourceMethodProvenance: 'owner-reported',
    expectedPublisherMinutes: Number.isFinite(context.expectedPublisherMinutes) ? context.expectedPublisherMinutes : null,
    balance: finite(account.balance),
    equity: finite(account.equity),
    profit: finite(account.profit),
    demo: account.demo === true,
    providerLastUpdateText: typeof account.lastUpdateDate === 'string' ? account.lastUpdateDate : null,
    brokerTimezone: { status: 'unresolved', zone: null, provenance: null },
    fetchedAtUtc: typeof context.fetchedAtUtc === 'string' ? context.fetchedAtUtc : null,
    lastSuccessfulSyncUtc: null,
    historyCoverage: 'last-50-provider-transactions',
    possibleGap: false,
    attribution: 'Unattributed',
    openTrades: normalizeRows(context.openTrades, 'trade'),
    openOrders: normalizeRows(context.openOrders, 'order'),
    recentHistory: normalizeRows(context.recentHistory, 'history'),
    dailyObservations: normalizeRows(context.dailyObservations, 'daily')
  };
}

function normalizeRows(rows, kind) {
  if (!Array.isArray(rows)) return [];
  return rows.filter(row => row && typeof row === 'object').map(row => ({
    symbol: typeof row.symbol === 'string' ? row.symbol : null,
    action: typeof row.action === 'string' ? row.action : null,
    volume: finite(row.sVolumes ?? row.sSize ?? row.volume),
    price: finite(row.openPrice ?? row.sOpenPrice ?? row.sPrice ?? row.price),
    profit: finite(row.profit),
    magic: finite(row.magic ?? row.magicNumber ?? row.magicId),
    comment: typeof (row.comment ?? row.commentary) === 'string' ? (row.comment ?? row.commentary).trim() : null,
    timeText: typeof row.openTime === 'string' ? row.openTime : (typeof row.time === 'string' ? row.time : null),
    kind
  }));
}

export function buildSnapshot({ state, sourceMethod = 'ea-publisher', accounts = [], message = null, nowUtc }) {
  return {
    schema: SCHEMA,
    generatedAtUtc: nowUtc || new Date().toISOString(),
    state,
    sourceMethod,
    message,
    accounts
  };
}

export function disconnectedSnapshot(reason, nowUtc) {
  return buildSnapshot({ state: 'disconnected', accounts: [], message: reason, nowUtc });
}
