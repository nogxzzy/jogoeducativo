const assert=require('node:assert/strict');
const path=require('node:path');
const {withBrowser,start,root}=require('./browser.cjs');
const {combat}=require('./combat-evolution.cjs');
(async()=>withBrowser(process.env.COMBAT_BOOK||path.join(root,'dist/chronos.html'),async(open,errors)=>{
for(let seed=1;seed<=12;seed++){
 const setup="localStorage.setItem('chronos.settings',JSON.stringify({muted:true,camera:false}));let diagnosticSeed="+seed+";Math.random=()=>{diagnosticSeed=(Math.imul(diagnosticSeed,1664525)+1013904223)>>>0;return diagnosticSeed/4294967296};";
 const {page,context}=await open({},setup);await page.locator('[data-outfit="duo"]').click();await start(page);
 await page.getByRole('button',{name:'Ficha e equipamentos de Agnes'}).click();await page.getByLabel('Assistência').selectOption('manual');await page.getByLabel('Arco de Agnes').selectOption({label:'Arco Longo dos Patrulheiros'});await page.getByRole('button',{name:'Equipar',exact:true}).first().click();await page.keyboard.press('Escape');
 try{const result=await combat(page);console.log(JSON.stringify({seed,ok:true}));}catch(e){console.log(JSON.stringify({seed,ok:false,error:e.message}));throw e;}finally{await context.close();}
}
assert.deepEqual(errors,[]);
}))().catch(e=>{console.error(e);process.exitCode=1});
