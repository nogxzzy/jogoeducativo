const {withBrowser,start,root}=require('./browser.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const output=process.argv[2];
const muted=()=>localStorage.setItem('chronos.settings',JSON.stringify({muted:true,camera:false}));

async function combat(page) {
  return page.evaluate(()=>{
    const verify=(test,message)=>{if(!test) throw Error(message);};
    const place=(target,x,z)=>{
      target.pos.set(x,z);target.spawn.set(x,z);target.state='IDLE';
      target.hp=target.maxHp;target.sprite.visible=true;
    };
    const a=partyCompanion, foe=enemies.find(e=>e.id==='triz');
    const far=enemies.find(e=>e.id==='ruk');
    player.pos.set(-12,-7.8);
    player.facing=Math.PI;
    syncPlayerPosition();
    place(foe,-12,-10);
    place(far,18,3);
    companionMode='manual';
    a.pos.set(-14,-7.8);
    const initial=foe.hp;
    // These scenarios require a surviving target. A maximum critical can kill
    // Triz (58 HP) with the starting weapon before Agnes receives a command.
    const attackWithoutCritical=()=>{
      const random=Math.random;
      try{Math.random=()=>.99;return performPlayerAttack();}finally{Math.random=random;}
    };
    const playWeapon=audio.playWeaponSound;
    let cues=0;
    audio.playWeaponSound=function(...args){cues++;return playWeapon.apply(this,args);};
    verify(attackWithoutCritical()&&!performPlayerAttack(),'Ataque duplicado');
    verify(foe.hp===initial,'Dano aplicado antes do quadro');
    const plan=player.action;
    stepCombatAction(player,.05);
    verify(!plan.fired && foe.hp===initial&&cues===0,'Golpe ou áudio adiantados');
    stepCombatAction(player,.13);
    verify(plan.fired&&foe.hp<initial,'Golpe ausente');
    const after=foe.hp;
    stepCombatAction(player,.14);
    stepCombatAction(player,.14);
    verify(foe.hp===after&&cues===1,'Evento ou áudio repetidos');
    audio.playWeaponSound=playWeapon;
    const actionTiming={before:initial,after,id:plan.id,marker:plan.marker};

    verify(commandCompanion('arrow'),'Comando de flecha recusado');
    verify(!commandCompanion('arrow')&&projectiles.length===0,'Comando duplicado');
    const arrow=partyCompanion.action;
    const held=arrow.elapsed;
    stepParty(.35,true);
    verify(held===arrow.elapsed,'Pausa durante flecha não preservada');
    stepCombatAction(a,.30);
    verify(projectiles.length===1&&projectiles[0].kind==='companion','Flecha ausente no quadro de soltura');
    verify(!commandCompanion('ward'),'Ações concorrentes de Agnes');
    for(let i=0;i<18;i++) stepProjectiles(.025);
    verify(projectiles.length===0&&foe.hp<after,'Flecha não atingiu o alvo');
    stepCombatAction(a,.3);
    verify(synchrony===51,'A Sincronia precisa de alternância na mesma criatura');

    player.hp=60;
    verify(commandCompanion('ward'),'Proteção não aceita');
    stepCombatAction(a,.4);
    verify(teamGuard>0&&player.hp>60,'Proteção não aplicada');
    stepCombatAction(a,.3);
    verify(!commandCompanion('ward'),'Proteção ignorou recarga');
    recordTeamHit('bjorn',foe);
    recordTeamHit('agnes',foe);
    verify(synchrony===100,'Sincronia não carregou');
    place(foe,-12,-10);
    a.cooldown=0;
    verify(commandCompanion('link'),'Sincronia recusada');
    verify(synchrony===0&&a.action&&player.action,'Sincronia sem dois participantes');
    stepCombatAction(player,.45);
    stepCombatAction(a,.45);
    verify(projectiles.some(p=>p.kind==='link'),'Projétil cooperativo ausente');
    const beforeVictory=player.zeny;
    for(let i=0;i<18;i++) stepProjectiles(.025);
    finishEnemyDefeat(foe);
    const earned=(player.zeny-beforeVictory);
    verify(!finishEnemyDefeat(foe)&&player.zeny-beforeVictory===earned&&earned===foe.zeny,'Recompensa duplicada');

    clearTransientCombat();
    const max=projectilePool.length;
    for(let i=0;i<300;i++){
      for(let j=0;j<35;j++) spawnProjectile(far.pos,0,'bow',3,false,i*35+j);
      clearTransientCombat();
      verify(projectilePool.length===max&&projectiles.length===0,'Projétil vazou durante transições');
    }
    a.sp=0;
    verify(!commandCompanion('arrow'),'Comando sem energia');
    damageCompanion(999);
    verify(a.hp===0&&!a.action,'Agnes em estado inválido');
    for(let i=0;i<150;i++) stepParty(.05,false);
    verify(a.hp>0&&a.sprite.state!=='dead','Agnes não voltou à formação');

    // Ações iniciadas antes de viagem, esquiva ou recarga nunca são executadas depois.
    restoreEnemySpawn(foe);
    player.attackCooldown=0;
    verify(performPlayerAttack(),'Falha na segunda batalha');
    const interrupted=player.action;
    triggerDodge();
    stepCombatAction(player,.40);
    verify(!interrupted.fired,'Ataque cancelado pela esquiva disparou');
    player.dodgeTimer=0;player.attackCooldown=0;
    verify(performPlayerAttack(),'Falha antes de carregar');
    const saved=buildSavePayload();
    loadGameProgress(saved);
    stepCombatAction(player,.40);
    verify(!player.action,'Ataque atravessou a recarga da partida');

    a.cooldown=a.wardCooldown=0;
    a.sp=30;
    companionMode='automatic';
    player.hp=player.getMaxHP();
    place(foe,-12,-10);
    a.pos.set(-14,-7.8);
    touchCombat();
    stepParty(.05,false);
    verify(!a.action&&!commandCompanion('arrow'),'O alerta inimigo autorizou um disparo antes de Björn');
    player.attackCooldown=0;
    player.dodgeTimer=0;
    verify(attackWithoutCritical(),'Björn não iniciou a batalha');
    stepCombatAction(player,.15);
    verify(isPartyEncounterStarted(),'Primeiro golpe de Björn não abriu o combate da dupla');
    companionDecision=0;
    stepParty(.05,false);
    verify(a.action?.kind==='bow','Modo automático não escolheu flecha');
    a.action=null;
    a.wardCooldown=0;a.sp=30;
    companionDecision=0;
    companionMode='support';
    player.hp=50;
    stepParty(.05,false);
    verify(a.action?.kind==='support','Modo suporte não priorizou proteção');
    a.action=null;
    player.hp=player.getMaxHP();
    companionMode='manual';
    resetCombatActions();place(foe,-12,-10);foe.hp=1;
    player.attackCooldown=0;player.dodgeTimer=0;
    verify(attackWithoutCritical(),'Golpe de derrota não iniciou');
    stepCombatAction(player,.18);
    verify(foe.state==='DEAD'&&!isPartyEncounterStarted()&&!commandCompanion('arrow'),
      'Agnes tentou disparar contra um inimigo derrotado');
    const fixed=uiSettings.adaptiveEffects;
    uiSettings.adaptiveEffects=true;
    const mark=performance.now()+300;
    for (let i=0;i<260;i++) measureCombatFrame(mark+i*39,16,false);
    verify(combatEffectTier>0,'Modo automático não reduziu os efeitos secundários');
    for (let i=0;i<1320;i++) measureCombatFrame(mark+260*39+i*16.67,2,false);
    verify(combatEffectTier===0,'Modo automático não restaurou os efeitos');
    uiSettings.adaptiveEffects=fixed;

    return {actionTiming,earned,projectilePool:projectilePool.length,cycleCount:300,companionXp:a.exp,questCount:quests.length,
      assistModes:3,adaptive:true};
  });
}

async function framing(page) {
  return page.evaluate(()=>{
    const ctx=document.createElement('canvas').getContext('2d');
    ctx.canvas.width=ctx.canvas.height=64;
    const check=(hero,kind,weapon)=>{
      const hashes=[];
      for(let index=0;index<8;index++){
        const art=makeJointFrame(hero,weapon,0,kind,index);
        ctx.clearRect(0,0,64,64);ctx.drawImage(art,0,0);
        const pixels=ctx.getImageData(20,31,26,18).data;
        let hash=0;
        for(const value of pixels) hash=Math.imul(hash,31)+value|0;
        hashes.push(hash);
      }
      return new Set(hashes).size;
    };
    const motion={bjorn:check('bjorn','heavy','greatsword'),agnes:check('agnes','bow','bow'),idle:check('agnes','idle','bow')};
    const sane=point=>Number.isFinite(point.x)&&Number.isFinite(point.z)&&!world.isPointBlocked(point.x,point.z,.34);
    const travelled=[...REGIONS_DB].every(region=>{
      teleportToRegion(region.id);
      return sane(partyCompanion.pos)&&wayfinderDistance(partyCompanion.pos,player.pos)<3;
    });
    teleportToRegion('village');
    player.pos.set(-5,54);
    syncPlayerPosition();
    const course=[[-5,51],[4,51],[4,44]];
    let safeFollow=true;
    for (const [x,z] of course) {
      const from=player.pos.clone();
      for(let i=1;i<=70;i++){
        player.pos.set(from.x+(x-from.x)*i/70,from.z+(z-from.z)*i/70);
        movePartyCompanion(.035);
        safeFollow&&=sane(partyCompanion.pos);
      }
    }
    const arrived=wayfinderDistance(player.pos,partyCompanion.pos)<3;
    const projection=(()=>{
      painter.zoom=1.032;
      const projected=painter.screenPosition(player.pos);
      const restored=painter.worldPosition(projected.x,projected.y);
      return wayfinderDistance(restored,player.pos)<1e-8;
    })();
    return {motion,travelled,projection,safeFollow,arrived,duo:duoEnabled};
  });
}

module.exports={combat,framing};
if(require.main===module)(async()=>withBrowser(path.join(root,'dist/chronos.html'),async(open,errors)=>{
  const desktop=await open({},muted);
  const {page}=desktop;
  await page.locator('[data-outfit="duo"]').click();
  await start(page);
  await page.locator('#duo-hud').waitFor({state:'visible'});
  await page.getByRole('button',{name:'Ficha e equipamentos de Agnes'}).click();
  await page.getByLabel('Assistência').selectOption('manual');
  await page.getByLabel('Arco de Agnes').selectOption({label:'Arco Longo dos Patrulheiros'});
  await page.getByRole('button',{name:'Equipar',exact:true}).first().click();
  assert.equal(await page.evaluate(()=>partyCompanion.equipped.weapon.id),'ranger_bow');
  await page.keyboard.press('Escape');
  const report=await combat(page);
  const frames=await framing(page);
  assert.ok(frames.motion.bjorn>=6&&frames.motion.agnes>=6&&frames.motion.idle>=3,JSON.stringify(frames));
  assert.ok(frames.travelled&&frames.projection&&frames.safeFollow&&frames.arrived&&frames.duo,JSON.stringify(frames));
  const save=await page.evaluate(()=>{
    const value=buildSavePayload();
    return encodeSave(value);
  });
  if(output){
    fs.mkdirSync(output,{recursive:true});
    await page.screenshot({path:path.join(output,'dupla-testada.png')});
  }
  await desktop.context.close();
  const reloaded=await open({},`localStorage.setItem('chronos.v9.slot.1',${JSON.stringify(save)});`);
  await reloaded.page.getByRole('button',{name:'Continuar',exact:true}).click();
  assert.deepEqual(await reloaded.page.evaluate(()=>[player.outfit,duoEnabled,companionMode,partyCompanion.equipped.weapon.id]),['bjorn',true,'manual','ranger_bow']);
  await reloaded.context.close();
  for (const outfit of ['agnes','bjorn']) {
    const solo=await open({},muted);
    await solo.page.locator('[data-outfit="'+outfit+'"]').click();
    await start(solo.page);
    assert.deepEqual(await solo.page.evaluate(()=>[player.outfit,duoEnabled]),[outfit,false]);
    await solo.context.close();
  }
  const mobile=await open({viewport:{width:390,height:760},isMobile:true,hasTouch:true},muted);
  await mobile.page.locator('[data-outfit="duo"]').tap();
  await start(mobile.page);
  await mobile.page.getByRole('button',{name:'Ficha e equipamentos de Agnes'}).tap();
  assert.equal(await mobile.page.locator('#team-modal').isVisible(),true);
  assert.ok(await mobile.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await mobile.page.getByRole('button',{name:'Fechar equipe'}).tap();
  await mobile.page.locator('#duo-ward').tap();
  await mobile.page.waitForFunction(()=>teamGuard>0);
  await mobile.context.close();
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({combat:report,body:frames,save:true,mobile:true,errors:errors.length},null,2));
}))().catch(error=>{console.error(error);process.exitCode=1;});
