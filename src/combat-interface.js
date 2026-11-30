    const partyUi={nodes:null,last:Object.create(null)};
    let currentBattleOutcome=null;

    function updatePartyHud() {
      if (!duoEnabled) return;
      const a=partyCompanion,limits=companionAttributes();
      const nodes=partyUi.nodes ||= Object.fromEntries(['level','health','energy','experience','synchrony','status','arrow','ward','link'].map(
        key=>[key,document.getElementById('duo-'+key)]));
      function setText(key,value) {
        if (partyUi.last[key]===value) return;
        partyUi.last[key]=value;
        nodes[key].textContent=value;
      }
      function setMeter(key,value,max) {
        const label=Math.ceil(value)+' / '+max;
        const node=nodes[key], percent=Math.max(0,Math.min(100,value/max*100)).toFixed(1)+'%';
        if (node.style.getPropertyValue('--meter')!==percent) node.style.setProperty('--meter',percent);
        setText(key,label);
        node.setAttribute('aria-valuenow',Math.ceil(value));
        node.setAttribute('aria-valuemax',max);
      }
      setText('level','Nv. '+a.level);
      setMeter('health',a.hp,limits.hp);
      setMeter('energy',a.sp,limits.sp);
      setMeter('experience',a.exp,a.nextExp);
      setMeter('synchrony',synchrony,100);
      const status=a.hp<=0?'Recuperando · '+Math.ceil(a.downTime)+' s':a.action?combatPoseNames[a.action.kind]:teamGuard>0?'Proteção ativa · '+Math.ceil(teamGuard)+' s':companionModes[companionMode];
      setText('status',status);
      const suffix=(id,cd)=>cd>0?' · '+Math.ceil(cd)+' s':' · '+companionActions[id].sp+' SP';
      setText('arrow','Flecha'+suffix('arrow',a.cooldown));
      setText('ward','Proteção'+suffix('ward',a.wardCooldown));
      setText('link','Sincronia'+suffix('link',a.cooldown));
      for (const id of ['arrow','ward','link']) {
        const disabled=!companionCanAct(id);
        if (nodes[id].disabled!==disabled) nodes[id].disabled=disabled;
      }
    }

    function renderPartyPanel() {
      const a=partyCompanion;
      const root=document.getElementById('team-body');
      root.replaceChildren();
      if (!duoEnabled) return;
      const intro=document.createElement('p');
      const attr=companionAttributes();
      intro.textContent='Agnes · nível '+a.level+' · ATQ '+attr.atk+' · DEF '+attr.def+'. Ela recebe 65% da experiência das vitórias, arredondados para cima.';
      root.append(intro);
      const behavior=document.createElement('label');
      behavior.textContent='Assistência ';
      const select=document.createElement('select');
      select.id='duo-assist-mode';
      for (const [id,label] of Object.entries(companionModes)) select.add(new Option(label,id));
      select.value=companionMode;
      select.onchange=()=>{companionMode=select.value;updatePartyHud();};
      behavior.append(select);
      root.append(behavior);
      const guide=document.createElement('p');
      guide.textContent='Alterne acertos de Björn e Agnes no mesmo alvo para encher a Sincronia. Use Proteção para reduzir o dano recebido e recuperar parte da vida de Björn.';
      root.append(guide);
      for (const [slot,label] of [['weapon','Arco'],['armor','Armadura'],['accessory','Acessório']]) {
        const row=document.createElement('section');
        row.className='team-gear';
        const title=document.createElement('strong');
        const active=a.equipped[slot];
        title.textContent=label+' · '+(active?ITEMS_DB[active.id].name+(active.refine?' +'+active.refine:''):slot==='weapon'?'Arco de treino':'Sem equipamento');
        const choices=document.createElement('select');
        choices.setAttribute('aria-label',label+' de Agnes');
        choices.add(new Option('Selecionar na mochila',''));
        player.inventory.forEach((stack,index)=>{
          const item=ITEMS_DB[stack.id];
          if (validCompanionGear(slot,item)) choices.add(new Option(item.name+(stack.refine?' +'+stack.refine:''),String(index)));
        });
        const equip=document.createElement('button');
        equip.className='ro-btn ro-btn-primary';equip.textContent='Equipar';equip.disabled=true;
        choices.onchange=()=>{equip.disabled=choices.value==='';};
        equip.onclick=()=>{if(choices.value!==''&&equipCompanion(slot,Number(choices.value))) renderPartyPanel();};
        const unequip=document.createElement('button');
        unequip.className='ro-btn';unequip.textContent='Retirar';unequip.disabled=!active;
        unequip.onclick=()=>{if(equipCompanion(slot,-1)) renderPartyPanel();};
        row.append(title,choices,equip,unequip);
        root.append(row);
      }
    }

    function announceBattleOutcome(title,detail) {
      const card=document.getElementById('combat-outcome');
      card.querySelector('strong').textContent=title;
      card.querySelector('span').textContent=detail;
      card.hidden=false;
      currentBattleOutcome=performance.now()+2650;
    }

    function updateBattleOutcome(now) {
      const card=document.getElementById('combat-outcome');
      if (currentBattleOutcome && now>=currentBattleOutcome) currentBattleOutcome=null;
      if (card.hidden!==!currentBattleOutcome) card.hidden=!currentBattleOutcome;
    }

    function bindPartyLayout() {
      if (typeof ResizeObserver!=='function') return;
      const leader=document.getElementById('status-hud');
      const team=document.getElementById('duo-hud');
      const hud=document.getElementById('hud-layer');
      const layout=new ResizeObserver(()=>{
        hud.style.setProperty('--duo-top',leader.offsetTop+leader.offsetHeight+8+'px');
        if (!team.hidden) hud.style.setProperty('--spectral-top',team.offsetTop+team.offsetHeight+8+'px');
      });
      layout.observe(leader);
      layout.observe(team);
    }
