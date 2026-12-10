    function spawnFloatingText(worldPos, text, color = '#fff') {
      if (!painter) return;
      const { x: sx, y: sy } = painter.screenPosition(worldPos, 34);
      const el = document.createElement('div');
      el.className = 'dmg-float';
      el.style.left = `${sx}px`;
      el.style.top = `${sy}px`;
      el.style.color = color;
      el.textContent = text;
      const layer = document.getElementById('floating-layer');
      while (layer.children.length >= 12) layer.firstElementChild.remove();
      layer.appendChild(el);
      setTimeout(() => el.remove(), 950);
    }

    function showToast(msg) {
      const box = document.getElementById('toast-container');
      while (box.children.length >= 4) box.firstElementChild.remove();
      const el = document.createElement('div');
      el.className = 'toast-msg';
      el.textContent = msg;
      box.appendChild(el);
      setTimeout(() => el.remove(), 3600);
    }

    function selectOutfit(outfit) {
      selectedOutfit = outfit;
      document.querySelectorAll('.outfit-card').forEach(c => {
        const selected = c.dataset.outfit === outfit;
        c.classList.toggle('selected', selected);
        c.setAttribute('aria-pressed', String(selected));
      });
      const nameInput = document.getElementById('hero-name-input');
      if (nameInput && (['Bjorn','Björn','Agnes'].includes(nameInput.value) || !nameInput.value.trim())) {
        nameInput.value = outfit === 'agnes' ? 'Agnes' : 'Björn';
      }
    }

    function startNewGame(continueSaved = false) {
      if (!continueSaved && readValidSaveObject() && !window.confirm(`Substituir a partida ${currentSaveSlot}? Você pode escolher outro espaço na tela inicial.`)) return false;
      if (!world || !painter) {
        showStartupError();
        return false;
      }
      const nameVal = document.getElementById('hero-name-input').value.trim();
      player.name = nameVal || (selectedOutfit === 'agnes' ? 'Agnes' : 'Björn');
      player.outfit = selectedOutfit==='duo'?'bjorn':selectedOutfit;
      if (!continueSaved) {
        clearWayfinderDestination();
        currentSeasonIdx = Math.max(0,selectedWorldSeason());
        weatherState=seasonLooks[currentSeasonIdx].weather[0];
        weatherTimer=0;
      }
      clearBreathClouds();

      document.getElementById('title-screen').style.display = 'none';
      document.getElementById('hud-layer').style.display = 'block';

      player.sprite = new SpriteEntity(sprites.getSheet(player.outfit, player.getWeaponCategory()), 2.45, false);
      player.pos.set(0, 54);
      prepareParty({mode:!continueSaved&&selectedOutfit==='duo'?'duo':'solo'});

      refreshPlayerSpriteAppearance();
      renderCastPortrait(document.getElementById('ally-portrait'),spectralAlly.id,'ghost_knight');

      audio.unlock();
      gameRunning = true;
      onWindowResize();
      updateCamera(0, true);
      updateHUD();
      drawMinimap();
      if (!continueSaved) showToast(`Bem-vindo a Chronos, ${player.name}!`);
      return true;
    }

    function isAnyModalOpen() {
      return Boolean(document.querySelector('dialog[open]')) || Array.from(document.querySelectorAll('.modal-window')).some(m => m.style.display === 'flex');
    }

    function isWorldInputBlocked() {
      return Boolean(currentDialogueNPC||photoView||(chronosBenchmark&&!chronosBenchmark.live)) || isAnyModalOpen();
    }

    function setFieldToolbar(section) {
      document.getElementById('field-quickbar').classList.toggle('is-open',section==='quickbar');
      document.getElementById('bottom-hud').classList.toggle('nav-open',section==='nav');
      document.getElementById('quickbar-toggle').setAttribute('aria-expanded',String(section==='quickbar'));
      document.getElementById('nav-toggle').setAttribute('aria-expanded',String(section==='nav'));
    }

    function closeFieldToolbar(restoreFocus) {
      const trigger=document.querySelector('#bottom-hud [aria-expanded=true]');
      if (!trigger) return false;
      setFieldToolbar(null);
      if (restoreFocus) trigger.focus({preventScroll:true});
      return true;
    }

    let activeModalForFocus=null;
    let focusBeforeModal=null;
    function syncHUDOverlay() {
      const hud=document.getElementById('hud-layer');
      const modal=[...document.querySelectorAll('.modal-window')].find(el=>el.style.display==='flex') || null;
      hud.classList.toggle('overlay-open', isWorldInputBlocked());
      hud.inert=Boolean(modal);
      if(isWorldInputBlocked()) {
        document.getElementById('character-labels').hidden=true;
        updateInteractionPrompt(null);
      }
      if (modal!==activeModalForFocus) {
        if (modal) {
          if (!activeModalForFocus) focusBeforeModal=document.activeElement;
          queueMicrotask(()=>{
            if (modal===activeModalForFocus) modal.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
          });
        } else if (focusBeforeModal?.isConnected) {
          focusBeforeModal.focus({preventScroll:true});
        }
        activeModalForFocus=modal;
      }
      if (audio) {
        audio.paused = isAnyModalOpen();
        audio.applyVolume();
      }
    }

    function closeAllModals() {
      activitySession = null;
      stopFestivalGame?.();
      stopFestivalGame = null;
      document.querySelectorAll('.modal-window').forEach(m => { m.style.display = 'none'; });
      clearPlayerInput();
      closeFieldToolbar(Boolean(document.activeElement?.closest('#bottom-hud')));
      syncHUDOverlay();
    }

    function toggleModal(id) {
      if (document.getElementById('dialogue-box').style.display === 'flex') closeDialogue();
      const el = document.getElementById(id);
      if (!el) return;
      const wasOpen = el.style.display === 'flex';
      closeAllModals();
      if (!wasOpen) {
        el.style.display = 'flex';
        syncHUDOverlay();
        if (audio) audio.playUI();
        if (id === 'festival-modal') renderFestivalModal('overview');
        if (id === 'inventory-modal') renderInventoryModal();
        if (id === 'stats-modal') renderStatsModal();
        if (id === 'career-modal') renderCareer();
        if (id === 'quests-modal') renderQuestsModal();
        if (id === 'map-modal') renderWorldMapModal();
        if (id === 'codex-modal') renderCodexModal('eggs');
        if (id === 'pause-modal') renderPreferences();
        if (id === 'team-modal') renderPartyPanel();
        if (id === 'echo-modal') addEchoPanel();
        if (id === 'museum-modal') renderInfinityMuseum();
        if (id === 'letters-modal') renderInfinityLetters();
        if (id === 'photo-modal') renderInfinityGallery();
      }
    }

    function toggleAudio() {
      if (!audio) return;
      uiSettings.muted = !uiSettings.muted;
      persistSettings();
      if (!uiSettings.muted) audio.unlock();
    }

    function syncGuard() {
      setBlocking(!isWorldInputBlocked() && Boolean(keys.ShiftLeft || keys.ShiftRight || mouseGuard || guardPointers.size));
    }

    function clearPlayerInput() {
      playerMotion.vx=playerMotion.vz=0;
      playerMotion.x=null;
      for (const key of Object.keys(keys)) delete keys[key];
      touchMoves.clear();
      guardPointers.clear();
      mobileDir.x = mobileDir.z = 0;
      mouseGuard = false;
      setBlocking(false);
    }

    function bindTouchControls() {
      const updateDirection = () => {
        mobileDir.x = mobileDir.z = 0;
        for (const [x, z] of touchMoves.values()) {
          mobileDir.x += x;
          mobileDir.z += z;
        }
        mobileDir.x = Math.sign(mobileDir.x);
        mobileDir.z = Math.sign(mobileDir.z);
      };
      const bindHold = (button, start, end) => {
        button.addEventListener('pointerdown', event => {
          if (event.button !== 0 || isWorldInputBlocked()) return;
          event.preventDefault();
          button.setPointerCapture(event.pointerId);
          start(event.pointerId);
        });
        for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
          button.addEventListener(type, event => end(event.pointerId));
        }
      };

      document.querySelectorAll('[data-move]').forEach(button => {
        const direction = button.dataset.move.split(',').map(Number);
        bindHold(button, pointer => {
          touchMoves.set(pointer, direction);
          updateDirection();
        }, pointer => {
          touchMoves.delete(pointer);
          updateDirection();
        });
      });
      bindHold(document.getElementById('hud-block'), pointer => {
        guardPointers.add(pointer);
        syncGuard();
      }, pointer => {
        guardPointers.delete(pointer);
        syncGuard();
      });
    }

    const modalShortcuts = {
      KeyF: 'festival-modal', KeyM: 'map-modal', KeyI: 'inventory-modal',
      KeyC: 'stats-modal', KeyQ: 'quests-modal', KeyK: 'codex-modal'
    };

    function onKeyDown(event) {
      if (!gameRunning || event.altKey || event.ctrlKey || event.metaKey) return;
      if (photoView) {
        const keys={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
        if (event.code==='Escape') {event.preventDefault();leavePhotoMode();}
        else if (keys[event.code]) {event.preventDefault();adjustPhoto(...keys[event.code]);}
        else if (event.key==='+'||event.key==='-') adjustPhoto(0,0,event.key==='+'?-20:20);
        return;
      }
      const isEditing = event.target?.closest?.('input, textarea, select, [contenteditable]');
      const focusPanel=activeModalForFocus||(currentDialogueNPC?document.getElementById('dialogue-box'):null);
      if (focusPanel && event.code==='Tab') {
        const controls=[...focusPanel.querySelectorAll('button, input, select, summary, a[href]')].filter(el=>!el.disabled && el.getClientRects().length);
        const first=controls[0], last=controls.at(-1);
        if (first && ((event.shiftKey && (document.activeElement===first || !focusPanel.contains(document.activeElement))) || (!event.shiftKey && (document.activeElement===last || !focusPanel.contains(document.activeElement))))) {
          event.preventDefault();
          (event.shiftKey?last:first).focus();
        }
        return;
      }
      if (isEditing && event.code !== 'Escape') return;
      const code = remapCode(event.code);
      if (!code) return;
      if (code === 'Escape' && !event.repeat) {
        if (closeFieldToolbar(true)) return;
        if (isWorldInputBlocked()) {
          closeAllModals();
          closeDialogue();
        } else {
          toggleModal('pause-modal');
        }
        return;
      }

      if (isWorldInputBlocked()) {
        if (!event.repeat && currentDialogueNPC && code === 'KeyE') advanceDialogue();
        else if (!event.repeat && modalShortcuts[code] && document.getElementById(modalShortcuts[code]).style.display === 'flex') closeAllModals();
        return;
      }

      if (code==='Space' && event.target?.closest?.('summary')) return;
      if (code.startsWith('Arrow')) event.preventDefault();
      if (code === 'Space' && !event.target?.closest?.('button')) event.preventDefault();
      keys[code] = true;
      if (event.repeat) return;

      if (modalShortcuts[code]) toggleModal(modalShortcuts[code]);
      else if (code === 'KeyE') interactNearest();
      else if (code === 'KeyG') triggerHeroDance();
      else if (code === 'KeyB') openShop('market');
      else if (code === 'KeyT') talkToSpectralAlly();
      else if (code === 'KeyJ') performPlayerAttack();
      else if (code === 'KeyR') performSpinSkill();
      else if (duoEnabled && code==='Digit5') commandCompanion('arrow');
      else if (duoEnabled && code==='Digit6') commandCompanion('ward');
      else if (duoEnabled && code==='Digit7') commandCompanion('link');
      else if (code === 'Space' && !event.target?.closest?.('button')) triggerDodge();
      else if (code === 'ShiftLeft' || code === 'ShiftRight') syncGuard();
      else if (/^Digit[1-4]$/.test(code)) useAssignedShortcut(Number(code.at(-1)) - 1);
    }

    function onKeyUp(event) {
      delete keys[remapCode(event.code)];
      if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') syncGuard();
    }

    function onMouseDown(event) {
      if (!gameRunning || isWorldInputBlocked()) return;
      if (event.button === 0) {
        const target = painter.worldPosition(event.clientX, event.clientY);
        const dx = target.x - player.pos.x;
        const dz = target.z - player.pos.z;
        if (Math.hypot(dx, dz) > 0.5) {
          player.facing = Math.atan2(dx, dz);
          player.sprite.facing = player.facing;
        }
        performPlayerAttack();
      }
      else if (event.button === 2) {
        mouseGuard = true;
        syncGuard();
      }
    }

    function onMouseUp(event) {
      if (event.button === 2) {
        mouseGuard = false;
        syncGuard();
      }
    }

    function onMouseWheel(event) {
      if (!gameRunning || isWorldInputBlocked()) return;
      const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      const amount = Math.max(-80, Math.min(80, event.deltaY * units));
      setViewHeight(viewHeight + Math.round(amount * 0.6));
    }

    function updateCamera(dt, snap = false) {
      const blend = snap || !uiSettings.camera ? 1 : 1 - Math.exp(-dt * 11);
      const framing=!snap&&uiSettings.camera&&!reducedMotion;
      const a=framing&&duoEnabled&&partyCompanion.hp>0?partyCompanion:null;
      const gap=a?Math.hypot(a.pos.x-player.pos.x,a.pos.z-player.pos.z):0;
      const balance=a&&gap<7?.2:0;
      cameraFocus.x+=(player.pos.x+(a?a.pos.x-player.pos.x:0)*balance-cameraFocus.x)*blend;
      cameraFocus.z+=(player.pos.z+(a?a.pos.z-player.pos.z:0)*balance-cameraFocus.z)*blend;
      const zoom=framing&&uiSettings.resolution===100&&combatEffectTier===0&&combatTimeline.cameraAccent>0?1.035:1;
      combatCameraZoom+=(zoom-combatCameraZoom)*(snap||!framing?1:1-Math.exp(-dt*9));
      painter.centerAt(cameraFocus);
    }

    function onWindowResize() {
      if (!painter) return;
      const width = Math.max(1, window.innerWidth);
      const height = Math.max(1, window.innerHeight);
      const titleHeight = width > 820 ? 466 : 430;
      painter.resize(width, height, gameRunning ? viewHeight : titleHeight);
      if (gameRunning) painter.centerAt(cameraFocus);
    }

    let lastFrameTime = performance.now();
    const titleFocus = new WorldPoint();
    let nextDraw=0,lastDrawInterval=0;
    let studioSimulationTime=0;
    const studioFixedStep=1/60;
    function stepStudioSimulation(dt) {
      studioSimulationTime=Math.min(.10,studioSimulationTime+dt);
      while(studioSimulationTime>=studioFixedStep){
        updateSimulation(studioFixedStep);
        studioSimulationTime-=studioFixedStep;
      }
    }
    function canDrawFrame(now,paused) {
      const interval=paused?125:uiSettings.fps?1000/uiSettings.fps:0;
      if(interval!==lastDrawInterval){
        lastDrawInterval=interval;
        nextDraw=now;
      }
      if(!interval) return true;
      if(now+0.6<nextDraw) return false;
      nextDraw=now-nextDraw>interval*2?now+interval:nextDraw+interval;
      return true;
    }
    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.max(0,Math.min(.10,(now - lastFrameTime)*.001));
      lastFrameTime = now;
      if (document.hidden) {studioSimulationTime=0;return;}
      SafeGuard.safeRun('animate', () => {
        if(chronosDiagnostics && gameRunning) updateChronosDiagnostics(now);
        const time=showStudioGeometry?0:now*.001;
        if (gameRunning) {
          pollInfinityGamepad();
          updateChronosBenchmark(now);
          const paused=isAnyModalOpen()||Boolean(photoView)||Boolean(chronosBenchmark&&!chronosBenchmark.live)||showStudioGeometry;
          const simulationStart=chronosBenchmark?performance.now():0;
          if(!paused) stepStudioSimulation(dt);
          else {
            studioSimulationTime=0;
            if(wayfinder.search&&document.getElementById('map-modal').style.display==='flex'){
              updateWayfinder(dt);
              if(!wayfinder.search) renderWayfinderMap();
            }
          }
          if(chronosBenchmark)chronosBenchmark.pendingSimulationMs+=performance.now()-simulationStart;
          updateBattleOutcome(now);
          if(canDrawFrame(now,paused&&!photoView&&!chronosBenchmark)) {
            const sample=chronosDiagnostics||uiSettings.adaptiveEffects||chronosBenchmark;
            const renderStart=sample?performance.now():0;
            painter.render(world,chronosBenchmark?.focus||photoView?.focus||cameraFocus,currentSeasonIdx,time);
            syncCharacterLabels();
            if(chronosBenchmark)recordChronosBenchmark(now,performance.now()-renderStart);
            if(chronosDiagnostics)recordChronosDiagnostics(now,performance.now()-renderStart);
            if (sample) measureCombatFrame(now,performance.now()-renderStart,paused);
          }
        } else {
          const shift = Math.min(12, Math.max(0, (window.innerWidth - 530) * 0.022));
          titleFocus.set(-shift + (!uiSettings.camera ? 0 : Math.sin(time * 0.38) * 1.8), 48);
          for (const npc of legacyResidents) npc.sprite.update(dt);
          if(canDrawFrame(now,false)) {
            const season=titleSeason(time);
            paintSeasonPreview(time,season);
            painter.render(world,titleFocus,season,time,true);
          }
        }
      });
    }

    function showStartupError() {
      document.getElementById('game-loading').hidden=true;
      const message = document.getElementById('startup-error');
      message.textContent = 'Chronos não conseguiu iniciar. Recarregue a página em um navegador com suporte a Canvas 2D.';
      message.hidden = false;
    }

    window.addEventListener('DOMContentLoaded', async () => {
      document.getElementById('btn-new-game').disabled = true;
      paintHUDIcons();
      bindWayfinder();
      void restorePhotoAlbum();
      document.addEventListener('pointerdown',event=>{
        if (!event.target.closest('#bottom-hud')) closeFieldToolbar(false);
      });
      await Promise.all([loadHeroReferenceImages(),loadCastAtlas(),loadResidentsAtlas()]);
      const previewGen = new SpriteGenerator();
      previewGen.renderPortraitToCanvas(document.getElementById('preview-bjorn'), 'bjorn');
      previewGen.renderPortraitToCanvas(document.getElementById('preview-agnes'), 'agnes');
      restoreSettings();
      applySeasonChoice(uiSettings.season);
      document.querySelectorAll('[data-season]').forEach(button=>{
        button.onclick=()=>applySeasonChoice(button.dataset.season,true);
      });
      restoreStoredSaves();
      bindSaveUI();
      bindTouchControls();
      bindInteractionLayout();
      document.getElementById('save-import').addEventListener('change', importGameProgress);
      SafeGuard.safeRun('initGame', initGame);
      applySettings();
      if (!world || !painter || residentDirectory.size!==npcs.length || !legacyResidents.length
        || npcs.length!==residentsData.residents.length+legacyResidents.length || expeditionSites.length!==expeditionStones.length) {
        showStartupError();
        return;
      }
      document.getElementById('btn-new-game').disabled = false;
      document.getElementById('game-loading').hidden=true;
      requestAnimationFrame(animate);
    });
