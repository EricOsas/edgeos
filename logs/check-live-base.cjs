const crypto = require('crypto');
const { execFileSync } = require('child_process');
const commit = process.argv[2] || '7d10932f15da77f79ba918a3ba79c64e56245cda';
const base = process.argv[3] || 'https://keen-mango-7h4k.here.now/';
const files = ['index.html','css/app.css','css/design-tokens.css','js/app.js','js/accounts-view.js','js/attribution.js','sw.js','data/strategies.json','data/strategy-trades.json','data/strategy-profiles.json','assets/logos/metatrader5.png','assets/logos/myfxbook.png'];
const blobs = new Map(files.map(file => [file, execFileSync('git', ['cat-file', 'blob', commit + ':' + file], { maxBuffer: 32 * 1024 * 1024 })]));
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const hostMeta = html => html.replace(/<meta property="og:[^>]*>\s*/g, '').replace(/<meta name="twitter:[^>]*>\s*/g, '').replace(/\n{2,}/g, '\n');
async function get(url) { const r = await fetch(url, { redirect: 'follow' }); const body = Buffer.from(await r.arrayBuffer()); return { status: r.status, body }; }
(async () => {
  const failures = [];
  let exact = 0;
  for (const file of files) {
    const r = await get(base + file);
    const expected = blobs.get(file);
    const ok = file === 'index.html'
      ? r.status === 200 && hostMeta(r.body.toString('utf8')) === hostMeta(expected.toString('utf8'))
      : r.status === 200 && sha(r.body) === sha(expected);
    if (ok) exact += 1; else failures.push({ file, status: r.status, got: sha(r.body).slice(0,12), want: sha(expected).slice(0,12) });
  }
  const root = await get(base);
  const rootHtml = root.body.toString('utf8');
  const expectedHtml = blobs.get('index.html').toString('utf8');
  const rootOk = root.status === 200 && hostMeta(rootHtml) === hostMeta(expectedHtml);
  const versionOf = (html, pattern) => (html.match(pattern) || [])[1] || null;
  const css = versionOf(rootHtml, /css\/app\.css\?v=([a-f0-9]+)/) === versionOf(expectedHtml, /css\/app\.css\?v=([a-f0-9]+)/);
  const js = versionOf(rootHtml, /js\/app\.js\?v=([a-f0-9]+)/) === versionOf(expectedHtml, /js\/app\.js\?v=([a-f0-9]+)/);
  console.log(JSON.stringify({ commit: commit.slice(0,12), base, exact, expected: files.length, failures, rootOk, css, js }, null, 2));
})().catch(error => { console.error(error.stack || error); process.exit(1); });