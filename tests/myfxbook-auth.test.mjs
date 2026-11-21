import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { randomBytes, randomUUID } from 'node:crypto';
import { localD1 } from './helpers/d1-local.mjs';

const base = 'https://edgeos-myfxbook-staging.osamwonyi10.workers.dev';
const schema = 'services/myfxbook/backend/schema.sql';
const synthetic = () => randomBytes(32).toString('base64url');
async function modules() {
  for (const file of ['crypto.mjs', 'auth.mjs', 'ui.mjs']) assert.ok(fs.existsSync('services/myfxbook/backend/' + file), file + ' must exist');
  assert.ok(fs.existsSync(schema), 'private schema must exist');
  return { crypto: await import('../services/myfxbook/backend/crypto.mjs'), auth: await import('../services/myfxbook/backend/auth.mjs') };
}
const makeEnv = db => ({ ENVIRONMENT:'staging', APP_ORIGIN:base, OWNER_GITHUB_ID:'90114746', GITHUB_CLIENT_ID:'Ov23lic1ug6nD0i8lZzD', GITHUB_CLIENT_SECRET:synthetic(), EDGEOS_ROOT_KEY_V1:synthetic(), ACTIVE_KEY_VERSION:'v1', MYFXBOOK_DB:db });

test('AES envelopes use fresh IVs and bind owner/profile/purpose', async () => {
  const { crypto:c } = await modules(); const env=makeEnv({});
  const credentials={ email:randomUUID()+'@invalid.example', password:synthetic() };
  const a=await c.encrypt(env,'credential:90114746:a',credentials);
  const b=await c.encrypt(env,'credential:90114746:a',credentials);
  assert.notEqual(a.iv,b.iv); assert.equal(a.version,'v1');
  assert.ok(!JSON.stringify(a).includes(credentials.password));
  assert.deepEqual(await c.decrypt(env,'credential:90114746:a',a),credentials);
  await assert.rejects(()=>c.decrypt(env,'credential:other:a',a));
  await assert.rejects(()=>c.decrypt(env,'credential:90114746:b',a));
  await assert.rejects(()=>c.decrypt(env,'credential:90114746:a',{...a,ciphertext:synthetic()}));
});

test('versioned rotation retains old decryptability and fails with a missing key', async () => {
  const {crypto:c}=await modules(); const env=makeEnv({}); const value={nonce:synthetic()};
  const a=await c.encrypt(env,'purpose',value);
  env.EDGEOS_ROOT_KEY_V2=synthetic(); env.ACTIVE_KEY_VERSION='v2';
  const b=await c.encrypt(env,'purpose',await c.decrypt(env,'purpose',a));
  assert.equal(b.version,'v2'); assert.deepEqual(await c.decrypt(env,'purpose',a),value);
  assert.deepEqual(await c.decrypt(env,'purpose',b),value);
  delete env.EDGEOS_ROOT_KEY_V1; await assert.rejects(()=>c.decrypt(env,'purpose',a));
});

test('OAuth start uses PKCE, exact callback and encrypted one-time state', async () => {
  const {auth}=await modules(); const db=localD1(schema); const env=makeEnv(db);
  try {
    const response=await auth.start(new Request(base+'/auth/start',{headers:{'CF-Connecting-IP':'192.0.2.1'}}),env,1000);
    assert.equal(response.status,302); const url=new URL(response.headers.get('Location'));
    assert.equal(url.origin,'https://github.com'); assert.equal(url.pathname,'/login/oauth/authorize');
    assert.equal(url.searchParams.get('scope'),''); assert.equal(url.searchParams.get('code_challenge_method'),'S256');
    assert.equal(url.searchParams.get('redirect_uri'),base+'/auth/callback');
    assert.match(response.headers.get('Set-Cookie'),/HttpOnly.*Secure.*SameSite=Lax/);
    const state=db.raw.prepare('SELECT * FROM oauth_states').get();
    assert.notEqual(state.state_hash,url.searchParams.get('state'));
    assert.equal(JSON.parse(state.verifier_envelope).version,'v1');
    assert.ok(state.expires_at>1000);
  } finally {db.close();}
});

test('OAuth JSON reads are bounded before consuming an oversized provider body', async()=>{
  const {auth}=await modules();const db=localD1(schema);const env=makeEnv(db);
  try {
    const start=await auth.start(new Request(base+'/auth/start'),env,1000);
    const state=new URL(start.headers.get('Location')).searchParams.get('state');
    const request=new Request(base+'/auth/callback?state='+state+'&code='+synthetic(),{headers:{Cookie:start.headers.get('Set-Cookie').split(';')[0]}});
    const oversized=new Response(' '.repeat(17000));oversized.text=()=>{throw Error('unbounded-body-read');};
    await assert.rejects(()=>auth.callback(request,env,1100,async()=>oversized),error=>error.code==='oauth-response-too-large');
    assert.equal(db.raw.prepare('SELECT count(*) AS n FROM sessions').get().n,0);
  }finally{db.close();}
});

test('D1 accounting enforces query budget and never invents unavailable row counters', async()=>{
  assert.ok(fs.existsSync('services/myfxbook/backend/usage.mjs'),'D1 usage adapter must exist');
  const {track}=await import('../services/myfxbook/backend/usage.mjs');const db=localD1(schema);
  try{const measured=track(db,2);await measured.db.prepare('SELECT count(*) AS n FROM owners').first();await measured.db.prepare('SELECT count(*) AS n FROM sessions').first();assert.deepEqual(measured.snapshot(),{queries:2,rowsRead:null,rowsWritten:null});await assert.rejects(()=>measured.db.prepare('SELECT 1').first(),/query-budget/);}finally{db.close();}
  const simulated={prepare:()=>({bind(){return this;},async all(){return {results:[],meta:{rows_read:7,rows_written:2}};}})};
  const measured=track(simulated);await measured.db.prepare('SELECT 1').all();assert.deepEqual(measured.snapshot(),{queries:1,rowsRead:7,rowsWritten:2});
});

test('failed attempted D1 statements keep row counters unknown even after later success',async()=>{
 const {track}=await import('../services/myfxbook/backend/usage.mjs');
 for(const method of ['first','all','run']){
  let fail=true;const database={prepare:()=>({async all(){if(fail)throw Error('synthetic SQL failure');return {results:[],success:true,meta:{rows_read:7,rows_written:2}};},async run(){throw Error('synthetic SQL failure');}})};
  const measured=track(database);assert.deepEqual(measured.snapshot(),{queries:0,rowsRead:0,rowsWritten:0});
  await assert.rejects(()=>measured.db.prepare('SELECT 1')[method](),/synthetic SQL failure/);
  assert.deepEqual(measured.snapshot(),{queries:1,rowsRead:null,rowsWritten:null});
  fail=false;await measured.db.prepare('SELECT 1').all();assert.deepEqual(measured.snapshot(),{queries:2,rowsRead:null,rowsWritten:null});
 }
});
test('failed D1 batch attempts invalidate unavailable row totals',async()=>{
 const {track}=await import('../services/myfxbook/backend/usage.mjs');
 const measured=track({prepare:()=>({}),batch:async()=>{throw Error('synthetic batch failure');}});
 await assert.rejects(()=>measured.db.batch([measured.db.prepare('SELECT 1'),measured.db.prepare('SELECT 2')]),/synthetic batch failure/);
 assert.deepEqual(measured.snapshot(),{queries:2,rowsRead:null,rowsWritten:null});
});
test('incomplete D1 batch results fail closed instead of reporting partial totals',async()=>{
 const {track}=await import('../services/myfxbook/backend/usage.mjs');
 const measured=track({prepare:()=>({}),batch:async()=>[{results:[],success:true,meta:{rows_read:1,rows_written:1}}]});
 await assert.rejects(()=>measured.db.batch([measured.db.prepare('SELECT 1'),measured.db.prepare('SELECT 2')]));
 assert.deepEqual(measured.snapshot(),{queries:2,rowsRead:null,rowsWritten:null});
});
test('invalid platform row counters are unmeasured rather than numeric estimates',async()=>{
 const {track}=await import('../services/myfxbook/backend/usage.mjs');
 for(const counter of [NaN,Infinity,-1,'3']){
  const measured=track({prepare:()=>({async all(){return {results:[],success:true,meta:{rows_read:counter,rows_written:counter}};}})});
  await measured.db.prepare('SELECT 1').all();assert.deepEqual(measured.snapshot(),{queries:1,rowsRead:null,rowsWritten:null});
 }
});
test('local query-budget rejection before execution preserves measured counters',async()=>{
 const {track}=await import('../services/myfxbook/backend/usage.mjs');let attempts=0;
 const measured=track({prepare:()=>({async all(){attempts++;return {results:[],success:true,meta:{rows_read:7,rows_written:0}};}})},1);
 await measured.db.prepare('SELECT 1').all();await assert.rejects(()=>measured.db.prepare('SELECT 2').all(),/query-budget/);
 assert.equal(attempts,1);assert.deepEqual(measured.snapshot(),{queries:1,rowsRead:7,rowsWritten:0});
});

async function authorize({id=90114746,scopes='',expired=false,wrongCookie=false}={}) {
  const {auth}=await modules(); const db=localD1(schema); const env=makeEnv(db);
  const first=await auth.start(new Request(base+'/auth/start'),env,1000);
  const url=new URL(first.headers.get('Location')); const cookie=wrongCookie?'__Host-edgeos_state='+synthetic():first.headers.get('Set-Cookie').split(';')[0];
  const state=url.searchParams.get('state'); let calls=0; let revoked=false;
  const token=synthetic();
  const fetchImpl=async (target,init) => {
    calls++; const u=new URL(target);
    if(u.pathname==='/login/oauth/access_token')return Response.json({access_token:token,scope:scopes,token_type:'bearer'});
    if(u.pathname==='/user')return Response.json({id,login:'synthetic-owner'});
    if(u.pathname.endsWith('/token')) { assert.equal(init.method,'DELETE'); revoked=true; return new Response(null,{status:204}); }
    throw Error('unapproved network');
  };
  const request=new Request(base+'/auth/callback?state='+state+'&code='+synthetic(),{headers:{Cookie:cookie}});
  let response; let error;
  try { response=await auth.callback(request,env,expired?1000000:1100,fetchImpl); } catch(e){error=e;}
  return {auth,db,env,request,response,error,calls,revoked};
}

test('OAuth accepts pinned owner only, revokes provider token and stores session digest', async () => {
  const r=await authorize();
  try {
    assert.equal(r.response.status,302); assert.equal(r.response.headers.get('Location'),base+'/'); assert.equal(r.revoked,true);
    const cookie=r.response.headers.get('Set-Cookie').split(';')[0]; const token=cookie.split('=')[1];
    const row=r.db.raw.prepare('SELECT * FROM sessions').get(); assert.notEqual(row.token_hash,token);
    assert.equal(row.owner_id,'90114746'); assert.equal(r.db.raw.prepare('SELECT count(*) AS n FROM oauth_states').get().n,0);
    await assert.rejects(()=>r.auth.callback(r.request,r.env,1200,async()=>{throw Error('state replay reached network');}));
  } finally {r.db.close();}
});

test('other owner, broad scopes, expired state and wrong browser binding cannot create a session', async () => {
  for(const options of [{id:90114747},{scopes:'repo'},{expired:true},{wrongCookie:true}]) {
    const r=await authorize(options);
    try { assert.ok(r.error,JSON.stringify(options)); assert.equal(r.db.raw.prepare('SELECT count(*) AS n FROM sessions').get().n,0); if(options.expired||options.wrongCookie)assert.equal(r.calls,0); }
    finally {r.db.close();}
  }
});

test('application session expiry, CSRF and exact-origin checks fail closed', async () => {
  const r=await authorize();
  try {
    const cookie=r.response.headers.get('Set-Cookie').split(';')[0];
    const request=new Request(base+'/api/profiles',{headers:{Cookie:cookie}});
    const session=await r.auth.session(request,r.env,1200); assert.equal(session.owner_id,'90114746');
    await assert.rejects(()=>r.auth.session(request,r.env,10000000));
    const csrf=await r.auth.issueCsrf(session,r.env,1200);
    const good=new Request(base+'/api/profiles',{method:'POST',headers:{Cookie:cookie,Origin:base,'X-CSRF-Token':csrf}});
    assert.equal((await r.auth.authorizeMutation(good,r.env,1300)).owner_id,'90114746');
    for(const headers of [{Cookie:cookie,Origin:'https://unapproved.invalid','X-CSRF-Token':csrf},{Cookie:cookie,Origin:base},{Origin:base,'X-CSRF-Token':csrf}]) {
      await assert.rejects(()=>r.auth.authorizeMutation(new Request(base+'/api/profiles',{method:'POST',headers}),r.env,1300));
    }
  } finally {r.db.close();}
});

test('OAuth starts have an indexed, bounded rate limit', async () => {
  const {auth}=await modules(); const db=localD1(schema); const env=makeEnv(db);
  try {for(let i=0;i<30;i++)assert.equal((await auth.start(new Request(base+'/auth/start'),env,1000)).status,302);
    await assert.rejects(()=>auth.start(new Request(base+'/auth/start'),env,1000),/rate-limit/);
    assert.equal(db.raw.prepare('SELECT count(*) AS n FROM oauth_states').get().n,30);
  } finally {db.close();}
});


test('already denied OAuth starts do not write counters or state',async()=>{
 const {auth}=await modules();const db=localD1(schema),env=makeEnv(db);
 try{
  for(let i=0;i<30;i++)await auth.start(new Request(base+'/auth/start'),env,1000);
  const changes=db.raw.prepare('SELECT total_changes() AS n').get().n;
  await assert.rejects(()=>auth.start(new Request(base+'/auth/start'),env,1000),/rate-limit/);
  assert.equal(db.raw.prepare('SELECT total_changes() AS n').get().n,changes,'denied starts must be read-only');
  assert.equal(db.raw.prepare('SELECT hits FROM rate_limits').get().hits,30);
 }finally{db.close();}
});
test('changing IP addresses cannot multiply global OAuth admission or allocate denied keys',async()=>{
 const {auth}=await modules();const db=localD1(schema),env=makeEnv(db);
 try{
  const request=i=>new Request(base+'/auth/start',{headers:{'CF-Connecting-IP':'192.0.2.'+i}});
  for(let i=1;i<=30;i++)await auth.start(request(i),env,1000);
  const changes=db.raw.prepare('SELECT total_changes() AS n').get().n;
  for(let i=31;i<=40;i++)await assert.rejects(()=>auth.start(request(i),env,1000),/rate-limit/);
  assert.equal(db.raw.prepare('SELECT count(*) AS n FROM oauth_states').get().n,30);
  assert.equal(db.raw.prepare('SELECT count(*) AS n FROM rate_limits').get().n,1);
  assert.equal(db.raw.prepare('SELECT total_changes() AS n').get().n,changes);
 }finally{db.close();}
});
test('admitted OAuth start removes only a bounded indexed batch of expired transient rows',async()=>{
 const {auth}=await modules();const db=localD1(schema),env=makeEnv(db),now=1000000;
 try{
  db.raw.prepare('INSERT INTO owners VALUES (?,?)').run('90114746',90114746);
  for(let i=0;i<30;i++){
   db.raw.prepare('INSERT INTO oauth_states VALUES (?,?,?,?)').run('expired-state-'+i,'digest','{}',1000);
   db.raw.prepare('INSERT INTO sessions VALUES (?,?,?,?,?)').run('expired-session-'+i,'90114746',1000,null,0);
   db.raw.prepare('INSERT INTO rate_limits VALUES (?,?,?)').run('expired-rate-'+i,1,1000);
  }
  db.raw.prepare('INSERT INTO oauth_states VALUES (?,?,?,?)').run('live-state','digest','{}',now+600000);
  db.raw.prepare('INSERT INTO sessions VALUES (?,?,?,?,?)').run('live-session','90114746',now+600000,null,now);
  db.raw.prepare('INSERT INTO rate_limits VALUES (?,?,?)').run('live-rate',1,now+600000);
  db.raw.exec('CREATE TABLE retained_observations(id INTEGER PRIMARY KEY); INSERT INTO retained_observations VALUES (1)');
  await auth.start(new Request(base+'/auth/start'),env,now);
  for(const [table,expiry,index] of [['oauth_states','expires_at','oauth_state_expiry'],['sessions','expires_at','session_expiry'],['rate_limits','until','rate_limit_expiry']]){
   assert.equal(db.raw.prepare(`SELECT count(*) AS n FROM ${table} WHERE ${expiry}<=?`).get(now).n,14,table+' cleanup must remove exactly 16 expired rows');
   const plan=db.raw.prepare(`EXPLAIN QUERY PLAN SELECT rowid FROM ${table} WHERE ${expiry}<=? ORDER BY ${expiry} LIMIT 16`).all(now);
   assert.ok(plan.some(row=>row.detail.includes(index)),table+' expiry lookup needs an index');
  }
  assert.ok(db.raw.prepare("SELECT 1 FROM oauth_states WHERE state_hash='live-state'").get());
  assert.ok(db.raw.prepare("SELECT 1 FROM sessions WHERE token_hash='live-session'").get());
  assert.ok(db.raw.prepare("SELECT 1 FROM rate_limits WHERE key='live-rate'").get());
  assert.equal(db.raw.prepare('SELECT count(*) AS n FROM retained_observations').get().n,1);
 }finally{db.close();}
});
test('transient auth tables reject admission past hard caps without dropping live rows',async()=>{
 const db=localD1(schema);
 try{
  db.raw.prepare('INSERT INTO owners VALUES (?,?)').run('90114746',90114746);
  for(let i=0;i<64;i++)db.raw.prepare('INSERT INTO oauth_states VALUES (?,?,?,?)').run('state-'+i,'digest','{}',1000000);
  for(let i=0;i<32;i++)db.raw.prepare('INSERT INTO sessions VALUES (?,?,?,?,?)').run('session-'+i,'90114746',1000000,null,1);
  for(let i=0;i<64;i++)db.raw.prepare('INSERT INTO rate_limits VALUES (?,?,?)').run('key-'+i,1,1000000);
  assert.throws(()=>db.raw.prepare('INSERT INTO oauth_states VALUES (?,?,?,?)').run('overflow','digest','{}',1000000),/transient-state-capacity/);
  assert.throws(()=>db.raw.prepare('INSERT INTO sessions VALUES (?,?,?,?,?)').run('overflow','90114746',1000000,null,1),/transient-state-capacity/);
  assert.throws(()=>db.raw.prepare('INSERT INTO rate_limits VALUES (?,?,?)').run('overflow',1,1000000),/transient-state-capacity/);
  assert.equal(db.raw.prepare('SELECT count(*) AS n FROM oauth_states').get().n,64);
  assert.equal(db.raw.prepare('SELECT count(*) AS n FROM sessions').get().n,32);
  assert.equal(db.raw.prepare('SELECT count(*) AS n FROM rate_limits').get().n,64);
 }finally{db.close();}
});
test('concurrent limiter calls cannot increment an exhausted window',async()=>{
 const {auth}=await modules();const db=localD1(schema),env=makeEnv(db);
 try{
  db.raw.prepare('INSERT INTO rate_limits VALUES (?,?,?)').run('generated-rate',4,601000);
  const results=await Promise.allSettled([auth.limit(env,'generated-rate',1000),auth.limit(env,'generated-rate',1000)]);
  assert.equal(results.filter(r=>r.status==='fulfilled').length,1);assert.equal(results.filter(r=>r.status==='rejected').length,1);
  assert.equal(db.raw.prepare('SELECT hits FROM rate_limits').get().hits,5);
 }finally{db.close();}
});

test('staging entry never asks for provider credentials before owner authentication', async () => {
  await modules(); const ui=await import('../services/myfxbook/backend/ui.mjs');
  const publicPage=ui.renderPage(false);
  assert.match(publicPage,/Sign in with GitHub/);
  assert.doesNotMatch(publicPage,/type="password"/);
  const privatePage=ui.renderPage(true);
  assert.match(privatePage,/<label for="email">/);
  assert.match(privatePage,/<label for="password">/);
  assert.match(privatePage,/type="password" autocomplete="off"/);
  assert.match(privatePage,/staging/i);
  assert.doesNotMatch(ui.clientScript,/localStorage|sessionStorage|indexedDB|innerHTML/);
});

test('owner-scoped credential foreign key cannot attach to another owner profile', async () => {
  await modules(); const db=localD1(schema);
  try {
    db.raw.exec("INSERT INTO owners VALUES ('a',1); INSERT INTO owners VALUES ('b',2); INSERT INTO profiles(owner_id,id,label,status,created_at) VALUES ('a','profile','label','pending',1)");
    assert.throws(()=>db.raw.prepare('INSERT INTO credentials VALUES (?,?,?,?)').run('b','profile','encrypted-envelope',1),/FOREIGN KEY/);
  } finally {db.close();}
});

// Review r2 F2: reading the session must not mutate D1, and the CSRF token must be
// stable for the life of the session so a second tab cannot invalidate a form.
test('session CSRF is stable and issuing it never writes', async () => {
  const r = await authorize();
  try {
    const cookie = r.response.headers.get('Set-Cookie').split(';')[0];
    const request = new Request(base + '/api/profiles', { headers: { Cookie: cookie } });
    const session = await r.auth.session(request, r.env, 1200);
    const before = r.db.raw.prepare('SELECT total_changes() AS n').get().n;
    const first = await r.auth.issueCsrf(session, r.env, 1200);
    const second = await r.auth.issueCsrf(session, r.env, 1300);
    assert.equal(first, second, 'CSRF must be stable for the session, not rotated per read');
    assert.equal(r.db.raw.prepare('SELECT total_changes() AS n').get().n, before, 'issuing CSRF must not write');
    const good = new Request(base + '/api/profiles', { method: 'POST', headers: { Cookie: cookie, Origin: base, 'X-CSRF-Token': first } });
    assert.equal((await r.auth.authorizeMutation(good, r.env, 1400)).owner_id, '90114746');
  } finally { r.db.close(); }
});

// Review r2 F1: five anonymous starts from other clients must not lock the owner out.
test('anonymous admissions from other clients cannot lock the owner out of sign-in', async () => {
  const { auth } = await modules(); const db = localD1(schema); const env = makeEnv(db);
  try {
    for (let i = 0; i < 5; i++) await auth.start(new Request(base + '/auth/start', { headers: { 'CF-Connecting-IP': '198.51.100.' + i } }), env, 1000);
    assert.equal((await auth.start(new Request(base + '/auth/start', { headers: { 'CF-Connecting-IP': '203.0.113.9' } }), env, 1000)).status, 302);
  } finally { db.close(); }
});

// Review r3 nit: the bearer session value must never be serialisable into a response.
test('session rows never serialise the bearer cookie value', async () => {
  const r = await authorize();
  try {
    const cookie = r.response.headers.get('Set-Cookie').split(';')[0];
    const session = await r.auth.session(new Request(base + '/api/profiles', { headers: { Cookie: cookie } }), r.env, 1200);
    const raw = cookie.split('=')[1];
    assert.equal(Object.keys(session).includes('raw'), false, 'raw must not be enumerable');
    assert.equal(JSON.stringify(session).includes(raw), false, 'serialising a session must not leak the cookie value');
    assert.equal(await r.auth.issueCsrf(session), await r.auth.csrfFor(raw), 'raw must still be readable for CSRF derivation');
  } finally { r.db.close(); }
});

test('a throwing provider fetch reports a sanitized cause instead of a bare code', async () => {
  const {auth}=await modules(); const db=localD1(schema); const env=makeEnv(db);
  try {
    const first=await auth.start(new Request(base+'/auth/start'),env,1000);
    const state=new URL(first.headers.get('Location')).searchParams.get('state');
    const cookie=first.headers.get('Set-Cookie').split(';')[0];
    const request=new Request(base+'/auth/callback?state='+state+'&code='+synthetic(),{headers:{Cookie:cookie}});
    const boom=new TypeError('Network connection lost.');
    await assert.rejects(()=>auth.callback(request,env,1100,async()=>{throw boom;}),(error)=>{
      assert.equal(error.code,'oauth-provider-unavailable');
      assert.equal(error.status,503);
      assert.ok(typeof error.detail==='string'&&error.detail.length>0,'detail must explain the fetch failure');
      assert.match(error.detail,/TypeError/i);
      assert.ok(!error.detail.includes(env.GITHUB_CLIENT_SECRET),'detail must never contain the client secret');
      assert.match(error.detail,/^[A-Za-z0-9 ._:\[\]-]+$/,'detail must stay printable');
      return true;
    });
  } finally {db.close();}
});

test('provider calls use a redirect mode the runtime supports, and a redirect is refused not followed', async () => {
  const {auth}=await modules(); const db=localD1(schema); const env=makeEnv(db);
  try {
    const first=await auth.start(new Request(base+'/auth/start'),env,1000);
    const state=new URL(first.headers.get('Location')).searchParams.get('state');
    const cookie=first.headers.get('Set-Cookie').split(';')[0];
    const seen=[];
    const fetchImpl=async (target,init) => {
      seen.push(init.redirect);
      // workerd rejects anything except follow/manual before any request is made.
      if(init.redirect!=='follow'&&init.redirect!=='manual')throw new TypeError('Invalid redirect value must be one of follow or manual');
      const u=new URL(target);
      if(u.pathname==='/login/oauth/access_token')return Response.json({access_token:synthetic(),scope:'',token_type:'bearer'});
      if(u.pathname==='/user')return Response.json({id:90114746,login:'synthetic-owner'});
      return new Response(null,{status:204});
    };
    const request=new Request(base+'/auth/callback?state='+state+'&code='+synthetic(),{headers:{Cookie:cookie}});
    const response=await auth.callback(request,env,1100,fetchImpl);
    assert.equal(response.status,302);
    assert.deepEqual(seen,['manual','manual','manual'],'every provider call must use a supported redirect mode');
  } finally {db.close();}

  const other=await modules(); const db2=localD1(schema); const env2=makeEnv(db2);
  try {
    const first=await other.auth.start(new Request(base+'/auth/start'),env2,1000);
    const state=new URL(first.headers.get('Location')).searchParams.get('state');
    const cookie=first.headers.get('Set-Cookie').split(';')[0];
    const redirecting=async()=>new Response(null,{status:302,headers:{Location:'https://evil.example/'}});
    const request=new Request(base+'/auth/callback?state='+state+'&code='+synthetic(),{headers:{Cookie:cookie}});
    await assert.rejects(()=>other.auth.callback(request,env2,1100,redirecting),(error)=>{
      assert.equal(error.code,'oauth-provider-redirect');
      assert.equal(db2.raw.prepare('SELECT count(*) AS n FROM sessions').get().n,0,'no session on a refused redirect');
      return true;
    });
  } finally {db2.close();}
});
