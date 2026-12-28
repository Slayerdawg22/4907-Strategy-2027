const CACHE_NAME = "strategy-4907-shell-v14";
const FONT_CACHE_NAME = "strategy-4907-fonts-v14";

const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest?v=3",
  "./scouting-data.json",
  "./data/history/2026-bundle.json",
  "./data/auto-paths.json",
  "./data/frc-teams.json",
  "./vendor/tailwindcss.js",
  "./icons/favicon-32.png?v=3",
  "./icons/apple-touch-icon.png?v=3",
  "./icons/icon-192.png?v=3",
  "./icons/icon-512.png?v=3",
  "./icons/icon-512-maskable.png?v=3"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== FONT_CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Bypass live FRC data APIs so app handles live fetch + localStorage offline cache directly
  if (
    url.hostname.includes("statbotics.io") ||
    url.hostname.includes("thebluealliance.com")
  ) {
    return;
  }

  // Cache Google Fonts stylesheets & font files for offline arena typography
  if (
    url.hostname === "fonts.googleapis.com" ||
    url.hostname === "fonts.gstatic.com"
  ) {
    event.respondWith(
      caches.open(FONT_CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request);
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && (response.ok || response.type === "opaque")) {
              cache.put(request, response.clone());
            }
            return response;
          })
          .catch(() => cached);
        return cached || networkFetch;
      })
    );
    return;
  }

  // Same-origin app shell:
  // - HTML navigation uses Network-First with fast 2.5s timeout fallback to cache (fresh updates online, instant offline fallback)
  // - Static data/vendor/icons use Stale-While-Revalidate for instant arena launch
  if (url.origin === self.location.origin) {
    const isHtmlDoc = request.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("/index.html");
    if (isHtmlDoc) {
      event.respondWith(
        caches.open(CACHE_NAME).then(async (cache) => {
          const cached = (await cache.match(request)) || (await cache.match("./index.html"));
          const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
          const timer = controller ? setTimeout(() => controller.abort(), 2500) : null;
          try {
            const res = await fetch(request, controller ? { signal: controller.signal } : undefined);
            if (timer) clearTimeout(timer);
            if (res && res.ok && !res.redirected) {
              cache.put("./index.html", res.clone());
              cache.put(request, res.clone());
              return res;
            }
          } catch (e) {
            if (timer) clearTimeout(timer);
          }
          return cached || fetch(request);
        })
      );
      return;
    }

    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request);

        const networkFetch = fetch(request)
          .then((response) => {
            if (response && response.ok && !response.redirected) {
              cache.put(request, response.clone());
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    );
  }
});
