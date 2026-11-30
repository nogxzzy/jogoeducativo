const {withBrowser,start}=require('./browser.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

const scenes=[
  {id:'praca',x:2.8,z:53,cx:0,cz:46.5,hour:16,season:0,height:388},
  {id:'festival',x:2.8,z:53,cx:0,cz:47,hour:20,season:0,height:388,festival:true},
  {id:'porto',x:25.5,z:31,cx:26,cz:29.6,hour:15,season:0,height:365},
  {id:'bosque',x:-18.5,z:-30,cx:-19,cz:-29,hour:10,season:0,height:377},
  {id:'bosque-noite',x:-18.5,z:-30,cx:-19,cz:-29,hour:20.6,season:0,height:377},
  {id:'montanhas',x:-96,z:-123,cx:-96,cz:-125,hour:17,season:3,height:410},
  {id:'montanhas-noite',x:-96,z:-123,cx:-96,cz:-125,hour:22,season:3,height:410},
  {id:'lago',x:25.7,z:46.5,cx:34.3,cz:47,hour:16.5,season:0,height:405},
  {id:'fazenda',x:-52.5,z:52.2,cx:-52,cz:48.8,hour:15.5,season:0,height:410},
  {id:'pântano',x:83,z:-23,cx:83,cz:-23,hour:18,season:0,height:355},
  {id:'caverna',x:137,z:-27,cx:137,cz:-27,hour:15,season:0,height:355}
];

const out=path.resolve(process.argv[3]);
fs.mkdirSync(out,{recursive:true});
withBrowser(path.resolve(process.argv[2]),async(open,errors)=>{
  const {page,context}=await open({viewport:{width:1200,height:760},deviceScaleFactor:1},()=>{
    localStorage.setItem('chronos.settings',JSON.stringify({muted:true}));
  });
  await start(page);
  await page.waitForFunction(()=>typeof landscapeReady==='undefined' || landscapeReady());
  await page.evaluate(()=>{
    window.galleryRender=painter.render.bind(painter);
    painter.render=()=>{};
    updateSimulation=()=>{};
    document.getElementById('hud-layer').style.visibility='hidden';
    document.getElementById('intro-guide').hidden=true;
    for(const npc of npcs) npc.pos.set(npc.work.x,npc.work.z);
    uiSettings.camera=false;
    Object.assign(uiSettings,qualityPresets.ultra);
  });
  for(const s of scenes){
    const info=await page.evaluate(s=>{
      const arrival=nearestPassable(s.x,s.z,.42);
      if(!arrival) throw Error('Ponto bloqueado: '+s.id);
      player.pos.set(arrival.x,arrival.z);
      syncPlayerPosition();
      worldClockMinutes=s.hour*60;
      weatherState=s.weather||'Céu Limpo';
      currentSeasonIdx=s.season;
      festivalState.phase=s.festival?'active':'idle';
      setViewHeight(s.height);
      for(let i=0;i<600;i++) updateAtmosphere(1/60,weatherState);
      const view=new WorldPoint(s.cx,s.cz);
      window.galleryRender(world,view,currentSeasonIdx,8.25);
      return {region:currentRegionId,canvas:[painter.width,painter.height],arrival:[arrival.x,arrival.z]};
    },s);
    const picture=await page.screenshot({animations:'disabled'});
    fs.writeFileSync(path.join(out,s.id+'.png'),picture);
    const sample=await page.evaluate(async s=>{
      const view=new WorldPoint(s.cx,s.cz),cpu=[],pace=[];
      let last=0;
      for(let i=0;i<75;i++){
        const now=await new Promise(requestAnimationFrame),start=performance.now();
        window.galleryRender(world,view,currentSeasonIdx,8.25+i/60);
        if(i>=10){cpu.push(performance.now()-start);pace.push(now-last);}
        last=now;
      }
      const summary=a=>{
        const b=[...a].sort((x,y)=>x-y),format=x=>+x.toFixed(2);
        return {median:format(b[Math.floor(b.length*.5)]),p95:format(b[Math.floor(b.length*.95)])};
      };
      return {cpu:summary(cpu),pace:summary(pace),fps:+(1000*pace.length/pace.reduce((x,y)=>x+y,0)).toFixed(2)};
    },s);
    console.log(JSON.stringify({scene:s.id,...info,...sample}));
  }
  assert.deepEqual(errors,[]);
  await context.close();
}).catch(error=>{console.error(error);process.exitCode=1;});
