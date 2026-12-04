const {withBrowser,start,root}=require('./browser.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const shots=process.argv[2];
const muted=()=>localStorage.setItem('chronos.settings',JSON.stringify({muted:true,camera:false}));
const prior=process.argv[3];
let priorSave;

async function place(page,id){
  await page.evaluate(id=>{
    const site=echoPlaces[id];
    const point=nearestWayfinderLand(site);
    if(!point) throw Error('Local bloqueado: '+id);
    player.pos.set(point.x,point.z);syncPlayerPosition();
  },id);
}

async function benchmark(page){
  return page.evaluate(async()=>{
    player.pos.set(17.5,27.8);syncPlayerPosition();
    for(let i=0;i<25;i++) await new Promise(requestAnimationFrame);
    const values=[];
    let last=await new Promise(requestAnimationFrame);
    const at=painter.frame;
    for(let i=0;i<136;i++){
      const now=await new Promise(requestAnimationFrame);
      values.push(now-last);last=now;
    }
    const elapsed=values.reduce((s,n)=>s+n,0);
    values.sort((a,b)=>a-b);
    const percentile=q=>+values[Math.ceil(values.length*q)-1].toFixed(2);
    const slow=values.slice(-Math.ceil(values.length*.01));
    return {fps:+(1000*(painter.frame-at)/elapsed).toFixed(1),mean:+(elapsed/values.length).toFixed(2),
      p95:percentile(.95),p99:percentile(.99),onePercentLow:+(1000*slow.length/slow.reduce((a,b)=>a+b,0)).toFixed(1),
      heap:performance.memory?.usedJSHeapSize};
  });
}

async function newGame(file){
  await withBrowser(file,async(open,errors)=>{
    const {page,context}=await open({viewport:{width:1280,height:800}},muted);
    await page.locator('[data-outfit="duo"]').click();
    await start(page);
    if (process.env.CHRONOS_BENCH==='1') console.log('BASE '+JSON.stringify(await benchmark(page)));
    await riverScreenshot(page,'rio-antes');
    priorSave=await page.evaluate(()=>encodeSave(buildSavePayload()));
    assert.deepEqual(errors,[]);
    await context.close();
  });
}

async function riverScreenshot(page,name){
  if (!shots) return;
  fs.mkdirSync(shots,{recursive:true});
  await page.evaluate(async()=>{
    player.pos.set(17.5,27.8);syncPlayerPosition();
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
  });
  await page.screenshot({path:path.join(shots,name+'.png')});
}

(async()=>{
  if (prior) await newGame(prior);
  await withBrowser(path.join(root,'dist','chronos.html'),async(open,errors)=>{
    const {page,context}=await open({viewport:{width:1280,height:800}},muted);
    await page.locator('[data-outfit="duo"]').click();
    await start(page);
    if (process.env.CHRONOS_BENCH==='1') console.log('NOVA '+JSON.stringify(await benchmark(page)));
    if (process.env.CHRONOS_BENCH_ONLY==='1') return;
    await riverScreenshot(page,'rio-depois');
    if (shots) fs.mkdirSync(shots,{recursive:true});
    const screenshot=async name=>{if(shots) await page.screenshot({path:path.join(shots,name+'.png')});};

    const water=await page.evaluate(()=>{
      const normal=inspectWorldWater();
      world.invisibleIslandUnlocked=true;
      const crystal=inspectWorldWater();
      world.invisibleIslandUnlocked=false;
      return [normal,crystal];
    });
    for (const result of water) {
      assert.equal(result.samples,1199);
      assert.deepEqual(result.problems,[],JSON.stringify(result.problems.slice(0,12)));
      assert.ok(result.bridges.every(b=>b.traversable));
    }
    const riverIssues=await page.evaluate(()=>echoSitesForPlayer().length);
    assert.equal(riverIssues,1);
    const guide=page.locator('#intro-guide');
    await guide.getByRole('button',{name:'Marcar Pedra da Cheia'}).click();
    await page.waitForFunction(()=>mapWaypoint?.name===echoPlaces.river.label&&wayfinder.status==='ready');
    await guide.getByRole('button',{name:'Ver rota no mapa'}).click();
    assert.ok(await page.locator('#map-modal').isVisible());
    await page.keyboard.press('Escape');
    if (priorSave) assert.ok(await page.evaluate(encoded=>{
      const old=decodeSave(encoded);
      return old&&loadGameProgress(old)&&duoEnabled&&Object.keys(echoLedger.solved).length===0;
    },priorSave));
    await place(page,'river');
    await page.keyboard.press('e');
    const clock=page.locator('#echo-modal');
    assert.ok(await clock.isVisible());
    const lens=clock.locator('.echo-detail');
    await lens.getByRole('button',{name:'Mostrar pista'}).click();
    await lens.getByRole('button',{name:'Próxima pista'}).click();
    await lens.getByRole('button',{name:'Próxima pista'}).click();
    assert.match(await lens.locator('p').allTextContents().then(p=>p.join(' ')),/Pista 3 de 3/);
    await lens.getByRole('button',{name:'Passado',exact:true}).click();
    assert.ok(await lens.getByText('1 de 2 evidências coletadas.').isVisible());
    assert.equal(await lens.getByRole('button',{name:'Registrar interpretação'}).count(),0);
    await lens.getByRole('button',{name:'Presente',exact:true}).click();
    assert.ok(await lens.getByText('2 de 2 evidências coletadas.',{exact:false}).isVisible());
    assert.equal(await lens.locator('.echo-evidence-card p').count(),2);
    assert.match(await lens.locator('[data-era="0"]').textContent(),/marca da cheia/);
    assert.match(await lens.locator('[data-era="1"]').textContent(),/Mila encontra/);
    assert.equal(await lens.locator('[data-era="1"]').evaluate(node=>node===document.activeElement),true);
    await lens.getByRole('button',{name:'Registrar interpretação'}).click();
    assert.ok(await lens.getByText('Escolha uma interpretação para registrar.').isVisible());
    await lens.locator('select').first().selectOption({label:'A idade da pedra pela altura dos riscos.'});
    await lens.getByRole('button',{name:'Registrar interpretação'}).click();
    assert.ok(await lens.getByText(/tente outra interpretação/).isVisible());
    await lens.locator('select').first().selectOption({label:'O nível da cheia em relação ao canal.'});
    await lens.getByRole('button',{name:'Registrar interpretação'}).click();
    assert.ok(await lens.getByText(/Cópia pública no local/).isVisible());
    assert.ok(await lens.getByText(/O espaçamento dos riscos/).isVisible());
    assert.ok(await clock.locator('#echo-current-site').getByText('Concluída').isVisible());
    await screenshot('relogio');
    await lens.getByRole('button',{name:'Próxima investigação'}).click();
    assert.equal(await lens.locator('h3').textContent(),'A Biblioteca Esquecida');
    await page.keyboard.press('Escape');
    await guide.locator('#intro-echo-button').waitFor({state:'hidden'});

    const completion=await page.evaluate(()=>{
      const solved=[],issues=[];
      const beforeParty=partyCompanion.exp;
      for(let pass=0;pass<echoCases.length;pass++) {
        for(const entry of echoCases) {
          if(echoLedger.solved[entry.id]||!echoUnlocked(entry)) continue;
          const site=echoPlaces[entry.place],point=nearestWayfinderLand(site);
          if(!point) {issues.push('inacessível '+entry.id);continue;}
          player.pos.set(point.x,point.z);
          if(!atEchoPlace(entry)) {issues.push('fora de alcance '+entry.id);continue;}
          if(!inspectEchoEra(entry.id,0)||!inspectEchoEra(entry.id,1)) {issues.push('época '+entry.id);continue;}
          const choice=solved.length%2?'public':'archive';
          if(!solveEcho(entry.id,entry.answer,choice)) {issues.push('solução '+entry.id);continue;}
          const current=player.zeny;
          if(solveEcho(entry.id,entry.answer,choice)||current!==player.zeny) issues.push('recompensa duplicada '+entry.id);
          solved.push(entry.id);
        }
      }
      const future=inspectEchoEra('song',2);
      const saved=decodeSave(encodeSave(buildSavePayload()));
      const loaded=loadGameProgress(saved);
      return {solved:Object.keys(echoLedger.solved).length,future,loaded,duoEnabled,issues,states:[...new Set(Object.values(echoLedger.solved))],
        learned:chronicle.records.length,partyGrowth:partyCompanion.level>1||partyCompanion.exp>beforeParty};
    });
    assert.equal(completion.solved,15,JSON.stringify(completion));
    assert.deepEqual(completion.issues,[]);
    assert.ok(completion.future&&completion.loaded&&completion.duoEnabled&&completion.partyGrowth);
    assert.equal(completion.learned,8);
    await page.evaluate(()=>{
      for (const region of REGIONS_DB.slice(0,6)) discoveredRegions.add(region.id);
      earnProfession('crafting',8);
    });
    await page.keyboard.press('k');
    await page.getByRole('button',{name:/Conquistas/}).click();
    assert.equal(await page.evaluate(()=>infinityTitles.filter(t=>unlockedAchievements.has(t.id)).length),9);
    await page.getByRole('button',{name:'Equipar "Colecionador de Memórias"',exact:true}).click();
    assert.ok(await page.evaluate(()=>buildSavePayload().activeHeroTitle==='Colecionador de Memórias'));
    await page.keyboard.press('Escape');
    await page.keyboard.press('k');
    await page.getByRole('button',{name:'Acervo',exact:true}).click();
    assert.equal(await page.locator('#museum-body article').count(),15);
    await screenshot('acervo');
    await page.keyboard.press('Escape');
    await page.keyboard.press('k');
    await page.getByRole('button',{name:'Cartas',exact:true}).click();
    await page.locator('#letters-body summary').first().click();
    await page.waitForFunction(()=>echoLedger.seenLetters.includes('river'));
    await page.keyboard.press('Escape');

    const ferry=await page.evaluate(()=>{
      const [a,b]=infinityFerryPlaces;
      player.pos.set(a.x,a.z);syncPlayerPosition();
      return useInfinityFerry(a)&&nearInfinitySite(b,2)&&!world.isWaterAt(player.pos.x,player.pos.z)&&
        Math.hypot(partyCompanion.pos.x-player.pos.x,partyCompanion.pos.z-player.pos.z)<3;
    });
    assert.ok(ferry);
    await page.evaluate(()=>{
      const site=infinityRestPlaces[0];player.pos.set(site.x,site.z);syncPlayerPosition();
      player.hp=7;player.sp=3;openInfinityRest(site);
    });
    await page.getByRole('button',{name:'Descansar',exact:true}).click();
    assert.ok(await page.evaluate(()=>player.hp===player.getMaxHP()&&player.sp===player.getMaxSP()));
    await page.getByRole('button',{name:'Contemplar a paisagem'}).click();
    await page.getByRole('button',{name:'Aproximar',exact:true}).click();
    await page.getByRole('button',{name:'Aproximar',exact:true}).click();
    await page.getByRole('button',{name:'Fotografar'}).click();
    assert.equal(await page.evaluate(()=>photoAlbum.length),1);
    await screenshot('foto');
    await page.getByRole('button',{name:'Galeria',exact:true}).click();
    await page.locator('#photo-body img').waitFor({state:'visible'});
    await page.keyboard.press('Escape');
    await page.locator('#photo-modal').waitFor({state:'hidden'});
    await page.evaluate(()=>{if(document.getElementById('pause-modal').style.display!=='flex') toggleModal('pause-modal');});
    await page.getByText('Acessibilidade e controles',{exact:true}).click();
    await page.locator('#pref-difficulty').selectOption('story');
    assert.ok(await page.evaluate(()=>difficultyRule('warning')===1.35&&difficultyRule('damage')===.72));
    await page.locator('#pref-difficulty').selectOption('challenge');
    assert.ok(await page.evaluate(()=>difficultyRule('warning')<1&&difficultyRule('recovery')<1));
    await page.locator('#pref-difficulty').selectOption('custom');
    assert.equal(await page.locator('#infinity-preferences input[type=range]').count(),3);
    await page.keyboard.press('Escape');

    const pad=await page.evaluate(()=>{
      const make=(x,index=-1)=>({axes:[x,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===index}))});
      readGamepad(make(.8));const moved=gamepadMotion.x>.7;
      player.attackCooldown=player.dodgeTimer=0;
      readGamepad(make(0,2));const first=player.action?.id;
      readGamepad(make(0,2));const stable=first===player.action?.id;
      readGamepad(null);
      return moved&&Boolean(first)&&stable&&gamepadMotion.x===0;
    });
    assert.ok(pad);
    await page.locator('#wayfinder-minimap').click();
    await page.getByText('Legenda do mapa',{exact:true}).click();
    for (const label of ['Destino manual','NPC da próxima etapa','Entregar missão','Área de objetivo','Você'])
      assert.ok(await page.locator('#wayfinder-legend').getByText(label,{exact:true}).isVisible());
    await screenshot('mapa');
    await page.keyboard.press('Escape');
    await page.evaluate(()=>{saveGameProgress(true);return savePhotoAlbum();});
    await page.reload();
    await page.waitForFunction(()=>photoAlbum.length===1);
    await page.locator('#btn-continue-save').click();
    await page.waitForFunction(()=>gameRunning);
    assert.ok(await page.evaluate(()=>echoLedger.seenLetters.includes('river')&&echoLedger.hints.river===3&&
      activeHeroTitle==='Colecionador de Memórias'&&unlockedAchievements.has('infinity_collector')&&duoEnabled));
    await context.close();

    const mobile=await open({viewport:{width:390,height:800},isMobile:true,hasTouch:true},muted);
    await start(mobile.page);
    await mobile.page.getByRole('button',{name:'Marcar Pedra da Cheia'}).tap();
    await place(mobile.page,'river');
    await mobile.page.getByRole('button',{name:'Abrir investigação'}).tap();
    assert.ok(await mobile.page.locator('#echo-modal').isVisible());
    assert.ok(await mobile.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await mobile.context.close();
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({water,completion,ferry,pad,photo:true,touch:true,errors:errors.length},null,2));
  });
})().catch(error=>{console.error(error);process.exitCode=1;});
