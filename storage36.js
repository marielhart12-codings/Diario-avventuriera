// Persistenza e migrazione: nessun accesso al DOM, nessuna modifica al backup sorgente.
const STORAGE36 = {key:'avventura-v2', legacy:'avventura-v1', schema:2};
function migrate36(input, defaults) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('Backup non valido');
  if ((input.schema36||0)>STORAGE36.schema) throw Error('Backup di una versione più recente');
  const v=JSON.parse(JSON.stringify(input));
  for(const k of ['missions','rewards','log']) if(!Array.isArray(v[k])) throw Error('Archivio mancante: '+k);
  for(const k of ['missions','rewards']) if(!v[k].every(m=>m&&typeof m.id==='string'&&typeof m.n==='string')) throw Error('Elemento non valido: '+k);
  if(!v.log.every(l=>l&&Number.isFinite(l.p)&&Number.isFinite(l.x)&&typeof l.day==='string')) throw Error('Registro non valido');
  const out={...defaults,...v,profile:{...defaults.profile,...v.profile}};
  for(const k of ['ach','events','notes','pins','hiddenTrophies','hiddenBuys','rankClaims']) {if(out[k]==null)out[k]=[];if(!Array.isArray(out[k]))throw Error('Archivio non valido: '+k);}
  const unique=a=>[...new Set(a.filter(x=>typeof x==='string'&&x.trim()))];
  out.categories=unique(v.missionCategories??v.categories??v.missions.map(m=>m.cat));
  out.missionCategories=out.categories;
  out.rewardCategories=unique(v.rewardCategories??v.rewards.map(m=>m.cat));
  out.eventCategories=unique(v.eventCategories??v.events?.filter(e=>!e.mid).map(e=>e.cat)??[]);
  out.smallShare=v.smallShare??40;out.walletTransfer=v.walletTransfer??0;
  if(!Number.isInteger(out.smallShare)||out.smallShare<0||out.smallShare>100||!Number.isFinite(out.walletTransfer))throw Error('Portafogli non validi');
  out.log=out.log.map(l=>({...l,kind:l.kind||(l.p<0?'buy':'mission')}));
  out.schema36=STORAGE36.schema;
  if((v.schema36||0)<2){
    // Identifica le precedenti registrazioni orarie dai valori effettivamente assegnati.
    out.legacyRates36=Object.fromEntries(out.missions.filter(m=>m.rate==='hour').map(m=>[m.id,{p:m.p,x:m.x,bonus:m.bonus||1,hour:true}]));
  }
  out.legacyRates36||={};
  return out;
}
let storageBlocked36=false;
function load36(storage, defaults) {
  try {const raw=storage.getItem(STORAGE36.key)??storage.getItem(STORAGE36.legacy);return migrate36(raw===null?defaults:JSON.parse(raw),defaults);}
  catch(e){storageBlocked36=true;return migrate36(defaults,defaults);}
}
function persist36(storage,state){if(storageBlocked36)throw Error('Salvataggio bloccato: recuperare il backup');storage.setItem(STORAGE36.key,JSON.stringify(state));}
function restore36(storage,input,defaults){const next=migrate36(input,defaults);storage.setItem(STORAGE36.key,JSON.stringify(next));storageBlocked36=false;return next;}
if(typeof module!=='undefined')module.exports={migrate36,load36,persist36,restore36};

// Le preferenze esistenti e le ricompense storiche restano disponibili alla riapertura.
function activate36(){
  if(storageBlocked36)return;
  const needsSave=!s.started36||!s.v3;
  s.started36||=today();
  if(!s.v3){
    for(const m of s.missions)seedAchievements36(m);
    s.v3=true;
  }
  if(needsSave){
    try{persist36(localStorage,s);}
    catch(e){notify('Memoria insufficiente: esporta un backup');}
  }
}
