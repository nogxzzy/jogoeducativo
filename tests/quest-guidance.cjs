const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {withBrowser,start,root}=require('./browser.cjs');
const file=process.argv[2]||path.join(root,'dist/chronos.html'),output=process.argv[3];
if(output) fs.mkdirSync(output,{recursive:true});

withBrowser(file,async(open,errors)=>{
  const {page,context}=await open({viewport:{width:1100,height:760}},()=>{
    localStorage.setItem('chronos.settings',JSON.stringify({renderer:'webgl',muted:true,adaptiveEffects:false}));
  });
  await start(page);
  const read=()=>page.evaluate(()=>{
    const goal=missionGuidance(),marker=wayfinderPOIs().find(p=>p.tracked);
    return {id:goal?.questId,kind:goal?.kind,npc:goal?.npcId,name:goal?.name,x:marker?.x,z:marker?.z};
  });
  const initial=await read();
  assert.equal(initial.id,'q1');assert.equal(initial.npc,'elder');
  await page.keyboard.press('m');
  const select=page.locator('#wayfinder-mission');
  assert.equal(await select.locator('option[value=q2]').count(),0,'locked main mission');
  assert.equal(await select.locator('option[value=fair]').count(),0,'locked chapter');
  await select.selectOption('q6');
  assert.equal((await read()).kind,'area');
  await select.selectOption('q1');
  await page.keyboard.press('Escape');
  async function talkTo(id) {
    await page.evaluate(id=>{
      const npc=residentDirectory.get(id);
      player.pos.set(npc.pos.x,npc.pos.z+.25);
      syncPlayerPosition();
      openDialogue(npc);
    },id);
  }
  await talkTo('elder');
  assert.equal((await read()).kind,'turnin');
  await page.getByRole('button',{name:/Aceitar: O canal silencioso/}).click();
  await page.evaluate(()=>closeDialogue());
  const accepted=await read();
  assert.equal(accepted.npc,'miller');
  const movement=await page.evaluate(()=>{
    const npc=residentDirectory.get('miller');
    // Move the real resident through the same collision-aware locomotion routine used by play.
    const start={x:npc.pos.x,z:npc.pos.z};
    for(const [dx,dz] of [[.6,0],[0,.6],[-.6,0],[0,-.6]]) {
      moveWorldBody(npc.pos,dx,dz,.4,true);
      if(Math.hypot(npc.pos.x-start.x,npc.pos.z-start.z)>.1) break;
    }
    const marker=wayfinderPOIs().find(p=>p.tracked);
    return {start,actual:{x:npc.pos.x,z:npc.pos.z},pin:{x:marker.x,z:marker.z}};
  });
  assert.notDeepEqual(movement.actual,movement.start);
  assert.deepEqual(movement.pin,movement.actual);
  const edge=await page.evaluate(()=>{
    const npc=residentDirectory.get('miller');
    player.pos.set(npc.pos.x+78,npc.pos.z+32);
    syncPlayerPosition();
    const canvas=document.getElementById('minimap-canvas');
    drawMinimap();
    const marker=projectMissionMarker(npc.pos,mapTransform(player.pos,1.8,0,160),160,true);
    const {x,y}=marker;
    const pixels=canvas.getContext('2d').getImageData(Math.round(x)-12,Math.round(y)-12,25,25).data;
    let gold=0;
    for(let i=0;i<pixels.length;i+=4) if(pixels[i]>230&&pixels[i+1]>190&&pixels[i+2]<185) gold++;
    return {...marker,gold,distance:document.getElementById('wayfinder-objective-mini').textContent};
  });
  assert.ok(edge.offscreen && edge.x<80 && edge.y<80 && edge.gold>10,JSON.stringify(edge));
  assert.ok(edge.distance.includes('Mila'));
  if(output) await page.locator('#minimap-box').screenshot({path:path.join(output,'minimapa.png')});
  await talkTo('miller');
  await page.evaluate(()=>closeDialogue());
  const next=await read();assert.equal(next.npc,'porter');
  await page.keyboard.press('m');
  assert.ok((await page.locator('#wayfinder-objective').textContent()).includes(next.name));
  if(output) await page.locator('#map-modal').screenshot({path:path.join(output,'mapa.png')});
  await page.keyboard.press('Escape');
  const encoded=await page.evaluate(()=>{
    if(!saveGameProgress(true)) throw Error('Falha ao gravar a partida');
    return localStorage.getItem('chronos.v9.slot.1');
  });
  assert.ok(encoded);
  await context.close();
  const resumed=await open({},'localStorage.setItem("chronos.v9.slot.1",'+JSON.stringify(encoded)+')');
  await resumed.page.getByRole('button',{name:'Continuar',exact:true}).click();
  const restored=await resumed.page.evaluate(()=>{
    const goal=missionGuidance(), npc=residentDirectory.get(goal.npcId),pin=wayfinderPOIs().find(p=>p.tracked);
    return {id:goal.questId,npc:goal.npcId,actual:npc.pos.x===pin.x&&npc.pos.z===pin.z};
  });
  assert.deepEqual(restored,{id:'water',npc:'porter',actual:true});
  const deliver=await resumed.page.evaluate(()=>{
    openDialogue(residentDirectory.get('porter'));
    const result=missionGuidance();closeDialogue();
    return {npc:result.npcId,kind:result.kind};
  });
  assert.deepEqual(deliver,{npc:'elder',kind:'turnin'});
  const chain=await resumed.page.evaluate(()=>{
    trackQuest('q1');completeQuest('q1');
    const goal=missionGuidance(),hiddenId='q2';
    setQuestHidden(hiddenId,true);
    const hidden=wayfinderPOIs().some(point=>point.questId===hiddenId);
    return {id:goal.questId,kind:goal.kind,hidden,lockedRejected:!trackQuest('q5')};
  });
  assert.deepEqual(chain,{id:'q2',kind:'area',hidden:false,lockedRejected:true});
  await resumed.context.close();
  assert.deepEqual(errors,[]);
  const result={initial,accepted,movement,edge,next,restored,deliver,chain,errors};
  if(output) fs.writeFileSync(path.join(output,'missoes.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify(result,null,2));
}).catch(error=>{console.error(error);process.exitCode=1;});
