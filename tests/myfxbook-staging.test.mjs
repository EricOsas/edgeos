import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const configPath = 'wrangler.myfxbook-staging.jsonc';
const workerPath = 'services/myfxbook/backend/worker.mjs';
const worker = async () => {
  assert.ok(fs.existsSync(workerPath), 'staging entry must exist');
  return (await import('../' + workerPath)).default;
};

test('dedicated staging config, no assets, schedules, provider secrets or production entry', () => {
  assert.ok(fs.existsSync(configPath), 'dedicated staging config must exist');
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  assert.equal(config.name, 'edgeos-myfxbook-staging');
  assert.equal(config.main, workerPath);
  assert.deepEqual(config.vars, { ENVIRONMENT: 'staging', APP_ORIGIN: 'https://edgeos-myfxbook-staging.osamwonyi10.workers.dev', OWNER_GITHUB_ID: '90114746', GITHUB_CLIENT_ID: 'Ov23lic1ug6nD0i8lZzD', ACTIVE_KEY_VERSION: 'v1' });
  assert.deepEqual(Object.keys(config).sort(), ['name', 'main', 'compatibility_date', 'vars', 'd1_databases', 'preview_urls'].sort());
  assert.equal(config.preview_urls, false, 'staging must not publish per-version preview URLs that share secrets and D1');
  assert.equal(config.d1_databases.length, 1);
  assert.equal(config.d1_databases[0].binding, 'MYFXBOOK_DB');
  assert.equal(config.d1_databases[0].database_name, 'edgeos-myfxbook-staging');
  assert.match(config.d1_databases[0].database_id, /^[0-9a-f-]{36}$/);
});

test('health is explicitly staging, read-only and unconfigured, never synthetic account success', async () => {
  const response = await (await worker()).fetch(new Request('https://staging.invalid/health'), { ENVIRONMENT: 'staging', MYFXBOOK_DB: {} });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { environment: 'staging', readOnly: true, configured: false });
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
});

test('wrong environment or absent D1 binding fails closed', async () => {
  for (const env of [{}, { ENVIRONMENT: 'production', MYFXBOOK_DB: {} }, { ENVIRONMENT: 'staging' }]) {
    const response = await (await worker()).fetch(new Request('https://staging.invalid/health'), env);
    assert.equal(response.status, 503);
  }
});

test('all private, mutation, source and order paths are denied before body or database access', async () => {
  let reads = 0;
  const env = { ENVIRONMENT: 'staging', MYFXBOOK_DB: { prepare() { reads++; throw new Error('forbidden'); } } };
  for (const [path, method] of [['/api/accounts','GET'], ['/api/connect','POST'], ['/api/sync','POST'], ['/api/orders','POST'], ['/api/orders/close','POST'], ['/data/accounts.json','GET'], ['/wrangler.jsonc','GET'], ['/health','POST']]) {
    const request = new Request('https://staging.invalid' + path, { method });
    request.json = () => { throw new Error('body must not be parsed before authorization'); };
    const response = await (await worker()).fetch(request, env);
    assert.equal(response.status, 401, path);
    assert.deepEqual(await response.json(), { error: 'not-authorized' });
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
  }
  assert.equal(reads, 0);
});

test('staging entry imports only its own worker-local modules and never production, logging or schedules', () => {
  assert.ok(fs.existsSync(workerPath), 'staging entry must exist');
  const source = fs.readFileSync(workerPath, 'utf8');
  const imports=[...source.matchAll(/from '([^']+)'/g)].map(m=>m[1]).sort();
  // './sync.mjs' is worker-local sync logic (Gate 7). The guard exists to keep production,
    // logging and schedule modules out, so the allowlist grows only by worker-local files.
    assert.deepEqual(imports,['./auth.mjs','./crypto.mjs','./provider-client.mjs','./sync.mjs','./ui.mjs','./usage.mjs']);
  // The static-site snapshot helper and its sync script must never be pulled into the Worker.
  for(const forbidden of ['../provider.mjs','../sync.mjs','../contracts.mjs']){
    assert.ok(!imports.includes(forbidden), forbidden+' must not be imported by the staging entry');
  }
  assert.doesNotMatch(source, /\bconsole\.|\bscheduled\b|edgeos-ai\.osamwonyi10|keen-mango|data\/accounts\.json/);
});
