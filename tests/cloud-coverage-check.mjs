import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const tracked = new Set(execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0'));
const data = JSON.parse(readFileSync(path.join(root, 'data/strategies.json'), 'utf8'));
const strategies = Array.isArray(data) ? data : data.strategies;
const owned = ['css', 'js'].flatMap(dir => readdirSync(path.join(root, dir)).filter(file => /\.(css|js)$/.test(file)).map(file => `${dir}/${file}`));
const assets = ['index.html', 'data/strategies.json', 'data/strategy-trades.json', 'data/strategy-profiles.json', 'assets/logos/metatrader5.png', 'assets/logos/myfxbook.png', ...owned, ...strategies.map(s => s.chart_png)];
const missing = assets.filter(file => !tracked.has(file));
assert.deepEqual(missing, [], `Runtime assets missing from Git: ${missing.join(', ')}`);

const manifest = JSON.parse(readFileSync(path.join(root, 'docs/research/CLOUD-COVERAGE.json'), 'utf8'));
for (const record of manifest.records) {
  const file = path.resolve(root, record.cloudPath);
  assert(file.startsWith(root + path.sep), 'Archive path escaped repository');
  assert(tracked.has(record.cloudPath), `Archive missing from Git: ${record.cloudPath}`);
  const bytes = readFileSync(file);
  const hash = createHash('sha256').update(bytes).digest('hex');
  assert.equal(hash, record.cloudSha256, `Archive checksum mismatch: ${record.cloudPath}`);
  if (record.status === 'verbatim') assert.equal(record.sourceSha256, hash, `Source bytes changed: ${record.cloudPath}`);
}
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
for (const file of ['css/app.css', 'js/app.js']) {
  const version = html.match(new RegExp(file.replace(/\./g, '\\.') + '\\?v=([a-f0-9]{12})'))?.[1];
  const hash = createHash('sha256').update(readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n')).digest('hex');
  assert.equal(version, hash.slice(0, 12), `Stale cache version: ${file}`);
}
console.log(`Cloud coverage: ${assets.length} runtime assets and ${manifest.records.length} archived records tracked; checksums/cache versions pass.`);
const tradeHash = createHash('sha256').update(readFileSync(path.join(root, 'data/strategy-trades.json'), 'utf8').replace(/\r\n/g, '\n')).digest('hex');
assert(readFileSync(path.join(root, 'js/app.js'), 'utf8').includes('data/strategy-trades.json?v=' + tradeHash.slice(0, 12)), 'Stale completed-trades cache version');
const profileHash = createHash('sha256').update(readFileSync(path.join(root, 'data/strategy-profiles.json'), 'utf8').replace(/\r\n/g, '\n')).digest('hex');
assert(readFileSync(path.join(root, 'js/app.js'), 'utf8').includes('data/strategy-profiles.json?v=' + profileHash.slice(0, 12)), 'Stale strategy-profiles cache version');
