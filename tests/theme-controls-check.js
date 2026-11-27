/* Run in installed Chrome through the existing owned DevTools Protocol runner. */
async (page) => {
  const results = [];
  await page.route(/fonts\.(googleapis|gstatic)\.com/, route => route.abort());
  const rgb = color => color.match(/[\d.]+/g).slice(0, 3).map(Number);
  const luminance = color => rgb(color).map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
  const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + .05) / (Math.min(luminance(a), luminance(b)) + .05);
  for (const mode of ['mobile-desktop', 'mobile', 'desktop']) {
    for (const theme of ['dark', 'light']) {
      for (const reduced of [false, true]) {
        const width = mode === 'mobile' ? 390 : mode === 'desktop' ? 1280 : 980;
        const cdp = await page.context().newCDPSession(page), failures = [], states = [], controls = {};
        const check = (ok, message) => { if (!ok) failures.push(message); };
        try {
          await cdp.send('Emulation.setDeviceMetricsOverride', { width, height:850, deviceScaleFactor:1, mobile:mode === 'mobile' });
          await cdp.send('Emulation.setTouchEmulationEnabled', { enabled:true, maxTouchPoints:2 });
          const media = color => cdp.send('Emulation.setEmulatedMedia', { features:[{name:'prefers-reduced-motion',value:reduced ? 'reduce' : 'no-preference'},{name:'prefers-color-scheme',value:color}] });
          await media(theme);
          await page.addInitScript(theme => { localStorage.setItem('edgeos:theme', theme); localStorage.setItem('edgeos:sidebar:pinned','false'); localStorage.setItem('edgeos:timeRange','all'); }, theme);
          await page.goto('http://127.0.0.1:8770/', { waitUntil:'domcontentloaded', timeout:30000 });
          console.log('Theme initialized',mode,theme,reduced ? 'reduced' : 'normal');
          await page.bringToFront();
          await page.waitForFunction(() => document.querySelector('#eq-canvas')?._equityLayout);
          await page.mouse.move(width - 10, 25); await page.waitForTimeout(450);
          const readStyle = locator => locator.evaluate(el => { const c=getComputedStyle(el); return {bg:c.backgroundColor,ink:c.color,border:c.borderColor,outline:c.outlineStyle,outlineWidth:parseFloat(c.outlineWidth),outlineColor:c.outlineColor,focus:el.matches(':focus-visible')}; });
          const checkpoint = async state => {
            const item = await page.evaluate(() => {
              const color = selector => getComputedStyle(document.querySelector(selector));
return {page:color('body').backgroundColor,card:color('#overview .card').backgroundColor,kpi:color('.kpi-cell').backgroundColor,rail:color('.rail').backgroundColor,nav:color('.rail-link.active').backgroundColor,navInk:color('.rail-link.active').color,navIcon:color('.rail-link.active svg').stroke,navMarker:getComputedStyle(document.querySelector('.rail-link.active'),'::before').content,pinFill:color('#pin-toggle svg path').fill,pinPressed:document.querySelector('#pin-toggle').getAttribute('aria-pressed'),pinLabel:document.querySelector('#pin-toggle').getAttribute('aria-label'),square:color('.brand-sq').color,os:color('.brand-os').color,width:document.querySelector('.rail').getBoundingClientRect().width,pinned:document.querySelector('.shell').classList.contains('rail-pinned')};
            });
            states.push({state,...item}); return item;
          };
          const fingerprint = () => page.evaluate(() => { const l=document.querySelector('#eq-canvas')._equityLayout; return JSON.stringify({vals:l.vals,peakIndices:l.peakIndices,range:l.range}); });
          const originalData = await fingerprint();
          const activate = async locator => {
            if (mode === 'desktop') return locator.click();
            await locator.scrollIntoViewIfNeeded(); const b=await locator.boundingBox();
            await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});
            await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
            await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          };
          const compact = await checkpoint('collapsed');
          await page.mouse.move(25,110); await page.waitForTimeout(1000);
          await page.waitForFunction(() => Math.abs(document.querySelector('.rail').getBoundingClientRect().width-220)<1);
          const hover = await checkpoint('hover');
          check(Math.abs(hover.width-220)<1,'Native mouse dwell must still expand');
          const pin=page.locator('#pin-toggle');
          controls.pinNormal=await readStyle(pin);
          await pin.hover(); await page.waitForTimeout(220); controls.pinHover=await readStyle(pin);
          await activate(pin); await page.mouse.move(width-10,25); await page.waitForTimeout(450);
          if(mode!=='desktop') {
            await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:width-10,y:25}]});
            await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
          }
          const pinned=await checkpoint('pinned'); check(pinned.pinned,'Pin activation must still pin');
          await page.screenshot({path:'C:/Users/Administrator/Documents/site/ui04-05-'+mode+'-'+theme+'-'+(reduced?'reduced':'normal')+'.png'});
          controls.pinSelected=await readStyle(pin);
          await page.keyboard.press('Tab'); await pin.focus(); controls.pinFocus=await readStyle(pin);
          await page.keyboard.press('Enter'); await page.mouse.move(width-10,25); await page.waitForTimeout(600);
          const unpinned=await checkpoint('unpinned'); check(!unpinned.pinned && Math.abs(unpinned.width-55)<1,'Unpin must restore compact sidebar');
          check(await fingerprint()===originalData,'Pin/unpin must preserve curve values and peak identities');
          check(states.filter(s=>!s.pinned).every(s=>s.nav===compact.nav && s.navInk===compact.navInk && s.navIcon===compact.navIcon),'Accepted unpinned navigation colors must remain constant');
          check(pinned.nav!==pinned.rail && pinned.navMarker==='none','Pinned selected navigation uses a distinct surface without a redundant left marker');
          check(contrast(pinned.navIcon,pinned.nav)>=3,'Pinned navigation blue indicator must remain distinguishable');
          check(pinned.pinFill!==hover.pinFill && pinned.pinFill!=='none','Pinned icon must visibly fill the sidebar pane');
          check(pinned.pinPressed==='true' && hover.pinPressed==='false' && unpinned.pinPressed==='false','Pin pressed state must track pin/unpin');
          check(pinned.pinLabel==='Unpin sidebar' && hover.pinLabel==='Pin sidebar','Pin action must be named clearly');
          check(states.every(s=>contrast(s.navInk,s.nav)>=4.5),'Selected navigation text must be readable in both themes');
          const warnings=await page.locator('#alerts li > div > div, #alerts li > .pill').evaluateAll(items=>items.map(el=>({ink:getComputedStyle(el).color,bg:getComputedStyle(el.matches('.pill') ? el : el.closest('.card')).backgroundColor})));
          check(warnings.length>0 && warnings.every(s=>contrast(s.ink,s.bg)>=4.5),'Needs attention titles and descriptions must be readable in both themes');
          if (theme==='light') {
            check(luminance(compact.page)>luminance(compact.card) && luminance(compact.page)>luminance(compact.kpi),'Light page must be brighter than cards and KPIs');
            check([compact,hover,unpinned].every(s=>s.rail===s.page),'Unpinned light sidebar must match the page, including hover');
            check(luminance(pinned.rail)<luminance(pinned.page),'Pinned light sidebar must be darker than page');
            check(states.every(s=>contrast(s.navInk,s.nav)>=4.5),'Selected navigation text must be readable');
          } else {
            check(compact.page==='rgb(23, 23, 25)' && compact.card==='rgb(19, 18, 23)' && compact.kpi==='rgb(33, 32, 35)','Accepted dark surfaces must remain unchanged');
            check(compact.rail===compact.page && hover.rail===compact.card && pinned.rail===compact.card,'Accepted dark sidebar surfaces must remain unchanged');
          }
          check(states.every(s=>s.square==='rgb(255, 255, 255)' && s.os==='rgb(255, 255, 255)'),theme+': compact eos and expanded os must be white');
          const year=page.locator('#overview .time-btn[data-range="1y"]'), all=page.locator('#overview .time-btn[data-range="all"]');
          await year.scrollIntoViewIfNeeded(); controls.rangeNormal=await readStyle(year); controls.rangeSelected=await readStyle(all);
          await year.hover(); await page.waitForTimeout(220); controls.rangeHover=await readStyle(year);
          await page.mouse.move(width-10,25); await page.keyboard.press('Tab'); await year.focus(); controls.rangeFocus=await readStyle(year);
          await activate(year); check(await page.evaluate(()=>localStorage.getItem('edgeos:timeRange'))==='1y','Range pointer activation must work');
          await year.focus(); await page.keyboard.press('ArrowRight');
          check(await page.evaluate(()=>localStorage.getItem('edgeos:timeRange')==='1q' && document.activeElement.dataset.range==='1q'),'Right arrow must focus and select the next range');
          await page.keyboard.press('ArrowLeft');
          check(await page.evaluate(()=>localStorage.getItem('edgeos:timeRange')==='1y' && document.activeElement.dataset.range==='1y'),'Left arrow must focus and select the previous range');
          await page.locator('#overview .time-btn[data-range="1d"]').focus(); await page.keyboard.press('ArrowRight');
          check(await page.evaluate(()=>localStorage.getItem('edgeos:timeRange')==='all' && document.activeElement.dataset.range==='all'),'Range arrows must wrap at the last option');
          await page.keyboard.press('ArrowLeft');
          check(await page.evaluate(()=>localStorage.getItem('edgeos:timeRange')==='1d' && document.activeElement.dataset.range==='1d'),'Range arrows must wrap at the first option');
          await all.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
          check(await page.locator('#overview .time-btn[data-range][aria-pressed="true"]').count()===1,'Range selection must expose one pressed option');
          await year.evaluate(el=>el.disabled=true); await page.keyboard.press('ArrowRight');
          check(await page.evaluate(()=>localStorage.getItem('edgeos:timeRange')==='1q'),'Range arrows must skip disabled options');
          await year.evaluate(el=>el.disabled=false); await all.focus(); await page.keyboard.press('Enter');
          await page.keyboard.press('Control+ArrowRight');
          check(await page.evaluate(()=>localStorage.getItem('edgeos:timeRange'))==='all','Modified arrow shortcuts must not change the range');
          check(await fingerprint()===originalData,'Keyboard range restore must preserve chart values');
          await activate(page.locator('.rail-link[data-section="settings"]'));
          const own=page.locator('.time-btn[data-theme-val="'+theme+'"]'); await own.scrollIntoViewIfNeeded(); controls.themeSelected=await readStyle(own);
          const other=theme==='light' ? 'dark' : 'light';
          await activate(page.locator('.time-btn[data-theme-val="'+other+'"]'));
          check(await page.evaluate(()=>document.documentElement.dataset.theme)===other,'Theme pointer activation must work');
          await own.focus(); await page.keyboard.press('Enter');
          check(await page.evaluate(()=>document.documentElement.dataset.theme)===theme,'Theme keyboard activation must work');
          await page.keyboard.press('ArrowRight');
          const nextTheme=theme==='light' ? 'dark' : 'system';
          check(await page.evaluate(t=>localStorage.getItem('edgeos:theme')===t && document.activeElement.dataset.themeVal===t,nextTheme),'Right arrow must focus and select the next theme');
          await page.keyboard.press('ArrowLeft');
          check(await page.evaluate(t=>localStorage.getItem('edgeos:theme')===t && document.activeElement.dataset.themeVal===t,theme),'Left arrow must restore the previous theme');
          await page.mouse.move(width-10,25); await own.focus(); controls.themeFocus=await readStyle(own);
          {
            for (const name of ['rangeNormal','rangeSelected','themeSelected','pinNormal','pinSelected']) check(contrast(controls[name].ink,controls[name].bg)>=4.5,name+': readable normal/selected contrast');
            for (const name of ['rangeHover','pinHover']) check(controls[name].ink==='rgb(255, 255, 255)' && contrast(controls[name].ink,controls[name].bg)>=4.5,name+': white hover text/icons on contrasting surface');
            for (const name of ['rangeFocus','themeFocus','pinFocus']) check(controls[name].focus && controls[name].outlineWidth>=2 && controls[name].outline!=='none',name+': visible keyboard focus');
            const palette=await page.evaluate(()=>{const s=getComputedStyle(document.documentElement);return {selected:s.getPropertyValue('--control').trim(),normal:s.getPropertyValue('--raised').trim()};});
            const canonical=hex=>'rgb('+hex.replace('#','').match(/../g).map(x=>parseInt(x,16)).join(', ')+')';
            for(const name of ['rangeSelected','themeSelected','pinSelected']) check(controls[name].bg===canonical(palette.selected),name+': selection must stay grey after pointer leaves');
            for(const name of ['rangeNormal','pinNormal']) check(controls[name].bg===canonical(palette.normal),name+': unselected surface must match the shared style');
          }
          await activate(page.locator('.time-btn[data-theme-val="system"]')); await media(other);
          await page.waitForFunction(t=>document.documentElement.dataset.theme===t,other);
          check(await page.evaluate(()=>localStorage.getItem('edgeos:theme'))==='system','System theme choice must persist');
          await media(theme); await activate(page.locator('.rail-link[data-section="overview"]')); await page.waitForTimeout(450);
          check(await fingerprint()===originalData,'Theme and navigation must preserve chart values');
          await activate(page.locator('.rail-link[data-section="strategy-library"]'));
          await page.locator('#library-tabs button').first().focus(); await page.keyboard.press('ArrowRight');
          check(await page.evaluate(()=>document.activeElement.dataset.tab==='live-monitor' && document.activeElement.classList.contains('active') && document.activeElement.getAttribute('aria-pressed')==='true'),'Library arrows must select and highlight Live Monitor');
          await page.keyboard.press('ArrowLeft');
          check(await page.evaluate(()=>document.activeElement.dataset.tab==='library' && document.querySelectorAll('#library-tabs button.active').length===1),'Library arrows must restore one selected Library option');
          results.push({mode,theme,reduced,states,controls,failures,passed:!failures.length});
          console.log('UI-04/UI-05',mode,theme,reduced?'reduced':'normal',failures.length?'FAIL: '+failures.join('; '):'PASS');
        } finally { await cdp.detach(); }
      }
    }
  }
  return {passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed).length,gate:'Installed Chrome with native DevTools Protocol input',physicalAndroid:'not claimed',results};
}
