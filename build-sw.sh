#!/bin/sh
# Оновлює sw.js: запусти перед кожною публікацією
cd "$(dirname "$0")"
F=$(find . -type f \( -path './img/*' -o -path './cover/*' -o -path './fonts/*' -o -path './js/*' -o -name 'icon-*' -o -name '*.css' -o -name 'manifest.json' -o -name 'index.html' \) | sort)
V=$(cat $F | sha256sum | cut -c1-10)
{ echo "const V = 'book-$V', FILES = ['./',"; echo "$F" | grep -v index.html | sed "s#^\./#  '#; s#\$#',#"; cat <<'J'
];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('book-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
J
} > sw.js
