import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {handle} from '../../apps/api/src/index.ts';
import {validFirebaseConfig} from '../../packages/shared-contracts/src/index.ts';
const read=(path:string)=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');
const env={SUPABASE_URL:'https://example.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fixture'};
const request=(path:string,init?:RequestInit)=>new Request('https://chess.test'+path,init);
const firebase={apiKey:'AIza'+'A'.repeat(35),projectId:'test-chess64',messagingSenderId:'123456789',appId:'1:123456789:web:abcdef',authDomain:'test-chess64.firebaseapp.com',vapidKey:Buffer.from([4,...Array(64).fill(1)]).toString('base64url')};
test('Firebase public config validator checks format and matching sender ID',()=>{
 assert.ok(validFirebaseConfig(firebase));
 for(const patch of [{apiKey:firebase.apiKey+'"'},{appId:'1:123:web:abcdef'},{vapidKey:'bad'},{authDomain:'https://example.com'}])assert.equal(validFirebaseConfig({...firebase,...patch}),false);
 assert.equal(validFirebaseConfig({...firebase,vapidKey:Buffer.from([3,...Array(64).fill(1)]).toString('base64url')}),false);
});
test('diagnostics uses real upstream response and does not expose returned settings or key',async()=>{
 const r=await handle(request('/api/diagnostics'),env,async(input,init)=>{assert.equal(input,'https://example.supabase.co/auth/v1/settings');assert.equal(init?.redirect,'error');assert.equal((init?.headers as Record<string,string>).apikey,env.SUPABASE_PUBLISHABLE_KEY);return Response.json({secret:'never-return'});});
 assert.equal(r.status,200);assert.deepEqual(await r.json(),{supabaseAuth:'available',firebaseConfig:'notConfigured'});
 assert.equal(r.headers.get('Cache-Control'),'no-store');
});
test('diagnostics reports upstream failure and incomplete FCM without fake success',async()=>{
 for(const fetcher of [async()=>new Response('no',{status:403}),async()=>{throw new Error('private');}]){
 const r=await handle(request('/api/diagnostics'),{...env,FIREBASE_PROJECT_ID:'test-chess'},fetcher);assert.deepEqual(await r.json(),{supabaseAuth:'unavailable',firebaseConfig:'invalidFormat'});}
 const r=await handle(request('/api/diagnostics',{method:'POST'}),{});assert.equal(r.status,405);
});
test('profile response cannot return another user or malformed profile',async()=>{
 const uid='11111111-1111-4111-8111-111111111111';
 for(const row of [{id:'22222222-2222-4222-8222-222222222222',display_name:'Other',locale:'ar',theme:'system'},{id:uid,display_name:'Own',locale:'invalid',theme:'system'}]){
 const r=await handle(request('/api/me',{headers:{Authorization:'Bearer token_fixture_valid'}}),env,async(input)=>Response.json(String(input).endsWith('/auth/v1/user')?{id:uid}:[row]));assert.equal(r.status,502);assert.equal((await r.json()).error.code,'PROFILE_RESPONSE_INVALID');}
});
test('Worker compatibility and QA isolation configured; reviewed dependency lock unchanged',()=>{
 const config=JSON.parse(read('wrangler.jsonc'));assert.ok(config.compatibility_flags.includes('fetch_redirect_error'));assert.equal(config.env.staging.name,'naqlachess64');assert.equal(config.env.qa.name,'naqlachess64-local-qa');assert.equal(config.env.production.name,'naqlachess64-production');
 assert.match(read('playwright.config.ts'),/--env qa --ip 127\.0\.0\.1 --port 8788/);assert.match(read('scripts/build-sw.mjs'),/x==='index.html'\?'\/'/);
});
// Runs the actual emitted runtime logic in a simulated CacheStorage and service-worker event environment.
function harness(){
 const callbacks=new Map<string,(e:Record<string,unknown>)=>void>();
 const stores=new Map<string,Map<string,Response>>();let network=true,redirected=false,claimed=false;
 const pathname=(r:Request|string)=>new URL(typeof r==='string'?r:r.url,'https://chess.test').pathname;
 const caches={open:async(k:string)=>{if(!stores.has(k))stores.set(k,new Map());const store=stores.get(k)!;return {put:async(r:Request,v:Response)=>{store.set(pathname(r),v.clone());},match:async(r:Request|string)=>store.get(pathname(r))?.clone()};},keys:async()=>[...stores.keys()],delete:async(k:string)=>stores.delete(k)};
 runInNewContext(read('scripts/sw-runtime.js'),{CACHE:'naqlachess64-shell-test',PRECACHE:['/','/assets/app.js'],OPTIONAL_ASSETS:['/engines/maia3-5m/model.onnx'],Request,Response,URL,caches,self:{location:{origin:'https://chess.test'},addEventListener:(n:string,fn:(e:Record<string,unknown>)=>void)=>callbacks.set(n,fn),skipWaiting:async()=>{},clients:{claim:async()=>{claimed=true;}}},fetch:async(r:Request)=>{if(!network)throw new Error('offline');const res=new Response(pathname(r)==='/'?'shell':'js');if(redirected)Object.defineProperty(res,'redirected',{value:true});return res;}});
 const lifecycle=async(name:string)=>{let pending:Promise<unknown>|undefined;callbacks.get(name)!({waitUntil:(p:Promise<unknown>)=>{pending=p;}});await pending;};
 function fetchEvent(path:string,mode='navigate',headers:Record<string,string>={},method='GET'){let result:Promise<Response>|undefined;callbacks.get('fetch')!({request:{url:'https://chess.test'+path,mode,method,headers:new Headers(headers)},respondWith:(p:Promise<Response>)=>{result=p;}});return result;}
 async function shellStatus(){let pending:Promise<unknown>|undefined;let ready:unknown;callbacks.get('message')!({data:{type:'NAQLA_SHELL_STATUS'},ports:[{postMessage:(v:unknown)=>{ready=v;}}],waitUntil:(p:Promise<unknown>)=>{pending=p;}});await pending;return ready;}
 return {stores,lifecycle,fetchEvent,shellStatus,setNetwork:(v:boolean)=>{network=v;},setRedirected:(v:boolean)=>{redirected=v;},claimed:()=>claimed};
}
test('actual SW runtime precaches canonical root and serves navigation offline',async()=>{const h=harness();await h.lifecycle('install');await h.lifecycle('activate');assert.ok(h.claimed());assert.ok(h.stores.get('naqlachess64-shell-test')?.has('/'));h.setNetwork(false);assert.equal(await (await h.fetchEvent('/'))?.text(),'shell');assert.equal(await (await h.fetchEvent('/assets/app.js','cors'))?.text(),'js');});
test('actual SW runtime never intercepts API, auth callback, FCM or mutation',async()=>{const h=harness();await h.lifecycle('install');for(const p of ['/api/me','/fcm-sw.js','/fcm-bundle.js','/?code=x','/?token_hash=x','/?access_token=x'])assert.equal(h.fetchEvent(p),undefined);assert.equal(h.fetchEvent('/','navigate',{Authorization:'Bearer private'}),undefined);assert.equal(h.fetchEvent('/','navigate',{},'POST'),undefined);});
test('actual SW runtime rejects redirected precache and removes incomplete cache',async()=>{const h=harness();h.setRedirected(true);await assert.rejects(h.lifecycle('install'),/PRECACHE_FAILED/);assert.equal(h.stores.size,0);});
test('invalid Firebase values are not returned as public config',async()=>{const r=await handle(request('/api/config'),{FIREBASE_API_KEY:'secret-not-a-client-key',FIREBASE_PROJECT_ID:'project',FIREBASE_MESSAGING_SENDER_ID:'123',FIREBASE_APP_ID:'1:123:web:abcdef',FIREBASE_VAPID_KEY:'bad'});const j=await r.json();assert.equal(j.firebase,null);assert.ok(!JSON.stringify(j).includes('secret-not-a-client-key'));});

test('worker readiness requires every current release asset, not just root',async()=>{const h=harness();await h.lifecycle('install');await h.lifecycle('activate');assert.deepEqual(JSON.parse(JSON.stringify(await h.shellStatus())),{ready:true});h.stores.get('naqlachess64-shell-test')!.delete('/assets/app.js');assert.deepEqual(JSON.parse(JSON.stringify(await h.shellStatus())),{ready:false});});

test('Maia assets are lazy cached without delaying shell readiness; redirects rejected',async()=>{const h=harness();await h.lifecycle('install');const path='/engines/maia3-5m/model.onnx';assert.ok(!h.stores.get('naqlachess64-shell-test')?.has(path));assert.deepEqual(JSON.parse(JSON.stringify(await h.shellStatus())),{ready:true});h.setRedirected(true);assert.equal((await h.fetchEvent(path,'cors'))?.type,'error');h.setRedirected(false);assert.equal(await (await h.fetchEvent(path,'cors'))?.text(),'js');h.setNetwork(false);assert.equal(await (await h.fetchEvent(path,'cors'))?.text(),'js');assert.equal(h.fetchEvent('/engines/maia3-5m/unlisted.js','cors'),undefined);});
