self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(ws=>ws.length?ws[0].focus():clients.openWindow('/')))})
const arcadeCache='squad-arcade-1'
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(arcadeCache)
 await cache.add(new Request('/arcade',{cache:'reload'}))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||url.origin!==location.origin||e.request.mode!=='navigate'||!['/','/arcade'].includes(url.pathname))return
 e.respondWith((async()=>{
 const cache=await caches.open(arcadeCache)
 try{
 const res=await fetch(e.request)
 if(res.status>=500)throw Error()
 if(url.pathname==='/arcade'&&res.ok&&res.headers.get('content-type')?.includes('text/html'))await cache.put('/arcade',res.clone())
 return res
 }catch{return await cache.match('/arcade')||Response.error()}
 })())
})
