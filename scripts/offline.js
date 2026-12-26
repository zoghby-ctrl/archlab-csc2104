/* global version,prefix,core,slides */
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      await cache.addAll(
        core.map((url) => new Request(url, { cache: "reload" })),
      );
      await self.skipWaiting();
    })(),
  ),
);
async function send(value) {
  for (const client of await self.clients.matchAll()) client.postMessage(value);
}
let saving;
async function preload() {
  const c = await caches.open(version);
  const present = new Set((await c.keys()).map((r) => new URL(r.url).pathname));
  const missing = slides.filter((url) => !present.has(url));
  if (missing.length) await send("core");
  for (let i = 0; i < missing.length; i += 8)
    await c.addAll(missing.slice(i, i + 8));
  await send("ready");
}
function ensureSlides() {
  if (!saving)
    saving = preload()
      .catch(() => send("core"))
      .finally(() => {
        saving = null;
      });
  return saving;
}
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      await self.clients.claim();
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== version) await caches.delete(key);
      await ensureSlides();
    })(),
  ),
);
self.addEventListener("message", (e) => {
  if (e.data === "status") e.waitUntil(ensureSlides());
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const key = url.pathname === core[0] + "index.html" ? core[0] : url.pathname;
  if (!core.includes(key) && !slides.includes(key)) return;
  e.respondWith(
    (async () => {
      const c = await caches.open(version),
        hit = await c.match(key);
      if (hit) return hit;
      const response = await fetch(e.request);
      if (response.ok) await c.put(key, response.clone());
      return response;
    })(),
  );
});
