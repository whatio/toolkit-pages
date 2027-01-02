
        const prefix = 'qm-' + self.registration.scope + '-'
        const cache = prefix + '1798863253411'
        const urls = ["./","index.html","guide.html","vault.svg","manifest.webmanifest","assets/auth-BiyDFMfI.js","assets/main-ragbDn_b.js","assets/argon-CI17V7b0.js","assets/style-BgpfA0p5.js","assets/argon.worker-K4ra2fE3.js","assets/main-BtLFzn_J.css","assets/style-p8RUzS6D.css"].map(f=>new URL(f,self.registration.scope).href)
        self.oninstall = e => e.waitUntil(caches.open(cache).then(c=>c.addAll(urls)))
        self.onactivate = e => e.waitUntil((async()=>{
          for(const k of await caches.keys()) if(k.startsWith(prefix)&&k!==cache)await caches.delete(k)
          await self.clients.claim()
        })())
        self.onfetch = e => {
          if(e.request.method==='GET' && urls.includes(e.request.url))
            e.respondWith(caches.open(cache).then(c=>c.match(e.request.url,{ignoreVary:true})).then(r=>r || fetch(e.request)))
        }
      