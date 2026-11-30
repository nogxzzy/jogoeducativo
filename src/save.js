    const worldSaveFlags = {
      chests: 'opened',
      bells: 'rung',
      moonRunes: 'lit',
      rareFlowers: 'collected',
      farmerClues: 'found',
      riverInscriptions: 'read',
      festivalEggs: 'found',
      doors: 'isOpen'
    };

    function buildSavePayload() {
      return {
        version: 9,
        party:saveParty(),
        echoes:readEchoLedger(echoLedger),
        chronicle: JSON.parse(JSON.stringify(chronicle)),
        live: {weather:weatherState, weatherTimer,eventTimer,facing:player.facing,
          raid: raidActive ? enemies.filter(enemy=>enemy.raid).map(e=>({hp:e.hp,x:e.pos.x,z:e.pos.z})) : []},
        waypoint:mapWaypoint?{...mapWaypoint}:null,
        timestamp: Date.now(),
        name: player.name,
        outfit: player.outfit,
        level: player.level,
        exp: player.exp,
        nextExp: player.nextExp,
        statPoints: player.statPoints,
        zeny: player.zeny,
        reputation: player.reputation,
        stats: { ...player.stats },
        hp: player.hp,
        sp: player.sp,
        pos: { x: player.pos.x, z: player.pos.z },
        equipped: JSON.parse(JSON.stringify(player.equipped)),
        inventory: player.inventory.map(row => ({ ...row })),
        rewardInbox: rewardInbox.map(row => ({ ...row })),
        questEventCounts: { ...questEventCounts },
        discoveredRegions: Array.from(discoveredRegions),
        discoveredSecrets: Array.from(discoveredSecrets),
        unlockedAchievements: Array.from(unlockedAchievements),
        collectedRelics: Array.from(collectedRelics),
        claimedRewards: Array.from(claimedRewards),
        activeHeroTitle,
        currentSeasonIdx,
        worldDay,
        villageUpgrades: { ...world.villageUpgrades },
        worldProgress: {
          flags: Object.fromEntries(Object.entries(worldSaveFlags).map(([collection, flag]) =>
            [collection, world[collection].flatMap((entry, index) => entry[flag] ? [index] : [])]
          )),
          statueSequence: [...world.statueSequence],
          impossibleChestOpened: world.impossibleChest.timesOpened,
          crops: world.crops.map(crop => crop.growth)
        },
        festivalState: JSON.parse(JSON.stringify(festivalState)),
        spectralAlly: { active: spectralAlly.active, rank: spectralAlly.rank, hp: spectralAlly.hp },
        quests: quests.map(q => ({ id: q.id, status: q.status, progress: q.progress })),
        worldClockMinutes
      };
    }

    function validateSaveData(raw) {
      return Boolean(raw && [7, 8, 9].includes(raw.version) && typeof raw.name === 'string'
        && Number.isFinite(raw.level) && Number.isFinite(raw.zeny)
        && Number.isFinite(raw.pos?.x) && Number.isFinite(raw.pos?.z)
        && raw.stats && ['str','agi','vit','int','dex','luk'].every(key => Number.isFinite(raw.stats[key]))
        && Array.isArray(raw.inventory)
        && raw.inventory.length <= 1024
        && raw.inventory.every(stack => stack && typeof stack.id === 'string' && Object.hasOwn(ITEMS_DB, stack.id)
          && Number.isInteger(stack.qty) && stack.qty > 0 && stack.qty <= 9999
          && (stack.refine === undefined || (Number.isInteger(stack.refine) && stack.refine >= 0 && stack.refine <= 99)))
        && Array.isArray(raw.quests)
        && raw.quests.some(quest => quest?.id === 'q1')
        && (raw.version!==9 || (raw.worldProgress?.flags && raw.chronicle && Array.isArray(raw.chronicle.talents)
          && raw.live && Array.isArray(raw.live.raid) && Number.isFinite(raw.worldClockMinutes)
          && Number.isFinite(raw.hp) && Number.isFinite(raw.sp) && Array.isArray(raw.rewardInbox))));
    }

    function exportGameProgress() {
      if (!gameRunning) return;
      const file = new Blob([encodeSave(buildSavePayload())], { type: 'application/json' });
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'chronos-partida.json';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }

    async function importGameProgress(event) {
      const input = event.currentTarget;
      const file = input.files[0];
      input.value = '';
      if (!file || !gameRunning) return;
      const epoch=++importEpoch;
      let data;
      try {
        if (file.size > 1024 * 1024) throw new Error('Arquivo maior que 1 MB');
        data = decodeSave(await file.text());
        if (!data) throw new Error('Formato incompatível ou integridade inválida');
      } catch (err) {
        showToast('Arquivo inválido. Escolha um salvamento JSON do Chronos.');
        return;
      }
      if (epoch!==importEpoch) return;
      if (loadGameProgress(data)) saveGameProgress(true);
    }

    function restoreWorldProgress(data) {
      const flags = data.worldProgress?.flags;
      for (const [collection, flag] of Object.entries(worldSaveFlags)) {
        const indexes = flags?.[collection];
        const selected = new Set(Array.isArray(indexes) ? indexes : []);
        world[collection].forEach((entry, index) => { entry[flag] = selected.has(index); });
      }

      // Versões anteriores guardavam a contagem, mas não a posição dos ovos.
      if (!Array.isArray(flags?.festivalEggs)) {
        world.festivalEggs.forEach((egg, index) => { egg.found = index < data.festivalState?.eggsFound; });
      }
      if (!Array.isArray(flags?.bells) && discoveredSecrets.has('harmonic_melody')) world.bells.forEach(bell => { bell.rung = true; });
      if (!Array.isArray(flags?.moonRunes) && discoveredSecrets.has('moon_secret')) world.moonRunes.forEach(rune => { rune.lit = true; });
      if (!Array.isArray(flags?.riverInscriptions) && discoveredSecrets.has('invisible_island')) world.riverInscriptions.slice(0, 2).forEach(inscription => { inscription.read = true; });

      for (const door of world.doors) door.collider.active = !door.isOpen;
      world.crops.forEach((crop, index) => {
        crop.growth = SafeGuard.clampNum(data.worldProgress?.crops?.[index], 0, 1, crop.initialGrowth);
      });
      world.invisibleIslandUnlocked = world.riverInscriptions.filter(inscription => inscription.read).length >= 2;
      world.devRoomPortal.visible = discoveredSecrets.has('hidden_dev') || discoveredSecrets.has('moon_secret');

      const statueOrder = ['sun', 'moon', 'star'];
      const sequence = data.worldProgress?.statueSequence;
      world.statueSequence = Array.isArray(sequence) && sequence.length <= statueOrder.length
        && sequence.every((id, index) => id === statueOrder[index]) ? [...sequence] : [];
      world.statues.forEach(statue => {
        statue.active = world.statueSequence.includes(statue.id);
      });

      const chest = world.impossibleChest;
      chest.timesOpened = Math.trunc(SafeGuard.clampNum(data.worldProgress?.impossibleChestOpened, 0, 999999, 0));
      chest.spotIdx = chest.timesOpened % chest.spots.length;
      const spot = chest.spots[chest.spotIdx];
      chest.x = spot.x;
      chest.z = spot.z;
      world.duck.completed = discoveredSecrets.has('legendary_duck');
      world.duck.stepIdx = world.duck.completed ? world.duck.waypoints.length - 1 : 0;
      const duckSpot = world.duck.waypoints[world.duck.stepIdx];
      world.duck.pos.set(duckSpot.x, duckSpot.z);
    }

    function loadGameProgress(data = readValidSaveObject()) {
      data=normalizeLegacySave(data);
      if (!gameRunning || !validateSaveData(data)) {
        showToast('Nenhuma partida válida encontrada.');
        return false;
      }

      return SafeGuard.safeRun('loadGameProgress', () => {
        const savedName = typeof data.name === 'string' ? data.name.trim().slice(0, 18) : '';
        player.outfit = data.outfit === 'agnes' ? 'agnes' : 'bjorn';
        player.name = savedName || (player.outfit === 'agnes' ? 'Agnes' : 'Bjorn');
        player.level = Math.trunc(SafeGuard.clampNum(data.level, 1, 99, 1));
        player.exp = SafeGuard.clampNum(data.exp, 0, 999999, 0);
        player.nextExp = SafeGuard.clampNum(data.nextExp, 100, 999999, 100);
        player.statPoints = Math.trunc(SafeGuard.clampNum(data.statPoints, 0, 500, 0));
        player.zeny = Math.trunc(SafeGuard.clampNum(data.zeny, 0, 9999999, 250));
        player.reputation = SafeGuard.clampNum(data.reputation, 0, 100, 50);

        for (const key of Object.keys(player.stats)) {
          player.stats[key] = Math.trunc(SafeGuard.clampNum(data.stats[key], 1, 99, 5));
        }
        for (const slot of Object.keys(player.equipped)) {
          const saved = data.equipped?.[slot];
          const id = typeof saved === 'string' ? saved : saved?.id;
          const valid = typeof id === 'string' && Object.hasOwn(ITEMS_DB, id) && ITEMS_DB[id].slot === slot;
          player.equipped[slot] = valid
            ? (typeof saved === 'object' ? { id, refine: Math.trunc(SafeGuard.clampNum(saved.refine, 0, 99, 0)) } : id)
            : null;
        }
        restoreCareer(data.chronicle);
        echoLedger=readEchoLedger(data.echoes);
        echoLens=null;
        player.inventory = normalizeInventory(data.inventory);
        rewardInbox = normalizeInventory(Array.isArray(data.rewardInbox) ? data.rewardInbox : []);
        for (const stack of player.inventory.splice(inventorySlots)) {
          storeStack(rewardInbox,stack,Infinity);
        }

        const restoreSet = (target, items) => {
          target.clear();
          if (Array.isArray(items)) items.filter(item => typeof item === 'string').forEach(item => target.add(item));
        };
        restoreSet(discoveredRegions, data.discoveredRegions);
        for (const id of discoveredRegions) if (!REGIONS_DB.some(r=>r.id===id)) discoveredRegions.delete(id);
        discoveredRegions.add('village');
        restoreSet(discoveredSecrets, data.discoveredSecrets);
        restoreSet(unlockedAchievements, data.unlockedAchievements);
        restoreSet(collectedRelics, data.collectedRelics);
        restoreSet(claimedRewards, data.claimedRewards);
        newlyAcquiredItems.clear();
        activeHeroTitle = typeof data.activeHeroTitle === 'string' ? data.activeHeroTitle.slice(0, 50) : 'Aprendiz de Chronos';

        restoreWorldProgress(data);
        for (const key of Object.keys(world.villageUpgrades)) {
          world.villageUpgrades[key] = data.villageUpgrades?.[key] === true;
        }

        const savedFestival = data.festivalState;
        festivalState.phase = savedFestival?.phase === 'active' ? 'active' : 'idle';
        festivalState.editionsCompleted = Math.trunc(SafeGuard.clampNum(savedFestival?.editionsCompleted, 0, 999999, 0));
        festivalState.points = Math.trunc(SafeGuard.clampNum(savedFestival?.points, 0, 9999999, 0));
        festivalState.danceUnlocked = savedFestival?.danceUnlocked === true;
        festivalState.mysterySolved = savedFestival?.mysterySolved === true;
        for (const game of Object.keys(festivalState.completedGames)) {
          festivalState.completedGames[game] = savedFestival?.completedGames?.[game] === true;
        }
        festivalState.winsCount = Object.values(festivalState.completedGames).filter(Boolean).length;
        festivalState.eggsFound = world.festivalEggs.filter(egg => egg.found).length;
        clearRaid();
        syncFestivalPresentation();

        const savedQuests = new Map((Array.isArray(data.quests) ? data.quests : []).filter(Boolean).map(q => [q.id, q]));
        quests = INITIAL_QUESTS.map(defaultQuest => {
          const saved = savedQuests.get(defaultQuest.id);
          const status = ['locked', 'active', 'ready', 'completed'].includes(saved?.status) ? saved.status : defaultQuest.status;
          const progress = SafeGuard.clampNum(saved?.progress, 0, defaultQuest.required, defaultQuest.progress);
          return { ...defaultQuest, status, progress };
        });

        restoreQuestObjectives(data);
        const px = SafeGuard.clampNum(data.pos?.x, -164, 164, 0);
        const pz = SafeGuard.clampNum(data.pos?.z, -164, 164, 54);
        const validPosition = !world.isPointBlocked(px, pz, 0.42);
        const refuge=validPosition?null:studioLotArrival(world,px,pz)||frontierArrival(px,pz);
        const x = validPosition ? px : refuge?.x??0;
        const z = validPosition ? pz : refuge?.z??54;
        player.pos.set(x, z);
        prepareParty(data.party);
        player.hp = SafeGuard.clampNum(data.hp, 1, player.getMaxHP(), player.getMaxHP());
        player.sp = SafeGuard.clampNum(data.sp, 0, player.getMaxSP(), player.getMaxSP());
        player.dodgeTimer = player.attackCooldown = player.skillCooldown = player.invulnTimer = player.danceTimer = 0;
        clearTransientCombat();

        spectralAlly.active = data.spectralAlly?.active === true;
        spectralAlly.rank = Math.trunc(SafeGuard.clampNum(data.spectralAlly?.rank, 1, 5, 1));
        spectralAlly.maxHp = 150 + spectralAlly.rank * 45;
        spectralAlly.hp = SafeGuard.clampNum(data.spectralAlly?.hp, 0, spectralAlly.maxHp, spectralAlly.maxHp);
        if (spectralAlly.active && !spectralAlly.sprite) {
          spectralAlly.sprite = createCastSprite(spectralAlly.id,'ghost_knight',2.5,true);
        }
        if (spectralAlly.sprite) {
          spectralAlly.pos.set(x - 1.8, z - 1.2);
          spectralAlly.sprite.visible = spectralAlly.active;
          spectralAlly.sprite.update(0);
        }

        worldClockMinutes = SafeGuard.clampNum(data.worldClockMinutes, 0, 1439.999, 480);
        worldDay = Math.trunc(SafeGuard.clampNum(data.worldDay, 1, 999999, 1));
        weatherState = worldWeatherNames.has(data.live?.weather) ? data.live.weather : 'Céu Limpo';
        weatherTimer = SafeGuard.clampNum(data.live?.weatherTimer,0,75,0);
        eventTimer = SafeGuard.clampNum(data.live?.eventTimer,0,150,0);
        player.facing = SafeGuard.clampNum(data.live?.facing,-Math.PI,Math.PI,0);
        if (data.live?.raid?.length === 2) {
          triggerWorldEventNow(false,true);
          enemies.filter(e=>e.raid).forEach((enemy,i)=>{
            const snapshot=data.live.raid[i];
            enemy.pos.set(SafeGuard.clampNum(snapshot?.x,-164,164,enemy.pos.x),SafeGuard.clampNum(snapshot?.z,-164,164,enemy.pos.z));
            enemy.hp=SafeGuard.clampNum(snapshot?.hp,0,enemy.maxHp,enemy.maxHp);
            if (enemy.hp===0) { enemy.state='DEAD'; enemy.sprite.setState('dead'); }
          });
        }
        currentSeasonIdx = Math.trunc(SafeGuard.clampNum(data.currentSeasonIdx, 0, SEASONS_DB.length - 1, 0));
        const fixedSeason=selectedWorldSeason();
        if(fixedSeason>=0 && fixedSeason!==currentSeasonIdx) {
          currentSeasonIdx=fixedSeason;
          if(!seasonLooks[fixedSeason].weather.includes(weatherState)) weatherState=seasonLooks[fixedSeason].weather[0];
        }
        lightingMinute=-1;
        clearBreathClouds();

        player.sprite.setState('idle');
        refreshPlayerSpriteAppearance();
        nextAutosave=30;
        setAudioRegion();
        closeAllModals();
        closeDialogue();
        syncPlayerPosition();
        restoreWayfinderDestination(data.waypoint);
        updateHUD();
        drawMinimap();
        showToast('Partida carregada.');
        return true;
      }, false);
    }

    function loadSavedGameFromTitle() {
      const data = readValidSaveObject();
      if (data && startNewGame(true)) loadGameProgress(data);
    }

    /* =========================================================================
     * 12. TESTES DE REGRESSÃO
     * ========================================================================= */
