/* Bấm thông báo: đưa app đang mở lên trước và nhắn nơi cần mở; app chưa mở thì mở kèm đích. Phải đăng ký TRƯỚC Firebase, vì Firebase chỉ đưa app lên chứ không chuyển màn hình. */
self.addEventListener('notificationclick', e => {
  e.stopImmediatePropagation(); e.notification.close();
  const d = e.notification.data || {}, m = d.FCM_MSG || {}, l = d.link || (m.fcmOptions && m.fcmOptions.link) || (m.notification && m.notification.click_action) || '';
  const dich = l.indexOf('#') >= 0 ? l.slice(l.indexOf('#') + 1) : '', tin = { dich, luc: Date.now() };
  e.waitUntil((async () => {
    if (dich) try { await (await caches.open('dnp-tb')).put('dich', new Response(JSON.stringify(tin))); } catch (x) {}
    const ds = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter(c => c.url.indexOf(self.registration.scope) === 0);
    const c = ds.find(x => x.focused) || ds.find(x => x.visibilityState === 'visible') || ds[0];
    if (c) { try { await c.focus(); } catch (x) {} if (dich) c.postMessage({ tbMo: tin }); return; }
    return self.clients.openWindow(self.registration.scope + (dich ? '#' + dich : ''));
  })());
});
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
firebase.initializeApp({"apiKey": "AIzaSyD2aCbP39akeWdUlU2FoAmBP13M1Zf-gP4", "authDomain": "dnp-ban-hang.firebaseapp.com", "projectId": "dnp-ban-hang", "storageBucket": "dnp-ban-hang.firebasestorage.app", "messagingSenderId": "747145676839", "appId": "1:747145676839:web:cd0a984e5349874b3e6602"}); firebase.messaging();   // thông báo đẩy chạy nền
/* Hệ Thống Bán Hàng DNP – service worker v64.3
   Giao diện: lấy bản mới nhất khi có mạng, mất mạng thì mở bản đã lưu. Dữ liệu luôn lấy trực tiếp từ máy chủ. */
const CACHE = 'dnp-v64.7';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'dnp-tb').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  /* mạng trước; quá 3,5 giây mà đã có bản lưu thì mở ngay bản lưu, bản mới tải nền cho lần sau */
  const mang = fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; });
  e.waitUntil(mang.catch(() => 0));
  const luu = () => caches.match(e.request).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : undefined));
  e.respondWith(Promise.race([mang, new Promise((ok, k) => setTimeout(() => k(1), 3500))]).catch(() => luu().then(r => r || mang)));
});
