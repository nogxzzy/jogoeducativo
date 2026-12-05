const assert=require('node:assert/strict');
const path=require('node:path');
const {withBrowser,start,root}=require('./browser.cjs');

// Set the optional argument to an isolated single-file build for before/after checks.
withBrowser(process.argv[2] || path.join(root,'dist/chronos.html'),async(open,errors)=>{
  const {page}=await open({},()=>localStorage.setItem('chronos.settings','{"muted":true,"renderer":"classic"}'));
  await start(page);
  const report=await page.evaluate(()=>{
    const npc=legacyResidents.find(n=>n.id==='mestre_elias');
    function travel(name,from,to,crystal=false,dt=.1) {
      world.invisibleIslandUnlocked=crystal;
      npc.pos.set(from.x,from.z);
      npc.navGoal=null;
      let dry=!world.isWaterAt(from.x,from.z),enteredWater=false,hitSolid=false,maxStep=0;
      const crossings=new Set();
      for(let i=0;i<2200&&Math.hypot(npc.pos.x-to.x,npc.pos.z-to.z)>.56;i++){
        const previous=npc.pos.clone();
        routeBudget=1;
        walkNPC(npc,to,dt);
        const dx=npc.pos.x-previous.x,dz=npc.pos.z-previous.z,length=Math.hypot(dx,dz);
        maxStep=Math.max(maxStep,length);
        const steps=Math.max(1,Math.ceil(length/.09));
        for(let j=1;j<=steps;j++){
          const x=previous.x+dx*j/steps,z=previous.z+dz*j/steps;
          if(world.isPointBlocked(x,z,.32))hitSolid=true;
          if(world.isWaterAt(x,z)){if(dry)enteredWater=true;}else dry=true;
          if(Math.abs(z-world.getRiverZ(x))<.45){
            if(world.isBridgeAt(x,z))crossings.add(bridgeCenters.find(b=>Math.abs(x-b)<3.35));
            if(world.isCrystalCrossing(x,z))crossings.add('cristal');
          }
        }
      }
      return {name,passableGoal:!world.isPointBlocked(to.x,to.z,.32)&&!world.isWaterAt(to.x,to.z),arrived:Math.hypot(npc.pos.x-to.x,npc.pos.z-to.z)<=.56,dry,enteredWater,
        hitSolid,maxStep,limit:dt*2.1,crossings:[...crossings]};
    }
    const p=(x,z)=>new WorldPoint(x,z), cases=[
      travel('Mestre Elias em serviço',npc.homeStop,npc.work),
      travel('Mestre Elias volta para casa',npc.work,npc.homeStop),
      travel('Margem do cais, fora do corredor de busca antigo',p(26,30),p(26,14),false,.55),
      travel('Ponte oeste',p(-62,world.getRiverZ(-62)+6),p(-62,world.getRiverZ(-62)-6)),
      travel('Ponte leste',p(68,world.getRiverZ(68)-6),p(68,world.getRiverZ(68)+4.7)),
      travel('Cristal fechado',p(52,29),p(52,13),false),
      travel('Cristal liberado',p(52,29),p(52,13),true),
      travel('Recuperação de posição antiga dentro do rio',p(26,world.getRiverZ(26)+1),p(26,14)),
    ];
    const fisher=legacyResidents.find(n=>n.id==='pescador_jonas');
    const bank=planRoute(fisher.homeStop,fisher.work).at(-1);
    const passableGoal=Boolean(bank && world.isWaterAt(fisher.work.x,fisher.work.z)
      && !world.isWaterAt(bank.x,bank.z) && !world.isPointBlocked(bank.x,bank.z,.32)
      && Math.hypot(bank.x-fisher.work.x,bank.z-fisher.work.z)<=3.5);
    fisher.pos.set(fisher.homeStop.x,fisher.homeStop.z);
    fisher.navGoal=null;
    let wet=false;
    for(let i=0;bank&&i<1200&&Math.hypot(fisher.pos.x-bank.x,fisher.pos.z-bank.z)>.56;i++){
      routeBudget=1;
      walkNPC(fisher,fisher.work,.1);
      wet ||= world.isWaterAt(fisher.pos.x,fisher.pos.z);
    }
    cases.push({name:'Local de pesca histórico de Jonas',passableGoal,
      arrived:Boolean(bank&&Math.hypot(fisher.pos.x-bank.x,fisher.pos.z-bank.z)<=.56),dry:!wet,
      enteredWater:wet,hitSolid:world.isPointBlocked(fisher.pos.x,fisher.pos.z,.32),bank});
    return cases;
  });
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(report,null,2));
  for(const result of report){
    assert.ok(result.passableGoal&&result.arrived&&result.dry&&!result.enteredWater&&!result.hitSolid,result.name);
    if(result.limit)assert.ok(result.maxStep<=result.limit+1e-6,result.name+' salto');
  }
  assert.ok(report[2].crossings.includes(0));
  assert.ok(report[3].crossings.includes(-62));
  assert.ok(report[4].crossings.includes(68));
  assert.ok(!report[5].crossings.includes('cristal')&&report[5].crossings.length>0);
  assert.ok(report[6].crossings.includes('cristal'));
}).catch(e=>{console.error(e);process.exitCode=1;});
