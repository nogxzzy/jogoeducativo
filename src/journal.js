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
          if(status==='Disponível'||status==='Em investigação') card.appendChild(journalButton('Marcar objetivo no mapa',()=>{
            trackQuest(chapter.id);
            const position=mapObjective(false);
            if(position&&setWayfinderDestination(position,place.name,true)) toggleModal('map-modal');
            else showToast('O local ainda precisa ser descoberto na investigação.');
          }));
          body.appendChild(card);
        }
      }
      addEchoJournal(body,cat);
      addExpeditionJournal(body,cat);
      for (const q of quests.filter(record=>journalFilter(record,cat))) {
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
          if(!hidden&&giver&&(/^q[1-5]$/.test(q.id)||q.status==='ready')) card.appendChild(journalButton('Marcar objetivo no mapa',()=>{
            trackQuest(q.id);
            if(setWayfinderDestination(giver.pos,giver.name,true)) toggleModal('map-modal');
          }));
          if (!hidden) card.appendChild(journalButton('Ocultar da lista',()=>{
            setQuestHidden(q.id,true); showToast('Progresso mantido. Você pode retomar no diário.'); renderQuestsModal(cat);
          }));
        }
        body.appendChild(card);
      }
      if (!body.children.length) body.textContent='Nenhuma missão nesta categoria.';
    }

    function mapObjective(includeWaypoint=true) {
      if (includeWaypoint && mapWaypoint) return mapWaypoint;
      if(chronicle.tracked==='expedition' && chronicle.expedition.phase!=='done') return expeditionObjective()?.position;
      const chapter=nextChapterObjective();
      if (chapter?.id==='water' && chronicle.water.phase==='open' && !chapterRoutes.water.some(route=>route.available())) {
        const witness=npcs.find(n=>n.id==='miller' && !chronicle.water.testimony.includes(n.id))
          || npcs.find(n=>n.id==='porter' && !chronicle.water.testimony.includes(n.id));
        if (witness) return witness.pos;
      }
      if (chapter?.pos) return chapter.pos;
      const quest=quests.find(q=>q.id===chronicle.tracked);
      return ['active','ready'].includes(quest?.status) ? npcs.find(n=>n.id===quest.npcId)?.pos : null;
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
