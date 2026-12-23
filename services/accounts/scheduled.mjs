/* Scheduled accounts sync orchestration.
   Unarmed by default: nothing runs unless ACCOUNTS_SYNC_ENABLED is exactly 'true'.
   Credentials are passed to the provider only and never logged. Logs carry counts and
   sanitized error codes, never messages, addresses or connection data. */

import { credentialKey, openCredential } from './credentials.mjs';
import { createMyfxbookProvider } from './providers/myfxbook.mjs';
import { runScheduledSync } from './sync.mjs';

const PREFIX = '[accounts-scheduled]';
const CODE = /^[a-z][a-z0-9-]{0,31}$/;

export function scheduledSyncEnabled(env) {
  return env?.ACCOUNTS_SYNC_ENABLED === 'true';
}

export function failureCode(error) {
  const raw = typeof error === 'string' ? error : error?.code;
  return typeof raw === 'string' && CODE.test(raw) ? raw : 'failed';
}

export function logScheduledFailure(logger, error) {
  const target = logger ?? console;
  const code = failureCode(error);
  if (typeof target?.warn === 'function') target.warn(PREFIX + ' failed', { code });
  else if (typeof target?.log === 'function') target.log(PREFIX + ' failed', { code });
}

function emptySummary(enabled, extra = {}) {
  return { enabled, connections: 0, ok: 0, skipped: 0, deferred: 0, failed: 0, stale: 0, results: [], ...extra };
}

/* A repeated window is a success, not staleness: undo the generic skipped -> stale mark. */
async function reconcileSkips(db, results) {
  for (const result of results) {
    if (result.outcome === 'skipped') {
      await db.prepare("UPDATE connections SET status = 'active' WHERE id = ? AND status = 'stale'").bind(result.connectionId).run();
    }
  }
}

/* Stale is explicit: a failed pass over a connection that already holds data. */
async function staleCount(db, results) {
  const ids = results.map(result => result.connectionId);
  if (ids.length === 0) return 0;
  const marks = ids.map(() => '?').join(',');
  const rows = await db.prepare(`SELECT COUNT(*) AS n FROM connections WHERE status = 'stale' AND id IN (${marks})`).bind(...ids).all();
  const n = rows?.results?.[0]?.n;
  return Number.isInteger(n) ? n : 0;
}

function scopedReader(db, env, providerFactory, now) {
  let key;
  return {
    async read(scope, options) {
      if (!scope.credentialId) return { ok: false, code: 'credentials-missing' };
      // Recheck the exact connection binding on every attempt, including retries.
      const row = await db.prepare(`SELECT k.id, k.owner_id, k.credential_ciphertext
        FROM connections c JOIN myfxbook_credentials k ON k.id = c.credential_id
        WHERE c.id = ? AND c.credential_id = ? AND c.status != 'retired'
          AND k.owner_id = ? AND k.status != 'retired'`)
        .bind(scope.connectionId, scope.credentialId, 'owner').first();
      if (!row) return { ok: false, code: 'credentials-missing' };
      key ??= credentialKey(env);
      const secretKey = await key;
      if (!secretKey) return { ok: false, code: 'credentials-unconfigured' };
      const credentials = await openCredential(row.credential_ciphertext, { ownerId: row.owner_id, connectionId: row.id }, secretKey);
      if (!credentials) return { ok: false, code: 'credentials-unreadable' };
      const reader = await providerFactory({ credentials, now: () => now });
      return reader.read(scope, options);
    }
  };
}

export async function runScheduledExport({ env, now = Date.now(), provider, providerFactory = createMyfxbookProvider, logger = console, sleep, budget, limit } = {}) {
  if (!scheduledSyncEnabled(env)) return undefined;

  const db = env?.ACCOUNTS_DB;
  if (!db) {
    logScheduledFailure(logger, 'storage-unavailable');
    return emptySummary(true, { error: 'storage-unavailable' });
  }

  const reader = provider ?? scopedReader(db, env, providerFactory, now);

  try {
    const pass = await runScheduledSync({ db, provider: reader, now, budget, limit, sleep });
    await reconcileSkips(db, pass.results);
    const stale = await staleCount(db, pass.results);
    if (pass.failed > 0 || pass.deferred > 0 || stale > 0) {
      logger?.warn?.(PREFIX + ' pass incomplete', { failed: pass.failed, deferred: pass.deferred, stale });
    }
    return { enabled: true, ...pass, stale };
  } catch (error) {
    logScheduledFailure(logger, error);
    return emptySummary(true, { error: failureCode(error) });
  }
}
