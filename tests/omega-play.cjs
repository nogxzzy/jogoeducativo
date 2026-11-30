const {withBrowser,start,root}=require('./browser.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');

withBrowser(path.join(root,'dist','chronos.html'),async(open,errors)=>{
  const mark=()=>localStorage.setItem('chronos.settings',JSON.stringify({muted:true,particles:2}));
  const meet=(page,id)=>page.evaluate(key=>{
    const npc=npcs.find(row=>row.id===key);
    closeAllModals();
    closeDialogue();
    player.pos.set(npc.pos.x,npc.pos.z);
    syncPlayerPosition();
    openDialogue(npc);
  },id);
  const moveTo=(page,spot)=>page.evaluate(([x,z])=>{
    player.pos.set(x,z);
    syncPlayerPosition();
  },spot);
  for(const route of ['repair','record','mediate']){
    const {page,context}=await open({viewport:{width:1200,height:760}},mark);
    assert.equal(await page.locator('#hero-name-input').inputValue(),'Agnes');
    await start(page);
    assert.equal(await page.evaluate(()=>player.outfit),'agnes');
    await meet(page,'elder');
    await page.getByRole('button',{name:'Aceitar: O canal silencioso'}).click();
    await page.getByRole('button',{name:'Deliberar: O canal silencioso'}).click();
    assert.equal(await page.getByRole('button',{name:'Falta uma condição'}).count(),3);
    await page.keyboard.press('Escape');
    if(route==='repair'){
      await moveTo(page,[-20,27]);
      for(let day=1;day<=3;day++){
        await page.evaluate(day=>{worldDay=day;},day);
        await page.keyboard.press('e');
        await page.getByRole('button',{name:'Seguir a fissura',exact:true}).click();
        assert.equal(await page.evaluate(()=>inventoryCount('limestone')),day);
        await page.keyboard.press('Escape');
      }
    }
    if(route==='record'){
      for(const [record,spot] of [['arquivo',[-11.1,30]],['rio',[23,29.2]]]){
        await moveTo(page,spot);
        await page.keyboard.press('e');
        await page.waitForFunction(id=>chronicle.records.includes(id),record);
        await page.keyboard.press('Escape');
      }
    }
    if(route==='mediate'){
      await meet(page,'miller');
      await meet(page,'porter');
    }
    await meet(page,'elder');
    await page.getByRole('button',{name:'Deliberar: O canal silencioso'}).click();
    const title={repair:'Reparar a comporta',record:'Restaurar a regra escrita',mediate:'Dividir horários com as testemunhas'}[route];
    const button=page.locator('.chronos-card').filter({hasText:title}).getByRole('button',{name:'Confirmar decisão'});
    await button.click();
    const before=await page.evaluate(key=>{
      const trader=npcs.find(n=>n.id==='porter');
      const miller=npcs.find(n=>n.id==='miller');
      const state=chronicle.water;
      return {route:state.route,expected:!resolveChapter('water',key),charter:inventoryCount('river_charter'),
        stones:inventoryCount('limestone'),zeny:player.zeny,
        line:contextualLine(trader),rep:chronicle.regional.village,trust:chronicle.favor.porter?.trust||0,
        duty:chapterWorkStop(key==='repair'?miller:trader,14)?.label||null};
    },route);
    assert.equal(before.route,route);
    assert.ok(before.line && before.duty && before.expected);
    assert.equal(before.charter,1);
    assert.equal(before.stones,0);
    if(route==='mediate') assert.ok(before.trust>0 && before.rep>=15);
    await page.reload();
    await page.getByRole('button',{name:'Continuar',exact:true}).click();
    await page.waitForFunction(key=>chronicle.water.route===key,route);
    const after=await page.evaluate(()=>[player.zeny,inventoryCount('river_charter'),player.outfit]);
    assert.deepEqual(after,[before.zeny,1,'agnes']);
    await context.close();
  }

  const {page,context}=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true},mark);
  await start(page);
  await page.keyboard.press('Escape');
  await page.getByText('Gráficos',{exact:true}).click();
  const presets=page.locator('#pref-quality');
  for(const value of ['low','medium','high','ultra','low']) {
    await presets.selectOption(value);
    assert.equal(await presets.inputValue(),value);
  }
  const settings=await page.evaluate(()=>{
    const active=painter.worldPosition(innerWidth/2,innerHeight/2);
    const before=buildSavePayload();
    const pixels=painter.canvas.height;
    uiSettings.resolution=100;
    onWindowResize();
    const center=painter.worldPosition(innerWidth/2,innerHeight/2);
    const after=buildSavePayload();
    return [pixels<painter.canvas.height,center.x===active.x && center.z===active.z,
      before.zeny===after.zeny && before.hp===after.hp,uiSettings.fps===30];
  });
  assert.ok(settings.every(Boolean),settings.join(','));
  await page.locator('#pref-lighting').selectOption('0');
  assert.equal(await presets.inputValue(),'custom');
  await page.keyboard.press('Escape');
  const checks=await page.evaluate(()=>{
    const v=player.pos.clone();
    player.pos.set(worldLimit-0.4,worldLimit-0.4);
    syncPlayerPosition();
    const limit=(worldLimit+frontierViewMargin)*tilePixels;
    painter.centerAt({x:worldLimit+100,z:worldLimit+100});
    const clamped=painter.left+painter.width===limit && painter.top+painter.height===limit &&
      world.isPointBlocked(worldLimit+1,0,.42);
    player.pos.set(v.x,v.z);
    syncPlayerPosition();
    uiSettings.particles=2;
    for(let i=0;i<120;i++) emitFeedback(i%2?'wet':'level');
    const peak=feedbackParticles.length;
    const taken=new Set(feedbackParticles).size===peak;
    for(let i=0;i<20;i++) updateFeedback(0.05,0);
    const pooled=availableParticles.length===80 && feedbackParticles.length===0;
    const scenarios=[[-4,59], [18.5,28.72], [26,28.8], [28.9,29.7], [23,29.2], [30.6,28.9]];
    const passable=scenarios.every(([x,z])=>!world.isPointBlocked(x,z,0.42));
    return {clamped,taken,pooled,passable,peak};
  });
  assert.equal(checks.peak,80);
  assert.ok([checks.clamped,checks.taken,checks.pooled,checks.passable].every(Boolean),JSON.stringify(checks));
  assert.deepEqual(errors,[]);
  await context.close();
  console.log('Três rotas persistiram após recarga, com recompensa única. Passaram predefinições gráficas, câmera, resolução, acesso ao cais e saturação do pool.');
}).catch(error=>{console.error(error);process.exitCode=1;});
