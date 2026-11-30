const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {withBrowser,start,root} = require('./browser.cjs');

process.env.CHRONOS_WEBGL = '1';
const out = process.argv[2];
const baseline = process.argv[3];
const viewpoints = [
  ['praca',0,48,10,'Limpo'], ['residencial',-25,47,10,'Limpo'],
  ['comercio',-10,49,10,'Limpo'], ['floresta',-25,-35,7.6,'Névoa Mística'],
  ['trilha',-27,-43,8.5,'Limpo'], ['interior',-23,42.7,11,'Limpo'],
];

function settings(){
  localStorage.setItem('chronos.settings',JSON.stringify({
    muted:true,renderer:'webgl',camera:false,adaptiveEffects:false,shadows:2,reflections:2,lighting:2,fps:60
  }));
}

async function openDuo(open, viewport, search='', deviceScaleFactor=1){
  const result=await open({viewport,deviceScaleFactor},settings,search);
  await result.page.locator('[data-outfit="duo"]').click();
  await start(result.page);
  if(!search)await result.page.evaluate(() => {
    const request=window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame=callback=>callback===animate?0:request(callback);
  });
  return result;
}

async function capture(page,views,dest){
  const result={};
  const session=dest?await page.context().newCDPSession(page):null;
  if(dest)fs.mkdirSync(dest,{recursive:true});
  for(const [name,x,z,hour,weather,season=0] of views){
    const view=await page.evaluate(({x,z,hour,weather,season,name})=>{
      const specified={x,z:z+1.6};
      const accessible=nearestWayfinderLand(specified)||specified;
      player.pos.set(accessible.x,accessible.z);
      partyCompanion.pos.set(accessible.x+1.05,accessible.z+.2);
      worldClockMinutes=hour*60;
      currentSeasonIdx=season;
      weatherState=weather;
      updateRegion();
      document.getElementById('discovery-banner').style.visibility='hidden';
      for(let i=0;i<4;i++)updateAtmosphere(2,weather);
      if(name==='interior'){
        const house=world.houses.find(item=>item.id==='h_studio_glazier');
        if(house){player.pos.set(house.x,house.z+.65);partyCompanion.pos.set(house.x+1,house.z+.6);}
      }
      cameraFocus.x=x;
      cameraFocus.z=z;
      painter.render(world,new WorldPoint(x,z),season,204.25);
      const scene=painter.remaster, error=scene.gl.getError();
      return {at:[x,z],player:[player.pos.x,player.pos.z],weather,hour,season,
        stats:{...scene.stats}, size:[scene.canvas.width,scene.canvas.height],error};
    },{x,z,hour,weather,season,name});
    assert.equal(view.error,0,name);
    assert.ok(view.stats.triangles>1000 && view.stats.billboards>0,name);
    if(dest){
      const {data}=await session.send('Page.captureScreenshot',{format:'jpeg',quality:88,fromSurface:true,optimizeForSpeed:true});
      fs.writeFileSync(path.join(dest,name+'.jpg'),Buffer.from(data,'base64'));
    }
    result[name]=view;
    console.log('Vista',name,view.size.join(' × '));
  }
  await session?.detach();
  return result;
}

async function geometry(page){
  const result=await page.evaluate(()=>{
    const houses=studioGeometryReport(world);
    const homes=studioHousePlans.map(plan=>{
      const house=world.houses.find(item=>item.id===plan.id);
      const door=world.doors.find(item=>item.id==='door_'+plan.id);
      const approach=house.maxZ+1.35;
      const pad=!world.isPointBlocked(house.x,approach,.42) && !world.isWaterAt(house.x,approach);
      const closed=world.isPointBlocked(door.x,door.z,.42);
      door.collider.active=false;
      const open=[door.z+.55,door.z,door.z-.55].every(z=>!world.isPointBlocked(door.x,z,.42));
      door.collider.active=true;
      let route;
      const search=new WayfinderSearch(new WorldPoint(0,52),new WorldPoint(house.x,approach));
      for(let round=0;round<130&&route===undefined;round++)route=search.step(300);
      const wall=world.isPointBlocked(house.minX,house.z,.42);
      return {id:plan.id,pad,closed,open,wall,route:route?.length||0};
    });
    const axis=projectRelief(5,5,3,4,3),upper=projectRelief(5,5,3,4,4);
    const scale=Math.hypot(reliefGroundScale,reliefHeightScale);
    return {houses,homes,projection:{scale,verticalShift:upper.x-axis.x},
      pool:{water:world.isWaterAt(-27.1,-34.6),edge:world.isWaterAt(-21.5,-34.6)},
      legacyNpcAccessible:!world.isPointBlocked(12,68,.42)};
  });
  for(const house of result.houses){
    assert.ok(house.finite&&house.doorAligned&&house.gap<.015&&house.buried<.015,
      JSON.stringify(house));
  }
  for(const home of result.homes){
    assert.ok(home.pad&&home.closed&&home.open&&home.wall&&home.route,JSON.stringify(home));
  }
  assert.equal(result.projection.verticalShift,0);
  assert.ok(Math.abs(result.projection.scale-1)<1e-12);
  assert.deepEqual(result.pool,{water:true,edge:false});
  assert.equal(result.legacyNpcAccessible,true);
  return result;
}

async function migration(page){
  const positions=await page.evaluate(async()=>{
    const result=[];
    for(const plan of studioHousePlans){
      const house=world.houses.find(item=>item.id===plan.id);
      const save=buildSavePayload();
      save.pos={x:house.x,z:house.maxZ};
      await loadGameProgress(save);
      const {x,z}=player.pos;
      result.push({id:house.id,distance:Math.hypot(x-save.pos.x,z-save.pos.z),
        free:!world.isPointBlocked(x,z,.42)&&!world.isWaterAt(x,z)});
    }
    return result;
  });
  for(const p of positions)assert.ok(p.distance>0&&p.distance<3&&p.free,JSON.stringify(p));
  return positions;
}

async function screens(open){
  const out=[];
  for(const dpr of [1,2]){
    const {page,context}=await openDuo(open,{width:1280,height:720},'',dpr);
    for(const [width,height] of [[1280,720],[1366,768],[1920,1080],[2560,1440],[1600,1000]]){
      await page.setViewportSize({width,height});
      await page.waitForFunction(([w,h])=>painter.screenWidth===w&&painter.screenHeight===h,[width,height],{polling:50});
      const measured=await page.evaluate(()=>{
        const center=new WorldPoint(0,49);
        painter.render(world,center,0,204);
        const scene=painter.remaster,rect=scene.canvas.getBoundingClientRect();
        const x=painter.screenPosition(new WorldPoint(0,52));
        const back=painter.worldPosition(x.x,x.y);
        return {dpr:devicePixelRatio,viewport:[innerWidth,innerHeight],gl:[scene.canvas.width,scene.canvas.height],
          reproject:Math.hypot(back.x,back.z-52),clipped:document.documentElement.scrollWidth>innerWidth,
          aspectError:Math.abs((rect.width/rect.height)/(scene.canvas.width/scene.canvas.height)-1),
          css:getComputedStyle(scene.canvas).transform,error:scene.gl.getError()};
      });
      assert.equal(measured.dpr,dpr);
      assert.ok(measured.reproject<.025 && measured.aspectError<.0035 && !measured.clipped,JSON.stringify(measured));
      assert.equal(measured.css,'none');
      assert.equal(measured.error,0);
      out.push(measured);
    }
    if(dpr===1){
      await page.evaluate(()=>{
        const button=document.createElement('button');
        button.id='studio-fullscreen-test';
        button.style.cssText='position:fixed;z-index:99999;top:10px;left:10px';
        button.textContent='Testar tela cheia';
        button.onclick=()=>document.documentElement.requestFullscreen();
        document.body.append(button);
      });
      await page.locator('#studio-fullscreen-test').click({force:true});
      await page.waitForFunction(()=>document.fullscreenElement===document.documentElement,null,{polling:50});
      await page.evaluate(()=>document.exitFullscreen());
      await page.waitForFunction(()=>!document.fullscreenElement,null,{polling:50});
    }
    await context.close();
  }
  return out;
}

(async()=>{
  const size={width:1280,height:800};
  const showDiagnostic=async views=>withBrowser(path.join(root,'dist/chronos.html'),async(open,errors)=>{
    const debug=await openDuo(open,size,'?geometria');
    assert.equal(await debug.page.evaluate(()=>showStudioGeometry),true);
    const regions=await readRegions(debug.page);
    const evidence=await capture(debug.page,[...views,...regions],out&&path.join(out,'geometria'));
    await debug.context.close();
    assert.deepEqual(errors,[]);
    if(out)fs.writeFileSync(path.join(out,'geometria.json'),JSON.stringify(evidence,null,2));
    console.log('Modo geometria:',Object.keys(evidence).length,'vistas.');
    return evidence;
  });
  if(process.env.STUDIO_ONLY_DEBUG==='1'){
    await showDiagnostic(viewpoints);
    return;
  }
  if(baseline)await withBrowser(baseline,async(open,errors)=>{
    const {page,context}=await openDuo(open,size);
    const matches=viewpoints.slice(0,-1);
    const result=await capture(page,matches,out&&path.join(out,'antes'));
    if(out)fs.writeFileSync(path.join(out,'antes-vistas.json'),JSON.stringify(result,null,2));
    await context.close();
    assert.deepEqual(errors,[]);
  });
  await withBrowser(path.join(root,'dist/chronos.html'),async(open,errors)=>{
    const {page,context}=await openDuo(open,size);
    const checks=await geometry(page);
    const saveMigration=await migration(page);
    const regions=await readRegions(page);
    const after=await capture(page,[...viewpoints,...regions],out&&path.join(out,'depois'));
    await context.close();
    const viewports=await screens(open);
    assert.deepEqual(errors,[]);
    const evidence={checks,saveMigration,after,viewports,fullscreen:true,errors};
    if(out)fs.writeFileSync(path.join(out,'qa.json'),JSON.stringify(evidence,null,2));
    console.log(JSON.stringify({houses:checks.houses.length,newHomes:checks.homes,views:Object.keys(after).length,
      viewports:viewports.length,fullscreen:true}));
  });
  if(process.env.STUDIO_SKIP_DEBUG!=='1')await showDiagnostic(viewpoints);
})().catch(error=>{console.error(error);process.exitCode=1;});

function readRegions(page){
  return page.evaluate(()=>REGIONS_DB.map(region=>[
    region.id,region.cx,region.cz,region.id==='haunted_forest'?20.2:10,
    region.id.includes('forest')?'Névoa Mística':'Limpo',region.id==='frozen_mountains'?3:0
  ]));
}
