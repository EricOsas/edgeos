// Workstream B verification: verdict, book analytics, handout export.
// Usage: node logs/verify-analytics.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const EXE = 'C:/Users/Administrator/.cache/puppeteer/chrome/win64-150.0.7871.24/chrome-win64/chrome.exe';
const BASE = 'http://127.0.0.1:8164/';
const outDir = path.resolve(__dirname, 'evidence/analytics-downloads');
const shotDir = path.resolve(__dirname, 'evidence/analytics-shots');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(shotDir, { recursive: true });
const results = { cases: [], downloads: [], fails: [] };
function fail(msg) { results.fails.push(msg); }
let dlPending = 0;
let downloadsRef = [];
function waitDownloads(n, timeout) {
  return new Promise((resolve) => {
    const started = Date.now();
    const tick = () => {
      if (dlPending === 0 && downloadsRef.length >= n) return resolve(true);
      if (Date.now() - started > timeout) return resolve(false);
      setTimeout(tick, 100);
    };
    tick();
  });
}

(async () => {
  const browser = await chromium.launch({ executablePath: EXE, headless: true });
  const profiles = [
    { name: 'desktop-dark', w: 1440, h: 900, theme: 'dark' },
    { name: 'desktop-light', w: 1440, h: 900, theme: 'light' },
    { name: 'phone-dark', w: 390, h: 844, theme: 'dark' },
    { name: 'phone-light', w: 390, h: 844, theme: 'light' }
  ];
  for (const p of profiles) {
    const ctx = await browser.newContext({ viewport: { width: p.w, height: p.h }, serviceWorkers: 'block', ...(p.w === 390 ? { hasTouch: true, isMobile: true } : {}) });
    await ctx.addInitScript((t) => { localStorage.setItem('edgeos:theme', t); localStorage.setItem('edgeos:sidebar:pinned', 'true'); localStorage.setItem('edgeos:timeRange', 'all'); localStorage.removeItem('edgeos:book:sleeves'); }, p.theme);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    // ---- Detail: verdict + export button ----
    await page.goto(BASE + '#detail/NT8/NQ%20Precision%20Bot', { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.querySelectorAll('#detail-verdict-rows tr').length > 0, null, { timeout: 20000 });
    const detail = await page.evaluate(() => {
      const t = (s) => (document.querySelector(s)?.innerText || '').trim();
      const vis = (s) => { const e = document.querySelector(s); return !!e && e.getBoundingClientRect().height > 0 && getComputedStyle(e).display !== 'none'; };
      return {
        badge: t('#detail-verdict-badge'), label: t('#detail-verdict-label'),
        rows: [...document.querySelectorAll('#detail-verdict-rows tr')].map((tr) => tr.innerText.replace(/\s+/g, ' ').trim()),
        exportBtn: vis('#detail-export'), exportText: t('#detail-export'),
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        verdictVisible: vis('#detail-verdict'),
        tabs: document.querySelectorAll('#detail-tabs button').length
      };
    });
    if (detail.badge !== 'INFO') fail(p.name + ': verdict badge ' + detail.badge);
    if (detail.rows.length !== 6) fail(p.name + ': verdict rows ' + detail.rows.length);
    if (!detail.exportBtn) fail(p.name + ': export button hidden');
    if (detail.overflow > 0) fail(p.name + ': detail horizontal overflow ' + detail.overflow);
    if (detail.tabs !== 5) fail(p.name + ': tabs ' + detail.tabs);
    await page.screenshot({ path: path.join(shotDir, p.name + '-detail.png'), fullPage: false });
    // ---- Portfolio: book analytics ----
    await page.goto(BASE + '#portfolio', { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.querySelectorAll('#book-metrics .showcase-metric').length > 0, null, { timeout: 20000 });
    const book = await page.evaluate(() => {
      const t = (s) => (document.querySelector(s)?.innerText || '').trim();
      const vis = (s) => { const e = document.querySelector(s); return !!e && e.getBoundingClientRect().height > 0; };
      return {
        metrics: [...document.querySelectorAll('#book-metrics .showcase-metric')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()),
        allocRows: document.querySelectorAll('#book-alloc-rows tr').length,
        corrRows: document.querySelectorAll('#book-corr-rows tr').length,
        dq: document.querySelectorAll('#book-dq li').length,
        note: t('#book-metrics-note'),
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        canvases: [vis('#book-eq-canvas'), vis('#book-dd-canvas')]
      };
    });
    if (book.metrics.length !== 10) fail(p.name + ': book metrics ' + book.metrics.length);
    if (book.allocRows < 2) fail(p.name + ': alloc rows ' + book.allocRows);
    if (book.corrRows !== book.allocRows) fail(p.name + ': corr rows ' + book.corrRows);
    if (book.dq !== 5) fail(p.name + ': dq rows ' + book.dq);
    if (book.overflow > 0) fail(p.name + ': portfolio horizontal overflow ' + book.overflow);
    if (!book.canvases[0] || !book.canvases[1]) fail(p.name + ': book canvases hidden');
    await page.screenshot({ path: path.join(shotDir, p.name + '-portfolio.png'), fullPage: false });
    results.cases.push({ profile: p.name, detail, book, errors });
    if (errors.length) fail(p.name + ': page errors ' + errors.join('; '));
    await ctx.close();
  }
  // ---- Export test on a single desktop profile (downloads) ----
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block', acceptDownloads: true });
  await ctx.addInitScript(() => { localStorage.setItem('edgeos:theme', 'dark'); localStorage.setItem('edgeos:sidebar:pinned', 'true'); localStorage.setItem('edgeos:timeRange', 'all'); localStorage.removeItem('edgeos:book:sleeves'); });
  const page = await ctx.newPage();
  const downloads = []; downloadsRef = downloads;
  page.on('download', async (d) => {
    const name = d.suggestedFilename();
    dlPending++;
    try { await d.saveAs(path.join(outDir, name)); downloads.push(name); }
    catch (e) { fail('download save failed ' + name + ': ' + String(e.message || e).split('\n')[0]); }
    finally { dlPending--; }
  });
  await page.goto(BASE + '#detail/NT8/NQ%20Precision%20Bot', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.querySelectorAll('#detail-verdict-rows tr').length > 0, null, { timeout: 20000 });
  // Pure payload/export check without downloads
  const pure = await page.evaluate(async () => {
    const A = window.EdgeOSAnalytics;
    const s = (await (await fetch('data/strategies.json')).json()).strategies.find((x) => x.name === 'NQ Precision Bot');
    const t = (await (await fetch('data/strategy-trades.json')).json())['NT8::NQ Precision Bot'];
    const payload = A.buildStrategyPayload(s, t, { generatedUtc: 'test' });
    const out = await A.exportHandout(payload);
    const pdfBytes = new Uint8Array(await out.pdf.arrayBuffer());
    const pdfHead = new TextDecoder().decode(pdfBytes.slice(0, 8));
    const pdfText = new TextDecoder('latin1').decode(pdfBytes);
    return {
      schema: payload.schema, kind: payload.kind,
      pngs: out.pngs.map((b) => b.size), pdfSize: out.pdf.size, pdfHead,
      pdfPages: (pdfText.match(/\/Type \/Page\b/g) || []).length,
      jsonSize: out.json.size,
      base: out.base,
      jsonOk: (() => { try { const j = JSON.parse(JSON.stringify(payload)); return j.schema === payload.schema && j.identity && j.metrics && j.limitations.length > 0; } catch { return false; } })(),
      jsonHas: ['identity', 'verdict', 'metrics', 'equity', 'limitations'].every((k) => k in payload)
    };
  });
  if (pure.schema !== 'edgeos.analytics-handout/1') fail('export schema ' + pure.schema);
  if (pure.pngs.length !== 4 || pure.pngs.some((n) => n < 50000)) fail('strategy png sizes ' + JSON.stringify(pure.pngs));
  if (pure.pdfHead !== '%PDF-1.4') fail('pdf head ' + pure.pdfHead);
  if (pure.pdfPages !== 4) fail('pdf pages ' + pure.pdfPages);
  if (!pure.jsonHas) fail('json missing keys');
  // Real download click
  await page.click('#detail-export');
  await page.waitForFunction(() => /^Export handout$/.test(document.querySelector('#detail-export')?.textContent || '') || /failed/.test(document.querySelector('#detail-export')?.textContent || ''), null, { timeout: 30000 });
  const okStrategy = await waitDownloads(6, 120000);
  if (!okStrategy) fail('strategy download batch incomplete: ' + downloads.length + ' got, pending ' + dlPending);
  results.strategyExport = pure;
  results.strategyDownloads = downloads.slice();
  // Book export
  await page.goto(BASE + '#portfolio', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.querySelectorAll('#book-metrics .showcase-metric').length > 0, null, { timeout: 20000 });
  await page.fill('#book-daily-limit', '5000');
  await page.fill('#book-dd-limit', '50000');
  await page.dispatchEvent('#book-dd-limit', 'change');
  const beforeMc = downloads.length;
  await page.click('#book-mc-run');
  await page.waitForFunction(() => /Complete|failed/.test(document.querySelector('#book-mc-status')?.textContent || ''), null, { timeout: 60000 });
  const mcState = await page.evaluate(() => ({ status: document.querySelector('#book-mc-status')?.textContent || '', rows: document.querySelectorAll('#book-mc-results > div').length, note: document.querySelector('#book-mc-note')?.textContent || '' }));
  if (mcState.rows !== 9) fail('book mc rows ' + mcState.rows);
  await page.screenshot({ path: path.join(shotDir, 'desktop-dark-portfolio-mc.png'), fullPage: false });
  await page.click('#book-export');
  await page.waitForFunction(() => /^Export book handout$/.test(document.querySelector('#book-export')?.textContent || '') || /failed/.test(document.querySelector('#book-export')?.textContent || ''), null, { timeout: 40000 });
  const okBook = await waitDownloads(beforeMc + 6, 120000);
  if (!okBook) fail('book download batch incomplete: ' + (downloads.length - beforeMc) + ' got, pending ' + dlPending);
  results.mcState = mcState;
  results.bookDownloads = downloads.slice(beforeMc);
  results.downloads = downloads;
  await ctx.close();
  await browser.close();
  // Validate downloaded artifacts
  const checks = {};
  for (const name of downloads) {
    const fp = path.join(outDir, name);
    checks[name] = fs.existsSync(fp) ? fs.statSync(fp).size : -1;
    if (!fs.existsSync(fp) || checks[name] <= 0) fail('missing download ' + name);
  }
  results.downloadSizes = checks;
  const pdfNames = downloads.filter((n) => n.endsWith('.pdf'));
  if (pdfNames.length !== 2) fail('pdf count ' + pdfNames.length);
  for (const n of pdfNames) {
    const buf = fs.readFileSync(path.join(outDir, n));
    const head = buf.slice(0, 8).toString('latin1');
    const pages = (buf.toString('latin1').match(/\/Type \/Page\b/g) || []).length;
    if (head !== '%PDF-1.4' || pages !== 4) fail(n + ' head/pages ' + head + '/' + pages);
  }
  const pngNames = downloads.filter((n) => n.endsWith('.png'));
  for (const n of pngNames) {
    const buf = fs.readFileSync(path.join(outDir, n));
    if (buf.readUInt32BE(0) !== 0x89504e47) fail(n + ' not PNG');
  }
  const jsonNames = downloads.filter((n) => n.endsWith('.json'));
  for (const n of jsonNames) {
    const j = JSON.parse(fs.readFileSync(path.join(outDir, n), 'utf8'));
    if (j.schema !== 'edgeos.analytics-handout/1') fail(n + ' schema');
  }
  fs.writeFileSync(path.join(__dirname, 'evidence/analytics-verify.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify({ fails: results.fails, cases: results.cases.map((c) => ({ profile: c.profile, verdict: c.detail.badge, rows: c.detail.rows.length, metrics: c.book.metrics.length, alloc: c.book.allocRows, overflowD: c.detail.overflow, overflowB: c.book.overflow })), strategyExport: results.strategyExport, mc: results.mcState, downloads: results.downloads, sizes: results.downloadSizes }, null, 1));
  process.exit(results.fails.length ? 1 : 0);
})().catch((e) => { console.error('FATAL', e); process.exit(2); });
