import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { compose, presentation } from '../docs/prototypes/mobile-adaptive-source.mjs';
const source = fs.readFileSync(new URL('../js/app.js',import.meta.url),'utf8');
const old = execFileSync('git',['show','c603621:js/app.js'],{encoding:'utf8'});
const between=(text,start,end)=>{assert(text.includes(start)&&text.includes(end));return text.slice(text.indexOf(start),text.indexOf(end));};
assert.equal(between(source,'  function equityCurve()','  function renderEquityCurve('),between(old,'  function equityCurve()','  function renderEquityCurve('),'Equity/range calculations and KPI values unchanged');
assert.equal(between(source,'  function money(','  async function load('),between(old,'  function money(','  async function load('),'Currency and numerical formatting unchanged');
assert.equal(source.slice(source.indexOf('  function renderMonitorTable()')),old.slice(old.indexOf('  function renderMonitorTable()')),'Monitor, strategy charts and downstream data renderers unchanged');
execFileSync('git',['diff','--exit-code','c603621','--','data','charts'],{stdio:'pipe'});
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
console.log('PASS: 7 presentation profiles; one state owner; isolated review storage; unchanged calculations, formatters, data and downstream renderers; stale fixture guard.');
