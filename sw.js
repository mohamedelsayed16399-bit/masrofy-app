// service worker لـmasrofy-app — التحديثات توصل للمستخدم على طول، والأوفلاين كامل (الصفحة + الأيقونات)
const CACHE = 'masrofy-app-v9';
const PREFIX = 'masrofy-app-';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
function isOwnCache(k) { return k.startsWith(PREFIX) && k !== CACHE; }
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter(isOwnCache).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
// الصفحة: الشبكة الأول (أي تحديث يوصل فورًا)، والكاش بديل لما النت يقع.
// الملفات الثابتة (أيقونات، manifest، install.js): الكاش الأول للسرعة، وبتتحدّث مع كل نسخة كاش جديدة.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;
  const isDoc = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isDoc) {
    e.respondWith(
      fetch(req).then((res) => { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp).catch(() => {})); return res; })
        .catch(() => caches.match(req).then((m) => m || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then((m) => m || fetch(req).then((res) => { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp).catch(() => {})); return res; }))
      .catch(() => new Response('offline', { status: 504, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }))
  );
});
