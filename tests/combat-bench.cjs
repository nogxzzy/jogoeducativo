const {withBrowser,start}=require('./browser.cjs');
const scenario=process.argv[2]||'dist/chronos.html';
const team=['duo','duo30'].includes(process.argv[3]);
const compatibility=process.argv[3]==='duo30';
(async()=>withBrowser(scenario,async(open,errors)=>{
  const time=Date.now();
  const {page,context}=await open({viewport:{width:1280,height:800}},()=>localStorage.setItem('chronos.settings',JSON.stringify({muted:true,camera:false})));
  const load=Date.now()-time;
  if(team) await page.locator('[data-outfit="duo"]').click();
  await start(page);
  const cdp=await context.newCDPSession(page);
  await cdp.send('Performance.enable');
  const report=await page.evaluate(async compatibility=>{
    if(compatibility) {Object.assign(uiSettings,qualityPresets.low);applySettings();}
    const opponent=enemies.find(e=>e.id==='triz');
    player.pos.set(opponent.pos.x-1,opponent.pos.z+2.8);syncPlayerPosition();
    const frames=[],cpu=[];
    for(let i=0;i<30;i++) await new Promise(requestAnimationFrame);
    const begin=await new Promise(requestAnimationFrame);
    let last=begin,lastDraw=begin,previous=painter.frame;
    for(let i=0;i<241;i++){
      if(i%43===0) performPlayerAttack();
      if(i===45||i===178) performSpinSkill();
      last=await new Promise(requestAnimationFrame);
      if (painter.frame!==previous) {
        frames.push(last-lastDraw);
        lastDraw=last;
        previous=painter.frame;
      }
    }
    for(let i=0;i<45;i++){
      await new Promise(requestAnimationFrame);
      const begin=performance.now();
      painter.render(world,cameraFocus,currentSeasonIdx,last/1000+i/60);
      cpu.push(performance.now()-begin);
    }
    const mean=list=>list.reduce((a,b)=>a+b,0)/list.length;
    const percent=(list,p)=>[...list].sort((a,b)=>a-b)[Math.ceil(list.length*p)-1];
    return {fps:1000*frames.length/(last-begin),average:mean(frames),p95:percent(frames,.95),p99:percent(frames,.99),samples:frames.length,p95render:percent(cpu,.95),entities:npcs.length+enemies.length,particles:feedbackParticles.length+battleParticles.length,projectiles:projectiles.length};
  },compatibility);
  await cdp.send('HeapProfiler.collectGarbage');
  const {metrics}=await cdp.send('Performance.getMetrics');
  console.log(JSON.stringify({scenario,team,compatibility,load,heapMiB:metrics.find(x=>x.name==='JSHeapUsedSize').value/1048576,...report,errors},null,2));
  await context.close();
}))().catch(e=>{console.error(e);process.exitCode=1;});
