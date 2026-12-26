// The build injects the list of files. Only exact matches are served from cache.
const prefix = 'toolkit-scanner:' + self.registration.scope + ':'
const version = prefix + 1798280000091
const files = ["index.html","document.svg","scan.svg","icon-192.png","icon-512.png","manifest.webmanifest","assets/index-B9s0OUd5.js","assets/index-Cm3z_H8y.css","assets/process-iJaXVifJ.js","assets/scan.worker-CYi_zf3F.js","assets/src-Cn5X47R4.js"].map((file) => new URL(file, self.registration.scope).href)
const home = new URL('index.html', self.registration.scope).href

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(version).then((cache) => cache.addAll(files)))
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== version) await caches.delete(key)
      }
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  const url = event.request.url === self.registration.scope ? home : event.request.url
  if (!files.includes(url)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(version)
      return (await cache.match(url)) || fetch(event.request)
    })(),
  )
})
