const CACHE_NAME = "ks-portfolio-assets-v23";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Heavy static assets (3D models, textures, images, audio, PDFs, kits): cache-first for low-net speed
  if (url.pathname.includes("/assets/")) {
    if (req.headers.get("range")) return;

    event.respondWith(
      (async () => {
        try {
          const cache = await caches.open(CACHE_NAME);
          const cached = await cache.match(req);
          if (cached) return cached;
          const fresh = await fetch(req);
          if (fresh && fresh.ok) {
            cache.put(req, fresh.clone()).catch(() => {});
          }
          return fresh;
        } catch {
          return fetch(req);
        }
      })()
    );
    return;
  }

  // App shell HTML: network with 1.6s fast timeout fallback to cached shell so slow 2G/3G loads immediately
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        let cached = null;
        try {
          const cache = await caches.open(CACHE_NAME);
          cached = (await cache.match(req)) || (await cache.match("./index.html"));

          const netPromise = fetch(req)
            .then((res) => {
              if (res && res.ok) {
                cache.put(req, res.clone()).catch(() => {});
              }
              return res;
            })
            .catch(() => null);

          if (cached) {
            const timeoutPromise = new Promise((res) => setTimeout(() => res(null), 1600));
            const winner = await Promise.race([netPromise, timeoutPromise]);
            return winner || cached;
          }

          const fresh = await netPromise;
          return fresh || fetch(req);
        } catch {
          return cached || fetch(req);
        }
      })()
    );
  }
});
