const V='eng-v2';
const CORE=['./','index.html','app.js','content.js','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('message',async e=>{
  if(e.data&&e.data.type==='precache'){
    const c=await caches.open(V);let ok=0;
    for(const u of e.data.urls){try{if(!(await c.match(u))){await c.add(u);}ok++;}catch(_){}}
    const cl=await self.clients.matchAll();cl.forEach(x=>x.postMessage({type:'precached',ok,total:e.data.urls.length}));
  }
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{
    if(res.ok&&new URL(e.request.url).origin===location.origin){const cp=res.clone();caches.open(V).then(c=>c.put(e.request,cp));}
    return res;}).catch(()=>caches.match('index.html'))));
});
