const VERSION = "v2";
const SHELL_CACHE = `english-brain-challenge-shell-${VERSION}`;
const PAGE_CACHE = `english-brain-challenge-pages-${VERSION}`;
const OFFLINE_URL = "/offline";
const CORE_ASSETS = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/ebc-icon.svg",
  "/icon-192.png",
  "/icon-512.png",
  "/icon-maskable-512.png",
  "/apple-touch-icon.png",
];
const SAFE_PAGE_PATHS = new Set([
  "/",
  "/lessons",
  "/grammar",
  "/vocabulary",
  "/spelling",
  "/punctuation",
  "/reading",
  "/flashcards",
  "/quizzes",
  "/offline",
  "/accessibility",
]);
const ICON_PATHS = new Set(CORE_ASSETS.slice(1));

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await Promise.all(CORE_ASSETS.map(async (url) => {
      try { await cache.add(url); } catch { /* Installation still works if an optional asset is unavailable. */ }
    }));
    // Do not skip waiting: the app asks before applying an update.
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith("english-brain-challenge-") && name !== SHELL_CACHE && name !== PAGE_CACHE).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  if (event.data?.type !== "ACTIVATE_APP_UPDATE") return;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const examOpen = windows.some((client) => {
      try { return /^\/exams\/\d+\/?$/.test(new URL(client.url).pathname); }
      catch { return false; }
    });
    if (examOpen) {
      for (const client of windows) client.postMessage({ type: "APP_UPDATE_DEFERRED", reason: "exam" });
      return;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || request.headers.has("range")) return;

  if (url.pathname.startsWith("/_next/static/") || ICON_PATHS.has(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok && response.type === "basic") await cache.put(request, response.clone());
      return response;
    })());
    return;
  }

  if (request.mode !== "navigate") return;
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      const safePage = SAFE_PAGE_PATHS.has(url.pathname) && !url.search && response.ok && response.type === "basic";
      const cacheControl = response.headers.get("cache-control") || "";
      if (safePage && !/private|no-store/i.test(cacheControl)) {
        const cache = await caches.open(PAGE_CACHE);
        await cache.put(url.pathname, response.clone());
      }
      return response;
    } catch {
      const pageCache = await caches.open(PAGE_CACHE);
      if (SAFE_PAGE_PATHS.has(url.pathname)) {
        const savedPage = await pageCache.match(url.pathname);
        if (savedPage) return savedPage;
      }
      const shellCache = await caches.open(SHELL_CACHE);
      const offlinePage = await shellCache.match(OFFLINE_URL);
      if (offlinePage) return offlinePage;
      return new Response("You are offline. Reconnect to continue.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }
  })());
});
