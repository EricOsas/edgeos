import { token, digest, encrypt, decrypt, keyReady, equal } from './crypto.mjs';

export class AuthError extends Error { constructor(code,status=401,detail){super(code);this.code=code;this.status=status;if(detail)this.detail=detail;} }
// A thrown fetch means the runtime never got an HTTP response, which the bare
// 'oauth-provider-unavailable' code cannot distinguish from a slow timeout or a
// blocked egress route. Classify the cause for the operator without ever echoing
// the client secret or a raw provider payload.
function diagnose(cause,env) {
  const name=String(cause?.name||'Error').replace(/[^A-Za-z]/g,'').slice(0,24)||'Error';
  let message=String(cause?.message??cause?.cause?.message??'').replace(/\s+/g,' ').trim();
  const secret=env?.GITHUB_CLIENT_SECRET; if(secret)message=message.split(secret).join('[redacted]');
  const detail=(name+': '+message).replace(/[^A-Za-z0-9 ._:\[\]-]/g,'').trim().slice(0,96);
  return detail||name;
}
const STATE_COOKIE='__Host-edgeos_state';
const SESSION_COOKIE='__Host-edgeos_session';
const DURATION=10*60*1000;
export function ready(env) {
  return env.ENVIRONMENT==='staging' && env.APP_ORIGIN==='https://edgeos-myfxbook-staging.osamwonyi10.workers.dev' && env.OWNER_GITHUB_ID==='90114746' && env.GITHUB_CLIENT_ID==='Ov23lic1ug6nD0i8lZzD' && Boolean(env.GITHUB_CLIENT_SECRET) && Boolean(env.MYFXBOOK_DB) && keyReady(env);
}
function configured(env) { if(!ready(env))throw new AuthError('auth-not-configured',503); }
function cookie(request,name) {
  const matches=(request.headers.get('Cookie')||'').split(';').map(s=>s.trim()).filter(s=>s.startsWith(name+'='));
  if(matches.length!==1)return '';
  const value=matches[0].slice(name.length+1);return /^[A-Za-z0-9_-]{43}$/.test(value)?value:'';
}
export function clearSessionCookie() {return SESSION_COOKIE+'=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0';}
function redirect(url,cookieValue) {return new Response(null,{status:302,headers:{Location:url,'Set-Cookie':cookieValue,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});}
export async function limit(env,key,now,max=5,windowMs=DURATION) {
  // An already exhausted window is read-only. The guarded upsert also covers races.
  const prior=await env.MYFXBOOK_DB.prepare('SELECT hits,until FROM rate_limits WHERE key=?').bind(key).first();
  if(prior&&prior.until>now&&prior.hits>=max)throw new AuthError('rate-limit',429);
  await env.MYFXBOOK_DB.prepare('DELETE FROM rate_limits WHERE key IN (SELECT key FROM rate_limits WHERE until<=? ORDER BY until LIMIT 16)').bind(now).run();
  const result=await env.MYFXBOOK_DB.prepare('INSERT INTO rate_limits(key,hits,until) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET hits=CASE WHEN rate_limits.until<=? THEN 1 ELSE rate_limits.hits+1 END, until=CASE WHEN rate_limits.until<=? THEN excluded.until ELSE rate_limits.until END WHERE rate_limits.until<=? OR rate_limits.hits<? RETURNING hits').bind(key,now+windowMs,now,now,now,max).first();
  if(!result)throw new AuthError('rate-limit',429);
}
export async function start(request,env,now=Date.now()) {
  configured(env);
  // Staging is single-owner: one global budget, not a writable row for every caller IP.
  await limit(env,'oauth:start',now,30);
  await env.MYFXBOOK_DB.batch([
    env.MYFXBOOK_DB.prepare('DELETE FROM oauth_states WHERE state_hash IN (SELECT state_hash FROM oauth_states WHERE expires_at<=? ORDER BY expires_at LIMIT 16)').bind(now),
    env.MYFXBOOK_DB.prepare('DELETE FROM sessions WHERE token_hash IN (SELECT token_hash FROM sessions WHERE expires_at<=? ORDER BY expires_at LIMIT 16)').bind(now)
  ]);
  const state=token(), browser=token(), verifier=token();
  const stateHash=await digest(state);
  const envelope=await encrypt(env,'oauth:'+stateHash,{verifier});
  await env.MYFXBOOK_DB.prepare('INSERT INTO oauth_states(state_hash,cookie_hash,verifier_envelope,expires_at) VALUES (?,?,?,?)').bind(stateHash,await digest(browser),JSON.stringify(envelope),now+DURATION).run();
  const url=new URL('https://github.com/login/oauth/authorize');
  for(const [k,v]of Object.entries({client_id:env.GITHUB_CLIENT_ID,redirect_uri:env.APP_ORIGIN+'/auth/callback',scope:'',state,code_challenge:await digest(verifier),code_challenge_method:'S256'}))url.searchParams.set(k,v);
  return redirect(url.toString(),STATE_COOKIE+'='+browser+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600');
}
const PROVIDER_TIMEOUT_MS=20000;
// workerd implements only 'follow' and 'manual'. Passing 'error' throws
// "Invalid redirect value" before any request leaves the Worker, so the intent
// (never silently follow a provider redirect) is kept by requesting 'manual'
// and rejecting a redirect response explicitly below.
// The signal must be created per call: workerd forbids timers in global scope.
const providerInit=(init)=>({...init,redirect:'manual',signal:AbortSignal.timeout(PROVIDER_TIMEOUT_MS)});
async function jsonCall(fetchImpl,url,init,env) {
  let r;try {r=await fetchImpl(url,providerInit(init));}catch(cause){throw new AuthError('oauth-provider-unavailable',503,diagnose(cause,env));}
  if(r.type==='opaqueredirect'||r.status===0||(r.status>=300&&r.status<400))throw new AuthError('oauth-provider-redirect',503);
  if(!r.ok)throw new AuthError('oauth-provider-rejected',503);
  const reader=r.body?.getReader();if(!reader)throw new AuthError('oauth-invalid-response',503);
  let length=0;const chunks=[];
  try {for(;;){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>16384){await reader.cancel();throw new AuthError('oauth-response-too-large',503);}chunks.push(value);}}
  finally {reader.releaseLock();}
  const bytes=new Uint8Array(length);let at=0;for(const chunk of chunks){bytes.set(chunk,at);at+=chunk.length;}
  try{return JSON.parse(new TextDecoder().decode(bytes));}catch{throw new AuthError('oauth-invalid-response',503);}
}
export async function callback(request,env,now=Date.now(),fetchImpl=globalThis.fetch) {
  configured(env);const url=new URL(request.url);
  if(url.origin!==env.APP_ORIGIN||url.pathname!=='/auth/callback')throw new AuthError('invalid-callback',400);
  const states=url.searchParams.getAll('state'),codes=url.searchParams.getAll('code');
  const browser=cookie(request,STATE_COOKIE);
  if(states.length!==1||codes.length!==1||!/^[A-Za-z0-9_-]{43}$/.test(states[0])||!codes[0]||codes[0].length>512||!browser)throw new AuthError('invalid-state',400);
  const stateHash=await digest(states[0]);
  const stored=await env.MYFXBOOK_DB.prepare('DELETE FROM oauth_states WHERE state_hash=? AND cookie_hash=? AND expires_at>? RETURNING verifier_envelope').bind(stateHash,await digest(browser),now).first();
  if(!stored)throw new AuthError('invalid-state',400);
  const {verifier}=await decrypt(env,'oauth:'+stateHash,JSON.parse(stored.verifier_envelope));
  const access=await jsonCall(fetchImpl,'https://github.com/login/oauth/access_token',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({client_id:env.GITHUB_CLIENT_ID,client_secret:env.GITHUB_CLIENT_SECRET,code:codes[0],redirect_uri:env.APP_ORIGIN+'/auth/callback',code_verifier:verifier})},env);
  let identity;
  if(typeof access.access_token!=='string'||!access.access_token)throw new AuthError('oauth-token-missing',503);
  try {
    if(access.scope!==''||access.token_type?.toLowerCase()!=='bearer')throw new AuthError('oauth-scope-rejected',403);
    identity=await jsonCall(fetchImpl,'https://api.github.com/user',{headers:{Authorization:'Bearer '+access.access_token,Accept:'application/vnd.github+json','User-Agent':'EdgeOS-Myfxbook-Staging'}},env);
    if(String(identity.id)!==env.OWNER_GITHUB_ID)throw new AuthError('owner-required',403);
  } finally {
    let revoked;try{revoked=await fetchImpl('https://api.github.com/applications/'+env.GITHUB_CLIENT_ID+'/token',{method:'DELETE',...providerInit({}),headers:{Authorization:'Basic '+btoa(env.GITHUB_CLIENT_ID+':'+env.GITHUB_CLIENT_SECRET),Accept:'application/vnd.github+json','Content-Type':'application/json','User-Agent':'EdgeOS-Myfxbook-Staging'},body:JSON.stringify({access_token:access.access_token})});}catch{throw new AuthError('oauth-revocation-unconfirmed',503);}
    access.access_token='';if(revoked.status!==204)throw new AuthError('oauth-revocation-unconfirmed',503);
  }
  const applicationToken=token();
  await env.MYFXBOOK_DB.batch([
    env.MYFXBOOK_DB.prepare('INSERT INTO owners(id,github_id) VALUES (?,?) ON CONFLICT(id) DO NOTHING').bind(env.OWNER_GITHUB_ID,Number(env.OWNER_GITHUB_ID)),
    env.MYFXBOOK_DB.prepare("INSERT INTO oauth_identities(owner_id,provider,subject,login) VALUES (?,'github',?,?) ON CONFLICT(owner_id,provider) DO UPDATE SET login=excluded.login").bind(env.OWNER_GITHUB_ID,env.OWNER_GITHUB_ID,String(identity.login).slice(0,100)),
    env.MYFXBOOK_DB.prepare('INSERT INTO sessions(token_hash,owner_id,expires_at,csrf_hash,created_at) VALUES (?,?,?,NULL,?)').bind(await digest(applicationToken),env.OWNER_GITHUB_ID,now+DURATION,now)
  ]);
  const response=redirect(env.APP_ORIGIN+'/',SESSION_COOKIE+'='+applicationToken+'; Path=/; HttpOnly; Secure; SameSite=Lax');
  response.headers.append('Set-Cookie',STATE_COOKIE+'=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
  return response;
}
export async function session(request,env,now=Date.now()) {
  if(!ready(env))throw new AuthError('not-authorized');
  if(request.headers.get('Origin')&&request.headers.get('Origin')!==env.APP_ORIGIN)throw new AuthError('origin-not-allowed',403);
  const value=cookie(request,SESSION_COOKIE);if(!value)throw new AuthError('not-authorized');
  const row=await env.MYFXBOOK_DB.prepare('SELECT token_hash,owner_id,expires_at,csrf_hash FROM sessions WHERE token_hash=? AND owner_id=? AND expires_at>?').bind(await digest(value),env.OWNER_GITHUB_ID,now).first();
  if(!row)throw new AuthError('not-authorized');
  // The cookie value is kept non-enumerable so no caller can accidentally serialise
  // the bearer secret into a response body, while CSRF derivation can still use it.
  const session={...row};Object.defineProperty(session,'raw',{value,enumerable:false});
  return session;
}
// CSRF is derived from the session cookie, so it is stable for the whole session,
// costs no write to re-read, and cannot be produced by anyone who does not already
// hold the cookie. A second tab therefore cannot invalidate a form in the first.
export async function csrfFor(value) { return digest('edgeos-csrf:'+value); }
export async function issueCsrf(s) { return csrfFor(s.raw); }
export async function authorizeMutation(request,env,now=Date.now()) {
  if(request.headers.get('Origin')!==env.APP_ORIGIN)throw new AuthError('origin-not-allowed',403);
  const s=await session(request,env,now);const csrf=request.headers.get('X-CSRF-Token');
  if(!csrf||!equal(csrf,await csrfFor(s.raw)))throw new AuthError('csrf-required',403);
  return s;
}
