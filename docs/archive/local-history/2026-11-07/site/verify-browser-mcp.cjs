'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { createInterface } = require('node:readline');
const { pathToFileURL } = require('node:url');

const target = 'https://keen-mango-7h4k.here.now/';
const installed = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.claude', 'plugins', 'installed_plugins.json'), 'utf8')).plugins;
const pluginRoot = id => {
  const entry = installed[id]?.find(entry => entry.scope === 'user');
  assert.ok(entry?.installPath, `Approved plugin missing: ${id}`);
  return entry.installPath;
};
const config = {
  playwright: JSON.parse(fs.readFileSync(path.join(pluginRoot('playwright@claude-plugins-official'), '.mcp.json'), 'utf8')).playwright,
  'chrome-devtools': JSON.parse(fs.readFileSync(path.join(pluginRoot('chrome-devtools-mcp@chrome-devtools-plugins'), '.claude-plugin', 'plugin.json'), 'utf8')).mcpServers['chrome-devtools'],
};
const inspection = '() => ({ title: document.title, url: location.href, readyState: document.readyState, heading: document.querySelector("h1")?.textContent, railCount: document.querySelectorAll(".rail").length, canvasCount: document.querySelectorAll("canvas").length })';
const redact = text => String(text).replace(/Bearer\s+\S+|sk-[\w-]+|eyJ[\w.-]{25,}/gi, '[REDACTED]');

async function check(name) {
  const server = config[name];
  assert.equal(server?.type, 'stdio', `${name}: missing saved stdio configuration`);
  assert.ok(server.args.includes('--isolated'), `${name}: isolated profile required`);
  for (const file of [server.command, server.args[0]]) assert.ok(fs.existsSync(file), `${name}: missing launcher ${file}`);
  if (name === 'chrome-devtools') {
    assert.ok(server.args.includes('--no-usage-statistics'));
    assert.ok(server.args.includes('--no-performance-crux'));
  }
  const child = spawn(server.command, server.args, {
    cwd: __dirname, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'],
    env: { ...process.env, ...server.env },
  });
  const exited = new Promise(resolve => child.once('close', resolve));
  const pending = new Map();
  let nextId = 0, stderr = '', tools;
  const lines = createInterface({ input: child.stdout });
  child.stderr.on('data', data => { stderr = (stderr + data).slice(-3000); });
  const rejectAll = error => {
    for (const item of pending.values()) { clearTimeout(item.timer); item.reject(error); }
    pending.clear();
  };
  child.on('error', rejectAll);
  child.on('exit', (code, signal) => rejectAll(new Error(`${name}: exited code=${code} signal=${signal}`)));
  child.stdin.on('error', rejectAll);
  lines.on('line', line => {
    let message;
    try { message = JSON.parse(line); } catch { return; }
    if (message.method === 'roots/list') {
      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: message.id, result: {
        roots: [{ uri: pathToFileURL(__dirname).href, name: 'Browser connectivity evidence' }],
      } }) + '\n');
      return;
    }
    const item = pending.get(message.id);
    if (!item) return;
    clearTimeout(item.timer);
    pending.delete(message.id);
    message.error ? item.reject(new Error(JSON.stringify(message.error))) : item.resolve(message.result);
  });
  const request = (method, params, timeout = 45000) => new Promise((resolve, reject) => {
    const id = ++nextId;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`${name}: ${method} timed out after ${timeout}ms`)); }, timeout);
    pending.set(id, { resolve, reject, timer });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
  const call = async (toolName, args = {}) => {
    const tool = tools.find(tool => tool.name === toolName);
    assert.ok(tool, `${name}: tool not registered: ${toolName}`);
    for (const key of tool.inputSchema.required || []) assert.ok(key in args, `${toolName}: missing ${key}`);
    for (const key of Object.keys(args)) assert.ok(key in (tool.inputSchema.properties || {}), `${toolName}: unsupported ${key}`);
    const result = await request('tools/call', { name: toolName, arguments: args });
    const text = (result.content || []).filter(item => item.type === 'text').map(item => item.text).join('\n');
    assert.ok(!result.isError, `${toolName}: ${redact(text).slice(0,1500)}`);
    console.log(`${name}: ${toolName} PASS`);
    return text;
  };
  try {
    const started = Date.now();
    const initialized = await request('initialize', {
      protocolVersion: '2024-11-05', capabilities: { roots: { listChanged: false } },
      clientInfo: { name: 'edgeos-browser-mcp-self-check', version: '1' },
    }, 15000);
    console.log(`${name}: initialize ${Date.now() - started}ms ${JSON.stringify(initialized.serverInfo)}`);
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
    tools = (await request('tools/list', {})).tools;
    const filename = suffix => path.join(__dirname, `${name}-${suffix}`);
    let result;
    if (name === 'playwright') {
      await call('browser_tabs', { action: 'list' });
      await call('browser_resize', { width: 1440, height: 1000 });
      await call('browser_navigate', { url: target });
      result = await call('browser_evaluate', { function: inspection });
      await call('browser_snapshot', { filename: filename('dom.txt') });
      await call('browser_take_screenshot', { filename: filename('browser.png'), type: 'png', scale: 'css', fullPage: true });
      await call('browser_console_messages', { level: 'error', filename: filename('console.txt') });
      console.log(`${name}: console ${redact(fs.readFileSync(filename('console.txt'), 'utf8')).trim().slice(0,1200)}`);
      await call('browser_tabs', { action: 'list' });
      await call('browser_close');
    } else {
      const pages = await call('list_pages');
      console.log(`${name}: pages ${pages.slice(0,600)}`);
      const match = pages.match(/(?:^|\n)\s*(?:[-*]\s*)?(\d+)\s*:/);
      assert.ok(match, `${name}: cannot identify actual page ID: ${pages.slice(0,600)}`);
      const pageId = Number(match[1]);
      await call('navigate_page', { pageId, type: 'url', url: target });
      result = await call('evaluate_script', { pageId, function: inspection });
      await call('take_snapshot', { pageId, filePath: filename('dom.txt') });
      await call('take_screenshot', { pageId, filePath: filename('browser.png'), format: 'png', fullPage: true });
      const consoleText = await call('list_console_messages', { pageId, types: ['error'] });
      console.log(`${name}: console ${redact(consoleText).slice(0,1200)}`);
      const trace = await call('performance_start_trace', { pageId, reload: true, autoStop: true, filePath: filename('trace.json.gz') });
      console.log(`${name}: trace ${redact(trace).slice(0,900)}`);
      assert.ok(tools.some(tool => tool.name === 'close_page'), `${name}: close_page not registered`);
    }
    console.log(`${name}: DOM ${redact(result).slice(0,1100)}`);
    assert.ok(result.includes('EdgeOS — Overview'), `${name}: unexpected title`);
    assert.ok(result.includes(target), `${name}: unexpected production URL`);
    for (const suffix of ['dom.txt', 'browser.png']) {
      const file = filename(suffix);
      assert.ok(fs.statSync(file).size > 0, `${name}: empty evidence ${file}`);
      console.log(`${name}: evidence ${path.basename(file)} ${fs.statSync(file).size} bytes`);
    }
    if (name === 'chrome-devtools') assert.ok(fs.statSync(filename('trace.json.gz')).size > 0, 'Google performance trace missing');
    console.log(`${name}: BROWSER CONNECTIVITY PASS`);
  } catch (error) {
    if (stderr) console.error(`${name}: stderr ${redact(stderr)}`);
    throw error;
  } finally {
    child.stdin.end();
    const timer = setTimeout(() => child.kill(), 5000);
    await exited;
    clearTimeout(timer);
    lines.close();
    rejectAll(new Error(`${name}: self-check finished`));
  }
}

(async () => {
  let failures = 0;
  for (const name of ['playwright', 'chrome-devtools']) {
    try { await check(name); }
    catch (error) { failures++; console.error(`${name}: FAIL ${redact(error.message)}`); }
  }
  process.exitCode = failures ? 1 : 0;
})();
