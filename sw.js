// Lets the game open with no signal. Tries the network first, so updates always arrive.
const NAME = 'swarmfighter-0.9.0';
const FILES = ['./', 'manifest.json', 'src/main.js', 'src/sim.js', 'src/pace.js', 'src/bot.js', 'src/art.js', 'src/leader.js', 'src/fleet.js', 'src/sound.js', 'src/goals.js', 'src/daily.js', 'src/card.js', 'fonts/title.woff2', 'fonts/text.woff2', 'icons/icon-180.png', 'icons/icon-192.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('swarmfighter-') && k !== NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(NAME).then((c) => c.put(e.request, k)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || Response.error())));
});
