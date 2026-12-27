#!/bin/sh
# Оновлює sw.js: запусти перед кожною публікацією
cd "$(dirname "$0")"
F=$(find . -type f \( -path './cover/*' -o -path './fonts/*' -o -path './js/*' -o -name 'icon-*' -o -name '*.css' -o -name 'manifest.json' -o -name 'index.html' \) | sort)
P=$(find ./img -type f | sort)
V=$(cat $F | sha256sum | cut -c1-10); I=$(cat $P | sha256sum | cut -c1-10)
{ echo "const V = 'book-$V', FILES = ['./',"; echo "$F" | grep -v index.html | sed "s#^\./#  '#; s#\$#',#"; echo "], IMG = 'book-img-$I', PICS = ["; echo "$P" | sed "s#^\./#  '#; s#\$#',#"; cat <<'J'
];
// Малюнки лежать окремо: якщо вони не змінились, нова версія їх не завантажує вдруге
const put = (n, l) => caches.open(n).then(c => c.keys().then(k => k.length < l.length && c.addAll(l.map(f => new Request(f, { cache: 'reload' })))));
self.addEventListener('install', e => e.waitUntil(Promise.all([put(V, FILES), put(IMG, PICS)]).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('book-') && x !== V && x !== IMG).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(u.pathname.includes('/img/') ? IMG : V).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
J
} > sw.js
