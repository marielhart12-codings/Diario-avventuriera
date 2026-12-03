// Un’attività oltre mezzanotte mantiene la data e l’identificativo dell’occorrenza originale.
function duration36(a,b){return (mins(b)-mins(a)+1440)%1440}
function dateField36(d){return field('Data','edate',d,'date','required oninput="$(\'dateLong36\').textContent=longDate36(this.value)"')+`<p id="dateLong36">${longDate36(d)}</p>`}
function longDate36(d){
  if(!d)return '';
  const label=parse(d).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  return label[0].toUpperCase()+label.slice(1);
}
function occurrences(d){
  const current=baseOccurrences(d).map(e=>mins(e.end)<mins(e.start)?{...e,end:'24:00',originDay:d}:e);
  const previous=shift(d,-1);
  return current.concat(baseOccurrences(previous).filter(e=>mins(e.end)<mins(e.start)&&mins(e.end)>0)
    .map(e=>({...e,start:'00:00',originDay:previous}))).sort((a,b)=>mins(a.start)-mins(b.start));
}
function timingFields36(e, prefix=''){
  return `<div class="grid">${field('Inizio',prefix+'start',e.start,'time')}${field('Fine',prefix+'end',e.end,'time')}</div>`+
    (prefix?'':sel('Durata programmata','planMode36',[['clock','Calcola da inizio e fine'],['duration','Inserisci ore e minuti']],'clock')
      .replace('<select id="planMode36">','<select id="planMode36" onchange="$(\'planDuration36\').hidden=this.value!==\'duration\'">')+
      `<div id="planDuration36" class="grid" hidden>${hourFields36('plan',duration36(e.start,e.end))}</div>`);
}
function hourFields36(prefix,total){
  return field('Ore',prefix+'H',Math.floor(total/60),'number','min="0" max="24"')+field('Minuti',prefix+'M',total%60,'number','min="0" max="59"');
}
function readHours36(prefix){
  if(val(prefix+'H')===''||val(prefix+'M')==='')return NaN;
  const h=Number(val(prefix+'H')),m=Number(val(prefix+'M'));
  return Number.isInteger(h)&&Number.isInteger(m)&&h>=0&&m>=0&&m<60&&h*60+m<1440?h*60+m:NaN;
}
function plannedEnd36(){
  if(val('planMode36')!=='duration')return val('end');
  const duration=readHours36('plan');
  if(!duration||!val('start'))return '';
  const end=(mins(val('start'))+duration)%1440;
  return String(Math.floor(end/60)).padStart(2,'0')+':'+String(end%60).padStart(2,'0');
}
function completion36(id,d){return s.log.find(l=>l.event===id&&l.day===d)}
function toggleDone(id,d){
  if(completion36(id,d))return finishMission(id,d,null);
  durationDialog36(id,d,false);
}
function correctionButton36(id,d){
  return completion36(id,d)?btn('Correggi durata effettiva',`durationDialog36('${id}','${d}',true)`,'alt full'):'';
}
function durationDialog36(id,d,edit){
  const e=s.events.find(e=>e.id===id), row=edit?completion36(id,d):null;
  const planned=duration36(e.start,e.end), t=row?.minutes??planned;
  const mode=row?(row.minutes==null?'unknown':row.actualEnd?'clock':'duration'):'planned';
  modal(edit?'Correggi durata effettiva':'Tempo effettivo',
    sel('Inserimento','timeMode36',[['planned',`Usa durata programmata (${planned} min)`],['duration','Ore e minuti'],['clock','Inizio e fine effettivi'],['unknown','Non ricordo']],mode)
      .replace('<select id="timeMode36">','<select id="timeMode36" onchange="timeMode36()">')+
    `<div id="duration36" class="grid">${hourFields36('actual',t)}</div>
     <div id="clock36">${field('Data effettiva di inizio','actualDate36',row?.actualDay||d,'date')}${timingFields36({start:row?.actualStart||e.start,end:row?.actualEnd||e.end},'real')}</div>
     <label id="estimateLabel36"><input id="estimated36" type="checkbox" ${row?.estimated?'checked':''}> Durata approssimativa</label>`+
    btn(edit?'Salva correzione':'Completa',`complete36('${id}','${d}',${edit})`,'full'));
  timeMode36();
}
function timeMode36(){
  const mode=val('timeMode36');
  $('duration36').hidden=mode!=='duration'; $('clock36').hidden=mode!=='clock'; $('estimateLabel36').hidden=mode==='unknown';
}
function complete36(id,d,edit){
  const mode=val('timeMode36'), e=s.events.find(e=>e.id===id), row=completion36(id,d);
  if(Boolean(row)!==edit)return;
  const start=mode==='clock'?val('realstart'):e.start, end=mode==='clock'?val('realend'):null;
  const t=mode==='unknown'?null:mode==='clock'?(start&&end?duration36(start,end):NaN):
    mode==='planned'?duration36(e.start,e.end):readHours36('actual');
  if(t!==null&&(!Number.isFinite(t)||t<=0))return alert('Inserisci una durata valida, inferiore a 24 ore.');
  const actualDay=mode==='clock'?val('actualDate36'):d;
  if(!actualDay)return alert('Inserisci la data effettiva di inizio.');
  const timing={minutes:t,actualDay,estimated:t!==null&&$('estimated36').checked,actualStart:start,actualEnd:end};
  if(!edit)return finishMission(id,d,timing);
  const corrected={...row,...timing};
  const legacy=s.legacyRates36[row.id];
  const rate=row.rateSnapshot||(legacy&&row.minutes>0?{p:row.p*60/row.minutes,x:row.x*60/row.minutes,bonus:1,hour:true}:legacy);
  if(rate?.hour){
    const share=row.shareSnapshot??40;
    Object.assign(corrected,timedReward36(rate,t,share),{rateSnapshot:rate,shareSnapshot:share});
  }
  Object.assign(row,corrected);
  reconcile();closeModal();save();
}
function timedReward36(rate,minutes,share){
  const factor=rate.hour?(minutes??0)/60:1;
  const p=Math.round(rate.p*rate.bonus*factor);
  return {p,x:Math.round(rate.x*factor),smallAllocation:Math.round(p*share/100)};
}
function finishMission(id,d,timing){
  const e=s.events.find(e=>e.id===id),m=s.missions.find(m=>m.id===e.mid),row=completion36(id,d);
  const p0=sum('p'),x0=sum('x');
  if(row){s.log.splice(s.log.indexOf(row),1);}
  else if(timing){
    const music=m&&isMusic36(m.cat,m.n);
    const rate={p:m?.p||0,x:m?.x||0,bonus:m?.bonus||1,hour:m?.rate==='hour'};
    const share=s.smallShare??40;
    s.log.push({kind:m?'mission':'event',event:id,id:m?.id||id,n:m?.n||e.name,
      ...timedReward36(rate,timing.minutes,share),day:d,cat:m?.cat||e.cat||'',type:music?'oro':m?.c||'ordinary',
      ...timing,rateSnapshot:rate,shareSnapshot:share});
  }else return;
  reconcile();closeModal();save('');
  if(m)rewardBanner(row?'Missione annullata':'Missione completata',m.n,sum('p')-p0,sum('x')-x0,Boolean(row));
}
