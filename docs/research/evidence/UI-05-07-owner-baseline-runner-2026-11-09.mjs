import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
const work = 'C:/Users/Administrator/Documents/site';
const repo = 'C:/Users/Administrator/Documents/Websites/edgeos';
const key = (await fs.readFile(path.join(os.homedir(), '.herenow', 'credentials'), 'utf8')).trim();
try {
  const expected = JSON.parse(await fs.readFile(path.join(repo, 'docs/research/evidence/UI-04-05-theme-release-2026-11-09.json')));
  const response = await fetch('https://here.now/api/v1/publish/keen-mango-7h4k', { headers: { Authorization: 'Bearer ' + key }, signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error('Owner baseline read failed: HTTP ' + response.status);
  const site = await response.json();
  if (site.currentVersionId !== expected.currentVersionId) throw new Error('Production changed since the accepted theme release');
  const manifest = site.manifest.map(({ path, hash, size, contentType }) => ({ path, hash, size, contentType }));
  if (manifest.length !== 24 || new Set(manifest.map(f => f.path)).size !== 24) throw new Error('Production manifest is incomplete');
  for (const file of expected.manifest) {
    const actual = manifest.find(f => f.path === file.path);
    if (!actual || !/^[a-f0-9]{64}$/.test(actual.hash) || ['hash', 'size', 'contentType'].some(k => actual[k] !== file[k])) throw new Error('Baseline asset drift: ' + file.path);
  }
  const proof = { currentVersionId: site.currentVersionId, siteUrl: site.siteUrl, checkedAt: new Date().toISOString(), manifest };
  await fs.writeFile(path.join(work, 'edgeos-ui-followup-base-owner.json'), JSON.stringify(proof, null, 2));
  console.log('Owner baseline verified: ' + site.currentVersionId + ', all 24 asset hashes match.');
} catch (error) { console.error(error.message.replaceAll(key, '[REDACTED]')); process.exitCode = 1; }
