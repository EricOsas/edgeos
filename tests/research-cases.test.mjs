import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const source = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
function model() {
  const start = source.indexOf('  function normalizeResearchCases(');
  assert(start >= 0, 'Research case model exists');
  const end = source.indexOf('  const RESEARCH_STORE_KEY', start);
  return vm.runInNewContext(source.slice(start, end) + '\n({normalizeResearchCases, researchEvidenceRows, researchRisk, researchSequenceStress})');
}
test('Research AI prompt is bound to chat result identity, with allowlisted evidence only', () => {
  const start = source.indexOf('  function researchChatPrompt('), end = source.indexOf('  function ensureChatSession(', start);
  assert(start >= 0, 'Research AI prompt builder exists');
  const cases = [{ ...caseData(), strategyKey: 'MT5::Sigma ORB' }];
  const prompt = vm.runInNewContext(source.slice(start, end) + '\nresearchChatPrompt', { researchCases: cases, researchStrategy: key => ({ name: key, instrument: 'NQ', first_date: '2020-01-01', last_date: '2026-01-01', source_file: 'Analyzer.csv', total_net_pnl_usd: 123.45, closed_trades: 5, daily_profit_factor: 1.2345, quality: { profit_semantics: 'Net includes commission', timezone: 'As exported', credentials: 'never send' }, privateSource: 'never send' }) });
  const result = prompt({ researchCaseId: 'case-1', strategyKey: 'NT8::Sigma ORB', resultId: 'result-1' }, 'Review this evidence');
  assert(result.includes('NT8::Sigma ORB'));
  assert(!result.includes('MT5::Sigma ORB'));
  assert(result.includes('Reject if costs remove edge'));
  assert(result.includes('Analyzer.csv'));
  assert(result.includes('123.45') && result.includes('1.2345'));
  assert(result.includes('daily profit factor (not trade PF)'));
  assert(!result.includes('never send'));
  assert.equal(prompt({}, 'Unlinked request'), 'Unlinked request');
});
test('Trade-close drawdown episodes reconcile, preserve timestamps and retain unrecovered periods', () => {
  const rows = [10, -4, -8, 3, 10, -2].map((net_pnl, index) => ({ net_pnl, exit_timestamp: 'export-' + index }));
  const snapshot = JSON.stringify(rows), risk = model().researchRisk(rows);
  assert.equal(risk.net, 9); assert.equal(risk.maxDrawdown, 12); assert.equal(risk.longestLosingRun, 2);
  assert.deepEqual(Array.from(risk.equity), [0, 10, 6, -2, 1, 11, 9]);
  assert.equal(risk.episodes[0].peak, 'export-0'); assert.equal(risk.episodes[0].trough, 'export-2'); assert.equal(risk.episodes[0].recovery, 'export-4');
  assert.equal(risk.episodes[0].recoveryTrades, 4); assert.equal(risk.episodes[1].recovery, null);
  assert.equal(JSON.stringify(rows), snapshot);
  const firstLoss = model().researchRisk([{ net_pnl: -4, exit_timestamp: 'first' }]);
  assert.equal(firstLoss.maxDrawdown, 4); assert.equal(firstLoss.episodes[0].peak, 'Initial baseline');
  assert.throws(() => model().researchRisk([{ net_pnl: NaN }]));
});
test('Seeded Monte Carlo shuffles preserve every trade/cost and final P&L, without historical-performance claims', () => {
  const rows = [10, -4, -8, 3, 10, -2].map(net_pnl => ({ net_pnl })), before = JSON.stringify(rows);
  const api = model(), a = api.researchSequenceStress(rows, 64, 41729), b = api.researchSequenceStress(rows, 64, 41729);
  assert.equal(JSON.stringify(a), JSON.stringify(b)); assert.equal(a.paths, 64); assert.equal(a.finalNet, 9);
  assert.equal(a.drawdowns.length, 64); assert(a.drawdowns.every(x => x >= 8 && x <= 14));
  assert(a.p05 <= a.median && a.median <= a.p95 && a.p95 <= a.worst);
  assert.equal(JSON.stringify(rows), before);
  assert.throws(() => api.researchSequenceStress([], 64, 1));
  assert.throws(() => api.researchSequenceStress(rows, 10001, 1));
  assert.throws(() => api.researchSequenceStress(rows, 64, NaN));
});

const record = (key = 'NT8::Sigma ORB') => ({ id: 'result-1', strategyKey: key, recordedAt: 1 });
const caseData = () => ({ id: 'case-1', title: 'Opening range thesis', thesis: 'Continuation', criterion: 'Reject if costs remove edge', strategyKey: 'NT8::Sigma ORB', updatedAt: 2, results: [record()] });

test('Research saves allowlisted metadata/references only and does not couple draft to result', () => {
  const api = model(), original = caseData();
  original.strategyKey = 'MT5::Sigma ORB';
  const saved = api.normalizeResearchCases([{ ...original, credentials: 'never store', rows: [{ net_pnl: 4 }] }]);
  assert.equal(saved[0].strategyKey, 'MT5::Sigma ORB');
  assert.equal(saved[0].results[0].strategyKey, 'NT8::Sigma ORB');
  assert.equal(saved[0].credentials, undefined);
  assert.equal(saved[0].rows, undefined);
  assert.equal(original.results[0].strategyKey, 'NT8::Sigma ORB');
});

test('Research refuses corrupt, duplicate or unsupported state rather than silently replacing it', () => {
  const api = model();
  for (const input of [null, [caseData(), caseData()], [{ ...caseData(), thesis: null }], [{ ...caseData(), results: [{ id: 'r', strategyKey: 'Sigma', recordedAt: 1 }] }]]) {
    assert.throws(() => api.normalizeResearchCases(input));
  }
});

test('Evidence matches exact implementation/variant, sorts a copy and keeps raw timestamps/values', () => {
  const api = model();
  const rows = [
    { entry_timestamp: '2020-01-02 10:00:00', exit_timestamp: '2020-01-02 11:00:00', instrument: 'NQ DEC26', side: 'LONG', quantity: 1, net_pnl: -174.36 },
    { entry_timestamp: '2020-01-01 10:00:00', exit_timestamp: '2020-01-01 11:00:00', instrument: 'NQ DEC26', side: 'LONG', quantity: 1, net_pnl: 13.123456 }
  ];
  const data = { 'NT8::Sigma ORB': { platform: 'NT8', strategy: 'Sigma ORB', available: true, rows } };
  const result = api.researchEvidenceRows('NT8::Sigma ORB', data);
  assert.equal(result[0].net_pnl, 13.123456);
  assert.equal(result[0].exit_timestamp, rows[1].exit_timestamp);
  assert.equal(rows[0].net_pnl, -174.36);
  assert.equal(api.researchEvidenceRows('MT5::Sigma ORB', data), null);
  assert.equal(api.researchEvidenceRows('MT5::Gold X9 (Low)', data), null);
  data['NT8::Sigma ORB'].platform = 'MT5';
  assert.throws(() => api.researchEvidenceRows('NT8::Sigma ORB', data));
});

test('Unavailable deal cashflows never become completed trades or a zero result', () => {
  const api = model();
  assert.equal(api.researchEvidenceRows('MT5::Tokyo Coil', { 'MT5::Tokyo Coil': { platform: 'MT5', strategy: 'Tokyo Coil', available: false, rows: [], daily_activity: [{ net_pnl: 20 }] } }), null);
  assert.throws(() => api.researchEvidenceRows('NT8::Sigma ORB', { 'NT8::Sigma ORB': { platform: 'NT8', strategy: 'Sigma ORB', available: true, rows: [{ net_pnl: null }] } }));
});

test('Chat migration retains old messages and new context including linked drafts', () => {
  const start = source.indexOf('  function normalizeChatMessages('), end = source.indexOf('  function activeChatSession(', start);
  const normalize = vm.runInNewContext(source.slice(start, end) + '\nnormalizeChatSessions', { CHAT_MAX_MESSAGES: 80, CHAT_MAX_SESSIONS: 30 });
  const messages = [{ role: 'user', text: '<original>' }, { role: 'assistant', text: 'Original reply' }];
  const sessions = normalize([{ id: 'old', title: 'Original', updatedAt: 1, messages }, { id: 'linked', title: 'Linked', updatedAt: 2, messages: [], researchCaseId: 'case-1', strategyKey: 'NT8::Sigma ORB', resultId: 'result-1' }]);
  assert.equal(sessions.length, 2);
  assert.equal(sessions[0].researchCaseId, 'case-1');
  assert.equal(sessions[0].strategyKey, 'NT8::Sigma ORB');
  assert.equal(JSON.stringify(sessions[1].messages), JSON.stringify(messages));
});
