// Театральний щоденник: офлайн-оболонка застосунку.
// Сторінку беремо з мережі (щоб одразу бачити нову версію), а без інтернету — з кешу.
const CACHE = 'td-v6'
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png']

self.addEventListener('install', (e) => {
  // разом зі сторінкою кладемо в кеш і файли збірки, на які вона посилається
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    await c.addAll(SHELL)
    const html = await (await c.match('./index.html')).text()
    const files = [...html.matchAll(/(?:src|href)="\.?\/?(assets\/[^"]+)"/g)].map((m) => './' + m[1])
    await c.addAll(files).catch(() => {})
  }).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== location.origin) return // Supabase, Google та шрифти — напряму
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); return res })
      .catch(() => caches.match('./index.html', { ignoreVary: true }).then((r) => r || caches.match('./'))))
    return
  }
  // файли збірки мають хеш у назві — їх можна брати з кешу; решту оновлюємо у фоні
  const hashed = url.pathname.includes('/assets/')
  e.respondWith(caches.match(req, { ignoreVary: true }).then((hit) => {
    const net = fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)) } return res }).catch(() => hit)
    if (hit) { if (!hashed) e.waitUntil(net); return hit }
    return net
  }))
})
