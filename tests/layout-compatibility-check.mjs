import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const [executable, baseUrl, outputDir] = process.argv.slice(2);
assert(executable && baseUrl && outputDir, 'Usage: node layout-compatibility-check.mjs <chrome> <site-url> <evidence-directory>');
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const profiles = [
  { name: 'tecno-portrait', width: 360, height: 800, mobile: true },
  { name: 'android-display-scale', width: 384, height: 800, mobile: true },
  { name: 'wide-phone', width: 414, height: 896, mobile: true },
  { name: 'tecno-landscape', width: 800, height: 360, mobile: true },
  { name: 'pinned-desktop', width: 980, height: 850, mobile: false, pin: true },
  { name: 'narrow-desktop', width: 480, height: 850, mobile: false },
  { name: 'mobile-desktop', width: 980, height: 850, mobile: false, screenWidth: 360, screenHeight: 800, touch: true },
  { name: 'tiny-pinned-desktop', width: 480, height: 850, mobile: false, pin: true },
  { name: 'wide-desktop', width: 1440, height: 900, mobile: false }
];
const evidence = { siteUrl: baseUrl, browser: null, assets: {}, results: [] };
for (const asset of ['css/app.css', 'js/app.js']) {
  const response = await fetch(new URL(asset, baseUrl), { signal: AbortSignal.timeout(15000) });
  assert(response.ok, asset + ' loads');
  const bytes = Buffer.from(await response.arrayBuffer());
  const expected = await fs.readFile(path.join(root, asset));
  assert.equal(hash(bytes), hash(expected), asset + ': test the current source bytes');
  evidence.assets[asset] = hash(bytes);
}
await fs.mkdir(outputDir, { recursive: true });
const fixture = await fs.readFile(path.join(root, 'tests/strategy-detail-devtools.js'), 'utf8');
const profileDir = await fs.mkdtemp(path.join(os.tmpdir(), 'edgeos-layout-cdp-'));
const browser = spawn(executable, ['--headless', '--disable-gpu', '--no-sandbox', '--enable-logging=stderr', '--no-first-run', '--no-default-browser-check',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--remote-debugging-address=127.0.0.1',
  '--remote-debugging-port=0', '--user-data-dir=' + profileDir, 'about:blank'],
  { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
let endpoint, startup = '', socket, sequence = 0, pageSession;
const pending = new Map();
browser.stderr.on('data', bytes => { startup += bytes.toString(); endpoint ||= startup.match(/DevTools listening on (ws:\/\/\S+)/)?.[1]; });
function send(method, params = {}, session = pageSession) {
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    const timeout = setTimeout(() => { pending.delete(id); reject(new Error(method + ' timed out')); }, 45000);
    pending.set(id, { resolve: value => { clearTimeout(timeout); resolve(value); }, reject: error => { clearTimeout(timeout); reject(error); } });
    socket.send(JSON.stringify({ id, method, params, ...(session ? { sessionId: session } : {}) }));
  });
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result.value;
}
const snapshot = `(() => {
  const pane = document.querySelector('.canvas');
  const value = document.querySelector('#overview .kpi-value');
  return { viewport: { width: innerWidth, height: innerHeight }, phone: document.documentElement.dataset.navigation === 'phone',
    supportsContainerQueries: CSS.supports('container-type', 'inline-size'), supportsDynamicViewport: CSS.supports('height', '100dvh'),
    columns: getComputedStyle(document.querySelector('#overview .kpi-strip')).gridTemplateColumns.split(' ').length,
    rangeRows: new Set([...document.querySelectorAll('#overview .time-btn')].map(button => Math.round(button.getBoundingClientRect().y))).size,
    valueFont: parseFloat(getComputedStyle(value).fontSize), paneWidth: pane.clientWidth, paneScrollWidth: pane.scrollWidth };
})()`;
try {
  for (let i = 0; i < 450 && !endpoint && browser.exitCode === null; i++) {
    const activePort = await fs.readFile(path.join(profileDir, 'DevToolsActivePort'), 'utf8').catch(() => null);
    if (activePort) {
      const [port, browserPath] = activePort.trim().split(/\r?\n/);
      endpoint = 'ws://127.0.0.1:' + port + browserPath;
    }
    if (!endpoint) await delay(100);
  }
  assert(endpoint, 'Chrome started; exit=' + browser.exitCode + ': ' + startup.slice(-500));
  const address = new URL(endpoint), origin = 'http://127.0.0.1:' + address.port;
  evidence.browser = (await (await fetch(origin + '/json/version')).json()).Browser;
  socket = new WebSocket(endpoint);
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data), request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id);
    if (message.error) request.reject(new Error(message.error.message));
    else request.resolve(message.result);
  });
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  socket.addEventListener('close', () => {
    for (const request of pending.values()) request.reject(new Error('Chrome DevTools connection closed'));
    pending.clear();
  });
  const { browserContextId } = await send('Target.createBrowserContext');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
  pageSession = (await send('Target.attachToTarget', { targetId, flatten: true })).sessionId;
  await send('Page.enable');
  await send('Runtime.enable');
  for (const profile of profiles) for (const theme of ['dark', 'light']) {
    const result = { profile: profile.name, theme, passed: false };
    const bootstrap = await send('Page.addScriptToEvaluateOnNewDocument', { source:
      `window.__devtoolsErrors=[];addEventListener('error',event=>{if(event.message)__devtoolsErrors.push(event.message)});` +
      `addEventListener('unhandledrejection',event=>__devtoolsErrors.push(String(event.reason)));` +
      `localStorage.setItem('edgeos:theme',${JSON.stringify(theme)});localStorage.setItem('edgeos:timeRange','all');` +
      `localStorage.setItem('edgeos:sidebar:pinned',${JSON.stringify(String(!!profile.pin))});` });
    try {
      await send('Emulation.setDeviceMetricsOverride', { width: profile.width, height: profile.height, deviceScaleFactor: 2,
        mobile: profile.mobile, screenWidth: profile.screenWidth || profile.width, screenHeight: profile.screenHeight || profile.height });
      await send('Emulation.setTouchEmulationEnabled', { enabled: profile.mobile || !!profile.touch });
      await send('Emulation.setUserAgentOverride', { userAgent: profile.mobile
        ? 'Mozilla/5.0 (Linux; Android 9; Tecno Camon 12) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/101.0.4951.61 Mobile Safari/537.36'
        : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/101.0.4951.61 Safari/537.36' });
      await send('Page.navigate', { url: baseUrl });
      let ready = false;
      for (let i = 0; i < 300 && !ready; i++) {
        await delay(100);
        ready = await evaluate("Boolean(document.querySelector('#eq-canvas')?._equityLayout?.series?.length && document.querySelector('#monitor-table tbody tr'))");
      }
      assert(ready, 'Site data and chart initialized');
      await evaluate('document.fonts.ready.then(()=>Promise.all(document.querySelector(".shell").getAnimations().map(animation=>animation.finished.catch(()=>{})))).then(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))');
      result.layout = await evaluate(snapshot);
      const screenshot = await send('Page.captureScreenshot', { format: 'png' });
      await fs.writeFile(path.join(outputDir, profile.name + '-' + theme + '.png'), Buffer.from(screenshot.data, 'base64'));
      if (profile.pin) assert(result.layout.columns === (profile.name === 'tiny-pinned-desktop' ? 1 : 2) && result.layout.valueFont <= 17, 'Pinned content uses compact density');
      result.checks = await evaluate('(' + fixture + ')()');
      const maxHeight = await evaluate("parseFloat(getComputedStyle(document.querySelector('#detail-trades-wrap')).maxHeight)");
      assert(Number.isFinite(maxHeight) && maxHeight <= 480, 'Trade pane keeps a bounded scroll height');
      result.tradeMaxHeight = maxHeight;
      await evaluate("document.querySelector(document.documentElement.dataset.navigation === 'phone' ? '.phone-link[data-section=\"overview\"]' : '.rail-link[data-section=\"overview\"]').click()");
      const portfolio = await evaluate("document.querySelector('#eq-canvas')._equityLayout.series");
      result.nativeActivations = [];
      for (let activation = 0; activation < 2; activation++) {
        const point = await evaluate("(() => { const button=document.querySelector('#monitor-table button'); button.scrollIntoView({block:'center'}); button.focus(); const rect=button.getBoundingClientRect(); return {x:rect.x+rect.width/2,y:rect.y+rect.height/2}; })()");
        if (profile.mobile || profile.touch) {
          await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...point, id: 1 }] });
          await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        } else {
          await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r', unmodifiedText: '\r' });
          await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
        }
        await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
        const pressed = await evaluate("document.querySelector('#monitor-table button').getAttribute('aria-pressed')");
        result.nativeActivations.push({ activation: activation + 1, pressed });
        assert(pressed === String(activation === 0), 'Native activation selects, then deselects strategy: activation ' + (activation + 1) + ', pressed=' + pressed);
      }
      assert.deepEqual(await evaluate("document.querySelector('#eq-canvas')._equityLayout.series"), portfolio, 'Native deselection restores the same portfolio curve');
      result.nativeInput = profile.mobile || profile.touch ? 'two native taps' : 'two native Enter activations';
      result.passed = true;
    } catch (error) { result.error = error.message.split('\n')[0]; }
    finally { await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: bootstrap.identifier }); }
    evidence.results.push(result);
    console.log(JSON.stringify({ browser: evidence.browser, profile: result.profile, theme, passed: result.passed, error: result.error, layout: result.layout }));
  }
} finally {
  if (socket?.readyState === WebSocket.OPEN) await send('Browser.close', {}, null).catch(() => {});
  socket?.close();
  if (browser.exitCode === null) await Promise.race([new Promise(resolve => browser.once('exit', resolve)), delay(2000)]);
  if (browser.exitCode === null && !browser.killed) browser.kill();
}
evidence.passed = evidence.results.filter(result => result.passed).length;
evidence.failed = evidence.results.length - evidence.passed;
await fs.writeFile(path.join(outputDir, 'results.json'), JSON.stringify(evidence, null, 2));
console.log(JSON.stringify({ browser: evidence.browser, passed: evidence.passed, failed: evidence.failed, evidence: path.join(outputDir, 'results.json') }));
if (evidence.failed) process.exitCode = 1;
