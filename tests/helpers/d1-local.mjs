import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';

// Synthetic in-memory SQL adapter for tests; no production database or account file.
export function localD1(schemaPath) {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys=ON');
  db.exec(fs.readFileSync(schemaPath, 'utf8'));
  let calls = 0, batches = Promise.resolve();
  const prepare = sql => {
    let values = [];
    const statement = {
      bind(...params) { values = params; return statement; },
      async first(column) { calls++; const row = db.prepare(sql).get(...values); return row ? (column ? row[column] : row) : null; },
      async all() { calls++; return { results: db.prepare(sql).all(...values), success: true }; },
      async run() { calls++; const r = db.prepare(sql).run(...values); return { success: true, meta: { changes: Number(r.changes) } }; }
    };
    return statement;
  };
  return { prepare, async batch(statements) {
    // D1 serializes complete transactions, not concurrent BEGINs on one connection.
    const current = batches.then(async () => {
      db.exec('BEGIN');
      try { const result = []; for (const s of statements) result.push(await s.run()); db.exec('COMMIT'); return result; }
      catch (error) { db.exec('ROLLBACK'); throw error; }
    });
    batches = current.catch(() => {});
    return current;
  }, get calls() { return calls; }, raw: db, close() { db.close(); } };
}
