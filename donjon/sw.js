/* Donjon vivant : le jeu s'ouvre même sans réseau, et chaque nouvelle version arrive seule.
   Une version est un tout : on la télécharge entière, puis on range l'ancienne. On ne touche qu'à nos propres tiroirs : d'autres jeux peuvent vivre à la même adresse. */
const NOM='donjon-vivant-',V=NOM+'4a303024cb',FICHIERS=["./", "jeu-bc7649f682.js", "jeu-35fe8d422f.css", "manifest.webmanifest", "icone-180-aaf19ce9.png", "icone-192-97593b38.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(FICHIERS.map(u=>fetch(u,{cache:'reload'}).then(r=>{if(!r.ok)throw new Error(u);return c.put(u,r)})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith(NOM)&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
