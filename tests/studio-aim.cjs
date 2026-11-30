const assert=require('node:assert/strict');
const {withBrowser,start,root}=require('./browser.cjs');
process.env.CHRONOS_WEBGL='1';
withBrowser(root+'/dist/chronos.html',async(open,errors)=>{
  const {page,context}=await open({viewport:{width:1280,height:720}},
    ()=>localStorage.setItem('chronos.settings',JSON.stringify({renderer:'webgl',muted:true,camera:false})));
  await start(page);
  const grid=await page.evaluate(()=>{
    const ranges=[['Cais',26.5,28.8],['Ateliê',-23,43.75],['Margem do Bosque',-25,-34.6],['Praça',0,46]];
    return ranges.map(([scene,cx,cz])=>{
      painter.render(world,new WorldPoint(cx,cz),0,201);
      const errs=[];
      for(let x=-1;x<=1.005;x+=.10)for(let z=-1;z<=1.005;z+=.04){
        const initial=new WorldPoint(cx+x,cz+z);
        const projected=painter.screenPosition(initial);
        const res=painter.worldPosition(projected.x,projected.y);
        const returned=painter.screenPosition(res);
        const meters=Math.hypot(initial.x-res.x,initial.z-res.z);
        const pixels=Math.hypot(projected.x-returned.x,projected.y-returned.y);
        errs.push({meters,pixels});
      }
      return {scene,samples:errs.length,maxWorldDelta:Math.max(...errs.map(e=>e.meters)),
        maxScreenResidual:Math.max(...errs.map(e=>e.pixels)),overOnePixel:errs.filter(e=>e.pixels>1).length,
        renderer:painter.remaster.gl.getError()};
    });
  });
  for(const row of grid){assert.equal(row.renderer,0);assert.ok(row.maxScreenResidual<1,JSON.stringify(row));}
  assert.deepEqual(errors,[]);
  await context.close();
  console.log(JSON.stringify(grid,null,2));
}).catch(err=>{console.error(err);process.exit(1);});
