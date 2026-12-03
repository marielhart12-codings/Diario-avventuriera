const stat36={period:'week',offset:0,kind:'all',estimates:true,start:'',end:''};
const activity36=l=>l.kind==='mission'||l.kind==='event';
const minutesKnown36=l=>Number.isFinite(l.minutes)&&l.minutes>=0;
const hourLabel36=t=>Math.floor(Math.round(t)/60)+' h '+Math.round(t)%60+' min';
function statRange36(){
  const {period,offset,start,end}=stat36, now=today(), d=parse(now);
  if(period==='custom')return [start||now,end||now];
  if(period==='week'){
    const a=shift(now,-weekday(now)+7*offset);
    return [a,shift(a,6)];
  }
  if(period==='month'){
    d.setMonth(d.getMonth()+offset,1);
    const a=iso(d);
    d.setMonth(d.getMonth()+1,0);
    return [a,iso(d)];
  }
  if(period==='year'){
    const y=d.getFullYear()+offset;
    return [y+'-01-01',y+'-12-31'];
  }
  return ['0000-01-01','9999-12-31'];
}
// Le ore oltre mezzanotte sono assegnate al giorno successivo, la ricompensa al giorno d’inizio.
function splitMinutes36(row){
  if(!minutesKnown36(row))return [];
  const first=Math.min(row.minutes,1440-(row.actualStart?mins(row.actualStart):0));
  const day=row.actualDay||row.day;
  return first===row.minutes?[[day,first]]:[[day,first],[shift(day,1),row.minutes-first]];
}
function aggregate36(log,a,b,kind='all',estimates=true){
  const contains=d=>d>=a&&d<=b;
  const out={mission:0,event:0,count:0,known:0,unknown:0,estimated:0,claims:{mission:0,ach:0,rank:0},xp:0,days:new Map(),cats:new Map(),types:new Map(),details:[]};
  const add=(map,k,n)=>map.set(k,(map.get(k)||0)+n);
  for(const l of log){
    const original=contains(l.day);
    if(original&&Object.hasOwn(out.claims,l.kind)&&(l.kind!=='mission'||kind!=='event'))out.claims[l.kind]+=l.p;
    if(!activity36(l)||(kind!=='all'&&kind!==l.kind))continue;
    const pieces=splitMinutes36(l).filter(([date])=>contains(date));
    if(!original&&!pieces.length)continue;
    if(original){
      out.count+=Number(l.kind==='mission');out.xp+=l.kind==='mission'?l.x:0;
      out.known+=Number(minutesKnown36(l));out.unknown+=Number(!minutesKnown36(l));out.estimated+=Number(l.estimated===true);
    }
    const included=estimates||!l.estimated;
    const minutes=included?pieces.reduce((n,[,t])=>n+t,0):0;
    out[l.kind]+=minutes;
    if(minutes){
      for(const [date,t] of pieces)add(out.days,date,t);
      add(out.cats,l.cat||'Senza categoria',minutes);
      if(l.kind==='mission')add(out.types,types[l.type]||'Tipologia storica non registrata',minutes);
    }
    out.details.push({row:l,minutes,included,original});
  }
  return out;
}
function statSet36(key,value){
  stat36[key]=value;
  if(key==='period')stat36.offset=0;
  stats36();
}
function statBars36(map){
  const max=Math.max(1,...map.values());
  return [...map].map(([label,n])=>`<div class="statbar36"><span>${esc(label)}</span><meter min="0" max="${max}" value="${n}"></meter><small>${hourLabel36(n)}</small></div>`).join('')||'<p>Nessuna durata disponibile.</p>';
}
function temporal36(days){
  const buckets=new Map(),mode=stat36.period;
  for(const [d,t] of [...days].sort()){
    const k=mode==='week'?fmt(d):mode==='month'?fmt(shift(d,-weekday(d))):d.slice(0,7);
    buckets.set(k,(buckets.get(k)||0)+t);
  }
  return statBars36(buckets);
}
function averages36(totals){
  const end=shift(today(),-weekday(today())-1), first=s.started36||today();
  const dayCount=Math.max(1,Math.round((Date.parse(today())-Date.parse(first))/86400000)+1);
  const mean=(a,b,weeks)=>aggregate36(s.log,a,b,stat36.kind,stat36.estimates).mission/weeks;
  const study=totals.details.filter(({row})=>row.kind==='mission'&&row.cat?.toLowerCase()==='studio')
    .reduce((n,entry)=>n+entry.minutes,0);
  const comparison=stat36.period==='week'&&stat36.kind!=='event'
    ?`<p>Settimana selezionata · studio ${hourLabel36(study)} / 24 h · ${num(totals.claims.mission)} / ${num(ECON36.weekly)} primogemme da missioni · ${num(totals.xp)} / ${num(ECON36.weeklyXP)} EXP.</p>`
    :'';
  const typical=WEEK36.map(([n,count,p,x,rate,bonus])=>`<tr><th scope="row">${n}</th><td>${count}${rate==='hour'?' h':' volte'}</td><td>${count*p*bonus}</td><td>${count*x}</td></tr>`).join('');
  return `<details><summary>Medie e settimana tipo</summary>
      <p>Ultime 4 settimane concluse · ${hourLabel36(mean(shift(end,-27),end,4))} a settimana</p>
      <p>Ultime 12 settimane concluse · ${hourLabel36(mean(shift(end,-83),end,12))} a settimana</p>
      <p>Dall’introduzione della 3.6 · ${hourLabel36(mean(first,today(),dayCount/7))} a settimana</p>
      <p>Riferimento settimanale · 24 ore di studio, ${num(ECON36.weekly)} primogemme e ${num(ECON36.weeklyXP)} EXP.</p>
      ${comparison}<table class="weekref36"><thead><tr><th>Attività</th><th>Frequenza</th><th>Primogemme</th><th>EXP</th></tr></thead><tbody>${typical}</tbody></table>
    </details>`;
}
function stats36(){
  const [a,b]=statRange36(), {period,kind,estimates}=stat36;
  const totals=aggregate36(s.log,a,b,kind,estimates);
  const filter=(id,key,values,current)=>sel('',id,values,current).replace('<select',`<select onchange="statSet36('${key}',this.value)"`);
  const dateInputs=period==='custom'?`<div class="grid">${field('Dal','statStart36',a,'date','onchange="statSet36(\'start\',this.value)"')}${field('Al','statEnd36',b,'date','onchange="statSet36(\'end\',this.value)"')}</div>`:'';
  const nav=['week','month','year'].includes(period)?`<div class="row">${btn('‹','statSet36(\'offset\',stat36.offset-1)')} ${fmt(a)} – ${fmt(b)} ${btn('›','statSet36(\'offset\',stat36.offset+1)')}</div>`:'';
  const details=totals.details.sort((a,b)=>b.row.day.localeCompare(a.row.day)).map(({row:l,minutes,included,original})=>
    `<article><b>${esc(l.n)}</b><br><small>${fmt(l.day)} · ${l.kind==='event'?'Evento':'Missione'} · ${!minutesKnown36(l)?'Durata sconosciuta':!included?'Stima esclusa':hourLabel36(minutes)+(l.estimated?' circa':'')}${original&&l.kind==='mission'?' · '+num(l.p)+' primogemme · '+num(l.x)+' EXP':''}</small></article>`).join('');
  modal('Statistiche dell’avventura',
    filter('statPeriod36','period',[['week','Settimana'],['month','Mese'],['year','Anno'],['all','Totale'],['custom','Intervallo personalizzato']],period)+nav+dateInputs+
    filter('statKind36','kind',[['all','Missioni ed eventi'],['mission','Solo missioni'],['event','Solo eventi']],kind)+
    `<label><input type="checkbox" ${estimates?'checked':''} onchange="statSet36('estimates',this.checked)"> Includi durate approssimative</label>
      ${a>b?'<p>La data finale deve seguire quella iniziale.</p>':''}
      <article>Missioni completate <b>${totals.count}</b><br>Ore missioni <b>${hourLabel36(totals.mission)}</b><br>Ore eventi <b>${hourLabel36(totals.event)}</b>
      <br>EXP ottenuta <b>${num(totals.xp)}</b><br>Primogemme da missioni <b>${num(totals.claims.mission)}</b>
      <br>Primogemme da achievements <b>${num(totals.claims.ach)}</b><br>Primogemme da gradi <b>${num(totals.claims.rank)}</b>
      <p>Durate registrate ${totals.known}/${totals.known+totals.unknown} · ${totals.estimated} approssimative · ${totals.unknown} sconosciute</p></article>
      <details open><summary>Ore nel tempo</summary>${temporal36(totals.days)}</details>
      <details><summary>Ore per categoria</summary>${statBars36(totals.cats)}</details>
      <details><summary>Ore per tipologia</summary>${statBars36(totals.types)}</details>
      ${averages36(totals)}<details><summary>Attività completate</summary>${details||'<p>Nessuna attività nel periodo.</p>'}</details>`);
}
