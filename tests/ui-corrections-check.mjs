import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = file => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const html = read('index.html'), app = read('js/app.js'), css = read('css/app.css');
const sw = read('sw.js'), publisher = read('publish-here-now.mjs'), attribution = read('js/attribution.js');
assert.match(html, /http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate"/);
assert.match(html, /serviceWorker\.register\('\/sw\.js', \{ updateViaCache: 'none' \}\)/);
assert.match(sw, /self\.skipWaiting\(\)/);
assert.match(sw, /fetch\(event\.request, \{ cache: 'no-store' \}\)/);
assert.match(publisher, /"sw\.js"/);
assert.match(html, /js\/attribution\.js/);
assert.match(publisher, /"js\/attribution\.js"/);
assert.match(attribution, /root\.EdgeOSAttribution = \{ strategyKey, realizedCurves \}/);
assert.match(app, /function resetRangeButtons\(\) \{ selectRange\("all"\); \}/);
assert.match(app, /selectRange\(btn\.dataset\.range\);[\s\S]{0,80}STATE\.timeRange = btn\.dataset\.range/);
assert.doesNotMatch(app, /resetRangeButtons\(\);\n\s+setButtonSelected\(btn, true\)/);
// Approved rail plan §4.1: 52px collapsed column, 36x36 link, 8px side margins, icon centre 26px.
assert.match(css, /--rail-width: 52px;/);
assert.match(css, /gap: 12px;\n {2}padding: 9px;\n {2}margin: 0 8px;/);
assert.match(css, /width: 36px;\n {2}margin-inline: 8px;\n {2}padding: 9px;\n {2}gap: 0;/);
assert.match(css, /padding: 8px 14px; border-bottom: 1px solid transparent;/);
assert.match(app, /#sidebar-backdrop"\)\.addEventListener\("pointerdown", \(e\) => \{ e\.stopPropagation\(\); \}/);
assert.match(app, /#sidebar-backdrop"\)\.addEventListener\("click",[\s\S]{0,160}updateSidebar\(\)/);
assert.doesNotMatch(app, /#sidebar-backdrop[\s\S]{0,200}?pointerdown[\s\S]{0,200}?updateSidebar\(\)/);
assert.match(app, /STATE\.timeRange = "all";[\s\S]{0,120}resetRangeButtons\(\)/);
// Leaving Accounts clears its detail without restoring the old list scroll over the new route.
assert.match(app, /STATE\.active === "accounts" && id !== "accounts" && ACC_SELECTED\) closeAccount\(false\)/);
assert.match(app, /function closeAccount\(restore = true\)[\s\S]{0,160}accRestoreProvider\(ACC_PROVIDER, restore \? accountListReturn : null\)/);
assert.match(app, /#sidebar-backdrop/);
assert.match(app, /strategyKey: accStrategyKey, realizedCurves/);
assert.match(app, /function accEquitySeries\(account\)/);
assert.match(app, /const series = accEquitySeries\(account\)/);
assert.match(app, /function accDrawSpark\(/);
assert.match(app, /function renderAccountAnalytics\(/);
assert.match(app, /Cumulative realized P&L for /);
assert.match(html, /id="acc-equity-canvas"/);
assert.match(app, /label\("Strategy ID \/ comment"\)/);
assert.match(app, /withStrategy \? "<td" \+ label\("Time"\)/);
assert.match(css, /#sidebar-backdrop \{ position: fixed; inset: 0; z-index: 99;/);
// Owner directive: popup backdrops are neutral dark-gray blur, never a colored tint.
assert.match(css, /--overlay-glass-tint: rgb\(18 18 18 \/ 36%\);/);
assert.match(css, /--overlay-glass-tint: rgb\(18 18 18 \/ 26%\);/);
assert.doesNotMatch(css, /--overlay-glass-tint: rgb\((?!(?:18 18 18)\b)/);
assert.match(css, /:is\(#lib-options, #acc-options, dialog\.settings-sheet\)::backdrop \{[\s\S]{0,220}backdrop-filter: var\(--overlay-glass-blur\)/);
// Phone sheets keep a visible frame of the page (and its blurred Settings) behind them.
assert.match(css, /width: calc\(100% - 24px\); max-height: min\(84dvh, calc\(100dvh - 104px\)\)/);
assert.match(css, /max-height: calc\(var\(--phone-viewport-height\) \* \.8 - env\(safe-area-inset-top, 0px\) - env\(safe-area-inset-bottom, 0px\)\)/);
assert.match(css, /\.profile-detail-body \{\n {2}margin-top: 12px;\n {2}padding: 16px 18px;/);
console.log('UI corrections: cache update, range reset, account reset, mobile backdrop and detail layout invariants pass.');
