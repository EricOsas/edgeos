/* Deterministic first-paint check with the app bundle and data held separately. */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const [executablePath, baseUrl, outputDir] = process.argv.slice(2);
assert(executablePath && baseUrl, 'Usage: node tests/startup-browser.mjs <chrome> <site-url> [evidence-dir]');
if (outputDir) await fs.mkdir(outputDir, { recursive: true });
const browser = await chromium.launch({ executablePath, headless: true });
const origin = new URL(baseUrl).origin;
const isPath = pathname => url => url.origin === origin && url.pathname === pathname;
const frame = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
// Playwright's current visibility helper needs Element.checkVisibility(), absent in Chrome 101.
const visible = (page, selector) => page.evaluate(s => {
  const el = document.querySelector(s);
  return !!el?.getClientRects().length && getComputedStyle(el).visibility === 'visible';
}, selector);
const pressButton = async (page, selector) => {
  await page.evaluate(s => document.querySelector(s).focus(), selector);
  await page.keyboard.press('Enter');
};
async function hold(context, pathname) {
  const released = Promise.withResolvers();
  await context.route(isPath(pathname), async route => {
    const failure = await released.promise;
    if (failure) await route.fulfill({ status: 503, body: 'Unavailable' });
    else await route.continue();
  }, { times: 1 });
  return released.resolve;
}
const failures = [];
try {
  for (const mobile of [true, false]) for (const theme of ['light', 'dark']) {
    const reduced = mobile && theme === 'light';
    const label = `${mobile ? 'phone' : 'desktop'}-${theme}`;
    const context = await browser.newContext({
      serviceWorkers: 'block', colorScheme: theme === 'dark' ? 'light' : 'dark',
      viewport: mobile ? { width: 360, height: 800 } : { width: 1440, height: 900 },
      isMobile: mobile, hasTouch: mobile,
      ...(mobile && { userAgent: 'Mozilla/5.0 (Linux; Android 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/101.0.4950.0 Mobile Safari/537.36' }),
      reducedMotion: reduced ? 'reduce' : 'no-preference'
    });
    const page = await context.newPage();
    const cdp = outputDir && await context.newCDPSession(page);
    page.setDefaultTimeout(8000);
    await context.addInitScript(({ theme, mobile }) => {
      localStorage.setItem('edgeos:theme', theme);
      if (!mobile && theme === 'dark') localStorage.setItem('edgeos:sidebar:pinned', 'true');
    }, { theme, mobile });
    // External fonts and optional APIs are not part of the first-paint contract.
    await context.route(url => url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com', route => route.abort());
    const capture = async phase => {
      if (!cdp) return;
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
      await fs.writeFile(path.join(outputDir, `${label}-${phase}.png`), Buffer.from(data, 'base64'));
    };
    const bundle = await hold(context, '/js/app.js');
    const data = await hold(context, '/data/strategies.json');
    let retry;
    const splashCheck = async phase => {
      await frame(page);
      await capture(phase);
      assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.shell')).visibility), 'hidden', `${phase}: no sidebar or page is painted during startup`);
      assert(await visible(page, '#app-startup'), `${phase}: startup wordmark is visible`);
      assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme, `${phase}: resolved theme is applied before paint`);
      const geometry = await page.evaluate(() => {
        const logo = document.querySelector('#app-startup .brand-word').getBoundingClientRect();
        return [logo.left + logo.width / 2 - innerWidth / 2, logo.top + logo.height / 2 - innerHeight / 2];
      });
      assert(geometry.every(value => Math.abs(value) <= 1), `${phase}: wordmark is centered`);
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.tagName), 'BODY', `${phase}: loading UI cannot trap keyboard focus`);
    };
    try {
      await page.goto(new URL('#strategy-library', baseUrl).href, { waitUntil: 'commit' });
      await page.waitForFunction(() => !!document.querySelector('.shell') && document.querySelector('link[href*="css/app.css"]')?.sheet);
      await splashCheck('before-script');
      const motion = await page.evaluate(() => {
        const fill = document.querySelector('.startup-logo-fill');
        const outline = document.querySelector('.startup-logo-outline');
        if (!fill || !outline) return null;
        const root = document.documentElement;
        root.style.setProperty('--accent', 'rgb(23, 92, 186)');
        const style = getComputedStyle(fill);
        const color = style.color, accent = getComputedStyle(fill.firstElementChild).color;
        root.style.removeProperty('--accent');
        const animation = fill.getAnimations()[0];
        if (!animation) return { color, accent, clip: style.clipPath };
        animation.pause();
        window.__startupAnimation = animation;
        const duration = animation.effect.getTiming().duration;
        const clips = [0, 0.45, 0.86].map(fraction => {
          animation.currentTime = fraction * duration;
          const insets = style.clipPath.match(/^inset\(([^)]+)\)$/)?.[1].split(' ');
          return insets && parseFloat(insets[1] ?? insets[0]);
        });
        return { color, accent, clips, outline: parseFloat(getComputedStyle(outline).webkitTextStrokeWidth) };
      });
      assert(motion, 'Startup logo has an outline and fill layer');
      assert.equal(motion.color, 'rgb(255, 255, 255)', 'Edge fills white');
      assert.equal(motion.accent, 'rgb(23, 92, 186)', 'OS follows the live accent token');
      if (reduced) assert.equal(motion.clip, 'none', 'Reduced motion shows a static, filled logo');
      else {
        assert(motion.outline > 0 && motion.clips?.[0] === 100 && motion.clips[1] > 0 && motion.clips[1] < 100 && motion.clips[2] === 0, 'The outline fills continuously from left to right: ' + JSON.stringify(motion));
        if (cdp) for (const [phase, fraction] of [['outline', 0], ['mid-fill', .45], ['filled', .86]]) {
          await page.evaluate(t => { const animation = window.__startupAnimation; animation.currentTime = t * animation.effect.getTiming().duration; }, fraction);
          await frame(page);
          await capture(phase);
        }
        await page.evaluate(() => { window.__startupAnimation.play(); delete window.__startupAnimation; });
      }
      bundle();
      await page.waitForFunction(() => !!document.documentElement.dataset.navigation);
      await splashCheck('awaiting-data');
      data();
      await page.waitForFunction(() => document.querySelector('.canvas')?.dataset.section === 'strategy-library' && !!document.querySelector('.lib-card'));
      assert(!(await visible(page, '#app-startup')) && await visible(page, '.shell'), 'Startup hands off to the requested route');
      const readyNav = mobile ? '#phone-nav' : '#sidebar';
      assert(await visible(page, readyNav), 'The correct navigation is visible on the first ready route');
      if (mobile) assert(!(await visible(page, '#sidebar')), 'A phone starts with the drawer closed');
      else if (theme === 'dark') assert(await page.evaluate(() => document.querySelector('.shell').classList.contains('rail-pinned')), 'Saved desktop pin is restored before reveal');
      await capture('ready');
      retry = await hold(context, '/data/strategies.json');
      await page.reload({ waitUntil: 'domcontentloaded' });
      await splashCheck('reload');
      retry(true);
      await page.waitForFunction(() => document.querySelector('#app-load-error')?.hidden === false);
      assert(!(await visible(page, '#app-startup')) && await visible(page, '#app-load-error'), 'Data failure exits the splash and exposes Retry');
      await pressButton(page, '#app-load-retry');
      await page.waitForFunction(() => getComputedStyle(document.querySelector('#strategy-library')).visibility === 'visible' && !!document.querySelector('.lib-card'));
      assert(!(await visible(page, '#app-load-error')), 'Data Retry restores the same route and clears the error');
      if (mobile) {
        await context.route(isPath('/js/app.js'), route => route.abort(), { times: 1 });
        await page.reload({ waitUntil: 'domcontentloaded' });
        assert(await visible(page, '#app-startup-error'), 'Startup bundle failure offers a keyboard-accessible reload');
        await pressButton(page, '#app-startup-reload');
        await page.waitForFunction(() => document.querySelector('.canvas')?.dataset.section === 'strategy-library');
      }
      if (!mobile && theme === 'light') {
        // Force a fresh document, not a same-document hash change, without contacting the Accounts API.
        await context.route(url => url.pathname === '/api/connections', route => route.abort());
        const target = new URL(baseUrl);
        target.searchParams.set('startup-check', 'integrations');
        target.hash = 'integrations';
        retry = await hold(context, '/data/strategies.json');
        await page.goto(target.href, { waitUntil: 'domcontentloaded' });
        await splashCheck('integrations-awaiting-data');
        retry();
        await page.waitForFunction(() => document.querySelector('#integrations')?.open);
        assert(!(await visible(page, '#app-startup')), 'The initial dialog takes over from startup');
        assert(await page.evaluate(() => document.querySelector('#integrations').contains(document.activeElement)), 'Deep-linked dialog receives focus on the first paint');
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => !document.querySelector('#integrations')?.open && document.querySelector('.canvas')?.dataset.section === 'settings');
      }
      console.log(`${browser.version()} ${label}: pass`);
    } catch (error) {
      failures.push(`${label}: ${error.message}`);
      console.error(`${browser.version()} ${failures.at(-1)}`);
    } finally {
      bundle(); data(); retry?.();
      await context.close();
    }
  }
} finally {
  await browser.close();
}
assert(!failures.length, `${failures.length} startup cases failed`);
