const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {withBrowser,start}=require('../tests/browser.cjs');
process.env.CHRONOS_WEBGL='1';
const file=process.argv[2]||'dist/chronos.html',output=process.argv[3]||'docs/recuperacao-7/evidencias/perfil-antes.json';
(async()=>{const report={htmlSha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')};
await withBrowser(file,async(open,errors)=>{
 const {page,context}=await open({viewport:{width:1280,height:800}},()=>{
  const raf=window.requestAnimationFrame.bind(window);window.rafAudit={};
  window.requestAnimationFrame=cb=>raf(t=>{const name=cb.name||'anonymous';window.rafAudit[name]=(window.rafAudit[name]||0)+1;if(name!=='animate'||!window.profileFreeze)cb(t)});
  localStorage.setItem('chronos.settings',JSON.stringify({renderer:'webgl',muted:true,camera:false,adaptiveEffects:false}));
 });await start(page);await page.evaluate(()=>window.profileFreeze=true);await page.waitForTimeout(700);
 report.profile=await page.evaluate(()=>{
  Object.assign(uiSettings,qualityPresets.high,{adaptiveEffects:false});applySettings();
  cameraFocus.set(0,48);player.pos.set(0,50);worldClockMinutes=600;weatherState='Limpo';updateAtmosphere(2,weatherState);
  const scene=painter.remaster,gl=scene.gl,debug=gl.getExtension('WEBGL_debug_renderer_info');
  const hardware={renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),software:scene.software,antialias:gl.getContextAttributes().antialias,samples:gl.getParameter(gl.SAMPLES),webgpu:!!navigator.gpu,raf:window.rafAudit};
  const samples=[],summary=a=>({mean:a.reduce((s,v)=>s+v,0)/a.length,p95:[...a].sort((a,b)=>a-b)[Math.ceil(a.length*.95)-1]});
  for(const mode of ['normal','no-sprites','no-world','no-shadow','no-ground','normal']){
   const saved={billboardPass:scene.billboardPass,drawWorldModels:scene.drawWorldModels,shadowPass:scene.shadowPass};
   if(mode==='no-sprites')scene.billboardPass=()=>{};
   if(mode==='no-world')scene.drawWorldModels=()=>0;
   if(mode==='no-shadow')scene.shadowPass=()=>{};
   if(mode==='no-ground')scene.drawWorldModels=function(items,u,pass){return saved.drawWorldModels.call(this,items.filter(x=>x.layer!=='ground'),u,pass)};
   const rows=[];let timing={};const originals=[];
   for(const [obj,name] of [[scene,'begin'],[scene,'visibleLandscape'],[scene,'render'],[scene,'shadowPass'],[scene,'billboardPass'],[scene,'drawContactShadows'],[gl,'texSubImage2D'],[gl,'bufferData']]){
    const original=obj[name];originals.push([obj,name,original]);obj[name]=function(...args){const t=performance.now();const result=original.apply(this,args);(timing[name]??=[]).push(performance.now()-t);return result};
   }
   for(let i=0;i<10;i++){
    const t=performance.now();updateSimulation(1/60);const simulation=performance.now()-t;
    const begin=performance.now();painter.render(world,cameraFocus,0,147.25+i*.017);const submit=performance.now()-begin;
    const drain=performance.now();gl.finish();const finish=performance.now()-drain;
    if(i>=3)rows.push({simulation,submit,finish,total:simulation+submit+finish,...scene.stats});
   }
   for(const [obj,name,fn] of originals.reverse())obj[name]=fn;
   Object.assign(scene,saved);
   samples.push({mode,rows,summary:Object.fromEntries(['simulation','submit','finish','total'].map(k=>[k,summary(rows.map(r=>r[k]))])),methods:Object.fromEntries(Object.entries(timing).map(([k,v])=>[k,summary(v)]))});
  }
  return {hardware,samples,models:scene.models.size,terrain:scene.terrain.size,batchBytes:scene.batchBytes,sourceBytes:scene.batchSourceBytes,glError:gl.getError(),heap:performance.memory?.usedJSHeapSize};
 });report.errors=errors;await context.close();
});fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2));console.log(JSON.stringify(report.profile.samples.map(x=>({mode:x.mode,...x.summary})),null,2));if(report.errors.length||report.profile.glError)throw Error('Falha no perfil');
})().catch(e=>{console.error(e);process.exitCode=1});
