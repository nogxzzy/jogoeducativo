    let chronosDiagnostics=new URLSearchParams(location.search).has('diagnostico')?createChronosDiagnostics():null;
    function createChronosDiagnostics(){return {since:0,panel:null,previous:0,index:0,count:0,intervals:new Float64Array(4096),cpu:new Float64Array(4096)};}
    function toggleChronosDiagnostics(){
      if(chronosDiagnostics){chronosDiagnostics.panel?.remove();chronosDiagnostics=null;}
      else chronosDiagnostics=createChronosDiagnostics();
      const button=document.getElementById('diagnostics-toggle');
      if(button)button.setAttribute('aria-pressed',String(!!chronosDiagnostics));
    }
    function recordChronosDiagnostics(now,cpuMs){
      const s=chronosDiagnostics;if(!s)return;
      if(s.previous&&now>s.previous){s.intervals[s.index]=now-s.previous;s.cpu[s.index]=cpuMs;s.index=(s.index+1)%s.intervals.length;s.count=Math.min(s.count+1,s.intervals.length);}
      s.previous=now;
    }
    function updateChronosDiagnostics(now){
      const s=chronosDiagnostics;if(!s||now-s.since<750)return;s.since=now;
      const summary=summarizeFrameTimes(s.intervals.subarray(0,s.count)),g=currentGraphicsSnapshot();
      const cpu=Array.from(s.cpu.subarray(0,s.count)).sort((a,b)=>a-b);const cpu95=cpu.length?cpu[Math.ceil(cpu.length*.95)-1]:null;
      if(!s.panel){s.panel=document.createElement('pre');s.panel.id='chronos-diagnostics';s.panel.setAttribute('aria-label','Diagnóstico de desempenho de Chronos');document.body.append(s.panel);}
      const number=(n,d=1)=>n===null?'—':n.toFixed(d);
      s.panel.textContent=[
        'FPS atual '+(s.count?number(1000/s.intervals[(s.index+s.intervals.length-1)%s.intervals.length]):'—')+' · média da janela '+number(summary.fps)+' · n='+summary.frames,
        '1% low '+number(summary.low1)+' · 0,1% low '+(summary.low01===null?'— (mín. 1000 quadros)':number(summary.low01)),
        'Quadro médio '+number(summary.meanFrameMs)+' ms · P95 '+number(summary.p95)+' · P99 '+number(summary.p99),
        'Submissão CPU P95 '+number(cpu95)+' ms · GPU: medir pelo benchmark técnico',
        g.backend+' · '+g.pixels.join(' × ')+' · perfil '+g.profile+' · limite '+(g.fpsLimit||'livre'),
        'Chamadas '+(g.calls??'—')+' · triângulos '+(g.triangles??'—')+' · malhas no frustum '+(g.visibleMeshes??'—'),
        'Atores desenhados '+(g.renderedActors??'—')+' · NPCs carregados '+g.npcsLoaded,
        'Texturas GPU '+(g.textureObjects??'—')+' · camadas de material '+(g.materialLayers??'—'),
        'Buffers geométricos '+number(g.geometryBufferMiB)+' MiB · heap JS '+number(g.heapMiB)+' MiB',
        'Aceleração: '+(g.software===true?'renderização por software':g.software===false?'driver não identificado como software':'não identificada'),
        'Estado: '+(isWorldInputBlocked()?'menu':'exploração')+' · '+player.name+' '+player.pos.x.toFixed(1)+', '+player.pos.z.toFixed(1),
      ].join('\n');
    }
