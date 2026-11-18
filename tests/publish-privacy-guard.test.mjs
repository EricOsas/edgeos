// PRIV-01 negative security guard.
// Proves the existing-site publisher and Worker asset allowlist cannot ship private account observations.
// Synthetic dummy fixtures only; it never reads data/accounts.json.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publisherPath = path.join(root, 'publish-here-now.mjs');
const publisherSource = fs.readFileSync(publisherPath, 'utf8');
const assetsIgnore = fs.readFileSync(path.join(root, '.assetsignore'), 'utf8');

const PUBLIC_DATA = ['data/strategies.json', 'data/strategy-trades.json', 'data/strategy-profiles.json'];
const FORBIDDEN = [
  'data/accounts.json', 'data/account-exports/2026-11.json', 'data/snapshots/daily.json',
  'data/private/ledger.json', '.env', '.env.local', 'js/credentials.json', 'data/secrets.json',
  'data/session.json', 'data/tokens.json', 'data/observations/open.json', 'backup.sqlite'
];

// 1. Publisher allowlist is explicit, complete and free of private paths.
const match = publisherSource.match(/const CORE_FILES = (\[[^;]*\]);/);
assert.ok(match, 'publisher must declare an explicit CORE_FILES allowlist');
const coreFiles = JSON.parse(match[1]);
assert.ok(Array.isArray(coreFiles) && coreFiles.length > 0, 'allowlist must be non-empty');
for (const file of ['index.html', 'css/app.css', 'js/app.js', ...PUBLIC_DATA]) {
  assert.ok(coreFiles.includes(file), `allowlist must include approved public asset: ${file}`);
}
for (const file of FORBIDDEN) {
  assert.ok(!coreFiles.includes(file), `allowlist must not include private asset: ${file}`);
}
assert.ok(!publisherSource.includes('"data/accounts.json"'), 'publisher source must not reference the account asset');
assert.match(publisherSource, /const PRIVATE_PATTERNS =/, 'publisher must declare private-path deny patterns');
assert.match(publisherSource, /Private data path must not be published/, 'publisher must fail closed on private paths');

// 2. Worker asset funnel keeps a closed allowlist instead of a broad data allow.
assert.ok(!/^!\/data\/\*\*$/m.test(assetsIgnore), '.assetsignore must not allow all of /data/**');
const negations = [...assetsIgnore.matchAll(/^!(.+)$/gm)].map(entry => entry[1].trim());
const approvedNegations = new Set([
  '/index.html', '/css', '/css/**', '/js', '/js/**', '/data',
  ...PUBLIC_DATA.map(file => `/${file}`)
]);
for (const rule of negations) {
  assert.ok(approvedNegations.has(rule), `.assetsignore must not add an unapproved allow rule: !${rule}`);
}
const allowedData = negations.filter(rule => rule.startsWith('/data/')).map(rule => rule.slice(1));
assert.deepEqual(allowedData.sort(), [...PUBLIC_DATA].sort(), 'Worker asset allowlist must name exactly the approved public data files');
assert.ok(!negations.some(rule => /[*?[\]]/.test(rule) && rule.startsWith('/data')), '.assetsignore must not use wildcards under /data');
assert.ok(!negations.some(rule => rule.startsWith('data/')), '.assetsignore rules must be anchored to the repository root');

// 3. Behavioural proof: the publisher refuses private or unknown files before contacting the API.
const fixture = (files) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'edgeos-privacy-guard-'));
  for (const [name, body] of Object.entries(files)) {
    const target = path.join(dir, name);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, body);
  }
  return dir;
};
const publicFixture = () => ({
  'index.html': '<link rel="stylesheet" href="css/app.css"><script src="js/app.js"></script>',
  'css/app.css': '@import "design-tokens.css";',
  'css/design-tokens.css': ':root { color-scheme: dark light; }',
  'js/app.js': 'console.log("fixture");',
  'js/attribution.js': 'globalThis.EdgeOSAttribution = {};',
  'sw.js': "self.addEventListener('install', () => {});",
  'data/strategies.json': JSON.stringify({ strategies: [{ chart_png: 'charts/MT5/example.png' }] }),
  'data/strategy-trades.json': '{}',
  'data/strategy-profiles.json': '{}',
  'charts/MT5/example.png': Buffer.from([137, 80, 78, 71])
});
const run = (dir) => {
  const trace = path.join(dir, 'requests.trace');
  const env = { ...process.env, HERENOW_API_KEY: 'test-key', HERENOW_BASE_VERSION_ID: 'verified-base', EDGEOS_PRIVACY_TRACE: trace };
  delete env.HERENOW_PASSWORD;
  const result = spawnSync(process.execPath, [publisherPath, 'keen-mango-7h4k'], { cwd: dir, env, encoding: 'utf8', windowsHide: true });
  const contacted = fs.existsSync(trace) ? fs.readFileSync(trace, 'utf8') : '';
  return { result, contacted };
};
const cases = [
  ['data/accounts.json', /Private data path/],
  ['data/account-exports/2026-11.json', /Private data path/],
  ['data/snapshots/daily.json', /Private data path/],
  ['data/private/ledger.json', /Private data path/],
  ['.env', /Private data path/],
  ['js/credentials.json', /Private data path/],
  ['data/session.json', /Private data path/],
  ['backup.sqlite', /Private data path/],
  ['data/unknown.json', /Unexpected asset/]
];
const tempDirs = [];
try {
  for (const [forbidden, expected] of cases) {
    const dir = fixture({ ...publicFixture(), [forbidden]: '{"synthetic":"dummy"}' });
    tempDirs.push(dir);
    const { result, contacted } = run(dir);
    assert.equal(result.status, 1, `${forbidden}: publisher accepted a private or unknown asset`);
    assert.match(result.stderr, expected, `${forbidden}: expected ${expected} but got ${result.stderr.trim()}`);
    assert.ok(!result.stdout.includes('EDGEOS_PUBLISH_OK'), `${forbidden}: publisher reported a successful release`);
    assert.equal(contacted, '', `${forbidden}: publisher contacted the API before local validation`);
  }

  // 4. A clean allowlisted tree passes local validation; it only fails at the live API call.
  const clean = fixture(publicFixture());
  tempDirs.push(clean);
  const blocked = run(clean);
  assert.equal(blocked.result.status, 1);
  assert.doesNotMatch(blocked.result.stderr, /Private data path|Unexpected asset|Unexpected asset directory|Missing asset/, 'clean allowlisted tree must pass local validation');
  assert.match(blocked.result.stderr, /site read failed|update failed|publish requires/, 'clean tree must fail only on release credentials or the live API');
  console.log(`publish-privacy-guard: ${cases.length} forbidden-path cases rejected; allowlist policy verified`);
} finally {
  for (const dir of tempDirs) {
    assert.ok(path.resolve(dir).startsWith(path.resolve(os.tmpdir())), 'refusing to remove a path outside the temp directory');
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
