// SPDX-License-Identifier: AGPL-3.0-or-later
import {PHASE, VERSION, VARIANTS, parseProfilePatch, validFirebaseConfig} from '../../../packages/shared-contracts/src/index.ts';
import type {PublicConfig, Identity, Profile, Diagnostics} from '../../../packages/shared-contracts/src/index.ts';
import {classifyFailure,writeLog} from './logging.ts';
import type {LogSink,LogStage} from './logging.ts';
export interface Env {ASSETS?:{fetch(request:Request):Promise<Response>}; APP_ENV?:string; SOURCE_URL?:string; SUPABASE_URL?:string; SUPABASE_PUBLISHABLE_KEY?:string; GOOGLE_ENABLED?:string; ANONYMOUS_ENABLED?:string; FIREBASE_API_KEY?:string; FIREBASE_PROJECT_ID?:string; FIREBASE_MESSAGING_SENDER_ID?:string; FIREBASE_APP_ID?:string; FIREBASE_AUTH_DOMAIN?:string; FIREBASE_VAPID_KEY?:string;}
type Fetcher = typeof fetch;
function validSupabase(url:string|undefined,key:string|undefined){if(!url||!key)return false;try{const u=new URL(url);return (u.protocol==='https:'||(u.protocol==='http:'&&['127.0.0.1','localhost'].includes(u.hostname)))&&u.pathname==='/'&&!u.search&&!u.hash&&!u.username&&!u.password&&(/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)||legacyAnon(key));}catch{return false;}}
function legacyAnon(key:string){try{const p=key.split('.');return p.length===3&&JSON.parse(atob(p[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='anon';}catch{return false;}}
function validSourceUrl(value:string|undefined){try{const u=new URL(value||'');return u.protocol==='https:'&&!u.username&&!u.password&&u.hostname==='github.com'&&/^\/[^/]+\/[^/]+(?:\/.*)?$/.test(u.pathname)?u.href:null;}catch{return null;}}
function firebaseFromEnv(env:Env){return env.FIREBASE_API_KEY&&env.FIREBASE_PROJECT_ID&&env.FIREBASE_MESSAGING_SENDER_ID&&env.FIREBASE_APP_ID&&env.FIREBASE_VAPID_KEY?{apiKey:env.FIREBASE_API_KEY,projectId:env.FIREBASE_PROJECT_ID,messagingSenderId:env.FIREBASE_MESSAGING_SENDER_ID,appId:env.FIREBASE_APP_ID,authDomain:env.FIREBASE_AUTH_DOMAIN,vapidKey:env.FIREBASE_VAPID_KEY}:null;}
export function publicConfig(env:Env):PublicConfig {
 const candidate=firebaseFromEnv(env);const firebase=candidate&&validFirebaseConfig(candidate)?candidate:null;
 return {environment:env.APP_ENV||'local',version:VERSION,supabase:validSupabase(env.SUPABASE_URL,env.SUPABASE_PUBLISHABLE_KEY)?{url:env.SUPABASE_URL!.replace(/\/$/,''),publishableKey:env.SUPABASE_PUBLISHABLE_KEY!}:null,firebase,googleEnabled:env.GOOGLE_ENABLED==='true',anonymousEnabled:env.ANONYMOUS_ENABLED==='true',sourceUrl:validSourceUrl(env.SOURCE_URL)};
}
const security = {'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Cross-Origin-Resource-Policy':'same-origin'};
export async function handle(request:Request,env:Env,upstream:Fetcher=fetch,log:LogSink=writeLog):Promise<Response>{
 const url=new URL(request.url), id=crypto.randomUUID();
 const json=(status:number,data:unknown)=>new Response(JSON.stringify(data),{status,headers:{...security,'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Request-ID':id}});
 let stage:LogStage='routing';
 const route=['/api/me','/api/health','/api/config','/api/diagnostics'].includes(url.pathname)?url.pathname:'/api/other';
 const fail=(status:number,code:string)=>{if(code==='ORIGIN_DENIED'||code==='UNAUTHORIZED')log({level:'warn',event:'security_denied',requestId:id,route,stage,status});return json(status,{error:{code,requestId:id}});};
 const config=publicConfig(env);
 const expectedFixture=env.APP_ENV==='qa'&&config.supabase?.url==='http://127.0.0.1:8790'&&url.pathname==='/api/me'&&request.method==='GET'&&request.headers.get('Authorization')==='Bearer redirect_fixture_token';
 if(url.pathname==='/fcm-sw.js'){
  if(request.method!=='GET')return fail(405,'METHOD_NOT_ALLOWED');
  if(!config.firebase||!env.ASSETS)return fail(503,'NOT_CONFIGURED');
  const {vapidKey:_vapid,...firebase}=config.firebase;
  const asset=await env.ASSETS.fetch(new Request(new URL('/fcm-bundle.js',url),{method:'GET'}));
  if(!asset.ok||!asset.headers.get('Content-Type')?.includes('javascript'))return fail(503,'FCM_BUNDLE_MISSING');
  return new Response('const NAQLA_FIREBASE_CONFIG='+JSON.stringify(firebase)+';\n'+await asset.text(),{headers:{...security,'Content-Type':'application/javascript; charset=utf-8','Cache-Control':'no-store','Service-Worker-Allowed':'/firebase-cloud-messaging-push-scope/'}});
 }
 if(!url.pathname.startsWith('/api/'))return env.ASSETS?env.ASSETS.fetch(request):new Response('Not found',{status:404});
 try{
  if(url.pathname==='/api/health'){if(request.method!=='GET')return fail(405,'METHOD_NOT_ALLOWED');return json(200,{status:'alive',version:VERSION,phase:PHASE,variants:VARIANTS,environment:config.environment,configured:{supabase:!!config.supabase,firebase:!!config.firebase}});}
  if(url.pathname==='/api/diagnostics'){
   if(request.method!=='GET')return fail(405,'METHOD_NOT_ALLOWED');
   const result:Diagnostics={supabaseAuth:config.supabase?'unavailable':'notConfigured',firebaseConfig:config.firebase?'validFormat':(Object.keys(env).some(k=>k.startsWith('FIREBASE_')&&!!env[k as keyof Env])?'invalidFormat':'notConfigured')};
   if(config.supabase){stage='diagnostics';try{const r=await upstream(config.supabase.url+'/auth/v1/settings',{headers:{apikey:config.supabase.publishableKey},redirect:'error',signal:AbortSignal.timeout(5000)});if(r.ok&&r.headers.get('content-type')?.includes('json'))result.supabaseAuth='available';else log({level:'warn',event:'upstream_unavailable',requestId:id,route,stage,status:r.status});}catch(error){log({...classifyFailure(error,stage,false),requestId:id,route,stage,status:503});}}
   return json(200,result);
  }
  if(url.pathname==='/api/config'){if(request.method!=='GET')return fail(405,'METHOD_NOT_ALLOWED');return json(200,config);}
  if(url.pathname!=='/api/me')return fail(404,'NOT_FOUND');
  if(!['GET','PATCH'].includes(request.method))return fail(405,'METHOD_NOT_ALLOWED');
  const origin=request.headers.get('Origin');if(origin&&origin!==url.origin)return fail(403,'ORIGIN_DENIED');
  const auth=request.headers.get('Authorization');if(!auth||!/^Bearer [A-Za-z0-9._~-]{10,8192}$/.test(auth))return fail(401,'UNAUTHORIZED');
  if(!config.supabase)return fail(503,'NOT_CONFIGURED');
  const {url:base,publishableKey}=config.supabase, headers={apikey:publishableKey,Authorization:auth};
  const call=(path:string,init:RequestInit={})=>upstream(base+path,{...init,headers:{...headers,...init.headers},signal:AbortSignal.timeout(8000),redirect:'error'});
  stage='auth';const userResponse=await call('/auth/v1/user');stage='validation';
  if([401,403].includes(userResponse.status))return fail(401,'UNAUTHORIZED');
  if(!userResponse.ok){log({level:'error',event:'upstream_unavailable',requestId:id,route,stage:'auth',status:userResponse.status});return fail(502,'AUTH_UNAVAILABLE');}
  const user=await userResponse.json() as {id:string;email?:string;is_anonymous?:boolean};
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(user.id))return fail(502,'AUTH_RESPONSE_INVALID');
  const path='/rest/v1/profiles?id=eq.'+user.id+'&select=id,display_name,locale,theme';
  let response:Response;
  if(request.method==='PATCH'){
   if(!request.headers.get('Content-Type')?.startsWith('application/json'))return fail(415,'CONTENT_TYPE');
   const reader=request.body?.getReader();if(!reader)return fail(400,'INVALID_BODY');const decoder=new TextDecoder();let raw='',size=0;
   for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>4096){await reader.cancel();return fail(413,'BODY_TOO_LARGE');}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();
   let input:unknown;try{input=JSON.parse(raw);}catch{return fail(400,'INVALID_BODY');}
   const patch=parseProfilePatch(input);if(!patch)return fail(400,'INVALID_PROFILE');
   stage='database';response=await call(path,{method:'PATCH',headers:{'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify(patch)});
  } else {stage='database';response=await call(path);}stage='validation';
  if(!response.ok){log({level:'error',event:'upstream_unavailable',requestId:id,route,stage:'database',status:response.status});return fail(502,'DATABASE_UNAVAILABLE');}
  const rows=await response.json() as Profile[]; if(!Array.isArray(rows)||!rows[0])return fail(503,'PROFILE_MISSING');
  if(rows.length!==1||rows[0].id!==user.id||!parseProfilePatch({display_name:rows[0].display_name,locale:rows[0].locale,theme:rows[0].theme}))return fail(502,'PROFILE_RESPONSE_INVALID');
  const result:Identity={id:user.id,email:user.email??null,anonymous:user.is_anonymous===true,profile:rows[0]};return json(200,result);
 }catch(error){log({...classifyFailure(error,stage,expectedFixture),requestId:id,route,stage,status:503});return fail(503,'UPSTREAM_UNAVAILABLE');}
}
export default {fetch(request:Request,env:Env){return handle(request,env);}};
