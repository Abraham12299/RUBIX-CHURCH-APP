// Keeps the app working without internet. Change the number when you upload a new version.
const C='rubix-media-14',F=['./','index.html','app.js','scripture.js','store.js','ui.js','live.js','peerjs.js','fonts.css','fonts/archivo-latin-ext.woff2','fonts/archivo-latin.woff2','fonts/inter-latin-ext.woff2','fonts/inter-latin.woff2','fonts/kalam-latin-400.woff2','fonts/kalam-latin-700.woff2','fonts/kalam-latin-ext-400.woff2','fonts/kalam-latin-ext-700.woff2','fonts/spline-sans-mono-latin-ext.woff2','fonts/spline-sans-mono-latin.woff2','bible/kjv.js','bible/bsb.js','icon.svg','icon-180.png','icon-192.png','icon-512.png','manifest.webmanifest','follow.js','qr.js','remote.html','studio.js','camera.html'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('rubix-media')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const big=/bible\//.test(e.request.url);
  const net=()=>fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r});
  e.respondWith(big?caches.match(e.request).then(r=>r||net()):net().catch(()=>caches.match(e.request)))});
