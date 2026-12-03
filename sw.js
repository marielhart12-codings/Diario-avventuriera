const CACHE='avventura-v3.6-final';
const ASSETS=[
  './','index.html','style.css','app.js','storage36.js','features36.js','economy36.js','categories36.js',
  'ranks36.js','stats36.js','calendar36.js','achievements36.js','notes36.js','shop36.js','archive36.js',
  'manifest.json','icon.png','daily.png','archon.png','world.png','gem.png','xp.png','trophy.png',
  'missions.png','calendar.png','shop.png','chest.png',...Array.from({length:10},(_,i)=>'treasures/'+(i+1)*10+'.webp')
];
self.addEventListener('install',event=>event.waitUntil(
  caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())
));
self.addEventListener('activate',event=>event.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('avventura-')&&key!==CACHE)
    .map(key=>caches.delete(key)))).then(()=>self.clients.claim())
));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||new URL(request.url).origin!==location.origin)return;
  event.respondWith(caches.open(CACHE).then(async cache=>{
    if(request.mode==='navigate'){
      try{return await fetch(request);}
      catch{return (await cache.match(request,{ignoreSearch:true}))||(await cache.match('index.html'));}
    }
    return (await cache.match(request))||fetch(request);
  }));
});
