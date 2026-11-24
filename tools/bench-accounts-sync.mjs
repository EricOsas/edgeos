/* CPU baseline for one sync run. Node is not the Workers isolate: this measures JS work
   (provider normalization + SQL building), not D1 network time. Run: node tools/bench-accounts-sync.mjs */
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { runSyncOnce } from '../services/accounts/sync.mjs';

const SCHEMA = readFileSync(new URL('../services/accounts/schema.sql', import.meta.url), 'utf8');

function makeDb() {
  const raw = new DatabaseSync(':memory:');
  raw.exec(SCHEMA);
  raw.prepare("INSERT INTO accounts (id,label,created_at,updated_at) VALUES ('a1','Live A','2026-11-20T00:00:00Z','2026-11-20T00:00:00Z')").run();
  raw.prepare("INSERT INTO connections (id,account_id,source_method,created_at,updated_at) VALUES ('c1','a1','ea-publisher','2026-11-20T00:00:00Z','2026-11-20T00:00:00Z')").run();
  return { raw, prepare(sql) { const st = raw.prepare(sql); return { run: (...a) => st.run(...a), all: (...a) => ({ results: st.all(...a) }), first: (...a) => st.get(...a) ?? null }; }, async batch(list) { raw.exec('BEGIN'); try { for (const s of list) raw.prepare(s.sql).run(...s.params); raw.exec('COMMIT'); } catch (e) { raw.exec('ROLLBACK'); throw e; } } };
}

const EUR = Array.from({ length: 6 }, (_, i) => ({ ticket: String(9000 + i), symbol: i % 2 ? 'XAUUSD' : 'EURUSD', side: i % 2 ? 'sell' : 'buy', volume: 0.1, open_price: 1.1, current_price: 1.1005, take_profit: 1.12, unrealized_pl: 0.5, opened_at: '2026-11-24T05:00:00Z' }));
const HIST = Array.from({ length: 10 }, (_, i) => ({ ticket: String(7000 + i), symbol: 'EURUSD', side: 'buy', volume: 0.1, open_price: 1.09, close_price: 1.1, profit: 10, close_at: '2026-11-23T15:00:00Z' }));

const ITERATIONS = 200;
const GROUP = 25;
const db = makeDb();
let n = 0;
const provider = { async read() { const i = n; n += 1; return { ok: true, observation: { observed_at: new Date(Date.UTC(2026, 10, 24) + i * 60000).toISOString(), source_method: 'ea-publisher', balance: 1000, equity: 1002.5, floating_pl: 2.5, currency: 'USD', positions_count: EUR.length, field_coverage: { magic: 'unavailable' } }, positions: EUR.map(p => ({ ...p, ticket: p.ticket + ':' + i })), orders: [], history: HIST.map(h => ({ ...h, ticket: h.ticket + ':' + i })) }; } };

const runs = [];
for (let g = 0; g < ITERATIONS / GROUP; g += 1) {
  const cpu0 = process.cpuUsage();
  const t0 = process.hrtime.bigint();
  for (let i = 0; i < GROUP; i += 1) {
    await runSyncOnce({ db, provider, ownerId: 'o', accountId: 'a1', connectionId: 'c1', sourceMethod: 'ea-publisher', now: Date.now() });
  }
  const cpu = process.cpuUsage(cpu0);
  const wall = Number(process.hrtime.bigint() - t0) / 1e6;
  runs.push({ cpu: (cpu.user + cpu.system) / 1000 / GROUP, wall: wall / GROUP });
}
const pct = (list, p) => list.slice().sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * p))];
const cpu = runs.map(r => r.cpu), wall = runs.map(r => r.wall);
const rows = db.raw.prepare('SELECT SUM(rows_written) AS n, COUNT(*) AS runs FROM sync_runs').get();
console.log(JSON.stringify({
  iterations: ITERATIONS,
  rows_written_total: rows.n,
  rows_per_run: +(rows.n / rows.runs).toFixed(1),
  cpu_ms_per_run: { p50: +pct(cpu, 0.5).toFixed(3), p95: +pct(cpu, 0.95).toFixed(3), max: +Math.max(...cpu).toFixed(3) },
  wall_ms_per_run: { p50: +pct(wall, 0.5).toFixed(3), p95: +pct(wall, 0.95).toFixed(3), max: +Math.max(...wall).toFixed(3) }
}, null, 2));