    const feedbackParticles = [];
    const availableParticles = Array.from({length:80},()=>({}));
    let stepDistance = 0;

    function clearActionFeedback() {
      availableParticles.push(...feedbackParticles);
      feedbackParticles.length=0;
      stepDistance=0;
    }
    const feedbackColors = {
      impact:['#f8d6a1','#a6dcc4'], critical:['#ffe6a0','#f0a46c','#fff4d7'],
      step: ['#b8a47a','#d7c698'], snow:['#b8d7e8','#f0f6f9'], wet: ['#74baad','#a8d4c4'],
      reward: ['#eac674','#fff1ad'], level: ['#dcc987','#f9e8a0','#84bf99'],
      equip: ['#90c3c0','#e2dba8'], task: ['#e8cd85','#8dc9a8'], wood: ['#b88e5b','#dbc089']
    };
    let cameraPulse = 0;
    let screenPulse = 0;
    let focusedInteraction = null;

    function emitFeedback(kind, pos = player.pos) {
      const palette = feedbackColors[kind];
      if (!palette) return;
      const highlight = kind === 'level' || kind === 'task';
      if (highlight && uiSettings.camera) cameraPulse = kind === 'level' ? 2.0 : 1.2;
      if (highlight && uiSettings.flashes) screenPulse = 0.11;
      if (!uiSettings.particles || (combatEffectTier>=2&&(kind==='impact'||kind==='critical'))) return;
      const count = (kind === 'step' || kind === 'wet' || kind === 'snow') ? uiSettings.particles + 1 : 4 * uiSettings.particles;
      for (let index = 0; index < count; index++) {
        const particle=availableParticles.pop();
        if (!particle) break;
        const angle = Math.PI * 2 * index / count + performance.now() / 130;
        particle.x=pos.x;
        particle.z=pos.z;
        particle.vx=Math.cos(angle)*0.75;
        particle.vz=Math.sin(angle)*0.75;
        particle.rise=highlight?13:5;
        particle.life=particle.max=highlight?0.7:0.34;
        particle.color=palette[index%palette.length];
        particle.size=highlight?3:2;
        feedbackParticles.push(particle);
      }
    }

    function updateFeedback(dt, travel = 0) {
      cameraPulse = Math.max(0, cameraPulse - dt * 6);
      screenPulse = Math.max(0, screenPulse - dt * 0.55);
      for (let i = feedbackParticles.length - 1; i >= 0; i--) {
        const particle = feedbackParticles[i];
        particle.life -= dt;
        if (particle.life <= 0) {
          feedbackParticles[i] = feedbackParticles.at(-1);
          feedbackParticles.pop();
          availableParticles.push(particle);
          continue;
        }
        particle.x += particle.vx * dt;
        particle.z += particle.vz * dt;
      }
      stepDistance+=travel;
      if (stepDistance < 0.72) return;
      const kind = world.isWaterAt(player.pos.x,player.pos.z) ? 'wet'
        : world.isBridgeAt(player.pos.x,player.pos.z) || isHarborDeck(player.pos.x,player.pos.z) ? 'wood'
          : currentSeasonIdx===3 || currentRegionId==='frozen_mountains' ? 'snow' : 'step';
      const stride=kind==='wet'?0.86:0.72;
      if (stepDistance>=stride) {
        stepDistance%=stride;
        emitFeedback(kind);
        audio?.playStep(kind);
      }
    }

    function drawActionFeedback(painter, time) {
      const ctx = painter.ctx;
      ctx.save();
      for (const p of feedbackParticles) {
        ctx.globalAlpha = Math.min(0.88, p.life/p.max);
        pixelRect(ctx,p.color,p.x * tilePixels-painter.left,
          p.z*tilePixels-painter.top-p.rise*(1-p.life/p.max),p.size,p.size);
      }
      ctx.restore();
      if (screenPulse > 0 && uiSettings.flashes) {
        ctx.save();
        ctx.globalAlpha = screenPulse;
        pixelRect(ctx,'#fff0ad',0,0,painter.width,painter.height);
        ctx.restore();
      }
      const target = focusedInteraction;
      if (!target || isWorldInputBlocked()) return;
      const pos = target.obj.pos || target.obj;
      if (!Number.isFinite(pos.x) || !Number.isFinite(pos.z)) return;
      const x = pos.x * tilePixels - painter.left;
      const y = pos.z * tilePixels - painter.top + 4;
      const width = target.kind === 'npc' ? 11 : 9;
      const color = Math.sin(time*3.5) > -0.2 || !uiSettings.camera ? '#f7dd99' : '#dcc68c';
      pixelLine(ctx,color,x-width,y-4,x-width,y,1);
      pixelLine(ctx,color,x-width,y,x-width+4,y,1);
      pixelLine(ctx,color,x+width,y-4,x+width,y,1);
      pixelLine(ctx,color,x+width-4,y,x+width,y,1);
    }
