const {withBrowser,start,root}=require('./browser.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const output=path.resolve(process.argv[2]||'combat-captures');
const prior=process.argv[3];
const frames=path.join(output,'frames');
fs.mkdirSync(frames,{recursive:true});
const init=()=>localStorage.setItem('chronos.settings',JSON.stringify({muted:true,camera:true,hitStop:false}));
const desktop={viewport:{width:1280,height:800},deviceScaleFactor:1};

async function visit(page,x,z){
  await page.evaluate(([x,z])=>{
    player.pos.set(x,z);syncPlayerPosition();setViewHeight(250);worldClockMinutes=960;
    document.getElementById('discovery-banner').style.display='none';
    document.getElementById('intro-guide').hidden=true;
    document.getElementById('toast-container').replaceChildren();
  },[x,z]);
}

async function capture(file,current){
  await withBrowser(file,async(open,errors)=>{
    const {page,context}=await open(desktop,init);
    const selection=page.locator('[data-outfit="'+(current?'duo':'bjorn')+'"]');
    await selection.click();
    if (current) await page.screenshot({path:path.join(output,'selecao.png')});
    await start(page);
    await visit(page,-2.1,-8.2);
    await page.evaluate(()=>{
      const foe=enemies.find(e=>e.id==='brak');
      foe.pos.set(-1.6,-10.3);
      foe.spawn.set(-1.6,-10.3);
    });
    if(current) {
      await page.evaluate(()=>{
        companionMode='manual';
        partyCompanion.pos.set(-4.8,-8.1);
        partyCompanion.facing=2.02;
      });
      await page.getByRole('button',{name:'Ficha e equipamentos de Agnes'}).click();
      await page.waitForTimeout(250);
      await page.screenshot({path:path.join(output,'equipe.png')});
      await page.keyboard.press('Escape');
    }
    await page.waitForFunction(()=>enemies.find(e=>e.id==='brak').state!=='IDLE');
    const aim=await page.evaluate(()=>{
      const target=enemies.find(e=>e.id==='brak');
      player.facing=Math.atan2(target.pos.x-player.pos.x,target.pos.z-player.pos.z);
      return target.hp;
    });
    await page.keyboard.press('j');
    if(current) {
      await page.waitForFunction(()=>player.action?.fired||enemies.find(e=>e.id==='brak').state==='DEAD',{},{timeout:1500}).catch(()=>{});
      await page.screenshot({path:path.join(output,'depois.png')});
      await page.evaluate(()=>{
        const target=enemies.find(e=>e.id==='brak');
        target.hp=target.maxHp;target.state='IDLE';target.cast.move=null;
        target.pos.set(-1.6,-10.3);
        player.skillCooldown=player.attackCooldown=0;
        player.action=null;
        partyCompanion.sp=30;partyCompanion.cooldown=0;
        document.getElementById('toast-container').replaceChildren();
        touchCombat();
        // Freeze the live simulation clock and sample the normal events at a fixed interval for the clip.
        window.originalCombatTick=updateSimulation;
        updateSimulation=()=>{};
      });
      const before=await page.evaluate(()=>commandCompanion('arrow')&&performPlayerAttack());
      assert.ok(before);
      for(let i=0;i<24;i++){
        await page.evaluate(()=>{
          const dt=.035;
          stepCombatAction(player,dt);
          stepCombatAction(partyCompanion,dt);
          stepProjectiles(dt);
          ageBattleArt(dt);
          updateFeedback(dt);
        });
        await page.screenshot({path:path.join(frames,String(i).padStart(3,'0')+'.png')});
        if(i===6) await page.screenshot({path:path.join(output,'quadro-golpe.png')});
        if(i===10) await page.screenshot({path:path.join(output,'quadro-flecha.png')});
      }
      await page.evaluate(()=>{updateSimulation=window.originalCombatTick;});
      await visit(page,25.6,27.5);
      await page.screenshot({path:path.join(output,'exploracao.png')});
    } else await page.screenshot({path:path.join(output,'antes.png')});
    assert.ok(aim>0);
    assert.deepEqual(errors,[]);
    await context.close();
  });
}
(async()=>{
  if(prior) await capture(path.resolve(prior),false);
  await capture(path.join(root,'dist/chronos.html'),true);
})().catch(error=>{console.error(error);process.exitCode=1;});
