    function summarizeFrameTimes(values){
      const sorted=Array.from(values).filter(v=>Number.isFinite(v)&&v>0).sort((a,b)=>a-b);
      const mean=sorted.length?sorted.reduce((sum,v)=>sum+v,0)/sorted.length:null;
      const quantile=p=>sorted.length?sorted[Math.ceil(sorted.length*p)-1]:null;
      const low=fraction=>{if(!sorted.length)return null;const count=Math.max(1,Math.ceil(sorted.length*fraction));let total=0;for(let i=sorted.length-count;i<sorted.length;i++)total+=sorted[i];return 1000/(total/count);};
      return {frames:sorted.length,fps:mean?1000/mean:null,medianFps:sorted.length?1000/quantile(.5):null,meanFrameMs:mean,low1:low(.01),low01:sorted.length>=1000?low(.001):null,
        low01MinimumFrames:1000,p50:quantile(.5),p95:quantile(.95),p99:quantile(.99),max:quantile(1),stallsOver50Ms:sorted.filter(ms=>ms>50).length};
    }
    function currentGraphicsSnapshot(){
      const scene=painter.remaster&&!painter.remaster.canvas.hidden?painter.remaster:null;
      const preset=Object.entries(qualityPresets).find(([,v])=>Object.entries(v).every(([key,value])=>uiSettings[key]===value))?.[0]||'custom';
      let geometryBytes=null;
      if(scene){geometryBytes=0;for(const cache of [scene.models,scene.terrain,scene.batchCache])for(const m of cache.values())geometryBytes+=m.gpuBytes||0;}
      return {backend:scene?'WebGL 2':'Canvas 2D',software:scene?scene.software:null,profile:preset,fpsLimit:uiSettings.fps,
        pixels:scene?[scene.canvas.width,scene.canvas.height]:[painter.canvas.width,painter.canvas.height],
        calls:scene?.stats.drawCalls??null,triangles:scene?.stats.triangles??null,
        visibleMeshes:scene?scene.frameModels.reduce((n,item)=>n+Number(scene.modelVisible(item.model,'world')),0):null,
        renderedActors:scene?(scene.stats.billboards?scene.stats.actorBillboards??null:0):null,billboards:scene?.stats.billboards??null,npcsLoaded:npcs.length,
        textureObjects:scene?3:null,materialLayers:scene?Object.keys(R).length:null,
        geometryBufferMiB:geometryBytes===null?null:geometryBytes/1048576,
        programCache:scene?.meshPrograms?{resident:scene.meshPrograms.entries.size,pending:scene.meshPrograms.pendingCount,
          failures:scene.meshPrograms.failures,variantGroups:scene.stats.variantDraws,genericGroups:scene.stats.genericDraws}:null,
        heapMiB:performance.memory?performance.memory.usedJSHeapSize/1048576:null};
    }
