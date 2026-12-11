const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const projection=fs.readFileSync('src/remaster-models.js','utf8').split('    // Invert the same two rotations')[0];
const api=vm.runInNewContext(projection+fs.readFileSync('src/remaster-renderer.js','utf8')+'\n;({query:RemasterScene.prototype.modelNeedsFade,project:projectRelief,sin:reliefYawSin,cos:reliefYawCos,g:reliefGroundScale,h:reliefHeightScale})');
assert.equal(typeof api.query,'function','Falta a consulta conservadora de oclusão.');
const scene={x:0,z:0,sight:new Float32Array([0,0,0,2.45,0,0,0,0,0,0,0,0])};
assert.equal(api.query.call(scene,{center:[100,2,0],extent:[1,1,1]}),false);
assert.equal(api.query.call(scene,{center:[0,2,0],extent:[1,2,1]}),true);
let seed=19,covered=0;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
for(let n=0;n<1800;n++){const model={center:[random()*20-10,random()*8,random()*20-10],extent:[random()*5,random()*4,random()*5]};
 for(let k=0;k<24;k++){const p=model.center.map((v,i)=>v+(random()*2-1)*model.extent[i]);p[0]+=(random()*2-1)*.15;p[2]+=(random()*2-1)*.05;
  const side=p[0]*api.cos-p[2]*api.sin,along=p[0]*api.sin+p[2]*api.cos,relativeY=along*api.g-p[1]*api.h;
  const shape=(side/.94)**2+((relativeY+2.45*.46)/(2.45*.51))**2;
  if(shape<1&&p[1]>.17&&along*api.h+p[1]*api.g>=.24){covered++;assert.equal(api.query.call(scene,model),true,'Não descartar um grupo que pode abrir a visão do herói.');}
 }}
assert.ok(covered>100);scene.sight.fill(0);assert.equal(api.query.call(scene,{center:[0,2,0],extent:[1,2,1]}),false);console.log(JSON.stringify({boxes:1800,points:43200,covered}));
