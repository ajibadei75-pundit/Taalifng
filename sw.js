/* Taalif NG service worker. Bump VERSION on each release to refresh caches. */
const VERSION='taalif-v25',PRE=['./','index.html','offline.html','css/styles.css','css/theme.css','css/system.css','css/redesign.css','js/config.js','js/data.js','js/features.js','js/events.js','js/resources.js','js/ui2.js','js/admin2.js','js/lms.js','js/grants.js','js/org.js','js/content.js','js/courses.js','js/auth-extras.js','js/ui.js','images/s1.svg','images/s2.svg','images/s3.svg','images/s4.svg','js/supabase-client.js','js/site.js','js/portal.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/favicon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(PRE)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VERSION).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
if(r.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/api/'))return; /* never cache API, payment or personal data */
if(r.mode==='navigate'){e.respondWith(fetch(r).catch(()=>caches.match('index.html').then(h=>h||caches.match('offline.html'))));return}
e.respondWith(caches.match(r).then(h=>h||fetch(r).then(n=>{const c=n.clone();caches.open(VERSION).then(x=>x.put(r,c));return n})))});

/* Notifications: open the site at the right place when a notification is tapped */
self.addEventListener('notificationclick',function(e){e.notification.close();var u=(e.notification.data&&e.notification.data.url)||'./';
e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){for(var c of list){if('focus' in c){c.navigate&&c.navigate(new URL(u,self.location.origin).href);return c.focus()}}return clients.openWindow(new URL(u,self.location.origin).href)}))});
/* Push (activates when a push server is connected; see README) */
self.addEventListener('push',function(e){var d={};try{d=e.data?e.data.json():{}}catch(x){}e.waitUntil(self.registration.showNotification(d.title||'Taalif NG',{body:d.body||'New update',icon:'icons/icon-192.png',badge:'icons/icon-192.png',data:{url:d.url||'./'}}))});
