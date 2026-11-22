import * as auth from './auth.mjs';
import { encrypt, decrypt } from './crypto.mjs';
import { createClient, probe } from './provider-client.mjs';
import { runSync, SYNC_CRON, SYNC_INTERVAL_MINUTES } from './sync.mjs';
import { renderPage, clientScript } from './ui.mjs';
import { track } from './usage.mjs';

const HEADERS={
  'Cache-Control':'no-store',
  'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  'Referrer-Policy':'no-referrer',
  'X-Content-Type-Options':'nosniff',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=()'
};
function reply(body,status=200,type='application/json; charset=utf-8') {
  return new Response(type.startsWith('application/json')?JSON.stringify(body):body,{status,headers:{...HEADERS,'Content-Type':type}});
}
async function jsonBody(request) {
  if(!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type')||''))throw new auth.AuthError('json-required',415);
  const reader=request.body?.getReader();if(!reader)throw new auth.AuthError('invalid-input',400);
  let size=0;const chunks=[];
  try {for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();throw new auth.AuthError('request-too-large',413);}chunks.push(value);}}
  finally {reader.releaseLock();}
  const bytes=new Uint8Array(size);let at=0;for(const chunk of chunks){bytes.set(chunk,at);at+=chunk.length;}
  let value;try{value=JSON.parse(new TextDecoder().decode(bytes));}catch{throw new auth.AuthError('invalid-input',400);}
  if(!value||typeof value!=='object'||Array.isArray(value))throw new auth.AuthError('invalid-input',400);return value;
}
function identityInput(body) {
  if(typeof body.label!=='string'||!body.label.trim()||body.label.trim().length>80||typeof body.email!=='string'||body.email.length>254||!/^\S+@\S+\.\S+$/.test(body.email)||typeof body.password!=='string'||!body.password||body.password.length>1024)throw new auth.AuthError('invalid-credential-entry',400);
  return {label:body.label.trim(),email:body.email.trim(),password:body.password};
}
// Returns a prepared statement, not a promise, so it composes into batch() with the
// mutation it audits. A standalone caller must call .run() itself.
const audit=(env,owner,action,target,now)=>env.MYFXBOOK_DB.prepare('INSERT INTO audit_events(id,owner_id,action,target,at) VALUES (?,?,?,?,?)').bind(crypto.randomUUID(),owner,action,target,now);

async function handle(request,env,now) {
    if(env.ENVIRONMENT!=='staging'||!env.MYFXBOOK_DB)return reply({error:'staging-not-configured'},503);
    const url=new URL(request.url),path=url.pathname;
    try {
      if(request.headers.get('Origin')&&request.headers.get('Origin')!==env.APP_ORIGIN)throw new auth.AuthError('origin-not-allowed',403);
      if(request.method==='GET'&&path==='/health')return reply({environment:'staging',readOnly:true,configured:false});
      if(request.method==='GET'&&path==='/auth/start')return await auth.start(request,env,now);
      if(request.method==='GET'&&path==='/auth/callback')return await auth.callback(request,env,now);
      if(request.method==='GET'&&path==='/ui.js')return reply(clientScript,200,'application/javascript; charset=utf-8');
      if(request.method==='GET'&&path==='/') {
        let authenticated=false;try{await auth.session(request,env,now);authenticated=true;}catch(error){if(!(error instanceof auth.AuthError))throw error;}
        return reply(renderPage(authenticated),200,'text/html; charset=utf-8');
      }
      if(!auth.ready(env))throw new auth.AuthError('not-authorized');
      if(request.headers.get('Sec-Fetch-Site')==='cross-site')throw new auth.AuthError('origin-not-allowed',403);
      const s=request.method==='GET'?await auth.session(request,env,now):await auth.authorizeMutation(request,env,now);
      if(request.method==='GET'&&path==='/api/session')return reply({ownerId:s.owner_id,csrf:await auth.issueCsrf(s,env,now),expiresAt:s.expires_at});
      if(request.method==='GET'&&path==='/api/profiles') {
        const result=await env.MYFXBOOK_DB.prepare('SELECT id,label,status FROM profiles WHERE owner_id=? ORDER BY created_at,id').bind(s.owner_id).all();return reply({profiles:result.results});
      }
      if(request.method==='POST'&&path==='/api/profiles') {
        await auth.limit(env,'credential-entry:'+s.owner_id,now,5,60000);
        const input=identityInput(await jsonBody(request));
        const id=crypto.randomUUID();const envelope=await encrypt(env,'credential:'+s.owner_id+':'+id,{email:input.email,password:input.password});input.password='';
        try {await env.MYFXBOOK_DB.batch([
          env.MYFXBOOK_DB.prepare("INSERT INTO profiles(owner_id,id,label,status,created_at) VALUES (?,?,?,'pending',?)").bind(s.owner_id,id,input.label,now),
          env.MYFXBOOK_DB.prepare('INSERT INTO credentials(owner_id,profile_id,envelope,updated_at) VALUES (?,?,?,?)').bind(s.owner_id,id,JSON.stringify(envelope),now),
          audit(env,s.owner_id,'credential-stored',id,now)
        ]);}catch(error){if(error.message?.includes('initial-profile-limit'))throw new auth.AuthError('initial-profile-limit',429);throw error;}
        return reply({profile:{id,label:input.label,status:'pending'}},201);
      }
      // Listing every account costs one provider call; only the deep read is scoped to a
      // selected account, so the owner never pays for eight accounts they did not choose.
      if(request.method==='POST'&&(path==='/api/provider/accounts'||path==='/api/provider/probe')) {
        await auth.limit(env,'provider:'+s.owner_id,now,6,60000);
        const profile=await env.MYFXBOOK_DB.prepare("SELECT id,label FROM profiles WHERE owner_id=? AND status<>'disconnected' ORDER BY created_at,id LIMIT 1").bind(s.owner_id).first();
        if(!profile)throw new auth.AuthError('credential-missing',409);
        const stored=await env.MYFXBOOK_DB.prepare('SELECT envelope FROM credentials WHERE owner_id=? AND profile_id=?').bind(s.owner_id,profile.id).first();
        if(!stored)throw new auth.AuthError('credential-missing',409);
        let credentials;
        try{credentials=await decrypt(env,'credential:'+s.owner_id+':'+profile.id,JSON.parse(stored.envelope));}
        catch{throw new auth.AuthError('credential-unavailable',409);}
        if(!credentials||typeof credentials.email!=='string'||typeof credentials.password!=='string'||!credentials.email||!credentials.password)throw new auth.AuthError('credential-unavailable',409);
        let accountId=null;
        if(path==='/api/provider/probe') {
          const body=await jsonBody(request).catch(()=>null);
          if(body&&typeof body.accountId==='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(body.accountId))accountId=body.accountId;
        }
        // The provider session is created, used and revoked inside this one invocation:
        // Myfxbook sessions are IP-bound and cannot be reused across Worker requests.
        const client=createClient({fetchImpl:env.PROVIDER_FETCH||globalThis.fetch});
        let summary;
        try{summary=await probe(client,{email:credentials.email,password:credentials.password,accountId});}
        catch(error){
          const code=error?.code||'provider-failure';
          await audit(env,s.owner_id,'provider-probe-failed',JSON.stringify({profileId:profile.id,mode:accountId?'account':'list',accountId,code}).slice(0,900),now).run();
          throw new auth.AuthError(code,error?.status||502,error?.detail);
        }
        finally{credentials.email='';credentials.password='';}
        // Only counts, codes and flags are persisted; names and figures stay in the response.
        const safe={profileId:profile.id,mode:summary.mode,accountId:summary.selectedAccountId,accounts:summary.accounts.count,examined:summary.accounts.examined,historyCoverage:summary.historyCoverage,historyComplete:summary.historyComplete,steps:summary.steps.map(step=>step.step+':'+(step.ok?'ok':step.code||'failed')),providerCalls:summary.providerCalls,totalMs:summary.totalMs};
        await audit(env,s.owner_id,'provider-probe',JSON.stringify(safe).slice(0,900),now).run();
        return reply({probe:safe,details:summary.accounts.details,accounts:summary.accountsDetail});
      }
      // Owner-triggered verification sync. The cadence lives in sync.mjs and stays
      // unarmed: this configuration declares no trigger, so this route is how a sync is
      // observed during Gate 7. Six hours is the intended production shape.
      if(request.method==='POST'&&path==='/api/sync') {
        await auth.limit(env,'sync:'+s.owner_id,now,2,600000);
        const profile=await env.MYFXBOOK_DB.prepare("SELECT id,label FROM profiles WHERE owner_id=? AND status<>'disconnected' ORDER BY created_at,id LIMIT 1").bind(s.owner_id).first();
        if(!profile)throw new auth.AuthError('credential-missing',409);
        const stored=await env.MYFXBOOK_DB.prepare('SELECT envelope FROM credentials WHERE owner_id=? AND profile_id=?').bind(s.owner_id,profile.id).first();
        if(!stored)throw new auth.AuthError('credential-missing',409);
        let credentials;
        try{credentials=await decrypt(env,'credential:'+s.owner_id+':'+profile.id,JSON.parse(stored.envelope));}
        catch{throw new auth.AuthError('credential-unavailable',409);}
        if(!credentials||typeof credentials.email!=='string'||typeof credentials.password!=='string'||!credentials.email||!credentials.password)throw new auth.AuthError('credential-unavailable',409);
        // One tracker covers the whole request. env.MYFXBOOK_DB is already that tracker's
        // adapter, so the authentication, rate-limit, profile and credential statements
        // this request has executed are visible here, and the sync's statements join the
        // same running total instead of a fresh allowance of their own.
        const spentBeforeSync=env.usage?env.usage.snapshot().queries:0;
        let telemetry;
        try{telemetry=await runSync(env.MYFXBOOK_DB,{ownerId:s.owner_id,profileId:profile.id,email:credentials.email,password:credentials.password,now,budget:Math.max(0,40-spentBeforeSync),overhead:0});}
        finally{credentials.email='';credentials.password='';}
        const measuredSync=env.usage?env.usage.snapshot():{queries:null,rowsRead:null,rowsWritten:null};
        telemetry.requestAccounting={spentBeforeSync,statementsMeasuredByAdapter:measuredSync.queries,rowsRead:measuredSync.rowsRead,rowsWritten:measuredSync.rowsWritten};
        if(telemetry.error==='provider-rate-limited')throw new auth.AuthError('provider-rate-limited',429);
        return reply({sync:telemetry});
      }
      if(request.method==='GET'&&path==='/api/sync/status') {
        const states=await env.MYFXBOOK_DB.prepare('SELECT provider_account_id,watermark_date,last_success_at,last_outcome,deep_swept_at,deferred FROM sync_state WHERE owner_id=? ORDER BY provider_account_id').bind(s.owner_id).all();
        const runs=await env.MYFXBOOK_DB.prepare('SELECT id,provider_account_id,started_at,finished_at,outcome,statements,deferred FROM sync_runs WHERE owner_id=? ORDER BY started_at DESC LIMIT 10').bind(s.owner_id).all();
        return reply({schedule:{cron:SYNC_CRON,intervalMinutes:SYNC_INTERVAL_MINUTES,armed:false},accounts:states.results??[],runs:runs.results??[]});
      }
      const disconnected=path.match(/^\/api\/profiles\/([a-f0-9-]{36})\/disconnect$/);
      if(request.method==='POST'&&disconnected) {
        const id=disconnected[1];const profile=await env.MYFXBOOK_DB.prepare('SELECT id FROM profiles WHERE owner_id=? AND id=?').bind(s.owner_id,id).first();
        if(!profile)throw new auth.AuthError('profile-not-found',404);
        await env.MYFXBOOK_DB.batch([
          env.MYFXBOOK_DB.prepare('DELETE FROM credentials WHERE owner_id=? AND profile_id=?').bind(s.owner_id,id),
          env.MYFXBOOK_DB.prepare("UPDATE profiles SET status='disconnected' WHERE owner_id=? AND id=?").bind(s.owner_id,id),
          audit(env,s.owner_id,'credential-disconnected',id,now)
        ]);
        return reply({disconnected:true});
      }
      if(request.method==='POST'&&path==='/api/logout') {
        await env.MYFXBOOK_DB.prepare('DELETE FROM sessions WHERE token_hash=? AND owner_id=?').bind(s.token_hash,s.owner_id).run();
        const response=reply({signedOut:true});response.headers.set('Set-Cookie',auth.clearSessionCookie());return response;
      }
      return reply({error:'not-found'},404);
    }catch(error){
      const body={error:error instanceof auth.AuthError?error.code:'service-unavailable'};
      if(error instanceof auth.AuthError&&error.detail)body.detail=error.detail;
      // A provider throttle is temporary and self-clearing; say so in words the owner
      // can act on instead of making them decode a status code.
      if(body.error==='provider-rate-limited'){body.message='Myfxbook is throttling requests right now. Wait about a minute, then try again.';body.retryAfter=60;return reply(body,429);}
      return reply(body,error instanceof auth.AuthError?error.status:503);
    }
}

export default {
  fetch: async (request,env) => {
    if(!env.MYFXBOOK_DB)return handle(request,env,Date.now());
    const usage=track(env.MYFXBOOK_DB);
    // RAW_DB keeps the sync's own invocation budget authoritative: its batches are
    // counted by the sync, not charged twice against the request's statement counter.
    const response=await handle(request,{...env,MYFXBOOK_DB:usage.db,usage},Date.now());
    const measured=usage.snapshot();
    response.headers.set('X-EdgeOS-D1-Queries',String(measured.queries));
    response.headers.set('X-EdgeOS-D1-Rows-Read',measured.rowsRead===null?'unmeasured':String(measured.rowsRead));
    response.headers.set('X-EdgeOS-D1-Rows-Written',measured.rowsWritten===null?'unmeasured':String(measured.rowsWritten));
    return response;
  }
  // This entry point stays trigger-free and log-free, which an existing guard enforces.
  // The six-hour cadence is defined in sync.mjs (SYNC_CRON, SYNC_INTERVAL_MINUTES,
  // SYNC_ARMED=false) and /api/sync/status reports it as unarmed, so arming it remains a
  // separate, explicit decision rather than a sleeping handler nobody can observe.
};
