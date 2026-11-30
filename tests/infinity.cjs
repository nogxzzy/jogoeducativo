const {withBrowser,start,root}=require('./browser.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');

const out=process.argv[2];
if(out) fs.mkdirSync(out,{recursive:true});

withBrowser(path.join(root,'dist','chronos.html'),async(open,errors)=>{
  const {page,context}=await open({viewport:{width:1280,height:800}},()=>{
    localStorage.setItem('chronos.settings',JSON.stringify({muted:true,flashes:false}));
  });
  await start(page);
  const worldStats=await page.evaluate(()=>{
    const all=npcs.filter(n=>n.genesis);
    const area={};
    const closestRegion=(x,z)=>REGIONS_DB.reduce((a,b)=>Math.hypot(a.cx-x,a.cz-z)<Math.hypot(b.cx-x,b.cz-z)?a:b).id;
    for(const npc of all) {
      const region=closestRegion(npc.work.x,npc.work.z);
      area[region]=(area[region]||0)+1;
    }
    const profiles=Object.fromEntries([...new Set(all.map(n=>n.social.district))].map(id=>[id,all.filter(n=>n.social.district===id).length]));
    let closest=Infinity,bunched=0,bad=0,nearDoor=0,unsafe=0;
    for(let i=0;i<all.length;i++){
      const n=all[i];
      for(const p of [n.home,n.work,n.rest,n.visit]){
        if(!residentGround(p.x,p.z)||!residentSegment(n.home,p)) bad++;
        if(world.doors.some(d=>residentDistance(d,p)<=2.25)) nearDoor++;
        if(enemies.some(e=>residentDistance(e.spawn,p)<11.9)) unsafe++;
        for(let k=0;k<i;k++) for(const other of [all[k].home,all[k].work,all[k].rest,all[k].visit]) {
          const d=residentDistance(p,other);
          closest=Math.min(closest,d);
          if(d<4.14) bunched++;
        }
      }
    }
    return {population:npcs.length,newcomers:all.length,stops:all.length*4,profiles,area,bad,nearDoor,unsafe,bunched,closest};
  });
  assert.equal(worldStats.population,160);
  assert.equal(worldStats.stops,520);
  assert.equal(Object.keys(worldStats.area).length,11);
  for(const issue of ['bad','nearDoor','unsafe','bunched']) assert.equal(worldStats[issue],0,issue);
  assert.ok(worldStats.closest>=4.14);
  console.log(JSON.stringify(worldStats));

  await page.evaluate(()=>{
    introHidden=true;
    for(const id of ['toast-container','discovery-banner','intro-guide']) document.getElementById(id).style.display='none';
    const n=residentDirectory.get('scribe');
    player.pos.set(n.pos.x,n.pos.z+0.3);
    syncPlayerPosition();
  });
  await page.getByText('Falar com Leonor dos Registros',{exact:true}).waitFor();
  await page.keyboard.press('e');
  await page.getByRole('button',{name:'Investigar os Selos das Ruínas'}).click();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#tracker-title').textContent(),'Os Selos das Ruínas');

  const test=await page.evaluate(()=>{
    const testState={};
    testState.stones=expeditionSites.map(site=>{
      player.pos.set(site.x,site.z);
      syncPlayerPosition();
      const target=findNearestInteractable();
      interactNearest();
      inspectExpeditionStone(site);
      return {kind:target?.kind,id:site.id,count:chronicle.expedition.stones.length};
    });
    const ready=buildSavePayload();
    testState.blockedBeforeVictory=!finishExpedition('guardiao');
    testState.archive=finishExpedition('arquivo');
    const archiveWorth=player.zeny;
    testState.archiveOnce=!finishExpedition('arquivo')&&player.zeny===archiveWorth;
    testState.saveDone=loadGameProgress(buildSavePayload())&&chronicle.expedition.route==='arquivo';
    loadGameProgress(ready);
    const boss=enemies.find(e=>e.id==='grakthar');
    const move=battleMoves.royal;
    const baseHp=player.hp;
    player.pos.set(boss.pos.x,boss.pos.z+4.8);
    player.invulnTimer=0;
    boss.sprite.facing=0;
    beginEnemyMove(boss,move);
    testState.aimIsFrozen=insideBattleMove(move,boss.cast.center,0,player.pos.x,player.pos.z);
    player.pos.x+=4.4;
    advanceEnemyBattle(boss,.85,8);
    testState.dodgeAvoided=baseHp===player.hp && boss.state==='RECOVER';
    player.pos.set(boss.pos.x,boss.pos.z+3.7);
    player.invulnTimer=0;
    beginEnemyMove(boss,move);
    const startHp=player.hp;
    advanceEnemyBattle(boss,.81,3.7);
    testState.stillHit=player.hp<startHp;
    damageEnemy(boss,boss.hp-boss.maxHp*.35,'#fff','Fase II');
    testState.bossPhase=boss.phase2&&enemyBattleMove(boss)===battleMoves.crystal;
    damageEnemy(boss,boss.maxHp,'#fff','Vitória');
    testState.victoryRecorded=chronicle.expedition.defeated;
    testState.guarded=finishExpedition('guardiao');
    testState.guardSaved=loadGameProgress(buildSavePayload())&&chronicle.expedition.route==='guardiao';
    const stored=buildSavePayload();
    delete stored.chronicle.expedition;
    loadGameProgress(stored);
    testState.legacyRead=chronicle.expedition.phase==='guide';
    const spectral=enemies.find(e=>e.id==='sem-cabeca');
    const before=questEventCounts.kill_any||0;
    damageEnemy(spectral,spectral.maxHp,'#fff','Resultado');
    testState.noDuplicate=questEventCounts.kill_any-before===1;
    const arrow=enemies.find(e=>e.id==='neri');
    const moveWas=battleMoves.arrows;
    testState.rangedDifferent=enemyBattleMove(arrow)===moveWas&&insideBattleMove(moveWas,arrow.pos,0,arrow.pos.x,arrow.pos.z+5)
      && !insideBattleMove(moveWas,arrow.pos,0,arrow.pos.x+2.5,arrow.pos.z+5);
    const ruins=npcs.find(n=>n.id==='mestre_elias');
    player.pos.set(ruins.pos.x,ruins.pos.z+.5);
    const beforePause=new WorldPoint(ruins.pos.x+8,ruins.pos.z+8);
    spawnProjectile(beforePause,0,'staff',10,false,5000);
    openDialogue(ruins);
    updateSimulation(.04);
    testState.pausedProjectile=projectiles[0]?.pos.z===beforePause.z;
    closeDialogue();
    clearTransientCombat();
    const door=world.doors.find(d=>d.collider.active);
    const openSpace=new WorldPoint(door.x,door.z+1.05);
    spawnProjectile(openSpace,Math.PI,'staff',10,false,9990);
    updateSimulation(.05);
    testState.wallsStopShots=!projectiles.length;
    clearTransientCombat();
    for(let i=0;i<40;i++) emitBattleArt('ice',player.pos);
    testState.bounded=battleParticles.length===24;
    ageBattleArt(1);
    testState.expired=battleParticles.length===0&&battlePool.length===24;
    return testState;
  });
  console.log(JSON.stringify(test));
  for(const [id,value] of Object.entries(test)) {
    if(id==='stones') {
      assert.deepEqual(value.map(s=>[s.kind,s.count]),[['expedition',1],['expedition',2],['expedition',3]]);
    } else assert.equal(value,true,id);
  }
  if(out) {
    await page.evaluate(()=>{
      player.hp=player.getMaxHP();
      const boss=enemies.find(e=>e.id==='grakthar');
      boss.state='IDLE';boss.sprite.setState('idle');boss.hp=boss.maxHp;
      boss.pos.set(boss.spawn.x,boss.spawn.z);
      player.pos.set(boss.pos.x+1.3,boss.pos.z+5.3);
      syncPlayerPosition();
      worldClockMinutes=960;
      setViewHeight(320);
      boss.sprite.facing=Math.atan2(player.pos.x-boss.pos.x,player.pos.z-boss.pos.z);
      beginEnemyMove(boss,battleMoves.crystal);
    });
    await page.locator('#boss-phase').getByText('Preparando · Colunas de cristal',{exact:true}).waitFor();
    await page.screenshot({path:path.join(out,'sinal-cristal.png'),animations:'disabled'});
    await page.evaluate(()=>{
      const boss=enemies.find(e=>e.id==='grakthar');
      boss.state='RECOVER';boss.attackCooldown=1.1;boss.cast.move=null;
      emitBattleArt('rune',boss.pos,boss.sprite.facing,6.7,'line');
      emitBattleArt('earth',new WorldPoint(boss.pos.x-3,boss.pos.z+2),0,3.2);
    });
    await page.screenshot({path:path.join(out,'impacto-cristal.png'),animations:'disabled'});
  }
  await context.close();
  assert.deepEqual(errors,[]);
}).catch(error=>{console.error(error);process.exitCode=1;});
