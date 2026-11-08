const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const os = require('node:os');
const { spawn } = require('node:child_process');
const playwright = require(require.resolve('playwright', {
  paths: ['C:/Users/Administrator/AppData/Roaming/npm/node_modules/@playwright/mcp']
}));
(async () => {
  const live = process.argv.includes('--production');
  const chart = process.argv.includes('--chart');
  const root = 'C:/Users/Administrator/Documents/Websites/edgeos';
  const server = http.createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
      const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
      if (!file.startsWith(path.resolve(root) + path.sep)) { response.writeHead(403).end(); return; }
      const contentType = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.json':'application/json', '.png':'image/png' }[path.extname(file)];
      response.writeHead(200, { 'Content-Type':contentType || 'application/octet-stream' });
      response.end(await fs.readFile(file));
    } catch { response.writeHead(404).end(); }
  });
  await new Promise((resolve, reject) => { server.on('error', reject); server.listen(8770, '127.0.0.1', resolve); });
  let browser, child;
  try {
    const profile = await fs.mkdtemp(path.join(os.tmpdir(),'edgeos-ui18-chrome-'));
    let endpoint;
    child = spawn('C:/Users/Administrator/AppData/Local/ms-playwright/chromium_headless_shell-1252/chrome-headless-shell-win64/chrome-headless-shell.exe',
      ['--headless','--no-sandbox','--disable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],
      {windowsHide:true,stdio:['ignore','ignore','pipe']});
    child.stderr.on('data', bytes => { endpoint ||= bytes.toString().match(/DevTools listening on (ws:\/\/\S+)/)?.[1]; });
    child.on('error',error=>console.error(error.message));
    for(let i=0;i<100 && !endpoint;i++) await new Promise(resolve=>setTimeout(resolve,100));
    if(!endpoint) throw new Error('Owned Chrome did not expose its DevTools endpoint');
    browser = await playwright.chromium.connectOverCDP(endpoint,{timeout:15000});
    console.log('Connected to owned Chrome through its actual DevTools endpoint.');
    const page = browser.contexts()[0]?.pages()[0];
    if(!page) throw new Error('Owned Chrome has no initial page');
    await page.bringToFront();
    console.log('Using the existing owned Chrome page.');
    let source = await fs.readFile('C:/Users/Administrator/Documents/Websites/edgeos/tests/' + (chart ? 'equity-touch-check.js' : 'sidebar-interactions-check.js'), 'utf8');
    if (live) source = source.replaceAll('http://127.0.0.1:8770/', 'https://keen-mango-7h4k.here.now/');
    const check = eval('(' + source + ')');
    const result = await check(page);
    await fs.writeFile(path.join(__dirname, (chart ? 'ui18-' : 'sidebar-refinement-') + (live ? 'live-' : '') + 'browser-evidence.json'), JSON.stringify({target:live ? 'https://keen-mango-7h4k.here.now/' : 'http://127.0.0.1:8770/', ...result}, null, 2));
    console.log(chart ? 'UI-18 browser cases passed: '+result.passed : JSON.stringify(result));
  } finally { if(browser) await browser.close(); child?.kill(); server.close(); }
})().catch(error => { console.error(error.stack); process.exitCode = 1; });
