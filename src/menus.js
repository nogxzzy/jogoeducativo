    function renderInventoryModal() {
      document.getElementById('inv-zeny-label').textContent = `${player.zeny} Zeny`;
      document.getElementById('inventory-capacity').textContent = `${player.inventory.length}/${inventorySlots} espaços`;
      const search = document.getElementById('inventory-search');
      search.oninput = () => { selectedInvSlotIdx = -1; renderInventoryModal(); };
      updateRewardChest();
      const query = search.value.trim().toLocaleLowerCase('pt-BR');
      const eqList = document.getElementById('equipped-list');
      eqList.innerHTML = '';
      const slotLabels = { weapon: 'Arma', armor: 'Armadura', shield: 'Escudo', headgear: 'Elmo/Chapéu', accessory: 'Acessório' };

      Object.entries(slotLabels).forEach(([slotKey, label]) => {
        const eq = player.equipped[slotKey];
        const itemId = eq ? (typeof eq === 'string' ? eq : eq.id) : null;
        const ref = eq && typeof eq === 'object' ? (eq.refine || 0) : 0;
        const item = itemId ? ITEMS_DB[itemId] : null;
        const rar = item?.rarity || 'common';
        const row = document.createElement('div');
        row.className = `equip-row ${item ? `rarity-${rar}` : ''}`;
        row.innerHTML = `
          <span><b>${label}:</b> ${item ? `${item.icon} ${item.name}${ref > 0 ? ` +${ref}` : ''}` : '<span style="color:#777;">Vazio</span>'}</span>
          ${item ? '<button class="ro-btn" style="padding:2px 8px;font-size:11px;">Remover</button>' : ''}
        `;
        if (item) {
          row.querySelector('button').onclick = () => {
            if (!commitInventorySwap(-1, slotKey)) return;
            renderInventoryModal();
            updateHUD();
          };
        }
        eqList.appendChild(row);
      });

      const catBar = document.getElementById('inv-category-tabs');
      catBar.innerHTML = '';
      [
        ['all', 'Todos'],
        ['weapon', '⚔️ Armas'],
        ['armor', '🛡️ Defesa'],
        ['consumable', '🧪 Consumíveis'],
        ['special', '✨ Especiais e materiais'],
        ['favorite', 'Favoritos']
      ].forEach(([cid, clabel]) => {
        const b = document.createElement('button');
        b.className = `ro-btn tab-btn ${activeInvCategory === cid ? 'active' : ''}`;
        b.style.padding = '3px 8px';
        b.style.fontSize = '11px';
        b.textContent = clabel;
        b.onclick = () => { activeInvCategory = cid; renderInventoryModal(); };
        catBar.appendChild(b);
      });

      const grid = document.getElementById('inventory-grid');
      grid.innerHTML = '';
      const filtered = player.inventory
        .map((slot, realIdx) => ({ slot, realIdx, item: ITEMS_DB[slot.id] }))
        .filter(({ item }) => {
          if (!item || (query && !`${item.name} ${RARITY_LABELS[item.rarity] || ''}`.toLocaleLowerCase('pt-BR').includes(query))) return false;
          if (activeInvCategory === 'favorite') return chronicle.favorites.includes(item.id);
          if (activeInvCategory === 'all') return true;
          if (activeInvCategory === 'weapon') return item.type === 'weapon';
          if (activeInvCategory === 'armor') return ['armor', 'shield', 'headgear', 'accessory'].includes(item.type);
          if (activeInvCategory === 'consumable') return item.type === 'consumable';
          return item.type === 'special' || item.type === 'material';
        }).sort((a,b)=>Number(chronicle.favorites.includes(b.item.id))-Number(chronicle.favorites.includes(a.item.id))
          || a.item.name.localeCompare(b.item.name,'pt-BR') || stackRefinement(b.slot)-stackRefinement(a.slot));
      if (!filtered.length) {
        const empty=document.createElement('p'); empty.textContent='Nenhum item para esta busca.'; grid.appendChild(empty);
      }

      for (let i = 0; i < filtered.length; i++) {
        const entry = filtered[i];
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'inv-slot';
        if (entry) {
          const { slot, realIdx, item } = entry;
          const rar = item.rarity || 'common';
          cell.classList.add(`rarity-${rar}`);
          cell.setAttribute('aria-label',`${item.name}, ${RARITY_LABELS[rar]}, ${slot.qty} unidade(s)`);
          cell.title=cell.getAttribute('aria-label');
          if (realIdx === selectedInvSlotIdx) cell.classList.add('selected-slot');
          const isNew = newlyAcquiredItems.has(item.id);
          cell.innerHTML = `
            ${isNew ? '<span class="new-badge">NOVO</span>' : chronicle.favorites.includes(item.id) ? '<span class="hot-key">★</span>' : ''}
            <span style="font-size:22px;">${item.icon}</span>
            <span class="hot-count">${slot.qty > 1 ? slot.qty : ''}</span>
          `;
          cell.onclick = () => {
            selectedInvSlotIdx = realIdx;
            newlyAcquiredItems.delete(item.id);
            renderInventoryModal();
            inspectInventoryItem(realIdx);
          };
        }
        grid.appendChild(cell);
      }
    }

    function inspectInventoryItem(idx) {
      const slot = player.inventory[idx];
      if (!slot) return;
      const item = ITEMS_DB[slot.id];
      const rar = item.rarity || 'common';
      const box = document.getElementById('item-inspector');

      let compareHtml = '';
      if (item.slot) {
        const curEq = player.equipped[item.slot];
        const curId = curEq ? (typeof curEq === 'string' ? curEq : curEq.id) : null;
        const curItem = curId ? ITEMS_DB[curId] : null;
        if (item.type === 'weapon') {
          const curAtk = (curItem?.atk || 0) + stackRefinement(curEq)*3;
          const diffAtk = (item.atk || 0) + stackRefinement(slot)*3 - curAtk;
          const diffStr = diffAtk > 0 ? `<span style="color:#7bed9f;">+${diffAtk} ATQ ▲</span>` : diffAtk < 0 ? `<span style="color:#ff6b6b;">${diffAtk} ATQ ▼</span>` : '<span style="color:#aaa;">= ATQ</span>';
          compareHtml = `
            <div style="font-size:11px;background:rgba(255,255,255,0.04);padding:5px 8px;border-radius:6px;margin-bottom:7px;">
              <div><b>Categoria:</b> ${WEAPON_CATEGORY_LABELS[item.weaponCat] || 'Arma'} • <b>Vel.:</b> ${item.speed}s • <b>Alcance:</b> ${item.range}m</div>
              <div><b>Comparação vs Atual:</b> ${diffStr} • <b>Efeito:</b> ${item.specialEffect || 'Nenhum'}</div>
            </div>
          `;
        } else {
          const curDef = (curItem?.def || 0) + (curItem?.def ? stackRefinement(curEq)*2 : 0);
          const diffDef = (item.def || 0) + (item.def ? stackRefinement(slot)*2 : 0) - curDef;
          const diffStr = diffDef > 0 ? `<span style="color:#7bed9f;">+${diffDef} DEF ▲</span>` : diffDef < 0 ? `<span style="color:#ff6b6b;">${diffDef} DEF ▼</span>` : '<span style="color:#aaa;">= DEF</span>';
          compareHtml = `<div style="font-size:11px;margin-bottom:7px;"><b>Comparação vs Atual:</b> ${diffStr}</div>`;
        }
      }

      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <b class="rarity-${rar}">${item.icon} ${item.name}${stackRefinement(slot) ? ` +${stackRefinement(slot)}` : ''}</b>
          <span class="rarity-${rar}" style="font-size:10px;font-weight:700;">[${RARITY_LABELS[rar]}]</span>
        </div>
        <div style="color:var(--text-muted);margin-bottom:6px;">${item.desc}</div>
        ${compareHtml}
        <div style="display:flex;gap:8px;">
          ${item.slot ? '<button id="btn-eq-item" class="ro-btn ro-btn-primary">⚔️ Equipar</button>' : ''}
          ${item.type === 'consumable' ? '<button id="btn-use-item" class="ro-btn ro-btn-primary">✨ Usar</button>' : ''}
          ${item.id === 'revive_pot' ? '<button id="btn-rev-item" class="ro-btn ro-btn-spectral">👻 Invocar Aliado</button>' : ''}
        </div>
      `;
      bindInventoryInspector(box,slot,item,idx);
      const eqBtn = document.getElementById('btn-eq-item');
      if (eqBtn) {
        eqBtn.onclick = () => {
          if (player.inventory[idx] !== slot || !commitInventorySwap(idx, item.slot)) return;
          selectedInvSlotIdx = -1;
          if (audio) audio.playUI();
          showToast(`⚔️ Equipou ${item.name}!`);
          renderInventoryModal();
          updateHUD();
        };
      }
      const useBtn = document.getElementById('btn-use-item');
      if (useBtn) {
        useBtn.onclick = () => {
          useQuickPotion(item.id);
          renderInventoryModal();
        };
      }
      const revBtn = document.getElementById('btn-rev-item');
      if (revBtn) {
        revBtn.onclick = () => {
          useRevivePotion();
          renderInventoryModal();
        };
      }
    }

    function renderStatsModal() {
      const specialty = document.getElementById('supplemental-stats');
      specialty.innerHTML = Object.entries(supplementalStats).map(([key,[name,impact]])=>`
        <div class="stat-row"><div><b>${name} ${player.stats[key]}</b><p>${impact}</p></div>
        <button class="ro-btn" data-extra-stat="${key}" ${player.statPoints && player.stats[key]<99 ? '' : 'disabled'}>+1</button></div>`).join('');
      specialty.querySelectorAll('[data-extra-stat]').forEach(btn=>btn.onclick=()=>{
        const key=btn.dataset.extraStat;
        if (player.statPoints && player.stats[key]<99) {player.stats[key]++;player.statPoints--;renderStatsModal();updateHUD();}
      });
      document.getElementById('modal-stat-points').textContent = `Pontos Disponíveis: ${player.statPoints}`;
      const list = document.getElementById('attributes-list');
      list.innerHTML = '';
      const labels = {
        str: 'FOR (Força Física)',
        agi: 'AGI (Agilidade & Vel. Ataque)',
        vit: 'VIT (Vitalidade & HP)',
        int: 'INT (Inteligência & Cajados)',
        dex: 'DES (Destreza & Arcos)',
        luk: 'SOR (Sorte & Crítico)'
      };
      Object.entries(labels).forEach(([k, lbl]) => {
        const row = document.createElement('div');
        row.className = 'stat-row';
        row.innerHTML = `
          <span><b>${lbl}:</b> ${player.stats[k]}</span>
          <button class="ro-btn ro-btn-primary" style="padding:2px 10px;" ${player.statPoints <= 0 ? 'disabled' : ''}>+1</button>
        `;
        row.querySelector('button').onclick = () => {
          if (player.statPoints > 0 && player.stats[k] < 99) {
            player.statPoints--;
            player.stats[k]++;
            renderStatsModal();
            updateHUD();
          }
        };
        list.appendChild(row);
      });

      const w = player.getEquippedWeaponItem();
      const dList = document.getElementById('derived-stats-list');
      dList.innerHTML = `
        <div class="stat-row"><span>Arma Equipada</span><b>${w ? `${w.icon} ${w.name}` : 'Nenhuma'}</b></div>
        <div class="stat-row"><span>Categoria / Alcance</span><b>${WEAPON_CATEGORY_LABELS[player.getWeaponCategory()]} (${player.getAttackRange()}m)</b></div>
        <div class="stat-row"><span>Ataque Total (ATQ)</span><b>${player.getATK()}</b></div>
        <div class="stat-row"><span>Defesa Total (DEF)</span><b>${player.getDEF()}</b></div>
        <div class="stat-row"><span>HP Máximo / SP Máximo</span><b>${player.getMaxHP()} / ${player.getMaxSP()}</b></div>
        <div class="stat-row"><span>Chance Crítica</span><b>${player.getCritChance().toFixed(1)}%</b></div>
        <div class="stat-row"><span>Reputação / Regiões</span><b>${player.reputation}/100 • ${discoveredRegions.size}/11</b></div>
      `;
    }

    function renderWorldMapModal() {
      renderLocalMapList();
      renderWayfinderMap();

      const list = document.getElementById('regions-list-body');
      list.innerHTML = '';
      REGIONS_DB.forEach(r => {
        const unlocked = discoveredRegions.has(r.id);
        const row = document.createElement('div');
        row.className = 'equip-row';
        row.innerHTML = `
          <div style="padding-right:8px;">
            <b style="color:${r.color};">${r.name}</b> <span style="font-size:10.5px;color:#aaa;">(${r.diff})</span>
            <div style="font-size:11px;color:var(--text-muted);">${r.desc}</div>
          </div>
          <button class="ro-btn ${unlocked ? 'ro-btn-primary' : ''}" ${!unlocked ? 'disabled' : ''}>
            ${unlocked ? '🧭 Viajar' : '🔒 Não descoberta'}
          </button>
        `;
        row.querySelector('button').onclick = () => {
          teleportToRegion(r.id);
          closeAllModals();
        };
        list.appendChild(row);
      });
    }

    function syncPlayerPosition() {
      clearTransientCombat();
      resetPartyPosition();
      updateCamera(0, true);
      player.sprite.update(0);
      updateRegion();
    }

    function teleportToRegion(regionId) {
      const r = REGIONS_DB.find(x => x.id === regionId);
      if (!r) return;
      discoveredRegions.add(r.id);
      const arrival=nearestPassable(r.cx,r.cz,0.42);
      if (!arrival) return showToast('O destino está bloqueado. Tente outra rota.');
      player.pos.set(arrival.x,arrival.z);
      if (spectralAlly.active) spectralAlly.pos.set(r.cx - 2, r.cz);
      syncPlayerPosition();
      closeAllModals();
      if (audio) audio.playRevive();
      showToast(`🧭 Viajou para ${r.name}!`);
      updateHUD();
    }

    function renderCodexModal(tab = 'eggs') {
      if (tab==='achievements') checkInfinityTitles();
      const tabBar = document.getElementById('codex-tabs');
      tabBar.innerHTML = '';
      [
        ['eggs', `🔮 15 Easter Eggs (${discoveredSecrets.size}/15)`],
        ['companion', '👻 Sir Aldebaran'],
        ['achievements', `🏆 Conquistas (${unlockedAchievements.size}/${ACHIEVEMENTS_DB.length+infinityTitles.length})`],
        ['relics', `🏺 Relíquias (${collectedRelics.size}/${RELICS_DB.length})`],
        ['village', '🏮 Evolução da Vila'],
        ['echoes','Ecos'],['museum','Acervo'],['letters','Cartas'],['photos','Fotografias']
      ].forEach(([id, label]) => {
        const b = document.createElement('button');
        b.className = `ro-btn tab-btn ${tab === id ? 'active' : ''}`;
        b.textContent = label;
        const extras={echoes:'echo-modal',museum:'museum-modal',letters:'letters-modal',photos:'photo-modal'};
        b.onclick = () => extras[id]?toggleModal(extras[id]):renderCodexModal(id);
        tabBar.appendChild(b);
      });

      const body = document.getElementById('codex-body');
      body.innerHTML = '';

      if (tab === 'companion') {
        body.innerHTML = `
          <div class="stat-row" style="gap:14px;align-items:center;">
            <canvas id="codex-ally-canvas" width="64" height="64" style="width:74px;height:74px;border:2px solid #64dfdf;border-radius:10px;image-rendering:pixelated;"></canvas>
            <div style="flex:1;">
              <div class="font-medieval" style="font-size:16px;color:#64dfdf;font-weight:700;">Sir Aldebaran — Guardião Espectral (Rank ${spectralAlly.rank} / 5)</div>
              <div style="font-size:12px;color:var(--text-muted);margin:3px 0;">
                Status: <b style="color:${spectralAlly.active ? '#7bed9f' : '#ffd166'};">${spectralAlly.active ? 'Ativo ao seu lado' : 'Aguardando invocação [3]'}</b> •
                HP: <b>${Math.ceil(spectralAlly.hp)}/${spectralAlly.maxHp}</b> • ATQ Espectral: <b>${spectralAlly.getATK()}</b>
              </div>
              <div style="font-size:11.5px;color:#ade8f4;">
                <b>Habilidade Passiva:</b> <i>Chama Azul de Chronos</i> — Causa <b>2.0x de dano</b> contra Cavaleiros Fantasmas e Espectros na Floresta Assombrada.
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;">
              <button id="cdx-summon" class="ro-btn ro-btn-spectral">👻 Invocar [3]</button>
              <button id="cdx-upgrade" class="ro-btn ro-btn-primary">⬆️ Evoluir Rank</button>
            </div>
          </div>
          <div class="history-lesson-box" style="border-color:#64dfdf;">
            <b>📜 Crônica de Sir Aldebaran:</b><br>
            Antigo comandante da guarda real que caiu defendendo a fronteira oeste para salvar os moradores de Chronos. Ao ser invocado pela Poção da Ressurreição Espectral e visitar o Altar no Cemitério dos Antigos (-132, -26), ele recupera suas memórias e atinge seu poder pleno!
          </div>
        `;
        setTimeout(() => {
          const c = document.getElementById('codex-ally-canvas');
          if (c && sprites) renderCastPortrait(c,spectralAlly.id,'ghost_knight');
        }, 0);
        document.getElementById('cdx-summon').onclick = () => { useRevivePotion(); renderCodexModal('companion'); };
        document.getElementById('cdx-upgrade').onclick = () => { upgradeSpectralAlly(); renderCodexModal('companion'); };
      } else if (tab === 'eggs') {
        EASTER_EGGS_DB.forEach(egg => {
          const found = discoveredSecrets.has(egg.id);
          const row = document.createElement('div');
          row.className = 'stat-row';
          row.style.flexDirection = 'column';
          row.style.alignItems = 'stretch';
          row.innerHTML = `
            <div style="display:flex;justify-content:space-between;">
              <b style="color:${found ? '#64dfdf' : '#ffd166'};">${egg.icon} ${egg.title}</b>
              <span style="font-size:11px;font-weight:700;color:${found ? '#7bed9f' : '#aaa'};">${found ? '✅ Descoberto' : '❓ Oculto'}</span>
            </div>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:3px;">${egg.clue}</div>
          `;
          body.appendChild(row);
        });
      } else if (tab === 'achievements') {
        ACHIEVEMENTS_DB.concat(infinityTitles).forEach(ach => {
          const unlocked = unlockedAchievements.has(ach.id);
          const row = document.createElement('div');
          row.className = 'equip-row';
          row.innerHTML = `
            <div>
              <b style="color:${unlocked ? '#ffd166' : '#bbb'};">${ach.icon} ${ach.title}</b>
              <div style="font-size:11px;color:var(--text-muted);">${ach.desc} • ${ach.bonus?'Bônus: '+ach.bonus:'Título cosmético'}</div>
            </div>
            <button class="ro-btn ${unlocked ? 'ro-btn-primary' : ''}" ${!unlocked ? 'disabled' : ''}>
              ${activeHeroTitle === ach.titleReward ? '⭐ Título Equipado' : unlocked ? `Equipar "${ach.titleReward}"` : 'Bloqueada'}
            </button>
          `;
          row.querySelector('button').onclick = () => {
            if (unlocked) {
              activeHeroTitle = ach.titleReward;
              updateHUD();
              showToast(`🎖️ Título equipado: ${activeHeroTitle}`);
              renderCodexModal('achievements');
            }
          };
          body.appendChild(row);
        });
      } else if (tab === 'relics') {
        RELICS_DB.forEach(rel => {
          const owned = collectedRelics.has(rel.id);
          const row = document.createElement('div');
          row.className = 'stat-row';
          row.style.flexDirection = 'column';
          row.style.alignItems = 'stretch';
          row.innerHTML = `
            <div style="display:flex;justify-content:space-between;">
              <b>${rel.icon} ${owned ? rel.name : 'Relíquia Desconhecida'}</b>
              <span style="color:${owned ? '#7bed9f' : '#888'};font-size:11px;">${owned ? rel.bonus : 'Não encontrada'}</span>
            </div>
            <div style="font-size:11px;color:var(--text-muted);margin-top:3px;">${owned ? rel.lore : 'Explore segredos, estátuas, o Festival e ilhas ocultas para encontrar esta relíquia.'}</div>
          `;
          body.appendChild(row);
        });
      } else if (tab === 'village') {
        const projects = [
          { key: 'festival', title: '🏮 Decoração Permanente das Lanternas & Arco do Dragão', cost: 250, desc: 'Mantém a praça central iluminada com lanternas de papel, arco do dragão e fogos festivos!' },
          { key: 'fountain', title: '⛲ Fonte Cristalina Restaurada', cost: 200, desc: 'Restaura o poço central com um cristal luminoso que regenera +3 HP/s na vila.' },
          { key: 'watchtower', title: '🚩 Estandartes Reais da Ponte Norte', cost: 180, desc: 'Ergue estandartes de Chronos na entrada da ponte.' }
        ];
        projects.forEach(pr => {
          const built = world.villageUpgrades[pr.key];
          const row = document.createElement('div');
          row.className = 'equip-row';
          row.innerHTML = `
            <div>
              <b style="color:#ffe6a3;">${pr.title}</b>
              <div style="font-size:11px;color:var(--text-muted);">${pr.desc}</div>
            </div>
            <button class="ro-btn ro-btn-primary" ${built ? 'disabled' : ''}>${built ? '✅ Construído' : `Construir (${Math.ceil(pr.cost*(chronicle.fair.route==="guild"?0.9:1))} Zeny)`}</button>
          `;
          row.querySelector('button').onclick = () => {
            const cost=Math.ceil(pr.cost*(chronicle.fair.route==='guild'?0.9:1));
            if (world.villageUpgrades[pr.key] || player.zeny < cost) return showToast('Zeny insuficiente ou obra já realizada.');
            player.zeny -= cost;
            world.villageUpgrades[pr.key] = true;
            if (audio) audio.playLevelUp();
            showToast(`🏗️ ${pr.title} concluído na Vila!`);
            checkAchievements();
            renderCodexModal('village');
          };
          body.appendChild(row);
        });
      }
    }

    /* =========================================================================
     * 11. SALVAMENTO SEGURO EM MEMÓRIA DA SESSÃO + EXPORTAÇÃO DE CÓDIGO DE SAVE
     * ========================================================================= */
