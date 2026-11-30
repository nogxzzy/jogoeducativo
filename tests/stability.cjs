const {withBrowser,start,root} = require('./browser.cjs');
const assert = require('node:assert/strict');
const path = require('node:path');
const file = process.argv[2] || path.join(root,'stabilized.html');

withBrowser(file, async (open,errors) => {
  const {page,context} = await open();
  await start(page);
  const result = await page.evaluate(() => {
    const save = buildSavePayload();
    player.inventory = Array.from({length:25},()=>({id:'bronze_sword',qty:1,refine:0}));
    const money = player.zeny;
    openShop('market');
    document.querySelector('#shop-items-body button').click();
    const safePurchase = player.inventory.length === 25 && player.zeny === money;
    closeAllModals();
    addItemToInventory('iron_saber');
    const rewardSafe = rewardInbox.some(x => x.id === 'iron_saber');
    player.inventory[0].qty = 1;
    player.equipped.weapon = { id:'iron_saber',refine:8 };
    const safeSwap = commitInventorySwap(0, 'weapon') && player.inventory.some(x => x.id === 'iron_saber' && x.refine === 8);
    const previousMoney = player.zeny;
    const noEquippedSale = !sellShopItem(player.equipped.weapon,90) && player.zeny === previousMoney;
    player.inventory = [{id:'bronze_sword',qty:1,refine:4},{id:'bronze_sword',qty:1,refine:2}];
    loadGameProgress(buildSavePayload());
    const restoredEquipment = player.inventory.filter(s=>s.id==='bronze_sword');
    const retainedRefinement = restoredEquipment.length === 2 && restoredEquipment[0].refine === 4 && restoredEquipment[1].refine === 2;
    const retainedInbox = rewardInbox.some(x => x.id === 'iron_saber');
    const rejectsIncomplete = !validateSaveData({version:8,stats:{},inventory:[]});
    loadGameProgress(save);
    for(let i=0;i<3;i++){world.chests[i].opened=true;advanceQuestProgress('open_chest');}
    completeQuest('q23');
    const q24 = quests.find(q=>q.id==='q24');
    const priorLootCounts = q24.progress === 3;
    for(let i=3;i<6;i++){world.chests[i].opened=true;advanceQuestProgress('open_chest');}
    const q24Ready = q24.status === 'ready';
    const oldMoney = player.zeny;
    recordFestivalWin('cooking',170,140,'fest_pie');
    recordFestivalWin('cooking',170,140,'fest_pie');
    const onePrize = player.zeny - oldMoney === 140;
    const bothCraftsRetained = player.inventory.find(x=>x.id==='fest_pie')?.qty===2;
    player.zeny=0;
    const noFreePurchase = !buyShopItem('hp_pot',1) && player.zeny===0;
    runRegressionTestSuite();
    const summary = document.querySelector('#test-results-body').firstElementChild.textContent;
    return {safePurchase,rewardSafe,safeSwap,noEquippedSale,retainedRefinement,retainedInbox,rejectsIncomplete,priorLootCounts,q24Ready,onePrize,bothCraftsRetained,noFreePurchase,summary};
  });
  for(const [key,value] of Object.entries(result)) if(key!=='summary') assert.equal(value,true,key);
  assert.match(result.summary,/18 \/ 18/);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(result,null,2));
  await context.close();
}).catch(error=>{console.error(error);process.exitCode=1;});
