/* Installed Chrome/DevTools Protocol input; local site at port 8770. */
async (page, {baseUrl='http://127.0.0.1:8770/'}={}) => {
  const assert = (ok, message) => { if (!ok) throw new Error(message); };
  const browser = page.context().browser(), results = [];
  for (const mode of ['mobile-desktop', 'mobile', 'desktop']) {
    for (const theme of ['dark', 'light']) {
      const viewport = { width:mode === 'mobile' ? 390 : mode === 'desktop' ? 1280 : 980, height:850 };
      const context = await browser.newContext({viewport,hasTouch:true,isMobile:mode==='mobile',
        ...(mode==='mobile'?{userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'}:{})});
      const tab = await context.newPage();
      let cdp;
      try {
        cdp = await context.newCDPSession(tab);
        await cdp.send('Emulation.setDeviceMetricsOverride',{...viewport,deviceScaleFactor:1,mobile:mode === 'mobile'});
        await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
        const errors = [];
        tab.on('pageerror', e => errors.push(e.message));
        await tab.route(/fonts\.(googleapis|gstatic)\.com/, route => route.abort());
        await tab.addInitScript(theme => {
          localStorage.setItem('edgeos:theme',theme);
          localStorage.setItem('edgeos:sidebar:pinned','false');
          localStorage.setItem('edgeos:timeRange','all');
        }, theme);
        await tab.goto(baseUrl,{waitUntil:'domcontentloaded',timeout:30000});
        console.log('UI-18 initialized:',mode,theme);
        await tab.mouse.move(viewport.width-15,30);
        await tab.waitForFunction(() => !!document.querySelector('#eq-canvas')._equityLayout);
        await tab.waitForTimeout(400);
        await tab.evaluate(() => {
          window.__eqEvents = [];
          const canvas = document.querySelector('#eq-canvas');
          for (const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture']) {
            canvas.addEventListener(type, e => {
              if (e.pointerType !== 'touch') return;
              window.__eqEvents.push({type, id:e.pointerId, x:e.clientX, y:e.clientY, trusted:e.isTrusted});
            });
          }
        });
        const canvas = tab.locator('#eq-canvas'), tooltip = tab.locator('.eq-tooltip');
        const box = await canvas.boundingBox();
        const geometry = await canvas.evaluate(el => ({width:el._equityLayout.width,left:el._equityLayout.leftPad,right:el._equityLayout.rightPad,top:el._equityLayout.topPad}));
        const visiblePlotW = Math.min(geometry.width-geometry.left-geometry.right,viewport.width-box.x-geometry.left-geometry.right);
        const x = fraction => box.x+geometry.left+fraction*visiblePlotW;
        const y = box.y+geometry.top+16;
        const touch = async (type, tx, ty=y) => {
          const expectsDown = type === 'touchStart' && await canvas.evaluate((el, point) => document.elementFromPoint(point.x, point.y) === el, {x:tx,y:ty});
          const downs = expectsDown ? await tab.evaluate(() => window.__eqEvents.filter(e=>e.type==='pointerdown').length) : 0;
          await cdp.send('Input.dispatchTouchEvent',{type, touchPoints:['touchEnd','touchCancel'].includes(type) ? [] : [{x:tx,y:ty}]});
          if (expectsDown) await tab.waitForFunction(count=>window.__eqEvents.filter(e=>e.type==='pointerdown').length>count, downs);
          await tab.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        };
        const selected = async () => {
          const event = await tab.evaluate(() => window.__eqEvents.filter(e=>e.type==='pointerdown'||e.type==='pointermove').at(-1));
          assert(event.x >= 0 && event.x < viewport.width,'Touch input must stay within the visible device viewport');
          const expected = await canvas.evaluate((el, clientX) => {
            const l = el._equityLayout, n = l.series.length, mx = clientX-el.getBoundingClientRect().left;
            const idx = Math.round(Math.max(0,Math.min(1,(mx-l.leftPad)/(l.width-l.leftPad-l.rightPad)))*(n-1));
            return el._equityLayout.series[idx].d;
          },event.x);
          if(!await tooltip.isVisible())throw Error('Touch details hidden: '+JSON.stringify(await canvas.evaluate(el=>({events:window.__eqEvents.slice(-8),box:el.getBoundingClientRect().toJSON(),tip:el._tooltip?.style.cssText,layout:!!el._equityLayout}))));
          assert(await tooltip.locator('.eq-tooltip-date').textContent() === expected,'Touch must select the nearest point by plotted horizontal position');
          return expected;
        };
        const fingerprint = () => canvas.evaluate(async el => {
          const bytes = new TextEncoder().encode(JSON.stringify({series:el._equityLayout.series,vals:el._equityLayout.vals,ticks:el._equityLayout.ticks,peaks:el._equityLayout.peakIndices}));
          return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
        });
        await tab.mouse.move(x(.4),y);
        assert(await tooltip.isVisible(),'Existing mouse hover must show details');
        const mouseBefore = await tooltip.textContent();
        await tab.mouse.move(viewport.width-15,30);
        assert(!await tooltip.isVisible(),'Existing mouse leave must hide hover details');
        const basePixels = await canvas.evaluate(el=>el.toDataURL());
        const dataBefore = await fingerprint();
        await touch('touchStart',x(.12));
        const dates = [await selected()];
        for (const fraction of [.28,.47,.68,.87]) {
          await touch('touchMove',x(fraction)); dates.push(await selected());
        }
        assert(new Set(dates).size === 5,'Continuous contact must update across several data points');
        const heldPixels = await canvas.evaluate(el=>el.toDataURL());
        assert(heldPixels !== basePixels,'Touch selection must draw the existing crosshair/point marker');
        await touch('touchEnd'); await tab.waitForTimeout(250);
        assert(await tooltip.isVisible(),'Release must retain the final readable selection');
        assert(await tooltip.locator('.eq-tooltip-date').textContent() === dates.at(-1),'Release must retain the final point');
        assert(await canvas.evaluate(el=>el.toDataURL()) === heldPixels,'Release must retain the selected marker/crosshair');
        const releasedId = await tab.evaluate(() => window.__eqEvents.find(e=>e.type==='pointerdown').id);
        assert(!await canvas.evaluate((el,id)=>el.hasPointerCapture(id),releasedId),'Pointer up must release capture');
        await tab.screenshot({path:`C:/Users/Administrator/Documents/site/ui18-${mode}-${theme}.png`});
        await touch('touchStart',x(.35)); const tapped = await selected(); await touch('touchEnd');
        assert(await tooltip.locator('.eq-tooltip-date').textContent() === tapped,'Single-tap selection must still work');
        await touch('touchStart',x(.3)); await touch('touchMove',x(.55));
        const cancelled = await selected(); await touch('touchCancel');
        const cancelledId = await tab.evaluate(() => window.__eqEvents.filter(e=>e.type==='pointerdown').at(-1).id);
        assert(!await canvas.evaluate((el,id)=>el.hasPointerCapture(id),cancelledId),'Cancellation must release capture');
        await touch('touchStart',x(.75)); const next = await selected(); await touch('touchEnd');
        assert(next !== cancelled,'A new gesture must work after cancellation');
        await tab.mouse.move(x(.4),y);
        assert(await tooltip.textContent() === mouseBefore,'Mouse hover values and behavior must remain unchanged after touch');
        await tab.mouse.move(viewport.width-15,30);
        assert(!await tooltip.isVisible(),'Mouse leave must still clear the hover selection');
        assert(await canvas.evaluate(el=>el.toDataURL()) === basePixels,'Chart axes, series and base pixels must be unchanged');
        assert(await fingerprint() === dataBefore,'Series, values, ticks and peak indices must be unchanged');
        const scroll = tab.locator('.canvas');
        const swipe = async (sx,sy) => {
          await scroll.evaluate(el=>{el.scrollTop=0;});
          await touch('touchStart',sx,sy);
          for (const step of [20,40,70,100]) await touch('touchMove',sx,sy-step);
          await touch('touchEnd'); await tab.waitForTimeout(150);
          const offset = await scroll.evaluate(el=>el.scrollTop);
          assert(offset > 10,'Ordinary vertical touch scrolling must remain usable');
          await scroll.evaluate(el=>{el.scrollTop=0;});
          return offset;
        };
        const verticalInside = await swipe(x(.5),box.y+200);
        const verticalMargin = await swipe(box.x+24,box.y+200);
        const verticalOutside = await swipe(viewport.width-40,box.y-30);
        await touch('touchStart',x(.6)); await selected(); await touch('touchEnd');
        const year = tab.locator('#overview .time-btn[data-range="1y"]');
        await year.scrollIntoViewIfNeeded();
        const yearBox = await year.boundingBox();
        await touch('touchStart',yearBox.x+yearBox.width/2,yearBox.y+yearBox.height/2); await touch('touchEnd');
        assert(await tab.evaluate(()=>localStorage.getItem('edgeos:timeRange')) === '1y','Existing range tap must still work');
        assert(!await tooltip.isVisible(),'Range activation must clear retained details from the previous range');
        await tab.locator('#overview .time-btn[data-range="all"]').focus(); await tab.keyboard.press('Enter');
        assert(await tab.evaluate(()=>localStorage.getItem('edgeos:timeRange')) === 'all','Existing range keyboard activation must work');
        assert(await fingerprint() === dataBefore,'Restoring the range must preserve the original chart data');
        const events = await tab.evaluate(()=>window.__eqEvents);
        assert(events.some(e=>e.type==='pointercancel'),'Native vertical pan/cancel must be observed');
        assert(events.every(e=>e.trusted),'Touch evidence must use browser-native CDP inputs');
        assert(!errors.length,'Page errors: '+errors.join('; '));
        results.push({mode,theme,dates,dataFingerprint:dataBefore,verticalInside,verticalMargin,verticalOutside,events,passed:true});
        console.log('UI-18 passed:',mode,theme);
      } finally { await cdp?.detach(); await context.close(); }
    }
  }
  return {passed:results.length,gate:'Installed Chrome with native DevTools Protocol mouse/touch input',physicalAndroid:'not claimed',results};
}
