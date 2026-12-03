const EARTH36 = {name:'Terra', max:100, annualXP:109200};
const milestones36 = [
  ['Viaggiatore','Bussola del viaggiatore','Il simbolo dell’inizio di una grande avventura.','#aabbd1'],
  ['Esploratore','Lanterna dell’esploratore','Una luce che accompagna il cammino.','#81c9a8'],
  ['Avventuriero','Piuma della perseveranza','Simbolo della costanza e della determinazione.','#87bbed'],
  ['Avventuriero esperto','Clessidra del tempo','Rappresenta il tempo investito nei propri obiettivi.','#ada5ed'],
  ['Maestro d’avventura','Calice della conquista','Simbolo dei grandi traguardi raggiunti.','#c2a3e4'],
  ['Avventuriero leggendario','Corona delle stelle','Il riconoscimento del cammino compiuto.','#e6c478'],
  ['Custode dei regni','Chiave dei sette regni','Apre la via a nuovi territori.','#e4aa80'],
  ['Eroe della Terra','Scudo del guardiano','Custodisce i progressi conquistati.','#e49b94'],
  ['Sovrano degli orizzonti','Scettro dell’orizzonte','Celebra le mete che sembravano lontane.','#efd58a'],
  ['Leggenda della Terra','Cuore del mondo','Il tesoro conclusivo del capitolo Terra.','#8adac5']
];
// L’arrotondamento cumulativo mantiene esatta la soglia annuale.
function rankThreshold36(n, chapter=EARTH36) {
  const steps=chapter.max-1, i=n-1;
  return Math.round(chapter.annualXP*(300*i+16*i*(i-1)/2)/(300*steps+16*steps*(steps-1)/2));
}
function rankInfo(x) {
  let level=1;
  while(level<EARTH36.max && x>=rankThreshold36(level+1)) level++;
  if(level===EARTH36.max) return {level,progress:1,next:1,label:num(x)+' EXP totali · '+num(x-EARTH36.annualXP)+' EXP oltre il grado 100'};
  const progress=x-rankThreshold36(level),next=rankThreshold36(level+1)-rankThreshold36(level);
  return {level,progress,next,label:num(progress)+' / '+num(next)+' EXP'};
}
const milestone36=n=>milestones36[n/10-1];
const rankTitle36=n=>milestone36(Math.floor(n/10)*10)?.[0]||'Novizia';
const rankReward36=n=>10+(n%5===0?40:0);
function emblem36(n){
  const color=milestone36(Math.floor(n/10)*10)?.[3]||'#e5ca91';
  return `<span class="rankemblem" style="--emblem:${color}"><span>${n}</span></span>`;
}
function rankPlate36(){
  const r=rankInfo(xp());
  return `<article class="rankplate">${emblem36(r.level)}<small>Grado Avventura</small><h2>${rankTitle36(r.level)}</h2><progress value="${r.progress}" max="${r.next}"></progress><p>${r.label}</p></article>`;
}
function ranks36(){
  const current=level();
  modal('Capitolo I · Terra',rankPlate36()+Array.from({length:EARTH36.max},(_,i)=>{
    const n=i+1,m=milestone36(n);
    return `<article class="row rankentry">${m?emblem36(n):''}<div><b>${m?m[0]:'Grado '+n}</b><br>${gem()} ${rankReward36(n)}${n%5===0?' · bonus incluso':''}${m?'<br>'+m[1]:''}</div>${s.rankClaims.includes(n)?'✓':n<=current?btn('Riscatta',`claimRank36(${n})`):'🔒'}</article>`;
  }).join(''));
}
function claimRank36(n){
  if(!Number.isInteger(n)||n<1||n>level()||s.rankClaims.includes(n))return;
  const p=rankReward36(n),m=milestone36(n);
  s.rankClaims.push(n);
  s.log.push({kind:'rank',id:'rank'+n,n:'Grado '+n,p,smallAllocation:allocation36(p),x:0,day:today()});
  save('');
  if(!m){closeModal();rewardBanner('Grado riscattato','Grado '+n,p,0,false,true);return;}
  modal('Tesoro dell’avventura',`<article class="rankplate">${emblem36(n)}<h2>${m[0]}</h2>${treasureImage36(n)}<h3>${m[1]}</h3><p>${m[2]}</p>${gem()} +${p}</article>`+btn('Continua','ranks36()','full'));
  playReward(false,true);
}
function treasureImage36(n){return `<img class="treasure36" src="treasures/${n}.webp" alt="">`;}
function rankTreasures36(){
  return '<h2>Tesori dell’avventura</h2>'+milestones36.map(([title,name,description],i)=>{
    const n=(i+1)*10, reclaimed=s.rankClaims.includes(n);
    const day=s.log.find(l=>l.kind==='rank'&&l.id==='rank'+n)?.day;
    return `<article class="treasurerow36 ${reclaimed?'':'locked36'}"><div>${treasureImage36(n)}${reclaimed?'':'<span aria-label="Bloccato">🔒</span>'}</div><section><small>Grado ${n} · ${title}</small><h3>${name}</h3><p>${description}</p>${day?'<small>Ottenuto il '+fmt(day)+'</small>':''}</section></article>`;
  }).join('');
}
