    let echoLedger=readEchoLedger(), echoLens=null, selectedEcho='river';
    let echoSiteCache={ledger:null,solved:-1,places:[]};

    const infinityTitles=[
      ['eras','Explorador das Eras','Resolva o mistério da Pedra da Cheia.',()=>echoLedger.solved.river],
      ['warden','Guardião de Chronos','Descubra a origem dos ecos no Pilar das Ruínas.',()=>echoLedger.solved.curse],
      ['artisan','Mestre Artesão','Restaure o Relógio e atinja o grau 3 em Artesanato.',()=>echoLedger.solved.clock&&(chronicle.professions.crafting||0)>=8],
      ['historian','Historiador do Reino','Conclua O Último Manuscrito e conheça 5 registros históricos.',()=>echoLedger.solved.manuscript&&chronicle.records.length>=5],
      ['cartographer','Cartógrafo Ancestral','Descubra 6 regiões e reconstrua o caminho do viajante.',()=>echoLedger.solved.traveler&&discoveredRegions.size>=6],
      ['protector','Protetor da Vila','Recupere as memórias da Feira e da Ponte das Eras.',()=>echoLedger.solved.fair&&echoLedger.solved.bridge],
      ['collector','Colecionador de Memórias','Complete as 15 investigações dos Ecos.',()=>Object.keys(echoLedger.solved).length===echoCases.length],
      ['traveler','Viajante Temporal','Restaure o aro do Relógio de Chronos.',()=>echoLedger.solved.clock],
      ['restorer','Restaurador das Ruínas','Estabilize as marcas das ruínas e restaure o jardim.',()=>echoLedger.solved.curse&&echoLedger.solved.garden]
    ].map(([id,title,desc,check])=>({id:'infinity_'+id,title,titleReward:title,desc,check,icon:'◈'}));

    function checkInfinityTitles() {
      const unlocked=[];
      for (const title of infinityTitles) {
        if (unlockedAchievements.has(title.id)||!title.check()) continue;
        unlockedAchievements.add(title.id);
        unlocked.push(title.titleReward);
      }
      if (unlocked.length) showToast('Títulos disponíveis no Códice · '+unlocked.join(' · '));
    }

    function readEchoLedger(raw) {
      const solved=Object.create(null);
      // Branches need not be in topological display order.
      for (let pass=0;pass<echoCases.length;pass++) {
        let changed=false;
        for (const entry of echoCases) if (!Object.hasOwn(solved,entry.id) &&
            entry.requires.every(id=>Object.hasOwn(solved,id)) && ['public','archive'].includes(raw?.solved?.[entry.id])) {
          solved[entry.id]=raw.solved[entry.id];changed=true;
        }
        if (!changed) break;
      }
      return {version:1,solved,
        clues:Object.fromEntries(echoCases.filter(entry=>Number.isInteger(raw?.clues?.[entry.id]))
          .map(entry=>[entry.id,Math.max(0,Math.min(3,raw.clues[entry.id]))])),
        hints:Object.fromEntries(echoCases.filter(entry=>Number.isInteger(raw?.hints?.[entry.id]))
          .map(entry=>[entry.id,Math.max(0,Math.min(3,raw.hints[entry.id]))])),
        seenLetters:Array.isArray(raw?.seenLetters)?echoCases.map(x=>x.id).filter(id=>raw.seenLetters.includes(id)):[],
        trusted:raw?.trusted===true};
    }

    function echoUnlocked(entry) {
      return entry.requires.every(id=>Object.hasOwn(echoLedger.solved,id));
    }

    function atEchoPlace(entry) {
      const {x,z}=echoPlaces[entry.place];
      return Math.hypot(player.pos.x-x,player.pos.z-z)<=3.1;
    }

    function inspectEchoEra(id,era) {
      const entry=echoesById.get(id);
      if (!gameRunning||!entry||!echoUnlocked(entry)||!atEchoPlace(entry)||!Number.isInteger(era)||era<0||era>2) return false;
      if (era===2&&!echoLedger.solved.clock) return false;
      if (era<2) echoLedger.clues[id]=(echoLedger.clues[id]||0)|(1<<era);
      echoLens={place:entry.place,caseId:entry.id,era};
      selectedEcho=id;
      return true;
    }

    function solveEcho(id,answer,choice) {
      const entry=echoesById.get(id);
      if (!gameRunning||!entry||!echoUnlocked(entry)||!atEchoPlace(entry)||echoLedger.solved[id]||
          echoLedger.clues[id]!==3||answer!==entry.answer||!['public','archive'].includes(choice)) return false;
      echoLedger.solved[id]=choice;
      echoLedger.trusted ||= duoEnabled&&(id==='bjorn'||id==='agnes');
      const decision=choice==='public'?'Uma cópia pública fica no local.':'O original fica protegido no acervo de Leonor.';
      recordChronicle(entry.title,decision+' '+entry.scenes[2]);
      discoverHistoricalRecord(entry.record);
      addStanding(echoPlaces[entry.place].region,choice==='public'?3:1);
      changeRelationship('scribe',choice==='archive'?3:1,2);
      player.zeny=Math.min(9999999,player.zeny+entry.zeny);
      gainExp(entry.xp);
      if (duoEnabled) gainCompanionExp(Math.ceil(entry.xp*.65));
      checkInfinityTitles();
      emitFeedback('task');
      audio?.playQuest();
      showSpecialDiscoveryBanner('◈',entry.title,'Fragmento recuperado · '+Object.keys(echoLedger.solved).length+'/'+echoCases.length+'.');
      saveGameProgress(true);
      return true;
    }

    function addEchoPanel() {
      const root=document.getElementById('echo-body');
      root.replaceChildren();
      const solved=Object.keys(echoLedger.solved);
      const intro=document.createElement('p');
      intro.className='infinity-lead';
      intro.textContent=solved.length===0
        ? 'Leonor ouviu falar de inscrições junto ao rio. Encontre a Pedra da Cheia para recuperar a primeira memória.'
        : solved.includes('clock')?'O relógio restaurado permite consultar possibilidades futuras nos locais estudados.'
          :'O Relógio de Chronos guarda os fragmentos das memórias. Visite os locais indicados para interpretar o Passado e o Presente.';
      root.append(intro);
      const count=document.createElement('meter');
      count.min=0;count.max=echoCases.length;count.value=solved.length;
      count.setAttribute('aria-label','Fragmentos recuperados');
      const summary=document.createElement('p');
      summary.className='infinity-record';
      summary.append(count,' '+solved.length+' de '+echoCases.length+' fragmentos');
      root.append(summary);
      const list=document.createElement('div');
      list.className='echo-list';
      const body=document.createElement('section');
      body.className='echo-detail';
      for (const entry of echoCases) {
        const status=echoLedger.solved[entry.id]?'Concluída':echoUnlocked(entry)?'Disponível':'Bloqueada';
        const button=journalButton(entry.title,()=>selectEchoCase(entry.id));
        const state=document.createElement('small');
        state.textContent=status;
        button.dataset.status=status;
        button.append(state);
        button.setAttribute('aria-pressed',String(entry.id===selectedEcho));
        if (entry.id===selectedEcho) button.id='echo-current-site';
        list.append(button);
      }
      const container=document.createElement('div');
      container.className='echo-layout';
      container.append(list,body);
      root.append(container);
      renderEchoDetail(body,echoesById.get(selectedEcho)||echoCases[0]);
    }

    function selectEchoCase(id,focusDetail=false) {
      selectedEcho=id;
      addEchoPanel();
      const active=document.getElementById('echo-current-site');
      active?.scrollIntoView({block:'nearest'});
      const target=focusDetail?document.querySelector('.echo-detail h3'):active;
      target?.focus();
    }

    function renderEchoDetail(body,entry) {
      const place=echoPlaces[entry.place],complete=echoLedger.solved[entry.id],open=echoUnlocked(entry),near=atEchoPlace(entry);
      const text=(tag,content)=>{const el=document.createElement(tag);el.textContent=content;body.append(el);return el;};
      text('h3',entry.title).tabIndex=-1;
      if (!open) {
        text('p','Pré-requisitos · '+entry.requires.map(id=>echoesById.get(id).title).join(' · '));
        return;
      }
      text('p',place.label);
      if (!near) {
        if (!complete) text('p','Visite este local para examinar as memórias.');
        const status=text('div','');
        status.setAttribute('role','status');
        status.before(journalButton('Traçar rota',()=>{
          if (setWayfinderDestination(place,place.label,true)) toggleModal('map-modal');
          else status.textContent='Ainda não há um ponto acessível perto deste local.';
        },true));
      }
      renderEchoEvidence(body,entry,near);
      if (!complete) renderEchoHints(body,entry);
      if (complete) {
        const debrief=document.createElement('div');
        debrief.className='echo-debrief';
        const heading=document.createElement('h4');
        heading.tabIndex=-1;
        heading.textContent='Fragmento recuperado';
        const explanation=document.createElement('p');
        explanation.textContent=entry.explanation;
        debrief.append(heading,explanation);
        body.append(debrief);
        text('p',complete==='public'?'Fragmento exposto · Cópia pública no local.':'Fragmento preservado · Original no acervo de Leonor.');
        const actions=document.createElement('div');
        actions.className='infinity-buttons';
        actions.append(journalButton('Consultar contexto histórico',()=>openHistory(entry.record)));
        const next=echoCases.find(other=>other.requires.includes(entry.id)&&echoUnlocked(other)&&!echoLedger.solved[other.id]);
        if (next) actions.append(journalButton('Próxima investigação',()=>selectEchoCase(next.id,true),true));
        body.append(actions);
      } else if (near && echoLedger.clues[entry.id]===3) {
        const label=text('label',entry.question+' ');
        const answer=document.createElement('select');
        answer.add(new Option('Escolha uma interpretação',''));
        for (const option of (entry.xp%2?[entry.answer,entry.wrong]:[entry.wrong,entry.answer])) answer.add(new Option(option,option));
        label.append(answer);
        const decision=text('label','Destino do fragmento ');
        const choice=document.createElement('select');
        choice.add(new Option('Expor uma cópia no local','public'));
        choice.add(new Option('Preservar o original no acervo','archive'));
        decision.append(choice);
        const feedback=text('p','');
        feedback.setAttribute('role','status');
        body.append(journalButton('Registrar interpretação',()=>{
          if (!answer.value) {
            feedback.textContent='Escolha uma interpretação para registrar.';
            answer.focus();
          } else if (solveEcho(entry.id,answer.value,choice.value)) {
            addEchoPanel();
            document.querySelector('.echo-debrief h4')?.focus();
          } else {
            feedback.textContent='Compare as duas memórias acima e tente outra interpretação.';
          }
        },true));
      }
    }

    function renderEchoEvidence(body,entry,near) {
      const clues=echoLedger.clues[entry.id]||0;
      if (!near&&!clues) return;
      const section=document.createElement('section');
      section.className='echo-evidence';
      const heading=document.createElement('h4');
      heading.textContent='Memórias de Chronos';
      const progress=document.createElement('p');
      progress.className='echo-progress';
      const count=Number(Boolean(clues&1))+Number(Boolean(clues&2));
      progress.textContent=count===2?'2 de 2 evidências coletadas. Compare as duas memórias.':count+' de 2 evidências coletadas.';
      const cards=document.createElement('div');
      cards.className='echo-evidence-grid';
      const note=document.createElement('p');
      note.className='infinity-record';
      note.textContent='As memórias pertencem à ficção de Chronos.';
      section.append(heading,progress,cards,note);
      body.append(section);
      for (const [era,label] of echoEras.entries()) {
        if (era===2&&(!near||!echoLedger.solved.clock)) continue;
        const seen=era<2?Boolean(clues&(1<<era)):echoLens?.caseId===entry.id&&echoLens.era===era;
        if (!near&&!seen) continue;
        const card=document.createElement('div');
        card.className='echo-evidence-card';
        const title=document.createElement('h5');
        title.textContent=label;
        const memory=document.createElement('p');
        memory.textContent=seen?entry.scenes[era]:era===2?'Veja como o lugar poderia mudar.':'Examine a memória para revelar a evidência.';
        memory.tabIndex=-1;
        memory.dataset.era=era;
        card.append(title,memory);
        if (near && (!seen||echoLens?.caseId!==entry.id||echoLens.era!==era)) {
          const button=journalButton(label,()=>{
            if (!inspectEchoEra(entry.id,era)) return;
            body.replaceChildren();
            renderEchoDetail(body,entry);
            body.querySelector(`[data-era="${era}"]`)?.focus();
          });
          card.append(button);
        }
        cards.append(card);
      }
    }

    function renderEchoHints(body,entry) {
      const hints=[
        'Procure pela marca do Relógio em '+echoPlaces[entry.place].label+'.',
        'Leia o registro sobre '+historicalRecords.find(row=>row.id===entry.record).topic+' antes de comparar as épocas.',
        entry.scenes[0]
      ];
      const hint=document.createElement('p');
      hint.className='infinity-record';
      hint.setAttribute('aria-live','polite');
      const button=journalButton('Mostrar pista',()=>{
        echoLedger.hints[entry.id]=Math.min(hints.length,(echoLedger.hints[entry.id]||0)+1);
        update();
      });
      const update=()=>{
        const seen=echoLedger.hints[entry.id]||0;
        hint.textContent=seen?('Pista '+seen+' de '+hints.length+' · '+hints[seen-1]):'';
        hint.hidden=!seen;
        button.textContent=seen?'Próxima pista':'Mostrar pista';
        button.hidden=seen===hints.length;
      };
      body.append(button,hint);
      update();
    }

    function openEchoPlace(place) {
      const nearby=echoCases.filter(entry=>entry.place===place&&echoUnlocked(entry));
      if (!nearby.length) return;
      selectedEcho=(nearby.find(entry=>!echoLedger.solved[entry.id])||nearby[0]).id;
      toggleModal('echo-modal');
    }

    function echoSitesForPlayer() {
      const count=Object.keys(echoLedger.solved).length;
      if (echoSiteCache.ledger!==echoLedger||echoSiteCache.solved!==count) {
        const places=new Set(echoCases.filter(echoUnlocked).map(entry=>entry.place));
        echoSiteCache={ledger:echoLedger,solved:count,places:Array.from(places,id=>({id,...echoPlaces[id]}))};
      }
      return echoSiteCache.places;
    }

    function addEchoJournal(root,category) {
      if (!['Todas','Exploração','Investigações','Ecos'].includes(category)) return;
      const card=document.createElement('section');
      card.className='chronos-card';
      const title=document.createElement('h3');title.textContent='Ecos de Chronos';
      const summary=document.createElement('p');
      summary.textContent=Object.keys(echoLedger.solved).length+' de 15 fragmentos recuperados. Consulte investigações, indícios e pré-requisitos.';
      card.append(title,summary,journalButton('Abrir Relógio de Chronos',()=>toggleModal('echo-modal')));
      root.append(card);
    }

    function addEchoRumor(npc,actions,button) {
      if (!['elder','scribe','porter','keeper','steward'].includes(npc.id)) return;
      const next=echoCases.find(entry=>echoUnlocked(entry)&&!echoLedger.solved[entry.id]);
      if (next) actions.append(button('Pedir notícias sobre os Ecos',false,()=>{
        selectedEcho=next.id;
        document.getElementById('dlg-text').textContent='Ouvi falar de '+echoPlaces[next.place].label+'. '+next.scenes[0];
      }));
    }

    function drawEchoPlaces(painter,add,time) {
      const ctx=painter.ctx;
      for (const p of echoSitesForPlayer()) add(p.x,p.z,(x,y)=>{
        const known=echoCases.some(entry=>entry.place===p.id&&echoLedger.solved[entry.id]==='public');
        pixelEllipse(ctx,'#21352f91',x,y,8,3);
        pixelRect(ctx,'#364a43',x-5,y-8,11,8);
        pixelRect(ctx,'#99ae94',x-4,y-9,9,2);
        pixelRect(ctx,known?'#f4d280':'#83c3cb',x-1,y-13,3,4);
        if (known||echoLens?.place===p.id) {
          const flicker=uiSettings.environment ? Math.round(Math.sin(time*1.6+p.x)*2):0;
          pixelRect(ctx,'#cfefe28a',x-3,y-18+flicker,2,2);
          pixelRect(ctx,'#efd496c0',x+4,y-20-flicker,2,2);
        }
        if (echoLens?.place===p.id && document.getElementById('echo-modal').style.display==='flex') {
          const palette=['#9ed5dd70','#e8cb8760','#a6bfef80'];
          pixelEllipse(ctx,palette[echoLens.era],x,y-4,22,9);
        }
      },43);
      if (echoLedger.solved.garden) add(-4,63,(x,y)=>{
        for(let i=0;i<7;i++){
          const dx=i*5-16,dy=i%2?5:0;
          pixelRect(ctx,'#315f4c',x+dx,y-11-dy,2,12);
          pixelRect(ctx,i%2?'#eb9aa2':'#f8d585',x+dx-2,y-13-dy,6,4);
          pixelRect(ctx,'#fff1c5',x+dx,y-13-dy,2,2);
        }
      },26);
    }
