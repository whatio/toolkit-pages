const build = 1798281611544
const scope = self.registration.scope
const prefix = 'toolkit-scanner:' + scope + ':'
const version = prefix + build
const files = ["index.html","document.svg","scan.svg","icon-192.png","icon-512.png","manifest.webmanifest","assets/index-Bt1AEK-9.js","assets/index-C0olKc9n.css","assets/process-CsL7jxgJ.js","assets/scan.worker-CYi_zf3F.js","assets/src-BMHW0P4J.js"].map((file) => new URL(file, scope).href)
const home = new URL('index.html', scope).href

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version)
      // Cache a complete release before taking control of any existing tabs.
      await Promise.all(
        files.map(async (file) => {
          const response = await fetch(file + '?build=' + build, { cache: 'no-store' })
          if (!response.ok) throw new Error('Failed to cache ' + file)
          await cache.put(file, response)
        }),
      )
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // A scanner tab with unsaved pages can still request the previous PDF chunk.
      const old = (await caches.keys()).filter((k) => k.startsWith(prefix) && k !== version)
      for (const key of old.slice(0, -1)) await caches.delete(key)
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('message', (event) => {
  if (event.data === 'get-build') event.source?.postMessage({ type: 'scanner-build', build })
})

async function navigate() {
  // Do not pin the HTML entry to the first version that installed the app.
  try {
    const response = await fetch(home + '?visit=' + Date.now(), { cache: 'no-store' })
    if (response.ok) return response
  } catch {
    /* Offline */
  }
  return (await caches.open(version)).match(home)
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  url.search = ''
  if (event.request.mode === 'navigate' && (url.href === scope || url.href === home)) {
    event.respondWith(navigate())
  } else if (files.includes(url.href)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(version)
        return (await cache.match(url.href)) || fetch(event.request)
      })(),
    )
  } else if (url.href.startsWith(scope + 'assets/')) {
    event.respondWith(
      (async () => {
        const previous = (await caches.keys()).find((key) => key.startsWith(prefix) && key !== version)
        const cached = previous && (await caches.match(url.href, { cacheName: previous }))
        return cached || fetch(event.request)
      })(),
    )
  }
})
