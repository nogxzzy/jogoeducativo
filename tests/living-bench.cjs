const {withBrowser,start,root}=require('./browser.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');

const samples=[
  {id:'praca',x:0,z:54,season:0,weather:'Céu Limpo'},
  {id:'porto',x:25.5,z:31,season:1,weather:'Céu Limpo'},
  {id:'montanhas',x:-96,z:-123,season:3,weather:'Céu Limpo'},
  {id:'inverno-festival',x:0,z:54,season:3,weather:'Céu Limpo',festival:true}
];

const mute=()=>localStorage.setItem('chronos.settings',JSON.stringify({muted:true,camera:false,environment:true,fps:60,particles:2}));

async function metrics(page,scenario){
  return page.evaluate(async s=>{
    const pos=nearestPassable(s.x,s.z,.42);
    player.pos.set(pos.x,pos.z);syncPlayerPosition();
    worldClockMinutes=900;
    currentSeasonIdx=s.season;
    weatherState=s.weather;
    weatherTimer=0;
    festivalState.phase=s.festival?'active':'idle';
    world.festivalDecorated=Boolean(s.festival);
    setViewHeight(350);
    const cpu=[],frames=[];
    for(let i=0;i<48;i++) await new Promise(requestAnimationFrame);
    let last=await new Promise(requestAnimationFrame);
    const start=painter.frame;
    for(let i=0;i<150;i++) {
      const now=await new Promise(requestAnimationFrame);
      frames.push(now-last);
      last=now;
    }
    const framesDrawn=painter.frame-start;
    for(let i=0;i<130;i++) {
      if(i%10===0) await new Promise(requestAnimationFrame);
      const at=performance.now();
      updateSimulation(1/60);
      painter.render(world,cameraFocus,currentSeasonIdx,last/1000+i/60);
      cpu.push(performance.now()-at);
    }
    const round=x=>+x.toFixed(2), mean=a=>a.reduce((sum,n)=>sum+n,0)/a.length;
    const percentile=(a,p)=>a[Math.ceil(p*a.length)-1];
    frames.sort((a,b)=>a-b);cpu.sort((a,b)=>a-b);
    return {fps:round(framesDrawn/(frames.reduce((sum,n)=>sum+n,0)/1000)),
      low1:round(1000/mean(frames.slice(-Math.ceil(frames.length*.01)))),frameMean:round(mean(frames)),
      frameP95:round(percentile(frames,.95)),frameP99:round(percentile(frames,.99)),
      cpuP50:round(percentile(cpu,.5)),cpuP95:round(percentile(cpu,.95)),cpuP99:round(percentile(cpu,.99))};
  },scenario);
}

async function matrix(page){
  return page.evaluate(()=>{
    const result=[];
    const before=JSON.stringify({budget:player.inventory,missions:quests.map(q=>[q.id,q.status])});
    for(const region of REGIONS_DB){
      const arrival=nearestPassable(region.cx,region.cz,.42);
      if(!arrival) throw Error(region.id+' bloqueada');
      player.pos.set(arrival.x,arrival.z);
      for(const mode of seasonModes){
        const season=mode==='auto'?currentSeasonIdx:seasonLooks.findIndex(look=>look.id===mode);
        const snapshot=world.isWaterAt(arrival.x,arrival.z);
        applySeasonChoice(mode);
        painter.render(world,arrival,currentSeasonIdx,performance.now()/1000);
        if(!Number.isFinite(painter.left+painter.top)||season!==currentSeasonIdx||
          snapshot!==world.isWaterAt(arrival.x,arrival.z)||painter.chunks.size>72) throw Error(region.id+' '+mode);
        result.push([region.id,mode]);
      }
    }
    const unchanged=before===JSON.stringify({budget:player.inventory,missions:quests.map(q=>[q.id,q.status])});
    return {scenes:result.length,regions:REGIONS_DB.length,terrainCache:painter.chunks.size,roofCache:roofFrost.size,treeCache:treeDressings.size,unchanged};
  });
}

(async()=>{
  for(const [version,file] of [['infinity','backup/infinity-v51.html'],['mundo-vivo','dist/chronos.html']]){
    await withBrowser(path.join(root,file),async(open,errors)=>{
      const readyAt=performance.now();
      const {page,context}=await open({viewport:{width:1280,height:800}},mute);
      const readyMs=Math.round(performance.now()-readyAt);
      await start(page);
      const browser=await context.newCDPSession(page);
      await browser.send('Performance.enable');
      for(const sample of samples){
        const result=await metrics(page,sample);
        await browser.send('HeapProfiler.collectGarbage');
        const {metrics:browserMetrics}=await browser.send('Performance.getMetrics');
        const heap=browserMetrics.find(m=>m.name==='JSHeapUsedSize').value/1048576;
        console.log(JSON.stringify({version,scene:sample.id,readyMs,...result,heapMiB:+heap.toFixed(2),errors:errors.length}));
      }
      if(version==='mundo-vivo'){
        const results=await matrix(page);
        assert.equal(results.scenes,55);
        assert.equal(results.unchanged,true);
        console.log(JSON.stringify({matrix:results}));
      }
      assert.deepEqual(errors,[]);
      await context.close();
    });
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
