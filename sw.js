/* Fit service worker. Offline-first; CACHE changes on every build. */
const CACHE = "fit-9d7f8647de";
const FILES = [
 "./",
 "./index.html",
 "./app.css",
 "./app.js",
 "./icons/apple-touch-icon.png",
 "./icons/favicon-32.png",
 "./icons/icon-192.png",
 "./icons/icon-512.png",
 "./icons/icon-maskable-512.png",
 "./img/armcircles.webp",
 "./img/bwsquat.webp",
 "./img/deadbug.webp",
 "./img/feetpushup.webp",
 "./img/goblet.webp",
 "./img/halo.webp",
 "./img/inclinepushup.webp",
 "./img/jj.webp",
 "./img/jog.webp",
 "./img/kbdeadlift.webp",
 "./img/kneepushup.webp",
 "./img/lunge.webp",
 "./img/ohp.webp",
 "./img/plank.webp",
 "./img/pushup.webp",
 "./img/rdl.webp",
 "./img/renegade.webp",
 "./img/row.webp",
 "./img/sideplank.webp",
 "./img/sideplankknees.webp",
 "./img/swing.webp",
 "./img/thruster.webp",
 "./img/walk.webp",
 "./manifest.json",
 "./app.js?v=9d7f8647de",
 "./app.css?v=9d7f8647de"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("fit-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(req, { ignoreSearch: req.mode === "navigate" });
      const net = fetch(req)
        .then((res) => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        })
        .catch(() => undefined);
      if (hit) {
        event.waitUntil(net);
        return hit;
      }
      const res = await net;
      if (res) return res;
      if (req.mode === "navigate") {
        const idx = await cache.match("./index.html");
        if (idx) return idx;
      }
      return new Response("Offline", { status: 503, statusText: "Offline" });
    }),
  );
});
