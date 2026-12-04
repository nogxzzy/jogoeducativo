    function clearTransientCombat() {
      while(projectiles.length) recycleProjectile(projectiles.length-1);
      resetCombatActions();
      combatEffects.length = 0;
      resetBattleArt();
      for (const enemy of enemies) if (enemy.state==='WINDUP'||enemy.state==='RECOVER') {
        enemy.state='IDLE';
        enemy.cast.move=null;
        enemy.sprite.setState('idle');
      }
      clearActionFeedback();
      focusedInteraction = null;
      cameraPulse = screenPulse = 0;
    }

    function clearRaid() {
      enemies = enemies.filter(enemy => !enemy.raid);
      raidActive = false;
      eventTimer = 0;
      syncEventBanner();
    }

    function triggerWorldEventNow(manual = true, quiet = false) {
      if (raidActive || !gameRunning) return;
      if (manual) closeAllModals();
      eventTimer = 0;
      raidActive = true;
      syncEventBanner();
      if (!quiet) {
        audio?.playGhostHowl();
        showToast('Batedores goblins avançaram até a entrada norte da vila.');
      }
      spawnEnemyEntity({ id:'skarn', raid: true, kind: 'goblin', questKey: 'kill_goblin', name: 'Skarn, invasor goblin', x: -4, z: 28, hp: 65, atk: 14, def: 2, exp: 40, zeny: 35, speed: 3.4, range: 2.0 });
      spawnEnemyEntity({ id:'vald', raid: true, kind: 'goblin_warrior', questKey: 'kill_goblin_warrior', name: 'Vald, saqueador da ponte', x: 4, z: 28, hp: 110, atk: 18, def: 4, exp: 70, zeny: 55, speed: 3.4, range: 2.2 });
    }

    function updateHUD() {
      document.getElementById('hud-name').textContent = player.name;
      document.getElementById('hud-level').textContent = `Nv. ${player.level}`;
      const titleEl = document.getElementById('hud-title-badge');
      if (titleEl) titleEl.textContent = `Título: ${activeHeroTitle}`;

      const w = player.getEquippedWeaponItem();
      const wEl = document.getElementById('hud-weapon-badge');
      if (wEl) {
        wEl.textContent = w
          ? `${w.icon} ${w.name} (${WEAPON_CATEGORY_LABELS[w.weaponCat]} • ATQ +${w.atk})`
          : '👊 Desarmado (ATQ Base)';
      }

      const sObj = SEASONS_DB[currentSeasonIdx] || SEASONS_DB[0];
      const sEl = document.getElementById('world-season-hud');
      if (sEl) sEl.textContent = `${sObj.icon} ${sObj.name} • Dia ${worldDay}`;

      const maxHp = player.getMaxHP();
      const maxSp = player.getMaxSP();
      document.getElementById('hud-hp-bar').style.width = `${(player.hp / maxHp) * 100}%`;
      document.getElementById('hud-hp-text').textContent = `HP ${Math.ceil(player.hp)} / ${maxHp}`;
      document.getElementById('hud-sp-bar').style.width = `${(player.sp / maxSp) * 100}%`;
      document.getElementById('hud-sp-text').textContent = `SP ${Math.ceil(player.sp)} / ${maxSp}`;
      const expPct = Math.floor((player.exp / player.nextExp) * 100);
      document.getElementById('hud-exp-bar').style.width = `${expPct}%`;
      document.getElementById('hud-exp-text').textContent = `EXP ${expPct}%`;

      document.getElementById('hud-zeny').textContent = `💰 ${player.zeny} Zeny`;
      document.getElementById('hud-rep').textContent = `🤝 Rep: ${player.reputation}`;
      const ptsEl = document.getElementById('hud-stat-pts');
      ptsEl.style.display = player.statPoints > 0 ? 'inline' : 'none';
      ptsEl.textContent = `+${player.statPoints} Pts [C]`;

      updatePartyHud();
      const allyHud = document.getElementById('ally-hud');
      if (spectralAlly.active) {
        allyHud.style.display = 'flex';
        document.getElementById('ally-name').textContent = `Sir Aldebaran (Rank ${spectralAlly.rank})`;
        document.getElementById('ally-hp-bar').style.width = `${(spectralAlly.hp / spectralAlly.maxHp) * 100}%`;
        document.getElementById('ally-hp-text').textContent = `${Math.ceil(spectralAlly.hp)} / ${spectralAlly.maxHp}`;
      } else {
        allyHud.style.display = 'none';
      }

      updateShortcutHUD();

      const completedCount = quests.filter(q => q.status === 'completed').length + chapters.filter(row=>chronicle[row.id].phase==='done').length;
      document.getElementById('tracker-count').textContent = `${completedCount + Number(chronicle.expedition.phase==='done')}/${quests.length + chapters.length+1}`;

      const available = q => (q.status === 'active' || q.status === 'ready') && !chronicle.hidden.includes(q.id);
      const activeQ = quests.find(q=>q.id===chronicle.tracked && available(q)) || quests.find(q=>q.status==='ready' && available(q)) || quests.find(available);
      const chapter = nextChapterObjective();
      if (chronicle.tracked==='expedition' && chronicle.expedition.phase!=='done') {
        const objective=expeditionObjective();
        document.getElementById('tracker-topic').textContent='Expedição';
        document.getElementById('tracker-title').textContent=objective.title;
        document.getElementById('tracker-desc').textContent=objective.description;
        document.getElementById('tracker-prog').textContent=objective.progress;
      } else if (chapter) {
        document.getElementById('tracker-topic').textContent=chapter.category;
        document.getElementById('tracker-title').textContent=chapter.title;
        document.getElementById('tracker-desc').textContent=chapter.desc;
        document.getElementById('tracker-prog').textContent=chapter.id==='water' ? waterTrackerText() : 'Objetivo rastreado';
      } else if (activeQ) {
        document.getElementById('tracker-topic').textContent = `${activeQ.category}: ${activeQ.historyTopic}`;
        document.getElementById('tracker-title').textContent = activeQ.title;
        document.getElementById('tracker-desc').textContent = activeQ.desc;
        document.getElementById('tracker-prog').textContent = activeQ.status === 'ready'
          ? '🎁 Pronta! Fale com o NPC responsável!'
          : `Progresso: ${activeQ.progress} / ${activeQ.required}`;
      }
    }

    function setAudioRegion() {
      if (audio) audio.region = currentRegionId === 'village' && festivalState.phase === 'active' ? 'festival' : currentRegionId;
    }

    function updateRegion() {
      let nearestReg = REGIONS_DB[0];
      let minRegDist = Infinity;
      REGIONS_DB.forEach(r => {
        const d = Math.hypot(player.pos.x - r.cx, player.pos.z - r.cz);
        if (d < minRegDist) { minRegDist = d; nearestReg = r; }
      });
      if (nearestReg.id !== currentRegionId) {
        currentRegionId = nearestReg.id;
        document.getElementById('region-title').textContent = nearestReg.name;
        if (!discoveredRegions.has(nearestReg.id)) {
          discoveredRegions.add(nearestReg.id);
          advanceQuestProgress('discover_region', discoveredRegions.size, true);
          showSpecialDiscoveryBanner('◇',nearestReg.name,'Região registrada no mapa.',nearestReg.color);
          audio?.playTrailDiscovery(nearestReg.id);
          checkAchievements();
        }
        setAudioRegion();
      }
    }

    let hudElapsed=0, interactionElapsed=0, clockLabel='';
    let lastLocationCheck=0;

    const playerMotion={vx:0,vz:0,x:null,z:null};

    function updateSimulation(dt) {
      if (!gameRunning || !Number.isFinite(dt) || dt<=0) return;
      dt=Math.min(0.05,dt);
      routeBudget=1;

      const prevClock = worldClockMinutes;
      worldClockMinutes = (worldClockMinutes + dt * 6) % (24 * 60);
      if (worldClockMinutes < prevClock) {
        worldDay++;
        advanceSeasonDay();
      }
      const hrs = Math.floor(worldClockMinutes / 60);
      const mins = Math.floor(worldClockMinutes % 60);
      const isNight = hrs >= 20 || hrs < 5;
      const clockIcon = isNight ? '🌙' : (hrs >= 17 ? '🌇' : '☀️');

      weatherTimer += dt;
      if (weatherTimer > 75) {
        weatherTimer = 0;
        rotateSeasonWeather();
      }
      const currentClockLabel=`${clockIcon} ${String(hrs).padStart(2,'0')}:${String(mins).padStart(2,'0')} • ${weatherState}`;
      if (clockLabel!==currentClockLabel) {
        clockLabel=currentClockLabel;
        document.getElementById('world-clock-hud').textContent=clockLabel;
      }

      eventTimer += dt;
      if (eventTimer > 150 && !raidActive && !isWorldInputBlocked()) triggerWorldEventNow(false);

      const time = performance.now() * 0.001;
      const uiOpen = isWorldInputBlocked();
      world.update(dt, worldClockMinutes, player.pos, weatherState);
      updateGarden(dt);
      updateAtmosphere(dt,weatherState);

      // Menus and conversations hold pending action events and projectiles.
      if (!uiOpen) {
        stepCombatAction(player,dt);
        ageBattleArt(dt);
        stepProjectiles(dt);
        for (let i=combatEffects.length-1;i>=0;i--) {
          combatEffects[i].life-=dt;
          if (combatEffects[i].life<=0) combatEffects.splice(i,1);
        }
      }

      player.attackCooldown = Math.max(0, player.attackCooldown - dt);
      player.skillCooldown = Math.max(0, player.skillCooldown - dt);
      player.invulnTimer = Math.max(0, player.invulnTimer - dt);
      player.danceTimer = Math.max(0, player.danceTimer - dt);

      const fountainBonus = (world.villageUpgrades.fountain && currentRegionId === 'village') ? 3.0 : 0;
      player.hp = Math.min(player.getMaxHP(), player.hp + (1.4 + fountainBonus + Math.min(1.6,(player.stats.endurance-5)*0.08)) * dt);
      player.sp = Math.min(player.getMaxSP(), player.sp + 2.0 * dt);

      let moveX = 0, moveZ = 0;
      if (!uiOpen) {
        if (keys['KeyW'] || keys['ArrowUp']) moveZ -= 1;
        if (keys['KeyS'] || keys['ArrowDown']) moveZ += 1;
        if (keys['KeyA'] || keys['ArrowLeft']) moveX -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) moveX += 1;
        moveX += mobileDir.x+gamepadMotion.x;
        moveZ += mobileDir.z+gamepadMotion.z;
      }

      const len = Math.hypot(moveX, moveZ);
      let stepX = 0, stepZ = 0;
      const inWater = world.isWaterAt(player.pos.x, player.pos.z);

      const dodging=player.dodgeTimer>0;
      if (dodging) {
        const dodgeStep = Math.min(dt, player.dodgeTimer);
        player.dodgeTimer -= dodgeStep;
        if (!uiOpen) {
          stepX = player.dodgeDir.x * 13 * dodgeStep;
          stepZ = player.dodgeDir.z * 13 * dodgeStep;
        }
      } else if (len > 0.05) {
        const wx = moveX / len;
        const wz = moveZ / len;
        player.facing = Math.atan2(wx, wz);

        const speedMult = (inWater ? 0.72 : hasTalent('trilhas') ? 1.08 : 1.0) * (unlockedAchievements.has('ach_explorer') ? 1.1 : 1.0);
        stepX = wx * player.speed * speedMult * dt;
        stepZ = wz * player.speed * speedMult * dt;
        if (player.danceTimer <= 0) player.sprite.setState('walk');
      } else if (player.danceTimer <= 0 && Math.hypot(playerMotion.vx,playerMotion.vz)<=.2) {
        player.sprite.setState('idle');
      }

      if(uiOpen||dodging||playerMotion.x===null
        ||Math.hypot(player.pos.x-playerMotion.x,player.pos.z-playerMotion.z)>1){
        playerMotion.vx=playerMotion.vz=0;
      }
      if(!dodging&&!uiOpen&&dt>0){
        const response=.055;
        const blend=1-Math.exp(-dt/response);
        const desiredX=stepX/dt,desiredZ=stepZ/dt;
        // Integrate the exponential response over the whole frame so the same
        // input interval travels the same distance at different refresh rates.
        stepX=desiredX*dt+(playerMotion.vx-desiredX)*response*blend;
        stepZ=desiredZ*dt+(playerMotion.vz-desiredZ)*response*blend;
        playerMotion.vx+=(desiredX-playerMotion.vx)*blend;
        playerMotion.vz+=(desiredZ-playerMotion.vz)*blend;
        if(Math.hypot(playerMotion.vx,playerMotion.vz)>.2&&player.danceTimer<=0)player.sprite.setState('walk');
      }

      const oldX = player.pos.x, oldZ = player.pos.z;
      if (stepX !== 0 || stepZ !== 0) {
        moveWorldBody(player.pos,stepX,stepZ,.42);
      }

      const travel = Math.hypot(player.pos.x - oldX, player.pos.z - oldZ);
      if(Math.abs(player.pos.x-oldX)<.00001&&Math.abs(stepX)>.00001)playerMotion.vx=0;
      if(Math.abs(player.pos.z-oldZ)<.00001&&Math.abs(stepZ)>.00001)playerMotion.vz=0;
      playerMotion.x=player.pos.x;playerMotion.z=player.pos.z;
      if (travel < 0.002 && player.sprite.state === 'walk') player.sprite.setState('idle');
      updateFeedback(dt,travel);
      player.sprite.facing = player.facing;
      player.sprite.update(player.sprite.state==='walk'?Math.min(dt,travel/player.speed):dt);
      stepParty(dt,uiOpen);
      updateCamera(dt);

      lastLocationCheck+=dt;
      if (lastLocationCheck>=0.12) {
        lastLocationCheck=0;
        updateRegion();
        updateLandmarks();
      }

      // Rotina dos NPCs + Balões de Fala Espontâneos
      const isFestActive = festivalState.phase === 'active';
      const isRaining = weatherState === 'Chuva Suave';
      const bubbleLayer = document.getElementById('speech-bubble-layer');
      for (const npc of legacyResidents) if (npc.bubbleElement) npc.bubbleElement.hidden=true;

      for (const npc of legacyResidents) {
        if (npc.festivalOnly) {
          npc.sprite.visible = isFestActive;
          npc.routineLabel = 'Tocando no Palco do Festival';
          if (!isFestActive) {
            continue;
          }
        }
        if (npc.id === 'friendly_ghost') {
          const visible = isNight || isFestActive || spectralAlly.active;
          npc.sprite.visible = visible;
          npc.routineLabel = isFestActive ? 'Celebrando o Festival' : visible ? 'Materializado na Cabana' : 'Invisível durante o dia';
          if (!visible) {
            continue;
          }
        }
        if (npc.id === 'secret_merchant') {
          const visible = isNight || isFestActive || weatherState === 'Névoa Mística';
          npc.sprite.visible = visible;
          npc.routineLabel = isFestActive ? 'Tenda Secreta no Festival' : visible ? 'Comércio Secreto Ativo' : 'Oculto nas Sombras';
          if (!visible) {
            continue;
          }
        }

        const schedule = npc.schedule || {start:6,end:20};
        const offDuty=hrs<schedule.start || hrs>=schedule.end;
        let targetDest = npc.work;
        if (npc === currentDialogueNPC) {
          npc.sprite.setState(npc.gesture>0?'gesture':'idle');
          npc.gesture=Math.max(0,(npc.gesture||0)-dt);
          npc.sprite.update(dt);
          continue;
        }
        if (isFestActive && npc.festivalPos) {
          targetDest = npc.festivalPos;
          npc.routineLabel = npc.id === 'filha_clara' || npc.id === 'filho_lucas' ? 'Dançando no Festival' : 'Celebrando na Praça';
        } else if (raidActive || isRaining) {
          targetDest = npc.homeStop;
          npc.routineLabel = isRaining ? 'Abrigo da Chuva' : 'Protegido em Casa';
        } else if (offDuty) {
          targetDest = npc.homeStop;
          npc.routineLabel = 'Descansando em Casa';
        } else {
          const duty=chapterWorkStop(npc,hrs);
          targetDest=duty?.destination||npc.work;
          npc.routineLabel=duty?.label||'Em Atividade';
        }

        if (walkNPC(npc,targetDest,dt)) {
          npc.sprite.setState('walk');
        } else if (isFestActive && (npc.id === 'filha_clara' || npc.id === 'filho_lucas' || npc.id === 'festival_bard')) {
          npc.sprite.setState('dance');
        } else {
          npc.sprite.setState('idle');
        }
        npc.sprite.update(dt);

        // Balão de fala ambiente quando próximo do jogador
        if (npc.bubbles && bubbleLayer && !uiOpen) {
          npc.bubbleTimer -= dt;
          if (npc.bubbleTimer <= -3.5) npc.bubbleTimer = 8 + Math.random() * 10;
          if (npc.bubbleTimer <= 0 && Math.hypot(npc.pos.x - player.pos.x, npc.pos.z - player.pos.z) < 14
            && Math.hypot(npc.pos.x-player.pos.x,npc.pos.z-player.pos.z)>6) {
            if (painter.visible(npc.pos.x, npc.pos.z, 15)) {
              const { x: bx, y: by } = painter.screenPosition(npc.pos, 44);
              let bEl=npc.bubbleElement;
              if (!bEl) {
                bEl=document.createElement('div'); bEl.className='npc-bubble';
                npc.bubbleElement=bEl; bubbleLayer.appendChild(bEl);
              }
              bEl.hidden=false;
              bEl.style.left = `${bx}px`;
              bEl.style.top = `${by}px`;
              const lineIdx = Math.floor(time * 0.2) % npc.bubbles.length;
              if (bEl.textContent!==npc.bubbles[lineIdx]) bEl.textContent=npc.bubbles[lineIdx];
            }
          }
        }
      }

      updateResidents(dt,isFestActive,uiOpen);

      // Atualização do Aliado Fantasma Sir Aldebaran
      if (spectralAlly.active && spectralAlly.sprite) {
        spectralAlly.attackCooldown = Math.max(0, spectralAlly.attackCooldown - dt);
        spectralAlly.hp = Math.min(spectralAlly.maxHp, spectralAlly.hp + 2.5 * dt);

        let nearestEnemy = null;
        let bestEDist = 9.5;
        for (const e of enemies) {
          if (e.state === 'DEAD') continue;
          if (e.nocturnalOnly && e.sprite && !e.sprite.visible) continue;
          const d = Math.hypot(e.pos.x - player.pos.x, e.pos.z - player.pos.z);
          if (d < bestEDist) { bestEDist = d; nearestEnemy = e; }
        }

        if (nearestEnemy && !uiOpen) {
          const dx = nearestEnemy.pos.x - spectralAlly.pos.x;
          const dz = nearestEnemy.pos.z - spectralAlly.pos.z;
          const d = Math.hypot(dx, dz);
          if (d > 2.2) {
            const stride=Math.min(d,5.2*dt);
            moveWorldBody(spectralAlly.pos,dx/d*stride,dz/d*stride,.32);
            spectralAlly.facing = Math.atan2(dx, dz);
            spectralAlly.sprite.setState('walk');
          } else if (spectralAlly.attackCooldown <= 0) {
            spectralAlly.attackCooldown = 0.85;
            spectralAlly.sprite.setState('attack', 0.3);
            const mult = currentRegionId === 'haunted_forest' ? 2.0 : 1.0;
            const dmg = Math.max(6, Math.floor(spectralAlly.getATK() * mult) - nearestEnemy.def);
            damageEnemy(nearestEnemy, dmg, '#64dfdf', `👻 ${dmg}`);
          }
        } else {
          const tx = player.pos.x - Math.sin(player.facing) * 1.8 - 0.8;
          const tz = player.pos.z - Math.cos(player.facing) * 1.8 - 0.8;
          const dx = tx - spectralAlly.pos.x;
          const dz = tz - spectralAlly.pos.z;
          const d = Math.hypot(dx, dz);
          if (d > 1.2) {
            const stride=Math.min(d,5.6*dt);
            moveWorldBody(spectralAlly.pos,dx/d*stride,dz/d*stride,.32);
            spectralAlly.facing = Math.atan2(dx, dz);
            spectralAlly.sprite.setState('walk');
          } else {
            spectralAlly.sprite.setState('idle');
          }
        }

        spectralAlly.sprite.facing = spectralAlly.facing;
        spectralAlly.sprite.update(dt);
      }

      // Atualização dos Inimigos e Chefes
      let activeBoss = uiOpen ? currentBossHud : null;
      let nearestBoss = 18;
      let currentThreat=null,threatDistance=11;
      if (!uiOpen) {
        for (const e of enemies) {
          if (e.nocturnalOnly) {
            const activeNight = hrs >= 22 || hrs < 4;
            e.sprite.visible = activeNight && e.state !== 'DEAD';
            if (!activeNight) {
              if(e.state==='WINDUP') {
                e.cast.move=null;
                e.state='IDLE';
                e.sprite.setState('idle');
              }
              continue;
            }
          }

          if (e.state === 'DEAD') {
            e.respawnTimer -= dt;
            if (e.raid || e.respawnTimer > 0) {
              e.sprite.update(dt);
              continue;
            }
            restoreEnemySpawn(e);
          }

          const distP = Math.hypot(player.pos.x-e.pos.x,player.pos.z-e.pos.z);
          if (e.boss && distP<nearestBoss) {
            nearestBoss=distP;
            activeBoss=e;
          }
          if (distP<threatDistance && (e.state==='ALERT'||e.state==='WINDUP'||e.state==='RECOVER')) {
            currentThreat=e;threatDistance=distP;
          }
          if (distP<20 || e.state!=='IDLE') advanceEnemyBattle(e,dt,distP);
          e.sprite.update(dt);
        }
      }

      if (raidActive && enemies.filter(enemy => enemy.raid).every(enemy => enemy.state === 'DEAD')) {
        clearRaid();
        showToast('A ponte está segura. Os moradores voltaram à rotina.');
      }

      if (!uiOpen) stepCombatPresentation(dt,activeBoss||currentThreat);
      updateBattleHud(activeBoss);

      interactionElapsed+=dt;
      if (interactionElapsed>=0.09 || uiOpen || !focusedInteraction) {
        interactionElapsed=0;
        focusedInteraction=uiOpen?null:findNearestInteractable();
      }
      updateInteractionPrompt(uiOpen?null:focusedInteraction);

      const nearWater = inWater || Math.abs(player.pos.z - world.getRiverZ(player.pos.x)) < 6;
      if(audio) audio.update(dt,nearWater,isRaining,Math.hypot(player.pos.x-26,player.pos.z-28.5)<10);

      secretHintTimer += dt;
      if (secretHintTimer >= 35) {
        secretHintTimer = 0;
        if (Math.hypot(player.pos.x - 36, player.pos.z - 37) < 16 || Math.hypot(player.pos.x - 27, player.pos.z - 48) < 15) {
          if (audio) audio.playSecretHint();
        }
      }

      updateWayfinder(dt);
      hudElapsed+=dt;
      if (hudElapsed>=0.1) {
        hudElapsed=0;
        drawMinimap();
        updateHUD();
      }
      updateIntro(travel);
      updateAutosave(dt);
    }

