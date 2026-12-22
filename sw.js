// Garde toute l'application sur l'appareil. Changer VERSION à chaque mise à jour.
const VERSION = 'elan-2';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'fonts/archivo.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'vendor/three.bundle.js', 'vendor/body.js',
  ...['figure', 'poses', 'exos', 'programme', 'store', 'ui', 'jour', 'etudes', 'sport', 'player', 'stats', 'app'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('elan-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, {ignoreSearch: true})).then(r => r || fetch(e.request)));
});
