const prefix = "sessions-" + self.registration.scope + "-",
  cache = prefix + "1.0.2";
const files = [
  "./",
  "index.html",
  "app.webmanifest",
  "style.css",
  "glyphs.js",
  "app.js",
  "core.js",
  "games.js",
  "group.js",
  "content.js",
  "arcade.js",
  "quiz.js",
  "bank.js",
  "backup.js",
  "192.png",
  "512.png",
  "mask.png",
  "180.png",
];
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches
      .open(cache)
      .then((c) =>
        c.addAll(files.map((f) => new Request(f, { cache: "reload" }))),
      ),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== cache) await caches.delete(key);
      await clients.claim();
    })(),
  ),
);
// Verwerk alleen de bestanden van deze versie. Andere adressen en
// persoonlijke blobs gaan nooit naar de applicatiecache.
const urls = new Set(files.map(path => new URL(path, self.registration.scope).href));
self.addEventListener("fetch", (event) => {
  if (
    event.request.method === "GET" &&
    urls.has(event.request.url.split("?")[0])
  )
    event.respondWith(
      caches
        .open(cache)
        .then(
          (c) => c.match(event.request, { ignoreSearch: true }),
        )
        .catch(() => undefined)
        .then(hit => hit || fetch(event.request)),
    );
});
