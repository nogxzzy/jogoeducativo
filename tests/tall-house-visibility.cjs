const fs=require('node:fs'),assert=require('node:assert/strict');const {withBrowser,start}=require('./browser.cjs');process.env.CHRONOS_WEBGL='1';
withBrowser(process.argv[2]||'dist/chronos.html',async(open,errors)=>{const {page,context}=await open({viewport:{width:1000,height:700}},()=>localStorage.setItem('chronos.settings',JSON.stringify({renderer:'webgl',muted:true,camera:false,adaptiveEffects:false,lighting:0,shadows:0,environment:false,particles:0})));
await start(page);const rows=await page.evaluate(()=>{window.requestAnimationFrame=()=>0;document.body.classList.add('infinity-photo');for(const e of [...npcs,...enemies,partyCompanion,spectralAlly])if(e?.sprite)e.sprite.visible=false;
const scene=painter.remaster,gl=scene.gl,drawModels=scene.drawWorldModels,drawSprites=scene.billboardPass;
const capture=(worldOn,heroOn)=>{
 scene.drawWorldModels=worldOn?drawModels:()=>0;
 scene.billboardPass=function(queue,prepared){return drawSprites.call(this,queue,heroOn?prepared:prepared.filter(slot=>Math.abs(slot.item.x-player.pos.x)>.00001||Math.abs(slot.item.z-player.pos.z)>.00001));};
 painter.render(world,cameraFocus,0,147);const bytes=new Uint8Array(scene.canvas.width*scene.canvas.height*4);gl.readPixels(0,0,scene.canvas.width,scene.canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,bytes);return bytes;
};
const rows=[];
for(const id of ['h_elder','h_merchant']){
 const h=world.houses.find(h=>h.id===id);player.pos.set(h.x-reliefYawSin*10,h.z-reliefYawCos*10);cameraFocus.set(player.pos.x,player.pos.z);setViewHeight(290);
 const off=capture(false,false),isolated=capture(false,true),background=capture(true,false),actual=capture(true,true);let possible=0,visible=0;
 for(let i=0;i<off.length;i+=4){const changed=(a,b)=>a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2];if(changed(off,isolated)){possible++;if(changed(background,actual))visible++;}}
 rows.push({id,possible,visible,ratio:visible/possible,position:[player.pos.x,player.pos.z],gl:gl.getError()});
}
scene.drawWorldModels=drawModels;scene.billboardPass=drawSprites;return rows;});
console.log(JSON.stringify(rows));fs.mkdirSync('docs/recuperacao-7/evidencias',{recursive:true});fs.writeFileSync(process.env.VISIBILITY_REPORT||'docs/recuperacao-7/evidencias/oclusao.json',JSON.stringify(rows,null,2));for(const row of rows){assert.equal(row.gl,0);assert.ok(row.possible>30);assert.ok(row.ratio>.85,'Telhado alto ocultou o protagonista: '+row.id);}assert.deepEqual(errors,[]);await context.close();}).catch(e=>{console.error(e);process.exitCode=1});
