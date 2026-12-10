const assert=require('node:assert/strict');
const path=require('node:path');
const {withBrowser,start,root}=require('./browser.cjs');
withBrowser(process.argv[2]||path.join(root,'dist/chronos.html'),async(open,errors)=>{
  const {page}=await open({},()=>localStorage.setItem('chronos.settings',JSON.stringify({renderer:'classic',muted:true})));
  await start(page);
  const runs=await page.evaluate(()=>{
    let origin;
    for(let z=75;z<145&&!origin;z+=5)for(let x=-110;x<110&&!origin;x+=5){
      let clear=true;
      for(let n=0;n<=100;n++){
        const xx=x+n*.12;
        if(world.isPointBlocked(xx,z,.6)||world.isWaterAt(xx,z))clear=false;
      }
      if(clear)origin={x,z};
    }
    if(!origin)throw Error('Nenhum trecho aberto encontrado para o ensaio.');
    const rows=[];
    for(const hz of [30,60,90,120,144,165,240]){
      player.pos.set(origin.x,origin.z);
      Object.assign(playerMotion,{vx:0,vz:0,x:origin.x,z:origin.z});
      for(const code of Object.keys(keys))keys[code]=false;
      keys.KeyD=true;
      const first=[];
      for(let n=0;n<hz;n++){
        const before=player.pos.x;
        updateSimulation(1/hz);
        if(n<4)first.push((player.pos.x-before)*hz);
      }
      const held=player.pos.x;
      keys.KeyD=false;
      for(let n=0;n<hz/2;n++)updateSimulation(1/hz);
      rows.push({hz,held:held-origin.x,settled:player.pos.x-origin.x,stop:player.pos.x-held,first});
    }
    return rows;
  });
  const held=runs.map(r=>r.held),settled=runs.map(r=>r.settled);
  assert.ok(Math.max(...held)-Math.min(...held)<.015,JSON.stringify(runs));
  assert.ok(Math.max(...settled)-Math.min(...settled)<.015,JSON.stringify(runs));
  for(const r of runs){
    assert.ok(r.stop>0&&r.stop<.5,JSON.stringify(r));
    assert.ok(r.first[0]<r.first[3],JSON.stringify(r));
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({runs,errors},null,2));
}).catch(e=>{console.error(e);process.exitCode=1});
