const assert=require('node:assert/strict');const {withBrowser,start}=require('./browser.cjs');process.env.CHRONOS_WEBGL='1';
withBrowser(process.argv[2]||'dist/chronos.html',async(open,errors)=>{const {page,context}=await open({viewport:{width:1000,height:700}},()=>localStorage.setItem('chronos.settings',JSON.stringify({renderer:'webgl',muted:true,camera:false,adaptiveEffects:false})));
await start(page);const rows=await page.evaluate(()=>{window.requestAnimationFrame=()=>0;const scene=painter.remaster,gl=scene.gl;
return [[0,48],[-25,-34],[26,27]].map(([x,z])=>{cameraFocus.set(x,z);player.pos.set(x,z+2);worldClockMinutes=600;updateAtmosphere(2,'Limpo');
 const capture=early=>{scene.earlySpriteUpload=early;scene.opaqueFirst=false;scene.shadowKey='';painter.render(world,cameraFocus,0,200);const pixels=new Uint8Array(scene.canvas.width*scene.canvas.height*4);gl.readPixels(0,0,scene.canvas.width,scene.canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);return pixels};
 const before=capture(false),after=capture(true);let different=0;for(let i=0;i<before.length;i+=4)if(before[i]!==after[i]||before[i+1]!==after[i+1]||before[i+2]!==after[i+2]||before[i+3]!==after[i+3])different++;
 return {x,z,different,gl:gl.getError(),sprites:scene.stats.billboards,bytes:scene.stats.spriteUploadBytes};});});
console.log(JSON.stringify(rows));for(const r of rows){assert.equal(r.different,0);assert.equal(r.gl,0);assert.ok(r.sprites>0);}assert.deepEqual(errors,[]);console.log(JSON.stringify(rows));await context.close();}).catch(e=>{console.error(e);process.exitCode=1});
