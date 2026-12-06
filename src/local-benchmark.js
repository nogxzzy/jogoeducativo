    // Reuses the main animation loop. Results stay in this browser until exported.
    let chronosBenchmark=null,lastChronosBenchmark=null;
    const benchmarkViews=[['Praça',0,48],['Cais',26,27],['Floresta',-24,-34],['Residências',-25,47]];
    function startChronosBenchmark(options={}) {
      if(!gameRunning||chronosBenchmark)return;
      closeAllModals();clearPlayerInput();
      document.getElementById('chronos-benchmark')?.remove();
      const duration=Math.max(1000,Math.min(120000,Number(options.durationMs)||60000));
      const warmup=Math.max(0,Math.min(8000,Number(options.warmupMs??4000)));
      const gl=painter.remaster&&!painter.remaster.canvas.hidden?painter.remaster.gl:null;
      const debug=gl?.getExtension('WEBGL_debug_renderer_info');
      const renderer=gl?(debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)):'Canvas 2D';
      const state={active:true,live:options.live===true,pendingSimulationMs:0,start:performance.now(),duration,warmup,rows:[],previous:null,focus:new WorldPoint(0,48),
        saved:{hour:worldClockMinutes,weather:weatherState,focus:[cameraFocus.x,cameraFocus.z]},
        hardware:{renderer,software:gl?!!painter.remaster?.software:null,userAgent:navigator.userAgent,cores:navigator.hardwareConcurrency,
          viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,antialias:gl?.getContextAttributes().antialias??null},
        settings:{...uiSettings},scene:0};
      chronosBenchmark=state;
      const panel=document.createElement('aside');panel.id='chronos-benchmark';panel.setAttribute('aria-label','Medição de desempenho');
      panel.innerHTML='<strong>Medindo desempenho</strong><p>O percurso de câmera pausa a simulação. A partida permanece preservada.</p><output></output><button type="button" class="ro-btn">Cancelar medição</button>';
      if(state.live){panel.hidden=true;showToast('Medição iniciada. Continue jogando; para parar, abra Configurações.');}
      document.getElementById('benchmark-menu-stop').hidden=false;
      document.querySelectorAll('[data-benchmark-start]').forEach(button=>button.disabled=true);
      panel.querySelector('button').onclick=()=>finishChronosBenchmark('cancelado');document.body.append(panel);state.panel=panel;
    }
    function updateChronosBenchmark(now) {
      const b=chronosBenchmark;if(!b)return;
      if(document.hidden||innerWidth!==b.hardware.viewport[0]||innerHeight!==b.hardware.viewport[1]){finishChronosBenchmark('interrompido');return;}
      const elapsed=now-b.start-b.warmup;
      if(elapsed>=b.duration){finishChronosBenchmark('concluído');return;}
      if(b.live){b.focus=null;labelChronosBenchmark(b,(elapsed<0?'Aquecimento':'Exploração')+' · '+Math.ceil(Math.max(0,b.duration-elapsed)/1000)+' s');return;}
      const progress=Math.max(0,elapsed)/b.duration*benchmarkViews.length;
      b.scene=Math.min(benchmarkViews.length-1,Math.floor(progress));
      const [name,x,z]=benchmarkViews[b.scene];b.focus.set(x+Math.sin(progress*Math.PI*2)*1.2,z);
      worldClockMinutes=b.scene===3?1224:600;weatherState='Limpo';updateAtmosphere(0,weatherState);
      labelChronosBenchmark(b,(elapsed<0?'Aquecimento':name)+' · '+Math.ceil(Math.max(0,b.duration-elapsed)/1000)+' s');
    }
    function labelChronosBenchmark(b,label){
      if(b.label===label)return;
      b.label=label;b.panel.querySelector('output').textContent=label;
      document.getElementById('benchmark-menu-status').textContent=label;
    }
    function downloadChronosBenchmark(report=lastChronosBenchmark){
      if(!report)return;
      const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
      const a=document.createElement('a');a.href=url;a.download='chronos-benchmark-local.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
    function recordChronosBenchmark(now,renderMs) {
      const b=chronosBenchmark;if(!b||now-b.start<b.warmup)return;
      const scene=painter.remaster&&!painter.remaster.canvas.hidden?painter.remaster:null;
      if(b.previous!==null)b.rows.push({ms:now-b.previous,renderMs,simulationMs:b.pendingSimulationMs,paused:isAnyModalOpen(),scene:b.live?currentRegionId:benchmarkViews[b.scene][0],calls:scene?.stats.drawCalls??null,
        triangles:scene?.stats.triangles??null,pixels:scene?[scene.canvas.width,scene.canvas.height]:[painter.canvas.width,painter.canvas.height],
        heapMiB:performance.memory?performance.memory.usedJSHeapSize/1048576:null});
      b.pendingSimulationMs=0;
      b.previous=now;
    }
    function finishChronosBenchmark(status) {
      const b=chronosBenchmark;if(!b)return;
      chronosBenchmark=null;
      if(!b.live){worldClockMinutes=b.saved.hour;weatherState=b.saved.weather;cameraFocus.set(...b.saved.focus);updateAtmosphere(0,weatherState);clearPlayerInput();}
      const intervals=b.rows.map(r=>r.ms).sort((a,b)=>a-b),average=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;
      const mean=average(intervals),tail=intervals.slice(-Math.max(1,Math.ceil(intervals.length*.01)));
      const q=p=>intervals.length?intervals[Math.ceil(intervals.length*p)-1]:null;
      const report={version:7,status,scope:b.live?'Exploração normal, com simulação, IA e menus identificados nas amostras.':'Percurso de câmera com simulação pausada; não mede custo de IA durante exploração.',
        hardware:b.hardware,settings:b.settings,durationMs:performance.now()-b.start-b.warmup,frames:b.rows.length,
        summary:{fps:mean?1000/mean:null,meanFrameMs:mean,low1:tail.length?1000/average(tail):null,p50:q(.5),p95:q(.95),p99:q(.99),max:q(1)},samples:b.rows};
      lastChronosBenchmark=report;
      b.panel.replaceChildren();const title=document.createElement('strong');title.textContent='Medição '+status;
      const result=document.createElement('p');result.textContent=mean?report.summary.fps.toFixed(1)+' FPS · P95 '+q(.95).toFixed(1)+' ms · '+(b.hardware.software?'Renderização por software':'Renderizador: '+b.hardware.renderer):'Sem amostras suficientes.';
      document.getElementById('benchmark-menu-status').textContent=title.textContent+' · '+result.textContent;
      document.getElementById('benchmark-menu-stop').hidden=true;
      document.getElementById('benchmark-menu-export').hidden=false;
      document.querySelectorAll('[data-benchmark-start]').forEach(button=>button.disabled=false);
      if(b.live){b.panel.remove();showToast(title.textContent+'. Resultado disponível em Configurações.');syncHUDOverlay();return;}
      const save=document.createElement('button');save.className='ro-btn';save.textContent='Baixar resultado JSON';save.onclick=()=>downloadChronosBenchmark(report);
      const close=document.createElement('button');close.className='ro-btn';close.textContent='Voltar ao jogo';close.onclick=()=>b.panel.remove();
      b.panel.append(title,result,save,close);syncHUDOverlay();
    }
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&chronosBenchmark)finishChronosBenchmark('interrompido');});
