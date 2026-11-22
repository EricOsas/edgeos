export function renderPage(authenticated) {
  const content=authenticated ? `<section class="setting"><div><h2>Myfxbook identity</h2><p>Site credentials only. Never enter a broker password. Monitoring does not require EA source.</p></div><form id="connect" method="post" action="/api/profiles" autocomplete="off"><fieldset id="credential-fields" disabled><label for="label">Identity label</label><input id="label" name="label" maxlength="80" required><label for="email">Myfxbook site email</label><input id="email" name="email" type="email" autocomplete="off" maxlength="254" required><label for="password">Myfxbook site password</label><input id="password" name="password" type="password" autocomplete="off" maxlength="1024" required><p class="hint">Encrypted storage is not a verified connection. Provider testing follows after owner authentication is verified.</p><button id="save" type="submit" disabled>Store encrypted credentials</button></fieldset><p id="form-status" role="status" aria-live="polite">Credential entry is disabled while the owner session is checked.</p><noscript><p>JavaScript is required for secure credential entry. No credentials can be submitted without it.</p></noscript></form></section><section><h2>Linked identities</h2><div id="profiles"><p>Loading identity status…</p></div></section><section><h2>Provider connectivity</h2><p class="hint">Step 1 lists every account with one provider call. Step 2 probes only the account you select: details, open trades and orders, daily performance, gain and available history, then logout in a guaranteed cleanup path. History is the provider&rsquo;s latest 50 transactions and is never treated as a complete ledger.</p><button id="probe" type="button">Load accounts</button><div id="probe-result" aria-live="polite"></div></section><button id="logout" type="button">Sign out</button><script src="/ui.js" defer></script>` : `<section><h2>Owner authentication</h2><p>Sign in as the authorized GitHub owner before entering Myfxbook credentials.</p><a class="button" href="/auth/start">Sign in with GitHub</a></section>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>EdgeOS — Myfxbook staging</title><style>
:root{color-scheme:dark;--bg:#0b1016;--panel:#111923;--line:#3a4a5c;--text:#e7edf4;--muted:#cbd8e5;--accent:#50c6b1;--error:#e47b83}*{box-sizing:border-box}body{margin:0;min-height:100vh;background:var(--bg);color:var(--text);font:15px/1.62 ui-sans-serif,system-ui,-apple-system,Segoe UI,Arial}main{max-width:1040px;margin:auto;padding:24px}header{display:flex;align-items:baseline;justify-content:space-between;gap:16px;border-bottom:1px solid var(--line);padding-bottom:16px}.brand{font-weight:650;font-size:18px}h1{font-size:24px;line-height:1.3;margin:24px 0 8px}h2{font-size:17px;margin:0 0 8px}p{color:var(--muted);margin:8px 0 16px}.scope,.hint{font-size:13px}section{padding:24px 0;border-bottom:1px solid var(--line);margin-bottom:24px}.setting{display:grid;grid-template-columns:280px 1fr;gap:32px}fieldset{border:0;margin:0;padding:0;min-width:0}form{background:var(--panel);padding:20px;border:1px solid var(--line);border-radius:8px}label{display:block;font-size:14px;margin:0 0 8px}input{display:block;width:100%;min-height:44px;background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:6px;padding:10px 12px;margin-bottom:16px;font:inherit}button,.button{display:inline-flex;min-height:44px;align-items:center;justify-content:center;background:var(--panel);color:var(--text);border:1px solid var(--line);border-radius:6px;padding:8px 14px;font:inherit;text-decoration:none;cursor:pointer}button:hover,.button:hover{border-color:var(--accent)}button:disabled,input:disabled{cursor:not-allowed;color:var(--muted)}:focus-visible{outline:2px solid var(--accent);outline-offset:3px}.identity{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 0;border-bottom:1px solid var(--line)}.identity p{margin:4px 0;font-size:13px}.identity strong{overflow-wrap:anywhere}.error{color:var(--error)}.probe-head,.probe-card{border:1px solid var(--line);border-radius:8px;padding:16px;margin:16px 0 0;background:var(--panel)}.probe-card h3{font-size:15px;margin:0 0 4px;overflow-wrap:anywhere}.probe-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:0 20px;margin:8px 0 0}.kv{display:flex;justify-content:space-between;align-items:baseline;gap:12px;border-bottom:1px solid var(--line);padding:6px 0;min-width:0}.kv .k{color:var(--muted);font-size:13px;white-space:nowrap}.kv .v{font-variant-numeric:tabular-nums;text-align:right;overflow-wrap:anywhere;min-width:0}#probe-result{overflow-wrap:anywhere}@media(max-width:700px){main{padding:16px}.setting{grid-template-columns:1fr;gap:12px}header{align-items:start}form{padding:16px}.identity{align-items:start;flex-direction:column}h1{font-size:22px}}@media(prefers-color-scheme:light){:root{color-scheme:light;--bg:#f5f7fa;--panel:#ffffff;--line:#64748b;--text:#0f172a;--muted:#334155;--accent:#126e61;--error:#a1253e}}
</style></head><body><main><header><span class="brand">EdgeOS</span><span class="scope">Read-only · Myfxbook staging</span></header><h1>Integrations</h1><p>Dedicated Free staging. Automatic sync and account analytics are not enabled yet.</p>${content}</main></body></html>`;
}

export const clientScript=String.raw`'use strict';
let csrf='',expiresAt=0;
const message=document.getElementById('form-status');
const form=document.getElementById('connect'),fields=document.getElementById('credential-fields'),save=document.getElementById('save');
const entryReady=()=>Boolean(csrf)&&Date.now()<expiresAt;
function lock(){csrf='';expiresAt=0;fields.disabled=true;save.disabled=true;form.elements.password.value='';message.textContent='Owner session unavailable. Sign in again before entering credentials.';message.className='error';}
async function api(path,method='GET',body){
 const headers={};if(method!=='GET'){headers['X-CSRF-Token']=csrf;headers['Content-Type']='application/json';}
 const response=await fetch(path,{method,credentials:'same-origin',headers,body:body?JSON.stringify(body):undefined,cache:'no-store'});
 const result=await response.json();if(!response.ok){if(response.status===401||response.status===403)lock();throw new Error(result.message||(result.detail?result.error+' ('+result.detail+')':(result.error||'Request unavailable')));}return result;
}
async function load(){
 const result=await api('/api/profiles');const list=document.getElementById('profiles');list.replaceChildren();
 if(!result.profiles.length){const p=document.createElement('p');p.textContent='No Myfxbook identities connected yet.';list.append(p);return;}
 for(const profile of result.profiles){
  const row=document.createElement('div');row.className='identity';const text=document.createElement('div');const title=document.createElement('strong');title.textContent=profile.label;
  const status=document.createElement('p');status.textContent=profile.status==='disconnected'?'Disconnected; encrypted credentials removed.':'Encrypted credentials stored; connection has not been verified.';
  text.append(title,status);row.append(text);
  if(profile.status!=='disconnected'){const button=document.createElement('button');button.type='button';button.textContent='Disconnect';button.onclick=async()=>{if(!confirm('Remove encrypted credentials for '+profile.label+'?'))return;button.disabled=true;try{await api('/api/profiles/'+encodeURIComponent(profile.id)+'/disconnect','POST');await load();}catch(error){message.textContent=error.message;message.className='error';button.disabled=false;}};row.append(button);}
  list.append(row);
 }
}
form.addEventListener('submit',async event=>{
 event.preventDefault();if(fields.disabled||save.disabled||!entryReady()){lock();return;}
 const values={label:form.elements.label.value.trim(),email:form.elements.email.value.trim(),password:form.elements.password.value};
 form.elements.password.value='';fields.disabled=true;save.disabled=true;message.className='';message.textContent='Encrypting and storing credentials…';
 try{await api('/api/profiles','POST',values);form.reset();message.textContent='Encrypted credentials stored. Connection is not yet verified.';await load();}catch(error){message.textContent=error.message;message.className='error';}finally{values.password='';fields.disabled=!entryReady();save.disabled=fields.disabled;}
});
document.getElementById('logout').onclick=async()=>{try{await api('/api/logout','POST');lock();location.assign('/');}catch(error){message.textContent=error.message;}};
const probeButton=document.getElementById('probe'),probeResult=document.getElementById('probe-result');
function fmtValue(value){
 if(value===null||value===undefined||value==='')return 'not reported';
 if(typeof value==='number')return value.toLocaleString(undefined,{maximumFractionDigits:2});
 return String(value);
}
function kv(label,value){
 const row=document.createElement('div');row.className='kv';
 const key=document.createElement('span');key.className='k';key.textContent=label;
 const val=document.createElement('span');val.className='v';val.textContent=fmtValue(value);
 row.append(key,val);return row;
}
function grid(rows){const box=document.createElement('div');box.className='probe-grid';for(const [label,value] of rows)box.append(kv(label,value));return box;}
function renderProbeHeader(container,probe){
 const head=document.createElement('div');head.className='probe-head';
 head.append(kv('Accounts discovered',probe.accounts),kv(probe.mode==='list'?'Account summaries':'Accounts examined',probe.examined),kv('Provider calls',probe.providerCalls+' in '+probe.totalMs+' ms'),kv('History coverage',probe.historyCoverage));
 const note=document.createElement('p');note.className='hint';
 note.textContent='History is the latest 50 provider transactions and is not a complete execution ledger.';
 head.append(note);container.append(head);
}
function renderAccounts(result){
 const probe=result.probe||{},details=result.details||[];
 probeResult.replaceChildren();
 renderProbeHeader(probeResult,probe);
 details.forEach((account)=>{
  const card=document.createElement('div');card.className='probe-card';
  const title=document.createElement('h3');title.textContent=(account.name||'Unnamed account')+(account.demo?' · demo':' · live');
  const meta=document.createElement('p');meta.className='hint';
  meta.textContent='Account '+account.accountIdMasked+' · '+(account.currency||'currency not reported')+' · updated '+fmtValue(account.lastUpdateDate);
  card.append(title,meta,grid([['Balance',account.balance],['Equity',account.equity],['Gain %',account.gain],['Drawdown %',account.drawdown],['Deposits',account.deposits],['Profit factor',account.profitFactor]]));
  if(typeof account.staleDays==='number'&&account.staleDays>30){
   const stale=document.createElement('p');stale.className='hint';
   stale.textContent='Last provider update '+account.staleDays+' days ago - dormant rather than failed; an inactive account keeps reporting its final state.';
   card.append(stale);
  }
  const stats=document.createElement('div');stats.className='probe-stats';card.append(stats);
  const button=document.createElement('button');button.type='button';button.textContent='Probe this account';
  button.onclick=async()=>{
   button.disabled=true;stats.textContent='Reading this account…';
   try{
    const detail=await api('/api/provider/probe','POST',{accountId:account.id});
    const row=(detail.accounts||[])[0]||{};
    stats.replaceChildren(grid([['Open trades',row.openTrades],['Open orders',row.openOrders],['History rows',row.historyRows],['Daily data points',row.dailyFirst?row.dailyPoints+' · '+row.dailyFirst+' → '+row.dailyLast:row.dailyPoints]]));
    if(row.unavailable&&row.unavailable.length){const warn=document.createElement('p');warn.className='hint error';warn.textContent='Unavailable: '+row.unavailable.join(', ');stats.append(warn);}
   }catch(error){
    stats.textContent=error.message;
    if(/too frequent|rate limit/i.test(error.message)){coolDown();return;}
   }
   finally{button.disabled=false;}
  };
  card.append(button);
  probeResult.append(card);
 });
}
// The provider throttles bursts and each probe needs a fresh login, so a rate limit
// pauses probing behind a visible countdown instead of letting clicks rebound.
let cooldownTimer=null;
function coolDown(){
 const buttons=()=>[probeButton,...probeResult.querySelectorAll('button')].filter(Boolean);
 let remaining=30;
 const tick=()=>{
  const cooling=remaining>0;
  buttons().forEach((button)=>{button.disabled=cooling;});
  if(!cooling){clearInterval(cooldownTimer);cooldownTimer=null;return;}
  probeResult.setAttribute('data-cooldown',remaining+'s');
  remaining-=1;
 };
 tick();cooldownTimer=setInterval(tick,1000);
}
if(probeButton)probeButton.onclick=async()=>{probeButton.disabled=true;probeResult.textContent='Reading the account list…';try{renderAccounts(await api('/api/provider/accounts','POST'));}catch(error){probeResult.textContent=error.message;if(/too frequent|rate limit/i.test(error.message))coolDown();}finally{probeButton.disabled=false;}};
(async()=>{try{const session=await api('/api/session');if(!/^[A-Za-z0-9_-]{43}$/.test(session.csrf)||!Number.isSafeInteger(session.expiresAt)||session.expiresAt<=Date.now())throw new Error('Invalid owner session');csrf=session.csrf;expiresAt=session.expiresAt;await load();if(!entryReady())throw new Error('Expired owner session');fields.disabled=false;save.disabled=false;message.textContent='';setTimeout(lock,expiresAt-Date.now());}catch(error){lock();}})();
`;
