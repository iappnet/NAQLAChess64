import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizePreferences,parseProfilePatch,isVariant,VARIANTS,DEFAULT_PREFS} from '../../packages/shared-contracts/src/index.ts';
import {handle,publicConfig} from '../../apps/api/src/index.ts';
const env={APP_ENV:'test',SUPABASE_URL:'https://example.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_test_public'};
const uid='11111111-1111-4111-8111-111111111111';
const profile={id:uid,display_name:'Player',locale:'ar',theme:'system'};
const request=(path:string,options:RequestInit={})=>new Request('https://naqlachess64.test'+path,options);
const auth={Authorization:'Bearer abcdefghijklmno'};
const json=(value:unknown,status=200)=>Response.json(value,{status});
const upstream:typeof fetch=async(input,init)=>{const url=new URL(String(input));if(url.pathname==='/auth/v1/user')return json({id:uid,email:'a@example.invalid',is_anonymous:false});assert.equal(url.searchParams.get('id'),'eq.'+uid);assert.equal((init?.headers as Record<string,string>).Authorization,auth.Authorization);return json([{...profile,...(init?.body?JSON.parse(String(init.body)): {})}]);};
test('variant allowlist',()=>{assert.deepEqual(VARIANTS,['standard','chess960']);assert.equal(isVariant('atomic'),false);assert.equal(isVariant('chess960'),true);});
test('preference defaults and sanitation',()=>{assert.deepEqual(normalizePreferences(null),DEFAULT_PREFS);assert.deepEqual(normalizePreferences({locale:'xx',theme:'dark',board:'none',motion:false}),{locale:'ar',theme:'dark',board:'royal',motion:false});});
test('profile validation and no mass assignment',()=>{assert.deepEqual(parseProfilePatch({display_name:'  علي  ',locale:'ar'}),{display_name:'علي',locale:'ar'});for(const v of [null,[],{}, {id:uid},{locale:'xx'},{theme:'blue'},{display_name:'a'.repeat(61)},{display_name:'\u202eabc'},{display_name:' '}])assert.equal(parseProfilePatch(v),null);});
test('reject secret and non-HTTPS configuration',()=>{assert.equal(publicConfig({...env,SUPABASE_PUBLISHABLE_KEY:'sb_secret_do_not_expose'}).supabase,null);assert.equal(publicConfig({...env,SUPABASE_URL:'http://example.com'}).supabase,null);assert.equal(publicConfig({...env,SUPABASE_URL:'https://x.example/path'}).supabase,null);});
test('legacy anon JWT role only',()=>{const key='a.'+btoa(JSON.stringify({role:'anon'}))+'.z';assert.ok(publicConfig({...env,SUPABASE_PUBLISHABLE_KEY:key}).supabase);assert.equal(publicConfig({...env,SUPABASE_PUBLISHABLE_KEY:'a.'+btoa(JSON.stringify({role:'service_role'}))+'.z'}).supabase,null);});
test('liveness truthful without service configuration',async()=>{const r=await handle(request('/api/health'),{});assert.equal(r.status,200);assert.equal((await r.json()).configured.supabase,false);assert.equal(r.headers.get('Cache-Control'),'no-store');});
test('config allowlist does not expose arbitrary env secrets',async()=>{const r=await handle(request('/api/config'),{...env,...{SECRET:'must-not-leak'}});const body=await r.text();assert.ok(body.includes('sb_publishable_test_public'));assert.ok(!body.includes('must-not-leak'));});
test('HTTP routing and methods',async()=>{assert.equal((await handle(request('/api/unknown'),env)).status,404);assert.equal((await handle(request('/api/config',{method:'POST'}),env)).status,405);assert.equal((await handle(request('/api/me',{method:'DELETE'}),env)).status,405);});
test('protected route requires token and configuration',async()=>{assert.equal((await handle(request('/api/me'),env)).status,401);assert.equal((await handle(request('/api/me',{headers:auth}),{})).status,503);});
test('cross-origin request rejected',async()=>{assert.equal((await handle(request('/api/me',{headers:{...auth,Origin:'https://evil.test'}}),env,upstream)).status,403);});
test('invalid session rejected by upstream identity provider',async()=>{assert.equal((await handle(request('/api/me',{headers:auth}),env,async()=>json({},401))).status,401);});
test('authenticated profile retrieved with caller token and owner filter',async()=>{const r=await handle(request('/api/me',{headers:auth}),env,upstream);assert.equal(r.status,200);assert.deepEqual((await r.json()).profile,profile);});
test('profile update uses verified identity and valid patch',async()=>{const r=await handle(request('/api/me',{method:'PATCH',headers:{...auth,'Content-Type':'application/json'},body:JSON.stringify({display_name:'Ali',theme:'dark'})}),env,upstream);assert.equal(r.status,200);assert.equal((await r.json()).profile.display_name,'Ali');});
test('invalid patch, content type and size denied',async()=>{for(const [body,type,status] of [['{"id":"bad"}','application/json',400],['{','application/json',400],['{}','text/plain',415],['x'.repeat(4097),'application/json',413]] as const){assert.equal((await handle(request('/api/me',{method:'PATCH',headers:{...auth,'Content-Type':type},body}),env,upstream)).status,status);}});
test('upstream outage returns a non-sensitive failure',async()=>{const r=await handle(request('/api/me',{headers:auth}),env,async()=>{throw new Error('secret');});assert.equal(r.status,503);assert.ok(!(await r.text()).includes('secret'));});
test('FCM worker config injection only includes public config',async()=>{const r=await handle(request('/fcm-sw.js'),{...env,FIREBASE_API_KEY:'AIza'+'A'.repeat(35),FIREBASE_APP_ID:'1:123:web:abcdef',FIREBASE_PROJECT_ID:'project',FIREBASE_MESSAGING_SENDER_ID:'123',FIREBASE_VAPID_KEY:Buffer.from([4,...Array(64).fill(1)]).toString('base64url'),ASSETS:{fetch:async()=>new Response('/*bundle*/',{headers:{'Content-Type':'application/javascript'}})}});assert.equal(r.status,200);const body=await r.text();assert.ok(body.includes('AIza'+'A'.repeat(35)));assert.ok(body.includes('/*bundle*/'));assert.ok(!body.includes('vapid'));assert.equal((await handle(request('/fcm-sw.js'),env)).status,503);});

test('public source URL is restricted to HTTPS GitHub repositories',()=>{assert.equal(publicConfig({...env,SOURCE_URL:'https://github.com/example/NAQLAChess64'}).sourceUrl,'https://github.com/example/NAQLAChess64');assert.equal(publicConfig({...env,SOURCE_URL:'javascript:alert(1)'}).sourceUrl,null);});

test('all forbidden C0, DEL and bidi control codepoints rejected',()=>{
 for(const cp of [...Array.from({length:32},(_,i)=>i),0x7f,0x202a,0x202b,0x202c,0x202d,0x202e,0x2066,0x2067,0x2068,0x2069]) {
  assert.equal(parseProfilePatch({display_name:'A'+String.fromCodePoint(cp)+'B'}),null,cp.toString(16));
 }
 for(const v of ['علي','Player 64','棋手','♞','é','A'+String.fromCodePoint(0x1f600)+'B']) assert.deepEqual(parseProfilePatch({display_name:v}),{display_name:v});
});
test('Unicode display name max length remains codepoint based',()=>{
 assert.ok(parseProfilePatch({display_name:'😀'.repeat(60)}));
 assert.equal(parseProfilePatch({display_name:'😀'.repeat(61)}),null);
});
test('release version matches P2',async()=>{
 const response=await handle(request('/api/health'),env);
 const body=await response.json();assert.equal(body.version,'0.3.2');assert.equal(body.phase,'P2');
});
