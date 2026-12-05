const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {withBrowser,start,root}=require('./browser.cjs');
const file=process.argv[2]||path.join(root,'dist/chronos.html');
const out=process.argv[3];
withBrowser(file,async(open,errors)=>{
  const {page}=await open({viewport:{width:1100,height:760}},()=>{
    localStorage.setItem('chronos.settings',JSON.stringify({renderer:'classic',muted:true}));
  });
  await start(page);
  await page.keyboard.press('i');
  await page.evaluate(()=>{keys.KeyD=true;playerMotion.vx=4;});
  await page.getByRole('button',{name:'Inspecionar traje',exact:true}).click();
  assert.ok(await page.evaluate(()=>!keys.KeyD&&playerMotion.vx===0),'held input remains in wardrobe');
  const panel=page.locator('#human-wardrobe');
  assert.equal(await panel.isVisible(),true);
  assert.equal(await page.evaluate(()=>isWorldInputBlocked()),true);
  await page.waitForFunction(()=>!document.querySelector('#human-wardrobe figcaption').textContent.includes('Carregando'));
  await page.waitForFunction(()=>document.querySelector('#human-wardrobe select[name=direction]').options.length===8);
  assert.equal(await panel.locator('select[name=direction] option').count(),8);
  if(out)fs.mkdirSync(out,{recursive:true});
  for(const hero of ['bjorn','agnes']){
    await panel.locator('select[name=actor]').selectOption(hero);
    await page.waitForFunction(()=>!document.querySelector('#human-wardrobe figcaption').textContent.includes('Carregando'));
    for(const dir of ['0','1','2','3','4','5','6','7']){
      await panel.locator('select[name=direction]').selectOption(dir);
      assert.ok(await panel.locator('canvas').evaluate(canvas=>{
        const ctx=canvas.getContext('2d');
        return ctx.getImageData(0,0,canvas.width,canvas.height).data.some((v,i)=>i%4===3&&v>200);
      }));
    }
    await panel.locator('select[name=motion]').selectOption('stride');
    await panel.getByRole('button',{name:'Animar',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('#human-wardrobe button[aria-pressed=true]'));
    if(out)await page.screenshot({path:path.join(out,hero+'.jpg')});
    await panel.getByRole('button',{name:'Pausar',exact:true}).click();
  }
  await panel.locator('select[name=actor]').selectOption('elder');
  await page.waitForFunction(()=>!document.querySelector('#human-wardrobe figcaption').textContent.includes('Carregando'));
  assert.equal(await panel.locator('select[name=direction]').locator('option').count(),4);
  assert.equal(await panel.locator('select[name=motion]').isVisible(),false);
  if(out)await page.screenshot({path:path.join(out,'aldric.jpg')});
  for(const width of [390,320]){
    await page.setViewportSize({width,height:844});
    assert.ok(await panel.evaluate(node=>{
      const box=node.getBoundingClientRect();
      return box.left>=0&&box.right<=innerWidth&&node.clientWidth>=node.scrollWidth-2;
    }),'inspection panel overflows phone');
  }
  await page.keyboard.press('Escape');
  assert.equal(await panel.isVisible(),false);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({heroes:2,directions:8,npcViews:4,animation:true,blocksWorld:true,errors}));
}).catch(e=>{console.error(e);process.exitCode=1;});
