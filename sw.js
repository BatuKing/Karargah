/* Karargâh v2 · service worker · network-first (3 sn) */
const CACHE='karargah-v2-r1';
const SHELL=['./','./index.html'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).catch(()=>{}).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf('karargah')===0&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
function clean(r){return r&&r.redirected?r.blob().then(b=>new Response(b,{status:r.status,statusText:r.statusText,headers:r.headers})):Promise.resolve(r);}
function fromCache(cache,req){return cache.match('./index.html').then(m=>m||cache.match('./')).then(m=>m||cache.match(req,{ignoreSearch:true}));}
function networkFirst(req){return caches.open(CACHE).then(cache=>new Promise(resolve=>{let settled=false;
const finish=r=>{if(!settled&&r){settled=true;resolve(r);}};
const timer=setTimeout(()=>{fromCache(cache,req).then(finish);},3000);
fetch(new Request(req.url,{cache:'no-cache',credentials:'same-origin'})).then(clean).then(res=>{
 if(res&&res.ok){cache.put('./index.html',res.clone()).catch(()=>{});cache.put('./',res.clone()).catch(()=>{});}
 clearTimeout(timer);finish(res);
}).catch(()=>{clearTimeout(timer);fromCache(cache,req).then(m=>finish(m||new Response('<!doctype html><meta charset="utf-8"><title>Karargâh</title><body style="background:#0d0f12;color:#e8eaed;font-family:sans-serif;padding:24px">Çevrimdışı ve önbellek boş. Bağlantı gelince yeniden aç.</body>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}})));});}));}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;let u;try{u=new URL(r.url);}catch(_){return;}
if(u.origin!==self.location.origin)return;
const scope=new URL(self.registration.scope).pathname,p=u.pathname;
if(r.mode==='navigate'||p===scope||p===scope+'index.html')e.respondWith(networkFirst(r));});