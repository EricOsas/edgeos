// Stage 5 pre-Run configuration panel. Usage: node logs/verify-rk-config.cjs [chromeExe] [baseUrl]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const [exe = 'C:/Users/Administrator/.cache/puppeteer/chrome/win64-150.0.7871.24/chrome-win64/chrome.exe', baseUrl = 'http://127.0.0.1:8167/'] = process.argv.slice(2);
  const label = process.argv[4] || 'chrome150';
  const browser = await chromium.launch({ executablePath: exe, headless: true });
  const major = Number(String(browser.version()).split('.')[0]);
  const out = [];
  for (const vp of [{ w: 1440, h: 900, nav: 'desktop' }, { w: 390, h: 844, nav: 'phone' }]) {
    for (const theme of ['light', 'dark']) {
      const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, serviceWorkers: 'block', ...(vp.nav === 'phone' ? { hasTouch: true, isMobile: true } : {}) });
      if (major < 105) await ctx.addInitScript(() => {
        if (!Element.prototype.checkVisibility) Element.prototype.checkVisibility = function () {
          const s = getComputedStyle(this); return s.display !== 'none' && s.visibility !== 'hidden' && this.getClientRects().length > 0;
        };
      });
      await ctx.addInitScript(t => { localStorage.setItem('edgeos:theme', t); localStorage.setItem('edgeos:timeRange', 'all'); }, theme);
      const page = await ctx.newPage();
      const errs = [];
      page.on('pageerror', e => errs.push(e.message));
      await page.goto(new URL('#detail/NT8/Flash%20ORB', baseUrl).href, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => document.querySelectorAll('#detail-metrics .showcase-metric').length > 0, null, { timeout: 60000 });
      await page.evaluate(() => document.querySelector('#detail-risk-tab').click());
      await page.waitForFunction(() => !document.querySelector('#detail-risk').hidden);
      await page.waitForFunction(() => { const b = document.querySelector('#detail-rk-run'); return b && !b.disabled; }, null, { timeout: 60000 });
      const cfg = await page.evaluate(() => ({
        head: document.querySelector('#detail-rk-config .showcase-rk-head').textContent.trim(),
        rows: [...document.querySelectorAll('#detail-rk-config-list > div')].map(d => d.querySelector('dt').textContent.trim() + ' = ' + d.querySelector('dd').textContent.trim()),
        manifestHidden: document.querySelector('#detail-rk-out').hidden,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        cfgWidth: document.querySelector('#detail-rk-config').getBoundingClientRect().width,
        labelCol: getComputedStyle(document.querySelector('#detail-rk-config-list > div')).gridTemplateColumns
      }));
      out.push({ vp: vp.nav, theme, errs, ...cfg });
      await page.screenshot({ path: path.resolve(__dirname, `shots/cfg-${label}-${vp.nav}-${theme}.png`), fullPage: false });
      await ctx.close();
    }
  }
  fs.writeFileSync(path.resolve(__dirname, `s5-rk-config-${label}.json`), JSON.stringify(out, null, 1));
  console.log(JSON.stringify({ label, version: browser.version(), cases: out.length, errs: out.reduce((n, c) => n + c.errs.length, 0), rows: out[0].rows.length, maxOverflow: Math.max(...out.map(c => c.overflow)) }));
  await browser.close();
})();
