const {withBrowser,start,root}=require('./browser.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const output=process.argv[2];
if(output) fs.mkdirSync(output,{recursive:true});

const master=path.join(root,'dist/chronos.html');
const muted=()=>{
  localStorage.setItem('chronos.settings',JSON.stringify({muted:true}));
  localStorage.setItem('chronos.orbe.settings','{}');
};

async function mapAudit(page) {
  const view=await page.evaluate(()=>{
    const collision=[];
    let inner=0,outer=0;
    for(let i=-154;i<=154;i+=2) for(const side of [-1,1]){
      for(const p of [[side*165,i],[i,side*165]]) outer+=Number(world.isPointBlocked(...p,.42));
      for(const p of [[side*155,i],[i,side*155]]) inner+=Number(frontierBlocked(...p,.42));
      for(const p of [[side*164,i],[i,side*164]]) collision.push(world.isPointBlocked(...p,.42));
    }
    const previous=buildSavePayload();
    const migrated={...previous,pos:{x:164,z:90},waypoint:{x:999,z:0,name:'Destino inválido'}};
    const recovered=loadGameProgress(migrated)&&player.pos.x>156&&player.pos.x<164&&
      Math.abs(player.pos.z-90)<5&&!world.isPointBlocked(player.pos.x,player.pos.z,.42)&&
      player.zeny===previous.zeny&&!mapWaypoint;
    return {outer,inner,contact:collision.every(Boolean),recovered};
  });
  assert.equal(view.outer,620);
  assert.equal(view.inner,0);
  assert.ok(view.contact&&view.recovered);
  const route=await page.evaluate(async()=>{
    const start={x:3,z:47},goal={x:24,z:9};
    player.pos.set(start.x,start.z);syncPlayerPosition();
    if(!setWayfinderDestination(goal,'Encruzilhada do Norte')) throw Error('Destino bloqueado');
    for(let i=0;i<550&&!wayfinder.route&&wayfinder.status!=='unreachable';i++){
      updateWayfinder(.05);
      if(i%15===0) await new Promise(requestAnimationFrame);
    }
    const steps=wayfinder.route;
    if(!steps) throw Error(wayfinder.status);
    const from=wayfinder.metres;
    const checked=wayfinder.checked;
    const bypassed=!waypointLine(start,goal);
    const valid=steps.slice(1).every((point,i)=>waypointLine(steps[i],point));
    player.pos.set(steps[1].x,steps[1].z);
    updateWayfinder(.5);
    const remaining=wayfinder.metres;
    const saved=buildSavePayload();
    const invalid=!setWayfinderDestination({x:174,z:1})&&!setWayfinderDestination({x:35,z:48});
    clearWayfinderDestination();
    loadGameProgress(saved);
    const restored=mapWaypoint?.name;
    const modal=Array.from({length:100},()=>{
      toggleModal('map-modal');
      const open=document.getElementById('map-modal').style.display==='flex';
      toggleModal('map-modal');
      return open&&document.getElementById('map-modal').style.display==='none';
    }).every(Boolean);
    player.pos.set(goal.x,goal.z);
    updateWayfinder(.45);
    const arrived=!mapWaypoint&&wayfinder.metres===0;
    return {steps:steps.length,from,remaining,valid,invalid,restored,arrived,modal,checked,bypassed};
  });
  assert.ok(route.from>route.remaining&&route.remaining>0);
  assert.ok(route.steps>=3&&route.valid&&route.invalid&&route.arrived&&route.modal&&route.checked>0&&route.bypassed);
  assert.equal(route.restored,'Encruzilhada do Norte');
  await page.keyboard.press('m');
  await page.getByRole('button',{name:'Centralizar em Agnes'}).click();
  const map=page.locator('#world-map-canvas');
  await map.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>Boolean(mapWaypoint));
  assert.ok(await page.evaluate(()=>wayfinderView.zoom>=2));
  if(output) await page.screenshot({path:path.join(output,'wayfinder.png')});
  await page.keyboard.press('Escape');
  return {view,route};
}

async function removalAudit(page) {
  const migrated = await page.evaluate(() => {
    const start=buildSavePayload();
    const retired={id:'orbe_chronos',qty:1};
    const potion=start.inventory.find(stack=>stack.id==='hp_pot');
    const saved={
      ...start,name:'Agnes do Vale',zeny:3210,exp:17,pos:{x:2,z:54},
      inventory:[...start.inventory,retired,retired],
      rewardInbox:[{id:'hp_pot',qty:2},retired],
      chronicle:{...start.chronicle,favorites:['hp_pot',retired.id],orbe:{bonds:['lumifox']}},
      live:{...start.live,orbeDefeats:[['triz',20]]},
      quests:start.quests.map(quest=>quest.id==='q1'?{...quest,progress:1,status:'ready'}:quest),
      waypoint:{x:24,z:9,name:'Encruzilhada do Norte'}
    };
    const decoded=decodeSave(encodeSave(saved));
    if (!decoded || !loadGameProgress(decoded)) throw Error('Falha ao abrir a partida v9');
    const updated=decodeSave(encodeSave(buildSavePayload()));
    const invalid=!decodeSave(encodeSave({...saved,inventory:[...saved.inventory,{id:'item_inexistente',qty:1}]}));
    const retiredMarker=normalizeLegacySave({...saved,waypoint:{name:'Lumifox',x:-21,z:-29}}).waypoint===null;
    const preserved=updated.name===saved.name&&updated.zeny===3210&&updated.exp===17&&updated.pos.x===2&&
      updated.inventory.find(stack=>stack.id===potion.id)?.qty===potion.qty&&
      updated.rewardInbox.length===1&&updated.rewardInbox[0].id==='hp_pot'&&updated.rewardInbox[0].qty===2&&
      updated.chronicle.favorites.length===1&&updated.chronicle.favorites[0]==='hp_pot'&&
      updated.quests.find(quest=>quest.id==='q1')?.status==='ready'&&updated.waypoint.name===saved.waypoint.name;
    const clean=!updated.inventory.some(stack=>stack.id===retired.id)&&
      !Object.hasOwn(ITEMS_DB,retired.id)&&!Object.hasOwn(updated.chronicle,'orbe')&&
      !Object.hasOwn(updated.live,'orbeDefeats')&&localStorage.getItem('chronos.orbe.settings')===null;
    const baseWorld=enemies.some(enemy=>enemy.id==='triz'&&enemy.hp>0)&&spectralAlly.id==='aldebaran';
    return {preserved,clean,retiredMarker,invalid,baseWorld};
  });
  assert.deepEqual(migrated,{preserved:true,clean:true,retiredMarker:true,invalid:true,baseWorld:true});
  await page.keyboard.press('o');
  assert.equal(await page.evaluate(()=>isAnyModalOpen()),false);
  await page.keyboard.press('i');
  assert.equal(await page.locator('#inventory-modal').isVisible(),true);
  assert.equal(await page.getByText(/Núcleo da Eternidade/).count(),0);
  await page.keyboard.press('Escape');
  await page.keyboard.press('k');
  assert.equal(await page.locator('#codex-modal').isVisible(),true);
  assert.equal(await page.getByRole('button',{name:/Dimensão do Orbe/}).count(),0);
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('button',{name:/Orbe/}).count(),0);
  return migrated;
}

async function touchAudit(open){
  const {page,context}=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true},muted);
  await start(page);
  const map=page.locator('#world-map-canvas');
  await page.getByRole('button',{name:'Abrir mapa de Chronos'}).tap();
  await map.waitFor();
  await page.getByRole('button',{name:'Centralizar em Agnes'}).tap();
  const origin=await page.evaluate(()=>[player.pos.x,player.pos.z,wayfinderView.zoom,wayfinderView.x]);
  const box=await map.boundingBox();
  const cdp=await context.newCDPSession(page);
  const x=Math.round(box.x+box.width/2),y=Math.round(box.y+box.height/2);
  const touch=(type,coords)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:coords.map(([px,py],id)=>({x:px,y:py,id}))});
  await touch('touchStart',[[x-32,y-3],[x+32,y+3]]);
  await touch('touchMove',[[x-60,y-4],[x+60,y+4]]);
  await touch('touchEnd',[]);
  await page.waitForFunction(before=>wayfinderView.zoom>before,origin[2]);
  const zoom=await page.evaluate(()=>wayfinderView.zoom);
  await touch('touchStart',[[x-10,y]]);
  await touch('touchMove',[[x+42,y+8]]);
  await touch('touchEnd',[]);
  const pan=await page.evaluate(()=>wayfinderView.x);
  assert.notEqual(pan,origin[3]);
  await page.getByRole('button',{name:'Centralizar em Agnes'}).tap();
  await map.tap({position:{x:Math.round(box.width*.56),y:Math.round(box.height*.45)}});
  await page.locator('#wayfinder-mark').tap();
  const result=await page.evaluate(()=>({pinned:Boolean(mapWaypoint),stationary:[player.pos.x,player.pos.z],scroll:document.querySelector('#map-modal .modal-body').scrollWidth}));
  assert.deepEqual(result.stationary,origin.slice(0,2));
  assert.ok(result.pinned);
  assert.ok(result.scroll<=390);
  await context.close();
  return {zoom,pan,stationary:true,pinned:true};
}

(async()=>{
  await withBrowser(master,async(open,errors)=>{
    const {page,context}=await open({viewport:{width:1200,height:760}},muted);await start(page);
    const map=await mapAudit(page);
    const migration=await removalAudit(page);
    const touch=await touchAudit(open);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({map,migration,touch,errors:errors.length},null,2));
    await context.close();
  });
})().catch(error=>{console.error(error);process.exitCode=1;});
