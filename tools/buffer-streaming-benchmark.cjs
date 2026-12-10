const fs=require('node:fs');
const {createHash}=require('node:crypto');
const os=require('node:os');
const path=require('node:path');
const {withBrowser,start,root}=require('../tests/browser.cjs');

const output=process.argv[2]||path.join(root,'test-results/studio-benchmark.json');
const book=process.argv[3]||path.join(root,'dist/chronos.html');
const seconds=20;
const repeats=4;
const width=Number(process.env.STUDIO_WIDTH||1280);
const height=Number(process.env.STUDIO_HEIGHT||720);
const presetNames=['high'];
if(![seconds,repeats,width,height].every(Number.isInteger)||seconds<5||repeats<1||width<320||height<320||
   presetNames.some(preset=>!['low','medium','high','ultra','performance120','competitive','economy'].includes(preset))){
  throw new Error('Configuração de benchmark inválida.');
}
process.env.CHRONOS_WEBGL=process.env.STUDIO_GPU==='native'?'native':'1';

async function measure(page,preset,streaming){
  return page.evaluate(async({preset,seconds,streaming,originalContact,originalBillboard})=>{
    Object.assign(uiSettings,qualityPresets[preset],{adaptiveEffects:false});
    applySettings();
    const scene=painter.remaster,glUpload=scene.gl;
    scene.modernContact??=scene.drawContactShadows;scene.modernBillboard??=scene.billboardPass;
    scene.oldContact??=(new Function('return class{'+originalContact+'}'))().prototype.drawContactShadows;
    scene.oldBillboard??=(new Function('return class{'+originalBillboard+'}'))().prototype.billboardPass;
    scene.drawContactShadows=streaming?scene.modernContact:scene.oldContact;
    scene.billboardPass=streaming?scene.modernBillboard:scene.oldBillboard;
    if(streaming){
      glUpload.bindBuffer(glUpload.ARRAY_BUFFER,scene.spritesBuffer);glUpload.bufferData(glUpload.ARRAY_BUFFER,scene.spriteVertices.byteLength,glUpload.DYNAMIC_DRAW);
      if(scene.contactVertices.length){glUpload.bindBuffer(glUpload.ARRAY_BUFFER,scene.contactBuffer);glUpload.bufferData(glUpload.ARRAY_BUFFER,scene.contactVertices.byteLength,glUpload.DYNAMIC_DRAW);}
    }
    const gl=painter.remaster.gl;
    const timer=gl.getExtension('EXT_disjoint_timer_query_webgl2');
    const checks=gl.getExtension('WEBGL_debug_renderer_info');
    const itinerary=[
      {id:'centro',a:[-4,50],b:[4,53],hour:10,weather:'Limpo'},
      {id:'cais',a:[23,27],b:[29,27],hour:16.7,weather:'Limpo'},
      {id:'bosque',a:[-21,-38],b:[-22,-30],hour:8,weather:'Névoa Mística'},
      {id:'residencias',a:[-26,47],b:[-23,46],hour:20.4,weather:'Limpo'}
    ];
    const frames=[],refresh=[],memory=[];
    let previousFrame,previousRefresh,nextMemory=0,epoch=performance.now(),gpuDisjoint=false;
    const duration=seconds*1000,warmup=8000;
    const original=painter.render;
    let current=null,warm=true;
    const queries=[];
    const hardware={browser:navigator.userAgent,renderer:checks?gl.getParameter(checks.UNMASKED_RENDERER_WEBGL):null,
      css:[innerWidth,innerHeight],dpr:devicePixelRatio,cores:navigator.hardwareConcurrency,gpuTimer:!!timer,antialias:gl.getContextAttributes().antialias,
      framebufferSamples:gl.getParameter(gl.SAMPLES),maxTextureSize:gl.getParameter(gl.MAX_TEXTURE_SIZE)};
    function consumeQueries(){
      gpuDisjoint||=!!gl.getParameter(timer.GPU_DISJOINT_EXT);
      while(queries.length&&gl.getQueryParameter(queries[0].query,gl.QUERY_RESULT_AVAILABLE)){
        const {query,row}=queries.shift();
        row.gpu=gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6;
        gl.deleteQuery(query);
      }
    }
    painter.render=function(world,center,season,time){
      const frame=performance.now();
      const t=Math.min(Math.max((frame-epoch)/(warm?warmup:duration),0),.999999)*itinerary.length;
      const segment=itinerary[Math.floor(t)],fraction=t%1;
      const at=new WorldPoint(segment.a[0]+(segment.b[0]-segment.a[0])*fraction,
        segment.a[1]+(segment.b[1]-segment.a[1])*fraction);
      player.pos.set(at.x,at.z);
      partyCompanion.pos.set(at.x+1.05,at.z+.2);
      cameraFocus.x=at.x;
      cameraFocus.z=at.z;
      const transition=current!==segment.id;
      if(transition){
        worldClockMinutes=segment.hour*60;
        weatherState=segment.weather;
        updateRegion();
        updateAtmosphere(2,weatherState);
        current=segment.id;
      }
      const row={scene:segment.id,transition,dt:previousFrame===undefined?null:frame-previousFrame};
      const cpuStart=performance.now();
      let query;
      if(timer&&!warm){
        consumeQueries();
        if(queries.length<8){
          query=gl.createQuery();
          gl.beginQuery(timer.TIME_ELAPSED_EXT,query);
        }
      }
      original.call(this,world,cameraFocus,season,time);
      if(query){
        gl.endQuery(timer.TIME_ELAPSED_EXT);
        queries.push({query,row});
      }
      if(!warm){
        row.cpu=performance.now()-cpuStart;
        const {stats,canvas}=painter.remaster;
        Object.assign(row,{calls:stats.drawCalls,triangles:stats.triangles,pixels:[canvas.width,canvas.height]});
        frames.push(row);
        if(frame>=nextMemory){
          memory.push({ms:frame-epoch,heapMiB:performance.memory?.usedJSHeapSize/2**20||null});
          nextMemory=frame+2000;
        }
      }
      previousFrame=frame;
    };
    await new Promise(resolve=>setTimeout(resolve,warmup));
    warm=false;
    current=null;
    previousFrame=undefined;
    epoch=performance.now();
    let callback;
    const rate=now=>{
      if(previousRefresh!==undefined)refresh.push(now-previousRefresh);
      previousRefresh=now;
      callback=requestAnimationFrame(rate);
    };
    callback=requestAnimationFrame(rate);
    await new Promise(resolve=>setTimeout(resolve,duration));
    const elapsed=performance.now()-epoch;
    cancelAnimationFrame(callback);
    painter.render=original;
    if(timer){
      consumeQueries();
      for(const {query} of queries)gl.deleteQuery(query);
    }
    const quantile=(values,q)=>{
      const ordered=[...values].sort((a,b)=>a-b);
      return ordered.length?ordered[Math.max(0,Math.ceil(ordered.length*q)-1)]:null;
    };
    const average=values=>values.length?values.reduce((a,b)=>a+b,0)/values.length:null;
    const summarize=rows=>{
      const intervals=rows.map(row=>row.dt).filter(Number.isFinite);
      const worst=[...intervals].sort((a,b)=>b-a).slice(0,Math.ceil(intervals.length*.01));
      const low=average(worst);
      return {frames:rows.length,fpsFromIntervals:intervals.length?1000/average(intervals):null,
        low1:low?1000/low:null,median:quantile(intervals,.5),p95:quantile(intervals,.95),
        p99:quantile(intervals,.99),max:quantile(intervals,1),over50ms:intervals.filter(ms=>ms>50).length,
        cpuP95:quantile(rows.map(row=>row.cpu),.95),gpuP95:gpuDisjoint?null:
          quantile(rows.map(row=>row.gpu).filter(Number.isFinite),.95),
        calls:average(rows.map(row=>row.calls)),triangles:average(rows.map(row=>row.triangles))};
    };
    return {preset,streaming,hardware,elapsed,averageFps:frames.length*1000/elapsed,
      refreshObservedMedianMs:quantile(refresh,.5),all:summarize(frames),
      stable:summarize(frames.filter(row=>!row.transition)),transitions:frames.filter(row=>row.transition),
      byScene:Object.fromEntries(itinerary.map(({id})=>[id,summarize(frames.filter(r=>r.scene===id))])),
      memory,samples:frames,gpuDisjoint,error:gl.getError()};
  },{preset,seconds,streaming,originalContact:fs.readFileSync('tests/fixtures/contact-edicao7.txt','utf8'),originalBillboard:fs.readFileSync('tests/fixtures/billboard-edicao7.txt','utf8')});
}

(async()=>{
  const report={scenario:'Percurso de câmera reproduzível com Björn e Agnes, transições e diferentes horários',
    htmlSha256:createHash('sha256').update(fs.readFileSync(book)).digest('hex'),
    platform:{release:os.release(),cpu:os.cpus()[0]?.model,ramGiB:+(os.totalmem()/2**30).toFixed(2),
      availableThreads:os.availableParallelism()},requested:{repeats,seconds,width,height,presetNames},runs:[]};
  fs.mkdirSync(path.dirname(output),{recursive:true});
  await withBrowser(book,async(open,errors)=>{
    const {page,context}=await open({viewport:{width,height}},()=>localStorage.setItem('chronos.settings',
      JSON.stringify({camera:false,muted:true,renderer:'webgl',adaptiveEffects:false})));
    report.bootMs=await page.evaluate(()=>performance.now());
    await page.locator('[data-outfit="duo"]').click();
    await start(page);
    for(let pass=1;pass<=repeats;pass++){
      for(const preset of presetNames){
        const result=await measure(page,preset,[false,true,true,false][pass-1]);
        report.runs.push({pass,...result});
        report.errors=errors;
        fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
        console.log(JSON.stringify({pass,preset,fps:result.averageFps,p95:result.all.p95,frames:result.all.frames}));
        if(result.error||errors.length)throw new Error(JSON.stringify({gl:result.error,errors}));
      }
    }
    await context.close();
  });
})().catch(error=>{console.error(error);process.exitCode=1;});
