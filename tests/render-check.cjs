const {withBrowser,start,root}=require('./browser.cjs');
const path=require('node:path');
const assert=require('node:assert/strict');
withBrowser(path.join(root,'dist','chronos.html'),async(open,errors)=>{
  const {page,context}=await open();
  await page.screenshot({path:path.join(root,'dist','review-title.png')});
  await start(page);
  const frame=await page.evaluate(()=>{
    const reads=14000;
    const samples=[];
    for(let n=0;n<reads;n++) samples.push([
      (seededPixel(n,80)%32000)/100-160,
      (seededPixel(n,88)%32000)/100-160
    ]);
    const measure=(run)=>{
      let blocked=0;const time=performance.now();
      for(const [x,z] of samples) if(run(x,z)) blocked++;
      return {ms:+(performance.now()-time).toFixed(2),blocked};
    };
    measure((x,z)=>world.isPointBlocked(x,z,0.42));
    const index=measure((x,z)=>world.isPointBlocked(x,z,0.42));
    const linear=measure((x,z)=>frontierBlocked(x,z,0.42)||
      world.colliders.some(c=>c.active&&(c.x-x)**2+(c.z-z)**2<(0.42+c.radius)**2));
    return {samples:reads,index,linear};
  });
  assert.equal(frame.index.blocked,frame.linear.blocked);
  await page.locator('#toast-container .toast-msg').first().waitFor({state:'detached',timeout:6500});
  await page.screenshot({path:path.join(root,'dist','review-world.png')});
  await page.keyboard.press('q');
  await page.getByRole('button',{name:'Crônicas',exact:true}).click();
  await page.screenshot({path:path.join(root,'dist','review-journal.png')});
  await context.close();
  const mobile=await open({viewport:{width:360,height:760},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  await start(mobile.page);
  await mobile.page.screenshot({path:path.join(root,'dist','review-mobile.png')});
  await mobile.page.getByRole('button',{name:'Menu',exact:true}).tap();
  await mobile.page.getByRole('button',{name:'Talentos',exact:true}).tap();
  await mobile.page.screenshot({path:path.join(root,'dist','review-talents-mobile.png')});
  await mobile.context.close();
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(frame,null,2));
}).catch(error=>{console.error(error);process.exitCode=1;});
