const {withBrowser,start,root}=require('./browser.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');

withBrowser(path.join(root,'dist','chronos.html'),async(open,errors)=>{
  const {page,context}=await open({viewport:{width:1200,height:760}},()=>{
    localStorage.setItem('chronos.settings',JSON.stringify({muted:true,flashes:false}));
  });
  await start(page);
  const result=await page.evaluate(()=>{
    const residents=npcs.filter(n=>n.genesis);
    const list=[...new Map(residents.map(n=>[n.social.district,n.social.origin])).values()];
    const problems=[];
    let steps=0,walked=0,gestures=0,saves=0;
    const routeCases={};
    for(const npc of residents) {
      const work=residentSchedule(npc,npc.startMinute+1,'Céu Limpo',false,false);
      const rest=residentSchedule(npc,npc.endMinute+1,'Céu Limpo',false,false);
      const home=residentSchedule(npc,npc.endMinute+95,'Céu Limpo',false,false);
      const rain=residentSchedule(npc,520,'Chuva Suave',false,false);
      const raid=residentSchedule(npc,520,'Chuva Suave',false,true);
      if([work,rest,home,rain,raid].join(',')!=='work,rest,home,shelter,safe') problems.push(npc.id+' agenda');
      if(npc.social.district==='praca' && residentSchedule(npc,700,'Céu Limpo',true,false)!=='festival') problems.push(npc.id+' festival');
    }
    // Exercise the live scheduler and geometry across time and zones with the same engine as gameplay.
    for(let cycle=0;cycle<24;cycle++) {
      const [x,z]=list[cycle%list.length];
      player.pos.set(x,z);
      syncPlayerPosition();
      for(const [minute,weather,festival] of [
        [485,'Céu Limpo',false],[755,'Céu Limpo',true],[1110,'Brisa do Vale',false],
        [1420,'Névoa Mística',false],[630,'Chuva Suave',false]
      ]) {
        worldClockMinutes=minute;
        weatherState=weather;
        for(let f=0;f<65;f++) {
          updateResidents(.05,festival,false);
          steps++;
          for(const npc of residentCandidates) {
            if(npc.sprite.state==='walk') walked++;
            if(npc.gesture>0) gestures++;
            if(!residentGround(npc.pos.x,npc.pos.z)) {
              problems.push(npc.id+' terreno');
              return {problems};
            }
            const current=routeCases[npc.activity]||0;
            routeCases[npc.activity]=current+1;
          }
        }
      }
      if(cycle%3===0 && saveGameProgress(true) && loadGameProgress(readValidSaveObject())) saves++;
    }
    const trace=buildSavePayload();
    return {problems,steps,walked,gestures,saves,routeCases,saveSize:JSON.stringify(trace).length};
  });
  console.log(JSON.stringify(result,null,2));
  assert.deepEqual(result.problems,[]);
  assert.ok(result.walked>1000);
  assert.ok(result.gestures>0);
  assert.equal(result.saves,8);
  assert.ok(result.routeCases.work && result.routeCases.rest && result.routeCases.home && result.routeCases.shelter && result.routeCases.festival);

  await page.setViewportSize({width:520,height:620});
  await page.evaluate(()=>{
    const npc=residentDirectory.get('resident-brasa-do-forno');
    player.pos.set(npc.pos.x,npc.pos.z+0.35);
    syncPlayerPosition();
    keys.KeyD=true;
    window.dispatchEvent(new Event('blur'));
  });
  await page.locator('#interact-prompt').getByText('Falar com Arven Brasa',{exact:true}).waitFor({state:'visible'});
  await page.keyboard.press('e');
  await page.keyboard.press('Tab');
  assert.ok(await page.evaluate(()=>document.getElementById('dialogue-box').contains(document.activeElement)));
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('dialog',{name:'Arven Brasa'}).isVisible(),false);
  await context.close();
  assert.deepEqual(errors,[]);
}).catch(error=>{console.error(error);process.exitCode=1;});
