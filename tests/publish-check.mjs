import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const publisher = fileURLToPath(new URL('../publish-here-now.mjs', import.meta.url));

if (process.env.EDGEOS_PUBLISH_CHECK) {
  const scenario = process.env.EDGEOS_PUBLISH_CHECK;
  globalThis.fetch = async (url, options) => {
    if (url === 'https://here.now/api/v1/publish/keen-mango-7h4k') {
      assert.equal(options.method, 'PUT');
      assert.equal(JSON.parse(options.body).baseVersionId, 'verified-base');
      return { ok: true, json: async () => ({ slug: 'keen-mango-7h4k', siteUrl: 'https://keen-mango-7h4k.here.now/', upload: {
        versionId: 'staged',
        finalizeUrl: 'https://finalize.invalid', uploads: [{ path: 'index.html', url: 'https://upload.invalid' }]
      } }) };
    }
    if (url === 'https://upload.invalid') return { ok: scenario !== 'upload-fails', status: 503 };
    if (url === 'https://finalize.invalid') {
      assert.notEqual(scenario, 'upload-fails', 'Finalized after a failed upload');
      return { ok: true, json: async () => ({ currentVersionId: 'published' }) };
    }
    throw new Error('Unexpected network request in publish check');
  };
} else {
  // ponytail: cover version and upload gates; add provider checks when its API contract changes.
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'edgeos-publish-check-'));
  fs.writeFileSync(path.join(fixture, 'index.html'), '<p>Publisher check</p>');
  try {
    for (const scenario of ['success', 'upload-fails', 'missing-base']) {
      const env = { ...process.env, EDGEOS_PUBLISH_CHECK: scenario,
        HERENOW_API_KEY: 'test-key', HERENOW_BASE_VERSION_ID: 'verified-base' };
      delete env.HERENOW_PASSWORD;
      if (scenario === 'missing-base') delete env.HERENOW_BASE_VERSION_ID;
      const result = spawnSync(process.execPath, ['--import', import.meta.url, publisher, 'keen-mango-7h4k'], {
        cwd: fixture, env, encoding: 'utf8', windowsHide: true
      });
      assert.equal(result.status, scenario === 'success' ? 0 : 1, result.stderr);
      assert.equal(result.stdout.includes('EDGEOS_PUBLISH_OK'), scenario === 'success');
      if (scenario === 'success') assert.match(result.stdout, /site_url=https:\/\/keen-mango-7h4k\.here\.now\//);
      if (scenario === 'upload-fails') assert.match(result.stderr, /1 file\(s\) failed to upload/);
      if (scenario === 'missing-base') assert.match(result.stderr, /HERENOW_BASE_VERSION_ID/);
      console.log(scenario + ': PASS');
    }
  } finally {
    fs.unlinkSync(path.join(fixture, 'index.html'));
    fs.rmdirSync(fixture);
  }
}
