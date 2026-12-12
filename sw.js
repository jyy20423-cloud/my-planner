const V = 'mp-shell-v3';
const FONTS = 'mp-fonts';
const SHELL = ['./', './index.html', './tv.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './icon-tv-180.png',
  'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== V && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  // Google 서버(데이터)는 건드리지 않음
  if (u.hostname.endsWith('google.com') || u.hostname.endsWith('googleusercontent.com')) return;
  // 글꼴: 한 번 받으면 기기에 보관
  if (u.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(caches.open(FONTS).then(c => c.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok || r.type === 'opaque') c.put(req, r.clone());
      return r;
    }))));
    return;
  }
  // 앱 화면: 인터넷이 되면 새 버전, 안 되면 저장해 둔 화면
  if (u.origin === location.origin) {
    e.respondWith(fetch(req).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(req, cp)); }
      return r;
    }).catch(() => caches.match(req, { ignoreSearch: true })
      .then(hit => hit || caches.match(u.pathname.endsWith('tv.html') ? './tv.html' : './index.html'))));
  }
});
