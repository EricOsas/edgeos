/* Playwright MCP: run this file against the local site at port 8770. */
async (page) => {
  const assert = (ok, message) => { if (!ok) throw new Error(message); };
  const results = [];
  const browser = page.context().browser();
  for (const mode of ['desktop', 'mobile-desktop', 'mobile']) {
    for (const theme of ['dark', 'light']) {
      for (const reduced of [false, true]) {
        const touch = mode !== 'desktop';
        const context = await browser.newContext({
          viewport: { width: mode === 'desktop' ? 1280 : mode === 'mobile' ? 390 : 980, height: 850 },
          hasTouch: touch, isMobile: mode === 'mobile',
          reducedMotion: reduced ? 'reduce' : 'no-preference'
        });
        try {
          const tab = await context.newPage();
          const errors = [];
          tab.on('pageerror', error => errors.push(error.message));
          await tab.route(/fonts\.(googleapis|gstatic)\.com/, route => route.abort());
          await tab.addInitScript(theme => {
            localStorage.setItem('edgeos:theme', theme);
            localStorage.setItem('edgeos:sidebar:pinned', 'false');
          }, theme);
          await tab.goto('http://127.0.0.1:8770/', { waitUntil: 'domcontentloaded', timeout: 30000 });
          await tab.mouse.move(400, 400);
          await tab.waitForTimeout(400);
          assert(!errors.length, `Initialization errors: ${errors.join('; ')}`);
          await tab.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
          await tab.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
          const rail = tab.locator('.shell > .rail');
          const width = async () => (await rail.boundingBox()).width;
          const settle = () => tab.waitForTimeout(400);
          const compact = async message => assert(
            !await rail.evaluate(el => el.classList.contains('rail-expanded')) && Math.abs(await width() - 52) < 1, message);
          await compact(`${mode}: compact rail must remain available`);
          const badge = await rail.locator('.brand-sq').boundingBox();
          const railBox = await rail.boundingBox();
          assert(badge.x >= railBox.x && badge.x + badge.width <= railBox.x + railBox.width,
            'Compact EOS must remain fully visible inside the rail');
          if (!touch) {
            await tab.mouse.move(25, 175);
            await tab.clock.fastForward(499);
            await compact('Hover must wait 500 ms before opening');
            await tab.clock.fastForward(1);
            await settle();
            assert(Math.abs(await width() - 220) < 1, 'Meaningful hover must open');
            await tab.mouse.move(400, 400);
            await settle();
            await tab.mouse.move(25, 175);
            await tab.clock.fastForward(250);
            await tab.mouse.move(400, 400);
            await tab.clock.fastForward(3000);
            await settle();
            await compact('Leaving must cancel pending hover');
          }
          await tab.clock.resume();
          const link = rail.locator('[data-section="strategy-library"]');
          if (touch) await link.tap(); else await link.click();
          await settle();
          await compact('Navigation must not open the rail');
          assert(await tab.locator('#strategy-library').isVisible(), 'Item must navigate directly');
          const logo = rail.locator('.brand-sq');
          if (touch) await logo.tap(); else await logo.click();
          await settle();
          await compact('Logo must not open the rail');
          assert(await tab.locator('#overview').isVisible(), 'Logo must navigate to Overview');
          if (!touch) await tab.mouse.move(400, 400);
          if (touch) await tab.touchscreen.tap(25, 420); else await tab.mouse.click(25, 420);
          await settle();
          assert(Math.abs(await width() - 220) < 1, 'Empty rail space must open');
          if (touch) await tab.touchscreen.tap(350, 420); else await tab.mouse.move(400, 400);
          await settle();
          await compact('Outside interaction must dismiss the overlay');
          if (touch) {
            const tapState = await tab.evaluate(() => {
              const rail = document.querySelector('.rail');
              const event = (type, y) => rail.dispatchEvent(new PointerEvent(type, {
                pointerType:'touch', pointerId:99, isPrimary:true, bubbles:true, clientX:25, clientY:y
              }));
              event('pointerdown', 420); event('pointerup', 420);
              const immediate = rail.classList.contains('rail-expanded');
              window.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape'}));
              event('pointerdown', 420); event('pointermove', 440); event('pointerup', 440);
              rail.dispatchEvent(new PointerEvent('click', {pointerType:'touch', bubbles:true}));
              const scrolling = !rail.classList.contains('rail-expanded');
              event('pointerdown', 420); event('pointercancel', 420); event('pointerup', 420);
              const cancelled = !rail.classList.contains('rail-expanded');
              return {immediate, scrolling, cancelled};
            });
            assert(tapState.immediate && tapState.scrolling && tapState.cancelled,
              'Touch pointerup must open immediately without a click; movement and cancellation must not open');
            await settle();
          }
          const session = await context.newCDPSession(tab);
          const pointer = async (type, x) => {
            if (touch) await session.send('Input.dispatchTouchEvent', {
              type: { down: 'touchStart', move: 'touchMove', up: 'touchEnd' }[type],
              touchPoints: type === 'up' ? [] : [{ x, y: 420 }]
            });
            else if (type === 'down') { await tab.mouse.move(x, 420); await tab.mouse.down(); }
            else if (type === 'up') await tab.mouse.up();
            else await tab.mouse.move(x, 420);
            if (type === 'move') await tab.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          };
          await tab.evaluate(() => document.addEventListener('pointerdown', event => { window.__edgePointer = event.pointerId; }));
          await pointer('down', 51);
          await pointer('move', 101);
          assert(Math.abs(await width() - 105) < 2, 'Drag width must follow the pointer at its first position');
          const frame = await tab.evaluate(() => ({
            width: document.querySelector('.rail').getBoundingClientRect().width,
            grid: parseFloat(getComputedStyle(document.querySelector('.shell')).gridTemplateColumns),
            logos: ['.brand-word', '.brand-sq'].filter(selector => getComputedStyle(document.querySelector(selector)).display !== 'none').length
          }));
          assert(frame.grid === 52 && frame.logos === 1, 'Drag overlay must preserve the canvas track and one logo');
          await pointer('move', 176);
          assert(Math.abs(await width() - 180) < 2, `Drag width must follow the pointer at its second position; got ${await width()}`);
          const word = await rail.locator('.brand-word').boundingBox();
          const duringDrag = await rail.boundingBox();
          assert(word && word.x >= duringDrag.x && word.x + word.width <= duringDrag.x + duringDrag.width,
            'Wordmark must be fully visible before drag release once it fits');
          await pointer('up', 176);
          await settle();
          assert(Math.abs(await width() - 220) < 1, 'Release past halfway must open');
          await pointer('down', 216);
          await pointer('move', 70);
          assert(Math.abs(await width() - 74) < 2, 'Closing drag must follow the pointer');
          await pointer('up', 70);
          await settle();
          await compact('Release below halfway must close');
          await pointer('down', 51);
          await pointer('move', 101);
          await tab.evaluate(() => {
            const edge = document.querySelector('.rail-edge');
            edge.dispatchEvent(new PointerEvent('pointercancel', { pointerId: window.__edgePointer, bubbles: true }));
          });
          await pointer('up', 101);
          await settle();
          await compact('Cancelled drag must restore the prior state');
          await pointer('down', 51);
          await pointer('move', 251);
          await pointer('up', 251);
          await settle();
          await tab.mouse.move(350, 420);
          await settle();
          assert(Math.abs(await width() - 220) < 1, 'Full drag must hold open while the mouse remains outside');
          await tab.mouse.move(120, 420);
          await tab.mouse.move(350, 420);
          await settle();
          await compact('Mouse re-entry then exit must restore hover closing after a full drag');
          await pointer('down', 51); await pointer('move', 251); await pointer('up', 251);
          await tab.keyboard.press('Escape'); await settle();
          await compact('Escape must dismiss a fully dragged overlay before re-entry');
          await pointer('down', 51); await pointer('move', 251); await pointer('up', 251);
          if (touch) await tab.touchscreen.tap(350, 420); else await tab.mouse.click(350, 420);
          await settle();
          await compact('Outside press must dismiss a fully dragged overlay before re-entry');
          await tab.locator('.brand-home').focus();
          await tab.keyboard.press('Enter');
          await compact('Keyboard logo navigation must not expand');
          assert(await tab.locator('#overview').isVisible(), 'Keyboard logo must navigate');
          await rail.locator('.rail-edge').focus();
          await tab.keyboard.press('ArrowRight');
          await settle();
          await rail.locator('#pin-toggle').click();
          await settle();
          await pointer('down', 216);
          await pointer('move', 151);
          const pinnedGrid = await tab.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.shell')).gridTemplateColumns));
          assert(Math.abs(pinnedGrid - 155) < 2, 'Pinned drag must move the canvas continuously');
          await pointer('move', 70);
          await pointer('up', 70);
          await settle();
          await compact('Closing a pinned rail must unpin');
          assert(await tab.evaluate(() => localStorage.getItem('edgeos:sidebar:pinned')) === 'false', 'Closed pin state must persist');
          assert(!errors.length, `Page errors: ${errors.join('; ')}`);
          results.push({ mode, theme, reduced, dragFrame: frame, passed: true });
          console.log('Sidebar passed:', mode, theme, reduced ? 'reduced motion' : 'motion');
        } finally { await context.close(); }
      }
    }
  }
  return { passed: results.length, results };
}
