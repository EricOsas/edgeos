const { chromium } = require('playwright');
const base = 'https://edgeos-ai.osamwonyi10.workers.dev/';
(async () => {
  const b = await chromium.launch({ executablePath: process.argv[2], headless: true });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
  await ctx.addInitScript(() => localStorage.setItem('edgeos:theme', 'light'));
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message.slice(0, 150)));
  await p.goto(base + '#strategy-library', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForFunction(() => document.querySelectorAll('#library-cards .lib-card').length > 0, null, { timeout: 60000 });
  await p.evaluate(() => document.querySelector('[data-lib-view-btn="list"]').click());
  await p.waitForTimeout(300);
  const lib = await p.evaluate(() => ({ cls: document.querySelector('#library-cards').className, head: !!document.querySelector('#library-cards .lib-list-head'), rows: document.querySelectorAll('#library-cards .lib-card').length }));
  await p.goto(base + '#detail/NT8/NQ%20Precision%20Bot', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForFunction(() => document.querySelectorAll('#detail-metrics .showcase-metric').length > 0, null, { timeout: 60000 });
  const sticky = await p.evaluate(() => {
    const c = document.querySelector('.canvas');
    c.scrollTop = 1200;
    return new Promise(r => requestAnimationFrame(() => r({
      scrollTop: c.scrollTop,
      barTop: Math.round(document.querySelector('#detail-showcase .showcase-sticky').getBoundingClientRect().top),
      canvasTop: Math.round(c.getBoundingClientRect().top),
      tabs: document.querySelectorAll('#detail-tabs [role=tab]').length,
    })));
  });
  const ok = lib.cls.includes('list') && lib.head && lib.rows > 0 && sticky.barTop - sticky.canvasTop <= 32 && sticky.tabs === 5 && !errs.length;
  console.log(JSON.stringify({ ok, lib, sticky, errs }, null, 2));
  await b.close();
  process.exit(ok ? 0 : 1);
})();
