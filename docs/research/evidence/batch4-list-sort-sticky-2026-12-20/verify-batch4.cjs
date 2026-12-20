// Batch 4: list view + sorting (Library, Research, Accounts) and sticky detail showcase header.
// Usage: node logs/verify-batch4.cjs <chromeExe> <label> [baseUrl]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const [exe, label, baseUrl = 'http://127.0.0.1:8163/'] = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: exe, headless: true });
  const major = Number(String(browser.version()).split('.')[0]);
  const fails = [];
  const results = { label, version: browser.version(), cases: [], fails };
  const shotDir = path.resolve(__dirname, 'evidence/batch4-shots');
  fs.mkdirSync(shotDir, { recursive: true });
  const shot = async (page, name) => { if (major < 105) return; try { await page.screenshot({ path: path.join(shotDir, name + '-' + label + '.png') }); } catch (e) { results['shotError:' + name] = String(e.message).slice(0, 120); } };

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
      await ctx.addInitScript(t => { localStorage.setItem('edgeos:theme', t); localStorage.setItem('edgeos:sidebar:pinned', 'false'); localStorage.setItem('edgeos:timeRange', 'all'); localStorage.setItem('edgeos:research:added:v1', JSON.stringify({ version: 1, items: [{ name: 'Gold X9 (Very high)', addedAt: 1 }, { name: 'NQ Precision Bot', addedAt: 2 }, { name: 'Gold ORB (RBE)', addedAt: 3 }] })); }, theme);
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      const tag = `${p.nav}-${p.w}-${theme}`;
      const ok = (cond, msg) => { if (!cond) fails.push(`${tag}: ${msg}`); };
      let stage = 'library';
      try {
        // --- Library ---
        await page.goto(new URL('#strategy-library', baseUrl).href, { waitUntil: 'domcontentloaded', timeout: 60000 });
        await page.waitForFunction(() => document.querySelectorAll('#library-cards .lib-card').length > 0, null, { timeout: 60000 });
        await page.evaluate(() => document.querySelector('[data-lib-view-btn="list"]').click());
        await page.waitForTimeout(200);
        const lib = await page.evaluate(() => {
          const box = document.querySelector('#library-cards');
          const rows = [...box.querySelectorAll('.lib-card')];
          return {
            cls: box.className,
            head: !!box.querySelector('.lib-list-head'),
            headSortable: box.querySelectorAll('.lib-list-head .list-sort-btn').length,
            count: rows.length,
            rowCls: rows[0]?.className || '',
            cells: rows[0] ? rows[0].querySelectorAll('.lib-row-cell').length : 0,
            press: [...document.querySelectorAll('[data-lib-view-btn]')].map(b => b.getAttribute('aria-pressed')),
          };
        });
        ok(lib.cls.includes('list') && lib.head && lib.headSortable === 6 && lib.count > 0 && lib.cells === 5, 'library list ' + JSON.stringify(lib));
        ok(JSON.stringify(lib.press) === JSON.stringify(['false', 'false', 'true']), 'library view press ' + JSON.stringify(lib.press));
        const namesBefore = await page.evaluate(() => [...document.querySelectorAll('#library-cards .lib-card')].map(c => c.querySelector('.lib-card-title strong, .lib-title-open')?.textContent || ''));
        await page.evaluate(() => { const b = [...document.querySelectorAll('#library-cards .lib-list-head .list-sort-btn')][2]; b.click(); });
        await page.waitForTimeout(150);
        const libSorted = await page.evaluate(() => ({
          names: [...document.querySelectorAll('#library-cards .lib-card')].map(c => c.querySelector('.lib-card-title strong, .lib-title-open')?.textContent || ''),
          sort: document.querySelector('#lib-sort')?.value,
          aria: [...document.querySelectorAll('#library-cards .lib-list-head .list-head-cell')].map(c => c.getAttribute('aria-sort')),
        }));
        ok(namesBefore.join('|') !== libSorted.names.join('|'), 'library column sort changed order');
        ok(libSorted.aria[3] === 'descending' && libSorted.aria[0] === 'none' && libSorted.sort === 'dd-desc', 'library aria-sort ' + JSON.stringify(libSorted));
        await shot(page, 'library-list');
        // persisted view
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => document.querySelectorAll('#library-cards .lib-card').length > 0, null, { timeout: 60000 });
        ok(await page.evaluate(() => document.querySelector('#library-cards').className.includes('list') && !!document.querySelector('.lib-list-head')), 'library list did not persist');

        stage = 'research';
        await page.goto(new URL('#research', baseUrl).href, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => document.querySelector('#research-index-grid .sr-card'), null, { timeout: 60000 });
        await page.evaluate(() => document.querySelector('[data-sr-view-btn="list"]').click());
        await page.waitForTimeout(250);
        const sr = await page.evaluate(() => {
          const grid = document.querySelector('#research-index-grid');
          const rows = [...grid.querySelectorAll('.sr-card')];
          return { cls: grid.className, head: !!grid.querySelector('.sr-list-head'), headSortable: grid.querySelectorAll('.sr-list-head .list-sort-btn').length, count: rows.length, rowCls: rows[0]?.className || '', cells: rows[0] ? rows[0].querySelectorAll('.lib-row-cell').length : 0, select: document.querySelector('#research-index-sort')?.value };
        });
        ok(sr.cls.includes('list') && sr.head && sr.headSortable === 5 && sr.count > 0 && sr.cells === 4, 'research list ' + JSON.stringify(sr));
        await page.evaluate(() => { const s = document.querySelector('#research-index-sort'); s.value = 'pnl-desc'; s.dispatchEvent(new Event('change', { bubbles: true })); });
        await page.waitForTimeout(150);
        const srSorted = await page.evaluate(() => ({
          names: [...document.querySelectorAll('#research-index-grid .sr-card')].map(c => c.querySelector('.lib-card-title strong')?.textContent || ''),
          aria: [...document.querySelectorAll('#research-index-grid .sr-list-head .list-head-cell')].map(c => c.getAttribute('aria-sort')),
        }));
        ok(srSorted.aria[2] === 'descending' && srSorted.names.length > 0, 'research sort select aria ' + JSON.stringify(srSorted));
        await shot(page, 'research-list');

        stage = 'accounts';
        const payload = {
          generated_at: '2026-12-19T10:00:00Z',
          accounts: [0, 1, 2].map(i => ({
            account_id: 'acc' + i, label: 'Acct ' + ['Zulu', 'Alpha', 'Mike'][i], provider: 'myfxbook',
            connection: { id: 'c1', credential_id: 'c1', source_method: 'ea', status: 'active', last_success_at: '2026-12-1' + (i + 1) + 'T09:00:00Z' },
            freshness: { state: 'fresh', age_minutes: 5 },
            latest: { balance: [10000, 50000, 25000][i], equity: [10100, 49000, 26000][i], currency: 'USD', positions_count: 1, observed_at: '2026-12-19T09:55:00Z' },
            last_trade_at: '2026-12-18T1' + i + ':00:00Z',
            history: [{ symbol: 'XAUUSD', side: i % 2 ? 'sell' : 'buy', volume: 0.1, close_price: 2000, profit: 50, close_at: '2026-12-18T10:00:00Z' }],
            open_positions: [],
          })),
        };
        await page.route('**/api/accounts', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(payload) }));
        await page.route('**/api/connections', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ connections: [{ id: 'c1', label: 'Myfxbook login', email_masked: 'o***@x.com', status: 'active' }] }) }));
        await page.route('**/api/session', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) }));
        await page.goto(new URL('#accounts', baseUrl).href, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => { const t = document.querySelector('#acc-provider-grid .src-tile'); return t && !t.disabled; }, null, { timeout: 60000 });
        await page.evaluate(() => document.querySelector('#acc-provider-grid .src-tile').click());
        await page.waitForFunction(() => { const r = document.querySelector('#acc-login-list .login-row, .login-row'); return r; }, null, { timeout: 30000 });
        await page.evaluate(() => document.querySelector('.login-row').click());
        await page.waitForFunction(() => document.querySelector('#acc-cards-wrap .acc-card'), null, { timeout: 30000 });
        await page.evaluate(() => document.querySelector('[data-acc-view-btn="list"]').click());
        await page.waitForTimeout(300);
        const acc = await page.evaluate(() => {
          const box = document.querySelector('#acc-cards-wrap');
          const rows = [...box.querySelectorAll('.acc-card')];
          return { cls: box.className, head: !!box.querySelector('.acc-list-head'), headSortable: box.querySelectorAll('.acc-list-head .list-sort-btn').length, count: rows.length, rowCls: rows[0]?.className || '', cells: rows[0] ? rows[0].querySelectorAll('.acc-row-cell').length : 0, press: [...document.querySelectorAll('[data-acc-view-btn]')].map(b => b.getAttribute('aria-pressed')) };
        });
        ok(acc.cls.includes('list') && acc.head && acc.headSortable === 4 && acc.count === 3 && acc.cells === 4, 'accounts list ' + JSON.stringify(acc));
        ok(JSON.stringify(acc.press) === JSON.stringify(['false', 'false', 'true']), 'accounts view press ' + JSON.stringify(acc.press));
        await page.evaluate(() => { const s = document.querySelector('#acc-sort'); s.value = 'balance-desc'; s.dispatchEvent(new Event('change', { bubbles: true })); });
        await page.waitForTimeout(150);
        const accSorted = await page.evaluate(() => [...document.querySelectorAll('#acc-cards-wrap .acc-card')].map(c => c.querySelector('strong')?.textContent || ''));
        ok(accSorted.join('|') === 'Acct Alpha|Acct Mike|Acct Zulu', 'accounts balance sort ' + accSorted.join('|'));
        await shot(page, 'accounts-list');

        stage = 'detail';
        await page.goto(new URL('#detail/NT8/NQ%20Precision%20Bot', baseUrl).href, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => document.querySelectorAll('#detail-metrics .showcase-metric').length > 0, null, { timeout: 60000 });
        await page.waitForTimeout(300);
        const sticky = await page.evaluate(() => {
          const canvas = document.querySelector('.canvas');
          const card = document.querySelector('#detail-showcase');
          const bar = card.querySelector('.showcase-sticky');
          const tabs = document.querySelector('#detail-tabs');
          const overflow = document.documentElement.scrollWidth - innerWidth;
          const before = { pos: getComputedStyle(bar).position, tabs: tabs.getBoundingClientRect().top, canvasTop: canvas.getBoundingClientRect().top };
          canvas.scrollTop = Math.min(canvas.scrollHeight - canvas.clientHeight, 1200);
          return Promise.resolve({ before, overflow, cardH: card.offsetHeight, scrollMax: canvas.scrollHeight - canvas.clientHeight });
        });
        await page.waitForTimeout(200);
        const stickyNow = await page.evaluate(() => {
          const canvas = document.querySelector('.canvas');
          const bar = document.querySelector('#detail-showcase .showcase-sticky');
          const tabs = document.querySelector('#detail-tabs');
          canvas.scrollTop = Math.min(canvas.scrollHeight - canvas.clientHeight, 1200);
          return new Promise(r => requestAnimationFrame(() => {
            const cr = canvas.getBoundingClientRect(), tr = tabs.getBoundingClientRect();
            const card = document.querySelector('#detail-showcase').getBoundingClientRect();
            r({ scrollTop: canvas.scrollTop, canvasTop: Math.round(cr.top), barTop: Math.round(bar.getBoundingClientRect().top), tabsTop: Math.round(tr.top), cardTop: Math.round(card.top), cardBottom: Math.round(card.bottom), barPos: getComputedStyle(bar).position });
          }));
        });
        ok(stickyNow.barTop >= stickyNow.canvasTop && stickyNow.barTop <= stickyNow.canvasTop + 32 && stickyNow.tabsTop <= stickyNow.canvasTop + 160 && stickyNow.scrollTop > 100 && stickyNow.cardBottom > stickyNow.tabsTop, 'sticky tabs ' + JSON.stringify(stickyNow));
        await shot(page, 'detail-sticky');
        // switch tab while scrolled
        await page.evaluate(() => document.querySelector('#detail-chart-tab').click());
        await page.waitForTimeout(250);
        const tabState = await page.evaluate(() => ({ selected: document.querySelector('#detail-chart-tab').getAttribute('aria-selected'), chartVisible: !document.querySelector('#detail-chart').hidden, tabsTop: Math.round(document.querySelector('#detail-tabs').getBoundingClientRect().top), canvasTop: Math.round(document.querySelector('.canvas').getBoundingClientRect().top) }));
        ok(tabState.selected === 'true' && tabState.chartVisible, 'tab switch while scrolled ' + JSON.stringify(tabState));
        ok(sticky.overflow <= 1, 'detail overflow ' + sticky.overflow);
      } catch (e) {
        fails.push(`${tag}: threw at ${stage}: ${String(e.message).slice(0, 200)}`);
      }
      results.cases.push({ tag, errors, fails: fails.filter(f => f.startsWith(tag + ':')) });
      await ctx.close();
    }
  }
  await browser.close();
  results.ok = fails.length === 0;
  fs.writeFileSync(path.resolve(__dirname, `evidence/batch4-${label}.json`), JSON.stringify(results, null, 2));
  console.log(JSON.stringify({ label, version: results.version, ok: results.ok, fails }, null, 2));
  process.exit(results.ok ? 0 : 1);
})();
