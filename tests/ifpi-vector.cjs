const assert=require('node:assert/strict');const {withBrowser,start}=require('./browser.cjs');
withBrowser(process.argv[2]||'dist/chronos.html',async(open,errors)=>{const {page,context}=await open();await start(page);const result=await page.evaluate(()=>{
 const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');
 paintOfficialIfpi(ctx,20,4,18);const normal=ctx.getImageData(20,4,18,25).data;
 ctx.clearRect(0,0,64,64);ctx.translate(64,0);ctx.scale(-1,1);paintOfficialIfpi(ctx,20,4,18,true);ctx.resetTransform();const mirrored=ctx.getImageData(26,4,18,25).data;
 let different=0,red=0,green=0;for(let i=0;i<normal.length;i+=4){if(normal[i]!==mirrored[i]||normal[i+1]!==mirrored[i+1]||normal[i+2]!==mirrored[i+2]||normal[i+3]!==mirrored[i+3])different++;if(normal[i]>150&&normal[i+1]<50)red++;if(normal[i+1]>100&&normal[i]<100)green++;}
 return {svg:officialIfpiSymbol.src.startsWith('data:image/svg+xml;base64,'),different,red,green,loaded:officialIfpiSymbol.complete};
 });assert.equal(result.svg,true);assert.equal(result.loaded,true);assert.equal(result.different,0);assert.ok(result.red>10&&result.green>40);assert.deepEqual(errors,[]);console.log(JSON.stringify(result));await context.close();}).catch(e=>{console.error(e);process.exitCode=1});
