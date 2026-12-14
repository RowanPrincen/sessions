const prefix = "sessions-" + self.registration.scope + "-",
  cache = prefix + "1.0.0";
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
self.addEventListener("fetch", (event) => {
  if (
    event.request.method === "GET" &&
    event.request.url.startsWith(self.registration.scope)
  )
    event.respondWith(
      caches
        .open(cache)
        .then(
          async (c) =>
            (await c.match(event.request, { ignoreSearch: true })) ||
            fetch(event.request),
        ),
    );
});
