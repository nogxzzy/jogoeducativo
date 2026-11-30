const {withBrowser,start,root}=require('./browser.cjs');
const path=require('node:path');
const assert=require('node:assert/strict');

withBrowser(path.join(root,'dist','chronos.html'),async(open,errors)=>{
  const {page,context}=await open({viewport:{width:1200,height:760}},()=>{
    localStorage.setItem('chronos.settings',JSON.stringify({muted:true,flashes:false}));
  });
  await start(page);
  const result=await page.evaluate(()=>{
    const art=Object.keys(battleColors);
    const begin=performance.now();
    const points=[[0,48],[26,30],[-19,-33],[-83,51],[-70,-115],[0,-82],[88,-11]];
    const combatants=enemies.filter(e=>!e.nocturnalOnly).slice(0,12);
    let largest=0,draws=0,checks=0,loads=0;
    for(let i=0;i<3600;i++) {
      if(i%180===0) {
        const [x,z]=points[i/180%points.length];
        player.pos.set(x,z);
        syncPlayerPosition();
        festivalState.phase=i/180%3===0?'active':'idle';
        if(i%360===0 && saveGameProgress(true) && loadGameProgress(readValidSaveObject())) loads++;
        const boss=combatants.find(enemy=>enemy.boss&&residentDistance(enemy.pos,player.pos)<19);
        if(boss) beginEnemyMove(boss,battleMoves.crystal);
      }
      if(i%7===0) for(let k=0;k<8;k++) emitBattleArt(art[k],player.pos,k,4.5,k%2?'disk':'line');
      updateSimulation(.025);
      if(i%7===0) {
        painter.render(world,cameraFocus,currentSeasonIdx,i*.025);
        draws++;
      }
      largest=Math.max(largest,battleParticles.length);
      if(i%60===0) {
        const figures=npcs.concat(enemies);
        if(!figures.every(e=>Number.isFinite(e.pos.x)&&Number.isFinite(e.pos.z))) throw Error('Posição inválida');
        if(battlePool.length+battleParticles.length!==24) throw Error('Falha de contagem do pool');
        if(!Number.isFinite(player.hp)||!Number.isFinite(player.zeny)) throw Error('Estado inválido do herói');
        checks++;
      }
    }
    return {elapsedMs:Math.round(performance.now()-begin),actors:npcs.length+enemies.length,largest,
      draws,checks,loads,positions:20,ticks:3600,particlePoolTotal:battlePool.length+battleParticles.length};
  });
  assert.ok(result.largest>=20);
  assert.equal(result.checks,60);
  assert.equal(result.loads,10);
  assert.equal(result.particlePoolTotal,24);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(result));
  await context.close();
}).catch(error=>{console.error(error);process.exitCode=1;});
