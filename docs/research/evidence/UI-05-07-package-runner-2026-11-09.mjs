import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
const repo = 'C:/Users/Administrator/Documents/Websites/edgeos';
const work = 'C:/Users/Administrator/Documents/site';
const git = args => execFileSync('git', args, { cwd: repo, maxBuffer: 32 * 1024 * 1024 });
const sourceCommit = git(['rev-parse', 'HEAD']).toString().trim();
const data = JSON.parse(git(['show', sourceCommit + ':data/strategies.json']));
const required = new Set(['index.html', 'css/app.css', 'css/design-tokens.css', 'js/app.js', 'data/strategies.json']);
for (const strategy of data.strategies) {
  if (!/^charts\/(MT5|NT8)\/[a-z0-9-]+\.png$/.test(strategy.chart_png)) throw new Error('Invalid chart path');
  required.add(strategy.chart_png);
}
if (required.size !== 24) throw new Error('Expected 24 runtime assets');
const baseline = JSON.parse(fs.readFileSync(path.join(work, 'edgeos-ui-followup-base-owner.json')));
const old = new Map(baseline.manifest.map(file => [file.path, file]));
if (old.size !== 24 || baseline.currentVersionId !== '01M6YRJY253650Y5W6ZKSY16E2') throw new Error('Unexpected baseline');
const packageDir = path.join(work, 'edgeos-ui-followup-release-' + sourceCommit.slice(0, 7));
fs.mkdirSync(packageDir);
const archive = packageDir + '.zip';
git(['-c', 'core.autocrlf=false', 'archive', '--format=zip', '--output=' + archive, sourceCommit, ...required]);
execFileSync('tar', ['-xf', archive, '-C', packageDir]);
const manifest = [...required].sort().map(file => {
  const committed = git(['show', sourceCommit + ':' + file]);
  const bytes = fs.readFileSync(path.join(packageDir, file));
  if (!bytes.equals(committed)) throw new Error('Commit byte mismatch: ' + file);
  if (!old.has(file)) throw new Error('Unexpected asset: ' + file);
  const hash = crypto.createHash('sha256').update(bytes).digest('hex');
  if (!['index.html', 'css/app.css', 'js/app.js'].includes(file) && hash !== old.get(file).hash) throw new Error('Unrelated runtime change: ' + file);
  return { path: file, hash, size: bytes.length, contentType: old.get(file).contentType };
});
const unchangedAssetCount = manifest.filter(file => file.hash === old.get(file.path).hash).length;
if (unchangedAssetCount !== 21) throw new Error('Expected only HTML/CSS/JS to change');
const record = { sourceCommit, packageDir, baseVersionId: baseline.currentVersionId, unchangedAssetCount, manifest };
fs.writeFileSync(path.join(work, 'edgeos-ui-followup-package.json'), JSON.stringify(record, null, 2));
console.log('Exact committed package verified: ' + sourceCommit + '; 24 assets, 21 unchanged.');
