const CACHE = "tischzeit-v14";
const files = [
  "./",
  "index.html",
  "tag.html",
  "monat.html",
  "anmelden.html",
  "kalender.html",
  "style.css",
  "tischzeit-14.css",
  "tischzeit-14.js",
  "manifest.webmanifest",
  "favicon.svg",
  "favicon.png",
  "apple-touch-icon.png",
  "herbs.svg",
  "app192.png",
  "app512.png",
  "fonts/dm-sans.woff2",
  "fonts/fraunces.woff2",
  ...Array.from({ length: 6 }, (_, i) => "menu" + i + ".webp"),
  ...Array.from({ length: 13 }, (_, i) => "food" + i + ".webp"),
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(
        files.map(
          (f) =>
            new Request(new URL(f, self.registration.scope), {
              cache: "reload",
            }),
        ),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith("tischzeit-v") && key !== CACHE)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope))
    return;
  const url = new URL(req.url);
  url.search = "";
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(url.href)) || fetch(req);
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "calendar-check")
    event.ports[0]?.postMessage("calendar-ready");
});
