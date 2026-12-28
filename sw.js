const CACHE_NAME = "strategy-4907-shell-v11";
const FONT_CACHE_NAME = "strategy-4907-fonts-v11";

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

  // Same-origin app shell: Stale-While-Revalidate for instant launch on weak arena cellular
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached =
          (await cache.match(request)) ||
          (request.mode === "navigate" ? await cache.match("./index.html") : null);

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
