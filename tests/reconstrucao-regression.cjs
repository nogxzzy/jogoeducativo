const assert=require('node:assert/strict');
const {withBrowser,start,root}=require('./browser.cjs');
process.env.CHRONOS_WEBGL='1';
withBrowser(root+'/dist/chronos.html',async(open,errors)=>{
  const {page,context}=await open({viewport:{width:1280,height:800}},()=>{
    localStorage.setItem('chronos.settings',JSON.stringify({renderer:'webgl',muted:true,adaptiveEffects:false}));
  });
  await start(page);
  const result=await page.evaluate(()=>{
    const states=[];
    for(const preset of ['low','medium','high','ultra']){
      Object.assign(uiSettings,qualityPresets[preset],{adaptiveEffects:false});
      painter.render(world,new WorldPoint(-25,-35),0,204.25);
      states.push({preset,active:!painter.remaster.canvas.hidden,lost:painter.remaster.lost||false,
        triangles:painter.remaster.stats.triangles,error:painter.remaster.gl.getError()});
    }
    return states;
  });
  for(const state of result){assert.ok(state.active&&!state.lost&&state.triangles>1000,JSON.stringify(state));assert.equal(state.error,0);}
  await page.locator('#quickbar-toggle').click();
  assert.ok(await page.locator('#field-quickbar').isVisible());
  await page.locator('#quickbar-toggle').click();
  assert.equal(await page.locator('#field-quickbar').isVisible(),false);
  await page.locator('#nav-toggle').click();
  assert.ok(await page.locator('#hud-nav').isVisible());
  await page.locator('#nav-toggle').click();
  assert.equal(await page.locator('#hud-nav').isVisible(),false);
  assert.deepEqual(errors,[]);
  await context.close();
  console.log(JSON.stringify({forest:result,quickbar:true,menu:true,errors},null,2));
}).catch(error=>{console.error(error);process.exit(1)});
