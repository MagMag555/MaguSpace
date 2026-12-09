const CACHE = "maguspace-shell-v11";

const APP_SHELL = [
  "/", "/css/style.css", "/css/redesign.css", "/js/app.js",
  "/js/map-status.js", "/js/interface.js", "/manifest.json", "/assets/icon.svg"
];

function isAppShellAsset(url) {
  return url.pathname === "/" || url.pathname === "/index.html" ||
    url.pathname === "/manifest.json" || url.pathname === "/assets/icon.svg" ||
    url.pathname.startsWith("/css/") || url.pathname.startsWith("/js/");
}

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET" || url.origin !== self.location.origin ||
      url.pathname.startsWith("/api/") || !isAppShellAsset(url)) return;

  event.respondWith(fetch(request).then(response => {
    if (response.ok && response.type === "basic") {
      const type = response.headers.get("content-type") || "";
      const size = Number(response.headers.get("content-length") || 0);
      if (/^(text\/|application\/(javascript|json))/.test(type) ||
          (type.includes("image/svg+xml") && (!size || size < 256 * 1024))) {
        event.waitUntil(caches.open(CACHE).then(cache => cache.put(request, response.clone())));
      }
    }
    return response;
  }).catch(async () => {
    const cached = await caches.match(request);
    return cached || new Response("Offline – no cached version is available.", {
      status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" }
    });
  }));
});
