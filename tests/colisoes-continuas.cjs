const assert = require('node:assert/strict');
const path = require('node:path');
const {withBrowser,start,root} = require('./browser.cjs');

withBrowser(process.argv[2] || path.join(root,'dist/chronos.html'), async (open,errors) => {
  const {page} = await open({}, () => localStorage.setItem('chronos.settings',
    JSON.stringify({renderer:'classic',muted:true})));
  await page.locator('[data-outfit="duo"]').click();
  await start(page);
  const result = await page.evaluate(() => {
    const failed=[];
    const verify=(ok,name)=>{if(!ok)failed.push(name);};
    const house=world.houses.find(h=>h.id==='h_vale_granary');
    const door=world.doors.find(d=>d.id==='door_'+house.id);
    const approach=new WorldPoint(house.x,house.maxZ+1.17),inside=new WorldPoint(house.x,house.z);
    const go=(from,dx,dz,dt=.23)=>{
      player.pos.set(from.x,from.z);
      player.dodgeTimer=dt;
      player.dodgeDir.set(dx,dz);
      for(let elapsed=0;elapsed<dt-1e-7;elapsed+=.05)updateSimulation(Math.min(.05,dt-elapsed));
    };
    let trials=0;
    for (const h of world.houses) {
      const walls=[[h.minX-1.04,h.z,1,0],[h.maxX+1.04,h.z,-1,0],
        [h.x,h.minZ-1.04,0,1],[h.x,h.maxZ+1.18,0,-1]];
      for(const [x,z,u,v] of walls){
        if(world.isPointBlocked(x,z,.42))continue;
        go({x,z},u,v);
        trials++;
        const entered=player.pos.x>h.minX && player.pos.x<h.maxX && player.pos.z>h.minZ && player.pos.z<h.maxZ;
        verify(!entered,h.id+' atravessada '+u+','+v);
      }
    }
    go({x:house.minX-1.1,z:house.minZ-1.1},Math.SQRT1_2,Math.SQRT1_2);
    verify(!(player.pos.x>house.minX && player.pos.z>house.minZ),'esquiva diagonal na quina');
    door.isOpen=true;door.collider.active=false;
    go(approach,0,-1);
    verify(player.pos.z<house.maxZ-.45 && player.pos.z>house.minZ+.45,'passagem pela porta aberta');
    door.isOpen=false;door.collider.active=true;
    const resident=legacyResidents[0];
    resident.pos.set(approach.x,approach.z);
    routeBudget=0;resident.navGoal=null;
    walkNPC(resident,inside,2);
    verify(resident.pos.z>house.maxZ,'NPC em quadro longo com orçamento de navegação ocupado');
    const enemy=enemies.find(e=>e.id==='triz');
    enemy.pos.set(approach.x,approach.z);
    moveCombatEnemy(enemy,inside.x,inside.z,2);
    verify(!(enemy.pos.x>house.minX&&enemy.pos.x<house.maxX&&enemy.pos.z<house.maxZ),'inimigo atravessou a porta');
    player.pos.set(inside.x,inside.z);
    partyCompanion.pos.set(approach.x,approach.z);trailLength=0;
    movePartyCompanion(1.0);
    verify(!(partyCompanion.pos.x>house.minX&&partyCompanion.pos.x<house.maxX&&partyCompanion.pos.z<house.maxZ),'Agnes atravessou a porta');
    for(const animal of world.animals){
      animal.pos.set(approach.x,approach.z);
      animal.target.set(inside.x,inside.z);
      world.update(2,600,player.pos,'Limpo');
      verify(animal.pos.z>=house.maxZ,animal.species+' atravessou uma construção');
    }
    const barrier={x:0,z:0,radius:.12,active:true};
    const grid=new CollisionGrid([barrier]);
    verify(grid.segmentBlocked(-8,0,8,0,.42),'segmento longo atravessou círculo fino');
    verify(grid.segmentBlocked(-8,.53,8,.53,.42),'tangência interna do corpo foi ignorada');
    verify(!grid.segmentBlocked(-8,.55,8,.55,.42),'passagem livre foi bloqueada');
    barrier.active=false;
    verify(!grid.segmentBlocked(-8,0,8,0,.42),'obstáculo inativo bloqueia porta');
    let longSweeps=0;
    for(const h of world.houses){
      const from={x:h.minX-1.2,z:h.z};
      if(world.isPointBlocked(from.x,from.z,.42))continue;
      const body=new WorldPoint(from.x,from.z);
      moveWorldBody(body,h.w+2.4,0,.42);
      verify(body.x<h.minX,h.id+' atravessada num segmento longo');
      longSweeps++;
    }
    return {houses:world.houses.length,wallTrials:trials,longSweeps,animals:world.animals.length,failed};

  });
  console.log(JSON.stringify(result));
  assert.deepEqual(errors,[]);
  assert.ok(result.wallTrials>=95);
  assert.deepEqual(result.failed,[]);
}).catch(error=>{console.error(error);process.exitCode=1;});
