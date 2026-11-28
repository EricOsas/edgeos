/* Installed Chrome/CDP input. Physical browser/OS acceptance remains separate. */
async (page,{baseUrl='http://127.0.0.1:8770/',outputDir,onlyProfiles}={})=>{
  const assert=(ok,message)=>{if(!ok)throw Error(message);};
  const profiles=[...[280,320,375,390,430,600].map(width=>({name:'phone-'+width,width,height:844,mobile:true,phone:true})),
    {name:'phone-landscape',width:850,height:390,mobile:true,phone:true},
    {name:'tablet-portrait',width:768,height:1024,mobile:true},
    {name:'tablet-landscape',width:1024,height:768,mobile:true},
    {name:'narrow-desktop',width:390,height:844},
    {name:'pinned-600',width:600,height:800,pinned:true},
    {name:'desktop-site',width:980,height:850,touch:true},
    {name:'wide-desktop',width:1440,height:900,pinned:true},
    {name:'hybrid',width:768,height:800,touch:true},
    {name:'phone-reduced',width:390,height:844,mobile:true,phone:true,reduced:true}];
  const results=[];
  for(const p of profiles.filter(p=>!onlyProfiles||onlyProfiles.includes(p.name)))for(const theme of ['light','dark']){
    const context=await page.context().browser().newContext({viewport:{width:p.width,height:p.height},hasTouch:!!(p.mobile||p.touch),isMobile:!!p.mobile,
      userAgent:p.mobile?'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      reducedMotion:p.reduced?'reduce':'no-preference'});
    const tab=await context.newPage(),cdp=await context.newCDPSession(tab),checks=[],errors=[];
    tab.on('pageerror',e=>errors.push(e.message));
    const settle=()=>tab.waitForTimeout(p.reduced?60:420);
    const touch=async(type,x,y)=>{await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:['touchEnd','touchCancel'].includes(type)?[]:[{x,y}]});await tab.evaluate(()=>new Promise(r=>requestAnimationFrame(r)));};
    const tap=async el=>{await el.scrollIntoViewIfNeeded();const b=await el.boundingBox();await touch('touchStart',b.x+b.width/2,b.y+b.height/2);await touch('touchEnd');};
    const shot=async name=>{if(outputDir)await tab.screenshot({path:`${outputDir}/${p.name}-${theme}-${name}.png`});};
    const state=()=>tab.evaluate(()=>({phone:document.documentElement.dataset.navigation==='phone',expanded:document.querySelector('.rail').classList.contains('rail-expanded'),pinned:document.querySelector('.shell').classList.contains('rail-pinned'),canvasX:document.querySelector('.canvas').getBoundingClientRect().x,railX:document.querySelector('.rail').getBoundingClientRect().x,railWidth:document.querySelector('.rail').getBoundingClientRect().width,stored:localStorage.getItem('edgeos:sidebar:pinned')}));
    const fit=async label=>{
      const x=await tab.evaluate(()=>{const c=document.querySelector('.canvas');return {viewport:innerWidth,page:document.documentElement.scrollWidth,client:c.clientWidth,scroll:c.scrollWidth};});
      assert(x.page<=x.viewport+1&&x.scroll<=x.client+1,label+' overflow '+JSON.stringify(x));checks.push({label,...x});
    };
    try{
      await tab.addInitScript(({theme,pinned})=>{
        localStorage.setItem('edgeos:theme',theme);localStorage.setItem('edgeos:sidebar:pinned',String(pinned));localStorage.setItem('edgeos:timeRange','all');
        const fill=CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...args){
          if(this.canvas.id==='eq-canvas'&&/^\d{4}-\d{2}-\d{2}$/.test(text)){
            const w=this.measureText(text).width,left=x-(this.textAlign==='right'?w:this.textAlign==='center'?w/2:0);
            (this.canvas.__dates??=[]).push({text,left,right:left+w,y});
          }
          return fill.call(this,text,x,y,...args);
        };
      },{theme,pinned:!!(p.pinned||p.mobile)});
      await tab.goto(baseUrl,{waitUntil:'networkidle'});await tab.waitForFunction(()=>document.querySelector('#eq-canvas')?._equityLayout);await settle();
      const initial=await state();assert(initial.phone===!!p.phone,'phone/tablet/Desktop-site classification');
      assert(initial.pinned===!!p.pinned,'pin preference boundary');
      assert(await tab.locator('#phone-nav').isVisible()===!!p.phone,'bottom navigation visibility');
      if(p.phone){
        assert(!await tab.locator('.rail').isVisible()&&initial.canvasX===0,'no collapsed rail or leftover page gutter');
        assert(await tab.locator('.rail').evaluate(e=>e.inert),'hidden menu is not keyboard reachable');
        assert(await tab.locator('#phone-nav').evaluate(e=>[...e.children].map(x=>x.textContent.trim()).join('|'))==='Overview|Strategy Library|Builder|Portfolio|More','full-label bottom bar order');
        assert(await tab.locator('.phone-link[data-section="strategy-library"]').getAttribute('aria-label')==='Strategy Library','full accessible Library name');
        await tab.evaluate(()=>document.fonts.ready.then(()=>true));
        const labels=await tab.locator('#phone-nav').evaluate(bar=>[...bar.children].map(control=>{
          const range=document.createRange();range.selectNodeContents(control.querySelector('span'));
          return {label:control.textContent.trim(),bounds:control.getBoundingClientRect().toJSON(),lines:[...range.getClientRects()].filter(r=>r.width>0).map(r=>r.toJSON()),font:parseFloat(getComputedStyle(control).fontSize)};
        }));
        assert(labels.every(x=>x.bounds.width>=44&&x.bounds.height>=44),'all five tap targets retain 44px minimum');
        assert(labels.every(x=>x.font>=10&&x.font<=12&&Math.abs(x.font-labels[0].font)<.01),'one shared readable text scale');
        assert(labels.every(x=>x.lines.length===1),'all full labels stay on one line');
        assert(labels.every(x=>x.lines[0].left>=-1&&x.lines[0].right<=p.width+1),'labels stay inside the viewport');
        const labelGap=Math.min(...labels.slice(1).map((x,i)=>x.lines[0].left-labels[i].lines[0].right));
        assert(labelGap>=(p.width>=300?-1:-6),'adjacent labels never collide ('+labelGap.toFixed(2)+'px at '+p.width+'px)');
        assert(labels.every(x=>Math.abs(x.bounds.width-labels[0].bounds.width)<1),'five equal navigation slots');
        const pitch=labels.map(x=>x.bounds.left+x.bounds.width/2);
        assert(pitch.slice(1).every((c,i)=>Math.abs((c-pitch[i])-(pitch[1]-pitch[0]))<1),'icons sit on one even five-column pitch');
        const navGeom=await tab.locator('#phone-nav').evaluate(bar=>{
          const rect=bar.getBoundingClientRect(),builder=bar.querySelector('[data-section="builder"]').getBoundingClientRect();
          const active=bar.querySelector('.active')||bar.querySelector('[aria-expanded="true"]')||bar.querySelector('.phone-link');
          const item=active.getBoundingClientRect(),icon=active.querySelector('svg').getBoundingClientRect(),label=active.querySelector('span').getBoundingClientRect();
          const pill=getComputedStyle(active,'::before');
          return {barCenter:rect.left+rect.width/2,builderCenter:builder.left+builder.width/2,itemBg:getComputedStyle(active).backgroundColor,
            tapHighlight:getComputedStyle(active).webkitTapHighlightColor,
            itemWidth:item.width,itemHeight:item.height,barHeight:rect.height,
            pill:{content:pill.content,width:parseFloat(pill.width),height:parseFloat(pill.height),top:parseFloat(pill.top)||0,radius:parseFloat(pill.borderRadius)||0,bg:pill.backgroundColor,stroke:pill.borderTopWidth},
            icon:{top:icon.top-item.top,height:icon.height,width:icon.width},label:{top:label.top-item.top}};
        });
        assert(Math.abs(navGeom.builderCenter-navGeom.barCenter)<=1.5,'Builder is centred in the bottom bar '+JSON.stringify({builder:navGeom.builderCenter,bar:navGeom.barCenter}));
        assert(navGeom.itemBg==='rgba(0, 0, 0, 0)','active cell keeps a transparent background so only the icon is highlighted');
        assert(navGeom.tapHighlight==='rgba(0, 0, 0, 0)','native touch highlight is transparent so it cannot cover the full nav cell');
        assert(navGeom.pill.content!=='none'&&navGeom.pill.width>0&&navGeom.pill.height>0&&navGeom.pill.bg!=='rgba(0, 0, 0, 0)','active tab draws a visible pill highlight');
        assert(navGeom.pill.width<navGeom.itemWidth-8,'pill surrounds the icon only, not the whole cell');
        assert(navGeom.pill.height>=navGeom.icon.height+2&&navGeom.pill.height<=navGeom.icon.height+16,'pill hugs the icon height');
        assert(navGeom.pill.top<=navGeom.icon.top&&navGeom.pill.top+navGeom.pill.height<=navGeom.label.top+.6,'pill stops before the label text');
        assert(navGeom.pill.radius>=navGeom.pill.height/2-.5,'pill uses a stadium radius');
        assert(navGeom.barHeight<=62,'bottom bar height unchanged');
        checks.push({labels,navGeom});
        await tab.mouse.move(2,100);await tab.waitForTimeout(650);assert(!(await state()).expanded,'hidden edge/hover cannot open menu');
      }
      await fit('Overview');
      const metrics=await tab.evaluate(()=>{
        const chart=document.querySelector('#eq-canvas'),l=chart._equityLayout,range=[...document.querySelectorAll('#overview .time-btn')].map(e=>e.getBoundingClientRect().toJSON());
        return {canvasWidth:document.querySelector('.canvas').clientWidth,columns:getComputedStyle(document.querySelector('#kpis')).gridTemplateColumns.split(' ').length,
          kpiHeights:[...document.querySelectorAll('.kpi-cell')].map(e=>e.getBoundingClientRect().height),range,plotWidth:l.width-l.leftPad-l.rightPad,chartWidth:l.width};
      });
      if(metrics.canvasWidth<560){assert(metrics.columns===2,'two compact KPI columns');assert(new Set(metrics.range.map(r=>Math.round(r.y))).size===1,'range controls remain on one line');assert(Math.max(...metrics.kpiHeights)<115,'compact KPI height');}
      assert(await tab.locator('.kpi-value').evaluateAll(elements=>elements.every(e=>{const r=document.createRange();r.selectNodeContents(e);return r.getClientRects().length===1&&r.getBoundingClientRect().width<=e.clientWidth+1;})),'KPI amounts fit on one line');
      checks.push({metrics});await shot('overview');
      const rangeWidth = await tab.locator('#overview .time-range').evaluate(e=>e.getBoundingClientRect().width);
      assert(rangeWidth <= 270, 'Range controls do not fill or dominate the chart header');
      const chart=tab.locator('#eq-canvas'),fingerprint=()=>chart.evaluate(e=>JSON.stringify({values:e._equityLayout.vals,peaks:e._equityLayout.peakIndices}));
      const original=await fingerprint();
      for(const range of ['1m','all']){
        await tab.locator(`#overview .time-btn[data-range="${range}"]`).click();await settle();await chart.scrollIntoViewIfNeeded();
        // This checks the final axis. A reveal paints a different number of labels per frame.
        await tab.waitForFunction(value=>{const c=document.querySelector('#eq-canvas');return c?._equityLayout?.range===value&&!c._equityReveal?.running;},range);
        const axis=await chart.evaluate(e=>({dates:e.__dates.slice(-e._equityLayout.ticks),width:e._equityLayout.width,left:e._equityLayout.leftPad}));
        for(let i=0;i<axis.dates.length;i++){assert(axis.dates[i].left>=-1&&axis.dates[i].right<=axis.width+1,'date stays in canvas');if(i)assert(axis.dates[i].left-axis.dates[i-1].right>=5,'date labels do not overlap');}
        checks.push({range,axis});if(range==='1m')await shot('monthly-chart');
      }
      assert(await fingerprint()===original,'range roundtrip preserves values and peaks');
      const monitor=await tab.locator('#monitor-cards .monitor-page').first().evaluate(e=>{const card=e.querySelector('.monitor-card'),frame=e.closest('#monitor-frame'),r=card.getBoundingClientRect();return {cards:e.children.length,width:card.clientWidth,scroll:card.scrollWidth,cardWidth:r.width,pageWidth:frame.clientWidth,stripWidth:frame.scrollWidth,stripHeight:frame.scrollHeight,frameHeight:frame.clientHeight};});
      assert(monitor.cards===(p.phone?2:4)&&monitor.stripWidth>monitor.pageWidth&&monitor.stripHeight<=monitor.frameHeight+1,'monitor pages two strategies on phones or four on desktop horizontally');
      assert(monitor.scroll<=monitor.width+1&&monitor.cardWidth<=monitor.pageWidth,'monitor tile content fits without clipping');
      checks.push({monitor});
      if(p.phone){
        const more=tab.locator('#phone-more');await tap(more);await settle();
        const open=await state();assert(open.expanded&&open.canvasX===0,'More opens overlay without shifting page');
        assert(Math.abs(open.railWidth-Math.min(280,p.width*.75))<=1,'panel fits the approved dynamic width');
        assert(!await tab.locator('#pin-toggle').isVisible()&&!await tab.locator('.brand-sq').isVisible()&&await tab.locator('.brand-word').isVisible(),'full logo only and no pin');
        await shot('more');
        await tap(tab.locator('.rail-link[data-section="settings"]'));await settle();assert(!(await state()).expanded,'destination closes phone menu');await fit('Settings');
        await tap(more);await settle();await touch('touchStart',p.width-10,100);await touch('touchEnd');await settle();assert(!(await state()).expanded,'outside dismisses');
        await tap(more);await settle();await tab.keyboard.press('Escape');await settle();assert(!(await state()).expanded,'Escape dismisses');
        if(p.height>500){await tap(more);await settle();const emptyY=await tab.locator('.rail .divider').evaluate(e=>e.getBoundingClientRect().bottom+20);await touch('touchStart',30,emptyY);await touch('touchEnd');await settle();assert(!(await state()).expanded,'empty menu space dismisses');}
        await tap(tab.locator('.phone-link[data-section="builder"]'));assert(await tab.locator('#builder').isVisible(),'builder preview route');assert(await tab.locator('#builder').textContent().then(t=>t.includes('Strategy Builder')),'builder is honestly labelled');
        await tap(tab.locator('.phone-link[data-section="overview"]'));await settle();
        if(p.name==='phone-390'){
          const builder=tab.locator('.phone-link[data-section="builder"]');await builder.focus();await tab.keyboard.press('Enter');
          assert(await builder.evaluate(e=>e.matches(':focus-visible'))&&await tab.locator('#builder').isVisible(),'bottom link keyboard focus and activation');
          await more.focus();await tab.keyboard.press('Enter');await settle();assert((await state()).expanded,'More keyboard activation');
          await tab.keyboard.press('Escape');await settle();assert(await more.evaluate(e=>e===document.activeElement),'menu dismissal returns focus');
          await tab.locator('.phone-link[data-section="overview"]').focus();await tab.keyboard.press('Enter');await settle();
        }
        await tap(more);await settle();if(!(await state()).expanded){await tap(more);await settle();}await tab.waitForFunction(()=>{const r=document.querySelector('.rail');return r.classList.contains('rail-expanded')&&Math.abs(r.getBoundingClientRect().x)<1;},null,{timeout:3000});const edge=tab.locator('.rail-edge'),b=await edge.boundingBox();
        const x=b.x+b.width/2,y=Math.min(100,p.height-100);await touch('touchStart',x,y);await touch('touchMove',x-80,y);
        const mid=await state();assert(mid.railX<0&&mid.canvasX===0,'continuous closing geometry');checks.push({dragMiddle:mid});await shot('drag-middle');
        await touch('touchMove',x,y);await touch('touchEnd');await settle();assert((await state()).expanded,'drag reversal opens');
        const b2=await edge.boundingBox();await touch('touchStart',b2.x+b2.width/2,y);await touch('touchMove',20,y);await touch('touchCancel');await settle();assert((await state()).expanded,'drag cancellation restores open menu');
        await touch('touchStart',b2.x+b2.width/2,y);await touch('touchMove',20,y);await touch('touchEnd');await settle();assert(!(await state()).expanded,'drag closes');
        await tap(more);await settle();const b3=await edge.boundingBox();await touch('touchStart',b3.x+b3.width/2,y);await touch('touchMove',20,y);await tab.keyboard.press('Escape');await touch('touchEnd');await settle();
        assert(!(await state()).expanded&&!await edge.evaluate(e=>e.parentElement.classList.contains('rail-dragging')),'Escape cancels active drag');
        await tap(more);await tab.reload({waitUntil:'networkidle'});await settle();assert(!(await state()).expanded&&(await state()).stored==='true','reload closes without changing desktop pin');
      }else{
        const edge=tab.locator('.rail-edge');await edge.focus();await tab.keyboard.press('ArrowRight');await settle();
        assert((await state()).expanded,'sidebar expansion retained');
        if(p.mobile){assert(!await tab.locator('#pin-toggle').isVisible(),'tablet stays unpinned');await tap(tab.locator('.rail-link[data-section="settings"]'));assert((await state()).expanded,'tablet navigation stays open');}
        else{await tab.locator('#pin-toggle').focus();await tab.keyboard.press('Enter');await settle();assert(await tab.locator('#pin-toggle').evaluate(e=>e.matches(':focus-visible')),'desktop pin keyboard focus');}
        await shot('sidebar');await fit('Expanded layout');await tab.keyboard.press('Escape');
      }
      // Native retained touch, outside dismissal, cancellation and subsequent input.
      if(['phone-390','phone-landscape','desktop-site','hybrid','phone-reduced'].includes(p.name)){
        if(!(await state()).phone&&p.mobile)await tab.keyboard.press('Escape');
        const home=p.phone?tab.locator('.phone-link[data-section="overview"]'):tab.locator('.rail-link[data-section="overview"]');await home.click();await settle();await chart.scrollIntoViewIfNeeded();
        const c=await chart.boundingBox(),l=await chart.evaluate(e=>({left:e._equityLayout.leftPad,right:e._equityLayout.rightPad,top:e._equityLayout.topPad}));
        const x=c.x+l.left+(c.width-l.left-l.right)*.25,y=c.y+l.top+30;
        await touch('touchStart',x,y);await touch('touchMove',x+25,y);await touch('touchEnd');assert(await tab.locator('.eq-tooltip').isVisible(),'release retains selected details');
        const outside=(await tab.locator('.canvas').boundingBox()).x+3;await touch('touchStart',outside,y);await touch('touchEnd');assert(!await tab.locator('.eq-tooltip').isVisible(),'outside clears details');
        await touch('touchStart',x,y);await touch('touchMove',x+30,y);await touch('touchCancel');await touch('touchStart',x+40,y);await touch('touchEnd');assert(await tab.locator('.eq-tooltip').isVisible(),'new gesture after cancellation');
        const scroll=await tab.locator('.canvas').evaluate(e=>e.scrollTop);await touch('touchStart',p.width-30,Math.min(p.height-100,y+100));await touch('touchMove',p.width-30,Math.max(30,y-80));await touch('touchEnd');await settle();assert(await tab.locator('.canvas').evaluate(e=>e.scrollTop)>scroll,'native vertical scroll');
      }
      assert(!errors.length,'browser errors '+errors.join(';'));results.push({profile:p.name,theme,passed:true,checks});
    }catch(error){await shot('failure');results.push({profile:p.name,theme,passed:false,error:error.message,checks});}
    finally{await context.close();}
  }
  return {gate:'Native Chrome CDP input; physical devices not claimed',passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed).length,results};
}
