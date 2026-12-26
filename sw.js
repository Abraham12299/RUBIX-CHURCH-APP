// Keeps the choice page working without internet. Each app has its own sw.js in its folder.
const C='rubix-home-1',F=['./', 'index.html', 'ui.js', 'fonts.css', 'fonts/archivo-latin.woff2', 'fonts/inter-latin.woff2', 'pictures/media-dark.webp', 'pictures/media-light.webp', 'pictures/personal-dark.webp', 'pictures/personal-light.webp'];
const OLD=/^rubix-(media|personal)-[1-5]$/; // left over from early versions that lived in this folder
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>OLD.test(x)||(x.startsWith('rubix-home')&&x!==C)).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope)||/^(media|personal)\//.test(e.request.url.slice(self.registration.scope.length)))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
