import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../js/app.js',import.meta.url),'utf8');
const block=source.slice(source.indexOf('  /* library */'),source.indexOf('  /* live monitor */'));
const generated=[
 {name:'Same strategy',platform:'MT5',instrument:'USDJPY',total_net_pnl_usd:3,curve:[{d:'2026-01-01',v:1},{d:'2026-01-02',v:3}]},
 {name:'Same strategy',platform:'NT8',instrument:'NQ',total_net_pnl_usd:4,curve:[{d:'2026-01-01',v:2},{d:'2026-01-02',v:4}]},
 {name:'Other strategy',platform:'NT8',instrument:'GC',total_net_pnl_usd:5,curve:[]}
];
function runtime(failingStorage=false){
 const stored=new Map([['edgeos:library:view:v2','list']]);
 const sandbox={STATE:{active:'strategy-library',libSubTab:'library',strategies:structuredClone(generated),sort:{key:'pnl',dir:-1}},localStorage:{getItem:key=>{if(failingStorage)throw Error('storage unavailable');return stored.get(key)||null;},setItem:(key,value)=>{if(failingStorage)throw Error('storage unavailable');stored.set(key,value);}},Map,Set,window:{matchMedia:()=>({matches:false,addEventListener(){}})},document:{},$:()=>null,$$:()=>[],rowCollator:new Intl.Collator(undefined,{numeric:true,sensitivity:'base'}),sortRows:rows=>rows.slice().sort((a,b)=>(a.total_net_pnl_usd-b.total_net_pnl_usd)*sandbox.STATE.sort.dir),requestAnimationFrame:()=>{},cancelAnimationFrame(){}};
 vm.createContext(sandbox);vm.runInContext(block,sandbox);
 // Selection tests isolate rendering; full DOM/motion behavior has a browser gate.
 sandbox.renderLibrary=()=>{};
 return sandbox;
}
const plain=value=>JSON.parse(JSON.stringify(value));

test('Library honours a stored List preference and falls back to Cards otherwise',()=>{
 const r=runtime();assert.equal(r.libView(),'list');
});
test('Tiles, Cards and List are selectable; unknown modes fall back to Cards',()=>{
 const r=runtime();for(const mode of ['tiles','cards','list','grid']){r.setLibView(mode);assert.equal(r.libView(),mode==='tiles'||mode==='list'?mode:'cards');}
});
test('view selection still works when harmless preference storage is unavailable',()=>{
 const r=runtime(true);r.setLibView('tiles');assert.equal(r.libView(),'tiles');r.setLibView('cards');assert.equal(r.libView(),'cards');
});
test('Library orders names A–Z independently of the Monitor sort and direction',()=>{
 const r=runtime();const order=['Other strategy','Same strategy','Same strategy'];
 for(const sort of [{key:'pnl',dir:-1},{key:'pf',dir:-1},{key:'strategy',dir:1}]){
  r.STATE.sort=sort;assert.deepEqual(plain(r.libraryRows().map(row=>row.name)),order);
 }
});
test('platform and text filtering preserve exact strategy identities, metrics and curves',()=>{
 const r=runtime();assert.equal(typeof r.libraryRows,'function','shared Library filter must exist');
 const before=plain(r.STATE.strategies);assert.deepEqual(plain(r.libraryRows()),[before[2],before[0],before[1]]);
 r.STATE.libPlatform='MT5';assert.deepEqual(plain(r.libraryRows()),[before[0]]);
 r.STATE.libPlatform='all';r.STATE.libFilter='same strategy nt8';assert.deepEqual(plain(r.libraryRows()),[before[1]]);
 r.STATE.libFilter='missing strategy';assert.deepEqual(plain(r.libraryRows()),[]);
 assert.deepEqual(plain(r.STATE.strategies),before,'presentation must not rewrite source records');
});
test('a curve reveals once per cycle, and resetting cancels work before it can replay',()=>{
 const r=runtime();assert.equal(typeof r.revealLibraryCurve,'function','Library reveal lifecycle must exist');
 let starts=0,cancels=0;const animation={cancel(){cancels++;},onfinish:null,oncancel:null};
 const canvas={style:{},dataset:{},animate(){starts++;return animation;}};
 r.revealLibraryCurve(canvas,'MT5::Same strategy');r.revealLibraryCurve(canvas,'MT5::Same strategy');assert.equal(starts,1);
 assert.equal(typeof r.clearLibraryCurves,'function');r.clearLibraryCurves(true);assert.equal(cancels,1);
 r.revealLibraryCurve(canvas,'MT5::Same strategy');assert.equal(starts,2);
});
test('non-reset redraws retain completed reveal keys while stopping old animations',()=>{
 const r=runtime();assert.equal(typeof r.revealLibraryCurve,'function');
 let starts=0;const canvas=()=>({style:{},dataset:{},animate(){starts++;return {cancel(){}};}});
 r.revealLibraryCurve(canvas(),'MT5::Same strategy');r.clearLibraryCurves(false);r.revealLibraryCurve(canvas(),'MT5::Same strategy');assert.equal(starts,1);
});
test('a view redraw must not mark off-screen pending curves as already revealed',()=>{
 const r=runtime();assert.equal(typeof r.revealLibraryCurve,'function');let starts=0;
 r.pendingCanvas={style:{clipPath:'inset(0 100% 0 0)'},dataset:{reveal:'pending'},animate(){starts++;return {cancel(){}};}};
 vm.runInContext("LIB_PLOTS.set(pendingCanvas,{key:'NT8::Other strategy',series:[]})",r);
 r.clearLibraryCurves(false);r.revealLibraryCurve(r.pendingCanvas,'NT8::Other strategy');assert.equal(starts,1);
});
test('an unclipped visible plot starts its hidden canvas reveal',()=>{
 const r=runtime();let visible,starts=0;
 const plot={querySelector:selector=>{assert.equal(selector,'canvas');return r.curveCanvas;}};
 r.curveCanvas={parentElement:plot,style:{},dataset:{},animate(){starts++;return {cancel(){}};}};
 r.CANVAS={};r.IntersectionObserver=class {constructor(callback){visible=callback;}observe(){}unobserve(){}disconnect(){}};
 r.ResizeObserver=class {observe(){}disconnect(){}};
 r.drawLibraryCurve=()=>{};
 vm.runInContext("LIB_PLOTS.set(curveCanvas,{key:'MT5::Same strategy',series:[]})",r);
 assert.equal(typeof r.observeLibraryCurves,'function');r.observeLibraryCurves();
 visible([{target:plot,isIntersecting:true}]);assert.equal(starts,1);assert.equal(r.curveCanvas.dataset.reveal,'running');
});
test('turning reduced motion on finishes an in-flight reveal without hiding its curve',()=>{
 const r=runtime();assert.equal(typeof r.revealLibraryCurve,'function');
 let cancels=0;const canvas={style:{},dataset:{},animate:()=>({cancel(){cancels++;}})};
 r.revealLibraryCurve(canvas,'MT5::Same strategy');assert.equal(typeof r.finishLibraryReveals,'function');r.finishLibraryReveals();
 assert.equal(cancels,1);assert.equal(canvas.dataset.reveal,'complete');assert.equal(canvas.style.clipPath,'none');
});
test('missing or invalid research curves are unavailable, never silently filtered or invented',()=>{
 const r=runtime();assert.equal(typeof r.libraryCurve,'function');
 const strategy=r.STATE.strategies[0];assert.equal(r.libraryCurve(strategy),strategy.curve);
 for(const curve of [null,[],[{d:'2026-01-01',v:1}], [{d:'2026-01-01',v:1},{d:'2026-01-02',v:null}]])assert.equal(r.libraryCurve({curve}),null);
});
test('reduced motion uses a complete static curve',()=>{
 const r=runtime();assert.equal(typeof r.revealLibraryCurve,'function');
 let starts=0;const canvas={style:{clipPath:'inset(0 100% 0 0)'},dataset:{},animate(){starts++;return {cancel(){}};}};
 r.window.matchMedia=()=>({matches:true,addEventListener(){}});
 r.revealLibraryCurve(canvas,'NT8::Same strategy');assert.equal(starts,0);assert.equal(canvas.style.clipPath,'none');assert.equal(canvas.dataset.reveal,'complete');
});
