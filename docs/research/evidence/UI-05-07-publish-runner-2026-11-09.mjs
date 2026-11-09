import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
const work = 'C:/Users/Administrator/Documents/site';
const repo = 'C:/Users/Administrator/Documents/Websites/edgeos';
const pkg = JSON.parse(await fs.readFile(path.join(work, 'edgeos-ui-followup-package.json')));
const prior = JSON.parse(await fs.readFile(path.join(work, 'edgeos-ui-followup-base-owner.json')));
const ciUrl = process.argv[2];
if (!/^https:\/\/github\.com\/EricOsas\/edgeos\/actions\/runs\/\d+$/.test(ciUrl || '')) throw new Error('Exact-commit successful CI URL required');
const ci = JSON.parse(execFileSync('gh', ['run', 'view', ciUrl.split('/').at(-1), '--repo', 'EricOsas/edgeos', '--json', 'headSha,conclusion,status'], { cwd: repo, encoding: 'utf8' }));
if (ci.headSha !== pkg.sourceCommit || ci.conclusion !== 'success' || ci.status !== 'completed') throw new Error('Source CI has not passed');
const key = (await fs.readFile(path.join(os.homedir(), '.herenow', 'credentials'), 'utf8')).trim();
try {
  const readOwner = async () => {
    const response = await fetch('https://here.now/api/v1/publish/keen-mango-7h4k', { headers: { Authorization: 'Bearer ' + key }, redirect: 'error', signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error('Owner API HTTP ' + response.status);
    const site = await response.json();
    if (site.slug !== 'keen-mango-7h4k' || new URL(site.siteUrl).href !== 'https://keen-mango-7h4k.here.now/') throw new Error('Unexpected production identity');
    return site;
  };
  const verifyManifest = (actual, expected) => {
    const files = new Map(actual.map(file => [file.path, file]));
    if (actual.length !== 24 || files.size !== 24 || expected.length !== 24) throw new Error('Incomplete/duplicate manifest');
    for (const file of expected) {
      const found = files.get(file.path);
      if (!found || !/^[a-f0-9]{64}$/.test(found.hash) || found.hash !== file.hash || found.size !== file.size || found.contentType !== file.contentType) throw new Error('Manifest mismatch: ' + file.path);
    }
  };
  const base = await readOwner();
  if (base.currentVersionId !== pkg.baseVersionId || base.currentVersionId !== prior.currentVersionId) throw new Error('Production drift: do not overwrite');
  verifyManifest(base.manifest, prior.manifest);
  for (const file of pkg.manifest) {
    const bytes = await fs.readFile(path.join(pkg.packageDir, file.path));
    if (bytes.length !== file.size || crypto.createHash('sha256').update(bytes).digest('hex') !== file.hash) throw new Error('Package changed: ' + file.path);
  }
  const env = { ...process.env, HERENOW_API_KEY: key, HERENOW_BASE_VERSION_ID: base.currentVersionId };
  delete env.HERENOW_PASSWORD;
  let output = '';
  await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(repo, 'publish-here-now.mjs'), 'keen-mango-7h4k'], { cwd: pkg.packageDir, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    const capture = chunk => { output += chunk.toString().replaceAll(key, '[REDACTED]'); };
    child.stdout.on('data', capture); child.stderr.on('data', capture);
    child.on('error', reject); child.on('exit', code => code === 0 ? resolve() : reject(new Error('Publisher failed: ' + output)));
  });
  await fs.writeFile(path.join(work, 'ui-followup-publish.log'), output);
  const version = output.match(/^live_version_id=(\S+)$/m)?.[1];
  if (!version || !output.includes('EDGEOS_PUBLISH_OK')) throw new Error('Publisher did not confirm success');
  const site = await readOwner();
  if (site.currentVersionId !== version) throw new Error('Version changed after publication');
  verifyManifest(site.manifest, pkg.manifest);
  const proof = { siteUrl: site.siteUrl, slug: site.slug, sourceCommit: pkg.sourceCommit, ciUrl, baseVersionId: base.currentVersionId, currentVersionId: site.currentVersionId, currentVersionCreatedAt: site.currentVersionCreatedAt, verifiedAt: new Date().toISOString(), verifiedAssetCount: 24, unchangedAssetCount: pkg.unchangedAssetCount, manifest: pkg.manifest, verification: { localControlCases: 12, localSidebarCases: 12, localChartCases: 6, publisherSafetyCases: 28, cloudArchiveRecords: 120 }, userVerification: 'pending', physicalAndroid: 'not claimed' };
  await fs.writeFile(path.join(repo, 'docs/research/evidence/UI-05-07-controls-release-2026-11-09.json'), JSON.stringify(proof, null, 2));
  console.log('Published ' + version + '; independently verified all 24 runtime assets, 21 unchanged.');
} catch (error) { console.error(String(error.message).replaceAll(key, '[REDACTED]')); process.exitCode = 1; }
