// Explicit, interactive acceptance test against two disposable, confirmed accounts.
// No credentials or tokens are written to files, printed, or committed.
import {createInterface} from 'node:readline/promises';
import {Writable} from 'node:stream';
import {mkdirSync,writeFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
const tests=[];let outcome='FAIL';let rl;
const expect=(ok,name)=>{tests.push({name,status:ok?'PASS':'FAIL'});if(!ok)throw new Error(name+' failed');console.log('PASS: '+name);};
const request=async(url,init={})=>fetch(url,{...init,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)});
async function body(r){try{return await r.json();}catch{return null;}}
try{
 if(!process.argv.includes('--confirm-test-accounts')||!process.stdin.isTTY)throw new Error('Use a terminal and --confirm-test-accounts with two confirmed disposable accounts.');
 const base=new URL(process.env.SITE_URL||'http://127.0.0.1:8787');
 if(base.protocol!=='https:'&&!(base.protocol==='http:'&&['127.0.0.1','localhost'].includes(base.hostname)))throw new Error('HTTPS or loopback required');
 if(base.username||base.password)throw new Error('Credentials in URL are prohibited');
 const c=await body(await request(new URL('/api/config',base)));if(!c?.supabase||c.version!=='0.1.11')throw new Error('Expected configured v0.1.11 site');
 const sup=new URL(c.supabase.url);if(sup.protocol!=='https:'||!sup.hostname.endsWith('.supabase.co'))throw new Error('Expected hosted Supabase project');
 const key=c.supabase.publishableKey;if(!key.startsWith('sb_publishable_'))throw new Error('Use a publishable key for this test');
 let mute=false;const output=new Writable({write(chunk,_enc,cb){if(!mute)process.stdout.write(chunk);cb();}});
 rl=createInterface({input:process.stdin,output,terminal:true});
 console.log('Target:',base.origin,'→',sup.origin,'\nUse two CONFIRMED disposable test accounts; test temporarily changes profile names and restores them.');
 if((await rl.question('Type TEST to continue: '))!=='TEST')throw new Error('Cancelled');
 async function login(label){const email=await rl.question('Test account '+label+' email: ');process.stdout.write('Test account '+label+' password (hidden): ');mute=true;let password;try{password=await rl.question('');}finally{mute=false;process.stdout.write('\n');}const r=await request(new URL('/auth/v1/token?grant_type=password',sup),{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({email,password})});const j=await body(r);expect(r.ok&&typeof j?.access_token==='string'&&!!j?.user?.id,'Login '+label);return {token:j.access_token,id:j.user.id};}
 const a=await login('A'),b=await login('B');expect(a.id!==b.id,'Distinct accounts');rl.close();rl=undefined;
 const headers=x=>({apikey:key,Authorization:'Bearer '+x.token,'Content-Type':'application/json',Prefer:'return=representation'});
 const rest=(x,id,init={})=>request(new URL('/rest/v1/profiles?id=eq.'+encodeURIComponent(id)+'&select=id,display_name,locale,theme',sup),{...init,headers:headers(x)});
 const me=(x,init={})=>request(new URL('/api/me',base),{...init,headers:{Authorization:'Bearer '+x.token,'Content-Type':'application/json'}});
 const getOwn=async(x,label)=>{const r=await me(x);const j=await body(r);expect(r.ok&&j?.profile?.id===x.id,'Read own profile '+label);return j.profile;};
 const pa=await getOwn(a,'A'),pb=await getOwn(b,'B');
 async function denied(x,y,label){const r=await rest(x,y.id);const j=await body(r);expect((r.ok&&Array.isArray(j)&&j.length===0)||[401,403].includes(r.status),'Cross-account read blocked '+label);const w=await rest(x,y.id,{method:'PATCH',body:JSON.stringify({display_name:y.id===a.id?pa.display_name:pb.display_name})});const v=await body(w);expect((w.ok&&Array.isArray(v)&&v.length===0)||[401,403].includes(w.status),'Cross-account write blocked '+label);}
 await denied(a,b,'A→B');await denied(b,a,'B→A');
 const probe='QA-'+randomBytes(4).toString('hex');let attempted=false;
 try{attempted=true;const r=await me(a,{method:'PATCH',body:JSON.stringify({display_name:probe})});const j=await body(r);expect(r.ok&&j?.profile?.display_name===probe,'Update profile via Worker');const direct=await rest(a,a.id);const d=await body(direct);expect(direct.ok&&d?.[0]?.display_name===probe,'Update persisted in hosted DB');}
 finally{if(attempted){const r=await me(a,{method:'PATCH',body:JSON.stringify({display_name:pa.display_name})});const j=await body(r);expect(r.ok&&j?.profile?.display_name===pa.display_name,'Restore original test profile');}}
 const anon=await request(new URL('/api/me',base));expect(anon.status===401,'Unauthenticated Worker access denied');outcome='PASS';
}catch(e){console.error('Cloud acceptance:',e instanceof Error?e.message:'Failed');process.exitCode=1;}
finally{rl?.close();mkdirSync('artifacts',{recursive:true});writeFileSync('artifacts/cloud-acceptance.json',JSON.stringify({outcome,tests,timestamp:new Date().toISOString(),scope:'Two account login, own profile, cross-account RLS, Worker persistence. Email delivery, Google, recovery and FCM are separate manual checks.'},null,2)+'\n');}
