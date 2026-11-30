const {withBrowser,start,root}=require('./browser.cjs');
const path=require('node:path');
const fs=require('node:fs');
const files=[path.join(root,'backup','personagens-v41.html'),path.join(root,'dist','chronos.html')];

async function benchmark(page,newEdition,amount) {
  return page.evaluate(async ({newEdition,amount})=>{
    const cpu=[],frames=[];
    const counters={visible:0,near:0,far:0,steps:0,routeRequests:0,canvasCalls:0};
    if(amount) {
      // Deliberately crowd the plaza in this benchmark context only.
      const fixtures=npcs.filter(n=>n.genesis).slice(0,amount);
      const extras=amount-fixtures.length;
      const seed=npcs.filter(n=>n.genesis);
      for(let i=0;i<extras;i++) fixtures.push({...seed[i],id:'stress-'+i,pos:seed[i].pos.clone(),
        sprite:new SpriteEntity(residentsAtlas,2.5)});
      for(const [i,npc] of fixtures.entries()) {
        const ring=Math.floor(i/16),angle=i/16*Math.PI*2+ring/12;
        const pos=new WorldPoint((ring+1)*.85*Math.cos(angle),51+(ring+1)*.75*Math.sin(angle));
        npc.pos.set(pos.x,pos.z);
        npc.home=pos; npc.work=pos; npc.rest=pos;
        npc.goal=pos; npc.routeStep=pos; npc.previousStop=pos;
        if(!npc.sprite.castFrame) npc.sprite.castFrame=seed[i%seed.length].sprite.castFrame;
      }
      residentCells.clear();
      residentCells.set(residentCellKey(0,3),fixtures);
    }
    player.pos.set(0,51);
    worldClockMinutes=8*60;
    syncPlayerPosition();
    const originalDraw=painter.ctx.drawImage;
    painter.ctx.drawImage=function(...args){counters.canvasCalls++;return originalDraw.apply(this,args);};
    // Count alternate route searches even if called by the original cast.
    const oldPlan=planRoute;
    planRoute=(...args)=>{counters.routeRequests++;return oldPlan(...args);};
    for(let i=0;i<36;i++) {
      if(i%4===0) await new Promise(requestAnimationFrame);
      updateSimulation(1/60);
      painter.render(world,cameraFocus,currentSeasonIdx,i/60);
    }
    counters.canvasCalls=counters.routeRequests=0;
    for(let i=0;i<180;i++) {
      if(i%15===0) await new Promise(requestAnimationFrame);
      const begin=performance.now();
      updateSimulation(1/60);
      painter.render(world,cameraFocus,currentSeasonIdx,i/60);
      cpu.push(performance.now()-begin);
      if(newEdition) {
        counters.near=Math.max(counters.near,residentMetrics.near);
        counters.visible=Math.max(counters.visible,residentMetrics.visible);
        counters.far=Math.max(counters.far,residentMetrics.dormant);
        counters.steps+=residentMetrics.steps;
      }
    }
    painter.ctx.drawImage=originalDraw;
    planRoute=oldPlan;
    let before;
    for(let i=0;i<121;i++) {
      const at=await new Promise(requestAnimationFrame);
      if(i>0) frames.push(at-before);
      before=at;
    }
    const percent=(values,p)=>values[Math.min(values.length-1,Math.ceil(values.length*p)-1)];
    const sum=values=>values.reduce((a,b)=>a+b,0);
    const round=n=>+n.toFixed(2);
    frames.sort((a,b)=>a-b);
    cpu.sort((a,b)=>a-b);
    return {amount,npcs:npcs.length,meanFps:round(1000*frames.length/sum(frames)),low1:round(1000/
          (sum(frames.slice(-Math.ceil(frames.length*.01)))/Math.ceil(frames.length*.01))),
      frameP95:round(percent(frames,.95)),frameP99:round(percent(frames,.99)),
      cpuMean:round(sum(cpu)/cpu.length),cpuP95:round(percent(cpu,.95)),cpuP99:round(percent(cpu,.99)),
      maxNear:counters.near,maxFarVisible:counters.visible,maxOffRegion:counters.far,
      actorUpdatesPerBatch:round(counters.steps/180),drawImagePerFrame:round(counters.canvasCalls/180),
      routeRequests:counters.routeRequests,frames:frames.length,ticks:cpu.length};
  },{newEdition,amount});
}

async function measure() {
  const reports=[];
  for(const [index,file] of files.entries()) {
    await withBrowser(file,async(open,errors)=>{
      for(const amount of index?[0,25,50,100,150,160]:[0]) {
        const begin=Date.now();
        const {page,context}=await open({viewport:{width:1200,height:760}},()=>{
          localStorage.setItem('chronos.settings',JSON.stringify({muted:true,flashes:false}));
        });
        const readyMs=Date.now()-begin;
        await start(page);
        const row=await benchmark(page,Boolean(index),amount);
        const cdp=await context.newCDPSession(page);
        await cdp.send('HeapProfiler.collectGarbage');
        await cdp.send('Performance.enable');
        const numbers=await cdp.send('Performance.getMetrics');
        const heapMiB=+(numbers.metrics.find(m=>m.name==='JSHeapUsedSize').value/1048576).toFixed(2);
        const result={edition:index?'genesis':'personagens',readyMs,heapMiB,errors:errors.length,...row};
        reports.push(result);
        console.log(JSON.stringify(result));
        await context.close();
      }
    });
  }
  if(process.argv[2]) fs.writeFileSync(process.argv[2],JSON.stringify(reports,null,2)+'\n');
}
measure().catch(error=>{console.error(error);process.exitCode=1;});
