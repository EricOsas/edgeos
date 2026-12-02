import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const [executablePath, baseUrl = 'http://127.0.0.1:8162/', outputDir, profileWidth] = process.argv.slice(2);
const widths = profileWidth ? [Number(profileWidth)] : [360, 390, 414, 768, 1024, 1440];
assert(widths.every(width => [360, 390, 414, 768, 1024, 1440].includes(width)), 'Use a supported profile width');
assert(executablePath, 'Pass installed Chrome executable');
if (outputDir) await fs.mkdir(outputDir, { recursive: true });
const browser = await chromium.launch({ executablePath, headless: true });
const failures = [];
const old = { id: 'old-chat', title: 'Existing conversation', updatedAt: 1, messages: [{ role: 'user', text: 'Original question' }, { role: 'assistant', text: 'Original answer' }] };
const stored = page => page.evaluate(() => JSON.parse(localStorage.getItem('edgeos:research:cases:v1')));
const press = async (page, selector) => { await page.evaluate(s => document.querySelector(s).focus(), selector); await page.keyboard.press('Enter'); };
const fill = async (page, selector, value) => { await page.locator(selector).focus(); await page.keyboard.press('Control+A'); if (value === '') await page.keyboard.press('Backspace'); else await page.keyboard.insertText(value); };
async function ready(page, route = 'research') {
  await page.goto(new URL('#' + route, baseUrl).href);
  const expected = route === 'prop-firms' ? 'portfolio' : route;
  await page.waitForFunction(r => document.querySelector('.canvas')?.dataset.section === r && !document.documentElement.classList.contains('app-loading'), expected);
}
try {
  for (const width of widths) for (const theme of ['light', 'dark']) {
    const label = `${width}-${theme}`;
    const context = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: 'block', reducedMotion: width === 390 ? 'reduce' : 'no-preference' });
    const page = await context.newPage(); let posts = 0, submitted = null;
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await context.addInitScript(({ theme, old }) => {
      localStorage.setItem('edgeos:theme', theme);
      if (!localStorage.getItem('edgeos:builder:chats:v1')) localStorage.setItem('edgeos:builder:chats:v1', JSON.stringify({ version: 1, sessions: [old] }));
    }, { theme, old });
    await context.route(/fonts\.googleapis\.com|fonts\.gstatic\.com/, route => route.abort());
    await context.route('**/api/ai/**', route => {
      if (route.request().method() === 'POST') {
        posts++; submitted = route.request().postDataJSON();
        return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ text: 'Synthetic test advice, not a real model response.' }) });
      }
      return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ models: [{ id: 'gpt-6-luna' }] }) });
    });
    try {
      await ready(page);
      await fill(page, '#research-title', 'Opening range case');
      await fill(page, '#research-thesis', 'Test continuation, not a profitability claim.');
      await fill(page, '#research-criterion', 'Reject if recorded evidence cannot support the thesis.');
      await press(page, '#research-choose');
      await fill(page, '#research-picker-search', 'Sigma');
      await page.locator('#research-picker-platform').selectOption('NT8', { force: true });
      await press(page, '[data-strategy-key="NT8::Sigma ORB"]');
      assert.equal(await page.locator('#research-strategy').inputValue(), 'NT8::Sigma ORB');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'research-choose');
      await press(page, '#research-save');
      await page.waitForFunction(() => document.querySelector('#research-trades-status').textContent.includes('1,066 completed trades'));
      let cases = await stored(page); const firstId = cases.cases[0].id;
      assert.equal(cases.cases[0].results[0].strategyKey, 'NT8::Sigma ORB');
      assert(await page.locator('#research-provenance').textContent().then(s => s.includes('Sigma') && s.includes('2020') && s.includes('USD')));
      assert(await page.locator('#research-trade-list').textContent().then(s => s.includes('2020-01-08 15:31:00') && s.includes('174.36')));
      await page.waitForFunction(() => !document.querySelector('#research-analysis').hidden);
      await press(page, '#research-drawdown');
      await page.locator('#research-path').focus(); await page.keyboard.press('Home');
      assert((await page.locator('#research-chart-value').textContent()).includes('Initial baseline'));
      await page.keyboard.press('End'); await page.keyboard.press('ArrowLeft');
      assert((await page.locator('#research-chart-value').textContent()).includes('1065 of 1066'));
      assert(await page.evaluate(() => Array.from(document.querySelector('#research-path').getContext('2d').getImageData(0, 0, document.querySelector('#research-path').width, document.querySelector('#research-path').height).data).some((value, index) => index % 4 === 3 && value > 0)), 'recorded chart actually paints');
      await press(page, '#research-dd-toggle');
      assert(await page.locator('#research-dd-rows tr').count() > 0);
      await press(page, '#research-mc-toggle');
      await fill(page, '#research-mc-paths', '32'); await fill(page, '#research-mc-seed', '17'); await fill(page, '#research-mc-threshold', '1000');
      await press(page, '#research-mc-run');
      assert((await page.locator('#research-mc-status').textContent()).includes('32 simulated paths · seed 17'));
      assert.equal(await page.evaluate(() => document.querySelector('#research-mc-results').hidden), false);
      assert((await page.locator('#research-mc-results').textContent()).includes('Paths exceeding'));
      await press(page, '#research-trades-next');
      assert((await page.locator('#research-trades-page').textContent()).startsWith('21–40'));
      await press(page, '#research-library');
      await page.waitForFunction(() => document.querySelector('.canvas').dataset.section === 'detail');
      assert((await page.locator('#detail-sub').textContent()).includes('NT8'));
      await press(page, '#detail-close');
      await page.waitForFunction(() => document.querySelector('.canvas').dataset.section === 'research');
      assert.equal(await page.locator('#research-title').inputValue(), 'Opening range case');
      await press(page, '#research-chat');
      await page.waitForFunction(() => document.querySelector('.canvas').dataset.section === 'builder');
      assert((await page.locator('#chat-context').textContent()).includes('NT8 · Sigma ORB'));
      await page.reload();
      await page.waitForFunction(() => document.querySelector('#chat-context').hidden === false);
      const chats = await page.evaluate(() => JSON.parse(localStorage.getItem('edgeos:builder:chats:v1')));
      assert.equal(chats.sessions.length, 2);
      assert.deepEqual(chats.sessions.find(s => s.id === 'old-chat').messages, old.messages);
      assert.equal(chats.sessions.find(s => s.researchCaseId === firstId).messages.length, 0, 'linked draft retained without a paid prompt');
      assert.equal(posts, 0, 'no provider call from case linking or reload');
      await fill(page, '#ai-input', 'Review the selected evidence');
      await press(page, '#ai-run-btn');
      await page.waitForFunction(() => document.querySelector('#ai-thread').textContent.includes('Synthetic test advice'));
      assert(submitted.hypothesis.includes('NT8::Sigma ORB') && submitted.hypothesis.includes('Reject if recorded evidence') && !submitted.hypothesis.includes('MT5::Sigma ORB'), 'explicit send carries saved thesis and exact result context');
      await press(page, '#chat-history-toggle');
      assert(await page.evaluate(() => document.querySelector('#chat-history-dialog').open));
      assert.equal(await page.evaluate(() => document.activeElement.id), 'chat-history-search');
      await fill(page, '#chat-history-search', 'Existing');
      assert.equal(await page.locator('#chat-history-list button').count(), 1);
      if (await page.evaluate(() => !('closedBy' in HTMLDialogElement.prototype))) {
        await page.keyboard.press('Escape');
        assert(await page.evaluate(() => document.querySelector('#chat-history-dialog').open), 'legacy nonempty search clears before closing');
        assert.equal(await page.locator('#chat-history-search').inputValue(), '');
      }
      await fill(page, '#chat-history-search', '');
      assert.equal(await page.locator('#chat-history-search').inputValue(), '');
      await page.locator('#chat-history-filter').selectOption('NT8::Sigma ORB', { force: true });
      assert.equal(await page.locator('#chat-history-list button').count(), 1);
      for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); assert(await page.evaluate(() => document.activeElement === document.body || document.querySelector('#chat-history-dialog').contains(document.activeElement)), 'native modal never focuses a background page control'); }
      await page.locator('#chat-history-search').focus();
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('#chat-history-dialog').open && document.activeElement.id === 'chat-history-toggle');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'chat-history-toggle');
      await press(page, '#chat-context-link');
      await page.waitForFunction(() => document.querySelector('.canvas').dataset.section === 'research');
      await page.locator('#research-strategy').selectOption('MT5::Gold X9 (Low)', { force: true });
      await press(page, '#research-save');
      cases = await stored(page);
      assert.equal(cases.cases[0].results[0].strategyKey, 'NT8::Sigma ORB', 'draft edits never mutate result identity');
      assert((await page.locator('#research-provenance').textContent()).includes('NT8 · Sigma ORB'));
      await press(page, '#research-attach');
      await page.waitForFunction(() => document.querySelector('#research-trades-status').textContent.includes('Completed trades unavailable'));
      assert(await page.evaluate(() => document.querySelector('#research-trade-frame').hidden && document.querySelector('#research-analysis').hidden), 'unavailable rows do not become trades or risk evidence');
      assert.equal((await stored(page)).cases[0].results.length, 2);
      await press(page, '#research-chat');
      await page.waitForFunction(() => document.querySelector('.canvas').dataset.section === 'builder');
      assert((await page.locator('#chat-context').textContent()).includes('MT5 · Gold X9 (Low)'));
      await press(page, '#chat-context-link');
      await press(page, '#research-new');
      await fill(page, '#research-title', '<script>Second case</script>');
      await fill(page, '#research-thesis', 'A distinct implementation');
      await fill(page, '#research-criterion', 'No attribution by family name');
      await page.locator('#research-strategy').selectOption('MT5::Sigma ORB', { force: true });
      await press(page, '#research-save');
      await page.waitForFunction(() => document.querySelector('#research-case-list').children.length === 2);
      assert.equal(await page.locator('#research-chats [data-chat-id]').count(), 0, 'no cross-case association');
      assert.equal(await page.locator('#research-case-list script').count(), 0, 'case names rendered as text');
      // Simulate unavailable browser storage after an existing saved case.
      await page.evaluate(() => { window.__setItem = Storage.prototype.setItem; Storage.prototype.setItem = function(key, value) { if (key === 'edgeos:research:cases:v1') throw new DOMException('quota', 'QuotaExceededError'); return window.__setItem.call(this, key, value); }; });
      await fill(page, '#research-title', 'Unsaved retained draft');
      await press(page, '#research-save');
      assert((await page.locator('#research-save-status').textContent()).includes('Could not save'));
      assert.equal(await page.locator('#research-title').inputValue(), 'Unsaved retained draft');
      assert.equal((await stored(page)).cases.find(c => c.id !== firstId).title, '<script>Second case</script>');
      await page.evaluate(() => { Storage.prototype.setItem = window.__setItem; });
      await press(page, '#research-save');
      assert((await page.locator('#research-save-status').textContent()).includes('Saved'));
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no horizontal page overflow');
      if (outputDir) await page.screenshot({ path: path.join(outputDir, `${label}.png`) });
      await ready(page, 'portfolio');
      assert.equal(new URL(page.url()).hash, '#portfolio', 'Portfolio remains the book parent');
      await ready(page, 'prop-firms');
      assert.equal(new URL(page.url()).hash, '#portfolio');
      assert.equal(await page.locator('#phone-nav > *').count(), 5, 'five-item/More preserved');
      assert.equal(posts, 1, 'only the explicit user send submits a scoped provider request');
      assert.deepEqual(errors, []);
      console.log(`PASS ${label}: case/result separation, exact trades, interactive Equity/Drawdown, ranked episodes, seeded sequence stress, migration, AI context, modal focus, reload, unavailable rows, failed save, Portfolio book ownership`);
    } catch (error) { failures.push(label); console.error('FAIL', label, error.stack, 'page errors:', errors, 'state:', await page.evaluate(() => ({ focus: document.activeElement.id, dialogOpen: document.querySelector('#chat-history-dialog').open, sideParent: document.querySelector('#chat-side').parentElement.id, route: document.querySelector('.canvas').dataset.section })).catch(() => null)); }
    finally { await context.close(); }
  }
} finally { await browser.close(); }
if (failures.length) process.exitCode = 1;
console.log(JSON.stringify({ failures, passed: widths.length * 2 - failures.length }));
