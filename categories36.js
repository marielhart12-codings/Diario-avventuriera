// Le due disponibilità condividono un nome, mentre il negozio usa un archivio indipendente.
function shared36(){
  return [...new Set([...s.categories,...s.eventCategories])];
}
function categoryManager(){
  const shop=page==='manage', categories=shop?s.rewardCategories:shared36();
  const availability=c=>shop?'Premi':s.categories.includes(c)?
    (s.eventCategories.includes(c)?'Missioni ed eventi':'Solo missioni'):'Solo eventi';
  modal('Gestisci categorie',categories.map((c,i)=>`<article class="row categoryrow36">
    <button class="alt" aria-label="Modifica ${esc(c)}" onclick="editCategory36(${i},false)">✎</button>
    <div style="flex:1"><b>${esc(c)}</b><br><small>${availability(c)}</small></div>
    <button class="danger" aria-label="Elimina ${esc(c)}" onclick="editCategory36(${i},true)">×</button></article>`).join('')+
    btn('＋ Nuova categoria','editCategory36(-1,false)','full'));
}
function editCategory36(i,remove){
  const shop=page==='manage', categories=shop?s.rewardCategories:shared36(), c=categories[i]||'';
  if(remove){
    modal('Elimina categoria',`<p>Eliminare ${esc(c)}? Le attività e le ricompense restano.</p>`+
      sel('Sposta in','catTarget36',[['','Senza categoria'],...categories.filter(x=>x!==c).map(x=>[x,x])],'')+
      btn('Conferma eliminazione',`saveCategory36(${i},true)`,'danger full'));
    return;
  }
  modal(i<0?'Nuova categoria':'Modifica categoria',field('Nome','catName36',c)+(shop?'':`
    <label><input type="checkbox" id="catMission36" ${i<0||s.categories.includes(c)?'checked':''}> Missioni</label>
    <label><input type="checkbox" id="catEvent36" ${s.eventCategories.includes(c)?'checked':''}> Eventi</label>`)+
    btn('Salva',`saveCategory36(${i},false)`,'full'));
}
function saveCategory36(i,remove){
  const shop=page==='manage', categories=shop?s.rewardCategories:shared36(),old=categories[i];
  const name=remove?val('catTarget36'):val('catName36').trim();
  if(!remove&&(!name||categories.some((x,j)=>j!==i&&x.toLowerCase()===name.toLowerCase())||['Tutte','__new'].includes(name)))
    return alert('Nome non valido');
  const missions=!shop&&(remove?s.categories.includes(old):$('catMission36').checked);
  const events=!shop&&(remove?s.eventCategories.includes(old):$('catEvent36').checked);
  if(!shop&&!remove&&!missions&&!events)return alert('Seleziona almeno una disponibilità');
  const update=(list,enabled)=>{
    const next=list.filter(x=>x!==old);
    if(name&&enabled&&!next.includes(name))next.push(name);
    return next;
  };
  if(shop)s.rewardCategories=update(s.rewardCategories,!remove);
  else{
    s.categories=update(s.categories,missions);
    s.missionCategories=s.categories;
    s.eventCategories=update(s.eventCategories,events);
  }
  if(old){
    const affected=shop?s.rewards:[...s.missions,...s.events];
    for(const entry of affected)if(entry.cat===old)entry.cat=name;
    for(const row of s.log)if(row.cat===old&&(shop?row.kind==='buy':['mission','event'].includes(row.kind)))row.cat=name;
  }
  filter='Tutte';save();categoryManager();
}
function categoryList(k){return k==='rewards'?s.rewardCategories:s.categories}
function reorder(k,i,d){let j=i+d;if(j<0||j>=s[k].length)return;[s[k][i],s[k][j]]=[s[k][j],s[k][i]];save()}
