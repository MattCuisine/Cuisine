// Permet à la page et aux recettes de fonctionner même sans wifi.
// Stratégie : on essaie toujours le réseau d'abord, et on se rabat sur la copie gardée en cache.
var CACHE = 'cuisine-v1';
var FICHIERS = ['./', './index.html', './recettes.txt', './icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(FICHIERS); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (cles) {
      return Promise.all(cles.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return; // la météo n'est pas gérée ici
  e.respondWith(
    fetch(req).then(function (rep) {
      if (rep && rep.ok) {
        var copie = rep.clone();
        caches.open(CACHE).then(function (c) { c.put(req.url, copie); });
      }
      return rep;
    }).catch(function () {
      return caches.match(req.url).then(function (r) { return r || caches.match('./index.html'); });
    })
  );
});
