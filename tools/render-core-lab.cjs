// Diagnostic harness only. Removed systems/programs never become a gameplay preset.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),os=require('node:os');
const {withBrowser,start}=require('../tests/browser.cjs');
process.env.CHRONOS_WEBGL=process.env.LAB_GPU==='native'?'native':'1';
const file=process.argv[2]||'dist/chronos.html',output=process.argv[3]||'docs/render-core-9/evidencias/isolamento-render.json';
const modes=(process.env.LAB_MODES||'minimal,full,no-solids,no-ground,flat-fragment,no-fade-fragment,full').split(',');
const seconds=Number(process.env.LAB_SECONDS||15),warm=Number(process.env.LAB_WARM||4);
(async()=>{const report={sourceSha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),scope:'Rendering isolation with frozen simulation; minimal mode uses the same RemasterScene and one slab, inherited resource caches; not gameplay FPS or empty-memory measurement.',platform:{cpu:os.cpus()[0]?.model,threads:os.availableParallelism(),ramGiB:os.totalmem()/2**30,os:os.release()},seconds,warm,runs:[]};
await withBrowser(file,async(open,errors)=>{const {page,context}=await open({viewport:{width:1280,height:720}},()=>{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>raf(t=>{if(cb.name!=='animate'||!window.labFreeze)cb(t)});localStorage.setItem('chronos.settings',JSON.stringify({renderer:'webgl',muted:true,camera:false,adaptiveEffects:false}));});await start(page);await page.evaluate(()=>window.labFreeze=true);
for(const mode of modes){const row=await page.evaluate(async({mode,seconds,warm})=>{
 Object.assign(uiSettings,qualityPresets.high,{fps:0,adaptiveEffects:false});applySettings();worldClockMinutes=600;weatherState='Limpo';updateAtmosphere(2,weatherState);player.pos.set(0,50);cameraFocus.set(0,48);
 const s=painter.remaster,g=s.gl,debug=g.getExtension('WEBGL_debug_renderer_info');
 const original={mesh:s.mesh,drawWorldModels:s.drawWorldModels,visibleLandscape:s.visibleLandscape,drawContactShadows:s.drawContactShadows,specializePrograms:s.specializePrograms,occlusionBroadphase:s.occlusionBroadphase};
 s.specializePrograms=mode!=='generic-program';
 s.occlusionBroadphase=mode==='fade-cull';
 let fragment=remasterMeshFragment;
 if(mode==='no-shadow-sampling')fragment=fragment.replace('float shadow=lightVisibility(p,main);','float shadow=1.0;');
 if(mode==='no-material-texture')fragment=fragment.replace('vec4 pigment=texture(uMaterials,vec3(uv*.27,vMaterial));','vec4 pigment=vec4(1.0);');
 if(mode==='no-srgb')fragment=fragment.replace(/vec3 displayColor\(vec3 linearColor\)\{[\s\S]*?\n      \}/,'vec3 displayColor(vec3 linearColor){return clamp(linearColor,0.0,1.0);}');
 if(mode==='fixed-normal')fragment=fragment.replace('vec3 normal=normalize(cross(dFdx(p),dFdy(p)));','vec3 normal=vec3(0.0,1.0,0.0);');
 if(mode==='specialized-plaza'||mode==='specialized-day')for(const [type,name,value] of [['bool','Reflection','false'],['bool','Glen','false'],['int','MaterialQuality','2'],['int','WaterQuality','2'],['int','ShadowQuality','1']])fragment=fragment.replace('uniform '+type+' u'+name+';','const '+type+' u'+name+'='+value+';');
 if(mode==='specialized-day')fragment=fragment.replace('if(uDaylight<.74)','if(false)');
 if(fragment!==remasterMeshFragment)s.mesh=makeRemasterPipeline(g,remasterMeshVertex,fragment,Object.keys(s.mesh.u));
 if(mode==='sort-front')s.drawWorldModels=function(items,u,pass='world'){const ordered=pass==='world'?[...items].sort((a,b)=>projectRelief(...[a.model.center[0],a.model.center[2],this.x,this.z,a.model.center[1]]).depth-projectRelief(...[b.model.center[0],b.model.center[2],this.x,this.z,b.model.center[1]]).depth):items;return original.drawWorldModels.call(this,ordered,u,pass);};
 if(mode==='flat-fragment')s.mesh=makeRemasterPipeline(g,remasterMeshVertex,'#version 300 es\nprecision highp float;in vec3 vColor;out vec4 color;void main(){color=vec4(vColor,1.0);}',Object.keys(s.mesh.u));
 if(mode==='no-fade-fragment')s.mesh=makeRemasterPipeline(g,remasterMeshVertex,remasterMeshFragment.replace(/if\(uFade\) for\(int i=0;i<3;i\+\+\)\{[\s\S]*?\n        \}/,''),Object.keys(s.mesh.u));
 if(mode==='no-solids'||mode==='no-ground')s.drawWorldModels=function(items,u,pass){return original.drawWorldModels.call(this,items.filter(x=>mode==='no-solids'?!['solid','rotor'].includes(x.layer):x.layer!=='ground'),u,pass)};
 if(mode==='minimal'){s.visibleLandscape=()=>{};s.drawContactShadows=()=>{};uiSettings.shadows=0;}
 const rows=[];let last=null,epoch=performance.now(),started=false;
 function frame(now){const cpu=performance.now();
  if(mode==='minimal'){painter.frame++;painter.centerAt(cameraFocus,true);s.begin(painter,world,0,now*.001,false,false);s.object('lab/slab',m=>m.slab(0,0,48,4,4,4,'#a78a66',R.stone));s.render([]);}
  else painter.render(world,cameraFocus,0,now*.001);
  if(started&&last!==null)rows.push({dt:now-last,cpu:performance.now()-cpu,calls:s.stats.drawCalls,triangles:s.stats.triangles});last=now;
 }
 while(performance.now()-epoch<warm*1000){frame(await new Promise(requestAnimationFrame));}
 rows.length=0;last=null;epoch=performance.now();started=true;
 while(performance.now()-epoch<seconds*1000)frame(await new Promise(requestAnimationFrame));
 const elapsed=performance.now()-epoch,mean=a=>a.reduce((s,v)=>s+v,0)/a.length,q=(a,f)=>[...a].sort((a,b)=>a-b)[Math.max(0,Math.ceil(a.length*f)-1)];
 const result={mode,elapsed,frames:rows.length,meanFps:rows.length*1000/elapsed,meanFrameMs:mean(rows.map(x=>x.dt)),p95:q(rows.map(x=>x.dt),.95),cpuMean:mean(rows.map(x=>x.cpu)),calls:mean(rows.map(x=>x.calls)),triangles:mean(rows.map(x=>x.triangles)),pixels:[s.canvas.width,s.canvas.height],hardware:{renderer:debug?g.getParameter(debug.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER),software:s.software,antialias:g.getContextAttributes().antialias,samples:g.getParameter(g.SAMPLES)},gl:g.getError(),rows};
 if(s.mesh!==original.mesh)g.deleteProgram(s.mesh.program);Object.assign(s,original);return result;
},{mode,seconds,warm});report.runs.push(row);report.errors=errors;fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({...row,rows:undefined}));if(row.gl||errors.length)throw Error('Falha no isolamento');}
await context.close();});})().catch(e=>{console.error(e);process.exitCode=1});
