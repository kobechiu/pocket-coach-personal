// 每次發布新版時遞增版本，保留同網域其他專案的快取。
const PREFIX = 'pocket-coach:' + self.registration.scope + ':';
const CACHE = PREFIX + 'v15';
const assets = ['index.html', 'style.css', 'logic.js', 'app.js',
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png']
  .map(file => new URL(file, self.registration.scope).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(assets.map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => (k.startsWith(PREFIX) && k !== CACHE) || k.startsWith('pc-v'))
      .map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  const key = url.href === self.registration.scope ? assets[0] : url.href;
  // 只處理本專案的固定檔案。人流 JSON 和外部字型由瀏覽器直接請求。
  if (!assets.includes(key)) return;

  const cache = caches.open(CACHE);
  const cached = cache.then(c => c.match(key)).catch(() => undefined);
  const update = fetch(key, {cache: 'no-cache'});
  event.waitUntil((async () => {
    const response = await update;
    if (response.ok && !response.redirected) {
      await (await cache).put(key, response.clone());
    }
  })().catch(() => {})); // 斷線時保留上一次成功的版本
  event.respondWith(cached.then(hit => hit || update));
});
