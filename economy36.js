// Economia: configurazione centralizzata, saldo ricostruito dal registro.
const ECON36={weekly:1280,smallShare:40,weeklyXP:2100,study:20};
function wallets36(){
  let small=0,large=0;
  for(const entry of s.log){
    const p=Number(entry.p)||0;
    const allocation=entry.kind==='buy'&&entry.wallet
      ?(entry.wallet==='small'?p:0)
      :(entry.smallAllocation??Math.round(p*ECON36.smallShare/100));
    small+=allocation;
    large+=p-allocation;
  }
  const transfer=s.walletTransfer||0;
  return {small:small+transfer,large:large-transfer};
}
function walletPanel36(){let w=wallets36();return `<article>Piccoli piaceri: ${num(w.small)} ${gem()}<br>Desideri e progetti: ${num(w.large)} ${gem()}<br>${btn('Gestisci portafogli','walletSettings36()')}</article>`}
function walletSettings36(){modal('Portafogli',field('Percentuale piccoli piaceri','share36',s.smallShare??40,'number','min="0" max="100"')+field('Trasferimento verso piccoli piaceri (negativo per il contrario)','transfer36',0,'number')+btn('Salva','saveWallet36()','full'))}
function saveWallet36(){let q=Number(val('share36')),t=Number(val('transfer36')),w=wallets36();if(!Number.isInteger(q)||q<0||q>100||!Number.isInteger(t)||w.small+t<0||w.large-t<0)return alert('Valori non validi');s.smallShare=q;s.walletTransfer=(s.walletTransfer||0)+t;closeModal();save()}
function allocation36(p){return Math.round(p*(s.smallShare??40)/100)}
function rewardWallet36(r){return r.wallet||(r.p<=400?'small':'large')}
function canBuy36(r){return (!r.exclusive||!s.log.some(l=>l.kind==='buy'&&l.id===r.id))&&wallets36()[rewardWallet36(r)]>=r.p}
const WEEK36=[
  ['Studio',24,20,40,'hour',1,'viola'],
  ['Missione salute',4,30,60,'fixed',1,'viola','Salute'],
  ['Super salute',2,50,100,'fixed',1,'oro','Salute'],
  ['Lingue',6,20,40,'fixed',1,'viola'],
  ['Clarinetto',2,30,60,'fixed',2,'oro','Musica'],
  ['Riposo Daily',6,20,40,'fixed',2,'viola','Riposo'],
  ['Riposo Archon',1,50,100,'fixed',2,'oro','Riposo']
];
const isMusic36=(cat,name)=>cat?.toLowerCase()==='musica'||/clarinetto|music[ai]|musicista|casual band/i.test(name);
const dailyGems36=()=>ECON36.weekly/7;
const walletShare36=wallet=>wallet==='small'?(s.smallShare??40)/100:1-(s.smallShare??40)/100;
function preset36(){
  const item=WEEK36[Number(val('preset36'))];
  if(!item)return;
  const [name,,p,x,rate,bonus,type,category=name]=item;
  if(!val('n'))$('n').value=name;
  for(const [id,value] of Object.entries({p,x,rate,bonus,c:type}))$(id).value=value;
  const match=[...$('cat').options].find(o=>o.value===category);
  $('cat').value=match?category:'__new';
  $('newcatbox').hidden=Boolean(match);
  if(!match)$('newcat').value=category;
}
function calculator36(){
  const el=$('calc36');el.hidden=!el.hidden;
}
function estimate36(kind){
  const read=id=>Math.max(0,Number($(id)?.value)||0);
  const time=read('calcTime36'), effort=read('effort36'), difficulty=read('difficulty36'),
    importance=read('importance36'), cost=read('cost36');
  let p=0;
  if(kind==='missions'){
    const hourly=val('rate')==='hour';
    p=20*(hourly?1:time)*effort*difficulty;
    $('x').value=Math.round(40*(hourly?1:time)*effort*difficulty);
    $('bonus').value=val('motivation36');
  }else if(kind==='rewards'){
    const saving=dailyGems36()*time*walletShare36(val('wallet36'));
    const timescale=Math.sqrt(Math.max(time,1));
    p=(saving*.9+(cost/10)*dailyGems36()*walletShare36(val('wallet36'))*.1*timescale)*importance;
  }else{
    const rest=read('rest36');
    const equivalent=read('equivalent36')+read('copies36')*(s.rewards[Number(val('prize36'))]?.p||0)+(rest===.5?WEEK36[5][2]*WEEK36[5][5]:rest*WEEK36[6][2]*WEEK36[6][5]);
    p=val('achEstimate36')==='equivalent'?equivalent:20*time*effort*difficulty*importance;
  }
  $('p').value=Math.round(p);
}
function calcMarkup36(kind){
  const factors=[['0.75','Leggero'],['1','Normale'],['1.25','Alto'],['1.5','Molto alto'],['2','Eccezionale']];
  const maturity=kind==='rewards'
    ? field('Costo reale (€)','cost36',0,'number','min="0" step="0.01"')+sel('Utilità e importanza personale','importance36',factors,'1')
    : sel('Impegno','effort36',factors,'1')+sel('Difficoltà','difficulty36',factors,'1');
  const extra=kind==='missions'
    ?sel('Motivazione','motivation36',multipliers36,1)
    :kind==='ach'?sel('Metodo','achEstimate36',[['criteria','Durata, impegno, difficoltà e importanza'],['equivalent','Premi e riposo equivalenti']],'criteria')+
      sel('Importanza personale','importance36',factors,'1')+
      sel('Premio equivalente','prize36',[['-1','Nessuno'],...s.rewards.map((r,j)=>[j,r.n])],'-1')+
      field('Numero di premi equivalenti','copies36',1,'number','min="0"')+
      field('Altre primogemme equivalenti','equivalent36',0,'number','min="0"')+
      sel('Periodo di riposo equivalente','rest36',[[0,'Nessuno'],[.5,'Meno di un giorno · 40'],[1,'1 giorno · 100'],[14,'2 settimane · 1.400'],[30,'1 mese · 3.000']],'0')
    :'';
  const preset=kind==='missions'?sel('Valori della settimana tipo','preset36',[['-1','Scegli una missione'],...WEEK36.map((r,i)=>[i,r[0]])],'-1')+btn('Usa valori','preset36()'):'';
  return preset+btn('Stima ricompensa','calculator36()')+
    `<div id="calc36" hidden>${field(kind==='rewards'?'Giorni di risparmio':'Ore di impegno','calcTime36',1,'number','min="0" step="0.25"')}
    ${maturity}${extra}${btn('Applica stima',`estimate36('${kind}')`)}</div>`;
}
const multipliers36=[[1,'×1'],[1.25,'×1,25'],[1.5,'×1,5'],[2,'×2']];
