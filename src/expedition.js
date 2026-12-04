    const expeditionTitle='Os Selos das Ruínas';
    const expeditionStones=[
      {id:'root',x:-20,z:-29,name:'Selo das Raízes',art:'wind',lore:'O desenho une um ramo e um poço. Nas aldeias, poços e bosques podiam ser bens de uso comum.'},
      {id:'tide',x:25,z:31,name:'Selo da Maré',art:'ice',lore:'Uma balança divide a pedra em dois. Pesos públicos ajudavam compradores a conferir as trocas nas feiras.'},
      {id:'stone',x:11,z:-73,name:'Selo da Pedra',art:'rune',lore:'Três marcas de cinzel registram o trabalho de quem assentou cada peça na muralha.'}
    ];
    let expeditionSites=[];

    function prepareExpedition() {
      expeditionSites=expeditionStones.map(stone=>{
        for(let ring=0;ring<9;ring++) for(let i=0;i<(ring?8:1);i++) {
          const a=i*Math.PI/4,x=stone.x+Math.cos(a)*ring*.8,z=stone.z+Math.sin(a)*ring*.8;
          if(residentGround(x,z) && npcs.every(n=>[n.work,n.homeStop,n.rest,n.visit].every(p=>!p||Math.hypot(p.x-x,p.z-z)>2.2))
            && world.doors.every(door=>Math.hypot(door.x-x,door.z-z)>3) &&
            enemies.every(e=>Math.hypot(e.pos.x-x,e.pos.z-z)>11)) return {...stone,x,z};
        }
        throw new Error('Falta um ponto de exploração para '+stone.id);
      });
    }

    function expeditionObjective() {
      const state=chronicle.expedition;
      const guide=residentDirectory.get('scribe');
      if (!guide) return null;
      const next=expeditionSites.find(site=>!state.stones.includes(site.id));
      const target=state.phase==='explore'?next:guide.pos;
      return {title:expeditionTitle,position:target,progress:state.stones.length+' / 3',
        description:state.phase==='guide'?'Fale com Leonor na Biblioteca dos Cronistas.'
          :state.phase==='explore'?'Investigue '+next.name+' e compare as marcas dos artesãos.'
          :state.phase==='ready'?'Leve suas anotações a Leonor ou confronte Grakthar nas ruínas.'
          :'Os registros da expedição estão no diário.'};
    }

    function addExpeditionDialogue(npc,actions,makeButton) {
      if(npc.id!=='scribe') return;
      const state=chronicle.expedition;
      if(state.phase==='guide') actions.append(makeButton('Investigar os Selos das Ruínas',true,()=>{
        if(state.phase!=='guide') return;
        state.phase='explore';
        trackQuest('expedition');
        recordChronicle(expeditionTitle,'Leonor pediu cópias de três marcas de ofício. Comece pelo Bosque Ancestral.');
        document.getElementById('dlg-text').textContent='Há três pedras marcadas no bosque, no porto e nas ruínas. Copie os sinais como faria um cronista. Quero saber por que o guardião protege o último caminho.';
        renderDialogueActions(npc);
      }));
      if(state.phase==='ready') {
        if(state.defeated) actions.append(makeButton('Relatar a vitória sobre Grakthar',true,()=>finishExpedition('guardiao')));
        actions.append(makeButton('Abrir o acervo comunitário',true,()=>finishExpedition('arquivo')));
        if(!state.defeated) actions.append(makeButton('Marcar o guardião no mapa',false,()=>{
          const boss=enemies.find(e=>e.id==='grakthar');
          setWayfinderDestination(boss.spawn,'Grakthar',true);
          showToast('As ruínas foram marcadas. Observe a preparação dos golpes e ataque na recuperação.');
        }));
      }
    }

    function inspectExpeditionStone(site) {
      const state=chronicle.expedition;
      if (state.phase!=='explore'||state.stones.includes(site.id)) return;
      state.stones.push(site.id);
      recordChronicle(site.name,site.lore);
      emitBattleArt(site.art,site,0,1.65);
      audio?.playDiscovery();
      showToast(site.lore);
      if (state.stones.length===3) {
        state.phase='ready';
        showToast('Três marcas copiadas. Volte a Leonor ou desafie o guardião das ruínas.');
      }
      updateHUD();
    }

    function rememberExpeditionBoss(enemy) {
      const state=chronicle.expedition;
      if(enemy.id==='grakthar' && !state.defeated && (state.phase==='ready'||state.phase==='explore')) {
        state.defeated=true;
        recordChronicle(expeditionTitle,'Agnes superou os tremores e a magia de cristal de Grakthar.');
      }
    }

    function finishExpedition(route) {
      const state=chronicle.expedition;
      if (state.phase!=='ready' || (route!=='arquivo' && (route!=='guardiao'||!state.defeated))) return false;
      const ok=claimOnce('expedition-seals',()=>{
        state.phase='done';state.route=route;
        const defended=route==='guardiao';
        gainExp(defended?260:230);
        player.zeny+=defended?160:145;
        addStanding(defended?'ruins':'village',3);
        changeRelationship('scribe',defended?1:3,2);
        recordChronicle(expeditionTitle,defended
          ?'Com a volta às ruínas liberada, Leonor organizou visitas com os estudiosos do vale.'
          :'Leonor reuniu as cópias num acervo aberto às famílias do vale e conservou as pedras em seus lugares.');
      });
      if(!ok) return false;
      clearWayfinderDestination();
      closeDialogue();
      audio?.playQuest();
      emitBattleArt('sun',player.pos,player.facing,2.45);
      showToast('Os Selos das Ruínas concluída · '+(route==='guardiao'?'+260 EXP · +160 Zeny':'+230 EXP · +145 Zeny'));
      updateHUD();
      return true;
    }

    function addExpeditionJournal(body,category) {
      if(!['Todas','Crônicas','Investigações'].includes(category)) return;
      const card=document.createElement('section');
      card.className='chronos-card';
      const title=document.createElement('h3');
      title.textContent=expeditionTitle;
      const copy=document.createElement('p');
      copy.textContent=expeditionObjective().description;
      card.append(title,copy);
      if(chronicle.expedition.phase!=='done') card.append(journalButton(
        chronicle.tracked==='expedition'?'Expedição rastreada':'Rastrear expedição',
        ()=>{trackQuest('expedition');renderQuestsModal(category);},chronicle.tracked==='expedition'));
      if (chronicle.expedition.phase!=='done') card.append(journalButton('Ver objetivo no mapa',()=>showTrackedMission('expedition')));
      body.append(card);
    }

    function drawExpeditionStones(painter,add,time) {
      const ctx=painter.ctx;
      const state=chronicle.expedition;
      for(const stone of expeditionSites) add(stone.x,stone.z,(x,y)=>{
        const revealed=state.stones.includes(stone.id), colors=battleColors[stone.art];
        const shift=uiSettings.environment ? Math.round(Math.sin(time*2+stone.x)) : 0;
        pixelEllipse(ctx,'#242d486a',x,y+1,10,3);
        pixelPolygon(ctx,'#3c4758',[[x-9,y],[x-6,y-16],[x-1,y-21],[x+7,y-14],[x+9,y],[x,y+3]]);
        pixelPolygon(ctx,'#687380',[[x-5,y-5],[x-4,y-15],[x-1,y-19],[x+4,y-14],[x+3,y-4]]);
        pixelLine(ctx,revealed?colors[0]:colors[1],x-3,y-8,x+3,y-13,2);
        pixelLine(ctx,revealed?colors[1]:colors[2],x-2,y-12,x+3,y-8);
        if(state.phase==='explore'&&!revealed) battleGem(ctx,colors,x,y-24+shift,3,4);
      });
    }
