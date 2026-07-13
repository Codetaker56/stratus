// Stratus offline shell.
// Same-origin static assets: cache-first (instant offline launch).
// Cross-origin (Open-Meteo, bigdatacloud): untouched -> always live network.
const CACHE = "stratus-v1";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon-180.png", "./fonts/fonts.css"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  // Only same-origin GETs are cached; everything else (weather APIs) falls through to network.
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => hit))
  );
});
