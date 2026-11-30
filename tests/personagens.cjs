const {withBrowser,start,root}=require('./browser.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');

withBrowser(path.join(root,'dist','chronos.html'),async(open,errors)=>{
  const {page,context}=await open({viewport:{width:1150,height:754}});
  await start(page);
  const stats=await page.evaluate(()=>{
    triggerWorldEventNow(false,true);
    useRevivePotion();
    const cast=[...legacyResidents,...enemies,spectralAlly];
    const canvas=document.createElement('canvas');
    canvas.width=48;
    canvas.height=52;
    const ctx=canvas.getContext('2d');
    const identities=new Set(), skins=new Set(), frames=new Set(), names=new Set();
    for(const actor of cast){
      const [x,y]=actor.sprite.castFrame;
      identities.add(actor.id);
      names.add(actor.name.normalize('NFC').toLocaleLowerCase('pt-BR'));
      frames.add(x+','+y);
      ctx.clearRect(0,0,48,52);
      ctx.drawImage(castAtlas,x,y,48,52,0,0,48,52);
      skins.add(canvas.toDataURL());
    }
    return {npcs:legacyResidents.length,enemies:enemies.length,identities:identities.size,names:names.size,
      frames:frames.size,skins:skins.size,ready:cast.every(actor=>actor.sprite.sheet===castAtlas)};
  });
  assert.deepEqual(stats,{npcs:30,enemies:26,identities:57,names:57,frames:57,skins:57,ready:true});

  await page.evaluate(()=>{
    clearRaid();
    closeAllModals();
    closeDialogue();
    const elder=npcs.find(x=>x.id==='elder');
    elder.pos.set(-2.5,46);
    player.pos.set(elder.pos.x,elder.pos.z+2.1);
    syncPlayerPosition();
  });
  const label=page.locator('#character-labels').getByText('Ancião Aldric',{exact:true});
  await label.waitFor({state:'visible'});
  const prompt=page.locator('#interact-prompt');
  await prompt.getByText('Falar com Ancião Aldric',{exact:true}).waitFor({state:'visible'});
  await prompt.getByText('Líder do Vilarejo',{exact:true}).waitFor({state:'visible'});
  await page.waitForFunction(()=>{
    const dock=document.getElementById('bottom-hud').getBoundingClientRect();
    const prompt=document.getElementById('interact-prompt').getBoundingClientRect();
    return prompt.height>0 && prompt.bottom<=dock.top-3;
  });
  await page.keyboard.press('e');
  await page.getByRole('dialog',{name:'Ancião Aldric'}).waitFor({state:'visible'});
  assert.equal(await label.isVisible(),false);
  const portrait=await page.locator('#dialogue-portrait').evaluate(c=>c.toDataURL());
  assert.ok(portrait.length>500);
  await page.getByRole('button',{name:'Fechar conversa'}).click();
  await label.waitFor({state:'visible'});
  await page.keyboard.press('Escape');
  assert.equal(await label.isVisible(),false);
  await page.keyboard.press('Escape');

  await page.evaluate(()=>{
    const bard=npcs.find(x=>x.id==='festival_bard');
    const merchant=npcs.find(x=>x.id==='merchant');
    const elder=npcs.find(x=>x.id==='elder');
    bard.sprite.visible=false;
    [merchant,elder,bard].forEach((actor,i)=>actor.pos.set(100+i*.2,45+i*.1));
    player.pos.set(100,48);
    syncPlayerPosition();
    syncCharacterLabels();
  });
  assert.equal(await page.locator('#character-labels').getByText('Elian, o Bardo Lírico',{exact:true}).isVisible(),false);
  const labels=page.locator('#character-labels .character-label:not([hidden])');
  assert.ok(await labels.count()>=2);
  const rectangles=await labels.evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom];}));
  assert.ok(rectangles.every((a,i)=>rectangles.slice(i+1).every(b=>a[2]<=b[0]||b[2]<=a[0]||a[3]<=b[1]||b[3]<=a[1])));
  await page.evaluate(()=>{player.pos.set(-100,48);syncPlayerPosition();});
  await label.waitFor({state:'hidden'});

  const mobile=await open({viewport:{width:360,height:740},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  await start(mobile.page);
  await mobile.page.evaluate(()=>{
    const elder=npcs.find(x=>x.id==='elder');
    player.pos.set(elder.pos.x,elder.pos.z+2);
    syncPlayerPosition();
  });
  await mobile.page.locator('#interact-prompt').tap();
  const dialogue=mobile.page.getByRole('dialog',{name:'Ancião Aldric'});
  await dialogue.waitFor({state:'visible'});
  const box=await dialogue.boundingBox();
  assert.ok(box.x>=0 && box.x+box.width<=361);
  await mobile.page.getByRole('button',{name:'Fechar conversa'}).click();
  await dialogue.waitFor({state:'hidden'});
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(stats,null,2));
  console.log('Proximidade, sobreposição, distância, personagem oculto, pausa, retrato e toque aprovados.');
  await mobile.context.close();
  await context.close();
}).catch(error=>{console.error(error);process.exitCode=1;});
