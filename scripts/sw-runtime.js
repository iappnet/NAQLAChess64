/* global CACHE, PRECACHE, OPTIONAL_ASSETS */
self.addEventListener('install',event=>{event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{for(const path of PRECACHE){const req=new Request(new URL(path,self.location.origin),{cache:'reload',redirect:'error',credentials:'same-origin'});const r=await fetch(req);if(!r.ok||r.redirected)throw new Error('PRECACHE_FAILED');await cache.put(req,r);}}catch(e){await caches.delete(CACHE);throw e;}
 await self.skipWaiting();
})());});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys()){if(key.startsWith('naqlachess64-shell-')&&key!==CACHE)await caches.delete(key);}await self.clients.claim();})());});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);if(request.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/')||url.pathname==='/fcm-sw.js'||url.pathname==='/fcm-bundle.js'||request.headers.has('Authorization'))return;
 if(['code','error','token_hash','access_token','refresh_token'].some(k=>url.searchParams.has(k)))return;
 if(request.mode==='navigate'){event.respondWith((async()=>{try{const r=await fetch(request);if(r.ok||r.status<500)return r;}catch{/* offline */}const cached=await (await caches.open(CACHE)).match('/');return cached?.ok&&!cached.redirected?cached:Response.error();})());return;}
 if(typeof OPTIONAL_ASSETS!=='undefined'&&OPTIONAL_ASSETS.includes(url.pathname)&&!url.search){event.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(url.pathname);if(cached?.ok&&!cached.redirected)return cached;try{const response=await fetch(new Request(url.href,{redirect:'error',credentials:'same-origin'}));if(!response.ok||response.redirected)return Response.error();try{await cache.put(request,response.clone());}catch{/* quota exceeded; online inference can still run */}return response;}catch{return Response.error();}})());return;}
 if(PRECACHE.includes(url.pathname)&&!url.search){event.respondWith((async()=>{const cached=await (await caches.open(CACHE)).match(url.pathname);return cached||fetch(request);})());}
});
// Acknowledgement from the actual active worker, not from a possibly stale cache name.
self.addEventListener('message',event=>{
 const port=event.ports?.[0];if(event.data?.type!=='NAQLA_SHELL_STATUS'||!port)return;
 event.waitUntil((async()=>{
  try{const cache=await caches.open(CACHE);for(const path of PRECACHE){const r=await cache.match(path);if(!r?.ok||r.redirected){port.postMessage({ready:false});return;}}port.postMessage({ready:true});}
  catch{port.postMessage({ready:false});}
 })());
});
