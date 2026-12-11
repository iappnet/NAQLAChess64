/* global CACHE, PRECACHE */
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(PRECACHE);await self.skipWaiting();})());});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys()){if(key.startsWith('naqlachess64-shell-')&&key!==CACHE)await caches.delete(key);}await self.clients.claim();})());});
self.addEventListener('fetch',event=>{const request=event.request,url=new URL(request.url);if(request.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/')||url.pathname==='/fcm-sw.js'||url.pathname==='/fcm-bundle.js'||request.headers.has('Authorization'))return;
 // Never cache a response carrying an auth code. All auth requests require the network.
 if(url.searchParams.has('code')||url.searchParams.has('error')||url.searchParams.has('token_hash'))return;
 if(request.mode==='navigate'){event.respondWith((async()=>{try{const r=await fetch(request);if(r.ok)return r;return (await caches.match('/index.html',{cacheName:CACHE}))||r;}catch{return (await caches.match('/index.html',{cacheName:CACHE}))||Response.error();}})());return;}
 if(PRECACHE.includes(url.pathname)){event.respondWith((async()=>{const cached=await caches.match(url.pathname,{cacheName:CACHE});return cached||fetch(request);})());}
});
