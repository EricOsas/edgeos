async (page,{baseUrl='http://127.0.0.1:8770/',outputDir,onlyProfiles}={})=>{
  const assert=(ok,message)=>{if(!ok)throw Error(message);};
  const profiles=[...[390,600,650,750,767].map(width=>({name:'phone-'+width,width,height:844,mobile:true})),
    {name:'tablet',width:768,height:1024,mobile:true},
    {name:'pinned-desktop',width:858,height:900,pinned:true},
    {name:'desktop-site',width:980,height:850},
    {name:'wide-desktop',width:1440,height:900,pinned:true}];
  const results=[];
  const strategies=(await (await page.request.get(new URL('data/strategies.json',baseUrl).href)).json()).strategies;
  const tradeData=await (await page.request.get(new URL('data/strategy-trades.json',baseUrl).href)).json();
  const profilesData=await (await page.request.get(new URL('data/strategy-profiles.json',baseUrl).href)).json();
  const equalSeries=(actual,expected)=>actual.length===expected.length&&actual.every((point,i)=>point.d===expected[i].d&&Math.abs(point.v-expected[i].v)<1e-6);
  const usd=value=>(value>=0?'+':'−')+'$'+Math.abs(value).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,',');
  for(const p of profiles.filter(p=>!onlyProfiles||onlyProfiles.includes(p.name)))for(const theme of ['light','dark']){
    const context=await page.context().browser().newContext({viewport:{width:p.width,height:p.height},hasTouch:!!p.mobile,isMobile:!!p.mobile,serviceWorkers:'block',
      ...(p.mobile?{userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'}:{})});
    const tab=await context.newPage(),checks=[],errors=[],cdp=await context.newCDPSession(tab);
    let tradeRequests=0;
    tab.on('pageerror',error=>errors.push(error.message));
    tab.on('request',request=>{if(request.url().includes('strategy-trades.json'))tradeRequests++;});
    const touch=async(type,x,y)=>{await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:['touchEnd','touchCancel'].includes(type)?[]:[{x,y}]});await tab.evaluate(()=>new Promise(r=>requestAnimationFrame(r)));};
    try{
      await tab.addInitScript(({theme,pinned})=>{localStorage.setItem('edgeos:theme',theme);localStorage.setItem('edgeos:sidebar:pinned',String(pinned));localStorage.setItem('edgeos:timeRange','all');},{theme,pinned:!!p.pinned});
      await tab.addInitScript(()=>document.addEventListener('mousemove',event=>{if(event.target.id==='detail-canvas')window.__detailMouseX=event.clientX;}));
      await tab.goto(baseUrl,{waitUntil:'networkidle'});await tab.waitForFunction(()=>document.querySelector('#eq-canvas')?._equityLayout);
      const metrics=await tab.evaluate(()=>{
        const table=document.querySelector('#monitor-cards'),c=document.querySelector('.canvas');
        return {phone:document.documentElement.dataset.navigation==='phone',columns:getComputedStyle(document.querySelector('#kpis')).gridTemplateColumns.split(' ').length,
          rangeRows:new Set([...document.querySelectorAll('#overview .time-btn')].map(e=>Math.round(e.getBoundingClientRect().y))).size,
          tableWidth:table.getBoundingClientRect().width,tableWrapWidth:table.parentElement.clientWidth-parseFloat(getComputedStyle(table.parentElement).paddingLeft)-parseFloat(getComputedStyle(table.parentElement).paddingRight),canvasWidth:c.clientWidth,canvasScroll:c.scrollWidth,
          kpiHeights:[...document.querySelectorAll('.kpi-cell')].map(e=>e.clientHeight),kpiFont:parseFloat(getComputedStyle(document.querySelector('.kpi-value')).fontSize)};
      });
      checks.push({metrics});
      assert(await tab.locator('#overview-sub').count()===0,'redundant overview period removed');
      assert(await tab.locator('#equity-note').evaluate(e=>e.getBoundingClientRect().y>=e.previousElementSibling.getBoundingClientRect().bottom&&parseFloat(getComputedStyle(e).fontSize)<parseFloat(getComputedStyle(e.previousElementSibling).fontSize)),'overview dates are smaller text beneath heading');
      for(const section of ['overview','portfolio'])assert(await tab.locator(`.rail-link[data-section="${section}"] svg`).innerHTML()===await tab.locator(`.phone-link[data-section="${section}"] svg`).innerHTML(),'shared '+section+' icon geometry');
      if(outputDir)await tab.screenshot({path:`${outputDir}/${p.name}-${theme}-overview.png`});
      if(metrics.phone){assert(metrics.columns===2,'phone must keep two KPI columns');assert(metrics.rangeRows===1,'phone range controls must stay on one row');assert(metrics.kpiFont<=17,'phone values use compact scaling');}
      assert(metrics.tableWidth>=metrics.tableWrapWidth-1,'monitor must fill the available card width');
      assert(metrics.canvasScroll<=metrics.canvasWidth+1,'no page-level horizontal overflow');
      assert(await tab.locator('.settings-icon').evaluate(e=>getComputedStyle(e).stroke!=='none'&&getComputedStyle(e).fill==='none'),'inactive Settings gear is outlined and hollow');
      await tab.locator('#overview .time-btn[data-range="1m"]').click();
      const portfolioPeriod=await tab.locator('#eq-canvas').evaluate(e=>e._equityLayout.series);
      const monitorKeys=await tab.locator('#monitor-cards .monitor-card').evaluateAll(rows=>rows.map(row=>row.dataset.strategy));
      for(const key of (p.name==='wide-desktop'&&theme==='light'?monitorKeys:monitorKeys.slice(0,2))){
        const row=tab.locator('#monitor-cards .monitor-card').nth(monitorKeys.indexOf(key));
        await row.locator('.monitor-select').focus();await tab.keyboard.press('Enter');
        const strategy=strategies.find(s=>s.platform+'::'+s.name===key),daily={};let prev=0,total=0;
        for(const point of strategy.curve){daily[point.d]=point.v-prev;prev=point.v;}
        // a selected strategy keeps its own recorded calendar, clipped to the same period
        const lastMs=Date.parse(strategy.curve.at(-1).d);
        const ownDates=strategy.curve.map(point=>point.d).filter(d=>Date.parse(d)>lastMs-30*86400000);
        const expected=ownDates.map(d=>({d,v:total+=daily[d]||0}));
        assert(await tab.locator('#overview').isVisible(),'monitor selection stays on Overview');
        assert(equalSeries(await tab.locator('#eq-canvas').evaluate(e=>e._equityLayout.series),expected),'overview curve uses exact selected strategy/platform and existing period');
        assert(await tab.locator('#kpis .kpi-value').first().textContent()===usd(total),'overview KPI follows selected strategy');
        const displayName=strategy.name.replace(/ \((Extremely low|Low|Moderate|High|Very high)\)$/, ' · $1');
        assert((await tab.locator('#overview-equity-title').textContent())===displayName+' · '+strategy.platform+' equity','chart title identifies the selected strategy, frequency tier and platform');
        assert(await row.locator('.monitor-select').getAttribute('aria-pressed')==='true','selected monitor tile is accessible');
      }
      if(outputDir)await tab.screenshot({path:`${outputDir}/${p.name}-${theme}-selection.png`});
      await tab.locator('#overview .time-btn[data-range="1w"]').click();
      assert(await tab.locator('#monitor-cards .monitor-select[aria-pressed="true"]').count()===1,'selection persists across period changes');
      await tab.locator('#monitor-cards .monitor-select[aria-pressed="true"]').focus();await tab.keyboard.press('Enter');
      assert(await tab.locator('#overview-equity-title').textContent()==='Portfolio equity','second activation clears strategy selection');
      await tab.locator('#overview .time-btn[data-range="1m"]').click();
      assert(equalSeries(await tab.locator('#eq-canvas').evaluate(e=>e._equityLayout.series),portfolioPeriod),'deselection restores portfolio curve');
      await tab.locator('#overview .time-btn[data-range="all"]').click();
      checks.push({monitorSelection:true,selectedPeriod:true,portfolioReset:true});
      const nav=section=>tab.locator(`${metrics.phone?'.phone-link':'.rail-link'}[data-section="${section}"]`);
      if(metrics.phone)await tab.locator('#phone-more').click();
      await tab.locator('.rail-link[data-section="builder"]').click();
      assert(await tab.locator('#builder').isVisible()&&(await tab.locator('#builder').textContent()).includes('Strategy Builder'),'sidebar Builder opens labelled preview');
      await nav('strategy-library').click();
      assert(tradeRequests===0,'trade data is lazy-loaded');
      const selected=p.name==='wide-desktop'&&theme==='light'?strategies:strategies.filter(s=>s.name==='NQ Precision Bot'||s.platform==='MT5'&&s.name==='Tokyo Coil');
      const openSearch=async()=>{if(await tab.locator('#lib-search-panel').evaluate(e=>e.hidden))await tab.locator('#lib-search-toggle').click();};
      for(const strategy of selected){
        await openSearch();
        await tab.locator('#lib-filter').fill(strategy.name+' '+strategy.platform);
        await tab.locator('#library-cards .lib-card').first().click();
        await tab.waitForFunction(()=>!document.querySelector('#profile-summary').textContent.startsWith('Loading'));
        const profile=profilesData[strategy.platform+'::'+strategy.name];
        assert(await tab.locator('#profile-summary').textContent()===profile.summary,'source-grounded strategy summary');
        assert(!await tab.locator('#profile-details').evaluate(e=>e.open),'profile starts capped');
        await tab.locator('#profile-details > summary').click();assert(await tab.locator('#profile-details').evaluate(e=>e.open),'Read more expands profile');
        await tab.locator('#profile-details > summary').click();
        await tab.locator('#profile-parameter-details > summary').click();
        assert(await tab.locator('#profile-parameter-details').evaluate(e=>e.open),'Parameters expand inside the profile');
        assert(await tab.locator('#profile-parameters dt').count()===profile.parameters.length,'recorded parameters shown without invented defaults');
        assert(await tab.locator('#strategy-profile input').count()===0,'parameters remain read-only');
        await tab.locator('#profile-parameter-details > summary').click();
        assert((await tab.locator('#profile-asset').textContent()).length>0&&(await tab.locator('#profile-period').textContent()).includes(' to '),'Asset and recorded period stay visible without opening a tab');
        assert(await tab.locator('#detail-tabs').getAttribute('role')==='tablist','strategy results use an ARIA tablist');
        assert(await tab.locator('#detail-tabs button[role="tab"]').count()===5,'five strategy result tabs');
        assert(await tab.locator('#detail-tabs button[aria-selected="true"]').getAttribute('data-detail-tab')==='results','Results is the opening tab');
        assert(await tab.locator('#detail-results').isVisible()&&!await tab.locator('#detail-trades').isVisible(),'Results opens alone; other panels stay hidden');
        assert(await tab.locator('#detail-showcase [role="tabpanel"]').count()===5,'every tab owns one panel');
        if(outputDir&&strategy.name==='NQ Precision Bot'&&strategy.platform==='NT8'){
          await tab.locator('#profile-summary').scrollIntoViewIfNeeded();
          await tab.screenshot({path:`${outputDir}/${p.name}-${theme}-profile.png`});
        }
        const chart=tab.locator('#detail-canvas');await tab.waitForFunction(()=>document.querySelector('#detail-canvas')?._equityLayout);
        await chart.scrollIntoViewIfNeeded();
        const actual=await chart.evaluate(e=>({series:e._equityLayout.series,width:e.getBoundingClientRect().width,wrap:e.parentElement.clientWidth}));
        assert(JSON.stringify(actual.series)===JSON.stringify(strategy.curve),'detail curve equals exported daily values: '+strategy.platform+' '+strategy.name);
        assert(Math.abs(actual.width-actual.wrap)<=1&&!await tab.locator('#detail-chart-img').count(),'responsive canvas replaces PNG');
        assert(!(await tab.locator('#detail-sub').textContent()).includes(' trades')&&(await tab.locator('#detail-metrics').textContent()).includes('Source events'),'source events are not advertised as completed trades');
        assert(await tab.locator('#detail-equity-note').evaluate(e=>e.getBoundingClientRect().y>=e.previousElementSibling.getBoundingClientRect().bottom&&parseFloat(getComputedStyle(e).fontSize)<parseFloat(getComputedStyle(e.previousElementSibling).fontSize)),'strategy dates beneath heading');
        const card=await tab.locator('#detail-equity-card').boundingBox(),box=await chart.boundingBox(),metrics=await tab.locator('#detail-metrics').boundingBox();
        assert(box.x>=card.x&&box.x+box.width<=card.x+card.width+1,'chart stays aligned within its card');
        const showcase=await tab.locator('#detail-showcase').boundingBox();
        assert(metrics.x>=showcase.x-1&&metrics.y>=showcase.y-1&&metrics.y+metrics.height<=showcase.y+showcase.height+1,'recorded metrics stay inside the showcase card');
        const layout=await chart.evaluate(e=>({left:e._equityLayout.leftPad,right:e._equityLayout.rightPad,top:e._equityLayout.topPad}));
        const x=box.x+layout.left+(box.width-layout.left-layout.right)*.35,y=box.y+layout.top+20;
        const tip=tab.locator('#detail-equity-card .eq-tooltip');
        await tab.mouse.move(x,y);assert(await tip.isVisible(),'detail mouse hover');
        const index=await chart.evaluate(e=>{const l=e._equityLayout;return Math.round((window.__detailMouseX-e.getBoundingClientRect().x-l.leftPad)/(e.parentElement.clientWidth-l.leftPad-l.rightPad)*(l.series.length-1));});
        const date=strategy.curve[index].d;
        assert(await tip.locator('.eq-tooltip-date').textContent()===date,'detail tooltip uses current strategy point');
        if(p.mobile){
          assert(await chart.evaluate(e=>getComputedStyle(e).touchAction)==='pan-y pinch-zoom','detail horizontal scrub preserves vertical browser gestures');
          await touch('touchStart',x,y);await touch('touchMove',x+60,y);await touch('touchEnd');assert(await tip.isVisible(),'detail horizontal scrub and release retain details');
          const cx=await tab.locator('.canvas').evaluate(e=>e.getBoundingClientRect().x);await touch('touchStart',cx+2,y);await touch('touchEnd');assert(!await tip.isVisible(),'outside detail chart clears tooltip');
          await touch('touchStart',x,y);await touch('touchCancel');await touch('touchStart',x+5,y);await touch('touchEnd');assert(await tip.isVisible(),'detail touch recovers after cancel');
        }
        await tab.locator('#detail-results-tab').focus();await tab.keyboard.press('ArrowRight');
        assert(await tab.locator('#detail-chart-tab').getAttribute('aria-selected')==='true','ArrowRight moves to the next result tab');
        await tab.keyboard.press('ArrowRight');await tab.keyboard.press('ArrowRight');
        assert(await tab.locator('#detail-risk-tab').getAttribute('aria-selected')==='true','ArrowRight reaches Risk');
        assert(await tab.locator('#detail-risk').isVisible()&&(await tab.locator('#detail-risk-status').textContent()).includes('not built yet'),'Risk analysis has no invented values in this slice');
        await tab.keyboard.press('ArrowRight');
        assert(await tab.locator('#detail-prop-tab').getAttribute('aria-selected')==='true','ArrowRight moves to the last result tab');
        assert(await tab.locator('#detail-prop').isVisible()&&(await tab.locator('#detail-prop-status').textContent()).includes('not built yet'),'Prop Analysis states its unavailable position instead of inventing metrics');
        await tab.keyboard.press('Home');
        assert(await tab.locator('#detail-results-tab').getAttribute('aria-selected')==='true','Home selects the first tab');
        await tab.keyboard.press('End');
        assert(await tab.locator('#detail-prop-tab').getAttribute('aria-selected')==='true','End selects the last tab');
        await tab.locator('#detail-trades-tab').click();
        await tab.waitForFunction(()=>!document.querySelector('#detail-trades-status').textContent.startsWith('Loading'));
        assert(!await tab.locator('#detail-results').isVisible(),'Trades replaces the recorded results panel');
        const expected=tradeData[strategy.platform+'::'+strategy.name];
        if(!expected.available){
          assert((await tab.locator('#detail-trades-status').textContent()).includes('individual deal cashflows'),'unavailable trade semantics explicit');
          assert(!await tab.locator('#detail-trades-wrap').isVisible(),'no fabricated trades');
        }
        if(outputDir&&strategy.name==='NQ Precision Bot'&&strategy.platform==='NT8')await tab.screenshot({path:`${outputDir}/${p.name}-${theme}-trades.png`});
        await tab.locator('#detail-results-tab').focus();await tab.keyboard.press('ArrowLeft');
        assert(await tab.locator('#detail-prop-tab').getAttribute('aria-selected')==='true','ArrowLeft walks back to the last tab');
        await tab.locator('#detail-results-tab').click();
        assert(await chart.isVisible(),'equity chart stays available across Showcase tabs');
        assert(await chart.evaluate(e=>e._equityLayout.series.at(-1).v)===strategy.curve.at(-1).v,'trade tab does not change curve');
        if(outputDir&&strategy.name==='NQ Precision Bot'&&strategy.platform==='NT8')await tab.screenshot({path:`${outputDir}/${p.name}-${theme}-equity.png`});
        assert((await tab.locator('#detail-equity-title').textContent())===(await tab.locator('#detail-title').textContent())+' · '+strategy.platform+' equity','detail chart title identifies strategy and platform');
        if(metrics.phone)assert(await tab.locator('#detail .time-btn').evaluateAll(buttons=>new Set(buttons.map(e=>Math.round(e.getBoundingClientRect().y))).size)===1,'detail period controls fit one row');
        const ranges=p.name==='wide-desktop'&&theme==='light'&&strategy.name==='NQ Precision Bot'&&strategy.platform==='NT8'?['1y','1q','1m','1w','1d']:['1m'];
        for(const range of ranges){
          await tab.locator(`#detail .time-btn[data-range="${range}"]`).click();
          try{await tab.waitForFunction(()=>document.querySelectorAll('#detail-metrics .showcase-metric').length===17&&document.querySelectorAll('#detail-metrics .showcase-metric dd')[0].textContent!=='—'&&document.querySelector('#detail-canvas')?._equityLayout);}
          catch(error){throw Error(range+' range did not redraw: '+error.message);}
          const days={ '1y':365,'1q':90,'1m':30,'1w':7,'1d':1 }[range];
          const cutoff=Date.parse(strategy.curve.at(-1).d)-days*86400000;
          const activity=expected.daily_activity.filter(day=>Date.parse(day.date)>cutoff);let sum=0;
          const series=activity.map(day=>({d:day.date,v:sum+=day.net_pnl}));
          assert(equalSeries(await chart.evaluate(e=>e._equityLayout.series),series),'detail period curve uses source daily calendar');
          assert(await tab.locator('#detail-metrics .showcase-metric dd').first().textContent()===usd(sum),'detail metrics recalculate for selected period');
          const counts=await tab.locator('#detail-metrics .showcase-metric').evaluateAll(cells=>Object.fromEntries(cells.map(cell=>[cell.querySelector('dt').textContent,cell.querySelector('dd').textContent])));
          assert(counts['Source events']===activity.reduce((n,d)=>n+d.source_events,0).toLocaleString(),'filtered source event count is exact');
          assert(counts['Closed trade / exit rows']===activity.reduce((n,d)=>n+d.closed_rows,0).toLocaleString(),'filtered closed row count is exact');
        }
        await tab.locator('#detail-trades-tab').click();
        await tab.waitForFunction(()=>!document.querySelector('#detail-trades-status').textContent.startsWith('Loading'));
        if(expected.available){
          const selectedDates=new Set(await chart.evaluate(e=>e._equityLayout.series.map(point=>point.d)));
          const filtered=expected.rows.filter(row=>selectedDates.has(row.exit_timestamp.slice(0,10)));
          assert(await tab.locator('#detail-trades-list .trade-tile').count()===Math.min(50,filtered.length),'Trades uses selected period by exit date');
        }
        await tab.locator('#detail-results-tab').click();
        await tab.locator('#detail .time-btn[data-range="all"]').click();
        checks.push({strategy:strategy.platform+'::'+strategy.name,points:actual.series.length,completedTrades:expected.rows.length});
        await tab.locator('#detail-close').click();
      }
      assert(tradeRequests===1,'trade asset cached across strategy switches');
      if(p.name==='phone-390'&&theme==='light'){
        let failCount=50;
        await tab.route('**/data/strategy-trades.json*',route=>failCount-->0?route.fulfill({status:503,body:'Unavailable'}):route.continue());
        await tab.reload({waitUntil:'networkidle'});
        await nav('strategy-library').click();
        await openSearch();
        await tab.locator('#lib-filter').fill('NQ Precision Bot NT8');await tab.locator('#library-cards .lib-card').first().click();
        await tab.locator('#detail-trades-tab').click();await tab.locator('#detail-trades-retry').waitFor({state:'visible'});
        assert(!await tab.locator('#detail-trades-wrap').isVisible(),'failed load never displays fake trades');
        await tab.unroute('**/data/strategy-trades.json*');
        await tab.locator('#detail-trades-retry').click();await tab.locator('#detail-trades-wrap').waitFor({state:'visible'});
        assert(await tab.locator('#detail-trades-list .trade-tile').count()===50,'retry recovers real completed trades');
        checks.push({failedLoadAndRetry:true});
      }
      assert(errors.length===0,'page errors: '+errors.join('; '));
      results.push({profile:p.name,theme,passed:true,checks});
    }catch(error){results.push({profile:p.name,theme,passed:false,error:error.message,stack:error.stack,checks});}
    finally{await context.close();}
  }
  return {gate:'Native Chrome/CDP; physical-device verification remains separate',passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed).length,results};
}
