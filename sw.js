const CACHE='fruit-galaxy-v3',FILES=['./','./index.html','./style.css','./engine.js','./game.js','./install.js','./manifest.webmanifest','./assets/berry.png','./assets/orange.png','./assets/lime.png','./assets/plum.png','./assets/blueberry.png','./assets/starfruit.png','./assets/icon-192.png','./assets/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('fruit-galaxy-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin||new URL(e.request.url).pathname.endsWith('.apk'))return;
 if(e.request.mode==='navigate'){
   e.respondWith(fetch(e.request).then(async response=>{
      if(response.ok){const c=await caches.open(CACHE);await c.put(e.request,response.clone())}
      return response
   }).catch(async()=>await caches.match(e.request)||await caches.match('./index.html')));
   return;
 }
 e.respondWith(caches.open(CACHE).then(async c=>await c.match(e.request)||fetch(e.request)));
});
