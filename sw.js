const V="roma2027-v13";
const PDF="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
const FONTS="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Marcellus&display=swap";
const LEAF="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/";
const SHELL=[LEAF+"leaflet.min.css",LEAF+"leaflet.min.js","./","index.html","manifest.webmanifest","icon-180.png","icon-512.png",PDF+"pdf.min.js",PDF+"pdf.worker.min.js"];
self.addEventListener("install",e=>e.waitUntil((async()=>{
  const c=await caches.open(V);
  await c.addAll(SHELL);
  try{ const r=await fetch(FONTS); await c.put(FONTS,r.clone()); const css=await r.text();
    await c.addAll([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1])); }catch(_){}
  self.skipWaiting();
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  for(const k of await caches.keys()) if(k.startsWith("roma2027-")&&k!==V) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET") return;
  const own=new URL(e.request.url).origin===location.origin;
  e.respondWith((async()=>{
    const c=await caches.open(V);
    if(own){ // primero la red, para recibir cambios; sin conexión, la copia
      try{ const r=await fetch(e.request); if(r.ok) c.put(e.request,r.clone()); return r; }
      catch(err){ const hit=await c.match(e.request,{ignoreSearch:true}); if(hit) return hit; throw err; }
    }
    return (await c.match(e.request,{ignoreVary:true}))||fetch(e.request);
  })());
});
