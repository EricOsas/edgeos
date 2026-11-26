import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { compose, presentation } from '../docs/prototypes/mobile-adaptive-source.mjs';
const source = fs.readFileSync(new URL('../js/app.js',import.meta.url),'utf8').replace(/\r\n/g, '\n');
const old = execFileSync('git',['show','c603621:js/app.js'],{encoding:'utf8'}).replace(/\r\n/g, '\n');
const between=(text,start,end)=>{const from=text.indexOf(start),to=text.indexOf(end,from);assert(from>=0&&to>from);return text.slice(from,to);};
assert.equal(between(source,'  function equityCurve(','  /* overview */').replace('function equityCurve(strategies = STATE.strategies, selectedDates = null)', 'function equityCurve()').replace('strategies.forEach', 'STATE.strategies.forEach').replace('selectedDates || ', ''), between(old,'  function equityCurve()','  /* overview */'),'Original equity/range calculation is preserved with explicit input selection');
assert.equal(between(source,'  function renderKpis()','  /* cached daily aggregate').replace('overviewEquityCurve()', 'equityCurve()').replace('box.replaceChildren();', 'box.innerHTML = "";'), between(old,'  function renderKpis()','  /* cached daily aggregate'),'KPI formulas unchanged');
assert.equal(between(source,'  function money(','  const SECTION_TITLES').trimEnd(),between(old,'  function money(','  function fmtDate(').trimEnd(),'Currency and numerical formatting unchanged');
assert.equal(between(source,'  function fmtDate(','  async function load('),between(old,'  function fmtDate(','  async function load('),'Date formatting unchanged');
assert.equal(between(source,'      const status = money(s.positive_days_share)','      tr.innerHTML ='),between(old,'      const status = money(s.positive_days_share)','      tr.innerHTML ='),'Monitor formulas unchanged');
const monitorValues = text => between(between(text,'  function renderMonitorTable()','  function renderAlerts()'), '        "<td class=\'num\'>"', '      tbody.appendChild(tr);');
assert.equal(monitorValues(source), monitorValues(old), 'Monitor numerical cells unchanged');
assert.equal(between(source,'  function renderAlerts()','  /* library */').replace('list.replaceChildren();', 'list.innerHTML = "";'),between(old,'  function renderAlerts()','  /* library */'),'Alert values unchanged');
execFileSync('git',['diff','--exit-code','c603621','--','data/strategies.json','charts'],{stdio:'pipe'});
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
