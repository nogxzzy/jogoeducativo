const {withBrowser,start,root}=require('./browser.cjs');
const fs=require('node:fs');
const path=require('node:path');

(async()=>{
  const rows=[];
  for(const edition of (process.argv[3]==='baseline'?['genese']:['genese','infinity'])){
    const source=path.join(root,edition==='genese'?'backup/genese-v50.html':'dist/chronos.html');
    await withBrowser(source,async(open,errors)=>{
      const begin=Date.now();
      const {page,context}=await open({viewport:{width:1280,height:800}},()=>{
        localStorage.setItem('chronos.settings',JSON.stringify({muted:true,flashes:false}));
      });
      const readyMs=Date.now()-begin;
      await start(page);
      const census=await page.evaluate(()=>{
        const all=npcs.filter(n=>n.genesis);
        const byRegion={};
        let closest=Infinity,neighbors=0;
        for(const [i,a] of all.entries()) {
          const area=REGIONS_DB.reduce((u,v)=>Math.hypot(u.cx-a.work.x,u.cz-a.work.z)<Math.hypot(v.cx-a.work.x,v.cz-a.work.z)?u:v).id;
          byRegion[area]=(byRegion[area]||0)+1;
          for(let n=i+1;n<all.length;n++) {
            const b=all[n];
            const distance=Math.hypot(a.work.x-b.work.x,a.work.z-b.work.z);
            closest=Math.min(closest,distance);
            if(distance<4) neighbors++;
          }
        }
        return {byRegion,closest,neighbors,total:npcs.length};
      });
      rows.push({edition,census});
      for(const [name,x,z,minute] of [['Praça',0,48,560],['Porto',26,30,650],['Ruínas',0,-77,920]]){
        const result=await page.evaluate(async ({x,z,minute})=>{
          introHidden=true;
          for(const id of ['toast-container','discovery-banner','intro-guide']) document.getElementById(id).style.display='none';
          player.pos.set(x,z); cameraFocus.set(x,z);
          syncPlayerPosition(); setViewHeight(360); worldClockMinutes=minute; weatherTimer=0;
          const distances=[], frames=[],cpu=[];
          let visible=0, overlap=0, maxLocal=0, canvasCalls=0;
          const draw=painter.ctx.drawImage;
          painter.ctx.drawImage=function(...args){canvasCalls++;return draw.apply(this,args)};
          const actors=npcs.filter(n=>n.genesis);
          for(let i=0;i<6;i++) await new Promise(requestAnimationFrame);
          const painterStart=painter.frame;
          canvasCalls=0;
          let n=0;
          for(let i=0;i<90;i++){
            const now=await new Promise(requestAnimationFrame);
            if(i) frames.push(now-n);
            n=now;
            if(i%15===0){
              const v=npcs.filter(e=>e.sprite.visible&&painter.visible(e.pos.x,e.pos.z,0));
              visible=Math.max(visible,v.length);
              for(const npc of v){
                const nearest=v.filter(other=>other!==npc).reduce((m,other)=>Math.min(m,Math.hypot(npc.pos.x-other.pos.x,npc.pos.z-other.pos.z)),Infinity);
                if(Number.isFinite(nearest)) {distances.push(nearest); if(nearest<1.6) overlap++;}
                maxLocal=Math.max(maxLocal,v.filter(a=>Math.hypot(npc.pos.x-a.pos.x,npc.pos.z-a.pos.z)<5).length);
              }
            }
          }
          const calls=canvasCalls/Math.max(1,painter.frame-painterStart);
          painter.ctx.drawImage=draw;
          for(let i=0;i<85;i++){
            if(i%10===0) await new Promise(requestAnimationFrame);
            const time=performance.now(); updateSimulation(1/60);painter.render(world,cameraFocus,currentSeasonIdx,i/60);
            cpu.push(performance.now()-time);
          }
          const round=n=>+n.toFixed(2),sum=a=>a.reduce((s,n)=>s+n,0);
          const p=(a,k)=>a.toSorted((a,b)=>a-b)[Math.max(0,Math.ceil(a.length*k)-1)];
          const snap={npc:actors.length,visible,overlap,maxLocal,minNeighbor:p(distances,.05),mean:round(sum(frames)/frames.length),
            fps:round(1000*frames.length/sum(frames)),low1:round(1000/(sum(frames.toSorted((a,b)=>b-a).slice(0,Math.ceil(frames.length*.01)))/Math.ceil(frames.length*.01))),frameP95:p(frames,.95),frameP99:p(frames,.99),
            cpuP95:round(p(cpu,.95)),cpuP99:round(p(cpu,.99)),drawPerObservedFrame:round(calls),
            particles:typeof battleParticles==='undefined'?0:battleParticles.length};
          return snap;
        },{x,z,minute});
        if(process.argv[2]) await page.screenshot({path:path.join(path.dirname(process.argv[2]),edition+'-'+name.toLowerCase()+'.png'),animations:'disabled'});
        const cdp=await context.newCDPSession(page);
        await cdp.send('HeapProfiler.collectGarbage');
        await cdp.send('Performance.enable');
        const {metrics}=await cdp.send('Performance.getMetrics');
        const row={edition,name,readyMs,...result,heapMiB: +(metrics.find(m=>m.name==='JSHeapUsedSize').value/1048576).toFixed(2),errors:errors.length};
        rows.push(row);console.log(JSON.stringify(row));
      }
      await context.close();
    });
  }
  if(process.argv[2]) fs.writeFileSync(process.argv[2],JSON.stringify(rows,null,2)+'\n');
})().catch(error=>{console.error(error);process.exitCode=1;});
