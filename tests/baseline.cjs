const {withBrowser,start,benchmark,root} = require('./browser.cjs');
const assert = require('node:assert/strict');
const path = require('node:path');
withBrowser(path.join(root,'backup','chronos_pixel_2d.html'), async (open,errors) => {
  const {page,context} = await open();
  await start(page);
  const metrics = await benchmark(page);
  const diagnosis = await page.evaluate(() => {
    runRegressionTestSuite();
    const testResult = document.querySelector('#test-results-body').firstElementChild.textContent;
    closeAllModals();
    const save = buildSavePayload();
    player.inventory = Array.from({length:25},()=>({id:'bronze_sword',qty:1,refine:0}));
    let money = player.zeny;
    openShop('market');
    document.querySelector('#shop-items-body button').click();
    const lostPurchase = player.inventory.length === 25 && player.zeny < money;
    closeAllModals();
    player.inventory = [{id:'bronze_sword',qty:1,refine:4},{id:'bronze_sword',qty:1,refine:2}];
    loadGameProgress(buildSavePayload());
    const lostRefinement = player.inventory.length === 1 && !player.inventory[0].refine;
    const incompleteAccepted = validateSaveData({version:8,stats:{},inventory:[]});
    loadGameProgress(save);
    const q23 = quests.find(q=>q.id==='q23'), q24 = quests.find(q=>q.id==='q24');
    for(let i=0;i<3;i++){world.chests[i].opened = true;advanceQuestProgress('open_chest');}
    completeQuest(q23.id);
    const unreachableChestQuest = q24.progress === 0 && world.chests.filter(c=>!c.opened).length < q24.required;
    money = player.zeny;
    recordFestivalWin('cooking',170,140,'fest_pie');
    recordFestivalWin('cooking',170,140,'fest_pie');
    return {testResult,lostPurchase,lostRefinement,incompleteAccepted,unreachableChestQuest,repeatPrize:player.zeny-money===280};
  });
  assert.match(diagnosis.testResult,/18 \/ 18/);
  assert.ok(Object.entries(diagnosis).slice(1).every(([,v])=>v));
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({diagnosis,metrics},null,2));
  await context.close();
}).catch(error=>{console.error(error);process.exitCode=1;});
