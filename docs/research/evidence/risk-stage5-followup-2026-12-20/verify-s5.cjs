// Stage 5 Risk tab verification. Usage: node logs/verify-s5.cjs <chromeExe> <label> [baseUrl]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const SIGMA = '#detail/NT8/Sigma%20ORB';
const OPENDRIVE = '#detail/NT8/Open%20Drive';
const MT5NQ = '#detail/MT5/NQ%20Precision%20Bot';

(async () => {
  const [exe, label, baseUrl = 'http://127.0.0.1:8163/'] = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: exe, headless: true });
  const major = Number(String(browser.version()).split('.')[0]);
  const fails = [];
  const results = { label, version: browser.version(), cases: [], fails };
  const shotDir = path.resolve(__dirname, 'shots');
  fs.mkdirSync(shotDir, { recursive: true });
  const shot = async (page, name) => { try { await page.screenshot({ path: path.join(shotDir, name + '-' + label + '.png'), fullPage: true }); } catch (e) { results['shotError:' + name] = String(e.message).slice(0, 120); } };

  const open = async (page, hash) => {
    await page.goto(new URL(hash, baseUrl).href, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => document.querySelectorAll('#detail-metrics .showcase-metric').length > 0, null, { timeout: 60000 });
    await page.evaluate(() => document.querySelector('#detail-risk-tab').click());
    await page.waitForFunction(() => !document.querySelector('#detail-risk').hidden, null, { timeout: 20000 });
    await page.waitForFunction(() => document.querySelector('#detail-rk-run') && !document.querySelector('#detail-rk-run').disabled, null, { timeout: 60000 });
  };

  const readUi = page => page.evaluate(() => {
    const t = s => { const e = document.querySelector(s); return e ? e.textContent.trim() : null; };
    const rows = s => [...document.querySelectorAll(s + ' tr')].map(r => [...r.children].map(c => c.textContent.trim()));
    return {
      status: t('#detail-rk-status'),
      outHidden: document.querySelector('#detail-rk-out').hidden,
      runDisabled: document.querySelector('#detail-rk-run').disabled,
      cancelHidden: document.querySelector('#detail-rk-cancel').hidden,
      manifest: [...document.querySelectorAll('#detail-rk-manifest dt')].map(d => d.textContent.trim() + '=' + (d.nextElementSibling ? d.nextElementSibling.textContent.trim() : '')),
      configRows: (() => { const s = document.querySelector('#detail-rk-config'); return s && s.getClientRects().length > 0 ? s.querySelectorAll('dl > div').length : 0; })(),
      config: [...document.querySelectorAll('#detail-rk-config-list dt')].map(d => d.textContent.trim() + '=' + (d.nextElementSibling ? d.nextElementSibling.textContent.trim() : '')),
      manifestStyle: (() => { const dl = document.querySelector('#detail-rk-manifest'); const row = dl && dl.querySelector('div'); return dl && row ? { list: dl.classList.contains('rk5-manifest'), display: getComputedStyle(row).display, cols: getComputedStyle(row).gridTemplateColumns } : null; })(),
      summary: [...document.querySelectorAll('#detail-rk-summary > *')].map(c => c.textContent.trim().slice(0, 60)),
      blocks: rows('#detail-rk-blocks'),
      perms: rows('#detail-rk-perms'),
      chart: (() => { const c = document.querySelector('#detail-rk-chart'); return c ? { children: c.children.length, text: c.textContent.trim().slice(0, 40) } : null; })(),
      unavailable: [...document.querySelectorAll('#detail-rk-unavailable li')].map(li => li.textContent.trim()),
      dd95: t('#detail-rk-dd95'),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });

  for (const p of [{ w: 1440, h: 900, nav: 'desktop' }, { w: 390, h: 844, nav: 'phone' }]) {
    for (const theme of ['light', 'dark']) {
      const phone = p.w === 390;
      const ctx = await browser.newContext({
        viewport: { width: p.w, height: p.h }, serviceWorkers: 'block',
        ...(phone ? { hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' } : {}),
      });
      if (major < 105) await ctx.addInitScript(() => {
        if (!Element.prototype.checkVisibility) Element.prototype.checkVisibility = function () {
          const s = getComputedStyle(this); return s.display !== 'none' && s.visibility !== 'hidden' && this.getClientRects().length > 0;
        };
      });
      await ctx.addInitScript(t => { localStorage.setItem('edgeos:theme', t); localStorage.setItem('edgeos:sidebar:pinned', 'false'); localStorage.setItem('edgeos:timeRange', 'all'); }, theme);
      const page = await ctx.newPage();
      const errors = [];
      const netBad = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('response', r => { if (r.status() >= 500 && !/\/api\/ai\//.test(r.url())) netBad.push(r.status() + ' ' + r.url()); });
      page.on('console', m => { if (m.type() !== 'error') return; const txt = m.text(); if (/CORS policy|ERR_FAILED|status of 503/.test(txt)) return; errors.push('console: ' + txt.slice(0, 200)); });
      const tag = `${p.nav}-${p.w}-${theme}`;
      const ok = (cond, msg) => { if (!cond) fails.push(`${tag}: ${msg}`); };
      let stage = 'open';
      try {
        await open(page, SIGMA);
        stage = 'idle';
        const idle = await readUi(page);
        ok(idle.outHidden === true, 'results hidden before Run ' + JSON.stringify(idle.outHidden));
        ok(idle.runDisabled === false && idle.cancelHidden === true, 'run enabled / cancel hidden before Run');
        ok(idle.status && idle.status.includes('Press Run'), 'idle status ' + idle.status);
        ok(idle.configRows >= 12, 'config panel rows before Run ' + idle.configRows);
        const cfgOf = name => (idle.config.find(l => l.startsWith(name + '=')) || '').slice(name.length + 1);
        ok(/^[\d,]+ completed trades/.test(cfgOf('Sample size N')), 'config N before Run ' + cfgOf('Sample size N'));
        ok(/^UNAVAILABLE — no verified NT8 trading-day calendar/.test(cfgOf('Trading days D')) && /Monday–Friday calendar/.test(cfgOf('Trading days D')), 'config D before Run ' + cfgOf('Trading days D'));
        ok(/^UNAVAILABLE — trading-day count D is not established/.test(cfgOf('Path length L')), 'config L before Run ' + cfgOf('Path length L'));
        ok(/^Absolute USD drawdown of cumulative recorded net trade P&L from a zero cumulative-P&L baseline — not account-equity drawdown, not percentage drawdown/.test(cfgOf('Drawdown basis')), 'config drawdown basis ' + cfgOf('Drawdown basis'));
        ok(!idle.config.some(l => l.startsWith('Capital basis=')), 'old Capital basis row gone');
        ok(/trading days D UNAVAILABLE/.test(cfgOf('Recorded scope')), 'config scope before Run ' + cfgOf('Recorded scope'));
        await shot(page, 'idle');

        stage = 'run';
        await page.evaluate(() => document.querySelector('#detail-rk-run').click());
        await page.waitForFunction(() => /%/.test(document.querySelector('#detail-rk-status').textContent), null, { timeout: 60000 });
        const mid = await page.evaluate(() => ({
          status: document.querySelector('#detail-rk-status').textContent.trim(),
          runDisabled: document.querySelector('#detail-rk-run').disabled,
          cancelHidden: document.querySelector('#detail-rk-cancel').hidden,
          runText: document.querySelector('#detail-rk-run').textContent.trim(),
        }));
        ok(/%/.test(mid.status) && mid.runDisabled && !mid.cancelHidden && mid.runText !== 'Run', 'running state ' + JSON.stringify(mid));
        await page.waitForFunction(() => !document.querySelector('#detail-rk-out').hidden, null, { timeout: 300000 });

        stage = 'results';
        const ui = await readUi(page);
        ok(/complete in \d+ ms/.test(ui.status || ''), 'complete status ' + ui.status);
        ok(ui.summary.length === 4, 'summary cells ' + ui.summary.length);
        ok(ui.summary[0].includes('Conservative DD95 (P&L USD)') && ui.summary[0].includes('UNAVAILABLE'), 'summary conservative DD95 ' + ui.summary[0]);
        ok(ui.summary[1].includes('DD95* (P&L USD)') && ui.summary[1].includes('UNAVAILABLE'), 'summary DD95* ' + ui.summary[1]);
        ok(ui.summary[2].includes('Historical max P&L drawdown (USD)'), 'summary historical label ' + ui.summary[2]);
        ok(ui.summary[3].includes('Shuffled max P&L drawdown · P50') && !ui.summary[3].includes('UNAVAILABLE'), 'summary shuffled ' + ui.summary[3]);
        ok(ui.blocks.length === 1 && ui.blocks[0][0].includes('UNAVAILABLE') && /no verified NT8 trading-day calendar/.test(ui.blocks[0][0]) && /Monday–Friday calendar/.test(ui.blocks[0][0]), 'block table UNAVAILABLE ' + JSON.stringify(ui.blocks));
        ok(ui.perms.length === 4 && ui.perms[0][2] !== '—', 'perm rows ran ' + JSON.stringify(ui.perms[0]));
        ok(ui.chart && ui.chart.children === 0, 'no fabricated bootstrap chart ' + JSON.stringify(ui.chart));
        ok(ui.manifest.length >= 6 && ui.manifest.some(l => l.includes('LEGACY-RISK-EVIDENCE')), 'manifest ' + JSON.stringify(ui.manifest.slice(0, 3)));
        ok(ui.manifest.some(l => l.startsWith('strategy_version')), 'manifest names missing strategy_version');
        ok(ui.manifest.some(l => l.startsWith('Path length=UNAVAILABLE') && /no verified NT8 trading-day calendar/.test(l)), 'manifest path length UNAVAILABLE');
        ok(ui.manifest.some(l => l.startsWith('Drawdown basis=Absolute USD drawdown of cumulative recorded net trade P&L from a zero cumulative-P&L baseline — not account-equity drawdown, not percentage drawdown')), 'manifest drawdown basis');
        ok(ui.manifest.some(l => l.startsWith('Seeds=A ') && /· B \d+/.test(l)), 'manifest seeds');
        ok(!ui.manifest.some(l => /recorded trading days/.test(l)), 'manifest makes no recorded-trading-days claim');
        ok(ui.manifestStyle && ui.manifestStyle.list && ui.manifestStyle.display === 'grid', 'manifest rendered as labelled list ' + JSON.stringify(ui.manifestStyle));
        ok(ui.unavailable.length >= 1 && ui.unavailable.some(l => /no verified NT8 trading-day calendar/.test(l)), 'unavailable list ' + JSON.stringify(ui.unavailable));
        ok(ui.dd95 && /UNAVAILABLE/.test(ui.dd95) && /trading-day count D/.test(ui.dd95), 'summary DD95 line ' + ui.dd95);
        ok(ui.overflow <= 1, 'detail overflow ' + ui.overflow);
        ok(errors.length === 0, 'page errors ' + JSON.stringify(errors.slice(0, 3)));
        ok(netBad.length === 0, '5xx assets ' + JSON.stringify(netBad.slice(0, 3)));
        await shot(page, 'results');

        // cached re-run must not recompute
        stage = 'cache';
        await page.evaluate(() => document.querySelector('#detail-rk-run').click());
        await page.waitForTimeout(400);
        const cached = await page.evaluate(() => document.querySelector('#detail-rk-status').textContent.trim());
        ok(cached.startsWith('Cached'), 'cached re-run ' + cached);

        // cancel on a fresh identity
        stage = 'cancel';
        await open(page, OPENDRIVE);
        await page.evaluate(() => document.querySelector('#detail-rk-run').click());
        await page.waitForFunction(() => /%/.test(document.querySelector('#detail-rk-status').textContent), null, { timeout: 60000 });
        await page.evaluate(() => document.querySelector('#detail-rk-cancel').click());
        await page.waitForTimeout(600);
        const cancelState = await page.evaluate(() => ({
          status: document.querySelector('#detail-rk-status').textContent.trim(),
          outHidden: document.querySelector('#detail-rk-out').hidden,
          cancelHidden: document.querySelector('#detail-rk-cancel').hidden,
          runText: document.querySelector('#detail-rk-run').textContent.trim(),
        }));
        ok(/cancelled/.test(cancelState.status) && cancelState.outHidden && cancelState.cancelHidden && cancelState.runText === 'Run', 'cancel state ' + JSON.stringify(cancelState));

        // variable sizing → Method B unavailable (one desktop-light run only: it is the slowest case)
        if (p.nav === 'desktop' && theme === 'light') {
          stage = 'variable';
          await open(page, MT5NQ);
          await page.evaluate(() => document.querySelector('#detail-rk-run').click());
          await page.waitForFunction(() => !document.querySelector('#detail-rk-out').hidden, null, { timeout: 300000 });
          const v = await readUi(page);
          ok(v.unavailable.some(l => /UNAVAILABLE/.test(l) && /sizes each trade differently/.test(l)), 'variable sizing unavailable ' + JSON.stringify(v.unavailable.filter(l => /sizes/.test(l))));
          ok(v.summary.some(c => /UNAVAILABLE/.test(c)), 'summary shows UNAVAILABLE for permutations');
          ok(v.perms.every(r => r.slice(2).every(c => c === '—')), 'perm table has no fabricated percentiles ' + JSON.stringify(v.perms[0]));
          await shot(page, 'variable-sizing');
        }
      } catch (e) {
        fails.push(`${tag}: threw at ${stage}: ${String(e.message).slice(0, 240)}`);
      }
      results.cases.push({ tag, errors, fails: fails.filter(f => f.startsWith(tag + ':')) });
      await ctx.close();
    }
  }
  await browser.close();
  results.ok = fails.length === 0;
  fs.writeFileSync(path.resolve(__dirname, `s5-${label}.json`), JSON.stringify(results, null, 2));
  console.log(JSON.stringify({ label, version: results.version, ok: results.ok, fails }, null, 2));
  process.exit(results.ok ? 0 : 1);
})();
