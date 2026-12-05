/* Ridens Eğitim Oyunu — bildirim service worker'ı (önbellekleme yapmaz) */
self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("push",e=>{
  let d={};
  try{ d=e.data?e.data.json():{}; }catch(x){ d={title:"Ridens Eğitim Oyunu",body:e.data?e.data.text():""}; }
  e.waitUntil(self.registration.showNotification(d.title||"Ridens Eğitim Oyunu",{body:d.body||"",icon:"icons/icon-192.png",badge:"icons/icon-192.png",tag:d.tag||"ridens",data:{url:d.url||"./index.html"}}));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||"./index.html";
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{ for(const c of cs){ if("focus" in c) return c.focus(); } return self.clients.openWindow(url); }));
});
