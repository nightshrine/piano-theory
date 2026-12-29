/* いつも新しい版を先に取りに行き、通信できないときだけ、前に開いたときの控えを使う */
const C='piano-theory';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request, u=new URL(r.url); if(r.method!=='GET') return;
  const font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname); if(u.origin!==location.origin&&!font) return;
  if(font){ e.respondWith(caches.open(C).then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{ if(x.ok||x.type==='opaque') c.put(r,x.clone()); return x; })))); return; }
  const key=u.origin+u.pathname;   /* 版の番号（?v=）は控えの名前に入れない */
  e.respondWith(fetch(r).then(x=>{ if(x.ok) { const y=x.clone(); e.waitUntil(caches.open(C).then(c=>c.put(key,y))); } return x; }).catch(()=>caches.open(C).then(c=>c.match(key)).then(m=>m||Response.error())));
});
