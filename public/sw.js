const CACHE_NAME = "ks-portfolio-assets-v21";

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
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        const fresh = await fetch(req);
        if (fresh && fresh.status === 200) {
          cache.put(req, fresh.clone()).catch(() => {});
        }
        return fresh;
      })
    );
    return;
  }

  // App shell HTML: network with 1.6s fast timeout fallback to cached shell so slow 2G/3G loads immediately
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(req);

        const netPromise = fetch(req)
          .then((res) => {
            if (res && res.status === 200) {
              cache.put(req, res.clone()).catch(() => {});
            }
            return res;
          })
          .catch(() => null);

        if (cached) {
          const timeoutPromise = new Promise<null>((res) => setTimeout(() => res(null), 1600));
          const winner = await Promise.race([netPromise, timeoutPromise]);
          return winner || cached;
        }

        const fresh = await netPromise;
        return fresh || fetch(req);
      })()
    );
  }
});
