const assert=require('node:assert/strict');const {withBrowser,start}=require('./browser.cjs');
withBrowser(process.argv[2]||'dist/chronos.html',async(open,errors)=>{const {page,context}=await open({viewport:{width:320,height:640},isMobile:true,hasTouch:true});await start(page);
await page.evaluate(()=>startChronosBenchmark({durationMs:10000,warmupMs:0,live:true}));const box=await page.locator('#chronos-benchmark').boundingBox();
console.log(JSON.stringify({viewport:[320,640],box}));assert.equal(box,null,'A medição durante exploração deve manter a área do jogo livre.');
await page.evaluate(()=>toggleModal('pause-modal'));
await page.getByRole('button',{name:'Parar medição',exact:true}).tap();assert.equal(await page.evaluate(()=>chronosBenchmark),null);assert.deepEqual(errors,[]);await context.close();}).catch(e=>{console.error(e);process.exitCode=1});
