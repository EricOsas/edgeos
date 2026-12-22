// PRIV-01 negative security guard.
// Proves the existing-site publisher and Worker asset allowlist cannot ship private account observations.
// Synthetic dummy fixtures only; it never reads data/accounts.json.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publisherPath = path.join(root, 'publish-here-now.mjs');
const publisherSource = fs.readFileSync(publisherPath, 'utf8');
const assetsIgnore = fs.readFileSync(path.join(root, '.assetsignore'), 'utf8');

const PUBLIC_DATA = ['data/strategies.json', 'data/strategy-trades.json', 'data/strategy-profiles.json'];
const PUBLIC_CANDLES = [
  'data/candles/DE40/2018.bin',
  'data/candles/DE40/2019.bin',
  'data/candles/DE40/2020.bin',
  'data/candles/DE40/2021.bin',
  'data/candles/DE40/2022.bin',
  'data/candles/DE40/2023.bin',
  'data/candles/DE40/2024.bin',
  'data/candles/DE40/2025.bin',
  'data/candles/DE40/2026.bin',
  'data/candles/EURJPY/2018.bin',
  'data/candles/EURJPY/2019.bin',
  'data/candles/EURJPY/2020.bin',
  'data/candles/EURJPY/2021.bin',
  'data/candles/EURJPY/2022.bin',
  'data/candles/EURJPY/2023.bin',
  'data/candles/EURJPY/2024.bin',
  'data/candles/EURJPY/2025.bin',
  'data/candles/EURJPY/2026.bin',
  'data/candles/GBPJPY/2018.bin',
  'data/candles/GBPJPY/2019.bin',
  'data/candles/GBPJPY/2020.bin',
  'data/candles/GBPJPY/2021.bin',
  'data/candles/GBPJPY/2022.bin',
  'data/candles/GBPJPY/2023.bin',
  'data/candles/GBPJPY/2024.bin',
  'data/candles/GBPJPY/2025.bin',
  'data/candles/GBPJPY/2026.bin',
  'data/candles/GC/2018.bin',
  'data/candles/GC/2019.bin',
  'data/candles/GC/2020.bin',
  'data/candles/GC/2021.bin',
  'data/candles/GC/2022.bin',
  'data/candles/GC/2023.bin',
  'data/candles/GC/2024.bin',
  'data/candles/GC/2025.bin',
  'data/candles/GC/2026.bin',
  'data/candles/NQ/2018.bin',
  'data/candles/NQ/2019.bin',
  'data/candles/NQ/2020.bin',
  'data/candles/NQ/2021.bin',
  'data/candles/NQ/2022.bin',
  'data/candles/NQ/2023.bin',
  'data/candles/NQ/2024.bin',
  'data/candles/NQ/2025.bin',
  'data/candles/NQ/2026.bin',
  'data/candles/USDJPY/2018.bin',
  'data/candles/USDJPY/2019.bin',
  'data/candles/USDJPY/2020.bin',
  'data/candles/USDJPY/2021.bin',
  'data/candles/USDJPY/2022.bin',
  'data/candles/USDJPY/2023.bin',
  'data/candles/USDJPY/2024.bin',
  'data/candles/USDJPY/2025.bin',
  'data/candles/USDJPY/2026.bin',
  'data/candles/USTEC/2018.bin',
  'data/candles/USTEC/2019.bin',
  'data/candles/USTEC/2020.bin',
  'data/candles/USTEC/2021.bin',
  'data/candles/USTEC/2022.bin',
  'data/candles/USTEC/2023.bin',
  'data/candles/USTEC/2024.bin',
  'data/candles/USTEC/2025.bin',
  'data/candles/USTEC/2026.bin',
  'data/candles/XAUUSD/2018.bin',
  'data/candles/XAUUSD/2019.bin',
  'data/candles/XAUUSD/2020.bin',
  'data/candles/XAUUSD/2021.bin',
  'data/candles/XAUUSD/2022.bin',
  'data/candles/XAUUSD/2023.bin',
  'data/candles/XAUUSD/2024.bin',
  'data/candles/XAUUSD/2025.bin',
  'data/candles/XAUUSD/2026.bin',
  'data/candles/manifest.json',
];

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
const obsoleteMatch = publisherSource.match(/const OBSOLETE_LIVE_FILES = (\[[^;]*\]);/);
assert.ok(obsoleteMatch, 'publisher must declare the withdrawn live assets explicitly');
assert.deepEqual(JSON.parse(obsoleteMatch[1]), ['data/accounts.json'], 'the only tolerated obsolete live asset is the withdrawn account snapshot');
assert.ok(!coreFiles.includes('data/accounts.json'), 'the withdrawn account asset must never be published again');
assert.match(publisherSource, /Obsolete live asset must be private and unpublished/, 'publisher must reject an obsolete asset that is publishable');
assert.match(publisherSource, /const PRIVATE_PATTERNS =/, 'publisher must declare private-path deny patterns');
assert.match(publisherSource, /Private data path must not be published/, 'publisher must fail closed on private paths');

// 2. Worker asset funnel keeps a closed allowlist instead of a broad data allow.
assert.ok(!/^!\/data\/\*\*$/m.test(assetsIgnore), '.assetsignore must not allow all of /data/**');
const negations = [...assetsIgnore.matchAll(/^!(.+)$/gm)].map(entry => entry[1].trim());
const PUBLIC_CANDLE_DIRS = ['data/candles/DE40', 'data/candles/EURJPY', 'data/candles/GBPJPY', 'data/candles/GC', 'data/candles/NQ', 'data/candles/USDJPY', 'data/candles/USTEC', 'data/candles/XAUUSD'];
const approvedNegations = new Set([
  '/index.html', '/css', '/css/app.css', '/css/design-tokens.css', '/js', '/js/app.js', '/js/attribution.js', '/js/accounts-view.js',
  '/sw.js', '/data', '/data/candles', ...PUBLIC_CANDLE_DIRS.map(file => `/${file}`), '/assets', '/assets/logos', '/assets/logos/metatrader5.png', '/assets/logos/myfxbook.png', ...PUBLIC_DATA.map(file => `/${file}`), ...PUBLIC_CANDLES.map(file => `/${file}`)
]);
for (const rule of negations) {
  assert.ok(approvedNegations.has(rule), `.assetsignore must not add an unapproved allow rule: !${rule}`);
}
const allowedData = negations.filter(rule => rule.startsWith('/data/')).map(rule => rule.slice(1));
assert.deepEqual(allowedData.filter(rule => !rule.startsWith('data/candles/')).sort(), [...PUBLIC_DATA, 'data/candles'].sort(), 'Worker asset allowlist must name exactly the approved public data files');
assert.deepEqual(allowedData.filter(rule => PUBLIC_CANDLE_DIRS.includes(rule)).sort(), [...PUBLIC_CANDLE_DIRS].sort(), 'Worker asset allowlist must unignore exactly the approved candle symbol directories');
assert.deepEqual(allowedData.filter(rule => rule.startsWith('data/candles/') && !PUBLIC_CANDLE_DIRS.includes(rule)).sort(), [...PUBLIC_CANDLES].sort(), 'Worker asset allowlist must name exactly the approved candle files');
assert.deepEqual(negations.slice().sort(), [...approvedNegations].sort(), 'Worker asset allowlist must name exactly the referenced public assets');
assert.ok(!negations.some(rule => /[*?[\]]/.test(rule) && rule.startsWith('/data')), '.assetsignore must not use wildcards under /data');
assert.ok(!negations.some(rule => /[*?\[\]]/.test(rule)), '.assetsignore must not use wildcard allow rules');
assert.ok(!negations.some(rule => /^\/(?:css|js)\//.test(rule) && !approvedNegations.has(rule)), '.assetsignore must not allow files under /css or /js beyond the referenced ones');
for (const file of ['js/credentials.json', 'js/accounts.json', 'js/private-data.json', 'css/private.css', 'js/unknown.js', 'css/unknown.css']) {
  assert.ok(!negations.includes(`/${file}`), `.assetsignore must not allow unapproved path: !/${file}`);
}
assert.ok(!negations.some(rule => rule.startsWith('data/')), '.assetsignore rules must be anchored to the repository root');

// 3. Synthetic runtime proof: Accounts never fetches or consumes the former static snapshot.
const appSource = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
const htmlSource = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.doesNotMatch(appSource, /data\/accounts\.json|ACC_SNAPSHOT/, 'Accounts must not fetch or consume static account data');
assert.match(appSource, /Account monitoring is unavailable until a private authenticated account service exists\./, 'unavailable state must explain private-service dependency');
const appVersion = htmlSource.match(/js\/app\.js\?v=([0-9a-f]+)/);
assert.ok(appVersion, 'index.html must version js/app.js');
assert.equal(appVersion[1], createHash('sha256').update(appSource.replace(/\r\n/g, '\n')).digest('hex').slice(0, 12), 'app cache version must match js/app.js bytes');

// 4. Behavioural proof: the publisher refuses private or unknown files before contacting the API.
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
  'index.html': '<link rel="stylesheet" href="css/app.css"><img src="assets/logos/myfxbook.png"><img src="assets/logos/metatrader5.png"><script src="js/accounts-view.js"></script><script src="js/app.js"></script>',
  'css/app.css': '@import "design-tokens.css";',
  'css/design-tokens.css': ':root { color-scheme: dark light; }',
  'js/app.js': 'console.log("fixture");',
  'js/accounts-view.js': 'globalThis.EdgeOSAccountsView = {};',
  'js/attribution.js': 'globalThis.EdgeOSAttribution = {};',
  'sw.js': "self.addEventListener('install', () => {});",
  'data/strategies.json': JSON.stringify({ strategies: [{}] }),
  'data/strategy-trades.json': '{}',
  'data/strategy-profiles.json': '{}',
  'assets/logos/myfxbook.png': Buffer.from([137, 80, 78, 71]),
  'assets/logos/metatrader5.png': Buffer.from([137, 80, 78, 71])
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

  // 5. A clean allowlisted tree passes local validation; it only fails at the live API call.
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

// 6. Real Cloudflare semantics: Wrangler's own .assetsignore matcher decides the uploaded asset set.
// Wrangler is not a project dependency, so this proof runs when a binary is available and says so when it is not.
const wranglerBin = process.env.WRANGLER_BIN || 'wrangler';
const wranglerArgs = wranglerBin.endsWith('.js') ? [wranglerBin] : [];
const wranglerRun = (args, options) => spawnSync(
  wranglerBin.endsWith('.js') ? process.execPath : wranglerBin,
  [...wranglerArgs, ...args],
  { encoding: 'utf8', windowsHide: true, timeout: 120000, ...options }
);
const wranglerVersion = wranglerRun(['--version'], { env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } });
if (wranglerVersion.status !== 0) {
  assert.notEqual(process.env.REQUIRE_WRANGLER_PROOF, '1',
    `Wrangler semantics must be proven here, but ${wranglerBin} is unavailable; install Wrangler and set WRANGLER_BIN`);
  console.log(`publish-privacy-guard: Wrangler asset-manifest proof SKIPPED (${wranglerBin} unavailable); set WRANGLER_BIN to the installed wrangler entry point to run it.`);
} else {
  const EXPECTED_PUBLIC = ['index.html', 'css/app.css', 'css/design-tokens.css', 'js/app.js', 'js/accounts-view.js', 'js/attribution.js', 'sw.js', 'assets/logos/metatrader5.png', 'assets/logos/myfxbook.png', ...PUBLIC_DATA];
  const DECOYS = ['data/accounts.json', 'js/credentials.json', 'js/private-data.json', 'css/private.css', 'data/account-exports/2026-11.json'];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'edgeos-wrangler-manifest-'));
  try {
    for (const file of [...EXPECTED_PUBLIC, ...DECOYS]) {
      const target = path.join(dir, file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, '{"synthetic":"dummy"}');
    }
    fs.copyFileSync(path.join(root, '.assetsignore'), path.join(dir, '.assetsignore'));
    fs.writeFileSync(path.join(dir, 'wrangler.toml'), 'name = "edgeos-assets-proof"\nmain = "worker.mjs"\ncompatibility_date = "2026-11-01"\n[assets]\ndirectory = "."\nrun_worker_first = ["/api/*"]\n');
    fs.writeFileSync(path.join(dir, 'worker.mjs'), 'export default { fetch() { return new Response("ok"); } };\n');
    const deploy = wranglerRun(['deploy', '--dry-run', '--outdir', path.join(dir, 'dist')], {
      cwd: dir, env: { ...process.env, WRANGLER_SEND_METRICS: 'false', WRANGLER_LOG: 'debug' }, timeout: 180000
    });
    assert.equal(deploy.status, 0, `Wrangler dry run failed: ${deploy.stderr.trim()}`);
    const ignored = new Set([...deploy.stdout.matchAll(/Ignoring asset: (.+)/g)].map(match => match[1].trim().replace(/\\/g, '/')));
    const included = [...EXPECTED_PUBLIC, ...DECOYS].filter(file => !ignored.has(file)).sort();
    assert.deepEqual(included, [...EXPECTED_PUBLIC].sort(), 'Wrangler must collect exactly the referenced public assets');
    for (const decoy of DECOYS) {
      assert.ok(ignored.has(decoy), `Wrangler must exclude private asset: ${decoy}`);
    }
    console.log(`publish-privacy-guard: Wrangler ${wranglerVersion.stdout.trim()} collected ${included.length} assets: ${included.join(', ')}`);
  } finally {
    assert.ok(path.resolve(dir).startsWith(path.resolve(os.tmpdir())), 'refusing to remove a path outside the temp directory');
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
