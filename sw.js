const SHELL='wai-shell-v2';
const TILES='wai-tiles-v1';
const ASSETS=['./','./index.html','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js','https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js','https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-110m.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==SHELL&&n!==TILES).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
const req=e.request;
if(req.method!=='GET')return;
const url=new URL(req.url);
if(url.hostname==='nominatim.openstreetmap.org')return;
if(url.hostname==='tile.openstreetmap.org'){
e.respondWith(caches.open(TILES).then(async c=>{const hit=await c.match(req.url);if(hit)return hit;try{const r=await fetch(req);if(r.ok)c.put(req.url,r.clone());return r}catch{return new Response('',{status:504})}}));
return;
}
if(url.origin===location.origin){
e.respondWith(fetch(req).then(r=>{const cp=r.clone();caches.open(SHELL).then(c=>c.put(req,cp));return r}).catch(()=>caches.match(req).then(r=>r||caches.match('./index.html'))));
return;
}
e.respondWith(caches.match(req).then(r=>r||fetch(req).then(n=>{const cp=n.clone();caches.open(SHELL).then(c=>c.put(req,cp));return n})));
});
