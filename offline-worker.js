// CACHE and PATHS are generated from the built files. Only public assets are cached.
self.addEventListener("install",event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(PATHS.map(path=>new Request(path,{cache:"reload"})));
  await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())
    if((key.startsWith("bigyellowbutton-kit-") || key.startsWith("unfaff-kit-")) && key!==CACHE) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
  const req=event.request;
  const url=new URL(req.url);
  if(req.method!=="GET" || url.origin!==location.origin) return;
  const known=PATHS.includes(url.pathname);
  if(!known && req.mode!=="navigate") return;
  event.respondWith(fetch(req).catch(async()=>{
    if(!known) return Response.redirect(new URL("/offline/",location.origin).href);
    return await caches.match(url.pathname,{cacheName:CACHE}) || Response.error();
  }));
});
