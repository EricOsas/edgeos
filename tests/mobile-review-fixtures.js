/* Private review fixtures: simulated insets/rotation are not physical-device evidence. */
async (page,{outputDir}={})=>{
  const assert=(ok,message)=>{if(!ok)throw Error(message);};
  const results=[];
  for(const theme of ['light','dark']){
    const context=await page.context().browser().newContext({viewport:{width:390,height:844},hasTouch:true});
    const tab=await context.newPage();
    try{
      await tab.addInitScript(()=>localStorage.setItem('edgeos:sidebar:pinned','true'));
      await tab.goto(`http://127.0.0.1:8770/docs/prototypes/mobile-adaptive-review.html?surface=app&mode=mobile&theme=${theme}&safe=1&marker=all`,{waitUntil:'networkidle'});
      await tab.waitForFunction(()=>document.querySelector('#eq-canvas')?._equityLayout);
      const capture=async name=>{if(outputDir)await tab.screenshot({path:`${outputDir}/fixture-${theme}-${name}.png`});};
      const geometry=()=>tab.evaluate(()=>{const shell=document.querySelector('.shell'),rail=document.querySelector('.rail'),canvas=document.querySelector('.canvas');return {height:shell.getBoundingClientRect().height,top:getComputedStyle(shell).paddingTop,bottom:getComputedStyle(shell).paddingBottom,rail:rail.getBoundingClientRect().width,canvasX:canvas.getBoundingClientRect().x,scroll:canvas.scrollWidth,width:canvas.clientWidth};});
      const initial=await geometry();assert(initial.top==='24px'&&initial.bottom==='34px','simulated safe insets');
      assert(initial.height===844&&initial.rail===55,'initial usable viewport');
      await capture('collapsed-pill-specimen');
      const edge=tab.locator('.rail-edge');await edge.focus();await tab.keyboard.press('ArrowRight');await tab.waitForTimeout(420);
      assert((await geometry()).canvasX===55,'narrow overlay');await capture('expanded-pill-specimen');
      await tab.setViewportSize({width:844,height:390});await tab.waitForTimeout(450);
      const landscape=await geometry();assert(landscape.canvasX===220&&landscape.height===390,'rotation keeps expansion and switches geometry');
      await tab.locator('.rail-link[data-section="settings"]').click();await tab.waitForTimeout(420);
      assert(await tab.locator('.rail').evaluate(e=>e.classList.contains('rail-expanded')),'wide navigation stays expanded');
      await tab.locator('#theme-options button').last().scrollIntoViewIfNeeded();await capture('landscape-settings');
      await tab.setViewportSize({width:390,height:500});await tab.waitForTimeout(420);
      assert((await geometry()).height===500,'browser-bars height approximation');
      await tab.keyboard.press('Escape');await tab.locator('.rail-link[data-section="strategy-library"]').click();
      const search=tab.locator('#lib-filter');await search.focus();
      await tab.setViewportSize({width:390,height:320});await tab.waitForTimeout(420);await search.scrollIntoViewIfNeeded();
      const focused=await search.boundingBox();assert(focused.y>=24&&focused.y+focused.height<=286,'focused search above simulated keyboard and inset');
      await capture('keyboard-search');
      assert((await geometry()).scroll<=(await geometry()).width,'no clipped content');
      assert(await tab.evaluate(()=>localStorage.getItem('edgeos:sidebar:pinned'))==='true','fixture preserves real preferences');
      results.push({profile:'private-fixtures',theme,passed:true,initial,landscape});
    }catch(error){results.push({profile:'private-fixtures',theme,passed:false,error:error.message});}
    finally{await context.close();}
  }
  return {gate:'Private inset, rotation, keyboard-height and marker fixtures; no physical-device claim',passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed).length,results};
}
