const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
  try{
    const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const p=await context.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('dialog',d=>d.accept());
    const url=process.env.DIARIO_URL||'http://127.0.0.1:8765/';
    await p.goto(url);
    await p.getByRole('heading',{name:/Diario dell/}).waitFor();
    await p.evaluate(()=>navigator.serviceWorker.ready);
    await p.waitForFunction(()=>navigator.serviceWorker.controller);
    assert.deepEqual(await p.evaluate(()=>WEEK36.reduce(([p,x],[,n,a,b,,m])=>[p+n*a*m,x+n*b],[0,0])),[1280,2100]);
    assert.deepEqual(await p.evaluate(()=>[rankInfo(109199).level,rankInfo(109200).level,rankInfo(115000).level]),[99,100,100]);
    assert.equal(await p.evaluate(()=>Array.from({length:98},(_,i)=>i+2)
      .every(n=>rankThreshold36(n+1)-rankThreshold36(n)>rankThreshold36(n)-rankThreshold36(n-1))),true);

    await p.getByRole('button',{name:'Calendario',exact:true}).click();
    await p.getByRole('button',{name:/Aggiungi/}).click();
    await p.locator('dialog').getByRole('button',{name:'Missione',exact:true}).click();
    await p.locator('#edate').fill('2026-12-11');
    assert.match(await p.locator('#dateLong36').textContent(),/Venerdì 11 dicembre 2026/);
    await p.locator('#start').fill('23:30');
    await p.locator('#planMode36').selectOption('duration');
    await p.locator('#planH').fill('1');
    await p.locator('#planM').fill('0');
    await p.getByRole('button',{name:'Salva evento'}).click();
    const id=await p.evaluate(()=>s.events.at(-1).id);
    assert.deepEqual(await p.evaluate(()=>['2026-12-11','2026-12-12'].map(d=>occurrences(d).map(e=>[e.id,e.start,e.end]))),[
      [[id,'23:30','24:00']],[[id,'00:00','00:30']]
    ]);
    await p.evaluate(id=>eventDetail(id,'2026-12-11'),id);
    await p.getByRole('button',{name:/Completa missione/}).click();
    await p.locator('dialog').getByRole('button',{name:'Completa',exact:true}).click();
    await p.locator('#rewardOverlay').click();
    assert.deepEqual(await p.evaluate(()=>[sum('p'),xp(),wallets36()]),[20,40,{small:8,large:12}]);
    assert.deepEqual(await p.evaluate(()=>splitMinutes36(s.log[0])),[['2026-12-11',30],['2026-12-12',30]]);
    await p.evaluate(id=>eventDetail(id,'2026-12-11'),id);
    await p.getByRole('button',{name:'Correggi durata effettiva'}).click();
    await p.locator('#timeMode36').selectOption('duration');
    await p.locator('#actualH').fill('2');
    await p.locator('#estimated36').check();
    await p.getByRole('button',{name:'Salva correzione'}).click();
    assert.deepEqual(await p.evaluate(()=>[sum('p'),xp(),aggregate36(s.log,'2026-12-12','2026-12-12').mission,aggregate36(s.log,'2026-12-12','2026-12-12','all',false).mission]),[40,80,90,0]);
    await p.evaluate(id=>eventDetail(id,'2026-12-11'),id);
    await p.getByRole('button',{name:'Annulla completamento'}).click();
    await p.locator('#rewardOverlay').click();
    assert.deepEqual(await p.evaluate(()=>[sum('p'),xp()]),[0,0]);

    await p.evaluate(()=>{go('missions');editItem('missions',0)});
    await p.getByRole('button',{name:'Stima ricompensa'}).click();
    await p.getByRole('button',{name:'Applica stima'}).click();
    assert.equal(await p.locator('#x').inputValue(),'40');
    await p.evaluate(()=>{closeModal();go('ach');editAch(-1)});
    await p.locator('#n').fill('Laurea di prova');
    await p.getByRole('button',{name:'Stima ricompensa'}).click();
    await p.locator('#achEstimate36').selectOption('equivalent');
    await p.locator('#prize36').selectOption('3');
    await p.locator('#copies36').fill('2');
    await p.locator('#rest36').selectOption('30');
    await p.getByRole('button',{name:'Applica stima'}).click();
    assert.equal(await p.locator('#p').inputValue(),'19000');
    await p.getByRole('button',{name:'Salva',exact:true}).click();
    await p.evaluate(()=>{s.ach.at(-1).manual=true;claim(s.ach.length-1)});
    await p.locator('#rewardOverlay').click();
    assert.equal(await p.evaluate(()=>xp()),0);
    // Stesso risultato dopo annullamento, ripristino e nuovo riscatto.
    await p.evaluate(()=>undoAch(s.ach.length-1));
    await p.locator('#rewardOverlay').click();
    assert.equal(await p.evaluate(()=>sum('p')),0);
    await p.evaluate(()=>{restoreAch(s.ach.length-1);claim(s.ach.length-1)});
    await p.locator('#rewardOverlay').click();
    assert.equal(await p.evaluate(()=>sum('p')),19000);
    await p.evaluate(()=>{go('shop');buy(0)});
    await p.getByRole('button',{name:'Conferma acquisto'}).click();
    assert.equal(await p.evaluate(()=>wallets36().small),7600-73);
    await p.evaluate(()=>refund(0,false));
    assert.equal(await p.evaluate(()=>wallets36().small),7600);
    await p.evaluate(()=>{s.log.push({kind:'mission',p:0,x:rankThreshold36(10),day:today()});ranks36();claimRank36(10);claimRank36(10)});
    await p.getByRole('heading',{name:'Tesoro dell’avventura'}).waitFor();
    assert.equal(await p.evaluate(()=>s.log.filter(l=>l.kind==='rank').length),1);
    await p.evaluate(()=>{closeModal();go('showcase')});
    assert.equal(await p.locator('.treasurerow36').count(),10);
    assert.equal(await p.locator('.treasurerow36.locked36').count(),9);
    await p.waitForFunction(()=>[...document.querySelectorAll('.treasure36')].every(i=>i.complete&&i.naturalWidth));
    await p.evaluate(()=>{go('profile');stats36()});
    await p.locator('#statPeriod36').selectOption('custom');
    await p.locator('#statStart36').fill('2026-12-01');
    await p.getByText('Medie e settimana tipo').waitFor();
    await context.setOffline(true);
    await p.reload();
    await p.getByRole('heading',{name:/Diario dell/}).waitFor();
    await p.evaluate(()=>go('showcase'));
    await p.waitForFunction(()=>[...document.querySelectorAll('.treasure36')].every(i=>i.complete&&i.naturalWidth));
    assert.equal(await p.evaluate(()=>s.rankClaims.includes(10)),true);
    await context.setOffline(false);

    if(process.argv[2]){
      await p.evaluate(()=>{go('home');settings()});
      await p.locator('dialog input[type=file][accept^=".json"]').setInputFiles(path.resolve(process.argv[2]));
      await p.getByText('Backup ripristinato').waitFor();
      const raw=require(path.resolve(process.argv[2]));
      const observed=await p.evaluate(()=>Object.fromEntries(['missions','rewards','events','log','ach','notes','profile'].map(k=>[k,s[k]])));
      for(const k of Object.keys(observed))assert.deepEqual(observed[k],raw[k],k);
      for(const page of ['calendar','missions','ach','shop','showcase','notes','profile'])await p.evaluate(page=>go(page),page);
      await p.evaluate(()=>{go('notes');openNote(s.notes[0].id)});
      await p.locator('#noteparts').press('End');
      await p.locator('#noteparts').press('X');
      await p.reload();
      assert.equal(await p.evaluate(()=>s.notes.length),raw.notes.length);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS browser mobile, calendario, correzioni, economia, statistiche, riscatto, offline, ripristino e note');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
