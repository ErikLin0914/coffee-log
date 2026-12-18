// 咖啡沖煮紀錄 離線殼：把這頁的檔案存在手機上，沒網路也能開。只處理同一個網址的檔案，不碰你的紀錄。
const V = "coffee-shell-2026-12-18g";
const FILES = ["./", "./index.html", "./app.js", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  const key = req.mode === "navigate" ? "./index.html" : req;
  // 先用手機上存的版本（快、離線也能開），同時在背景抓新版存起來，下次打開就是新版
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(key, { ignoreSearch: true });
    const net = fetch(req).then(r => { if (r.ok && r.type === "basic") c.put(key, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || new Response("離線中，而且這個檔案還沒存到手機上。", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }));
});
