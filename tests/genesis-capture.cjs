const {withBrowser,start,root}=require('./browser.cjs');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const out=path.resolve(process.argv[2]||'dist');
fs.mkdirSync(out,{recursive:true});
const scenes=[
  ['praca','resident-flor-de-fita',0,49,550],
  ['porto','resident-vela-apertada',27,31,650],
  ['bosque','resident-sapato-de-musgo',-20,-33,790],
  ['montanhas','resident-capuz-de-geada',-74,-104,905]
];
async function shots(file,current) {
  await withBrowser(file,async(open,errors)=>{
    const {page,context}=await open({viewport:{width:1280,height:800}},()=>{
      localStorage.setItem('chronos.settings',JSON.stringify({muted:true,flashes:false}));
    });
    await start(page);
    for(const [name,id,x,z,hour] of current?scenes:scenes.slice(0,2)) {
      await page.evaluate(({x,z,hour})=>{
        introHidden=true;
        for(const id of ['toast-container','discovery-banner','intro-guide']) document.getElementById(id).style.display='none';
        worldClockMinutes=hour;
        weatherState='Céu Limpo';
        weatherTimer=0;
        setViewHeight(360);
        player.pos.set(x,z);
        syncPlayerPosition();
      },{x,z,hour});
      await page.waitForTimeout(450);
      await page.screenshot({path:path.join(out,name+(current?'':'-anterior')+'.png'),animations:'disabled'});
      if(current && name==='porto') {
        await page.evaluate(id=>{
          const npc=residentDirectory.get(id);
          player.pos.set(npc.pos.x,npc.pos.z+0.45);
          syncPlayerPosition();
        },id);
        const name=await page.evaluate(id=>residentDirectory.get(id).name,id);
        await page.locator('#interact-prompt').getByText('Falar com '+name,{exact:true}).waitFor();
        await page.keyboard.press('e');
        await page.getByRole('dialog',{name}).waitFor();
        await page.getByRole('button',{name:'Conversar',exact:true}).click();
        await page.screenshot({path:path.join(out,'conversa.png'),animations:'disabled'});
        await page.keyboard.press('Escape');
      }
    }
    if(current) {
      const data=await page.evaluate(()=>npcs.map(npc=>({
        id:npc.id,name:npc.name,role:npc.role,region:npc.social.region,
        site:npc.social.site,traits:residentMoods[npc.social.mood].traits,
        legacy:!npc.genesis,subject:npc.social.subject,quote:npc.social.quote,
        schedule:npc.genesis?[npc.startMinute,npc.endMinute]:null,
        skin:npc.social.skin?.slice(0,3)||[],count:Object.keys(npc.social.lines).length,
        ...npc.genesis&&{zone:npc.social.district},
        atlas:npc.sprite.castFrame,home:[+npc.homeStop.x.toFixed(1),+npc.homeStop.z.toFixed(1)]
      })));
      fs.writeFileSync(path.join(out,'cast.json'),JSON.stringify(data,null,2)+'\n');
    }
    assert.deepEqual(errors,[]);
    await context.close();
  });
}
(async()=>{
  await shots(path.join(root,'backup','personagens-v41.html'),false);
  await shots(path.join(root,'dist','chronos.html'),true);
})().catch(error=>{console.error(error);process.exitCode=1;});
