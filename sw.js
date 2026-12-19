// 오프라인(비행기모드)에서도 일정표가 열리도록 페이지와 글꼴을 기기에 저장하는 서비스워커
const CACHE = 'sapporo-v1';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-180.png', './icon-512.png'];
const FONT_HOST = 'cdn.jsdelivr.net';

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // 페이지 자체: 온라인이면 최신본을 받아 저장, 오프라인이면 저장본 사용
  if (url.origin === self.location.origin) {
    const network = fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    });
    const fromCache = () => caches.match(req, { ignoreSearch: true })
      .then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));
    // 네트워크가 느리면(4초) 저장본을 먼저 보여줌
    const slow = new Promise(resolve => setTimeout(resolve, 4000)).then(fromCache);
    event.respondWith(
      Promise.race([network.catch(fromCache), slow.then(hit => hit || network)])
        .then(res => res || network)
        .catch(() => fromCache().then(hit => hit || Response.error()))
    );
    return;
  }

  // Pretendard 글꼴(CSS·폰트 파일): 한 번 받으면 기기 저장본 사용
  if (url.hostname === FONT_HOST) {
    event.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      }))
    );
  }
  // 그 외(온라인 저장소 등)는 서비스워커가 관여하지 않음
});
