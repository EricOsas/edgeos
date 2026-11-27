import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const publisher = fileURLToPath(new URL('../publish-here-now.mjs', import.meta.url));
const endpoint = 'https://here.now/api/v1/publish/keen-mango-7h4k';
const siteUrl = 'https://keen-mango-7h4k.here.now/';
const fixtureFiles = {
  'index.html': '<link rel="stylesheet" href="css/app.css"><img src="assets/logos/myfxbook.png"><img src="assets/logos/metatrader5.png"><script src="js/accounts-view.js"></script><script src="js/app.js"></script>',
  'css/app.css': '@import "design-tokens.css";',
  'css/design-tokens.css': ':root { color-scheme: dark light; }',
  'js/app.js': 'console.log("fixture");',
  'js/accounts-view.js': 'globalThis.EdgeOSAccountsView = {};',
  'data/strategies.json': JSON.stringify({ strategies: [{ chart_png: 'charts/MT5/example.png' }] }),
  'data/strategy-trades.json': '{}',
  'data/strategy-profiles.json': '{}',
  'js/attribution.js': 'globalThis.EdgeOSAttribution = {};',
  'sw.js': "self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));",
  'assets/logos/myfxbook.png': Buffer.from([137, 80, 78, 71]),
  'assets/logos/metatrader5.png': Buffer.from([137, 80, 78, 71])
};

if (process.env.EDGEOS_PUBLISH_CHECK) {
  const scenario = process.env.EDGEOS_PUBLISH_CHECK;
  let submitted;
  let finalized = false;
  const base = Object.entries(fixtureFiles).map(([name, content]) => ({
    path: name, size: Buffer.byteLength(content),
    hash: createHash('sha256').update(content).digest('hex'),
    contentType: name.endsWith('.html') ? 'text/html; charset=utf-8' :
      name.endsWith('.css') ? 'text/css; charset=utf-8' :
      name.endsWith('.js') ? 'text/javascript; charset=utf-8' :
      name.endsWith('.json') ? 'application/json; charset=utf-8' : 'image/png'
  }));
  if (scenario !== 'identical') base.find(file => file.path === 'index.html').hash = '0'.repeat(64);
  if (['add-trade-asset','missing-new-asset-upload'].includes(scenario)) base.splice(base.findIndex(file => file.path === 'data/strategy-trades.json'), 1);
  if (['add-profile-asset','missing-profile-upload'].includes(scenario)) base.splice(base.findIndex(file => file.path === 'data/strategy-profiles.json'), 1);
  if (scenario === 'live-obsolete-account-asset') base.push({ path: 'data/accounts.json', size: 17,
    hash: 'b'.repeat(64), contentType: 'application/json; charset=utf-8' });
  if (scenario === 'live-unknown-asset') base.push({ path: 'data/notes.json', size: 9,
    hash: 'b'.repeat(64), contentType: 'application/json; charset=utf-8' });
  const response = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
  globalThis.fetch = async (url, options) => {
    fs.appendFileSync(process.env.EDGEOS_PUBLISH_TRACE, `${options.method} ${url}\n`);
    if (url === endpoint && options.method === 'GET') {
      if (scenario === 'invalid-key') return response({ error: 'unauthorized' }, 401);
      const manifest = finalized ? submitted.map(file => ({ ...file })) : base;
      if (finalized && scenario === 'incomplete-final-manifest') manifest.pop();
      if (finalized && scenario === 'live-mismatch') manifest[0].hash = 'f'.repeat(64);
      return response({ slug: 'keen-mango-7h4k', siteUrl,
        currentVersionId: scenario === 'stale-base' ? 'other-writer' :
          finalized && scenario !== 'identical' ? 'staged' : 'verified-base', manifest });
    }
    if (url === endpoint && options.method === 'PUT') {
      const body = JSON.parse(options.body);
      assert.equal(body.baseVersionId, 'verified-base');
      assert.equal(body.slug, 'keen-mango-7h4k');
      if (scenario === 'live-obsolete-account-asset') {
        assert.ok(!body.files.some(file => /(^|\/)accounts?\.json$/i.test(file.path)), 'withdrawn account asset must not be republished');
      }
      if (scenario === 'stale-write') return response({ error: 'version_conflict' }, 409);
      submitted = body.files;
      let uploads = submitted.map(file => ({ path: file.path,
        url: `https://upload.example.invalid/${encodeURIComponent(file.path)}` }));
      if (scenario === 'unchanged-skip') uploads = uploads.filter(file => file.path !== 'css/app.css');
      if (scenario === 'missing-upload') uploads = uploads.filter(file => file.path !== 'index.html');
      if (scenario === 'missing-new-asset-upload') uploads = uploads.filter(file => file.path !== 'data/strategy-trades.json');
      if (scenario === 'missing-profile-upload') uploads = uploads.filter(file => file.path !== 'data/strategy-profiles.json');
      if (scenario === 'identical') uploads = [];
      if (scenario === 'duplicate-upload') uploads.push(uploads[0]);
      if (scenario === 'unexpected-upload') uploads.push({ path: '../secret.txt', url: 'https://upload.example.invalid/secret' });
      if (scenario === 'unsafe-upload-url') uploads[0].url = 'http://upload.example.invalid/file';
      return response({ slug: scenario === 'wrong-slug' ? 'another-site' : 'keen-mango-7h4k',
        upload: { versionId: scenario === 'missing-version' ? undefined : 'staged',
          finalizeUrl: scenario === 'wrong-finalize-url' ? 'https://other.example.invalid/finalize' : `${endpoint}/finalize`, uploads } });
    }
    if (url.startsWith('https://upload.example.invalid/')) {
      assert.equal(options.headers.authorization, undefined, 'Credential leaked to upload host');
      const name = decodeURIComponent(new URL(url).pathname.slice(1));
      const expected = submitted.find(file => file.path === name);
      assert.equal(createHash('sha256').update(options.body).digest('hex'), expected.hash, 'Uploaded bytes differ from manifest');
      return response({}, scenario === 'upload-fails' && name === 'index.html' ? 503 : 200);
    }
    if (url === `${endpoint}/finalize`) {
      if (scenario === 'finalize-fails') return response({ error: 'incomplete_upload' }, 500);
      finalized = true;
      return response({ slug: 'keen-mango-7h4k', siteUrl,
        currentVersionId: scenario === 'wrong-final-version' ? 'unknown-version' :
          scenario === 'identical' ? 'verified-base' : 'staged' });
    }
    throw new Error('Unexpected network request in publish check');
  };
} else {
  const cases = [
    ['unexpected-file', /Unexpected asset/],
    ['private-account-asset', /Private data path/],
    ['missing-index', /Missing asset.*index\.html/],
    ['missing-css', /Missing asset.*css\/app\.css/],
    ['missing-trades', /Missing asset.*strategy-trades\.json/],
    ['missing-profiles', /Missing asset.*strategy-profiles\.json/],
    ['missing-accounts-view', /Missing asset.*accounts-view\.js/],
    ['unexpected-chart', /Unexpected asset directory: charts/],
    ['missing-html-reference', /Unlisted HTML asset/],
    ['symlink', /Symbolic link/],
    ['stale-base', /stale base version/],
    ['stale-write', /update failed.*409/],
    ['invalid-key', /site read failed.*401/],
    ['wrong-slug', /target slug/],
    ['missing-version', /Invalid pending version/],
    ['missing-upload', /Missing upload target.*index\.html/],
    ['missing-new-asset-upload', /Missing upload target.*strategy-trades\.json/],
    ['missing-profile-upload', /Missing upload target.*strategy-profiles\.json/],
    ['duplicate-upload', /Duplicate upload path/],
    ['unexpected-upload', /Unexpected upload path/],
    ['unsafe-upload-url', /Invalid upload URL/],
    ['wrong-finalize-url', /Invalid finalize URL/],
    ['upload-fails', /upload failed/],
    ['finalize-fails', /finalize failed.*500/],
    ['wrong-final-version', /Unexpected finalized version/],
    ['live-mismatch', /Live manifest mismatch/],
    ['incomplete-final-manifest', /Incomplete server manifest/],
    ['live-unknown-asset', /Invalid server manifest/],
    ['missing-base', /HERENOW_BASE_VERSION_ID/],
    ['missing-key', /HERENOW_API_KEY/],
    ['password-change', /HERENOW_PASSWORD/],
    ['wrong-argument', /target slug/],
    ['success'], ['unchanged-skip'], ['identical'], ['add-trade-asset'], ['add-profile-asset'], ['live-obsolete-account-asset']
  ];
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'edgeos-publish-check-'));
  try {
    for (const [scenario, error] of cases) {
      const fixture = path.join(temp, scenario);
      for (const [name, bytes] of Object.entries(fixtureFiles)) {
        const file = path.join(fixture, name);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, bytes);
      }
      if (scenario === 'unexpected-file') fs.writeFileSync(path.join(fixture, 'private.txt'), 'must stay private');
      if (scenario === 'private-account-asset') fs.writeFileSync(path.join(fixture, 'data/accounts.json'), '{"accounts":[]}');
      if (scenario === 'missing-index') fs.unlinkSync(path.join(fixture, 'index.html'));
      if (scenario === 'missing-css') fs.unlinkSync(path.join(fixture, 'css/app.css'));
      if (scenario === 'missing-trades') fs.unlinkSync(path.join(fixture, 'data/strategy-trades.json'));
      if (scenario === 'missing-profiles') fs.unlinkSync(path.join(fixture, 'data/strategy-profiles.json'));
      if (scenario === 'unexpected-chart') { fs.mkdirSync(path.join(fixture, 'charts/MT5'), { recursive: true }); fs.writeFileSync(path.join(fixture, 'charts/MT5/example.png'), Buffer.from([137, 80, 78, 71])); }
      if (scenario === 'missing-accounts-view') fs.unlinkSync(path.join(fixture, 'js/accounts-view.js'));
      if (scenario === 'missing-html-reference') fs.appendFileSync(path.join(fixture, 'index.html'), '<script src="js/missing.js"></script>');
      if (scenario === 'symlink') fs.symlinkSync(temp, path.join(fixture, 'linked'), 'junction');
      const trace = path.join(temp, scenario + '.trace');
      const env = { ...process.env, EDGEOS_PUBLISH_CHECK: scenario, EDGEOS_PUBLISH_TRACE: trace,
        HERENOW_API_KEY: 'test-key', HERENOW_BASE_VERSION_ID: 'verified-base' };
      delete env.HERENOW_PASSWORD;
      if (scenario === 'missing-base') delete env.HERENOW_BASE_VERSION_ID;
      if (scenario === 'missing-key') delete env.HERENOW_API_KEY;
      if (scenario === 'password-change') env.HERENOW_PASSWORD = 'test-password';
      const result = spawnSync(process.execPath, ['--import', import.meta.url, publisher,
        scenario === 'wrong-argument' ? 'another-site' : 'keen-mango-7h4k'], {
        cwd: fixture, env, encoding: 'utf8', windowsHide: true
      });
      assert.equal(result.status, error ? 1 : 0, `${scenario}: ${result.stderr || 'Published unapproved content'}`);
      assert.equal(result.stdout.includes('EDGEOS_PUBLISH_OK'), !error, scenario);
      const calls = fs.existsSync(trace) ? fs.readFileSync(trace, 'utf8') : '';
      if (error) {
        assert.match(result.stderr, error, scenario);
        if (!['finalize-fails', 'wrong-final-version', 'live-mismatch', 'incomplete-final-manifest'].includes(scenario)) {
          assert(!calls.includes('/finalize'), `${scenario}: finalized unsafe release`);
        }
        if (['unexpected-file','private-account-asset','missing-index','missing-css','missing-trades','missing-profiles','missing-accounts-view','unexpected-chart','missing-html-reference','symlink'].includes(scenario) ||
          ['missing-base', 'missing-key', 'password-change', 'wrong-argument'].includes(scenario)) assert.equal(calls, '', `${scenario}: contacted API before local validation`);
        if (['stale-base', 'invalid-key'].includes(scenario)) assert(!calls.includes('PUT '), `${scenario}: updated after failed preflight`);
      } else {
        assert.match(result.stdout, /site_url=https:\/\/keen-mango-7h4k\.here\.now\//);
        assert.match(result.stdout, new RegExp('live_version_id=' + (scenario === 'identical' ? 'verified-base' : 'staged')));
        assert.equal((calls.match(/GET /g) || []).length, 2, 'Missing owner manifest verification');
      }
      console.log(scenario + ': PASS');
    }
  } finally {
    assert.equal(path.dirname(path.resolve(temp)), path.resolve(os.tmpdir()));
    fs.rmSync(temp, { recursive: true, force: true });
  }
}
