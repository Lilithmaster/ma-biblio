// Changer VERSION à chaque modification d'un fichier de l'appli (pas pour donnees.json).
const VERSION='mb-4',F=['./','index.html','style.css','app.js','manifest.webmanifest','lune.jpg','titre.woff2','texte-400.woff2','texte-700.woff2','icone-180.png','icone-192.png','icone-512.png','lecteur.js','lecteur.wasm'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(async k=>{const v=k.filter(x=>x.startsWith('mb-')&&x!=VERSION);await Promise.all(v.map(x=>caches.delete(x)));await self.clients.claim();
// Les versions 1 à 3 ne savaient pas se recharger seules : on le fait pour elles.
if(v.some(x=>/^mb-[123]$/.test(x)))for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{})})));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin||u.pathname.endsWith('/donnees.json'))return;
e.respondWith(caches.open(VERSION).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode=='navigate'?c.match('./'):null)||fetch(e.request))))});
