import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { compose, presentation } from '../docs/prototypes/mobile-adaptive-source.mjs';
const source = fs.readFileSync(new URL('../js/app.js',import.meta.url),'utf8').replace(/\r\n/g, '\n');
const old = execFileSync('git',['show','c603621:js/app.js'],{encoding:'utf8'}).replace(/\r\n/g, '\n');
const between=(text,start,end)=>{const from=text.indexOf(start),to=text.indexOf(end,from);assert(from>=0&&to>from);return text.slice(from,to);};
assert.equal(between(source,'  function equityCurve(','  /* overview */').replace('function equityCurve(strategies = STATE.strategies, selectedDates = null)', 'function equityCurve()').replace('strategies.forEach', 'STATE.strategies.forEach').replace('selectedDates || ', ''), between(old,'  function equityCurve()','  /* overview */'),'Original equity/range calculation is preserved with explicit input selection');
const routine=(text,name)=>{
  const from=text.indexOf('  function '+name+'('),to=text.indexOf('\n  }\n',from);
  assert(from>=0&&to>from,'Expected top-level routine: '+name);
  return text.slice(from,to+4);
};
assert.equal(between(source,'  function renderKpis()','    const icon').replace('overviewEquityCurve()', 'equityCurve()').replace('box.replaceChildren();', 'box.innerHTML = "";'), between(old,'  function renderKpis()','    const icon'),'KPI formulas unchanged');
const kpiValues=text=>between(text,'    const kpis = [','    kpis.forEach').replace(/, icon: \w+/g,'');
assert.equal(kpiValues(source),kpiValues(old),'KPI values, labels and formatting unchanged apart from icon references');
assert.equal(between(source,'  function money(','  const SECTION_TITLES').trimEnd(),between(old,'  function money(','  function fmtDate(').trimEnd(),'Currency and numerical formatting unchanged');
assert.equal(routine(source,'fmtDate'),routine(old,'fmtDate'),'Date formatter unchanged');
const monitor=routine(source,'renderMonitorTable');
assert.match(monitor,/const status = money\(s\.positive_days_share\) > 50 \? "neu" : "warn"/,'Monitor status threshold unchanged');
assert.match(monitor,/fmtUsd\(s\.total_net_pnl_usd\)/,'Monitor net P&L keeps the source total');
assert.match(monitor,/fmtNum\(s\.daily_profit_factor\)/,'Monitor daily PF keeps the source metric');
assert.match(monitor,/fmtUsd\(money\(s\.max_drawdown_usd\), false\)/,'Monitor max drawdown keeps the source metric');
assert.doesNotMatch(monitor,/total_net_pnl_usd\) \/|active_days/,'Monitor tiles must not relabel an averaged value as total P&L');
assert.equal(between(source,'  function renderAlerts()','  /* library */').replace('list.replaceChildren();', 'list.innerHTML = "";'),between(old,'  function renderAlerts()','  /* library */'),'Alert values unchanged');
const oldData=JSON.parse(execFileSync('git',['show','c603621:data/strategies.json'],{encoding:'utf8',maxBuffer:64*1024*1024}));
const newData=JSON.parse(fs.readFileSync(new URL('../data/strategies.json',import.meta.url),'utf8'));
const nowByKey=new Map(newData.strategies.map(s=>[s.platform+'::'+s.name,s]));
const numericKeys=['trades','closed_trades','active_days','total_net_pnl_usd','average_event_net_pnl_usd','daily_profit_factor','daily_sharpe_252','max_drawdown_usd','net_profit_to_max_drawdown','positive_active_month_share','positive_days_share','best_day_usd','worst_day_usd','daily_pnl_std_usd','commission_cashflow_sum_usd'];
for(const prior of oldData.strategies){
  const current=nowByKey.get(prior.platform+'::'+prior.name);
  assert.ok(current,'Prior strategy remains published: '+prior.platform+'::'+prior.name);
  for(const key of numericKeys)assert.equal(current[key],prior[key],'Prior strategy value unchanged: '+prior.name+' '+key);
  const curveByDate=new Map(current.curve.map(p=>[p.d,p.v]));
  for(const point of prior.curve)assert.equal(curveByDate.get(point.d),point.v,'Prior recorded curve point unchanged: '+prior.name+' '+point.d);
}
assert.equal(newData.strategies.length,29,'The refreshed research source adds the ten new implementations');
for (const mobile of [false,true]) {
  const script=compose(source,mobile);new Function(script);
  assert.equal((script.match(/function updateSidebar\(/g)||[]).length,1);
  assert(!script.includes('"edgeos:sidebar:pinned"'));
}
const profiles=[
  [{mobile:true,ua:'Android Mobile',platform:'Linux',touchPoints:5},'mobile'],
  [{mobile:false,ua:'Android Tablet',platform:'Linux',touchPoints:5},'mobile'],
  [{mobile:false,ua:'Linux x86_64 Chrome',platform:'Linux',touchPoints:5},'desktop'],
  [{ua:'Windows Chrome',platform:'Win32',touchPoints:10},'desktop'],
  [{ua:'Macintosh Safari',platform:'MacIntel',touchPoints:5},'mobile'],
  [{ua:'Macintosh Safari',platform:'MacIntel',touchPoints:0},'desktop'],
  [{ua:'Unknown',platform:'',touchPoints:5},'desktop']
];
for(const [signals,expected] of profiles)assert.equal(presentation(signals),expected);
assert.throws(()=>compose(source.replace('const MOBILE =','const REMOVED ='),true),/source changed/);
console.log('PASS: 7 presentation profiles; one navigation owner; isolated review storage; unchanged overview calculations, formatters, monitor values, strategy aggregates and original curves.');
