    const newItems = {
      iron_ore:{id:'iron_ore',name:'Minério de ferro',type:'material',rarity:'uncommon',icon:'⛏',price:26,desc:'Veios escuros com grãos metálicos. Borin usa o minério para rebitar escudos.'},
      limestone:{id:'limestone',name:'Pedra calcária',type:'material',rarity:'common',icon:'◈',price:14,desc:'Pedra clara. Pode ser usada para reparar o canal da vila.'},
      river_perch:{id:'river_perch',name:'Perca do rio',type:'consumable',rarity:'common',icon:'🐟',price:22,healHp:22,desc:'Peixe de água doce. Restaura 22 HP ou serve de base para o ensopado.'},
      seeds:{id:'seeds',name:'Sementes de erva-doce',type:'material',rarity:'common',icon:'◉',price:9,desc:'Plante no canteiro perto da residência para colher erva-doce.'},
      fennel:{id:'fennel',name:'Erva-doce',type:'material',rarity:'uncommon',icon:'🌿',price:20,desc:'Aromática. Davi usa a planta em ensopados e na conserva.'},
      river_stew:{id:'river_stew',name:'Ensopado das margens',type:'consumable',rarity:'uncommon',icon:'🥣',price:47,healHp:70,healSp:18,desc:'Perca, cenoura e erva-doce. Recupera 70 HP e 18 SP.'},
      trail_mix:{id:'trail_mix',name:'Merenda de viajante',type:'consumable',rarity:'common',icon:'🍞',price:22,healHp:26,healSp:9,desc:'Trigo tostado e maçã. Recupera 26 HP e 9 SP.'},
      riveted_shield:{id:'riveted_shield',name:'Broquel rebitado',type:'armor',slot:'shield',rarity:'rare',icon:'🛡',price:180,def:7,vit:1,desc:'Uma peça da forja local. +7 DEF e +1 Vitalidade.'},
      woven_rug:{id:'woven_rug',name:'Tapete de tear',type:'special',rarity:'uncommon',icon:'▧',price:37,desc:'Mobiliário artesanal para personalizar a residência.'},
      river_charter:{id:'river_charter',name:'Carta das Águas',type:'special',rarity:'historical',icon:'📜',price:0,protected:true,desc:'Cópia do acordo ficcional registrado em Chronos. Certifica a solução escolhida para o canal.'},
      fair_seal:{id:'fair_seal',name:'Selo da Feira do Vale',type:'special',rarity:'historical',icon:'▣',price:0,protected:true,desc:'Peça histórica ficcional do arquivo municipal que registra sua decisão sobre a feira.'}
    };
    Object.assign(ITEMS_DB,newItems);
    RARITY_LABELS.historical = 'Histórico';

    const activitySites = [
      {id:'pier',kind:'fish',name:'Pesqueiro do Lago Cristalino',x:25,z:48.8,label:'Pescar no lago'},
      {id:'quay',kind:'fish',name:'Cais do Rio das Memórias',x:26,z:28.8,label:'Pescar no cais'},
      {id:'quarry',kind:'mine',name:'Pedreira da Ponte Oeste',x:-20,z:27,label:'Examinar os veios'},
      {id:'cavern-mine',kind:'mine',name:'Veio das Cavernas',x:135,z:-17,label:'Examinar os veios'},
      {id:'garden',kind:'garden',name:'Canteiro da residência',x:-4,z:62,label:'Cuidar do canteiro'},
      {id:'forge',kind:'forge',name:'Bancada do Borin',x:16.5,z:59.6,label:'Usar a bancada'},
      {id:'kitchen',kind:'cook',name:'Cozinha do Davi',x:4.7,z:65,label:'Preparar alimentos'},
      {id:'cottage',kind:'home',name:'Residência junto ao caminho',x:-8.7,z:70.7,label:'Organizar a residência'}
    ];
    const recipeBook = [
      {id:'trail_mix',craft:'cook',needs:{crop_wheat:1,crop_apple:1}},
      {id:'river_stew',craft:'cook',needs:{river_perch:1,crop_carrot:1,fennel:1},unlock:'rio'},
      {id:'riveted_shield',craft:'forge',needs:{iron_ore:3,limestone:1},talent:'oficina'},
      {id:'woven_rug',craft:'forge',needs:{farm_wool:2}}
    ];

    function inventoryCount(id) {
      return player.inventory.reduce((count, row)=>count+(row.id===id ? row.qty : 0),0);
    }

    function inventoryTransaction(costs, output = null) {
      const bag = player.inventory.map(stack=>({...stack}));
      for (const [id,qty] of Object.entries(costs)) {
        if (!Number.isInteger(qty) || qty<1) return false;
        let left = qty;
        for (let i = 0; i<bag.length && left; i++) {
          if (bag[i].id!==id) continue;
          const used = Math.min(bag[i].qty,left);
          bag[i].qty-=used;
          left-=used;
        }
        if (left) return false;
      }
      const remaining = bag.filter(stack=>stack.qty>0);
      if (output && !storeStack(remaining,output)) return false;
      player.inventory = remaining;
      if (output) newlyAcquiredItems.add(output.id);
      updateHUD();
      return true;
    }

    function craftRecipe(id) {
      const recipe = recipeBook.find(row=>row.id===id);
      if (!recipe || (recipe.unlock && !chronicle.records.includes(recipe.unlock)) || (recipe.talent && !hasTalent(recipe.talent))) return false;
      const needs = recipeNeeds(recipe);
      if (!inventoryTransaction(needs,createStack(id))) return false;
      earnProfession(recipe.craft==='cook'?'cooking':'crafting',2);
      emitFeedback('equip');
      audio?.playTrade();
      showToast(`${ITEMS_DB[id].name} produzido.`);
      return true;
    }

    function recipeNeeds(recipe) {
      return hasTalent('reuso') && recipe.needs.iron_ore
        ? {...recipe.needs,iron_ore:Math.max(1,recipe.needs.iron_ore-1)} : recipe.needs;
    }

    function updateGarden(dt) {
      if (chronicle.garden) {
        const rate = chronicle.garden.watered ? 1 : 0.35;
        chronicle.garden.growth = Math.min(1,chronicle.garden.growth + dt*rate/22);
      }
    }

    function plantGarden() {
      if (chronicle.garden || !inventoryTransaction({seeds:1})) return false;
      chronicle.garden = {growth:0.2,watered:false};
      audio?.playPotion();
      return true;
    }

    function harvestGarden() {
      if (!chronicle.garden || chronicle.garden.growth<1) return false;
      chronicle.garden = null;
      addItemToInventory('fennel',2);
      earnProfession('cultivation',2);
      emitFeedback('reward');
      audio?.playPotion();
      return true;
    }

    function mineVein(site, choice) {
      if (site.kind !== 'mine' || chronicle.veins[site.id] === worldDay) return false;
      if (choice !== 'fracture') {
        audio?.playHurt();
        showToast('O golpe bateu na matriz lisa. A fissura contorna o veio e protege o minério.');
        return false;
      }
      chronicle.veins[site.id] = worldDay;
      addItemToInventory('iron_ore',site.id==='cavern-mine' ? 3 : 2);
      addItemToInventory('limestone',1);
      earnProfession('mining',2);
      emitFeedback('wood',site);
      audio?.playTrade();
      showToast('Veio aberto. Minério e pedra calcária recolhidos.');
      return true;
    }

    function settleAtHome() {
      worldClockMinutes = 7*60;
      worldDay++;
      advanceSeasonDay();
      player.hp = player.getMaxHP();
      player.sp = player.getMaxSP();
      updateHUD();
      showToast('Você descansou. É manhã no vale.');
    }

    let activitySession = null;
    const fishSteps = [
      {cue:'Ondas pequenas se espalham perto da boia.', choices:['Puxar com força','Manter a linha firme'], correct:1},
      {cue:'A vara se curva em direção ao rio.',choices:['Dar um pouco de linha','Recolher de uma vez'],correct:0},
      {cue:'A tensão diminui e o peixe vem à superfície.',choices:['Recolher com calma','Soltar toda a linha'],correct:0}
    ];

    function openActivity(site) {
      if (!gameRunning || !activitySites.includes(site) || Math.hypot(site.x-player.pos.x,site.z-player.pos.z)>3.6) return;
      closeAllModals();
      document.getElementById('activity-modal').style.display='flex';
      syncHUDOverlay();
      activitySession = {site, fishing:null};
      renderActivity();
    }

    function renderActivity() {
      if (!activitySession) return;
      const {site,fishing} = activitySession;
      const body = document.getElementById('activity-body');
      document.getElementById('activity-title').textContent = site.name;
      body.innerHTML='';
      const line = (text,style='chapter-note')=>{
        const el = document.createElement('p'); el.className=style; el.textContent=text; body.appendChild(el);
      };
      const button = (text,act,off=false) => {
        const el=document.createElement('button');
        el.type='button'; el.className='ro-btn'; el.textContent=text; el.disabled=off;
        el.onclick=()=>{act(); if (activitySession?.site===site) renderActivity();};
        body.appendChild(el);
      };

      if (site.kind==='fish') {
        if (fishing===null) {
          line('Observe a boia e reaja à tensão da linha. Você pode decidir no seu ritmo.');
          button('Lançar a linha',()=>{activitySession.fishing=hasTalent('margens') ? 1 : 0;audio?.playSplash();});
        } else {
          const step=fishSteps[fishing];
          line(`Etapa ${fishing+1}/3 · ${step.cue}`);
          step.choices.forEach((choice,index)=>button(choice,()=>{
            if (activitySession.fishing!==fishing) return;
            if (index!==step.correct) {
              activitySession.fishing=null;
              audio?.playHurt();
              showToast('O peixe escapou. Observe como a tensão muda antes de recolher.');
            } else if (fishing===fishSteps.length-1) {
              activitySession.fishing=null;
              addItemToInventory('river_perch');
              earnProfession('fishing',2);
              emitFeedback('reward',site);
              audio?.playSplash();
              showToast('Uma perca foi recolhida.');
            } else activitySession.fishing++;
          }));
        }
      } else if (site.kind==='mine') {
        const used=chronicle.veins[site.id]===worldDay;
        line(used ? 'Este veio foi explorado hoje. As marcas da próxima frente ficam visíveis ao amanhecer.'
          : 'Há uma fissura rodeando a faixa escura e brilhante. Ao lado, a pedra é lisa.');
        if (!used) {
          button('Seguir a fissura',()=>mineVein(site,'fracture'));
          button('Golpear a face lisa',()=>mineVein(site,'flat'));
        }
      } else if (site.kind==='garden') {
        const plant=chronicle.garden;
        if (!plant) {
          line(`Sementes na mochila: ${inventoryCount('seeds')}. Lira vende sementes no mercado.`);
          button('Plantar erva-doce',()=>plantGarden(),!inventoryCount('seeds'));
        } else {
          line(plant.growth>=1 ? 'As folhas estão prontas para colher.'
            : `Crescimento: ${Math.floor(plant.growth*100)}%. ${plant.watered?'Solo úmido.':'O solo está seco.'}`);
          if (!plant.watered) button('Regar',()=>{
            if (!chronicle.garden || chronicle.garden.watered) return;
            plant.watered=true;
            plant.growth=Math.min(1,plant.growth+0.30);
            audio?.playSplash();
          });
          button('Colher duas ervas',()=>harvestGarden(),plant.growth<1);
        }
      } else if (site.kind==='home') {
        line('Sua residência fica junto ao caminho sul. Entre para ver o móvel colocado.');
        button('Colocar tapete de tear',()=>{chronicle.decor='woven';showToast('Tapete instalado na residência.');},!inventoryCount('woven_rug') || chronicle.decor==='woven');
        button('Repor tapete simples',()=>{chronicle.decor='simple';},chronicle.decor==='simple');
        button('Descansar até a manhã',()=>settleAtHome());
      } else {
        for (const recipe of recipeBook.filter(row=>row.craft===site.kind)) {
          const item=ITEMS_DB[recipe.id];
          const locked=recipe.talent && !hasTalent(recipe.talent) ? 'Exige Oficina de reparos.'
            : recipe.unlock && !chronicle.records.includes(recipe.unlock) ? 'Leia os registros sobre o rio.' : '';
          const needs=Object.entries(recipeNeeds(recipe));
          line(`${item.name} · ${needs.map(([id,n])=>`${ITEMS_DB[id].name} ${inventoryCount(id)}/${n}`).join(' + ')}. ${locked || item.desc}`);
          button(`Preparar ${item.name}`,()=>{
            if (!craftRecipe(item.id)) showToast('Ingredientes ou espaço na mochila insuficientes.');
          },Boolean(locked) || needs.some(([id,n])=>inventoryCount(id)<n));
        }
      }
    }
