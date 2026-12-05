const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const repo=path.resolve(__dirname,'..');const {withBrowser,start}=require(repo+'/tests/browser.cjs');
process.env.CHRONOS_WEBGL='1';const [file,dest]=process.argv.slice(2);fs.mkdirSync(dest,{recursive:true});
const views=[['ponte',0,21.4],['nascente',-149,18.5],['foz',156,21],['montanhas',-95,-126],['borda-norte',-104,-154],['borda-sul',59,157],['borda-oeste',-156,-78],['borda-leste',157,-39]];
withBrowser(file,async(open,errors)=>{const {page,context}=await open({viewport:{width:1040,height:660}},()=>{
  let seed=17211;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  localStorage.setItem('chronos.settings',JSON.stringify({muted:true,renderer:'webgl',camera:false,adaptiveEffects:false,shadows:2,reflections:2,lighting:2,fps:60}));
});await start(page);await page.evaluate(()=>{window.requestAnimationFrame=()=>0;document.body.classList.add('infinity-photo');});const report={};
for(const [id,x,z] of views){report[id]=await page.evaluate(({id,x,z})=>{
 setViewHeight(322);const s=id==='montanhas'||id==='borda-norte'?3:0;weatherState='Limpo';worldClockMinutes=630;currentSeasonIdx=s;const hero=nearestWayfinderLand({x,z:z+2})||{x,z:z+2};player.pos.set(hero.x,hero.z);updateRegion();for(let i=0;i<3;i++)updateAtmosphere(2,weatherState);cameraFocus.set(x,z);painter.render(world,cameraFocus,s,204.25);const r=painter.remaster;r.gl.finish();return {position:[hero.x,hero.z],stats:r.stats,gl:r.gl.getError()};},{id,x,z});assert.equal(report[id].gl,0);await page.screenshot({path:path.join(dest,id+'.jpg'),quality:90});}
report.water=await page.evaluate(()=>{const a=inspectWorldWater();const crossing=[];for(const status of [false,true]){world.invisibleIslandUnlocked=status;crossing.push({status,bridge:world.isWaterAt(52,world.getRiverZ(52)),foot:reliefFoot(world,52,world.getRiverZ(52))});}return {a,crossing};});assert.equal(report.water.a.problems.length,0);assert.deepEqual(errors,[]);fs.writeFileSync(path.join(dest,'qa.json'),JSON.stringify(report,null,2));await context.close();}).catch(e=>{console.error(e);process.exitCode=1});
