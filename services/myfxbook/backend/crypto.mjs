const encoder = new TextEncoder();
export const token = (bytes = 32) => encode(crypto.getRandomValues(new Uint8Array(bytes)));
export function encode(bytes) { return btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
function decode(value) {
  if(typeof value !== 'string' || !/^[A-Za-z0-9_-]+$/.test(value)) throw new Error('invalid-envelope');
  return Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-value.length%4)%4)), c=>c.charCodeAt(0));
}
export async function digest(value) { return encode(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(String(value))))); }
export function equal(a,b) { if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0; }
export function keyReady(env) { try {return decode(env['EDGEOS_ROOT_KEY_'+(env.ACTIVE_KEY_VERSION||'v1').toUpperCase()]).length===32;}catch{return false;} }
async function key(env,version) {
  if(!/^v[1-9][0-9]{0,2}$/.test(version))throw new Error('key-unavailable');
  let bytes;try{bytes=decode(env['EDGEOS_ROOT_KEY_'+version.toUpperCase()]);}catch{throw new Error('key-unavailable');}
  if(bytes.length!==32)throw new Error('key-unavailable');
  return crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['encrypt','decrypt']);
}
export async function encrypt(env,purpose,value) {
  const version=env.ACTIVE_KEY_VERSION||'v1';const iv=crypto.getRandomValues(new Uint8Array(12));
  const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(purpose+':'+version)},await key(env,version),encoder.encode(JSON.stringify(value)));
  return {version,iv:encode(iv),ciphertext:encode(new Uint8Array(ciphertext))};
}
export async function decrypt(env,purpose,envelope) {
  if(!envelope||typeof envelope.ciphertext!=='string'||envelope.ciphertext.length>32768)throw new Error('invalid-envelope');
  const iv=decode(envelope.iv);if(iv.length!==12)throw new Error('invalid-envelope');
  try {
    const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:encoder.encode(purpose+':'+envelope.version)},await key(env,envelope.version),decode(envelope.ciphertext));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {throw new Error('credential-unavailable');}
}
