// 오프라인에서도 열리도록 앱 파일을 저장해 둔다.
// 서버가 오류(404 등)를 돌려주면 저장해 둔 파일을 대신 쓴다. 그래서 저장소가 없어져도 설치된 앱은 계속 열린다.
const CACHE = 'mycard-v5';
const FILES = ['./', 'index.html', 'qr.js', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'og.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // 휴대폰 브라우저가 10분간 옛 파일을 재사용하지 않도록 항상 서버에 새 버전이 있는지 확인한다
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (!r.ok) return caches.match(e.request, { ignoreSearch: true }).then(m => m || r);
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
