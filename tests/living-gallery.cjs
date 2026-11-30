const {withBrowser,start,root}=require('./browser.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

const out=path.resolve(process.argv[2]||'living-evidence');
fs.mkdirSync(out,{recursive:true});
const options={viewport:{width:1280,height:800},deviceScaleFactor:1};
const quiet=()=>localStorage.setItem('chronos.settings',JSON.stringify({muted:true,environment:true,camera:false,particles:2,fps:60}));
const scenes=[
  {id:'praca',x:1,z:52,cx:0,cz:46.5,hour:15,season:0,height:410},
  {id:'porto',x:25.5,z:31,cx:26,cz:29.6,hour:15,season:1,height:365},
  {id:'bosque',x:-18.5,z:-30,cx:-19,cz:-29,hour:9,season:2,height:377},
  {id:'montanhas',x:-96,z:-123,cx:-96,cz:-125,hour:17,season:3,height:410},
  {id:'fazenda',x:-52.5,z:52.2,cx:-52,cz:48.8,hour:15.5,season:2,height:410},
  {id:'lago',x:25.7,z:46.5,cx:34.3,cz:47,hour:16.5,season:1,height:405},
  {id:'praca-inverno',x:1,z:52,cx:0,cz:46.5,hour:17,season:3,height:410},
  {id:'praca-verao',x:1,z:52,cx:0,cz:46.5,hour:15,season:1,height:410},
  {id:'praca-outono',x:1,z:52,cx:0,cz:46.5,hour:15,season:2,height:410},
  {id:'celebracao',x:1,z:52,cx:0,cz:46.5,hour:20.15,season:3,height:410,festival:true}
];

async function comparison(file,tag){
  await withBrowser(file,async(open,errors)=>{
    const {page,context}=await open(options,quiet);
    if(tag==='depois'){
      await page.getByRole('button',{name:'Primavera',exact:true}).click();
      await page.waitForFunction(()=>document.getElementById('title-screen').dataset.preview==='spring' && document.getElementById('title-season-veil').style.opacity==='0');
    }
    await page.screenshot({path:path.join(out,tag+'-inicio.png')});
    await start(page);
    await page.waitForFunction(()=>landscapeReady());
    await page.evaluate(()=>{
      window.galleryRender=painter.render.bind(painter);
      painter.render=()=>{};
      updateSimulation=()=>{};
      document.getElementById('hud-layer').style.visibility='hidden';
      document.getElementById('intro-guide').hidden=true;
      const style=document.createElement('style');
      style.textContent='#toast-container,#discovery-banner{display:none!important} .quickbar{visibility:inherit!important}';
      document.head.append(style);
      for(const npc of npcs) npc.pos.set(npc.work.x,npc.work.z);
      updateResidentTraffic();
    });
    for(const scene of scenes) {
      await page.evaluate(s=>{
        const arrival=nearestPassable(s.x,s.z,.42);
        if(!arrival) throw Error('Ponto bloqueado: '+s.id);
        player.pos.set(arrival.x,arrival.z);
        player.sprite.setState('idle');
        const view=new WorldPoint(s.cx,s.cz);
        syncPlayerPosition();
        worldClockMinutes=s.hour*60;
        weatherState='Céu Limpo';
        currentSeasonIdx=s.season;
        festivalState.phase=s.festival?'active':'idle';
        world.festivalDecorated=Boolean(s.festival);
        setViewHeight(s.height);
        for(let i=0;i<280;i++) updateAtmosphere(1/60,weatherState);
        for(let i=0;i<32;i++) window.galleryRender(world,view,currentSeasonIdx,8.25+i/30);
      },scene);
      await page.screenshot({path:path.join(out,tag+'-'+scene.id+'.png')});
    }
    await page.evaluate(()=>{
      currentSeasonIdx=0;
      worldClockMinutes=10*60;
      festivalState.phase='idle';
      world.festivalDecorated=false;
      weatherState='Céu Limpo';
      for(let i=0;i<250;i++) updateAtmosphere(1/60,weatherState);
      player.pos.set(-1,49);
      setViewHeight(382);
      const npc=residentDirectory.get('elder');
      npc.pos.set(-1,47);
      syncPlayerPosition();
      window.galleryRender(world,new WorldPoint(0,47),0,10);
      document.getElementById('hud-layer').style.visibility='visible';
      openDialogue(npc);
      speakWithResident(npc,'praise');
    });
    await page.screenshot({path:path.join(out,tag+'-dialogo.png'),animations:'disabled'});
    await page.evaluate(()=>{closeDialogue();toggleModal('inventory-modal');});
    await page.screenshot({path:path.join(out,tag+'-inventario.png'),animations:'disabled'});
    if(tag==='depois') {
      await page.evaluate(()=>{
        closeAllModals();
        document.getElementById('hud-layer').style.visibility='hidden';
        player.pos.set(1,52);
        player.sprite.facing=Math.PI/2;
        player.sprite.setState('idle');
        currentSeasonIdx=3;weatherState='Neve Leve';worldClockMinutes=15*60;
        setViewHeight(255);
        clearBreathClouds();
        player.breathProfile=actorBreathProfile('agnes-bjorn');
        const npc=residentDirectory.get('elder');
        npc.pos.set(-.9,52.5);
        npc.sprite.facing=0;
        npc.sprite.setState('idle');
        npc.breathProfile=actorBreathProfile('elder');
        window.livingClipStart=(1+.40-player.breathProfile.phase)*player.breathProfile.period;
        for(let i=0;i<280;i++) updateAtmosphere(1/60,weatherState);
      });
      const clip=path.join(out,'frames');
      fs.mkdirSync(clip,{recursive:true});
      for(let i=0;i<44;i++){
        const data=await page.evaluate(frame=>{
          window.galleryRender(world,new WorldPoint(0,49),currentSeasonIdx,window.livingClipStart+frame/12);
          return painter.ctx.canvas.toDataURL('image/png').split(',')[1];
        },i);
        fs.writeFileSync(path.join(clip,String(i).padStart(3,'0')+'.png'),Buffer.from(data,'base64'));
      }
    }
    assert.deepEqual(errors,[]);
    await context.close();
  });
}

(async()=>{
  await comparison(path.join(root,'backup/infinity-v51.html'),'antes');
  await comparison(path.join(root,'dist/chronos.html'),'depois');
  console.log('26 capturas de tela e 44 quadros reais do Canvas.');
})().catch(error=>{console.error(error);process.exitCode=1;});
