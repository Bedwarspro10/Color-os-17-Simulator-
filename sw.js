const V='oplusui17-home-v13';
const FILES=['./','index.html','style.css','icons.js','app.js','lock.js','cc.js','home.js','home.css','settings.css','settings.js','lock.css','cc.css','assets/wallpaper.jpg','assets/flashlight_coe.coz','assets/settings.png','assets/playstore.png','assets/phone.png','assets/messages.png','assets/gallery.png','assets/shot.png','assets/weather.png','assets/calc.png','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c)).catch(()=>{});return r}).catch(()=>caches.match(e.request)))});
