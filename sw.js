// Service worker de la carte web GMQ722 TP3
// Fichiers locaux : mis en cache, puis mis à jour en arrière-plan.
// Tuiles du fond de carte : réseau d'abord, cache si hors ligne.
const VERSION = 'tp3-v1';
const APP = 'app-' + VERSION;
const TUILES = 'tuiles-' + VERSION;
const BASE = [
  './', './index.html', './manifest.webmanifest',
  './css/leaflet.css', './css/qgis2web.css', './css/fontawesome-all.min.css', './css/leaflet.photon.css',
  './js/qgis2web_expressions.js', './js/leaflet.js', './js/leaflet-svg-shape-markers.min.js',
  './js/leaflet.rotatedMarker.js', './js/leaflet.pattern.js', './js/leaflet-hash.js',
  './js/Autolinker.min.js', './js/rbush.min.js', './js/labelgun.min.js', './js/labels.js', './js/leaflet.photon.js',
  './data/points_site_1.js', './data/ligne_site_2.js', './data/polygone_site_repare_3.js',
  './data/repere_71K5261_4.js', './data/mesures_repere_5.js',
  './icons/icon-192.png', './icons/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(APP).then((c) => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((cles) => Promise.all(
      cles.filter((k) => k !== APP && k !== TUILES).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    e.respondWith(
      caches.open(APP).then((c) => c.match(req).then((enCache) => {
        const reseau = fetch(req).then((rep) => { if (rep.ok) c.put(req, rep.clone()); return rep; }).catch(() => enCache);
        return enCache || reseau;
      }))
    );
  } else {
    e.respondWith(
      fetch(req).then((rep) => {
        const copie = rep.clone();
        caches.open(TUILES).then((c) => c.put(req, copie));
        return rep;
      }).catch(() => caches.match(req))
    );
  }
});
