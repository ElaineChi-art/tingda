const C='v1797593104854',F=['./','d.json?v=1797593104854','py.json?v=1797593104854','m.json','i.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 if(r.mode!=='navigate'){e.respondWith(caches.match(r).then(x=>x||fetch(r)));return}
 // 網頁本身：2.5 秒內拿不到新的，就用手機裡整套存好的
 e.respondWith(Promise.race([fetch(r,{cache:'no-cache'}).then(x=>x.ok?x:Promise.reject()),new Promise((_,j)=>setTimeout(j,2500))]).catch(()=>caches.match('./').then(x=>x||fetch(r))))})