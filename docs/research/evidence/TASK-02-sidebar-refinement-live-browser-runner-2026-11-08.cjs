const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const playwright = require(require.resolve('playwright', {
  paths: ['C:/Users/Administrator/AppData/Roaming/npm/node_modules/@playwright/mcp']
}));
(async () => {
  const live = process.argv[2] === '--production';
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
  const browser = await playwright.chromium.launch({
    headless: true,
    executablePath: 'C:/Users/Administrator/AppData/Local/ms-playwright/chromium_headless_shell-1252/chrome-headless-shell-win64/chrome-headless-shell.exe'
  });
  try {
    const page = await browser.newPage();
    let source = await fs.readFile('C:/Users/Administrator/Documents/Websites/edgeos/tests/sidebar-interactions-check.js', 'utf8');
    if (live) source = source.replaceAll('http://127.0.0.1:8770/', 'https://keen-mango-7h4k.here.now/');
    const check = eval('(' + source + ')');
    const result = await check(page);
    await fs.writeFile(path.join(__dirname, 'sidebar-refinement-' + (live ? 'live-' : '') + 'browser-evidence.json'), JSON.stringify({target:live ? 'https://keen-mango-7h4k.here.now/' : 'http://127.0.0.1:8770/', ...result}, null, 2));
    console.log(JSON.stringify(result));
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error.stack); process.exitCode = 1; });
