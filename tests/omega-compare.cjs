const {withBrowser,start,root}=require('./browser.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const target=path.resolve(process.argv[2] || path.join(root,'dist','chronos.html'));
const out=path.resolve(process.argv[3] || path.join(root,'dist','capturas'));
fs.mkdirSync(out,{recursive:true});

withBrowser(target,async(open,errors)=>{
  const {page,context}=await open({viewport:{width:1200,height:760},deviceScaleFactor:1},()=>{
    localStorage.setItem('chronos.settings',JSON.stringify({muted:true}));
  });
  await page.getByRole('button',{name:'Agnes',exact:true}).click();
  await start(page);
  const scenes=[
    {name:'porto-dia',x:25.5,z:30.3,hour:15},
    {name:'porto-crepusculo',x:25.5,z:30.3,hour:19.65},
    {name:'porto-noite',x:25.5,z:30.3,hour:21.1},
    {name:'praca-dia',x:2.5,z:53.2,hour:15}
  ];
  const measurements=[];
  await page.evaluate(()=>{
    window.chronosSampleRender=painter.render.bind(painter);
    painter.render=()=>{};
    updateSimulation=()=>{};
    document.getElementById('bubble-layer')?.replaceChildren();
    introHidden=true;
    for(const npc of npcs) npc.pos.set(npc.work.x,npc.work.z);
  });
  for(const scene of scenes){
    await page.evaluate(s=>{
      gameRunning=true;
      player.pos.set(s.x,s.z);
      syncPlayerPosition();
      updateLandmarks();
      setViewHeight(365);
      worldClockMinutes=s.hour*60;
      weatherState='Céu Limpo';
      document.getElementById('intro-guide').hidden=true;
      document.getElementById('toast-container').replaceChildren();
      document.getElementById('world-clock-hud').textContent=
        `${String(Math.floor(s.hour)).padStart(2,'0')}:${String(Math.round((s.hour%1)*60)).padStart(2,'0')} • Céu Limpo`;
      for(let i=0;i<240;i++) updateAtmosphere(1/60,weatherState);
    },scene);
    const metrics=await page.evaluate(async s=>{
      const render=window.chronosSampleRender;
      const cpu=[],frames=[];
      let previous=0;
      for(let i=0;i<100;i++){
        const now=await new Promise(requestAnimationFrame);
        const started=performance.now();
        render(world,cameraFocus,currentSeasonIdx,8+i/60);
        if(i>=10){cpu.push(performance.now()-started);frames.push(now-previous);}
        previous=now;
      }
      worldClockMinutes=s.hour*60;
      const ctx=painter.ctx;
      let draws=0;
      const methods=Object.fromEntries(['fillRect','drawImage','fill','stroke'].map(name=>[name,ctx[name]]));
      for(const [name,method] of Object.entries(methods)) ctx[name]=(...args)=>{draws++;return method.apply(ctx,args);};
      render(world,cameraFocus,currentSeasonIdx,8);
      for(const [name,method] of Object.entries(methods)) ctx[name]=method;
      const summary=list=>{
        const values=[...list].sort((a,b)=>a-b);
        const at=p=>+values[Math.floor((values.length-1)*p)].toFixed(2);
        return {median:at(.5),p95:at(.95),p99:at(.99),max:+values.at(-1).toFixed(2)};
      };
      return {size:[painter.canvas.width,painter.canvas.height],chunks:painter.chunks.size,samples:cpu.length,draws,
        cpu:summary(cpu),raf:summary(frames),fps:+(1000*frames.length/frames.reduce((a,b)=>a+b,0)).toFixed(1)};
    },scene);
    await page.screenshot({path:path.join(out,scene.name+'.png'),animations:'disabled'});
    measurements.push({...scene,...metrics});
  }
  assert.deepEqual(errors,[]);
  await context.close();
  console.log(JSON.stringify(measurements,null,2));
}).catch(error=>{console.error(error);process.exitCode=1;});
