import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const [executable, baseUrl, outputDir, profileFilter, expectedFileVersion, sourceRef = 'HEAD', suite = 'full'] = process.argv.slice(2);
assert(executable && baseUrl && outputDir, 'Usage: node layout-compatibility-check.mjs <chrome> <site-url> <evidence-directory> [profile-filter] [expected-file-version] [source-ref|worktree] [full|navigation]');
assert(['full', 'navigation'].includes(suite), 'Select full or navigation browser suite');
assert(sourceRef !== 'worktree' || ['127.0.0.1', 'localhost', '[::1]'].includes(new URL(baseUrl).hostname), 'Worktree byte checks are for loopback only');
if (expectedFileVersion) {
  const fileVersion = execFileSync('powershell', ['-NoProfile', '-Command', `(Get-Item -LiteralPath '${executable.replace(/'/g, "''")}').VersionInfo.FileVersion`], { encoding: 'utf8' }).trim();
  assert.equal(fileVersion, expectedFileVersion, 'browser executable FileVersion must match the claimed engine');
}
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const allProfiles = [
  { name: 'tecno-portrait', width: 360, height: 800, mobile: true },
  { name: 'android-display-scale', width: 384, height: 800, mobile: true },
  { name: 'wide-phone', width: 414, height: 896, mobile: true },
  { name: 'roomier-phone', width: 465, height: 850, mobile: true },
  { name: 'tecno-landscape', width: 800, height: 360, mobile: true },
  { name: 'pinned-desktop', width: 980, height: 850, mobile: false, pin: true },
  { name: 'narrow-desktop', width: 480, height: 850, mobile: false },
  { name: 'mobile-desktop', width: 980, height: 850, mobile: false, screenWidth: 360, screenHeight: 800, touch: true },
  { name: 'tiny-pinned-desktop', width: 480, height: 850, mobile: false, pin: true },
  { name: 'wide-desktop', width: 1440, height: 900, mobile: false }
];
const requestedProfiles = profileFilter && profileFilter !== '*' ? profileFilter.split(',') : [];
const navigationProfiles = ['narrow-desktop', 'tecno-portrait', 'roomier-phone'];
const profiles = allProfiles.filter(profile => (!requestedProfiles.length || requestedProfiles.some(name => profile.name.includes(name)))
  && (suite === 'full' || navigationProfiles.includes(profile.name)));
assert(profiles.length > 0, 'profile filter matches at least one profile: ' + profileFilter);
const evidence = { siteUrl: baseUrl, sourceRef, suite, browser: null, assets: {}, servedAssetHashes: {}, results: [] };
function record(result) {
  evidence.results.push(result);
  console.log(JSON.stringify({ browser: evidence.browser, profile: result.profile, theme: result.theme, passed: result.passed, error: result.error, layout: result.layout }));
}
const assets = ['css/app.css', 'js/app.js', 'js/accounts-view.js', 'data/strategies.json', 'data/strategy-profiles.json', 'data/strategy-trades.json', 'assets/logos/myfxbook.png', 'assets/logos/metatrader5.png'];
if (sourceRef === 'worktree') assets.push('index.html', 'css/design-tokens.css', 'js/attribution.js', 'sw.js');
for (const asset of assets) {
  const response = await fetch(new URL(asset, baseUrl), { signal: AbortSignal.timeout(15000) });
  assert(response.ok, asset + ' loads');
  let bytes = Buffer.from(await response.arrayBuffer());
  evidence.servedAssetHashes[asset] = hash(bytes);
  let expected = sourceRef === 'worktree' ? await fs.readFile(path.join(root, asset))
    : execFileSync('git', ['show', sourceRef + ':' + asset], { cwd: root, maxBuffer: 64 * 1024 * 1024 });
  if (sourceRef !== 'worktree' && /\.(?:css|js|json|html)$/.test(asset)) {
    bytes = Buffer.from(bytes.toString('utf8').replace(/\r\n/g, '\n'));
    expected = Buffer.from(expected.toString('utf8').replace(/\r\n/g, '\n'));
  }
  assert.equal(hash(bytes), hash(expected), asset + ': matches ' + (sourceRef === 'worktree' ? 'the exact worktree bytes' : 'committed source ' + sourceRef + ' (line endings normalized for text)'));
  evidence.assets[asset] = hash(bytes);
}
await fs.mkdir(outputDir, { recursive: true });
const fixture = await fs.readFile(path.join(root, 'tests/strategy-detail-devtools.js'), 'utf8');
const libraryFixture = await fs.readFile(path.join(root, 'tests/library-controls-devtools.js'), 'utf8');
const accountsFixture = await fs.readFile(path.join(root, 'tests/accounts-ui-devtools.js'), 'utf8');
const familyFixture = await fs.readFile(path.join(root, 'tests/strategy-family-devtools.js'), 'utf8');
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
  evidence.browserFileVersion = expectedFileVersion || null;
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
      `localStorage.setItem('edgeos:theme',${JSON.stringify(theme)});localStorage.setItem('edgeos:timeRange','all');localStorage.removeItem('edgeos:library:view:v2');` +
      `localStorage.setItem('edgeos:sidebar:pinned',${JSON.stringify(String(!!profile.pin))});` });
    try {
      await send('Emulation.setDeviceMetricsOverride', { width: profile.width, height: profile.height, deviceScaleFactor: 2,
        mobile: profile.mobile, screenWidth: profile.screenWidth || profile.width, screenHeight: profile.screenHeight || profile.height });
      await send('Emulation.setTouchEmulationEnabled', { enabled: profile.mobile || !!profile.touch });
      await send('Emulation.setUserAgentOverride', { userAgent: profile.mobile
        ? 'Mozilla/5.0 (Linux; Android 9; Tecno Camon 12) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/101.0.4951.61 Mobile Safari/537.36'
        : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/101.0.4951.61 Safari/537.36' });
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
      await send('Page.navigate', { url: baseUrl });
      let ready = false;
      for (let i = 0; i < 300 && !ready; i++) {
        await delay(100);
        ready = await evaluate("Boolean(document.querySelector('#eq-canvas')?._equityLayout?.series?.length && document.querySelector('#monitor-cards .monitor-card'))");
      }
      assert(ready, 'Site data and chart initialized');
      await evaluate('Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,4000))]).then(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))');
      /* Rail and viewport settle before density is read, so a mid-transition width cannot change the measured band. */
      await evaluate(`new Promise(resolve => {
        const pane = document.querySelector('.canvas');
        let last = -1, stable = 0, frames = 0;
        function step() {
          const width = pane.clientWidth;
          stable = width === last ? stable + 1 : 0; last = width; frames++;
          if (stable >= 3 || frames > 180) return resolve();
          requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      })`);
      result.layout = await evaluate(snapshot);
      if (profile.name === 'tecno-portrait') {
        // Headless Chromium omits Android browser chrome; model its visible bounds
        // independently of the layout viewport, then restore the native accessors.
        result.visibleViewport = await evaluate(`(async () => {
          const viewport = window.visualViewport, top = 28, height = viewport.height - 100;
          const tick = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          const bounds = () => {const r = s => document.querySelector(s).getBoundingClientRect();
            return {shellTop:r('.shell').top, navBottom:r('#phone-nav').bottom,
              paneBottom:r('.canvas').bottom, navTop:r('#phone-nav').top, headingTop:r('#overview h1').top};};
          const initial = bounds();
          Object.defineProperty(viewport,'height',{configurable:true,value:height});
          Object.defineProperty(viewport,'offsetTop',{configurable:true,value:top});
          viewport.dispatchEvent(new Event('resize')); viewport.dispatchEvent(new Event('scroll')); await tick();
          const compact = bounds(), pane = document.querySelector('.canvas');
          pane.scrollTop = 140; await tick(); const scrolled = pane.scrollTop;
          pane.scrollTop = 0; await tick(); const returnedHeadingTop = bounds().headingTop;
          delete viewport.height; delete viewport.offsetTop;
          viewport.dispatchEvent(new Event('resize')); await tick();
          return {top,height,compact,scrolled,returnedHeadingTop,initial,restored:bounds()};
        })()`);
        const v = result.visibleViewport;
        assert(v.compact.shellTop >= v.top - 1 && v.returnedHeadingTop >= v.top - 1 && v.scrolled >= 100, 'Scrolling back to the top reveals the heading below the browser controls');
        assert(v.compact.navBottom <= v.top + v.height + 1 && Math.abs(v.compact.paneBottom - v.compact.navTop) < 1, 'Bottom navigation stays inside the visible viewport and outside the scrolling content');
        assert(Math.abs(v.initial.navBottom - v.restored.navBottom) <= 1, 'Phone bounds restore when browser chrome recedes');
      }
      const screenshot = await send('Page.captureScreenshot', { format: 'png' });
      await fs.writeFile(path.join(outputDir, profile.name + '-' + theme + '.png'), Buffer.from(screenshot.data, 'base64'));
      if (profile.pin) assert(result.layout.columns === (profile.name === 'tiny-pinned-desktop' ? 1 : 2) && result.layout.valueFont <= 17, 'Pinned content uses compact density');
      if (profile.name === 'narrow-desktop') {
        const point = selector => evaluate(`(() => { const {x,y,width,height}=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return {x:x+width/2,y:y+height/2}; })()`);
        const move = (x, y) => send('Input.dispatchMouseEvent', {type:'mouseMoved', x, y, pointerType:'mouse'});
        const click = async p => {
          await move(p.x, p.y);
          await send('Input.dispatchMouseEvent', {type:'mousePressed', ...p, button:'left', buttons:1, clickCount:1});
          await send('Input.dispatchMouseEvent', {type:'mouseReleased', ...p, button:'left', clickCount:1});
        };
        await move(440, 450);
        await click(await point('.rail-link[data-section="strategy-library"]'));
        await click(await point('#lib-search-toggle'));
        assert(await evaluate("document.activeElement.id==='lib-filter'"), 'Native search activation');
        await send('Input.insertText', {text:'Gold X9'});
        const sampleRail = async () => {
          // Arm the sampler before the pointer moves: a fast engine can finish the
          // width transition while the CDP evaluate round-trip is still in flight.
          const framesPromise = evaluate(`new Promise(resolve => {
            const samples=[], start=performance.now(), rail=document.querySelector('.rail'), pane=document.querySelector('.canvas');
            function frame() {
              const r=rail.getBoundingClientRect(), p=pane.getBoundingClientRect();
              samples.push([r.width, p.left, p.width]);
              if (r.width>=219.5 || performance.now()-start>1500) resolve(samples);
              else requestAnimationFrame(frame);
            }
            requestAnimationFrame(frame);
          })`);
          await move(27, 460);
          return framesPromise;
        };
        let frames = [];
        for (let attempt = 0; attempt < 3; attempt++) {
          await move(440, 450);
          await delay(350);
          frames = await sampleRail();
          if (frames.some(([width]) => width > 56 && width < 219)) break;
        }
        const [rail, left, pane] = frames.at(-1);
        result.narrowRail = {rail, left, pane, intermediate:frames.filter(([width])=>width>56&&width<219).length};
        assert(rail >= 219.5 && left >= rail - 1, '480px native hover reserves the rail track: ' + JSON.stringify(result.narrowRail));
        assert(frames.every(([width,x])=>x>=width-1) && result.narrowRail.intermediate > 0, 'Rail never paints across the canvas during the expansion');
        assert(pane >= 250 && await evaluate("document.querySelector('.canvas').scrollWidth<=document.querySelector('.canvas').clientWidth+1"), 'Remaining Library fits without a horizontal canvas scrollbar');
        const x9 = '#library-cards .lib-family';
        for (const control of ['.lib-title-open', '.lib-variant-select']) {
          const p = await point(x9 + ' ' + control);
          assert(await evaluate(`!!document.elementFromPoint(${p.x},${p.y})?.closest(${JSON.stringify(control)})`), 'Expanded rail leaves ' + control + ' hittable');
        }
        const expandedShot = await send('Page.captureScreenshot', {format:'png'});
        await fs.writeFile(path.join(outputDir, profile.name + '-' + theme + '-hover.png'), Buffer.from(expandedShot.data,'base64'));
        result.narrowRail.boundaries = [];
        for (const width of [459, 460, 550, 551, profile.width]) {
          await send('Emulation.setDeviceMetricsOverride', {width, height:profile.height, deviceScaleFactor:2, mobile:false, screenWidth:width, screenHeight:profile.height});
          await delay(400);
          const edge = await evaluate(`(() => {const r=document.querySelector('.rail').getBoundingClientRect(), p=document.querySelector('.canvas').getBoundingClientRect(); return {width:innerWidth, rail:r.right, canvas:p.left, available:p.width};})()`);
          const reserved = width >= 460 && width <= 550;
          assert(edge.width===width && edge.rail>=219.5 && Math.abs(edge.canvas-(reserved?edge.rail:52))<1, 'Narrow desktop track applies only inside its measured width band: ' + JSON.stringify(edge));
          if (reserved) assert(edge.available>=240, 'The track leaves at least 240px of desktop canvas');
          result.narrowRail.boundaries.push(edge);
        }
        await move(450, 450);
        assert(await evaluate(`new Promise(resolve => { const start=performance.now(); function frame(){const w=document.querySelector('.rail').getBoundingClientRect().width;if(w<=52.5||performance.now()-start>1000)resolve(w<=52.5);else requestAnimationFrame(frame);} requestAnimationFrame(frame); })`), 'Moving off the rail restores the collapsed track');
        await click(await point(x9 + ' .lib-title-open'));
        assert(await evaluate("document.querySelector('.canvas').dataset.section==='detail' && /^Gold X9/.test(document.querySelector('#detail-title').textContent)"), 'Trusted left-card click still opens X9');
        await click(await point('#detail-close'));
        await click(await point('.rail-link[data-section="overview"]'));
        await move(450, 450);
      }
      if (profile.name === 'tecno-portrait' || profile.name === 'roomier-phone') {
        const more = await evaluate("(()=>{const r=document.querySelector('#phone-more').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()");
        const tap = async p => {
          await send('Input.dispatchTouchEvent', {type:'touchStart',touchPoints:[{...p,id:1}]});
          await send('Input.dispatchTouchEvent', {type:'touchEnd',touchPoints:[]});
        };
        const waitFor = async (condition, label) => {
          for (let i=0; i<64; i++) {
            if (await evaluate(condition)) return;
            await delay(25);
          }
          throw new Error(label);
        };
        await tap(more);
        await waitFor("!document.querySelector('#sidebar-backdrop').hidden", 'Trusted More tap opens the sidebar backdrop');
        const paint = await evaluate(`(() => {
          const backdrop=document.querySelector('#sidebar-backdrop'), style=getComputedStyle(backdrop);
          return {visible: !backdrop.hidden, color:style.backgroundColor, blur:style.backdropFilter || 'none', supports:CSS.supports('backdrop-filter','blur(8px)')};
        })()`);
        result.phoneBackdrop = paint;
        assert(paint.visible, 'Trusted More tap opens the sidebar backdrop');
        if (profile.name === 'tecno-portrait') {
          const channels = paint.color.match(/[\d.]+/g).map(Number).slice(0,3);
          const neutral = channels.length===3 && Math.max(...channels)-Math.min(...channels)<=1;
          assert(neutral && (!paint.supports || paint.blur.startsWith('blur(')), 'Small-phone sidebar uses a neutral tint and supported blur: ' + JSON.stringify(paint));
        } else assert(paint.blur==='none' && paint.color==='rgba(0, 0, 0, 0.28)', 'Roomier phone keeps the original scrim: ' + JSON.stringify(paint));
        await delay(375); // Capture the painted panel after the independent slide-in.
        const moreShot = await send('Page.captureScreenshot', {format:'png'});
        await fs.writeFile(path.join(outputDir, profile.name + '-' + theme + '-more.png'), Buffer.from(moreShot.data,'base64'));
        await tap({x:profile.width-18,y:160});
        await waitFor("document.querySelector('#sidebar-backdrop').hidden && document.querySelector('.canvas').dataset.section==='overview'", 'Sidebar backdrop tap dismisses without routing');
        result.phoneBackdrop.dismissedWithoutRouting = true;
        const point = selector => evaluate(`(() => {const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};})()`);
        await tap(more);
        await waitFor("document.querySelector('.rail.rail-expanded')?.getBoundingClientRect().left>=-1", 'More panel enters the viewport');
        await tap(await point('.rail-link[data-section="settings"]'));
        await waitFor("document.querySelector('.canvas').dataset.section==='settings' && getComputedStyle(document.querySelector('.rail')).visibility==='hidden'", 'More routes to Settings and clears the canvas');
        await tap(await point('#open-integrations'));
        await waitFor("document.querySelector('#integrations').open", 'Native touch opens Integrations');
        const nav = await point('.phone-link[data-section="strategy-library"]');
        const initialTime = await evaluate('performance.timeOrigin');
        assert(await evaluate(`document.elementFromPoint(${nav.x},${nav.y})===document.querySelector('#integrations')`), 'The tap over phone navigation is on the modal backdrop');
        await send('Input.dispatchTouchEvent', {type:'touchStart',touchPoints:[{...nav,id:1}]});
        assert(await evaluate("document.querySelector('#integrations').open"), 'The modal stays active after backdrop pointerdown');
        await send('Input.dispatchTouchEvent', {type:'touchEnd',touchPoints:[]});
        await waitFor("!document.querySelector('#integrations').open && location.hash==='#settings' && document.activeElement.id==='open-integrations'", 'The same tap dismisses, restores focus, and never routes to Library');
        await tap(nav);
        await waitFor("location.hash==='#strategy-library'", 'The next intentional tap routes normally');
        assert.equal(await evaluate('performance.timeOrigin'), initialTime, 'Modal tap and next navigation never reload the document');
        result.integrationDismissal = {point:nav, firstTap:'settings', nextTap:'strategy-library', focusReturned:true};
        await tap(await point('.phone-link[data-section="overview"]'));
        await waitFor("location.hash==='#overview'", 'Restore Overview for later fixtures');
      }
      if (suite === 'navigation') {
        result.passed = true;
        record(result);
        continue;
      }
      result.library = await evaluate('(' + libraryFixture + ')()');
      const libraryShot = await send('Page.captureScreenshot', { format: 'png' });
      await fs.writeFile(path.join(outputDir, profile.name + '-' + theme + '-library.png'), Buffer.from(libraryShot.data, 'base64'));
      await evaluate(`(async()=>{document.querySelector('#lib-search-toggle').click();const input=document.querySelector('#lib-filter');input.value=document.querySelector('#library-cards .lib-card-top strong').textContent;input.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#library-cards canvas')?.parentElement.scrollIntoView({block:'center'});const until=performance.now()+5000;while(document.querySelector('#library-cards canvas')?.dataset.reveal!=='running'){if(performance.now()>until)throw Error('Reveal did not start before reduced-motion test');await new Promise(r=>requestAnimationFrame(r));}})()`);
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
      assert(await evaluate("[...document.querySelectorAll('#library-cards canvas')].every(c=>c.dataset.reveal==='complete'&&getComputedStyle(c).clipPath==='none'&&c.getAnimations().length===0)"), 'Native reduced-motion change finishes an interrupted reveal');
      await evaluate("document.querySelector('#lib-search-toggle').click()");
      assert(await evaluate("[...document.querySelectorAll('#library-cards canvas')].every(c=>c.dataset.reveal==='complete'&&getComputedStyle(c).clipPath==='none'&&c.getAnimations().length===0)"), 'Reduced motion renders every off-screen curve fully');
      result.library.reducedMotionStatic = true;
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
      const activate = async selector => {
        const point = await evaluate(`(()=>{const b=document.querySelector(${JSON.stringify(selector)});b.scrollIntoView({block:'center'});b.focus();const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
        if (profile.mobile || profile.touch) {
          await send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{...point,id:1}] });
          await send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] });
        } else {
          await send('Input.dispatchKeyEvent', { type:'keyDown', key:'Enter', code:'Enter', windowsVirtualKeyCode:13, text:'\r', unmodifiedText:'\r' });
          await send('Input.dispatchKeyEvent', { type:'keyUp', key:'Enter', code:'Enter', windowsVirtualKeyCode:13 });
        }
        await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
      };
      const compactChooser = await evaluate("document.querySelector('#lib-options-toggle').getClientRects().length>0");
      if (compactChooser) {
        await activate('#lib-options-toggle');
        assert(await evaluate("document.querySelector('#lib-options').open"), 'Native activation opens the compact chooser');
        await evaluate("document.querySelector('#lib-option-cards').focus()");
        await send('Input.dispatchKeyEvent', { type:'keyDown', key:'ArrowLeft', code:'ArrowLeft', windowsVirtualKeyCode:37 });
        await send('Input.dispatchKeyEvent', { type:'keyUp', key:'ArrowLeft', code:'ArrowLeft', windowsVirtualKeyCode:37 });
        assert(await evaluate("document.querySelector('#lib-option-tiles').checked&&document.querySelector('#library-cards').classList.contains('tiles')"), 'Native radio keyboard selection switches to Tiles');
        await send('Input.dispatchKeyEvent', { type:'keyDown', key:'Escape', code:'Escape', windowsVirtualKeyCode:27 });
        await send('Input.dispatchKeyEvent', { type:'keyUp', key:'Escape', code:'Escape', windowsVirtualKeyCode:27 });
        assert(await evaluate("!document.querySelector('#lib-options').open&&document.activeElement.id==='lib-options-toggle'"), 'Native Escape closes and returns focus');
        await activate('#lib-options-toggle');
        const inside = await evaluate("(()=>{const r=document.querySelector('#lib-options').getBoundingClientRect();return {x:r.left+8,y:r.top+8};})()");
        const press = async point => {
          if (profile.mobile || profile.touch) { await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...point,id:1}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); }
          else { await send('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',clickCount:1}); }
          await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
        };
        await press(inside);assert(await evaluate("document.querySelector('#lib-options').open"), 'Dialog padding never light-dismisses');
        // Press the backdrop away from the desktop rail; its intentional hover overlay
        // would otherwise cover the next card hit-test on a half-width window.
        await press({x:profile.width-3,y:1});assert(await evaluate("!document.querySelector('#lib-options').open"), 'Native outside press/release light-dismisses, including Chrome 101');
        // The outside press leaves the pointer at the top-left, over the collapsed rail.
        // Move it back over the page so hover expansion cannot cover the next fixture's card.
        if (!profile.mobile && !profile.touch) await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: profile.width - 24, y: Math.floor(profile.height / 2) });
        result.library.nativeControls = 'chooser activation, radio arrows, Escape/focus return, inside/outside pointer';
      } else {
        await activate('#lib-options-toggle');
        await activate('label[for="lib-option-tiles"]');
        assert(await evaluate("document.querySelector('#library-cards').classList.contains('tiles')"), 'Native activation selects Tiles');
        await activate('label[for="lib-option-cards"]');
        assert(await evaluate("document.querySelector('#library-cards').classList.contains('cards')"), 'Native activation restores Cards');
        await evaluate("document.querySelector('#lib-options').close()");
        result.library.nativeControls = 'Tiles and Cards native activations';
      }
      await evaluate("document.querySelector(document.documentElement.dataset.navigation==='phone'?'.phone-link[data-section=overview]':'.rail-link[data-section=overview]').click()");
      result.checks = await evaluate('(' + fixture + ')()');
      const maxHeight = await evaluate("parseFloat(getComputedStyle(document.querySelector('#detail-trades-wrap')).maxHeight)");
      assert(Number.isFinite(maxHeight) && maxHeight <= 480, 'Trade pane keeps a bounded scroll height');
      result.tradeMaxHeight = maxHeight;
      await evaluate("document.querySelector(document.documentElement.dataset.navigation === 'phone' ? '.phone-link[data-section=\"overview\"]' : '.rail-link[data-section=\"overview\"]').click()");
      const pageStatus = () => evaluate("document.querySelector('#monitor-page').textContent");
      await activate('#monitor-next');
      assert((await pageStatus()).startsWith('Page 2 of '), 'Native Next reaches page 2');
      await activate('#monitor-prev');
      assert((await pageStatus()).startsWith('Page 1 of '), 'Native Previous returns to page 1');
      assert(await evaluate("(()=>{const f=document.querySelector('#monitor-frame');return f.scrollWidth>f.clientWidth&&f.scrollHeight<=f.clientHeight+1&&!document.querySelector('#monitor-hint')})()"), 'Monitor scrolls only horizontally, without the old badge');
      const monitorLayout = await evaluate(`(() => {
        const track = document.querySelector('#monitor-frame'), cards = [...track.querySelector('.monitor-page').children];
        const rects = cards.map(card => card.getBoundingClientRect());
        const all = [...track.querySelectorAll('.monitor-card')].map(card => card.dataset.strategy);
        return {columns: new Set(rects.map(rect => Math.round(rect.left))).size,
          rows: new Set(rects.map(rect => Math.round(rect.top))).size, capacity: cards.length,
          unique: new Set(all).size === all.length, total: all.length,
          scrollbarGap: track.getBoundingClientRect().top + track.clientTop + track.clientHeight - Math.max(...rects.map(rect => rect.bottom))};
      })()`);
      assert.equal(monitorLayout.columns, result.layout.phone ? 1 : 2, 'Monitor uses the appropriate phone or desktop column count');
      assert.equal(monitorLayout.rows, 2, 'Monitor displays two populated rows');
      assert.equal(monitorLayout.capacity, result.layout.phone ? 2 : 4, 'A complete page shows two phone or four desktop cards');
      assert(monitorLayout.unique && monitorLayout.total > monitorLayout.capacity, 'Paging keeps recorded strategies distinct');
      assert(monitorLayout.scrollbarGap >= 18, 'Separate the cards clearly from the scrollbar');
      result.monitorLayout = monitorLayout;
      const portfolio = await evaluate("document.querySelector('#eq-canvas')._equityLayout.series");
      result.nativeActivations = [];
      for (let activation = 0; activation < 2; activation++) {
        const point = await evaluate("(() => { const button=document.querySelector('#monitor-cards .monitor-select'); button.scrollIntoView({block:'center'}); button.focus(); const rect=button.getBoundingClientRect(); return {x:rect.x+rect.width/2,y:rect.y+rect.height/2}; })()");
        if (profile.mobile || profile.touch) {
          await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...point, id: 1 }] });
          await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        } else {
          await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r', unmodifiedText: '\r' });
          await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
        }
        await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
        const pressed = await evaluate("document.querySelector('#monitor-cards .monitor-select').getAttribute('aria-pressed')");
        result.nativeActivations.push({ activation: activation + 1, pressed });
        assert(pressed === String(activation === 0), 'Native activation selects, then deselects strategy: activation ' + (activation + 1) + ', pressed=' + pressed);
      }
      assert.deepEqual(await evaluate("document.querySelector('#eq-canvas')._equityLayout.series"), portfolio, 'Native deselection restores the same portfolio curve');
      result.nativeInput = profile.mobile || profile.touch ? 'two native taps' : 'two native Enter activations';
      if (['wide-desktop', 'tecno-portrait', 'narrow-desktop'].includes(profile.name)) {
        result.family = await evaluate('(' + familyFixture + ')()');
        await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
        result.accounts = await evaluate('(' + accountsFixture + ')()');
        await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
      }
      result.passed = true;
    } catch (error) { result.error = error.message.split('\n')[0]; }
    finally { await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: bootstrap.identifier }); }
    record(result);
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
