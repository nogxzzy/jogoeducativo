    const foodIds = ['river_stew','trail_mix','fest_banquet','fest_pie','fest_soup','crop_pumpkin','farm_milk','crop_corn','crop_apple','crop_wheat','crop_potato','crop_tomato','crop_carrot','farm_egg','river_perch'];
    const shortcutDefaults = ['hp_pot','sp_pot','revive_pot',null];
    const shortcutCounters = ['hot-hp-count','hot-sp-count','hot-rev-count','hot-food-count'];

    function useAssignedShortcut(index) {
      if (index < 0 || index > 3) return;
      const id = chronicle.shortcuts[index] || shortcutDefaults[index];
      if (id==='revive_pot') useRevivePotion();
      else if (id) useQuickPotion(id);
      else useQuickFood();
    }

    function updateShortcutHUD() {
      document.querySelectorAll('[data-hot-assignment]').forEach((element, index) => {
        const id = chronicle.shortcuts[index] || shortcutDefaults[index];
        const label = ITEMS_DB[id]?.name || 'Alimento disponível';
        const text = `${label} [${index+1}]`;
        if (element.title!==text) {
          element.title=text;
          element.setAttribute('aria-label',text);
        }
        const stored = chronicle.shortcuts[index];
        let custom=element.querySelector('.shortcut-custom');
        if (stored && !custom) {
          custom=document.createElement('span'); custom.className='shortcut-custom'; element.appendChild(custom);
        }
        if (custom) custom.textContent=ITEMS_DB[stored]?.icon || '';
        element.classList.toggle('customized',Boolean(stored));
        const count = id ? inventoryCount(id) : foodIds.reduce((sum,key)=>sum+inventoryCount(key),0);
        const output=document.getElementById(shortcutCounters[index]);
        if (output.textContent!==String(count)) output.textContent=String(count);
      });
    }

    function updateRewardChest() {
      const count=rewardInbox.reduce((sum,stack)=>sum+stack.qty,0);
      document.getElementById('reward-chest-label').textContent=`Baú de entregas · ${count} itens`;
      const el=document.getElementById('reward-chest-items');
      el.replaceChildren();
      if (!count) {
        const text=document.createElement('p');
        text.textContent='Recompensas que excedem o espaço da mochila ficam guardadas aqui.';
        el.appendChild(text);
      }
      for (const stack of rewardInbox) {
        const button=document.createElement('button');
        button.type='button'; button.className='ro-btn';
        button.textContent=`Retirar ${ITEMS_DB[stack.id].name} ×${stack.qty}`;
        button.onclick=()=>{if (collectRewardStack(stack)) renderInventoryModal();};
        el.appendChild(button);
      }
    }

    function bindInventoryInspector(box,slot,item,idx) {
      const controls=document.createElement('div');
      controls.className='chronos-controls';
      const button=(text,fn)=> {
        const el=document.createElement('button');
        el.className='ro-btn'; el.type='button'; el.textContent=text; el.onclick=fn; controls.appendChild(el);
      };
      const favorite=chronicle.favorites.includes(item.id);
      button(favorite?'Remover favorito':'Marcar favorito',()=>{
        chronicle.favorites=favorite?chronicle.favorites.filter(id=>id!==item.id):[...chronicle.favorites,item.id];
        renderInventoryModal();
        inspectInventoryItem(idx);
      });
      if (!item.protected) {
        button('Descartar 1',()=>{
          if (['rare','epic','legendary','historical'].includes(item.rarity) || favorite) {
            if (!window.confirm(`Descartar um item importante: ${item.name}?`)) return;
          }
          if (!removeStackUnit(player.inventory,slot)) return;
          selectedInvSlotIdx=-1;
          renderInventoryModal();
          updateHUD();
        });
      }
      if (item.type==='consumable') {
        const label=document.createElement('label');
        label.textContent='Atalho';
        const select=document.createElement('select');
        select.setAttribute('aria-label','Atalho');
        for (const [key,text] of [['','Atribuir…'],['1','1'],['2','2'],['3','3'],['4','4']]) {
          const option=document.createElement('option'); option.value=key; option.textContent=text; select.appendChild(option);
        }
        select.onchange=()=>{
          if (!select.value || !player.inventory.includes(slot)) return;
          chronicle.shortcuts[Number(select.value)-1]=item.id;
          updateShortcutHUD();
          showToast(`${item.name} no atalho ${select.value}.`);
          select.value='';
        };
        label.appendChild(select);
        controls.appendChild(label);
        if (chronicle.shortcuts.includes(item.id)) {
          button('Remover dos atalhos',()=>{
            chronicle.shortcuts=chronicle.shortcuts.map(id=>id===item.id?null:id);
            updateShortcutHUD();
            inspectInventoryItem(idx);
          });
        }
      }
      box.appendChild(controls);
    }
