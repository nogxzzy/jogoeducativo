    function gainExp(amount) {
      if (!Number.isFinite(amount) || amount <= 0 || player.level >= 99) return;
      player.exp += amount;
      while (player.exp >= player.nextExp && player.level < 99) {
        player.exp -= player.nextExp;
        player.level++;
        player.nextExp = Math.min(999999, Math.floor(player.nextExp * 1.32));
        player.statPoints += 5;
        player.hp = player.getMaxHP();
        player.sp = player.getMaxSP();
        advanceQuestProgress('reach_level', player.level, true);
        if (audio) audio.playLevelUp();
        emitFeedback('level');
        emitBattleArt('sun',player.pos,player.facing,2.8,'ring');
        spawnFloatingText(player.pos, `NÍVEL ${player.level}!`, '#ffd166');
        showToast(`🎉 Subiu para o Nível ${player.level}! +5 Pontos de Atributo [C]`);
      }
      if (player.level === 99) player.exp = 0;
      updateHUD();
    }

    let questEventCounts = Object.create(null);

    function syncQuestObjective(q, notify = false) {
      if (q.status !== 'active') return;
      q.progress = Math.min(q.required, Math.max(q.progress, questEventCounts[q.targetType] || 0));
      if (q.progress >= q.required) {
        q.status = 'ready';
        if (notify) showToast(`Missão pronta para entrega: ${q.title}.`);
      }
    }

    function advanceQuestProgress(targetType, amount = 1, setExact = false) {
      if (typeof targetType !== 'string' || !Number.isFinite(amount) || amount <= 0) return;
      const previous = questEventCounts[targetType] || 0;
      questEventCounts[targetType] = Math.min(999999, setExact ? Math.max(previous, amount) : previous + amount);
      for (const quest of quests) if (quest.targetType === targetType) syncQuestObjective(quest, true);
    }

    function restoreQuestObjectives(data) {
      questEventCounts = Object.create(null);
      for (const quest of quests) {
        const target = quest.targetType;
        const progress = SafeGuard.clampNum(data.questEventCounts?.[target], 0, 999999, 0);
        questEventCounts[target] = Math.max(questEventCounts[target] || 0, progress, quest.progress);
      }
      const recovered = {
        open_chest: world.chests.filter(chest => chest.opened).length,
        discover_region: discoveredRegions.size,
        reach_level: player.level,
        ring_bell: world.bells.filter(bell => bell.rung).length,
        collect_rare_flower: world.rareFlowers.filter(flower => flower.collected).length,
        find_farmer_clue: world.farmerClues.filter(clue => clue.found).length,
        read_river_lore: world.riverInscriptions.filter(note => note.read).length,
        festival_activity: festivalState.winsCount
      };
      for (const [target,count] of Object.entries(recovered)) questEventCounts[target] = Math.max(questEventCounts[target] || 0, count);
      for (const quest of quests) syncQuestObjective(quest);
    }

    function completeQuest(questId) {
      const q = quests.find(x => x.id === questId);
      if (!q || q.status !== 'ready') return;
      q.status = 'completed';
      changeRelationship(q.npcId,2,2);
      addStanding(currentRegionId,2);
      recordChronicle(q.title,'Objetivo concluído e recompensa entregue.');
      gainExp(q.rewardExp);
      player.zeny += q.rewardZeny;
      player.reputation = Math.min(100, player.reputation + 4);
      if (q.rewardItem) addItemToInventory(q.rewardItem, q.rewardQty || 1);

      if (q.unlocks) {
        const nextQ = quests.find(x => x.id === q.unlocks);
        if (nextQ && nextQ.status === 'locked') {
          nextQ.status = 'active';
          syncQuestObjective(nextQ, true);
        }
      }
      if (chronicle.tracked===q.id) chronicle.tracked=canTrackMission(q.unlocks)?q.unlocks:null;
      audio?.playQuest();
      emitFeedback('task');
      spawnFloatingText(player.pos, `+${q.rewardExp} EXP · +${q.rewardZeny} Zeny`, '#eabf79');
      showToast(`🏆 Missão "${q.title}" concluída! +${q.rewardExp} EXP e +${q.rewardZeny} Zeny!`);
      closeDialogue();
      updateHUD();
    }

    /* =========================================================================
     * 10. INVENTÁRIO PREMIUM, COMPARAÇÃO DE ARMAS & 7 LOJAS
     * ========================================================================= */
    let activeInvCategory = 'all';
    let selectedInvSlotIdx = -1;

