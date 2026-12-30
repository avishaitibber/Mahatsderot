// Newest copy when online, saved copy when not. Locked files never change under the same name, so a saved one is used at once.
const N='library-2';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(N).then(c=>c.addAll(['./','play/me.js','play/me.css','d/key.json','d/list.bin','lib/pdf.min.js','lib/pdf.worker.min.js','icon-192.png'])))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const fixed=/\/d\/[0-9a-f]{16}\.bin$/.test(u.pathname);
 e.respondWith((async()=>{const c=await caches.open(N);if(fixed){const s=await c.match(e.request);if(s)return s}
  try{const r=await fetch(e.request,fixed?{}:{cache:'no-cache'});if(r.status===200)e.waitUntil(c.put(e.request,r.clone()).catch(()=>{}));return r}
  catch(x){const s=await c.match(e.request,{ignoreSearch:true});if(s)return s;throw x}})())});
