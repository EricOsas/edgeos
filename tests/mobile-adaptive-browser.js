/* Run with the installed Chrome/CDP browser. No browser dependency is shipped. */
async (page, { baseUrl = 'http://127.0.0.1:8770/', outputDir, onlyProfiles } = {}) => {
  const assert = (ok, message) => { if (!ok) throw new Error(message); };
  const browser = page.context().browser(), results = [];
  const mobileUA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
  const desktopUA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
  const profiles = [
    ...[320,375,390,430,600,768,1024].map(width => ({name:'mobile-'+width,width,height:width===1024?768:844,mobile:true})),
    {name:'landscape',width:850,height:390,mobile:true},
    {name:'short-keyboard',width:390,height:320,mobile:true},
    {name:'desktop-site',width:980,height:850,mobile:false,touch:true},
    {name:'narrow-pinned-desktop',width:600,height:800,mobile:false,pin:true},
    {name:'wide-desktop',width:1440,height:900,mobile:false,pin:true},
    {name:'hybrid',width:768,height:800,mobile:false,touch:true},
    {name:'reduced-mobile',width:390,height:844,mobile:true,reduced:true}
  ];
  for (const p of profiles.filter(p=>!onlyProfiles||onlyProfiles.includes(p.name))) for (const theme of ['light','dark']) {
    const context = await browser.newContext({viewport:{width:p.width,height:p.height},userAgent:p.mobile ? mobileUA : desktopUA,
      hasTouch:!!(p.mobile||p.touch),isMobile:p.mobile,reducedMotion:p.reduced?'reduce':'no-preference'});
    const tab = await context.newPage(), errors = [], checks = [];
    tab.on('pageerror',error => errors.push(error.message));
    const cdp = await context.newCDPSession(tab);
    const touch = (type,x,y) => cdp.send('Input.dispatchTouchEvent',{type,touchPoints:['touchEnd','touchCancel'].includes(type)?[]:[{x,y}]});
    const tap = async locator => {
      await locator.scrollIntoViewIfNeeded(); const b=await locator.boundingBox();
      await touch('touchStart',b.x+b.width/2,b.y+b.height/2); await touch('touchEnd');
    };
    const wait = () => tab.waitForTimeout(p.reduced?60:420);
    const state = () => tab.evaluate(() => ({mode:document.documentElement.dataset.presentation,
      pin:document.querySelector('.shell').classList.contains('rail-pinned'),
      expanded:document.querySelector('.rail').classList.contains('rail-expanded'),
      rail:document.querySelector('.rail').getBoundingClientRect().width,
      canvasX:document.querySelector('.canvas').getBoundingClientRect().x,
      stored:localStorage.getItem('edgeos:sidebar:pinned')}));
    const fit = async label => {
      const sizes = await tab.evaluate(() => {
        const box=document.querySelector('.canvas');
        const bad=[...document.querySelectorAll('.section')].filter(e=>getComputedStyle(e).display!=='none')
          .flatMap(e=>[...e.querySelectorAll('.card,.time-range,.title-row,input')])
          .filter(e=>e.getBoundingClientRect().width && e.scrollWidth>e.clientWidth+1).map(e=>e.id||e.className);
        return {page:document.documentElement.scrollWidth,viewport:innerWidth,content:box.clientWidth,scroll:box.scrollWidth,bad};
      });
      assert(sizes.page<=sizes.viewport+1 && sizes.scroll<=sizes.content+1 && !sizes.bad.length, label+' overflow '+JSON.stringify(sizes));
      checks.push({label,...sizes});
    };
    const screenshot = async suffix => { if(outputDir) await tab.screenshot({path:`${outputDir}/${p.name}-${theme}-${suffix}.png`}); };
    try {
      await tab.addInitScript(({theme,pin})=>{
        localStorage.setItem('edgeos:theme',theme); localStorage.setItem('edgeos:sidebar:pinned',String(pin));localStorage.setItem('edgeos:timeRange','all');
      },{theme,pin:!!(p.pin||p.mobile)});
      await tab.goto(baseUrl,{waitUntil:'networkidle'});
      await tab.waitForFunction(()=>document.querySelector('#eq-canvas')?._equityLayout);
      await wait();
      const initial=await state();
      assert(initial.mode===(p.mobile?'mobile':'desktop'),'presentation mode');
      assert(initial.pin===!!p.pin,'desktop preference or mobile no-pin');
      assert(await tab.locator('#pin-toggle').isVisible() === !!p.pin,'initial pin visibility');
      const railLayout=await tab.locator('.rail').evaluate(el=>{
        const badge=el.querySelector('.brand-sq').getBoundingClientRect(),link=el.querySelector('.rail-link').getBoundingClientRect(),icon=el.querySelector('.rail-link svg').getBoundingClientRect();
        return {buttons:getComputedStyle(el,'::-webkit-scrollbar-button').display,standard:CSS.supports('scrollbar-color','auto'),badgeLeft:badge.left,linkLeft:link.left,linkWidth:link.width,iconCenter:icon.left+icon.width/2,badgeCenter:badge.left+badge.width/2,linkRight:link.right,contentRight:el.getBoundingClientRect().left+el.clientWidth};
      });
      assert(railLayout.buttons==='none'||railLayout.standard,'no duplicated scrollbar arrow buttons');
      if(!p.pin&&!p.mobile)assert(railLayout.linkWidth===34&&railLayout.linkLeft===railLayout.badgeLeft&&Math.abs(railLayout.iconCenter-railLayout.badgeCenter)<0.1&&railLayout.linkRight<=railLayout.contentRight,'collapsed rail alignment '+JSON.stringify(railLayout));
      checks.push({railLayout});
      await fit('Overview initial');
      if ([320,390,430,600,768,1024,1440].includes(p.width)) await screenshot('overview');
      const equityBefore=await tab.locator('#eq-canvas').evaluate(e=>JSON.stringify({vals:e._equityLayout.vals,peakIndices:e._equityLayout.peakIndices,range:e._equityLayout.range}));

      const edge=tab.locator('.rail-edge');
      // Native empty-space touch, not a second click/gesture handler.
      if (p.mobile && p.height>500 && p.width>=600) {
        const y=await tab.locator('.rail .divider').evaluate(e=>e.getBoundingClientRect().bottom+20);
        await touch('touchStart',22,y);await touch('touchEnd');await wait();
        assert((await state()).expanded,'empty rail space opens');
        await tab.keyboard.press('Escape');await wait();
      }
      if(p.mobile&&p.width<600){
        await tap(tab.locator('#phone-more'));await wait();
        assert((await state()).expanded,'phone More opens sidebar');
      }else{
        await edge.focus();await tab.keyboard.press('ArrowRight');await wait();
        const open=await state();
        assert(open.expanded,'keyboard edge expansion');
        assert(Math.abs(open.canvasX-((p.mobile&&p.width>=600)||p.pin?220:55))<1,'overlay versus shift');
      }
      if(p.mobile) assert(!await tab.locator('#pin-toggle').isVisible(),'no mobile pin');
      if(p.name==='mobile-390'||p.name==='mobile-768') await screenshot('expanded');
      const settings=tab.locator('.rail-link[data-section="settings"]');
      if(p.mobile||p.touch) await tap(settings);else await settings.click();
      await wait();
      assert((await state()).expanded === (p.mobile?p.width>=600:true),'destination persistence');
      await fit('Settings');
      const lastTheme=tab.locator('#theme-options button').last();await lastTheme.focus();await lastTheme.scrollIntoViewIfNeeded();
      const focusBox=await lastTheme.boundingBox();assert(focusBox.y>=0 && focusBox.y+focusBox.height<=p.height+1,'theme reachable');
      if(p.name==='landscape'||p.name==='short-keyboard') await screenshot('settings');
      await tab.keyboard.press('Escape');await wait();
      if(!p.pin) assert(!(await state()).expanded,'Escape dismisses');
      if(p.mobile&&p.width<600)await tap(tab.locator('#phone-more'));
      await tab.locator('.rail-link[data-section="strategy-library"]').click();await wait();
      await fit('Library');
      if(await tab.locator('#lib-search-panel').evaluate(e=>e.hidden))await tab.locator('#lib-search-toggle').click();
      const input=tab.locator('#lib-filter');await input.focus();await input.fill('');await fit('Focused search');
      const libraryGrid=await tab.locator('#library-cards').evaluate(e=>({columns:getComputedStyle(e).gridTemplateColumns.split(' ').length,client:e.clientWidth,scroll:e.scrollWidth}));
      assert(libraryGrid.scroll<=libraryGrid.client+1,'library card grid stays contained');
      if(p.width<=560)assert(libraryGrid.columns===2,'phone library keeps two cards per row');
      if(p.mobile&&p.width<600)await tap(tab.locator('#phone-more'));
      await tab.locator('.rail-link[data-section="overview"]').click();await wait();
      const equityAfter=await tab.locator('#eq-canvas').evaluate(e=>JSON.stringify({vals:e._equityLayout.vals,peakIndices:e._equityLayout.peakIndices,range:e._equityLayout.range}));
      assert(equityBefore===equityAfter,'navigation/layout preserve chart data');
      if(p.mobile) {
        if(p.width<600)await tap(tab.locator('#phone-more'));else{await edge.focus();await tab.keyboard.press('ArrowRight');}
        await wait();
        await tab.reload({waitUntil:'networkidle'});await wait();
        assert(!(await state()).expanded && (await state()).stored==='true','mobile reload collapses without changing desktop preference');
      }
      if(p.name==='desktop-site'||p.name==='hybrid'||p.name==='wide-desktop'||p.name==='narrow-pinned-desktop') {
        await edge.focus();await tab.keyboard.press('ArrowRight');await wait();
        const pin=tab.locator('#pin-toggle');await pin.focus();await tab.keyboard.press('Enter');await wait();
        if(!(await state()).pin){await tab.keyboard.press('Enter');await wait();}
        const focus=await pin.evaluate(e=>{
          const r=e.getBoundingClientRect(), c=getComputedStyle(e);const margin=parseFloat(c.outlineOffset)+parseFloat(c.outlineWidth);
          const clips=[];for(let a=e.parentElement;a;a=a.parentElement){const s=getComputedStyle(a);if(/auto|hidden|clip|scroll/.test(s.overflow+s.overflowX+s.overflowY)){const b=a.getBoundingClientRect();if(r.top-margin<b.top||r.bottom+margin>b.bottom||r.left-margin<b.left||r.right+margin>b.right)clips.push(a.className);}}
          return {visible:e.matches(':focus-visible'),outline:c.outlineStyle,clips};
        });
        assert(focus.visible&&focus.outline==='solid'&&!focus.clips.length,'complete pin keyboard outline '+JSON.stringify(focus));
        const marker=await tab.locator('.rail-link.active').evaluate(e=>{const s=getComputedStyle(e,'::before');return {height:s.height,width:s.width,radius:s.borderRadius,top:s.top,itemHeight:e.getBoundingClientRect().height};});
        assert(marker.height==='18px'&&marker.width==='3px'&&marker.radius==='999px'&&Math.abs(parseFloat(marker.top)-marker.itemHeight/2)<0.1,'centered pin marker '+JSON.stringify(marker));
        checks.push({focus,marker});await fit('Pinned desktop');await screenshot('pin-focus');
      }
      if(p.name==='desktop-site'||p.name==='hybrid') {
        // Unpin before testing the accepted hover and drag lifecycle.
        if((await state()).pin) await tab.locator('#pin-toggle').click();
        await tab.keyboard.press('Escape');await wait();
        await tab.mouse.move(p.width-10,10);await tab.mouse.move(20,120);await tab.waitForTimeout(300);
        assert(!(await state()).expanded,'hover dwell excludes passing mouse');
        await tab.waitForTimeout(650);assert((await state()).expanded,'attached mouse hover remains usable');
        await tab.mouse.move(p.width-10,10);await wait();assert(!(await state()).expanded,'mouse leave dismisses');
        let b=await edge.boundingBox();const x=b.x+b.width/2,y=Math.min(b.y+90,p.height-20);
        await tab.mouse.move(x,y);await tab.mouse.down();await tab.mouse.move(x+75,y);await tab.waitForTimeout(60);
        const middle=await state();assert(middle.rail>55&&middle.rail<220,'continuous intermediate drag geometry');checks.push({dragMiddle:middle});
        await screenshot('drag-middle');await tab.mouse.move(x+190,y);await tab.mouse.up();await wait();assert((await state()).expanded,'full drag hold');
        await tab.mouse.move(p.width-10,10);await wait();assert((await state()).expanded,'hold before mouse re-entry');
        await tab.mouse.move(20,120);await tab.mouse.move(p.width-10,10);await wait();assert(!(await state()).expanded,'fresh entry then leave releases hold');
        b=await edge.boundingBox();await touch('touchStart',b.x+b.width/2,y);await touch('touchMove',b.x+65,y);await touch('touchCancel');await wait();assert(!(await state()).expanded,'drag cancellation restores previous state');
        const chart=tab.locator('#eq-canvas');await chart.scrollIntoViewIfNeeded();const cb=await chart.boundingBox();
        const cx=cb.x+Math.min(cb.width-30,115),cy=Math.max(5,cb.y+40);
        await chart.evaluate(el=>el.addEventListener('pointerdown',e=>{window.__reviewPointer=e.pointerId;},{passive:true}));
        await touch('touchStart',cx,cy);await touch('touchMove',cx+20,cy);await tab.waitForTimeout(60);
        assert(await tab.locator('.eq-tooltip').isVisible(),'native chart touch scrub');
        const selected=await tab.locator('.eq-tooltip-date').textContent();
        await touch('touchEnd');await tab.waitForTimeout(60);
        assert(await tab.locator('.eq-tooltip').isVisible()&&await tab.locator('.eq-tooltip-date').textContent()===selected,'release retains readable final point');
        assert(!await chart.evaluate(el=>el.hasPointerCapture(window.__reviewPointer)),'release ends pointer capture');
        await touch('touchStart',cx,cy);await touch('touchMove',cx+10,cy);await touch('touchCancel');
        assert(!await chart.evaluate(el=>el.hasPointerCapture(window.__reviewPointer)),'cancellation ends pointer capture');
        await touch('touchStart',cx+45,cy);await touch('touchEnd');
        assert(await tab.locator('.eq-tooltip-date').textContent()!==selected,'new gesture works after cancellation');
        const heldPixels=await chart.evaluate(el=>el.toDataURL());
        const outsideX=(await tab.locator('.canvas').boundingBox()).x+8;
        await touch('touchStart',outsideX,Math.min(p.height-15,cy));await touch('touchEnd');
        assert(!await tab.locator('.eq-tooltip').isVisible(),'outside touch dismisses retained details');
        assert(await chart.evaluate(el=>el.toDataURL())!==heldPixels,'outside touch clears selection marker');
        const nextBox=await chart.boundingBox();
        await touch('touchStart',nextBox.x+115,nextBox.y+40);await touch('touchEnd');
        assert(await tab.locator('.eq-tooltip').isVisible(),'inside touch selects again after outside dismissal');
        const scrolled=await tab.locator('.canvas').evaluate(e=>e.scrollTop);
        await touch('touchStart',p.width-35,Math.min(p.height-50,cy+100));await touch('touchMove',p.width-35,Math.max(30,cy-90));await touch('touchEnd');await wait();
        assert(await tab.locator('.canvas').evaluate(e=>e.scrollTop)>scrolled,'native vertical scrolling remains available');
      }
      assert(!errors.length,'browser errors '+errors.join(';'));
      results.push({profile:p.name,theme,passed:true,checks});
    } catch(error) {
      await screenshot('failure');results.push({profile:p.name,theme,passed:false,error:error.message,checks});
    } finally {await context.close();}
  }
  return {gate:'Installed Chrome via native CDP input; physical devices not claimed',passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed).length,results};
}
