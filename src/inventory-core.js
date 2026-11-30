    const inventorySlots = 25;
    const stackLimit = 9999;
    let rewardInbox = [];

    function createStack(id, qty = 1, refine = 0) {
      return { id, qty, refine };
    }

    function stackRefinement(slot) {
      return Number.isInteger(slot?.refine) ? slot.refine : 0;
    }

    function normalizeInventory(records) {
      const result = [];
      for (const row of records) {
        if (!row || !Object.hasOwn(ITEMS_DB, row.id) || !Number.isInteger(row.qty) || row.qty < 1) continue;
        const refine = ITEMS_DB[row.id].slot ? Math.min(99, Math.max(0, stackRefinement(row))) : 0;
        const existing = result.find(s => s.id === row.id && s.refine === refine && s.qty < stackLimit);
        if (existing) {
          const moved = Math.min(row.qty, stackLimit - existing.qty);
          existing.qty += moved;
          if (row.qty > moved) result.push(createStack(row.id, row.qty - moved, refine));
        } else {
          result.push(createStack(row.id, row.qty, refine));
        }
      }
      return result;
    }

    function storeStack(list, incoming, limit = inventorySlots) {
      const stack = list.find(s => s.id === incoming.id && stackRefinement(s) === incoming.refine && s.qty + incoming.qty <= stackLimit);
      if (stack) {
        stack.qty += incoming.qty;
        return true;
      }
      if (list.length >= limit) return false;
      list.push({ ...incoming });
      return true;
    }

    function removeStackUnit(list, stack) {
      const index = list.indexOf(stack);
      if (index === -1 || !Number.isInteger(stack.qty) || stack.qty < 1) return false;
      if (--stack.qty === 0) list.splice(index, 1);
      return true;
    }

    function addItemToInventory(itemId, qty = 1) {
      if (!Object.hasOwn(ITEMS_DB, itemId) || !Number.isInteger(qty) || qty < 1 || qty > stackLimit) return false;
      const item = ITEMS_DB[itemId];
      const stack = createStack(itemId, qty);
      if (!storeStack(player.inventory, stack)) {
        storeStack(rewardInbox, stack, Infinity);
        showToast(`${item.name} foi guardado no baú de entregas da mochila.`);
      }
      newlyAcquiredItems.add(itemId);
      if (item.rarity === 'legendary') showSpecialDiscoveryBanner(item.icon, `Item lendário: ${item.name}`, item.desc, '#fbbf24');
      updateHUD();
      return true;
    }

    function collectRewardStack(stack) {
      if (!rewardInbox.includes(stack)) return false;
      if (!storeStack(player.inventory, stack)) {
        showToast('Libere espaço na mochila para retirar este item.');
        return false;
      }
      rewardInbox.splice(rewardInbox.indexOf(stack), 1);
      newlyAcquiredItems.add(stack.id);
      updateHUD();
      return true;
    }

    function commitInventorySwap(index, equipmentSlot) {
      const equipped = player.equipped[equipmentSlot];
      const chosen = index === -1 ? null : player.inventory[index];
      if ((index !== -1 && ITEMS_DB[chosen?.id]?.slot !== equipmentSlot) || (!equipped && !chosen)) return false;
      const bag = player.inventory.map(row => ({ ...row }));
      if (chosen) removeStackUnit(bag, bag[index]);
      if (equipped && !storeStack(bag, createStack(typeof equipped === 'string' ? equipped : equipped.id, 1, stackRefinement(equipped)))) {
        showToast('Libere espaço na mochila para guardar o equipamento atual.');
        return false;
      }
      player.inventory = bag;
      player.equipped[equipmentSlot] = chosen ? { id: chosen.id, refine: stackRefinement(chosen) } : null;
      player.hp = Math.min(player.hp, player.getMaxHP());
      player.sp = Math.min(player.sp, player.getMaxSP());
      refreshPlayerSpriteAppearance();
      emitFeedback('equip');
      updateHUD();
      return true;
    }

    function buyShopItem(id, price) {
      if (!Object.hasOwn(ITEMS_DB, id) || !Number.isSafeInteger(price) || price <= 0) return false;
      if (player.zeny < price) {
        showToast('Zeny insuficiente.');
        return false;
      }
      if (!storeStack(player.inventory, createStack(id))) {
        showToast('Mochila cheia. Libere um espaço antes de comprar.');
        return false;
      }
      player.zeny -= price;
      newlyAcquiredItems.add(id);
      updateHUD();
      return true;
    }

    function sellShopItem(stack, price) {
      if (!Number.isSafeInteger(price) || price <= 0 || !removeStackUnit(player.inventory, stack)) return false;
      player.zeny = Math.min(9999999, player.zeny + price);
      advanceQuestProgress('sell_item', 1);
      updateHUD();
      return true;
    }

