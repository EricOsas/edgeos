const { spawn } = require('node:child_process');
const { createInterface } = require('node:readline');
const fs = require('node:fs');
const path = require('node:path');
const child = spawn('C:/Program Files/nodejs/node.exe', [
  'C:/Users/Administrator/AppData/Roaming/npm/node_modules/chrome-devtools-mcp/build/src/bin/chrome-devtools-mcp.js',
  '--headless', '--isolated',
  '--executablePath=C:/Users/Administrator/AppData/Local/ms-playwright/chromium_headless_shell-1252/chrome-headless-shell-win64/chrome-headless-shell.exe',
  '--no-usage-statistics', '--no-performance-crux'
], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
const pending = new Map();
let id = 0, tools, pageId;
const evidence = { gate: 'Installed Chrome DevTools MCP via direct stdio', results: [] };
createInterface({ input: child.stdout }).on('line', line => {
  let message; try { message = JSON.parse(line); } catch { return; }
  if (message.method === 'roots/list') {
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: message.id, result: { roots: [{ uri: 'file:///C:/Users/Administrator/Documents/site', name: 'EdgeOS' }] } }) + '\n');
    return;
  }
  const item = pending.get(message.id);
  if (item) { clearTimeout(item.timer); pending.delete(message.id); message.error ? item.reject(new Error(JSON.stringify(message.error))) : item.resolve(message.result); }
});
child.stderr.on('data', () => {});
function request(method, params) {
  return new Promise((resolve, reject) => {
    const key = ++id;
    pending.set(key, { resolve, reject, timer: setTimeout(() => reject(new Error(method + ' timed out')), 45000) });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: key, method, params }) + '\n');
  });
}
async function call(name, args = {}) {
  const schema = tools.find(tool => tool.name === name)?.inputSchema;
  if (!schema) throw new Error('Tool unavailable: ' + name);
  const accepted = Object.fromEntries(Object.entries({ pageId, ...args }).filter(([key, value]) => key in schema.properties && value !== undefined));
  const result = await request('tools/call', { name, arguments: accepted });
  if (result.isError) throw new Error(JSON.stringify(result.content));
  return result.content.filter(item => item.type === 'text').map(item => item.text).join('\n');
}
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
(async () => {
  try {
    await request('initialize', { protocolVersion: '2024-11-05', capabilities: { roots: { listChanged: false } }, clientInfo: { name: 'edgeos-sidebar-native', version: '1' } });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
    tools = (await request('tools/list', {})).tools;
    const pages = await call('list_pages');
    pageId = Number(pages.match(/(?:^|\n)(\d+):/)[1]);
    console.log('Chrome connected; actual page:', pageId);
    await call('navigate_page', { type: 'url', url: 'http://127.0.0.1:8770/', timeoutMs: 30000, timeout:30000 });
    await call('resize_page', { width: 1280, height: 850 });
    for (const theme of ['dark', 'light']) {
      await call('emulate', { prefersReducedMotion: 'no-preference', colorScheme: theme });
      await call('evaluate_script', { function: `() => { localStorage.setItem('edgeos:theme', '${theme}'); localStorage.setItem('edgeos:sidebar:pinned', 'false'); location.reload(); }` });
      await delay(1000);
      await call('evaluate_script', { function: `() => { document.documentElement.dataset.theme = '${theme}'; window.__nativeMotion = []; document.querySelector('.rail').addEventListener('pointerenter', e => { if(e.pointerType === 'mouse') { const start = performance.now(); const sample = () => { window.__nativeMotion.push({ dt: performance.now()-start, width: document.querySelector('.rail').getBoundingClientRect().width }); if(performance.now()-start < 1500) requestAnimationFrame(sample); }; requestAnimationFrame(sample); } }); }` });
      const snapshot = await call('take_snapshot');
      const outside = snapshot.match(/uid=([^ ]+) heading /);
      if (!outside) throw new Error('Native snapshot missing an outside heading');
      await call('hover', { uid: outside[1] });
      await delay(400);
      const match = snapshot.match(/uid=([^ ]+) link "Strategy Library"/);
      if (!match) throw new Error('Native snapshot missing Strategy Library link');
      await call('hover', { uid: match[1] });
      await delay(1600);
      const report = await call('evaluate_script', { function: `() => { const frames = window.__nativeMotion; const early = frames.filter(f=>f.dt<450); const intermediate = frames.filter(f=>f.width>56 && f.width<219); if(!early.length || early.some(f=>f.width>56)) throw new Error('Hover opened before 500 ms'); if(!intermediate.length) throw new Error('Opening animation did not interpolate'); const width = document.querySelector('.rail').getBoundingClientRect().width; if(Math.abs(width-220)>1) throw new Error('Meaningful hover failed'); return {theme:'${theme}', width, earlyFrames:early.length, intermediateFrames:intermediate.length, frames}; }` });
      evidence.results.push({ theme, nativeHover: report });
      await call('take_screenshot', { filePath: path.join(__dirname, 'chrome-sidebar-' + theme + '.png'), format: 'png' });
      console.log('Chrome native hover and motion passed:', theme);
    }
    fs.writeFileSync(path.join(__dirname, 'chrome-sidebar-native-evidence.json'), JSON.stringify(evidence, null, 2));
    console.log('Chrome native evidence saved; two themes passed.');
  } finally {
    child.kill();
    for (const item of pending.values()) clearTimeout(item.timer);
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
