const {withBrowser,start,root}=require('./browser.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const [output,baseline]=process.argv.slice(2);
const scenes=[
 ['rio',26,25.5,17.2,0,'Limpo'],
 ['vila',0,46,12,0,'Limpo'],
 ['ponte',0,20,7.4,0,'Limpo'],
 ['floresta',-18,-29,6.7,0,'Névoa Mística'],
 ['montanhas',-99,-132,17.5,3,'Limpo'],
 ['lago',36,47,21,0,'Limpo'],
 ['chuva',22,27,11.5,0,'Chuva Suave'],
 ['castelo',65,51,7.3,1,'Limpo'],
 ['interior',-11,29,20.2,0,'Limpo'],
 ['cavernas',134,-22,19.5,3,'Névoa Mística'],
 ['ruinas',2,-84,18.2,2,'Limpo']
];

async function freezeAt(page,scene){
 return page.evaluate(([,x,z,hour,season,weather])=>{
  window.requestAnimationFrame=()=>0;
  const playerZ=z===47?57.9:z+1.4+(z===25.5?2.5:0);
  player.pos.set(x,playerZ);
  if(duoEnabled) partyCompanion.pos.set(x+1.85,playerZ-.3);
  currentSeasonIdx=season;
  worldClockMinutes=hour*60;
  weatherState=weather;
  updateRegion();
  for(let i=0;i<3;i++) updateAtmosphere(2,weather);
  document.body.classList.add('infinity-photo');
  document.querySelectorAll('.toast,#discovery-banner,#bottom-hud').forEach(node=>node.style.visibility='hidden');
  for (const node of document.querySelectorAll('.combat-ribbon,.combat-quickbar,.quickbar')) node.style.visibility='hidden';
  Math.random=(()=>{let n=951;return()=>((n=Math.imul(n,1664525)+1013904223|0)>>>0)/4294967296;})();
  const center=new WorldPoint(x,z);
  painter.render(world,center,season,204.25);
  return {width:painter.canvas.width,height:painter.canvas.height,center:[x,z],weather,time:hour,region:currentRegionId};
 },scene);
}
async function run(file,folder,verify){
 await withBrowser(file,async(open,errors)=>{
  const {page,context}=await open({viewport:{width:1280,height:800}},()=>{
    localStorage.setItem('chronos.settings',JSON.stringify({muted:true,camera:false,fps:60,shadows:2,reflections:2,lighting:2}));
  });
  await page.locator('[data-outfit="duo"]').click();
  await start(page);
  if(folder){
   await page.screenshot({path:path.join(folder,'interface.png')});
  }
  const timing=process.env.CHRONOS_FRAME_CLOCK==='1'?await liveFrames(page):null;
  if(timing) console.log(JSON.stringify({version:file,timing}));
  if(process.env.CHRONOS_TIMING_ONLY) {await context.close();return;}
  const benchmarks=[];
  for(const scene of scenes) {
   const meta=await freezeAt(page,scene);
   if(folder) {
    const png=await page.evaluate(()=>painter.canvas.toDataURL('image/png').split(',')[1]);
    fs.writeFileSync(path.join(folder,scene[0]+'.png'),Buffer.from(png,'base64'));
   }
   const measure=await page.evaluate(([name,x,z,,season])=>{
    const center=new WorldPoint(x,z), values=[];
    for(let i=0;i<40;i++){
     const t=performance.now();painter.render(world,center,season,204.25+i/60);
     if(i>=8) values.push(performance.now()-t);
    }
    values.sort((a,b)=>a-b);
    return {name,median:values[15],p95:values[30],cache:painter.chunks.size};
   },scene);
   benchmarks.push({...meta,...measure});
  }
  if(folder) await sequences(page,folder);
  if(verify) await verify(page,open,folder);
  await context.close();
  assert.deepEqual(errors,[]);
  if(folder) fs.writeFileSync(path.join(folder,'bench.json'),JSON.stringify(benchmarks,null,2));
 });
}
(async()=>{
 if(baseline) await run(baseline,output&&path.join(output,'antes'));
 if(!process.env.CHRONOS_BASE_ONLY) await run(path.join(root,'dist/chronos.html'),output&&path.join(output,'depois'),testFidelity);
})().catch(err=>{console.error(err);process.exitCode=1;});

async function sequences(page,folder) {
 await freezeAt(page,scenes[0]);
 const frames=await page.evaluate(()=>{
  const canvas=painter.canvas, center=new WorldPoint(26,25.5);
  const capture=()=>canvas.toDataURL('image/png').split(',')[1];
  const river=[];
  for(let i=0;i<13;i++){
   painter.render(world,center,currentSeasonIdx,204.25+i*.12);
   river.push(capture());
  }
  player.pos.set(-18,-27); syncPlayerPosition();
  player.facing=Math.PI*.5;
  partyCompanion.pos.set(-20,-26.7);
  const foe=enemies.find(e=>e.id==='triz');
  foe.pos.set(-15.6,-27);
  foe.state='IDLE';foe.sprite.visible=true;foe.hp=foe.maxHp;
  player.attackCooldown=0;
  player.dodgeTimer=0;
  performPlayerAttack();
  const battle=[];
  const frameCenter=new WorldPoint(-18,-27);
  for(let i=0;i<12;i++){
   stepCombatAction(player,.055);
   if(i>=3&&i<=8) stepParty(.055,false);
   painter.render(world,frameCenter,currentSeasonIdx,204.25+i*.055);
   battle.push(capture());
  }
  return {river,battle};
 });
 for(const [scene,series] of Object.entries(frames)) {
  series.forEach((img,i)=>fs.writeFileSync(path.join(folder,scene+'-mov-'+String(i).padStart(2,'0')+'.png'),Buffer.from(img,'base64')));
 }
}

async function liveFrames(page){
 return page.evaluate(async()=>{
  player.pos.set(26,30);
  syncPlayerPosition();
  for(let i=0;i<36;i++) await new Promise(requestAnimationFrame);
  let prev=await new Promise(requestAnimationFrame);
  const initial=painter.frame;
  const samples=[];
  for(let i=0;i<132;i++){
   const now=await new Promise(requestAnimationFrame);
   samples.push(now-prev);prev=now;
  }
  const total=samples.reduce((a,b)=>a+b);
  samples.sort((a,b)=>a-b);
  return {fps:(painter.frame-initial)*1000/total,p95:samples[125],p99:samples[130],heap:performance.memory?.usedJSHeapSize};
 });
}

async function testFidelity(page,open,folder) {
 const review=await page.evaluate(()=>{
  const heldSun=worldClockMinutes;
  sampleFidelitySun(6.7,false);const morning={...fidelitySun};
  sampleFidelitySun(12.25,false);const noon={...fidelitySun};
  sampleFidelitySun(18,false);const evening={...fidelitySun};
  worldClockMinutes=heldSun;
  const water=inspectWorldWater();
  const signatures=frames=>new Set(frames.map(frame=>{
   const bytes=frame.getContext('2d').getImageData(0,0,frame.width,frame.height).data;
   let hash=0;
   for(const value of bytes) hash=(31*hash+value)|0;
   return hash;
  })).size;
  const joints=(hero,weapon,mode,row)=>signatures(Array.from({length:8},(_,i)=>makeJointFrame(hero,weapon,row,mode,i)));
  const combatFrames=[joints('bjorn','greatsword','attack',0),joints('agnes','bow','bow',0),
    joints('bjorn','greatsword','idle',0),joints('agnes','bow','stride',1)];
  return {
    canvas2d:painter.ctx instanceof CanvasRenderingContext2D&&typeof window.THREE==='undefined',
    direction:morning.x<0&&evening.x>0,
    shadowLength:morning.length>noon.length&&evening.length>noon.length,
    originals:signatures([makeFidelityTree('spring',0),makeFidelityTree('winter',0),makeFidelityTree('spring',1)])===3,
    wheel:signatures([makeRiverWheel(0),makeRiverWheel(6),makeRiverWheel(13)])===3,
    river:water.samples===1199&&!water.problems.length&&water.bridges.every(b=>b.traversable),
    combatFrames,
    budget:painter.chunks.size<=56&&painter.facadeArt.size<=68&&painter.plantSites.size<=640,
    saves:slots.length===3&&echoCases.length===15&&quests.length===39,
    pixels:!painter.ctx.imageSmoothingEnabled
  };
 });
 for (const [key,value] of Object.entries(review)) {
  if (key==='combatFrames') assert.ok(value.every(n=>n>=4),JSON.stringify(value));
  else assert.equal(value,true,key);
 }
 if(folder) {
  const frames=await page.evaluate(()=>{
   const c=document.createElement('canvas');c.width=192;c.height=80;
   const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
   return Array.from({length:8},(_,i)=>{
    ctx.fillStyle='#20333c';ctx.fillRect(0,0,192,80);
    ctx.drawImage(makeJointFrame('bjorn','greatsword',0,'attack',i),16,8);
    ctx.drawImage(makeJointFrame('agnes','bow',0,'bow',i),110,8);
    return c.toDataURL('image/png').split(',')[1];
   });
  });
  frames.forEach((img,i)=>fs.writeFileSync(path.join(folder,'pose-'+i+'.png'),Buffer.from(img,'base64')));
 }
 const phone=await open({viewport:{width:390,height:840},hasTouch:true,isMobile:true});
 await start(phone.page);
 await phone.page.getByRole('button',{name:'Menu',exact:true}).tap();
 await phone.page.getByRole('button',{name:'Configurações',exact:true}).tap();
 await phone.page.getByText('Gráficos',{exact:true}).tap();
 const preferences=phone.page.locator('#pref-quality');
 for(const profile of ['low','medium','high','ultra','auto']) await preferences.selectOption(profile);
 assert.equal(await phone.page.evaluate(()=>uiSettings.adaptiveEffects&&uiSettings.fps===60),true);
 assert.ok(await phone.page.evaluate(()=>painter.ctx.canvas.width<=innerWidth&&document.documentElement.scrollWidth<=innerWidth));
 if (folder) await phone.page.screenshot({path:path.join(folder,'mobile.png')});
 await phone.context.close();
 console.log(JSON.stringify({review,mobile:true,presets:5}));
}
