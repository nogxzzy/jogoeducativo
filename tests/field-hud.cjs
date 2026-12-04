const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {withBrowser, start, root} = require('./browser.cjs');

const viewports = [
  {width:1280,height:800}, {width:390,height:844},
  {width:320,height:620}, {width:844,height:390}
];
const panels = ['#status-hud','#duo-hud','#ally-hud','#minimap-box','#quest-tracker',
  '#bottom-hud','#intro-guide','#interact-prompt','#mobile-controls button'];
const file = process.argv[2] || path.join(root,'dist/chronos.html');
const output = process.argv[3];
const baseline = process.argv.includes('--before');
if (output) fs.mkdirSync(output,{recursive:true});

async function coverage(page) {
  return page.evaluate(selectors => {
    const rectangles = [...document.querySelectorAll(selectors.join(','))].flatMap(node => {
      const box = node.getBoundingClientRect();
      if (!box.width || !box.height || getComputedStyle(node).visibility==='hidden') return [];
      return [{element:node.id || node.getAttribute('aria-label'),left:Math.max(0,box.left),right:Math.min(innerWidth,box.right),
        top:Math.max(0,box.top),bottom:Math.min(innerHeight,box.bottom)}];
    });
    // Count the union of painted panels and individual touch buttons, clipped to the viewport.
    const edges=[...new Set(rectangles.flatMap(r=>[r.left,r.right]))].sort((a,b)=>a-b);
    let area=0;
    for (let i=1;i<edges.length;i++) {
      const x=edges[i-1], width=edges[i]-x;
      const spans=rectangles.filter(r=>r.left<=x && r.right>x).sort((a,b)=>a.top-b.top);
      let bottom=0;
      for(const r of spans) {
        area+=width*Math.max(0,r.bottom-Math.max(r.top,bottom));
        bottom=Math.max(bottom,r.bottom);
      }
    }
    return {viewport:[innerWidth,innerHeight],pixels:Math.round(area),percent:+(100*area/(innerWidth*innerHeight)).toFixed(2),rectangles};
  },panels);
}

async function assertInside(page,selector) {
  const box=await page.locator(selector).boundingBox(),size=page.viewportSize();
  assert.ok(box && box.x>=-0.5 && box.y>=-0.5 && box.x+box.width<=size.width+0.5 && box.y+box.height<=size.height+0.5,selector+' '+JSON.stringify(box));
}

async function inspectField(page,touch) {
  const act=el=>touch?el.tap():el.click();
  const menu=page.locator('#nav-toggle'),quick=page.locator('#quickbar-toggle');
  await act(quick);
  await assertInside(page,'#field-quickbar');
  assert.equal(await page.locator('#field-quickbar .hot-slot:visible').count(),7);
  await act(menu);
  assert.equal(await quick.getAttribute('aria-expanded'),'false');
  await assertInside(page,'#hud-nav');
  await act(page.getByRole('button',{name:'Talentos',exact:true}));
  await page.locator('#career-modal').waitFor({state:'visible'});
  await page.keyboard.press('Escape');
  assert.equal(await menu.evaluate(n=>document.activeElement===n),true);
  await act(menu);
  await page.keyboard.press('Escape');
  assert.equal(await menu.getAttribute('aria-expanded'),'false');
  assert.equal(await page.locator('#pause-modal').isVisible(),false);
  await page.locator('.hero-summary').focus();
  await page.keyboard.press('Space');
  assert.ok(await page.locator('#hud-title-badge').isVisible());
  assert.ok((await page.locator('#hud-zeny').textContent()).includes('Zeny'));
  await page.keyboard.press('Enter');
  await act(page.locator('.duo-details summary'));
  assert.ok(await page.locator('#duo-health').isVisible());
  assert.ok(Number(await page.locator('#duo-health').getAttribute('aria-valuemax'))>0);
  await act(page.locator('.duo-details summary'));
  await act(page.locator('.field-location summary'));
  assert.ok(await page.locator('#world-clock-hud').isVisible());
  await act(page.locator('#quest-tracker summary'));
  assert.ok(await page.locator('#tracker-desc').isVisible());
  await act(page.locator('#quest-tracker summary'));
  await act(page.locator('.field-location summary'));
  await act(page.getByRole('button',{name:'Abrir mapa de Chronos'}));
  await page.locator('#map-modal').waitFor({state:'visible'});
  await page.keyboard.press('Escape');
  await page.keyboard.press('i');
  await page.locator('#inventory-modal').waitFor({state:'visible'});
  await page.keyboard.press('i');
  if (touch) {
    for (const selector of ['#duo-ward','.field-sheet','#nav-toggle','#quickbar-toggle','#mobile-controls [aria-label="Atacar"]']) {
      const box=await page.locator(selector).boundingBox();
      assert.ok(box.width>=44 && box.height>=44,selector+' '+JSON.stringify(box));
    }
    await act(page.locator('#duo-ward'));
    await page.waitForFunction(()=>teamGuard>0);
  }
  await page.evaluate(()=>{spectralAlly.active=true;updateHUD();});
  const team=await page.locator('#duo-hud').boundingBox(), ally=await page.locator('#ally-hud').boundingBox();
  assert.ok(ally && ally.y>=team.y+team.height && ally.y-team.y-team.height<=8,'separação do aliado espectral');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'rolagem horizontal');
}

withBrowser(file, async(open,errors)=>{
  const results=[];
  for (const viewport of viewports) {
    const touch=viewport.width<1000;
    const {page,context}=await open({viewport,isMobile:touch,hasTouch:touch},()=>{
      localStorage.setItem('chronos.settings',JSON.stringify({renderer:'webgl',muted:true,adaptiveEffects:false}));
    });
    await page.locator('[data-outfit=duo]').click();
    await start(page);
    await page.evaluate(()=>{
      const elder=npcs.find(n=>n.id==='elder');
      player.pos.set(elder.pos.x,elder.pos.z+2.1);
      syncPlayerPosition();
    });
    await page.locator('#interact-prompt').waitFor({state:'visible'});
    await page.locator('#intro-echo-button').waitFor({state:'visible'});
    await page.evaluate(()=>document.fonts.ready);
    const result=await coverage(page);
    result.renderer=await page.evaluate(()=>painter.remaster?.canvas && !painter.remaster.canvas.hidden?'webgl':'canvas');
    if(process.env.CHRONOS_WEBGL==='1') assert.equal(result.renderer,'webgl');
    results.push(result);
    if(output) await page.screenshot({path:path.join(output,'hud-'+viewport.width+'.jpg'),type:'jpeg',quality:84});
    if(!baseline) {
      await inspectField(page,touch);
      if(viewport.width===320) {
        await page.evaluate(()=>{uiSettings.size=120;applySettings();});
        await page.locator('#nav-toggle').tap();
        await page.setViewportSize({width:700,height:360});
        await assertInside(page,'#hud-nav');
        await page.locator('#hud-nav').getByRole('button',{name:'Configurações'}).tap();
        assert.ok(await page.locator('#pause-modal').isVisible());
      }
    }
    await context.close();
  }
  assert.deepEqual(errors,[]);
  if(output) fs.writeFileSync(path.join(output,'hud.json'),JSON.stringify(results,null,2)+'\n');
  console.log(JSON.stringify({coverage:results.map(({viewport,pixels,percent})=>({viewport,pixels,percent})),interactions:!baseline,errors},null,2));
}).catch(error=>{console.error(error);process.exitCode=1;});
