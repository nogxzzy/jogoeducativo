    function findNearestInteractable() {
      let best = null;
      let closest = Infinity;
      const look = (kind, obj, range, pos = obj) => {
        const distance = Math.hypot(pos.x - player.pos.x, pos.z - player.pos.z);
        const notice = Math.min(0.48, Math.max(0, (player.stats.perception-5)*0.045));
        if (distance >= range + notice || distance >= closest) return;
        best = { kind, obj };
        closest = distance;
      };
      for (const npc of legacyResidents) if (npc.sprite.visible) look('npc', npc, 3.5, npc.pos);
      for (const npc of collectResidents(player.pos.x,player.pos.z,4,4,promptResidentCandidates)) look('npc',npc,3.5,npc.pos);
      if (festivalState.phase === 'active') {
        for (const egg of world.festivalEggs) if (!egg.found) look('festival_egg', egg, 2.8);
      }
      for (const door of world.doors) look('door', door, 2.8);
      for (const chest of world.chests) if (!chest.opened) look('chest', chest, 2.6);
      for (const portal of world.portals) look('portal', portal, 2.8);
      for (const crop of world.crops) look('crop', crop, 2.3);
      for (const animal of world.animals) look('animal', animal, 2.8, animal.pos);
      for (const bell of world.bells) look('bell', bell, 2.8);
      for (const statue of world.statues) look('statue', statue, 2.8);
      look('watching_tree', world.watchingTree, 3);
      look('impossible_chest', world.impossibleChest, 2.8);
      for (const rune of world.moonRunes) look('moon_rune', rune, 2.8);
      if (world.nightDoor.visible) look('nocturnal_door', world.nightDoor, 3.2);
      look('secret_book', world.secretBook, 2.8);
      if (world.devRoomPortal.visible) look('dev_portal', world.devRoomPortal, 3);
      if (world.mirage.visible) look('mirage_city', world.mirage, 4.5);
      if (world.invisibleIslandUnlocked) look('invisible_island', { x: 52, z: 14 }, 4.5);
      for (const flower of world.rareFlowers) if (!flower.collected) look('rare_flower', flower, 2.6);
      for (const clue of world.farmerClues) if (!clue.found) look('farmer_clue', clue, 2.6);
      for (const note of world.riverInscriptions) look('river_inscription', note, 2.6);
      look('ally_altar', world.allyAltar, 3.2);
      if(chronicle.expedition.phase==='explore') for (const site of expeditionSites) {
        if (!chronicle.expedition.stones.includes(site.id)) look('expedition',site,2.45);
      }
      for (const site of echoSitesForPlayer()) look('echo',site,2.55);
      for (const site of infinityRestPlaces) look('rest',site,2.5);
      for (const site of infinityFerryPlaces) look('ferry',site,2.4);
      for (const site of activitySites) look('activity',site,2.55);
      for (const site of historicalSites) {
        if (site.house) {
          const house=world.houses.find(h=>h.id===site.house);
          if (!(player.pos.x>house.minX && player.pos.x<house.maxX && player.pos.z>house.minZ && player.pos.z<house.maxZ)) continue;
        }
        look('historical',site,2.5);
      }
      return best;
    }

    function interactNearest() {
      if (!gameRunning || isAnyModalOpen()) return;
      if (document.getElementById('dialogue-box').style.display === 'flex') {
        advanceDialogue();
        return;
      }
      const target = findNearestInteractable();
      if (!target) return;

      if(target.kind==='echo') openEchoPlace(target.obj.id);
      else if(target.kind==='rest') openInfinityRest(target.obj);
      else if(target.kind==='ferry') useInfinityFerry(target.obj);
      else if(target.kind==='expedition') inspectExpeditionStone(target.obj);
      else if (target.kind === 'historical') {
        discoverHistoricalRecord(target.obj.record);
        openHistory(target.obj.record);
      } else if (target.kind === 'activity') {
        openActivity(target.obj);
      } else if (target.kind === 'npc') {
        openDialogue(target.obj);
      } else if (target.kind === 'festival_egg') {
        const egg = target.obj;
        egg.found = true;
        festivalState.eggsFound++;
        claimOnce(`festival-egg-${egg.index}`, () => { player.zeny += 60; });
        if (audio) audio.playDiscovery();
        emitFeedback('reward',egg);
        spawnFloatingText(player.pos, `🥚 Ovo Dourado (${festivalState.eggsFound}/6)!`, '#ffd166');
        showToast(`🥚 Você encontrou o Ovo Dourado #${egg.index + 1}! (${festivalState.eggsFound}/6)`);
        if (festivalState.eggsFound >= 6) {
          recordFestivalWin('eggs', 240, 250, 'fest_trophy', 1);
          showToast('Você encontrou os seis Ovos Dourados. O prêmio é concedido na primeira vitória.');
        }
      } else if (target.kind === 'door') {
        const door = target.obj;
        if (door.isOpen && Math.hypot(door.x - player.pos.x, door.z - player.pos.z) < door.collider.radius + 0.46) {
          showToast('Afaste-se da entrada para fechar a porta.');
          return;
        }
        door.isOpen = !door.isOpen;
        door.collider.active = !door.isOpen;
        wayfinderGeometry++;
        door.openChangedAt = performance.now() / 1000;
        emitFeedback('wood',door);
        if (audio) audio.playDoor();
        showToast(`🚪 ${target.obj.houseName}: Porta ${target.obj.isOpen ? 'aberta' : 'fechada'}.`);
      } else if (target.kind === 'chest') {
        const ch = target.obj;
        ch.opened = true;
        ch.openedAt = performance.now() / 1000;
        emitFeedback('reward',ch);
        player.zeny += ch.zeny;
        addItemToInventory(ch.item, ch.qty);
        advanceQuestProgress('open_chest', 1);
        if (ch.secretId) unlockSecret(ch.secretId, '🎁 Você encontrou o Baú Oculto atrás da Forja do Borin!');
        if (audio) audio.playLevelUp();
        showToast(`📦 Baú aberto! +${ch.zeny} Zeny e ${ITEMS_DB[ch.item]?.name || 'Tesouro'}!`);
      } else if (target.kind === 'portal') {
        const p = target.obj;
        player.pos.set(p.tx, p.tz);
        if (spectralAlly.active) spectralAlly.pos.set(p.tx - 2, p.tz);
        syncPlayerPosition();
        if (audio) audio.playRevive();
        showToast(`🌀 Teleportado via ${p.name}!`);
      } else if (target.kind === 'crop') {
        const cr = target.obj;
        if (cr.growth >= 0.85) {
          cr.growth = 0.25;
          addItemToInventory(cr.cropKey, 1);
          earnProfession('cultivation',1);
          advanceQuestProgress('harvest_crop', 1);
          if (audio) audio.playPotion();
          spawnFloatingText(new WorldPoint(cr.x, cr.z), `+1 ${cr.cropName}`, '#7bed9f');
          showToast(`🌾 Você colheu ${cr.cropName}!`);
        } else {
          cr.growth = Math.min(1.0, cr.growth + 0.35);
          if (audio) audio.playSplash();
          showToast(`💧 Você regou ${cr.cropName}! Crescimento acelerado.`);
        }
      } else if (target.kind === 'animal') {
        const an = target.obj;
        if (an.produce && an.readyTimer <= 0) {
          an.readyTimer = 25;
          addItemToInventory(an.produce, 1);
          advanceQuestProgress('collect_animal', 1);
          if (audio) audio.playPotion();
          spawnFloatingText(an.pos, `+1 ${an.produceName}`, '#ffd166');
          showToast(`🐾 Você coletou ${an.produceName} (${an.species})!`);
        } else {
          if (audio) audio.playUI();
          spawnFloatingText(an.pos, `❤️ ${an.species} feliz!`, '#ff8fa3');
        }
      } else if (target.kind === 'bell') {
        const b = target.obj;
        b.swingTimer = 2.0;
        if (audio) audio.playBell(b.index);
        if (!b.rung) {
          b.rung = true;
          advanceQuestProgress('ring_bell', 1);
          const count = world.bells.filter(x => x.rung).length;
          showToast(`🔔 Sino Antigo #${b.index + 1} (${b.region}) ressoou! (${count}/7 Sinos)`);
          if (count >= 7) {
            unlockSecret('harmonic_melody', '🎶 Os 7 Sinos Antigos entoaram a Melodia Celestial de Chronos! (+500 Zeny)');
            player.zeny += 500;
          }
          checkAchievements();
        } else {
          showToast(`🔔 O Sino de ${b.region} ecoa suavemente pelo vale.`);
        }
      } else if (target.kind === 'statue') {
        const st = target.obj;
        const expected = ['sun', 'moon', 'star'][world.statueSequence.length];
        if (st.id === expected) {
          st.active = true;
          world.statueSequence.push(st.id);
          if (audio) audio.playBell(world.statueSequence.length + 2);
          showToast(`🗿 ${st.name} ativada! (${world.statueSequence.length}/3)`);
          if (world.statueSequence.length === 3) {
            claimOnce('statue_puzzle', () => {
              grantRelic('relic_statue');
              player.zeny += 400;
              showToast('✨ Enigma das 3 Estátuas resolvido! (+400 Zeny e Selo do Sol, Lua e Estrela!)');
            });
          }
        } else {
          world.statueSequence = [];
          world.statues.forEach(s => { s.active = false; });
          if (audio) audio.playHurt();
          showToast('❌ Ordem incorreta! Pista: Observe o ciclo do céu (Sol -> Lua -> Estrela).');
        }
      } else if (target.kind === 'watching_tree') {
        if (unlockSecret('watching_tree', '🌳 A Árvore que Observa revelou seu tesouro oculto! (+250 Zeny e Poção Espectral!)')) {
          player.zeny += 250;
          addItemToInventory('revive_pot', 1);
        }
      } else if (target.kind === 'impossible_chest') {
        const ic = world.impossibleChest;
        ic.timesOpened++;
        ic.spotIdx = (ic.spotIdx + 1) % ic.spots.length;
        const nextSpot = ic.spots[ic.spotIdx];
        ic.x = nextSpot.x;
        ic.z = nextSpot.z;
        claimOnce(`impossible-chest-${(ic.spotIdx + ic.spots.length - 1) % ic.spots.length}`, () => {
          player.zeny += 180;
          addItemToInventory('spectral_essence', 1);
        });
        unlockSecret('impossible_chest', '🧰 O Baú Impossível concedeu seu tesouro e desapareceu para outro canto do mundo!');
      } else if (target.kind === 'moon_rune') {
        const mr = target.obj;
        if (!mr.lit) {
          mr.lit = true;
          if (audio) audio.playDiscovery();
          const litCount = world.moonRunes.filter(x => x.lit).length;
          showToast(`🌙 ${mr.name} despertada! (${litCount}/3 Pedras Lunares)`);
          if (litCount === 3) {
            unlockSecret('moon_secret', '🌙 O Segredo da Lua foi despertado! O Portal dos Programadores foi aberto!');
            grantRelic('relic_moon');
            if (world.devRoomPortal) world.devRoomPortal.visible = true;
          }
        }
      } else if (target.kind === 'nocturnal_door') {
        if (unlockSecret('nocturnal_door', '🚪 Você atravessou a Porta Noturna da Floresta Assombrada! (+350 Zeny e Essência Espectral!)')) {
          player.zeny += 350;
          addItemToInventory('spectral_essence', 2);
        } else {
          showToast('🚪 A energia lunar da Porta Noturna envolve você com serenidade.');
        }
      } else if (target.kind === 'secret_book') {
        unlockSecret('secret_book', '📖 O Grimório Antigo revelou mapas de passagens ocultas e o segredo das 3 Estátuas!');
        showToast('📖 Mensagem do Livro: "Sol ao amanhecer, Lua à meia-noite, Estrela na aurora; e atrás da cachoeira mora o Arquiteto."');
      } else if (target.kind === 'dev_portal') {
        if (unlockSecret('dev_room', '💻 Bem-vindo à Sala Secreta dos Programadores de Chronos!')) {
          grantRelic('relic_code');
          player.zeny += 500;
        }
        showToast('💻 Mensagem Secreta: "Obrigado por explorar cada pixel de Chronos! — Equipe Dev"');
      } else if (target.kind === 'mirage_city') {
        advanceQuestProgress('find_mirage_city', 1);
        showToast('🏙️ Você alcançou a Miragem de Chronos! Fale com Mestre Elias para concluir a descoberta!');
      } else if (target.kind === 'invisible_island') {
        unlockSecret('invisible_island', '🏝️ Você pisou na Ilha Invisível de Chronos!');
        grantRelic('relic_island');
      } else if (target.kind === 'rare_flower') {
        target.obj.collected = true;
        advanceQuestProgress('collect_rare_flower', 1);
        if (audio) audio.playPotion();
        showToast('🌻 Flor Solar Rara coletada com cuidado!');
      } else if (target.kind === 'farmer_clue') {
        target.obj.found = true;
        advanceQuestProgress('find_farmer_clue', 1);
        if (audio) audio.playUI();
        showToast(`🔍 ${target.obj.text}`);
      } else if (target.kind === 'river_inscription') {
        if (!target.obj.read) {
          target.obj.read = true;
          advanceQuestProgress('read_river_lore', 1);
          if (!world.invisibleIslandUnlocked && world.riverInscriptions.filter(x => x.read).length >= 2) {
            world.invisibleIslandUnlocked = true;
            showToast('🏝️ As inscrições revelaram uma Ponte de Cristal para a Ilha Invisível a leste (52, 14)!');
          }
        }
        if (audio) audio.playUI();
        discoverHistoricalRecord('rio');
        showToast(`📜 ${target.obj.text}`);
      } else if (target.kind === 'ally_altar') {
        if (spectralAlly.active) {
          claimOnce('ally_memory_altar', () => {
            advanceQuestProgress('ally_memory', 1);
            spectralAlly.rank = Math.min(5, spectralAlly.rank + 1);
            spectralAlly.maxHp = 150 + spectralAlly.rank * 45;
            spectralAlly.hp = spectralAlly.maxHp;
            audio?.playRevive();
            showToast('👻 Sir Aldebaran recuperou suas memórias antigas.');
            checkAchievements();
          });
        } else {
          showToast('👻 Invoque Sir Aldebaran com a Poção Espectral [3] diante deste altar!');
        }
      }
    }

    function getActiveLinesForNPC(npc) {
      if (npc.genesis) return [socialGreeting(npc)];
      const regular=festivalState.phase==='active' && npc.festivalLines ? npc.festivalLines : npc.lines;
      const variation=contextualLine(npc);
      return variation ? [variation,...regular] : regular;
    }

    function openDialogue(npc) {
      if (currentDialogueNPC===npc) return;
      currentDialogueNPC = npc;
      dialogueLineIdx = 0;
      if (audio) audio.playUI();

      onStoryConversation(npc);
      if (npc.id === 'elder') advanceQuestProgress('talk_elder', 1);
      if (npc.id === 'alchemist') advanceQuestProgress('talk_alchemist', 1);
      if (npc.id === 'knight_roland') advanceQuestProgress('talk_roland', 1);
      if (npc.id === 'dev_npc') {
        unlockSecret('hidden_dev');
        if (world.devRoomPortal) world.devRoomPortal.visible = true;
      }
      if (npc.id === 'friendly_ghost') {
        if (unlockSecret('friendly_ghost')) addItemToInventory('spectral_essence', 1);
      }
      if (npc.id === 'secret_merchant') {
        unlockSecret('secret_merchant');
      }
      if (npc.id === 'festival_bard') {
        festivalState.danceUnlocked = true;
        if (unlockSecret('festival_bard')) {
          addItemToInventory('fest_lute', 1);
          showToast('🪕 O Bardo Lírico entregou o Alaúde da Melodia Secreta e ensinou a Dança [G]!');
        }
      }

      renderCastPortrait(document.getElementById('dialogue-portrait'),npc.id,npc.type);
      document.getElementById('dlg-npc-name').textContent = npc.name;
      beginResidentDialogue(npc);
      document.getElementById('dlg-npc-routine').textContent = npc.routineLabel || 'Ativo';
      const lines = getActiveLinesForNPC(npc);
      document.getElementById('dlg-text').textContent = lines[0];

      renderDialogueActions(npc);
      renderResidentActions(npc);
      document.getElementById('dialogue-box').style.display = 'flex';
      clearPlayerInput();
      syncHUDOverlay();
      document.getElementById('dialogue-close').focus({preventScroll:true});
    }

    function renderDialogueActions(npc) {
      const actions = document.getElementById('dlg-actions');
      actions.innerHTML = '';

      const makeActionBtn = (label, primary, fn, extraClass = '') => {
        const b = document.createElement('button');
        b.className = `ro-btn ${primary ? 'ro-btn-primary' : ''} ${extraClass}`;
        b.textContent = label;
        b.onclick = fn;
        return b;
      };

      addStoryDialogueActions(npc,actions,makeActionBtn);
      addExpeditionDialogue(npc,actions,makeActionBtn);
      addEchoRumor(npc,actions,makeActionBtn);
      const lines = getActiveLinesForNPC(npc);
      if (dialogueLineIdx < lines.length - 1) {
        actions.appendChild(makeActionBtn('Próximo ▶', false, advanceDialogue));
      }

      const npcQuests = quests.filter(q => q.npcId === npc.id && q.status !== 'completed' && q.status !== 'locked');
      npcQuests.forEach(q => {
        if (q.status === 'ready') {
          if (q.quiz) {
            actions.appendChild(makeActionBtn(`🧠 Desafio: ${q.title}`, true, () => showQuestQuizInDialogue(q)));
          } else {
            actions.appendChild(makeActionBtn(`🎁 Concluir: ${q.title}`, true, () => completeQuest(q.id)));
          }
        } else {
          actions.appendChild(makeActionBtn(`📜 Missão: ${q.title} (${q.progress}/${q.required})`, false, () => {
            document.getElementById('dlg-text').textContent = `[${q.historyTopic}] ${q.desc} — Aprendizado: ${q.historyLesson}`;
          }));
        }
      });

      if (npc.id === 'elder') {
        actions.appendChild(makeActionBtn('🏮 Festival da Vila [F]', false, () => { closeDialogue(); toggleModal('festival-modal'); }, 'ro-btn-festival'));
      } else if (npc.id === 'guild') {
        actions.appendChild(makeActionBtn('Abrir banca da feira',false,()=>openShop('market')));
      } else if (npc.id === 'merchant') {
        actions.appendChild(makeActionBtn('🏪 Abrir Mercado da Guilda', true, () => { closeDialogue(); openShop('market'); }));
      } else if (npc.id === 'blacksmith') {
        actions.appendChild(makeActionBtn('⚒️ Abrir Forja & Refino', true, () => { closeDialogue(); openShop('weapons'); }));
      } else if (npc.id === 'alchemist') {
        actions.appendChild(makeActionBtn('⚗️ Laboratório & Cajados', true, () => { closeDialogue(); openShop('alchemy'); }));
        actions.appendChild(makeActionBtn('👻 Invocar/Curar Sir Aldebaran', false, () => { closeDialogue(); useRevivePotion(); }));
      } else if (npc.id === 'baker') {
        actions.appendChild(makeActionBtn('🥖 Abrir Padaria & Receitas', true, () => { closeDialogue(); openShop('bakery'); }));
      } else if (npc.id === 'knight_roland') {
        actions.appendChild(makeActionBtn('🛡️ Arsenal Real', true, () => { closeDialogue(); openShop('armors'); }));
      } else if (npc.id === 'filho_lucas') {
        actions.appendChild(makeActionBtn('🐎 Estábulo & Suprimentos Rurais', true, () => { closeDialogue(); openShop('stable'); }));
      } else if (npc.id === 'secret_merchant') {
        actions.appendChild(makeActionBtn('🎭 Loja Secreta das Sombras', true, () => { closeDialogue(); openShop('weapons'); }));
      }

      if (!npc.genesis) actions.appendChild(makeActionBtn('Encerrar', false, closeDialogue));
    }

    function advanceDialogue() {
      if (!currentDialogueNPC || document.querySelector('#dlg-actions .quiz-option-btn')) return;
      if (socialMode || currentDialogueNPC.genesis) {
        if (document.getElementById('dlg-text').textContent===currentDialogueNPC.social.lines.farewell) closeDialogue();
        else speakWithResident(currentDialogueNPC,'chat');
        return;
      }
      const lines = getActiveLinesForNPC(currentDialogueNPC);
      if (dialogueLineIdx < lines.length - 1) {
        dialogueLineIdx++;
        document.getElementById('dlg-text').textContent = lines[dialogueLineIdx];
        renderDialogueActions(currentDialogueNPC);
      } else {
        closeDialogue();
      }
    }

    function showQuestQuizInDialogue(q) {
      document.getElementById('dlg-text').textContent = q.quiz.question;
      const actions = document.getElementById('dlg-actions');
      document.getElementById('dlg-social').hidden = true;
      actions.innerHTML = '';
      q.quiz.options.forEach((opt, idx) => {
        const b = document.createElement('button');
        b.className = 'quiz-option-btn';
        b.textContent = `${idx + 1}. ${opt}`;
        b.onclick = () => {
          if (idx === q.quiz.correct) {
            showToast(`✅ ${q.quiz.feedback}`);
            completeQuest(q.id);
          } else {
            if (audio) audio.playHurt();
            showToast('❌ Resposta incorreta! Releia a dica histórica e tente novamente.');
          }
        };
        actions.appendChild(b);
      });
    }

    function closeDialogue() {
      const dialogue=document.getElementById('dialogue-box');
      dialogue.style.display = 'none';
      delete dialogue.dataset.emotion;
      document.getElementById('dlg-social').hidden = true;
      currentDialogueNPC = null;
      socialMode = false;
      if (dialogueOpener?.isConnected) dialogueOpener.focus({preventScroll:true});
      dialogueOpener = null;
      syncHUDOverlay();
    }

    function talkToSpectralAlly() {
      if (!spectralAlly.active) {
        showToast('👻 Use a Poção da Ressurreição Espectral [3] para invocar Sir Aldebaran!');
        return;
      }
      const line = spectralAlly.dialogues[spectralAlly.dialogueIdx % spectralAlly.dialogues.length];
      spectralAlly.dialogueIdx++;
      if (audio) audio.playGhostHowl();
      spawnFloatingText(spectralAlly.pos, '💬 Sir Aldebaran', '#64dfdf');
      showToast(`👻 Sir Aldebaran: "${line}"`);
    }

    function openCompanionPanel() {
      closeAllModals();
      const el = document.getElementById('codex-modal');
      if (el) {
        el.style.display = 'flex';
        syncHUDOverlay();
        renderCodexModal('companion');
      }
    }

    function useRevivePotion() {
      const slot = player.inventory.find(s => s.id === 'revive_pot');
      if (!slot || slot.qty <= 0) {
        showToast('⚠️ Sem Poção da Ressurreição Espectral! Compre na Alquimista Morgana.');
        return;
      }
      slot.qty--;
      if (slot.qty <= 0) player.inventory = player.inventory.filter(s => s !== slot);

      spectralAlly.active = true;
      spectralAlly.maxHp = 150 + spectralAlly.rank * 45;
      spectralAlly.hp = spectralAlly.maxHp;
      spectralAlly.pos.set(player.pos.x - 1.8, player.pos.z - 1.2);

      if (!spectralAlly.sprite) {
        spectralAlly.sprite=createCastSprite(spectralAlly.id,'ghost_knight',2.5,true);
      }
      spectralAlly.sprite.visible = true;
      spectralAlly.sprite.setState('idle');

      advanceQuestProgress('summon_ghost_ally', 1);
      if (audio) audio.playRevive();
      spawnFloatingText(spectralAlly.pos, '👻 Sir Aldebaran Invocado!', '#64dfdf');
      showToast('👻 Sir Aldebaran, o Cavaleiro Fantasma, ergueu-se ao seu lado!');
      updateHUD();
    }

    function upgradeSpectralAlly() {
      if (!spectralAlly.active) {
        showToast('👻 Invoque Sir Aldebaran primeiro com a tecla [3]!');
        return;
      }
      if (spectralAlly.rank >= 5) {
        showToast('⭐ Sir Aldebaran já atingiu o Rank Máximo (Rank 5)!');
        return;
      }
      const essSlot = player.inventory.find(s => s.id === 'spectral_essence');
      const costZeny = spectralAlly.rank * 150;
      if (essSlot && essSlot.qty > 0) {
        essSlot.qty--;
        if (essSlot.qty <= 0) player.inventory = player.inventory.filter(s => s !== essSlot);
      } else if (player.zeny >= costZeny) {
        player.zeny -= costZeny;
      } else {
        showToast(`💠 Necessário 1 Essência Espectral ou ${costZeny} Zeny para evoluir!`);
        return;
      }

      spectralAlly.rank++;
      spectralAlly.maxHp = 150 + spectralAlly.rank * 45;
      spectralAlly.hp = spectralAlly.maxHp;
      advanceQuestProgress('upgrade_ghost_ally', 1);
      if (audio) audio.playLevelUp();
      spawnFloatingText(spectralAlly.pos, `⬆️ Rank ${spectralAlly.rank}!`, '#64dfdf');
      showToast(`👻 Sir Aldebaran evoluiu para o Rank ${spectralAlly.rank}!`);
      updateHUD();
    }

    /* =========================================================================
     * 9. SISTEMA DE COMBATE POR CATEGORIA DE ARMA, PROJÉTEIS E IMPACTO VISUAL
     * ========================================================================= */
