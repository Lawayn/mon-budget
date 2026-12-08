// Permet à l'application de fonctionner hors connexion.
// Ne stocke que le code de l'application, jamais vos données.
const CACHE = 'mon-budget-v15';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'montserrat.woff2', 'icon.svg', 'icons/classique-192.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Réseau d'abord, en revalidant toujours auprès du serveur (mises à jour immédiates),
// copie locale si hors connexion.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const noCache = req.cache === 'no-store' || req.cache === 'reload';
  e.respondWith(
    fetch(req.url, {cache: noCache ? req.cache : 'no-cache', credentials: 'same-origin'}).then(r => {
      if (r.ok && !req.url.includes('version.txt')) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return r;
    }).catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match('index.html')))
  );
});
