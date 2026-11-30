const {withBrowser,start,root}=require('./browser.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');

withBrowser(path.join(root,'dist','chronos.html'),async(open,errors)=>{
  const {page,context}=await open({viewport:{width:1200,height:760}});
  await start(page);
  const stats=await page.evaluate(()=>{
    const real = npc => !['festival_bard','friendly_ghost','secret_merchant','dev_npc'].includes(npc.id);
    const newcomers=npcs.filter(n=>n.genesis);
    const plain=text=>text.normalize('NFC').trim().toLocaleLowerCase('pt-BR');
    const ids=new Set(),names=new Set(),front=new Set(),silhouettes=new Set(),lines=new Set(),personal=new Set();
    const regions={},issues=[];
    const canvas=document.createElement('canvas');
    canvas.width=48; canvas.height=52;
    const cx=canvas.getContext('2d',{willReadFrequently:true});
    const pixels=(npc,dir,col)=>{
      const [x,y]=npc.sprite.castFrame;
      cx.clearRect(0,0,48,52);
      cx.drawImage(npc.sprite.sheet,x+col*48,y+dir*52,48,52,0,0,48,52);
      return cx.getImageData(0,0,48,52).data;
    };
    // Flood-fill the connected dry map using the player's collision radius.
    const from= -163,to=163,span=to-from+1;
    const visited=new Uint8Array(span*span);
    const queue=new Int32Array(visited.length);
    const code=(x,z)=>(z-from)*span+(x-from);
    const free=(x,z)=>!world.isWaterAt(x,z)&&!world.isPointBlocked(x,z,.42);
    let tail=1;
    queue[0]=code(0,54);
    visited[queue[0]]=1;
    for (let index=0;index<tail;index++) {
      const cell=queue[index], x=cell%span+from, z=Math.floor(cell/span)+from;
      for (const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const X=x+dx,Z=z+dz,key=code(X,Z);
        if (X<from||X>to||Z<from||Z>to||visited[key]) continue;
        if (!free(X,Z) || !free(x+dx/2,z+dz/2)) continue;
        visited[key]=1;
        queue[tail++]=key;
      }
    }
    const walkFromVillage=spot=>{
      const xx=Math.round(spot.x),zz=Math.round(spot.z);
      for(let x=xx-2;x<=xx+2;x++) for(let z=zz-2;z<=zz+2;z++) {
        if(visited[code(x,z)] && residentSegment(new WorldPoint(x,z),spot)) return true;
      }
      return false;
    };
    const action=(id)=>document.querySelector(`[data-social-action="${id}"]`);
    let fullyApproachable=0,workVariants=0,legacyApproached=0,actionCount=0;
    for(const npc of npcs) {
      ids.add(npc.id);
      names.add(plain(npc.name));
      regions[npc.family]=(regions[npc.family]||0)+1;
      const texts=Object.values(npc.social.lines).map(plain);
      texts.forEach(t=>lines.add(t));
      personal.add(plain(npc.social.quote));
      if(texts.length<12 || new Set(texts).size!==texts.length || texts.some(t=>t.length<25 || /[\uFFFD\u0000-\u001F]/.test(t))) issues.push(npc.id+' texto');
      const identity=pixels(npc,0,0);
      front.add(identity.join(','));
      let mask='';
      for(let direction=0;direction<4;direction++) {
        mask+=pixels(npc,direction,0).filter((v,i)=>i%4===3).map(x=>x>0?1:0).join('');
        if(npc.genesis) {
          const frames=new Set();
          for(let col=0;col<8;col++) frames.add(pixels(npc,direction,col).join(','));
          if(frames.size<7) issues.push(npc.id+' quadro '+direction);
          else workVariants++;
        }
      }
      silhouettes.add(mask);
      if(npc.genesis && (!residentSegment(npc.home,npc.work) || !residentSegment(npc.home,npc.rest)
        || !residentSegment(npc.home,npc.visit) || ![npc.home,npc.work,npc.rest,npc.visit].every(walkFromVillage))) issues.push(npc.id+' rota');
      if(npc.genesis || real(npc)) {
        player.pos.set(npc.pos.x,npc.pos.z);
        if(findNearestInteractable()?.obj!==npc && npc.genesis) issues.push(npc.id+' alcance');
        else if(npc.genesis) fullyApproachable++;
        else if(findNearestInteractable()?.obj===npc) legacyApproached++;
      }
      // The portal, festival and hidden characters remain interaction-gated in gameplay.
      openDialogue(npc);
      if(document.getElementById('dlg-npc-name').textContent!==npc.name) issues.push(npc.id+' título');
      for(const id of ['greet','chat','work','region','praise','insult','apology','farewell']) {
        const btn=action(id);
        if(!btn) {issues.push(npc.id+' '+id);continue;}
        btn.click();
        if(!Object.values(npc.social.lines).includes(document.getElementById('dlg-text').textContent)) issues.push(npc.id+' fala '+id);
        actionCount++;
      }
      action('farewell').click();
      if(currentDialogueNPC) issues.push(npc.id+' despedida');
    }
    const issuesCount=issues.length;
    return {npcs:npcs.length,newcomers:newcomers.length,permanent:npcs.filter(real).length,ids:ids.size,names:names.size,
      front:front.size,silhouettes:silhouettes.size,lines:lines.size,personal:personal.size,
      reachableCells:tail,fullyApproachable,legacyApproached,workVariants,actionCount,
      residentProfessions:new Set(newcomers.map(n=>n.social.trade)).size,
      regions,issuesCount,issues:issues.slice(0,30)};
  });
  console.log(JSON.stringify(stats,null,2));
  assert.deepEqual(stats.issues,[]);
  assert.equal(stats.npcs,160);
  for(const key of ['ids','names','front','silhouettes','personal']) assert.equal(stats[key],160,key);
  assert.equal(stats.lines,2240);
  assert.equal(stats.fullyApproachable,130);
  assert.equal(stats.workVariants,520);
  assert.equal(stats.actionCount,1280);
  assert.ok(stats.permanent>=150);
  assert.ok(stats.fullyApproachable+stats.legacyApproached>=150);
  const outcome=await page.evaluate(()=>{
    const npc=npcs.find(n=>n.id==='resident-flor-de-fita');
    player.pos.set(npc.work.x,npc.work.z+0.5);
    syncPlayerPosition();
    const start=buildSavePayload();
    delete start.chronicle.social;
    if(!loadGameProgress(start)) return {legacySave:false};
    if(Object.keys(chronicle.social).length) return {legacyEmpty:false};
    const economy=[player.zeny,player.exp,player.reputation,JSON.stringify(player.inventory)];
    openDialogue(npc);
    const memory=chronicle.social[npc.id];
    for(let k=0;k<100;k++) speakWithResident(npc,'praise');
    const praised=[...memory];
    for(let k=0;k<100;k++) speakWithResident(npc,'insult');
    const conflict=[...memory];
    for(let k=0;k<100;k++) speakWithResident(npc,'apology');
    const restored=[...memory];
    const persisted=saveGameProgress(true);
    const save=readValidSaveObject();
    closeDialogue();
    chronicle.social=Object.create(null);
    const reloaded=loadGameProgress(save);
    const after=chronicle.social[npc.id];
    const payload=buildSavePayload();
    payload.chronicle.social[npc.id]=[500,15,-300,500,1000000000,50];
    payload.chronicle.social.unknown=[0,0,0,0,0,0];
    loadGameProgress(payload);
    const clean=chronicle.social[npc.id];
    const guarded=!Object.hasOwn(chronicle.social,'unknown');
    const unchanged=JSON.stringify(economy)===JSON.stringify([player.zeny,player.exp,player.reputation,JSON.stringify(player.inventory)]);
    return {praised,conflict,restored,persisted,reloaded,after,clean,guarded,unchanged};
  });
  assert.ok(outcome.praised[0]>0);
  assert.ok(outcome.conflict[0]<outcome.praised[0]);
  assert.equal(outcome.restored[0],outcome.praised[0]);
  assert.deepEqual(outcome.after,outcome.restored);
  assert.deepEqual(outcome.clean,[8,15,0,500,999999,16]);
  for(const key of ['persisted','reloaded','guarded','unchanged']) assert.equal(outcome[key],true,key);

  const mobile=await open({viewport:{width:360,height:700},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  await start(mobile.page);
  await mobile.page.evaluate(()=>{
    const npc=residentDirectory.get('resident-vela-apertada');
    player.pos.set(npc.pos.x,npc.pos.z+0.3);
    syncPlayerPosition();
  });
  await mobile.page.getByText('Falar com Nerissa do Cabo',{exact:true}).waitFor();
  await mobile.page.locator('#interact-prompt').tap();
  const panel=mobile.page.getByRole('dialog',{name:'Nerissa do Cabo'});
  await panel.waitFor({state:'visible'});
  await panel.getByRole('button',{name:'Elogiar o trabalho'}).tap();
  await panel.getByRole('button',{name:'Insultar de leve'}).tap();
  await panel.getByRole('button',{name:'Pedir desculpas'}).tap();
  await panel.getByRole('button',{name:'Despedir-se'}).tap();
  await panel.getByRole('button',{name:'Despedir-se'}).tap();
  await panel.waitFor({state:'hidden'});
  await mobile.context.close();
  await context.close();
  assert.deepEqual(errors,[]);
  console.log('Moradores, 1.280 ações, atlas, quatro direções, alcançabilidade, afinidade, migração, toque e proteção da economia aprovados.');
}).catch(error=>{console.error(error);process.exitCode=1;});
