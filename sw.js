importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
firebase.initializeApp({"apiKey": "AIzaSyD2aCbP39akeWdUlU2FoAmBP13M1Zf-gP4", "authDomain": "dnp-ban-hang.firebaseapp.com", "projectId": "dnp-ban-hang", "storageBucket": "dnp-ban-hang.firebasestorage.app", "messagingSenderId": "747145676839", "appId": "1:747145676839:web:cd0a984e5349874b3e6602"}); firebase.messaging();   // thông báo đẩy chạy nền
/* DNP Bán hàng – service worker v37
   Giao diện: lấy bản mới nhất khi có mạng, mất mạng thì mở bản đã lưu. Dữ liệu luôn lấy trực tiếp từ máy chủ. */
const CACHE = 'dnp-v37';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
