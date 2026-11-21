import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,randomUUID} from 'node:crypto';
import {localD1} from './helpers/d1-local.mjs';
import {digest,decrypt} from '../services/myfxbook/backend/crypto.mjs';
import {csrfFor} from '../services/myfxbook/backend/auth.mjs';
import worker from '../services/myfxbook/backend/worker.mjs';
import {renderPage,clientScript} from '../services/myfxbook/backend/ui.mjs';
import vm from 'node:vm';
const base='https://edgeos-myfxbook-staging.osamwonyi10.workers.dev';
const generated=()=>randomBytes(32).toString('base64url');
async function fixture(owner='90114746') {
 const db=localD1('services/myfxbook/backend/schema.sql'); const session=generated(); const csrf=await csrfFor(session);
 const env={ENVIRONMENT:'staging',APP_ORIGIN:base,OWNER_GITHUB_ID:'90114746',GITHUB_CLIENT_ID:'Ov23lic1ug6nD0i8lZzD',GITHUB_CLIENT_SECRET:generated(),EDGEOS_ROOT_KEY_V1:generated(),ACTIVE_KEY_VERSION:'v1',MYFXBOOK_DB:db};
 db.raw.prepare('INSERT INTO owners VALUES (?,?)').run(owner,Number(owner));
 db.raw.prepare('INSERT INTO sessions VALUES (?,?,?,?,?)').run(await digest(session),owner,Date.now()+600000,null,Date.now());
 const headers={Cookie:'__Host-edgeos_session='+session,Origin:base,'X-CSRF-Token':csrf,'Content-Type':'application/json'};
 return {db,env,headers};
}
// Only DOM/network boundaries are doubled; the shipped client and rendered HTML are real.
function clientHarness(sessionResponse) {
 const html=renderPage(true),requests=[];let expiry;
 const save={disabled:/<button[^>]*id="save"[^>]*\bdisabled\b/.test(html)};
 const fields={disabled:/<fieldset[^>]*\bdisabled\b/.test(html)};
 const form={elements:{label:{value:'Generated identity'},email:{value:randomUUID()+'@invalid.example'},password:{value:generated()}},addEventListener(type,listener){assert.equal(type,'submit');this.submit=()=>listener({preventDefault(){},currentTarget:this});},reset(){}};
 const nodes={connect:form,'credential-fields':fields,save,'form-status':{textContent:'',className:''},profiles:{replaceChildren(){},append(){}},logout:{}};
 vm.runInNewContext(clientScript,{
  document:{getElementById:id=>nodes[id],createElement:()=>({append(){}})},
  fetch:async(path,init)=>{requests.push({path,method:init.method});if(path==='/api/session')return await sessionResponse;if(init.method==='GET'&&path==='/api/profiles')return Response.json({profiles:[]});return Response.json({error:'csrf-required'},{status:403});},
  Date, setTimeout:callback=>{expiry=callback;}, clearTimeout(){}, location:{assign(){}},confirm:()=>false
 });
 return {form,save,fields,requests,message:nodes['form-status'],get hasExpiry(){return typeof expiry==='function';},expire:()=>expiry()};
}
const settled=()=>new Promise(resolve=>setImmediate(resolve));

test('credential form has a safe native POST fallback and initially disabled controls',()=>{
 const html=renderPage(true),form=html.match(/<form\b[^>]*>/)[0];
 assert.match(form,/\bmethod="post"/i);
 assert.match(form,/\baction="\/api\/profiles"/);
 assert.match(html,/<fieldset\b[^>]*\bdisabled\b/);
 assert.match(html,/<button[^>]*id="save"[^>]*\bdisabled\b/);
});
test('credential controls stay disabled until the submit handler and valid CSRF session are ready',async()=>{
 let initialize;const sessionResponse=new Promise(resolve=>{initialize=resolve;});const h=clientHarness(sessionResponse);
 assert.equal(typeof h.form.submit,'function');assert.equal(h.fields.disabled,true);assert.equal(h.save.disabled,true);
 await h.form.submit();assert.equal(h.requests.filter(r=>r.method==='POST').length,0);
 initialize(Response.json({csrf:generated(),expiresAt:Date.now()+600000}));await settled();
 assert.equal(h.fields.disabled,false);assert.equal(h.save.disabled,false);
});
test('failed or malformed session initialization never enables credential entry',async()=>{
 for(const response of [Response.json({error:'not-authorized'},{status:401}),Response.json({csrf:'',expiresAt:Date.now()+600000}),Response.json({csrf:generated(),expiresAt:Date.now()-1})]){
  const h=clientHarness(response);await settled();assert.equal(h.fields.disabled,true);assert.equal(h.save.disabled,true);await h.form.submit();assert.equal(h.requests.filter(r=>r.method==='POST').length,0);
 }
});
test('initialized credential entry locks and clears the password at session expiry',async()=>{
 const h=clientHarness(Response.json({csrf:generated(),expiresAt:Date.now()+600000}));await settled();
 assert.equal(h.hasExpiry,true,'session expiry must lock credential entry');h.expire();assert.equal(h.fields.disabled,true);assert.equal(h.save.disabled,true);assert.equal(h.form.elements.password.value,'');await h.form.submit();assert.equal(h.requests.filter(r=>r.method==='POST').length,0);
});
test('native credential POST without JavaScript is denied without reading or echoing its body',async()=>{
 const r=await fixture();try{
  const headers={Cookie:r.headers.Cookie,Origin:base,'Content-Type':'application/x-www-form-urlencoded'};
  const body=new URLSearchParams({email:randomUUID()+'@invalid.example',password:generated()});
  const request=new Request(base+'/api/profiles',{method:'POST',headers,body});const response=await worker.fetch(request,r.env);
  assert.equal(response.status,403);assert.equal(request.bodyUsed,false);assert.deepEqual(await response.json(),{error:'csrf-required'});assert.equal(r.db.raw.prepare('SELECT count(*) AS n FROM credentials').get().n,0);
 }finally{r.db.close();}
});
test('public staging page is a login entry, never a credential form', async()=>{
 const r=await fixture();try{const response=await worker.fetch(new Request(base+'/'),r.env);assert.equal(response.status,200);assert.match(await response.text(),/Sign in with GitHub/);}finally{r.db.close();}
});
test('owner can store only encrypted credentials and disconnect them',async()=>{
 const r=await fixture();const credentials={label:'Generated staging identity',email:randomUUID()+'@invalid.example',password:generated()};
 try {
  const response=await worker.fetch(new Request(base+'/api/profiles',{method:'POST',headers:r.headers,body:JSON.stringify(credentials)}),r.env);
  assert.equal(response.status,201);const result=await response.json();assert.equal(result.profile.status,'pending');
  const row=r.db.raw.prepare('SELECT * FROM credentials').get();assert.ok(!row.envelope.includes(credentials.password));assert.ok(!row.envelope.includes(credentials.email));
  const clear=await decrypt(r.env,'credential:90114746:'+result.profile.id,JSON.parse(row.envelope));assert.deepEqual(clear,{email:credentials.email,password:credentials.password});
  const list=await worker.fetch(new Request(base+'/api/profiles',{headers:r.headers}),r.env);const listed=await list.json();assert.equal(listed.profiles.length,1);assert.ok(!JSON.stringify(listed).includes(credentials.email));
  const disconnected=await worker.fetch(new Request(base+'/api/profiles/'+result.profile.id+'/disconnect',{method:'POST',headers:r.headers}),r.env);
  assert.equal(disconnected.status,200);assert.equal(r.db.raw.prepare('SELECT count(*) AS n FROM credentials').get().n,0);assert.equal(r.db.raw.prepare('SELECT status FROM profiles').get().status,'disconnected');
 }finally{r.db.close();}
});
test('concurrent credential inserts cannot exceed eight profiles or leave partial records',async()=>{
 const r=await fixture();try{
  for(let i=0;i<7;i++)r.db.raw.prepare('INSERT INTO profiles(owner_id,id,label,status,created_at) VALUES (?,?,?, ?,?)').run('90114746',randomUUID(),'Existing identity','pending',i);
  let arrived=0,release;const both=new Promise(resolve=>{release=resolve;});
  r.env.MYFXBOOK_DB={prepare:r.db.prepare,batch:async statements=>{if(++arrived===2)release();await both;return r.db.batch(statements);}};
  const create=()=>worker.fetch(new Request(base+'/api/profiles',{method:'POST',headers:r.headers,body:JSON.stringify({label:'Generated concurrent identity',email:randomUUID()+'@invalid.example',password:generated()})}),r.env);
  const responses=await Promise.all([create(),create()]);
  assert.deepEqual(responses.map(r=>r.status).sort(),[201,429]);
  assert.deepEqual(await responses.find(r=>r.status===429).json(),{error:'initial-profile-limit'});
  assert.equal(r.db.raw.prepare('SELECT count(*) AS n FROM profiles').get().n,8);
  assert.equal(r.db.raw.prepare('SELECT count(*) AS n FROM credentials').get().n,1);
  assert.equal(r.db.raw.prepare("SELECT count(*) AS n FROM audit_events WHERE action='credential-stored'").get().n,1);
 }finally{r.db.close();}
});
test('database profile cap is owner-scoped and rejects owner moves past capacity',()=>{
 const db=localD1('services/myfxbook/backend/schema.sql');try{
  db.raw.exec("INSERT INTO owners VALUES ('a',1); INSERT INTO owners VALUES ('b',2)");
  for(const owner of ['a','b'])for(let i=0;i<8;i++)db.raw.prepare('INSERT INTO profiles(owner_id,id,label,status,created_at) VALUES (?,?,?,?,?)').run(owner,owner+'-'+i,'Identity','pending',i);
  assert.throws(()=>db.raw.prepare('INSERT INTO profiles(owner_id,id,label,status,created_at) VALUES (?,?,?,?,?)').run('a','overflow','Identity','pending',10),/initial-profile-limit/);
  assert.throws(()=>db.raw.prepare('UPDATE profiles SET owner_id=? WHERE owner_id=? AND id=?').run('a','b','b-0'),/initial-profile-limit/);
  assert.equal(db.raw.prepare('SELECT count(*) AS n FROM profiles').get().n,16);
 }finally{db.close();}
});
test('non-owner and wrong-origin credential requests cannot parse/store secrets',async()=>{
 for(const owner of ['90114747','90114746']) {
  const r=await fixture(owner);const headers=owner==='90114746'?{...r.headers,Origin:'https://unapproved.invalid'}:r.headers;
  try {const request=new Request(base+'/api/profiles',{method:'POST',headers});request.json=()=>{throw Error('unauthorized body read');};const response=await worker.fetch(request,r.env);assert.ok([401,403].includes(response.status));assert.equal(r.db.raw.prepare('SELECT count(*) AS n FROM credentials').get().n,0);}finally{r.db.close();}
 }
});
test('SQL execution failure returns unavailable headers, never false measured zero rows',async()=>{
 const r=await fixture();try{
  r.env.MYFXBOOK_DB={prepare:()=>({bind(){return this;},async all(){throw Error('synthetic SQL failure');}})};
  const response=await worker.fetch(new Request(base+'/',{headers:r.headers}),r.env);
  assert.equal(response.status,503);assert.equal(response.headers.get('X-EdgeOS-D1-Queries'),'1');
  assert.equal(response.headers.get('X-EdgeOS-D1-Rows-Read'),'unmeasured');assert.equal(response.headers.get('X-EdgeOS-D1-Rows-Written'),'unmeasured');assert.deepEqual(await response.json(),{error:'service-unavailable'});
 }finally{r.db.close();}
});
test('mutations require CSRF, JSON and a bounded body; no trading routes',async()=>{
 const r=await fixture();try{
  for(const [headers,body,status] of [[{...r.headers,'X-CSRF-Token':''},'{}',403],[{...r.headers,'Content-Type':'text/plain'},'{}',415],[r.headers,' '.repeat(9000),413]]){
   const response=await worker.fetch(new Request(base+'/api/profiles',{method:'POST',headers,body}),r.env);assert.equal(response.status,status);
  }
  const denied=await worker.fetch(new Request(base+'/api/orders/close',{method:'POST',headers:r.headers}),r.env);assert.equal(denied.status,404);
 }finally{r.db.close();}
});

// Review r2 F3: disconnected rows are tombstones and must not consume the live cap.
// Asserted at the database layer because the HTTP path also has a 5/min entry limit.
test('disconnected profiles release capacity instead of exhausting it forever', async () => {
  const db = localD1('services/myfxbook/backend/schema.sql');
  const owner = '90114746';
  try {
    db.raw.prepare('INSERT INTO owners VALUES (?,?)').run(owner, Number(owner));
    for (let i = 0; i < 8; i++) {
      db.raw.prepare("INSERT INTO profiles(owner_id,id,label,status,created_at) VALUES (?,?,?,'disconnected',1)").run(owner, 'tombstone-' + i, 'identity ' + i);
    }
    assert.equal(db.raw.prepare("SELECT count(*) AS n FROM profiles WHERE owner_id=? AND status<>'disconnected'").get(owner).n, 0);
    db.raw.prepare("INSERT INTO profiles(owner_id,id,label,status,created_at) VALUES (?,?,?,'pending',1)").run(owner, 'live-1', 'live identity');
    assert.equal(db.raw.prepare("SELECT count(*) AS n FROM profiles WHERE owner_id=? AND status<>'disconnected'").get(owner).n, 1);
    for (let i = 2; i <= 8; i++) {
      db.raw.prepare("INSERT INTO profiles(owner_id,id,label,status,created_at) VALUES (?,?,?,'pending',1)").run(owner, 'live-' + i, 'live ' + i);
    }
    assert.throws(() => db.raw.prepare("INSERT INTO profiles(owner_id,id,label,status,created_at) VALUES (?,?,?,'pending',1)").run(owner, 'live-9', 'live 9'), /initial-profile-limit/,
      'eight live profiles must still be the hard cap');
  } finally { db.close(); }
});

// Review r3 F3-a: a disconnected tombstone must not be revived past the live cap
// once the verification flow starts writing status transitions.
test('reviving a disconnected profile cannot exceed the live cap', async () => {
  const db = localD1('services/myfxbook/backend/schema.sql');
  const owner = '90114746';
  try {
    db.raw.prepare('INSERT INTO owners VALUES (?,?)').run(owner, Number(owner));
    for (let i = 0; i < 8; i++) db.raw.prepare("INSERT INTO profiles(owner_id,id,label,status,created_at) VALUES (?,?,?,'pending',1)").run(owner, 'live-' + i, 'live ' + i);
    db.raw.prepare("INSERT INTO profiles(owner_id,id,label,status,created_at) VALUES (?,?,?,'disconnected',1)").run(owner, 'tomb', 'tomb');
    assert.throws(() => db.raw.prepare("UPDATE profiles SET status='pending' WHERE owner_id=? AND id='tomb'").run(owner), /initial-profile-limit/,
      'reviving a tombstone must not push live profiles past the cap');
    db.raw.prepare("UPDATE profiles SET status='disconnected' WHERE owner_id=? AND id='live-0'").run(owner);
    db.raw.prepare("UPDATE profiles SET status='pending' WHERE owner_id=? AND id='tomb'").run(owner);
    assert.equal(db.raw.prepare("SELECT count(*) AS n FROM profiles WHERE owner_id=? AND status<>'disconnected'").get(owner).n, 8);
  } finally { db.close(); }
});

test('the probe result renders as wrapped, structured rows rather than one unwrapped blob', () => {
  const html = renderPage(true);
  // A <pre> forces a single unwrapped line; the result container must be a div.
  assert.ok(!/<pre[^>]*id="probe-result"/.test(html), 'probe result must not be a pre element');
  assert.match(html, /<div id="probe-result"[^>]*>/);
  // Long provider strings must be able to wrap inside the card grid.
  assert.match(html, /#probe-result\{overflow-wrap:anywhere\}/);
  assert.match(html, /\.probe-grid\{display:grid;[^}]*grid-template-columns/);
  assert.match(html, /\.kv \.v\{[^}]*overflow-wrap:anywhere/);
  // The renderer builds labelled rows and one card per examined account.
  assert.match(clientScript, /function renderAccounts\(/);
  assert.match(clientScript, /className='probe-card'/);
  assert.match(clientScript, /\['Balance',account\.balance\]/);
  assert.match(clientScript, /\['Drawdown %',account\.drawdown\]/);
  assert.match(clientScript, /not reported/, 'missing values must read as not reported, not blank');
  // Two-step flow: the account list is cheap, the deep read is scoped to a selection.
  assert.ok(clientScript.includes("api('/api/provider/accounts','POST')"), 'the list step must call the accounts route');
  assert.ok(clientScript.includes("api('/api/provider/probe','POST',{accountId:account.id})"), 'the probe step must send the selected account id');
  assert.match(clientScript, /Last provider update '/, 'a stale account must state its age plainly');
  assert.match(clientScript, /dormant rather than failed/, 'dormancy must not be framed as a failure');
  assert.ok(clientScript.includes('data-cooldown'), 'a provider throttle must pause probing behind a countdown');
  // Account identity stays masked in the DOM rendering path.
  assert.match(clientScript, /account\.accountIdMasked/);
  assert.ok(!/formatProbe/.test(clientScript), 'the old single-blob formatter must not survive');
});
