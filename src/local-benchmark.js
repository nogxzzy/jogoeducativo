    // Reuses the main animation loop. Results stay in this browser until exported.
    let chronosBenchmark=null,lastChronosBenchmark=null;
    const benchmarkViews=[['Praça',0,48],['Residências',-25,47],['Comércio',-12,48],['Floresta',-24,-34],['Trilha',-27,-43],['Margens do rio',26,27],['Ponte',0,21.4],['Montanhas',-95,-125],['Fazendeiros e animais',-52,52],['Monstros',0,-14],['Cais',35,24],['Residências ao entardecer',-25,47]];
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
        saved:{hour:worldClockMinutes,weather:weatherState,focus:[cameraFocus.x,cameraFocus.z],
          atmosphere:{daylight,mistAmount,sunShade,skyOpacity,skyColor,ambientRegion,lightingMinute,solarTarget:{...solarTarget},solarName}},
        hardware:{renderer,software:gl?!!painter.remaster?.software:null,userAgent:navigator.userAgent,cores:navigator.hardwareConcurrency,
          viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,antialias:gl?.getContextAttributes().antialias??null,deviceMemoryGiB:navigator.deviceMemory??null,
          cpuModel:null,physicalRefreshHz:null,screen:[screen.width,screen.height]},
        initialConditions:{hour:worldClockMinutes,weather:weatherState,season:currentSeasonIdx,position:[player.pos.x,player.pos.z]},settings:JSON.parse(JSON.stringify(uiSettings)),scene:0};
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
      if(b.appliedScene!==b.scene){
        worldClockMinutes=b.scene===benchmarkViews.length-1?1224:600;weatherState='Limpo';updateAtmosphere(0,weatherState);
        daylight=solarTarget.light;sunShade=solarTarget.shadow;skyOpacity=solarTarget.tone;mistAmount=0;b.appliedScene=b.scene;
      }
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
      if(!b.graphics||now>=b.nextGraphics){b.graphics=currentGraphicsSnapshot();b.graphics.sampledAtMs=now-b.start;b.nextGraphics=now+1000;}
      if(b.previous!==null)b.rows.push({ms:now-b.previous,renderMs,simulationMs:b.pendingSimulationMs,paused:isAnyModalOpen(),scene:b.live?currentRegionId:benchmarkViews[b.scene][0],calls:scene?.stats.drawCalls??null,
        triangles:scene?.stats.triangles??null,pixels:scene?[scene.canvas.width,scene.canvas.height]:[painter.canvas.width,painter.canvas.height],
        graphics:b.graphics,heapMiB:performance.memory?performance.memory.usedJSHeapSize/1048576:null});
      b.pendingSimulationMs=0;
      b.previous=now;
    }
    function finishChronosBenchmark(status) {
      const b=chronosBenchmark;if(!b)return;
      chronosBenchmark=null;
      if(!b.live){
        worldClockMinutes=b.saved.hour;weatherState=b.saved.weather;cameraFocus.set(...b.saved.focus);
        ({daylight,mistAmount,sunShade,skyOpacity,skyColor,ambientRegion,lightingMinute,solarTarget,solarName}=b.saved.atmosphere);
        clearPlayerInput();
      }
      const summary=summarizeFrameTimes(b.rows.map(r=>r.ms));
      const mean=summary.meanFrameMs,q=p=>p===.95?summary.p95:summary.p99;
      const report={version:8,revision:9,status,scope:b.live?'Exploração normal, com simulação, IA e menus identificados nas amostras.':'Percurso de câmera com simulação pausada; não mede custo de IA durante exploração.',
        hardware:b.hardware,initialConditions:b.initialConditions,settings:b.settings,warmupMs:b.warmup,requestedDurationMs:b.duration,durationMs:performance.now()-b.start-b.warmup,frames:b.rows.length,
        route:b.live?null:benchmarkViews.map(v=>({name:v[0],position:v.slice(1)})),
        summary,byScene:Object.fromEntries([...new Set(b.rows.map(r=>r.scene))].map(name=>[name,summarizeFrameTimes(b.rows.filter(r=>r.scene===name).map(r=>r.ms))])),samples:b.rows};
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
