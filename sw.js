// অফলাইনে অ্যাপ খোলার জন্য। নেট থাকলে নতুন ফাইল আনে, না থাকলে জমানো ফাইল দেয়।
const CACHE='homeo-v1';
const SDK=['app','auth','firestore'].map(n=>`https://www.gstatic.com/firebasejs/10.12.2/firebase-${n}.js`);
self.addEventListener('install',e=>e.waitUntil(
  caches.open(CACHE).then(c=>c.addAll(['./','manifest.json','icon.png',...SDK])).then(()=>self.skipWaiting())
));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||(u.origin!==location.origin&&u.hostname!=='www.gstatic.com'))return;
  const saved=()=>caches.match(e.request,{ignoreSearch:true});
  const net=()=>fetch(e.request).then(r=>{
    if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}
    return r;
  });
  // Firebase-এর ফাইল বদলায় না, তাই জমানোটা আগে
  if(u.hostname==='www.gstatic.com'){e.respondWith(saved().then(c=>c||net()));return;}
  // নিজের ফাইল: নেট ৪ সেকেন্ডে সাড়া না দিলে জমানোটা
  const fresh=net();
  e.waitUntil(fresh.catch(()=>{}));
  e.respondWith(Promise.race([
    fresh,
    new Promise(ok=>setTimeout(ok,4000)).then(saved).then(c=>c||fresh)
  ]).catch(()=>saved()));
});
// নোটিফিকেশনে চাপ দিলে অ্যাপ খুলবে
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():self.clients.openWindow('./')));
});
