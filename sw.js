/* service worker：讓網頁離線也能打開（issue #7）
   - 網頁本身的檔案：先拿快取馬上顯示，同時在背景更新快取（下次打開就是新版）
   - Google Fonts：同上，離線時沿用上次的字型
   - 人數資料（raw.githubusercontent.com）：不快取，直接連網路；連不上就讓網頁顯示「暫時無法取得人數」
   改版時把 VERSION 加一，舊快取會被刪掉 */
const VERSION = 'pc-v1';
const FILES = ['./', 'index.html', 'style.css', 'logic.js', 'app.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', ev => {
  const req = ev.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.hostname === 'raw.githubusercontent.com') return;   // 人數資料一律走網路
  const sameSite = url.origin === location.origin;
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!sameSite && !fonts) return;
  ev.respondWith(caches.open(VERSION).then(async cache => {
    const key = req.mode === 'navigate' ? 'index.html' : req;   // 打開網頁一律用 index.html
    const cached = await cache.match(key, { ignoreSearch: true });
    const fresh = fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') cache.put(key, res.clone());
      return res;
    }).catch(() => cached);
    if (cached) { ev.waitUntil(fresh); return cached; }
    return fresh;
  }));
});
