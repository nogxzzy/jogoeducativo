    let mapWaypoint=null;
    const journalCategories=['Todas','História principal','Investigações','Exploração','Comércio','Crônicas','Missões originais','Ocultas','Histórico','Ecos'];

    function journalButton(label,callback,primary=false) {
      const button=document.createElement('button');
      button.type='button'; button.className=primary?'ro-btn ro-btn-primary':'ro-btn';
      button.textContent=label; button.onclick=callback; return button;
    }

    function journalFilter(q,cat) {
      if (cat==='Ocultas') return chronicle.hidden.includes(q.id);
      if (chronicle.hidden.includes(q.id)) return false;
      if (cat==='Todas'||cat==='Missões originais') return true;
      if (cat==='História principal') return /^q[1-5]$/.test(q.id);
      if (cat==='Investigações') return ['História','Ciências','Mistérios','Assombrada'].includes(q.category);
      if (cat==='Exploração') return ['Exploração','Caça','Lendária'].includes(q.category);
      return cat==='Comércio' && (['Fazenda','Festival'].includes(q.category) || ['sell_item','refine_item'].includes(q.targetType));
    }

    function renderQuestsModal(cat='Todas') {
      const tabs=document.getElementById('quest-filter-tabs');
      tabs.replaceChildren();
      for (const category of journalCategories) {
        const btn=journalButton(category,()=>renderQuestsModal(category),cat===category);
        btn.setAttribute('aria-pressed',String(cat===category)); tabs.appendChild(btn);
      }
      const body=document.getElementById('quests-list-body');
      body.replaceChildren();
      if (cat==='Histórico') {
        for (const note of chronicle.notes) {
          const entry=document.createElement('section'); entry.className='chronos-card';
          const title=document.createElement('h3'); title.textContent=`Dia ${note.day} · ${note.title}`;
          const text=document.createElement('p'); text.textContent=note.note; entry.append(title,text); body.appendChild(entry);
        }
        if (!body.children.length) body.textContent='As ações e descobertas aparecem aqui.';
        return;
      }
      if (['Todas','História principal','Crônicas'].includes(cat)) {
        for (const [index,chapter] of chapters.entries()) {
          const state=chronicle[chapter.id], previous=chapters[index-1];
          if (previous && chronicle[previous.id].phase!=='done') continue;
          const giver=npcs.find(n=>n.id===chapter.npc), place=landmarks.find(l=>l.id===chapter.landmark);
          const route=chapterRoutes[chapter.id].find(r=>r.id===state.route);
          const status=state.phase==='done'?'Concluída':state.phase==='open'?'Em investigação':
            previous && chronicle[previous.id].phase!=='done'?'Bloqueada':'Disponível';
          const card=document.createElement('section'); card.className='chronos-card';
          card.innerHTML=`<p class="record-source">${chapter.category} · ${status}</p><h3>${chapter.title}</h3>
            <p>${state.phase==='done' && route ? route.effect : chapter.task}</p><p><b>Pessoas e lugar</b> · ${giver?.name || 'Aldric'} · ${place.name}</p>
            <p><b>Recompensa</b> · ${chapter.experience} EXP · ${chapter.reward} Zeny${chapter.item ? ' · '+ITEMS_DB[chapter.item].name : ''}</p>
            ${previous ? `<p><b>Requisito</b> · ${previous.title}</p>` : ''}`;
          if (status==='Disponível'||status==='Em investigação') card.appendChild(journalButton(
            chronicle.tracked===chapter.id?'Rastreada':'Rastrear crônica',()=>{trackQuest(chapter.id);renderQuestsModal(cat);},
            chronicle.tracked===chapter.id));
          if (canTrackMission(chapter.id)) card.appendChild(journalButton('Ver objetivo no mapa',()=>showTrackedMission(chapter.id)));
          body.appendChild(card);
        }
      }
      addEchoJournal(body,cat);
      addExpeditionJournal(body,cat);
      for (const q of quests.filter(record=>record.status!=='locked' && journalFilter(record,cat))) {
        const giver=npcs.find(n=>n.id===q.npcId), predecessor=quests.find(other=>other.unlocks===q.id);
        const hidden=chronicle.hidden.includes(q.id);
        const status=hidden?'Oculta':{locked:'Bloqueada',ready:'Pronta para entrega',completed:'Concluída',active:`Em andamento · ${q.progress}/${q.required}`}[q.status];
        const card=document.createElement('details'); card.className='chronos-options'; card.open=chronicle.tracked===q.id;
        card.innerHTML=`<summary>${q.title} · ${status}</summary>
          <p>${q.desc}</p><p><b>Pessoa</b> · ${giver?.name || 'Consulte o mapa'}</p>
          <p><b>Recompensa</b> · ${q.rewardExp} EXP · ${q.rewardZeny} Zeny${q.rewardItem?' · '+ITEMS_DB[q.rewardItem].name:''}</p>
          ${predecessor?`<p><b>Requisito</b> · ${predecessor.title}</p>`:''}<p class="record-source">${q.historyTopic}</p><p>${q.historyLesson}</p>`;
        if (q.status!=='completed' && q.status!=='locked') {
          card.appendChild(journalButton(hidden?'Retomar':chronicle.tracked===q.id?'Rastreada':'Rastrear',()=>{trackQuest(q.id);renderQuestsModal(cat);}));
          if (!hidden) card.appendChild(journalButton('Ver objetivo no mapa',()=>showTrackedMission(q.id)));
          if (!hidden) card.appendChild(journalButton('Ocultar da lista',()=>{
            setQuestHidden(q.id,true); showToast('Progresso mantido. Você pode retomar no diário.'); renderQuestsModal(cat);
          }));
        }
        body.appendChild(card);
      }
      if (!body.children.length) body.textContent='Nenhuma missão nesta categoria.';
    }

    function canTrackMission(id) {
      if (id==='expedition') return chronicle.expedition.phase!=='done';
      if (questIds.has(id)) {
        const q=quests.find(item=>item.id===id);
        return q?.status==='active' || q?.status==='ready';
      }
      const index=chapters.findIndex(c=>c.id===id);
      if (index>=0) return chronicle[id].phase!=='done' && (!index || chronicle[chapters[index-1].id].phase==='done');
      return false;
    }

    function trackedMissionId() {
      if (canTrackMission(chronicle.tracked) && !chronicle.hidden.includes(chronicle.tracked)) return chronicle.tracked;
      const available=q=>canTrackMission(q.id) && !chronicle.hidden.includes(q.id);
      return (quests.find(q=>q.status==='ready' && available(q)) || quests.find(available))?.id;
    }

    function nearestQuestSite(sites,eligible=()=>true) {
      let best=null,distance=Infinity;
      for (const site of sites) {
        if (!eligible(site)) continue;
        const p=site.pos||site;
        const d=Math.hypot(p.x-player.pos.x,p.z-player.pos.z);
        if (d<distance) { best=site;distance=d; }
      }
      return best;
    }

    // The objective is resolved from the simulation each time. Character positions
    // and resources are never copied into the save or the manual waypoint.
    function missionGuidance(id=trackedMissionId()) {
      if (!canTrackMission(id) || chronicle.hidden.includes(id)) return null;
      const q=quests.find(item=>item.id===id);
      const chapter=chapters.find(item=>item.id===id);
      const title=q?.title || chapter?.title || expeditionTitle;
      const mark=(kind,name,target,npcId=null)=>({questId:id,title,kind,name,position:target?.pos||target||null,npcId});
      const person=(npcId,kind='next')=>{
        const actor=residentDirectory.get(npcId) || npcs.find(n=>n.id===npcId);
        return mark(kind,actor?.name||'Responsável pela missão',actor,actor?.id);
      };
      if (id==='expedition') {
        const state=chronicle.expedition;
        if (state.phase==='explore') {
          const site=expeditionSites.find(s=>!state.stones.includes(s.id));
          if (site) return mark('area',site.name,site);
        }
        return person('scribe',state.phase==='ready'?'turnin':'next');
      }
      if (chapter) {
        if (chronicle[id].phase!=='open') return person(chapter.npc);
        if (id==='water' && !chapterRoutes.water.some(route=>route.available())) {
          const witness=['miller','porter','keeper'].find(n=>!chronicle.water.testimony.includes(n));
          if (witness) return person(witness);
        }
        return person(chapter.npc,'turnin');
      }
      if (q.status==='ready') return person(q.npcId,'turnin');
      const type=q.targetType;
      if (type.startsWith('talk_') || type==='refine_item' || type==='sell_item') return person(q.npcId);
      if (type.startsWith('kill_')) {
        const matches=e=>!e.nocturnalOnly || e.sprite?.visible;
        const foes=enemies.filter(e=>type==='kill_any' || e.questKey===type);
        const foe=nearestQuestSite(foes,e=>matches(e) && e.state!=='DEAD') || nearestQuestSite(foes);
        if(foe) return mark('area','Área de '+foe.name,foe.state==='DEAD'?foe.spawn:foe.pos);
      }
      if (type==='harvest_crop') return mark('area','Plantações',nearestQuestSite(world.crops,c=>c.growth>=1)||nearestQuestSite(world.crops));
      if (type==='collect_animal') return mark('area','Animais da fazenda',nearestQuestSite(world.animals,a=>a.produce && a.readyTimer<=0)||nearestQuestSite(world.animals,a=>a.produce));
      if (type==='discover_region') {
        const sites=REGIONS_DB.filter(r=>!discoveredRegions.has(r.id)).map(r=>({x:r.cx,z:r.cz}));
        return mark('area','Explorar a próxima região',nearestQuestSite(sites));
      }
      if (type==='festival_activity') {
        const village=REGIONS_DB.find(r=>r.id==='village');
        return mark('area','Praça do festival',{x:village.cx,z:village.cz});
      }
      if (type==='ally_memory' && spectralAlly.active) return mark('area','Altar da Memória',world.allyAltar);
      if (type==='find_mirage_city' && world.mirage.visible) return mark('area','Miragem de Chronos',world.mirage);
      // Treasure and mysteries surface their precise locations only within discovery range.
      const discoveries={
        open_chest:[world.chests,'opened','Baú próximo'], collect_rare_flower:[world.rareFlowers,'collected','Flor rara próxima'],
        find_farmer_clue:[world.farmerClues,'found','Pista próxima'], read_river_lore:[world.riverInscriptions,'read','Inscrição próxima'],
        ring_bell:[world.bells,'rung','Sino próximo']
      };
      const discovery=discoveries[type];
      if (discovery) {
        const [sites,done,label]=discovery;
        const site=nearestQuestSite(sites,s=>!s[done] && Math.hypot(s.x-player.pos.x,s.z-player.pos.z)<=14);
        if (site) return mark('area',label,site);
      }
      return mark('task',q.desc,null);
    }

    function mapObjective(includeWaypoint=true) {
      return (includeWaypoint && mapWaypoint) || missionGuidance()?.position || null;
    }

    function showTrackedMission(id) {
      if (!trackQuest(id)) return;
      const target=missionGuidance(id);
      toggleModal('map-modal');
      if (target?.position) {
        wayfinderView.x=target.position.x;
        wayfinderView.z=target.position.z;
        clampWayfinderView();
        renderWayfinderMap();
      }
    }

    function renderLocalMapList() {
      const list=document.getElementById('landmark-list'); list.replaceChildren();
      for (const landmark of landmarks) {
        const row=document.createElement('div'); row.className='stat-row';
        const label=document.createElement('span');
        label.textContent=`${landmark.name} · ${chronicle.landmarks.includes(landmark.id)?'Descoberto':landmark.hint}`;
        row.append(label,journalButton(mapWaypoint?.name===landmark.name?'Remover marca':'Marcar no mapa',()=>{
          if(mapWaypoint?.name===landmark.name) clearWayfinderDestination();
          else setWayfinderDestination(landmark,landmark.name,true);
          renderWorldMapModal();
        })); list.appendChild(row);
      }
      if (hasTalent('trilhas')) for (const site of activitySites) list.appendChild(journalButton(
        `Marcar: ${site.name}`,()=>{setWayfinderDestination(site,site.name,true);renderWorldMapModal();}
      ));
    }

    let introTravel=0, introHidden=false;

    function followFirstEcho() {
      const entry=echoesById.get('river');
      const place=echoPlaces[entry.place];
      if (atEchoPlace(entry)) return openEchoPlace(entry.place);
      if (mapWaypoint?.name===place.label) return toggleModal('map-modal');
      if (!setWayfinderDestination(place,place.label,true)) return showToast('Abra o mapa para localizar a Pedra da Cheia.');
      showToast('Rota marcada. Siga a linha verde no minimapa.');
      updateIntro(0);
    }

    function updateIntro(travel) {
      introTravel+=travel;
      const element=document.getElementById('intro-guide');
      const firstEcho=!echoLedger.solved.river;
      const firstQuest=quests[0].status!=='completed' && chronicle.water.phase==='untouched';
      const hidden=introHidden || (!firstQuest && !firstEcho) || isWorldInputBlocked();
      if (element.hidden!==hidden) element.hidden=hidden;
      if (hidden) return;
      const place=echoPlaces.river;
      const atStone=firstEcho && atEchoPlace(echoesById.get('river'));
      const onRoute=firstEcho && mapWaypoint?.name===place.label;
      const text=atStone ? 'Leia as duas memórias gravadas na pedra.' : introTravel<2
        ? (matchMedia('(pointer: coarse)').matches?'Use as setas de toque para caminhar.':`Caminhe com ${['KeyW','KeyA','KeyS','KeyD'].map(labelForKey).join('/')} ou setas.`)
        : firstEcho ? 'Encontre a Pedra da Cheia, junto ao rio.'
        : focusedInteraction?.obj.id==='elder' ? `Fale com Aldric usando ${labelForKey('KeyE')} ou o botão de interação.` : 'Siga até o poço. Aldric tem notícias sobre a água.';
      const label=document.getElementById('intro-guide-text');
      const action=document.getElementById('intro-echo-button');
      const actionText=atStone?'Abrir investigação':onRoute?'Ver rota no mapa':'Marcar Pedra da Cheia';
      if (label.textContent!==text) label.textContent=text;
      if (action.textContent!==actionText) action.textContent=actionText;
      if (action.hidden===firstEcho) action.hidden=!firstEcho;
    }
