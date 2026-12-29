const CACHE='nile-cafe-assets-v1';
const MIME={png:'image/png',jpg:'image/jpeg',ogg:'audio/ogg'};
self.addEventListener('install',e=>{self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  const m=url.pathname.match(/\.(png|jpg|ogg)$/);
  if(!m||!url.pathname.includes('/assets/'))return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const hit=await cache.match(e.request.url);
    if(hit)return hit;
    const res=await fetch(e.request.url+'.b64');
    if(!res.ok)return res;
    const text=(await res.text()).trim();
    const bin=atob(text);
    const bytes=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    const out=new Response(bytes,{headers:{'Content-Type':MIME[m[1]],'Cache-Control':'public, max-age=31536000'}});
    cache.put(e.request.url,out.clone());
    return out;
  })());
});
