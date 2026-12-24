const C='animego-v3',L='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.';
const FILES=['./','index.html','style.css','app.js','game.js','data.js','save.js','audio.js','spots.js','manifest.webmanifest','icon.png',L+'js',L+'css'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES))));
// Network first so updates arrive; cache is the offline fallback. Map tiles are not cached.
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||e.request.url.includes('tile.openstreetmap'))return;
 e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))});
