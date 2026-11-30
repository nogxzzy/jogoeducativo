const {withBrowser,start,root}=require('./browser.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');

withBrowser(path.join(root,'dist','chronos.html'),async(open,errors)=>{
  const {page,context}=await open({},()=>{
    localStorage.setItem('chronos.settings',JSON.stringify({muted:true}));
  });
  await start(page);
  await page.waitForFunction(()=>landscapeReady());
  const result=await page.evaluate(()=>{
    painter.render=(()=>{const run=painter.render.bind(painter);window.vibrantRender=run;return ()=>{};})();
    updateSimulation=()=>{};
    const center=new WorldPoint(-19,-29);
    player.pos.set(-18.5,-30);
    syncPlayerPosition();
    const keys=Object.entries(landscapeCells);
    const inside=keys.every(([,r])=>r[0]>=0 && r[1]>=0 && r[0]+r[2]<=landscapeAtlas.naturalWidth && r[1]+r[3]<=landscapeAtlas.naturalHeight);
    const overlap=keys.some(([,a],i)=>keys.slice(i+1).some(([,b])=>a[0]<b[0]+b[2] && b[0]<a[0]+a[2] && a[1]<b[1]+b[3] && b[1]<a[1]+a[3]));
    const towns=landmarks.every(target=>nearestPassable(target.x,target.z,.42));
    const delivery=[...historicalSites,...activitySites].every(target=>nearestPassable(target.x,target.z,.42));
    const routes=chapterRoutes.water.map(route=>route.id).join(',');
    const swimming=world.isWaterAt(35,48) && !world.isWaterAt(23,48) && !world.isWaterAt(46,48);
    const lakePassable=!world.isPointBlocked(27,48,.42);
    const shore=Array.from({length:41},(_,i)=>25+i*.5).every(x=>
      Array.from({length:37},(_,i)=>39+i*.5).every(z=>{
        const water=world.isWaterAt(x,z);
        const visual=groundAt(world,x,z,0);
        return water===(visual==='water'||visual==='shallow');
      })
    );
    const frame=(t)=>{
      window.vibrantRender(world,center,currentSeasonIdx,t);
      return painter.canvas.toDataURL();
    };
    worldClockMinutes=600;
    for(let i=0;i<180;i++) updateAtmosphere(1/60,'Céu Limpo');
    uiSettings.environment=true;
    uiSettings.particles=2;
    const motion=frame(4)!==frame(6.5);
    // Test the ambient layer independently of character animation, weather and interaction markers.
    const motionOnly=t=>{
      const ctx=painter.ctx;
      ctx.clearRect(0,0,painter.width,painter.height);
      paintFlyingLife(painter,t,false);
      return painter.canvas.toDataURL();
    };
    const changed=motionOnly(4)!==motionOnly(6.5);
    uiSettings.environment=false;
    const paused=motionOnly(4)===motionOnly(6.5);
    return {number:keys.length,inside,overlap,towns,delivery,routes,swimming,lakePassable,shore,motion,changed,paused};
  });
  assert.ok(result.number>=25,JSON.stringify(result));
  assert.equal(result.routes,'repair,record,mediate');
  assert.equal(result.overlap,false);
  for(const name of ['inside','towns','delivery','swimming','lakePassable','shore','motion','changed','paused']){
    assert.equal(result[name],true,name+': '+JSON.stringify(result));
  }
  await context.close();

  const fallback=await open({},()=>{
    const setter=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
    Object.defineProperty(HTMLImageElement.prototype,'src',{
      configurable:true,
      set(url){setter.set.call(this,String(url).startsWith('data:image/png')?'data:image/png;base64,bad':url);},
      get:setter.get
    });
  });
  await start(fallback.page);
  await fallback.page.waitForFunction(()=>SafeGuard.logs.some(e=>e.msg.includes('Atlas do cenário indisponível')));
  assert.equal(await fallback.page.evaluate(()=>!landscapeReady() && gameRunning && painter.frame>0),true);
  await fallback.context.close();
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(result,null,2));
  console.log('Fallback confirmado com atlas indisponível.');
}).catch(error=>{console.error(error);process.exitCode=1;});
