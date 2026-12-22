const version='forge-v140'
const scope=new URL(self.registration.scope)
const path=n=>new URL(n,scope).href
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 for(const name of ['./','./manifest.webmanifest','./icon.png']){
 const response=await fetch(path(name),{cache:'reload',redirect:'error'})
 if(!response.ok||name==='./'&&!(await response.clone().text()).includes('FORGE 1.4.0'))throw Error('Invalid shell')
 await cache.put(path(name),response)
 }
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(/^forge-v\d+$/.test(k)&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 let req=e.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==scope.origin)return
 let name=['./','./index.html','./manifest.webmanifest','./icon.png'].find(n=>new URL(n,scope).pathname===url.pathname)
 if(!name)return
 let key=path(name==='./index.html'?'./':name)
 e.respondWith((async()=>{
 let cached=await (await caches.open(version)).match(key)
 if(req.mode!=='navigate'&&cached)return cached
 try{let r=await fetch(req);if(r.status>=500&&cached)return cached;return r}
 catch(err){if(cached)return cached;throw err}
 })())
})
