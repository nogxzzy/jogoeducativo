const {withBrowser,start,root}=require('./browser.cjs');
const path=require('node:path');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const catalogPath=path.join(root,'dist','chronos.html');

withBrowser(catalogPath,async(open,errors)=>{
  const {page,context}=await open({viewport:{width:1280,height:800}},()=>{
    localStorage.setItem('chronos.settings',JSON.stringify({muted:true,particles:0,camera:false,flashes:false,size:110}));
    const RealImage=window.Image;
    window.Image=class extends RealImage {
      set src(value){if(String(value).startsWith('data:image/png')) queueMicrotask(()=>this.dispatchEvent(new Event('error')));
        else super.src=value;}
    };
  });
  await start(page);
  const fallbacks=await page.evaluate(()=>{
    const sheet=player.sprite.sheet;
    return audio.muted && !audio.ctx && uiSettings.particles===0 && !uiSettings.camera && uiSettings.size===110
      && sheet.width===512 && heroReferenceImages.size===0
      && SafeGuard.logs.some(log=>log.msg.includes('sprite alternativo'));
  });
  assert.ok(fallbacks,'fallback gráfico e modo mudo');
  await page.keyboard.press('Escape');
  const prefs=page.locator('#pause-modal');
  await prefs.getByText('Áudio',{exact:true}).click();
  assert.equal(await prefs.locator('input[type=range]').count(),3);
  await prefs.getByText('Acessibilidade e controles',{exact:true}).click();
  await page.locator('#pref-particles').selectOption('1');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('chronos.settings')).particles),1);
  await page.keyboard.press('Escape');
  assert.ok(await page.evaluate(()=>!isAnyModalOpen()&&!document.getElementById('hud-layer').inert));

  const data=JSON.parse(fs.readFileSync(path.join(root,'tests','legacy-v8.json'),'utf8'));
  await page.keyboard.press('Escape');
  await page.locator('#save-import').setInputFiles({name:'legacy-v8.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await page.waitForFunction(name=>player.name===name,data.name);
  const live=await page.evaluate(()=>{
    clearRaid();
    triggerWorldEventNow(false,true);
    const raid=enemies.filter(e=>e.raid);
    damageEnemy(raid[0],raid[0].maxHp+1,'#fff','Teste');
    weatherState='Chuva Suave'; weatherTimer=9;
    const save=buildSavePayload();
    clearRaid();
    loadGameProgress(save);
    const restoreRaid=raidActive && enemies.filter(e=>e.raid).some(e=>e.state==='DEAD') && weatherState==='Chuva Suave';
    const first=enemies.find(e=>e.boss && !e.nocturnalOnly);
    damageEnemy(first,first.maxHp*0.6,'#fff','Teste');
    const phase=first.phase2 && first.atk>first.baseAttack;
    damageEnemy(first,first.maxHp,'#fff','Teste');
    first.respawnTimer=0;
    updateSimulation(0.015);
    return [restoreRaid,phase,first.atk===first.baseAttack&&!first.phase2,
      npcs.every(n=>!world.isPointBlocked(n.pos.x,n.pos.z,0.31))];
  });
  assert.ok(live.every(Boolean),JSON.stringify(live));
  await page.keyboard.press('f');
  if(await page.locator('#btn-start-fest').count()) await page.locator('#btn-start-fest').click();
  await page.getByRole('button',{name:/Arco/i}).first().click();
  await page.waitForSelector('#arch-cursor');
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>stopFestivalGame),null);
  await page.keyboard.press('Escape');
  const pending=page.waitForEvent('download');
  await page.getByRole('button',{name:'Exportar partida',exact:true}).click();
  const download=await pending;
  assert.equal(download.suggestedFilename(),'chronos-partida.json');
  const exported=fs.readFileSync(await download.path(),'utf8');
  const checked=await page.evaluate(raw=>Boolean(decodeSave(raw)?.version===9),exported);
  assert.ok(checked);
  assert.deepEqual(errors,[]);
  await context.close();
  console.log('Falha de retrato, modo mudo, preferências, importação pela UI, clima/invasão, chefe, limpeza do arco e exportação passaram.');
}).catch(error=>{console.error(error);process.exitCode=1;});
