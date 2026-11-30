const {withBrowser,start,root}=require('./browser.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');
const ns=path.join(root,'dist/chronos.html');
const muted=()=>!localStorage.getItem('chronos.settings') && localStorage.setItem('chronos.settings',JSON.stringify({muted:true,environment:true,camera:false,particles:2}));

withBrowser(ns,async(open,errors)=>{
  const {page,context}=await open({},muted);
  await page.getByRole('button',{name:'Inverno',exact:true}).click();
  await page.waitForFunction(()=>document.getElementById('title-screen').dataset.preview==='winter');
  assert.equal(await page.getByRole('button',{name:'Inverno',exact:true}).getAttribute('aria-pressed'),'true');
  await page.reload();
  await page.waitForFunction(()=>document.getElementById('title-screen').dataset.preview==='winter');
  await start(page);
  assert.equal(await page.evaluate(()=>currentSeasonIdx),3);
  await page.evaluate(()=>toggleModal('pause-modal'));
  await page.getByLabel('Estação do Mundo').selectOption('autumn');
  await page.getByText('Acessibilidade e controles',{exact:true}).click();
  await page.getByLabel('Alto contraste da interface').check();
  assert.equal(await page.locator('html').evaluate(el=>el.classList.contains('chronos-high-contrast')),true);
  assert.match(await page.locator('#world-season-hud').textContent(),/Outono/);
  await page.evaluate(()=>closeAllModals());

  const seasonSave=await page.evaluate(()=>{
    const state=()=>JSON.stringify([player.hp,player.zeny,player.inventory,quests.map(q=>[q.id,q.status]),player.pos]);
    const before=state();
    applySeasonChoice('auto');
    for(const mode of ['spring','summer','autumn','winter','auto']) applySeasonChoice(mode);
    const after=state();
    worldDay=4;
    advanceSeasonDay();
    const firstCycle=currentSeasonIdx;
    applySeasonChoice('winter');
    advanceSeasonDay();
    const fixed=currentSeasonIdx;
    applySeasonChoice('auto');
    weatherState='Nevasca';weatherTimer=0;
    const saved=buildSavePayload();
    saved.live.weather='Nevasca';
    currentSeasonIdx=1; weatherState='Brisa do Vale';
    const old=loadGameProgress(saved);
    const restores=[currentSeasonIdx,weatherState];
    return {firstCycle,fixed,old,restores,unchanged:before===after};
  });
  assert.deepEqual(seasonSave,{firstCycle:0,fixed:3,old:true,restores:[3,'Nevasca'],unchanged:true});

  const life=await page.evaluate(()=>{
    const profiles=npcs.map(npc=>actorBreathProfile(npc.id));
    profiles.push(actorBreathProfile('agnes-bjorn'));
    const rhythm=new Set(profiles.map(p=>p.phase+'/'+p.period)).size;
    const categories=profiles.map(p=>[...new Set(Array.from({length:1200},(_,i)=>actorIdlePose(p,i*.02,'idle')))].sort().join(''));
    const gate=profiles.every(p=>actorIdlePose(p,10,'walk')===0 && actorIdlePose(p,10,'attack')===0);
    const strength=[
      coldBreathStrength(-90,-125,1,14,'Céu Limpo'),
      coldBreathStrength(0,50,3,4,'Nevasca'),
      coldBreathStrength(0,50,1,14,'Céu Limpo'),
      coldBreathStrength(83,-104,3,4,'Nevasca')
    ];
    const directions=Array.from({length:4},(_,q)=>{
      clearBreathClouds();
      player.sprite.facing=q*Math.PI/2;
      player.sprite.setState('idle');
      const profile=actorBreathProfile('agnes-bjorn');
      const t=(1+.58-profile.phase)*profile.period;
      drawActorClimate(painter,player,profile,111,111,t,3,3,true,false);
      drawActorClimate(painter,player,profile,111,111,t+.01,3,3,true,false);
      const cloud=breathClouds.find(cloud=>cloud.until>t);
      return {x:cloud.x-111-painter.left,y:cloud.y-111-painter.top,vx:cloud.vx,vy:cloud.vy,
        unique:breathClouds.filter(c=>c.until>t).length,dissipates:cloud.until-t<1.01};
    });
    clearBreathClouds();
    player.sprite.facing=0;
    const t=12;
    for(let i=0;i<160;i++){
      const profile={phase:.58,period:4,seed:i,lastCycle:-Infinity};
      drawActorClimate(painter,player,profile,125,125,t,3,3,true,false);
    }
    const active=breathClouds.filter(c=>c.until>t).length;
    const reduced=(()=>{
      uiSettings.environment=false;
      paintBreathClouds(painter,t);
      const res=breathClouds.filter(c=>c.until>t).length;
      uiSettings.environment=true;
      return res;
    })();
    return {rhythm,distinct:categories.every(c=>c==='012'),gate,strength,directions,active,reduced};
  });
  assert.equal(life.rhythm,161);
  assert.equal(life.distinct,true);
  assert.equal(life.gate,true);
  assert.deepEqual(life.strength,[.87,1,0,0]);
  assert.ok(life.directions.every(row=>row.unique===1&&row.dissipates));
  assert.equal(life.directions[0].x,0);
  assert.ok(life.directions[1].x>0 && life.directions[3].x<0);
  assert.ok(life.directions[0].y>life.directions[2].y && life.directions[1].vx>life.directions[3].vx);
  assert.equal(life.active,48);
  assert.equal(life.reduced,0);

  const social=await page.evaluate(()=>{
    const npc=[...residentDirectory.values()].find(n=>n.genesis && n.social.mood==='preciso');
    const other=[...residentDirectory.values()].find(n=>n.genesis && n.social.mood==='afetuoso');
    player.pos.set(npc.pos.x,npc.pos.z+.38);
    const status=document.getElementById('dlg-reaction');
    const economy=()=>[player.zeny,player.exp,player.hp,player.sp,player.reputation,JSON.stringify(player.inventory)];
    const before=economy();
    openDialogue(npc);
    speakWithResident(npc,'greet');
    const greeting=status.textContent;
    speakWithResident(npc,'insult');
    const anger=status.textContent;
    const first=Boolean(player.livingReaction && npc.livingReaction.emphatic);
    for(let i=0;i<25;i++) speakWithResident(npc,'insult');
    const noRepeat=!npc.livingReaction.emphatic;
    const minus=chronicle.social[npc.id][0];
    speakWithResident(npc,'apology');
    const apology=status.textContent;
    const restored=chronicle.social[npc.id][0];
    const saved=saveGameProgress(true);
    const data=readValidSaveObject();
    closeDialogue();
    const reset=!document.getElementById('dialogue-box').dataset.emotion;
    loadGameProgress(data);
    const remembered=(chronicle.social[npc.id][1]&16)===16;
    openDialogue(other);
    speakWithResident(other,'insult');
    const sadness=status.textContent;
    closeDialogue();
    return {greeting,anger,first,noRepeat,minus,apology,restored,saved,reset,remembered,sadness,
      unchanged:JSON.stringify(before)===JSON.stringify(economy())};
  });
  assert.match(social.greeting,/Curiosidade/);
  assert.match(social.anger,/Irritação/);
  assert.match(social.apology,/Alívio/);
  assert.match(social.sadness,/Tristeza/);
  assert.ok(social.minus<0);
  assert.equal(social.restored,0);
  for(const check of ['first','noRepeat','saved','reset','remembered','unchanged']) assert.equal(social[check],true,check);
  await context.close();

  const mobile=await open({viewport:{width:360,height:700},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await mobile.page.getByRole('button',{name:'Outono',exact:true}).tap();
  await mobile.page.waitForFunction(()=>document.getElementById('title-screen').dataset.preview==='autumn');
  await start(mobile.page);
  assert.equal(await mobile.page.evaluate(()=>currentSeasonIdx),2);
  assert.equal(await mobile.page.evaluate(()=>actorIdlePose(actorBreathProfile('test'),2,'idle')),0);
  await mobile.context.close();
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({population:life.rhythm,poses:life.distinct,breathDirections:life.directions,cloudPool:life.active,seasonSave,social,mobile:true,errors:errors.length},null,2));
}).catch(error=>{console.error(error);process.exitCode=1;});
