import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { compose, presentation } from '../docs/prototypes/mobile-adaptive-source.mjs';
const source = fs.readFileSync(new URL('../js/app.js',import.meta.url),'utf8');
const old = execFileSync('git',['show','7bbe5a4:js/app.js'],{encoding:'utf8'});
const dismissal = `      document.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "touch" || !e.isPrimary || wrap.contains(e.target)
          || STATE.active !== "overview" || !eqTooltipEl || eqTooltipEl.style.display === "none") return;
        eqTooltipEl.style.display = "none";
        renderEquityCurve(null);
      }, { passive: true });

`;
assert.equal(source.split(dismissal).length,2,'One scoped outside-touch dismissal');
const preserved=source.replace(dismissal,'');
assert.equal(preserved.slice(preserved.indexOf('  function equityCurve()')),old.slice(old.indexOf('  function equityCurve()')),'Only outside-touch dismissal changes; chart calculations, datasets and downstream renderers unchanged');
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
console.log('PASS: 7 mode profiles; one state owner; isolated review storage; unchanged chart/rendering code; stale fixture guard.');
