const {withBrowser,start,benchmark,root}=require('./browser.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
withBrowser(path.join(root,'dist','chronos.html'),async(open,errors)=>{
  const checks=[];
  const check=(label,value)=>{assert.ok(value,label);checks.push(label);};
  const {page,context}=await open();
  await start(page);
  const metrics=await benchmark(page);
  check('renderização em Canvas 2D',await page.evaluate(()=>painter.ctx instanceof CanvasRenderingContext2D && typeof window.THREE==='undefined'));
  const movement=await page.evaluate(()=>{
    const start=player.pos.clone();
    keys.KeyW=keys.KeyS=keys.KeyA=keys.KeyD=true;
    updateSimulation(1/60);
    const opposing=player.pos.x===start.x&&player.pos.z===start.z;
    keys.KeyW=keys.ShiftLeft=true; syncGuard();
    window.dispatchEvent(new Event('blur'));
    const release=!player.blocking && Object.keys(keys).length===0;
    const before=player.pos.z;
    changeBinding('KeyW','KeyZ');
    onKeyDown(new KeyboardEvent('keydown',{code:'KeyW'}));
    updateSimulation(1/60);
    const remapOld=player.pos.z===before;
    onKeyDown(new KeyboardEvent('keydown',{code:'KeyZ'}));
    updateSimulation(1/60);
    onKeyUp(new KeyboardEvent('keyup',{code:'KeyZ'}));
    const remapNew=player.pos.z<before;
    changeBinding('KeyW','KeyW');
    return [opposing,release,remapOld,remapNew];
  });
  check('entradas opostas, perda de foco e remapeamento',movement.every(Boolean));
  await page.keyboard.press('Escape');
  const before=await page.evaluate(()=>worldClockMinutes);
  await page.waitForTimeout(250);
  check('pausa congela a simulação',before===await page.evaluate(()=>worldClockMinutes));
  await page.keyboard.press('Escape');

  const navigation=await page.evaluate(()=>{
    const reference=(x,z,r)=>frontierBlocked(x,z,r)||
      world.colliders.some(c=>c.active&&(c.x-x)**2+(c.z-z)**2<(c.radius+r)**2);
    let parity=true;
    for(let i=0;i<3000;i++){
      const x=(seededPixel(i,8)%32600)/100-163,z=(seededPixel(i,19)%32600)/100-163;
      if(world.isPointBlocked(x,z,0.42)!==reference(x,z,0.42)) parity=false;
    }
    const unlocked=world.doors.every(d=>{
      const closed=world.isPointBlocked(d.x,d.z,0.42);
      d.collider.active=false;
      const walk=!world.isPointBlocked(d.x,d.z,0.42);
      d.collider.active=true;
      return closed&&walk;
    });
    const reached=new Set();
    for(let i=0;i<44;i++){
      const target=REGIONS_DB[i%REGIONS_DB.length];
      teleportToRegion(target.id);
      reached.add(currentRegionId);
      if (world.isPointBlocked(player.pos.x,player.pos.z,0.42)) return [false,false,false];
    }
    const sites=historicalSites.every(s=>!world.isPointBlocked(s.x,s.z,0.38));
    teleportToRegion('village');
    return [parity,unlocked,reached.size===11,sites];
  });
  check('3.000 colisões comparadas com referência linear',navigation[0]);
  check('15 portas com colisão e passagem',navigation[1]);
  check('44 viagens rápidas, 11 regiões',navigation[2]);
  check('pontos históricos fora de colisores',navigation[3]);

  await page.evaluate(()=>{
    const npc=npcs.find(n=>n.id==='elder'); openDialogue(npc);
  });
  await page.keyboard.press('Escape');
  check('diálogo interrompido preserva controle',await page.evaluate(()=>!currentDialogueNPC&&!isWorldInputBlocked()));
  check('ocultar/retomar missão mantém progresso',await page.evaluate(()=>{
    const q=quests.find(q=>q.id==='q23');
    setQuestHidden(q.id,true);advanceQuestProgress(q.targetType,2);
    return chronicle.hidden.includes(q.id)&&q.progress>=2&&trackQuest(q.id)&&!chronicle.hidden.includes(q.id)&&q.progress>=2;
  }));
  const legacy8=JSON.parse(fs.readFileSync(path.join(root,'tests','legacy-v8.json'),'utf8'));
  const migration=await page.evaluate(data=>{
    const v8=loadGameProgress(data) && player.name===data.name && player.zeny===data.zeny;
    const legacy={...data,version:7};delete legacy.worldProgress;
    const v7=loadGameProgress(legacy) && player.name===data.name && festivalState.phase===data.festivalState.phase;
    return [v8,v7];
  },legacy8);
  check('migração de versões 7 e 8',migration.every(Boolean));

  const storage=await page.evaluate(()=>{
    player.zeny=800;
    saveGameProgress(true);
    const key=storageKey(currentSaveSlot);
    const proto=Object.getPrototypeOf(localStorage), original=proto.setItem;
    player.zeny=801;
    proto.setItem=function(k,v){if(k===key)throw new DOMException('Falha simulada na gravação','QuotaExceededError');return original.call(this,k,v);};
    try { saveGameProgress(true); }
    finally {proto.setItem=original;}
    const old=decodeSave(localStorage.getItem(key))?.zeny===800 && decodeSave(localStorage.getItem(storageKey(currentSaveSlot,true)))?.zeny===800;
    const newer=buildSavePayload();newer.zeny=900;
    localStorage.setItem(key,encodeSave(newer));
    const competing=!saveGameProgress(true)&&decodeSave(localStorage.getItem(key))?.zeny===900;
    const invalid=!decodeSave(JSON.stringify({format:'chronos-save',integrity:'000',data:JSON.stringify(newer)}));
    return [old,competing,invalid];
  });
  check('falha durante escrita preserva cópia válida',storage[0]);
  check('proteção contra gravação concorrente',storage[1]);
  check('falha de integridade detectada',storage[2]);

  for(const viewport of [{width:320,height:620},{width:390,height:844},{width:844,height:390},{width:1280,height:800}]){
    await page.setViewportSize(viewport);
    await page.waitForFunction(w=>painter.screenWidth===w,viewport.width);
    check(`redimensionamento ${viewport.width}×${viewport.height}`,
      await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && painter.canvas.width<=innerWidth));
  }
  const stress=await page.evaluate(()=>{
    const before=performance.now();
    uiSettings.muted=true; applySettings();
    // Desativa gravações durante o ensaio de CPU, que não modifica os slots do navegador.
    nextAutosave=30000;
    for(let i=0;i<144000;i++){
      updateSimulation(0.05);
      if(i%300===0) painter.render(world,cameraFocus,currentSeasonIdx,i*0.05);
    }
    const entities=npcs.length+enemies.length;
    return {elapsedMs:+(performance.now()-before).toFixed(1),simulatedSeconds:7200,entities,particles:feedbackParticles.length,
      runtimeErrors:SafeGuard.logs.filter(e=>e.level==='ERROR').length,
      finite:Number.isFinite(player.pos.x)&&Number.isFinite(player.hp)&&Number.isFinite(player.zeny),
      bounded:feedbackParticles.length<=80 && painter.chunks.size<=56 && document.querySelector('#toast-container').children.length<=4};
  });
  check('7.200 s acelerados, estado finito e caches limitados',stress.finite&&stress.bounded&&stress.runtimeErrors===0);
  await context.close();

  const phone=await open({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await start(phone.page);
  const session=await phone.context.newCDPSession(phone.page);
  const control=await phone.page.getByRole('button',{name:'Mover para cima'}).boundingBox();
  const z=await phone.page.evaluate(()=>player.pos.z);
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:control.x+16,y:control.y+16}]});
  await phone.page.waitForFunction(initial=>player.pos.z<initial-0.2,z);
  await session.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
  check('controle por toque e cancelamento',await phone.page.evaluate(()=>mobileDir.z===0));
  await phone.page.getByRole('button',{name:'Menu',exact:true}).tap();
  await phone.page.getByRole('button',{name:'Talentos',exact:true}).tap();
  check('menu de talentos por toque',await phone.page.locator('#career-modal').isVisible());
  await phone.context.close();
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({checks,metrics,stress},null,2));
}).catch(error=>{console.error(error);process.exitCode=1;});
