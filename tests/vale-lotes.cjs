const assert = require('node:assert/strict');
const path = require('node:path');
const {withBrowser, start, root} = require('./browser.cjs');

const releaseFile = process.argv[2] || path.join(root,'dist/chronos.html');
const previousFile = process.argv[3];

// Use the same path planner, collision radii, interaction and save loader as normal play.
async function inspect(file, candidate, oldSave) {
  return withBrowser(file, async (open, errors) => {
    const {page} = await open({}, () => localStorage.setItem('chronos.settings',
      JSON.stringify({renderer:'classic',muted:true})));
    await start(page);
    const report = await page.evaluate(({candidate,oldSave}) => {
      const problems = [];
      const check = (valid, message) => { if(!valid) problems.push(message); };
      const plans = candidate ? valeHousePlans : [];
      const houses = plans.map(plan => world.houses.find(house => house.id === plan.id));
      const overlaps = (p, h, margin) => Math.abs(p.x-h.x) <= h.w/2+margin && Math.abs(p.z-h.z) <= h.d/2+margin;
      const protectedSites = [...world.portals,...world.riverInscriptions,...world.farmerClues,...world.rareFlowers,
        ...world.moonRunes,...world.statues,...world.festivalEggs,...world.chests,...world.bells,...world.crops,
        ...world.animals,...worldLayout.chestSpots,...Object.values(echoPlaces),...expeditionSites,
        ...historicalSites,...activitySites,...infinityRestPlaces,...infinityFerryPlaces,...landmarks,
        porterLedgerStop,millerGateStop];
      const newDoors = houses.map(h => world.doors.find(d => d.id === 'door_'+h.id));
      const plaza = new WorldPoint(0,52);
      function routeTo(target) {
        const search = new WayfinderSearch(plaza,target);
        let points;
        do {points = search.step(500);} while(points === undefined);
        return points && points.length && points.slice(1).every((p,i) => waypointLine(points[i],p));
      }
      const tested = [];
      for (let i=0; i<houses.length; i++) {
        const h=houses[i], door=newDoors[i], at=new WorldPoint(h.x,h.maxZ+1.35);
        const checkLot=(ok,issue)=>check(ok,h.id+' '+issue);
        checkLot(door && door.x===h.x && door.z===h.maxZ,'alinhamento da porta');
        checkLot(routeTo(at),'trajeto desde a praça');
        checkLot(waypointLine(at,new WorldPoint(at.x,door.z+1.18)),'soleira exterior');
        checkLot(!protectedSites.some(p=>overlaps(p,h,.75)),'sobreposição com ponto de interação');
        checkLot(!world.trees.some(p=>overlaps(p,h,.48)),'sobreposição com tronco');
        for (let i=0;i<=9;i++) for(let j=0;j<=9;j++) {
          const x=h.minX+(h.w*i/9),z=h.minZ+(h.d*j/9);
          checkLot(!world.isWaterAt(x,z) && !['water','shallow','path','plaza','bank'].includes(groundAt(world,x,z,0)),'leito ou pavimento ocupado');
        }
        checkLot(world.isPointBlocked(door.x,door.z,.42),'porta fechada sem colisão');
        player.pos.set(at.x,at.z);
        const target=findNearestInteractable();
        checkLot(target?.obj===door,'interação de entrada');
        if(target?.obj!==door)continue;
        interactNearest();
        checkLot(door.isOpen && !door.collider.active,'abrir pela interação');
        checkLot(waypointLine(at,new WorldPoint(h.x,h.z)),'travessia ao interior');
        player.pos.set(h.x,h.z);
        const interiorSave=buildSavePayload();
        checkLot(loadGameProgress(interiorSave) && player.pos.x===h.x && player.pos.z===h.z && door.isOpen,
          'restauração do interior e porta aberta');
        checkLot(waypointLine(player.pos,at),'saída');
        player.pos.set(at.x,at.z);
        interactNearest();
        checkLot(!door.isOpen && door.collider.active,'fechar pela interação');
        // Simulate saves made on open ground before these walls existed.
        for(const [x,z] of [[door.x,door.z],[h.minX,h.z],[h.maxX,h.z],[h.x,h.minZ]]){
          const save=buildSavePayload();
          save.pos={x,z};
          checkLot(loadGameProgress(save),'leitura de save legado');
          checkLot(residentGround(player.pos.x,player.pos.z) && !overlaps(player.pos,h,0)
            && Math.hypot(player.pos.x-x,player.pos.z-z)<3 && routeTo(player.pos),'migração de parede');
        }
        if(oldSave){
          const save={...oldSave.data,pos:{x:h.x,z:h.z}};
          checkLot(loadGameProgress(save) && player.pos.x===h.x && player.pos.z===h.z && !door.isOpen,
            'save de terreno livre no novo interior');
          const inner=new WorldPoint(h.x,door.z-1.25);
          checkLot(waypointLine(player.pos,inner),'aproximação da porta pelo interior');
          player.pos.set(inner.x,inner.z);
          checkLot(findNearestInteractable()?.obj===door,'interação pelo interior');
          interactNearest();
          checkLot(door.isOpen && waypointLine(player.pos,at),'saída da partida migrada');
          player.pos.set(at.x,at.z);
          interactNearest();
          checkLot(!door.isOpen,'fecho após saída');
        }
        tested.push(h.id);
      }
      const legs={}, legacyStops={}, residentStops={};
      for(const n of npcs) {
        const stops=[n.homeStop,n.work,n.rest,n.visit,n.festivalPos].filter(Boolean);
        for(const p of stops) check(!houses.some(h=>overlaps(p,h,.43)),n.id+' parada dentro de lote');
        if(n.genesis) {
          for(const p of [n.work,n.rest,n.visit])check(residentSegment(n.home,p),n.id+' rota da rotina');
          residentStops[n.id]=stops.map(p=>[p.x,p.z]);
          continue;
        }
        legacyStops[n.id]=stops.map(p=>[p.x,p.z]);
        for(let i=0;i<stops.length;i++)for(let j=0;j<stops.length;j++) {
          if(i===j)continue;
          legs[n.id+'/'+i+'/'+j]=walkableLine(stops[i],stops[j]) || planRoute(stops[i],stops[j]).length>0;
        }
      }
      let sample;
      if (!candidate) {
        // The historical build serializes the open doors as numeric positions.
        world.doors.forEach((door,index)=>{
          door.isOpen=index%3===0||index===world.doors.length-1;
          door.collider.active=!door.isOpen;
        });
        sample={data:buildSavePayload(),openIds:world.doors.filter(d=>d.isOpen).map(d=>d.id)};
      } else if(oldSave) {
        check(loadGameProgress(oldSave.data),'leitura da partida salva na versão anterior');
        const actual=world.doors.filter(d=>d.isOpen && !d.collider.active).map(d=>d.id);
        check(JSON.stringify(actual)===JSON.stringify(oldSave.openIds),'restauração das portas legadas por índice');
        check(newDoors.every(d=>!d.isOpen&&d.collider.active),'estado inicial das portas acrescentadas');
      }
      return {sample,houseCount:world.houses.length,doorIds:world.doors.map(d=>d.id),protectedSites:protectedSites.length,
        problems,tested,legacyStops,residentStops,legs};
    }, {candidate,oldSave});
    assert.deepEqual(errors,[]);
    return report;
  });
}

(async()=>{
  const previous=previousFile ? await inspect(previousFile,false) : null;
  const release=await inspect(releaseFile,true,previous?.sample);
  assert.deepEqual(release.problems,[]);
  assert.ok(release.tested.length>=8);
  let rescheduled=null;
  if(previous){
    assert.deepEqual(previous.problems,[]);
    assert.equal(release.houseCount,previous.houseCount+release.tested.length);
    assert.deepEqual(release.doorIds.slice(0,previous.doorIds.length),previous.doorIds);
    assert.deepEqual(release.legacyStops,previous.legacyStops);
    assert.deepEqual(Object.keys(release.residentStops),Object.keys(previous.residentStops));
    for(const [leg,available] of Object.entries(previous.legs))
      if(available) assert.ok(release.legs[leg],'Trajeto legado interrompido: '+leg);
    rescheduled=Object.keys(release.residentStops).filter(id=>
      JSON.stringify(previous.residentStops[id])!==JSON.stringify(release.residentStops[id])).length;
  }
  console.log(JSON.stringify({houses:release.houseCount,lots:release.tested,protectedSites:release.protectedSites,
    historicNPCs:Object.keys(release.legacyStops).length,
    routesChecked:Object.keys(release.legs).length,
    scheduledResidents:Object.keys(release.residentStops).length,rescheduled,
    migratedWallPositions:release.tested.length*4,migratedInteriors:previous?release.tested.length:0,legacyDoorFlags:previous?.doorIds.length??null,referenceCompared:Boolean(previousFile)},null,2));
})().catch(error=>{console.error(error);process.exitCode=1;});
