    const chronosDiagnostics=new URLSearchParams(location.search).has('diagnostico')?{since:0,frame:0,panel:null}:null;

    function updateChronosDiagnostics(now) {
      const sample=chronosDiagnostics;
      if(!sample) return;
      const elapsed=now-sample.since;
      if(elapsed<650) return;
      const frames=painter.frame-sample.frame;
      const fps=frames*1000/elapsed;
      sample.since=now;
      sample.frame=painter.frame;
      const scene=painter.remaster&&!painter.remaster.canvas.hidden?painter.remaster:null;
      if(!sample.panel){
        sample.panel=document.createElement('pre');
        sample.panel.id='chronos-diagnostics';
        sample.panel.setAttribute('aria-label','Diagnóstico de desenvolvimento de Chronos');
        document.body.appendChild(sample.panel);
      }
      sample.panel.textContent=[
        fps.toFixed(1)+' FPS do jogo'+(frames?' · '+(elapsed/frames).toFixed(1)+' ms':''),
        scene?'WebGL 2 · '+scene.canvas.width+' × '+scene.canvas.height
          +' · '+scene.stats.drawCalls+' chamadas · '+scene.stats.triangles+' triângulos enviados'
          :'Canvas 2D · '+painter.canvas.width+' × '+painter.canvas.height,
        'Estado: '+(isWorldInputBlocked()?'menu':'exploração'),
        player.name+': '+player.pos.x.toFixed(1)+', '+player.pos.z.toFixed(1),
        'Combate: '+(combatTimeline.engaged?'ativo':'livre')+' · '+(player.action?.kind||player.sprite.state)
          +(duoEnabled?' / Agnes: '+(partyCompanion.action?.kind||partyCompanion.sprite.state):''),
        'Entidades: '+(npcs.length+enemies.length+1+Number(duoEnabled))+' · Partículas: '+(feedbackParticles.length+battleParticles.length)
          +' · Projéteis: '+projectiles.length+' · Eventos: '+[player.action,partyCompanion.action].filter(a=>a&&!a.fired).length,
        combatFrameStats?'Render P95 '+combatFrameStats.cpu95.toFixed(1)+' ms · Quadros P95 '+combatFrameStats.p95.toFixed(1)
          +' / P99 '+combatFrameStats.p99.toFixed(1)+' ms':'Amostrando quadros…',
        'Efeitos: '+(uiSettings.adaptiveEffects?'automáticos · nível '+combatEffectTier:'fixos')+
          ' · Falhas: '+SafeGuard.logs.filter(entry=>entry.level==='ERROR').length,
        performance.memory?'Heap: '+(performance.memory.usedJSHeapSize/1048576).toFixed(1)+' MiB':'',
        'Trajeto: '+(wayfinderDistanceText()||'sem destino')+'  ·  '+(wayfinder.status||'inativo'),
      ].filter(Boolean).join('\n');
    }
