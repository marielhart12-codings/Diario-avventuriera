const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const saved=new Map(), elements={};
const mockDocument={
  getElementById:id=>elements[id]??=node(),
  addEventListener(){},
  documentElement:{style:{setProperty(){}}}
};
function node(){
  return {value:'',open:false,style:{setProperty(){}},classList:{toggle(){}},showModal(){this.open=true;},close(){this.open=false;}};
}
const context=vm.createContext({
  require,console,assert,document:mockDocument,crypto:require('node:crypto').webcrypto,
  localStorage:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)},
  location:{protocol:'http:',hostname:'test'},navigator:{}, confirm:()=>true,
  alert:t=>{throw Error(t)},setTimeout:()=>0,clearTimeout(){},window:{scrollTo(){}}
});
const get=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const run=code=>vm.runInContext(code,context);
const html=get('index.html');
for(const [,file] of html.matchAll(/<script defer src="([^"]+)"/g))run(get(file));
run(`
assert.match($('content').innerHTML,/Grado Avventura/);
assert.equal(WEEK36.reduce((p,[,n,a,,,b])=>p+n*a*b,0),1280);
assert.equal(WEEK36.reduce((x,[,n,,a])=>x+n*a,0),2100);
assert.equal(rankThreshold36(100),109200);
assert.equal(rankInfo(109199).level,99);
assert.equal(rankInfo(109200).level,100);
assert.match(rankInfo(119200).label,/oltre il grado 100/);
for(let n=2;n<100;n++)assert.ok(rankThreshold36(n+1)-rankThreshold36(n)>rankThreshold36(n)-rankThreshold36(n-1));
for(const page of ['calendar','missions','ach','shop','showcase','notes','profile'])go(page);
assert.equal(longDate36('2026-12-11'),'Venerdì 11 dicembre 2026');

const night='2026-12-11', next='2026-12-12';
s.events.push({id:'night',mid:s.missions[0].id,date:night,start:'23:30',end:'00:30',repeat:[],skip:[]});
assert.equal(occurrences(night)[0].end,'24:00');
assert.equal(occurrences(next)[0].originDay,night);
assert.equal(occurrences(next)[0].id,occurrences(night)[0].id);
assert.equal(occurrences(next)[0].start,'00:00');
go('calendar');
eventDetail('night',night);
durationDialog36('night',night,false);
$('timeMode36').value='planned';
complete36('night',night,false);
assert.equal(sum('p'),20);
assert.equal(xp(),40);
assert.equal(wallets36().small,8);
assert.equal(wallets36().large,12);
assert.equal(s.log.length,1);
assert.equal(aggregate36(s.log,night,night).mission,30);
assert.equal(aggregate36(s.log,next,next).mission,30);
assert.equal(aggregate36(s.log,next,next).count,0);
assert.equal(aggregate36(s.log,next,next).claims.mission,0);
s.missions[0].p=500;
$('timeMode36').value='duration';$('actualH').value='2';$('actualM').value='0';$('estimated36').checked=true;
complete36('night',night,true);
assert.equal(sum('p'),40);
assert.equal(xp(),80);
assert.equal(aggregate36(s.log,next,next).mission,90);
assert.equal(aggregate36(s.log,next,next,'all',false).mission,0);
$('timeMode36').value='unknown';
complete36('night',night,true);
assert.equal(aggregate36(s.log,night,night).unknown,1);
assert.equal(sum('p'),0);
toggleDone('night',night);
assert.equal(s.log.length,0);

s.events.push({id:'fixed',mid:s.missions[1].id,date:night,start:'10:00',end:'11:00'});
finishMission('fixed',night,{minutes:null,estimated:false,actualStart:'10:00'});
assert.equal(sum('p'),30);
assert.equal(xp(),60);
$('timeMode36').value='duration';$('actualH').value='2';$('actualM').value='0';$('estimated36').checked=false;
complete36('fixed',night,true);
assert.equal(sum('p'),30);
assert.equal(xp(),60);

s.events.push({id:'ordinary',kind:'ordinary',name:'Evento',cat:'Salute',date:night,start:'23:50',end:'00:15'});
finishMission('ordinary',night,{minutes:25,estimated:false,actualStart:'23:50'});
assert.equal(aggregate36(s.log,next,next).event,15);
assert.equal(sum('p'),30);

s.ach.push({id:'sample',n:'Prova',mode:'auto',mid:s.missions[1].id,target:1,metric:'hours',p:100});
const achievementIndex=s.ach.length-1;
claim(achievementIndex);claim(achievementIndex);
assert.equal(sum('p'),130);
assert.equal(xp(),60);
undoAch(achievementIndex);assert.equal(sum('p'),30);
restoreAch(achievementIndex);claim(achievementIndex);assert.equal(sum('p'),130);

s.rewards[0].p=20;
const before=wallets36().small;
confirmBuy(0);assert.equal(wallets36().small,before-20);
refund(0,false);assert.equal(wallets36().small,before);
assert.equal(wallets36().small+wallets36().large,sum('p'));
$('share36').value='50';$('transfer36').value='10';saveWallet36();
assert.equal(wallets36().small,before+10);
s.log.push({kind:'mission',p:0,x:rankThreshold36(10),day:today(),id:'synthetic'});
claimRank36(10);claimRank36(10);
assert.equal(s.log.filter(l=>l.kind==='rank').length,1);
assert.match(rankTreasures36(),/Ottenuto il/);
assert.equal((rankTreasures36().match(/locked36/g)||[]).length,9);
stats36();assert.match($('modal').innerHTML,/Ore per tipologia/);

go('missions');
$('catMission36').checked=true;$('catEvent36').checked=true;$('catName36').value='Benessere';
saveCategory36(shared36().indexOf('Salute'),false);
assert.equal(s.events.find(e=>e.id==='ordinary').cat,'Benessere');
assert.equal(s.log.find(l=>l.event==='fixed').cat,'Benessere');
$('catTarget36').value='';saveCategory36(shared36().indexOf('Benessere'),true);
assert.equal(s.events.find(e=>e.id==='ordinary').cat,'');
assert.equal(sum('p'),180);
`);

(async()=>{
  const listeners={}, cached=new Set();
  let simulateOffline=false;
  const cache={
    addAll:async requests=>{for(const r of requests){const key=r.url.split('/').pop()||'./'; const file=r.url==='./'?'index.html':r.url; assert.ok(fs.existsSync(path.join(__dirname,'..',file)),file);cached.add(r.url);}},
    match:async request=>cached.has(typeof request==='string'?request:request.url.replace('https://test/',''))?'cached':undefined
  };
  const sw=vm.createContext({URL,location:{origin:'https://test'},Request:class{constructor(url){this.url=url}},
    caches:{open:async()=>cache,keys:async()=>['avventura-v3.6-phase1'],delete:async key=>assert.equal(key,'avventura-v3.6-phase1')},
    self:{addEventListener:(type,fn)=>listeners[type]=fn,skipWaiting(){},clients:{claim(){}}},
    fetch:async()=>{if(simulateOffline)throw Error('offline');return 'network';}
  });
  vm.runInContext(get('sw.js'),sw);
  const event=(type,request)=>new Promise(resolve=>listeners[type]({request,waitUntil:resolve,respondWith:resolve}));
  await event('install');await event('activate');
  assert.equal(await event('fetch',{method:'GET',mode:'navigate',url:'https://test/'}),'network');
  simulateOffline=true;
  assert.equal(await event('fetch',{method:'GET',mode:'navigate',url:'https://test/'}),'cached');
  assert.equal(await event('fetch',{method:'GET',mode:'same-origin',url:'https://test/treasures/100.webp'}),'cached');
  console.log('PASS avvio, render, calendario, correzioni, statistiche, portafogli, achievements, gradi, categorie e cache simulata');
})().catch(error=>{console.error(error);process.exitCode=1;});
