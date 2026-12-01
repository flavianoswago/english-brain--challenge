const CACHE_NAME = "english-brain-challenge-shell-v1";
const OFFLINE_URL = "/offline";
const STATIC_PREFIX = "/_next/static/";

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all([OFFLINE_URL, "/manifest.webmanifest", "/ebc-icon.svg", "/icon-192.png", "/icon-512.png"].map(async (url) => {
      try { await cache.add(url); } catch { /* Keep the worker installable if one optional asset is unavailable. */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith("english-brain-challenge-shell-") && name !== CACHE_NAME).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith(STATIC_PREFIX) || url.pathname === "/manifest.webmanifest" || url.pathname === "/ebc-icon.svg" || url.pathname === "/icon-192.png" || url.pathname === "/icon-512.png") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    })());
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (url.pathname === OFFLINE_URL && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(OFFLINE_URL, response.clone());
        }
        return response;
      }
      catch {
        const cache = await caches.open(CACHE_NAME);
        const offlinePage = url.pathname === OFFLINE_URL ? await cache.match(OFFLINE_URL) : null;
        if (offlinePage) return offlinePage;
        return Response.redirect(new URL(OFFLINE_URL, self.location.origin), 302);
      }
    })());
  }
});
