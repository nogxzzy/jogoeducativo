    function useQuickPotion(itemId) {
      const slot = player.inventory.find(s => s.id === itemId);
      if (!slot) return showToast('Item esgotado na mochila.');
      const item = ITEMS_DB[slot.id];
      const hp = item.healHp ? Math.min(player.getMaxHP(), player.hp + item.healHp) : player.hp;
      const sp = item.healSp ? Math.min(player.getMaxSP(), player.sp + item.healSp) : player.sp;
      if (hp <= player.hp && sp <= player.sp) return showToast('Recurso já cheio.');
      if (!removeStackUnit(player.inventory, slot)) return;
      player.hp = hp;
      player.sp = sp;
      if (audio) audio.playPotion();
      spawnFloatingText(player.pos, `+${item.healHp || item.healSp}`, item.healHp ? '#7bed9f' : '#70a1ff');
      updateHUD();
    }

    function useQuickFood() {
      const foundId = foodIds.find(fid => player.inventory.some(s => s.id === fid));
      if (!foundId) return showToast('🍞 Nenhum alimento colhido na mochila!');
      useQuickPotion(foundId);
    }

    const SHOPS_CATALOG = {
      market: { name: '🏪 Mercado da Guilda (Lira)', items: ['hp_pot', 'hi_hp_pot', 'sp_pot', 'shadow_dagger', 'ranger_bow', 'feather_cap', 'luck_ring', 'seeds'] },
      weapons: { name: '⚒️ Forja do Borin (Todas as Armas)', items: ['bronze_sword', 'shadow_dagger', 'forged_axe', 'iron_saber', 'fallen_greatsword', 'spectral_blade', 'dragon_slayer'] },
      armors: { name: '🛡️ Arsenal Real (Roland)', items: ['wooden_buckler', 'cotton_tunic', 'chain_mail', 'royal_helm', 'spectral_aegis', 'dragon_plate'] },
      alchemy: { name: '⚗️ Alquimia & Cajados (Morgana)', items: ['arcane_staff', 'hp_pot', 'hi_hp_pot', 'sp_pot', 'revive_pot', 'spectral_essence'] },
      bakery: { name: '🥖 Padaria & Festival (Davi)', items: ['fest_pie', 'fest_soup', 'fest_tunic', 'fest_hat', 'crop_wheat', 'crop_apple'] },
      stable: { name: '🐎 Estábulo & Fazenda (Lucas)', items: ['farm_milk', 'farm_egg', 'crop_carrot', 'crop_corn', 'hp_pot'] }
    };

    function openShop(shopKey = 'market') {
      if (!gameRunning) return;
      closeDialogue();
      closeAllModals();
      document.getElementById('shop-modal').style.display = 'flex';
      syncHUDOverlay();
      renderShopTabs(shopKey);
    }

    function renderShopTabs(activeTab) {
      const tabBar = document.getElementById('shop-tabs');
      tabBar.innerHTML = '';
      const tabs = [
        ['market', '🏪 Mercado'],
        ['weapons', '⚔️ Forja & Armas'],
        ['armors', '🛡️ Armaduras'],
        ['alchemy', '⚗️ Alquimia & Cajados'],
        ['bakery', '🥖 Padaria & Festival'],
        ['stable', '🐎 Estábulo'],
        ['refine', '✨ Refino (+1)'],
        ['sell', '💰 Vender']
      ];
      tabs.forEach(([key, label]) => {
        const b = document.createElement('button');
        b.className = `ro-btn tab-btn ${activeTab === key ? 'active' : ''}`;
        b.textContent = label;
        b.onclick = () => renderShopTabs(key);
        tabBar.appendChild(b);
      });

      document.getElementById('shop-zeny-display').textContent = `${player.zeny} Zeny`;
      const body = document.getElementById('shop-items-body');
      body.innerHTML = '';

      if (activeTab === 'refine') {
        if (!shopHours('refine').open) {
          body.textContent='Refino disponível entre 8h e 18h. Borin continua acessível para as missões.';
          return;
        }
        document.getElementById('shop-modal-title').textContent = '⚒️ Bigorna de Refino do Ferreiro Borin';
        Object.entries(player.equipped).forEach(([slotName, eq]) => {
          if (!eq) return;
          const itemId = typeof eq === 'string' ? eq : eq.id;
          const ref = typeof eq === 'object' ? (eq.refine || 0) : 0;
          const item = ITEMS_DB[itemId];
          const cost = 90 + ref * 70;
          const row = document.createElement('div');
          row.className = 'equip-row';
          row.innerHTML = `
            <div><b>${item.icon} ${item.name} +${ref}</b><div style="font-size:11px;color:var(--text-muted);">Bônus atual: +${ref * 3} ATQ / +${ref * 2} DEF</div></div>
            <button class="ro-btn ro-btn-primary" ${ref >= 10 ? "disabled" : ""}>${ref >= 10 ? "Refino máximo" : `Refinar (${cost} Zeny)`}</button>
          `;
          row.querySelector('button').onclick = () => {
            if (ref >= 10 || player.equipped[slotName] !== eq || !shopHours('refine').open) return;
            if (player.zeny < cost) return showToast('Zeny insuficiente para refino.');
            player.zeny -= cost;
            player.equipped[slotName] = { id: itemId, refine: ref + 1 };
            advanceQuestProgress('refine_item', 1);
            if (audio) audio.playLevelUp();
            showToast(`✨ ${item.name} refinado para +${ref + 1}!`);
            renderShopTabs('refine');
            updateHUD();
          };
          body.appendChild(row);
        });
        return;
      }

      if (activeTab === 'sell') {
        document.getElementById('shop-modal-title').textContent = '💰 Vender Itens da Mochila';
        if (player.inventory.length === 0) {
          body.innerHTML = '<div style="color:var(--text-muted);">Sua mochila está vazia.</div>';
          return;
        }
        player.inventory.forEach(slot => {
          const item = ITEMS_DB[slot.id];
          if (!item || item.protected) return;
          const sellPrice = salePrice(item.id);
          const row = document.createElement('div');
          row.className = 'equip-row';
          row.innerHTML = `
            <div><b>${item.icon} ${item.name}</b> (x${slot.qty})</div>
            <button class="ro-btn">Vender 1 (+${sellPrice} Zeny)</button>
          `;
          row.querySelector('button').onclick = () => {
            if (chronicle.favorites.includes(item.id) && !window.confirm(`Vender um item favorito: ${item.name}?`)) return;
            if (!sellTradedStack(slot)) return;
            if (audio) audio.playUI();
            renderShopTabs('sell');
            updateHUD();
          };
          body.appendChild(row);
        });
        return;
      }

      const shop = SHOPS_CATALOG[activeTab] || SHOPS_CATALOG.market;
      document.getElementById('shop-modal-title').textContent = shop.name;
      const hours = shopHours(activeTab);
      const schedule = document.createElement('p');
      schedule.className = 'chapter-note';
      schedule.textContent = `Horário: ${hours.start}h–${hours.end}h. Os preços variam com o comércio do dia.`;
      body.appendChild(schedule);
      shop.items.forEach(itemId => {
        const item = ITEMS_DB[itemId];
        if (!item) return;
        const rar = item.rarity || 'common';
        const availability = shopHours(activeTab,itemId);
        const price = buyPrice(itemId);
        const catLabel = item.weaponCat ? ` • ${WEAPON_CATEGORY_LABELS[item.weaponCat]}` : '';
        const row = document.createElement('div');
        row.className = `equip-row rarity-${rar}`;
        row.innerHTML = `
          <div>
            <b>${item.icon} ${item.name}</b> <span style="font-size:10px;opacity:0.85;">[${RARITY_LABELS[rar]}${catLabel}]</span>
            <div style="font-size:11px;color:var(--text-muted);">${item.desc}</div>
          </div>
          <button class="ro-btn ro-btn-primary" ${availability.open ? "" : "disabled"}>${availability.open ? `Comprar (${price} Zeny)` : "Banca fechada"}</button>
        `;
        row.querySelector('button').onclick = () => {
          if (!purchaseCatalogItem(activeTab,itemId)) return;
          audio?.playTrade();
          showToast(`🛍️ Comprou ${item.name}!`);
          renderShopTabs(activeTab);
        };
        body.appendChild(row);
      });
    }

