    const chapters = [
      {id:'water',title:'O canal silencioso',category:'História principal',npc:'elder',landmark:'archive',reward:95,experience:125,item:'river_charter',
        reason:'O canal secou junto às lavouras. Duas cópias de um acordo culpam pessoas diferentes.',
        task:'Investigue às margens do rio. Fale com Mila, Nuno e Irmã Inês, ou leia os registros. Apresente uma solução a Aldric.'},
      {id:'fair',title:'Bancas para quem?',category:'Comércio e diplomacia',npc:'guild',landmark:'fairground',reward:105,experience:135,item:'fair_seal',
        reason:'A feira voltou a atrair viajantes. Madalena quer definir quem poderá vender na praça.',
        task:'Converse com Madalena no Mercado do Vale e escolha quem terá acesso às bancas.'},
      {id:'charter',title:'Quem guarda a ponte',category:'Desenvolvimento da vila',npc:'steward',landmark:'keep',reward:125,experience:160,item:null,
        reason:'Uma travessia segura beneficia quem colhe, quem vende e quem patrulha. Ada precisa distribuir o trabalho de manutenção.',
        task:'Vá ao Castelo do Marco Leste e proponha um acordo a Ada.'}
    ];

    const chapterRoutes = {
      water: [
        {id:'repair',name:'Reparar a comporta',effect:'A lavoura cresce 20% mais rápido. Mila e a aldeia ganham confiança em você.',
          available:()=>inventoryCount('limestone')>=(hasTalent('oficina')?2:3),
          requirement:()=>`Leve ${hasTalent('oficina')?2:3} pedras calcárias da pedreira.`},
        {id:'record',name:'Restaurar a regra escrita',effect:'A comunidade usa a margem documentada. Leonor concede respeito e o arquivo registra a prova.',
          available:()=>chronicle.records.includes('arquivo')&&(chronicle.records.includes('rio')||hasTalent('leitura')),
          requirement:()=> 'Leia o livro da biblioteca e a marca de enchente, ou use Leitura crítica.'},
        {id:'mediate',name:'Dividir horários com as testemunhas',effect:'O moinho e as barcas recuperam turnos. O comerciante oferece melhores condições pela reputação local.',
          available:()=>chronicle.water.testimony.length>=(hasTalent('escuta')?1:2),
          requirement:()=>`Converse com ${hasTalent('escuta')?1:2} entre Mila, Nuno e Irmã Inês.`}
      ],
      fair: [
        {id:'open',name:'Abrir bancas itinerantes',effect:'O mercado abre duas horas a mais. Viajantes ganham acesso, enquanto Madalena contesta a decisão.',available:()=>true},
        {id:'guild',name:'Assinar com as oficinas',effect:'A oficina sustenta as bancas e recebe desconto nas melhorias da vila. Madalena ganha confiança.',available:()=>true}
      ],
      charter: [
        {id:'village',name:'Custear a ponte com a feira',effect:'Receba acolhimento das oficinas e um desconto permanente no mercado. A vila assume a manutenção.',available:()=>true},
        {id:'keep',name:'Organizar a guarda pelo castelo',effect:'Ada coordena a proteção e ergue as lanternas do caminho leste. A patrulha ganha confiança.',available:()=>true}
      ]
    };

    function beginChapter(id) {
      const chapter=chapters.find(row=>row.id===id);
      if (!chapter || !gameRunning) return false;
      if (id==='fair' && chronicle.water.phase!=='done') return false;
      if (id==='charter' && chronicle.fair.phase!=='done') return false;
      const state=chronicle[id];
      if (state.phase==='done'||state.phase==='open') return false;
      state.phase='open';
      trackQuest(id);
      recordChronicle(chapter.title,chapter.reason);
      audio?.playDiscovery();
      return true;
    }

    function resolveChapter(id, option) {
      const chapter=chapters.find(row=>row.id===id);
      const route=chapterRoutes[id]?.find(row=>row.id===option);
      if (!chapter || !route || chronicle[id].phase!=='open' || !route.available()) return false;
      if (id==='water' && option==='repair' && !inventoryTransaction({limestone:hasTalent('oficina')?2:3})) return false;
      chronicle[id].phase='done';
      chronicle[id].route=option;
      if (id==='water') {
        if (option==='repair') {changeRelationship('miller',5,4);earnProfession('mining',1);}
        else if (option==='record') changeRelationship('scribe',3,7);
        else {changeRelationship('porter',5,3);changeRelationship('keeper',4,3);addStanding('village',12);}
      } else if (id==='fair') {
        changeRelationship('guild',option==='guild'?8:-8,option==='guild'?4:2);
      } else {
        changeRelationship('steward',option==='keep'?8:3,4);
        if (option==='village') {changeRelationship('guild',5,2);addStanding('village',7);}
        else addStanding('knights_kingdom',9);
      }
      changeRelationship(chapter.npc,3,3);
      addStanding('village',3);
      recordChronicle(chapter.title,`${route.name}. ${route.effect}`);
      if (chapter.item) addItemToInventory(chapter.item);
      player.zeny=Math.min(9999999,player.zeny+chapter.reward);
      gainExp(chapter.experience);
      emitFeedback('task');
      audio?.playQuest();
      showSpecialDiscoveryBanner('✧',`Crônica concluída: ${chapter.title}`,route.effect);
      spawnFloatingText(player.pos,`+${chapter.experience} EXP · +${chapter.reward} Zeny`,'#eac675');
      const next=chapters[chapters.indexOf(chapter)+1];
      chronicle.tracked=next?.id || null;
      saveGameProgress(true);
      return true;
    }

    function onStoryConversation(npc) {
      if (['miller','porter','keeper'].includes(npc.id) && !chronicle.water.testimony.includes(npc.id)) {
        chronicle.water.testimony.push(npc.id);
        recordChronicle(`Depoimento de ${npc.name}`,npc.lines[0]);
        if (chronicle.water.phase==='open') showToast('Depoimento acrescentado ao diário.');
      }
    }

    function addStoryDialogueActions(npc, node, makeButton) {
      for (const chapter of chapters) {
        if (chapter.npc!==npc.id) continue;
        const state=chronicle[chapter.id];
        const required=chapter.id==='fair'?'water':chapter.id==='charter'?'fair':null;
        if (required && chronicle[required].phase!=='done') continue;
        if (state.phase==='done') continue;
        if (state.phase!=='open') node.appendChild(makeButton(`Aceitar: ${chapter.title}`,true,()=>{
          if (beginChapter(chapter.id)) {
            document.getElementById('dlg-text').textContent=chapter.task;
            renderDialogueActions(npc);
          }
        }));
        else node.appendChild(makeButton(`Deliberar: ${chapter.title}`,true,()=>openChapterDecision(chapter.id)));
      }
    }

    function openChapterDecision(id) {
      const chapter=chapters.find(row=>row.id===id);
      if (!chapter || !gameRunning || chronicle[id].phase!=='open' || currentDialogueNPC?.id!==chapter.npc) return;
      closeDialogue();
      closeAllModals();
      const modal=document.getElementById('chapter-modal');
      const body=document.getElementById('chapter-body');
      document.getElementById('chapter-title').textContent=chapter.title;
      modal.style.display='flex';
      syncHUDOverlay();
      body.innerHTML=`<p class="chapter-note">${chapter.reason}</p>
        <p class="record-source">Recompensa · ${chapter.experience} EXP · ${chapter.reward} Zeny${chapter.item?' · '+ITEMS_DB[chapter.item].name:''}</p>`;
      for (const route of chapterRoutes[id]) {
        const card=document.createElement('section');
        card.className='chronos-card';
        const available=route.available();
        card.innerHTML=`<h3>${route.name}</h3><p>${route.effect}</p>
          ${available?'<p class="route-ready">✓ Condições atendidas</p>':`<p class="route-requirement">${route.requirement()}</p>`}
          <button type="button" class="ro-btn ro-btn-primary" ${available?'':'disabled'}>${available?'Confirmar decisão':'Falta uma condição'}</button>`;
        card.querySelector('button').onclick=()=>{
          if (modal.style.display!=='flex' || !resolveChapter(id,route.id)) return;
          closeAllModals();
          updateHUD();
        };
        body.appendChild(card);
      }
    }

    function waterTrackerText() {
      if(chronicle.water.phase!=='open') return 'Fale com Aldric';
      const count=chapterRoutes.water.filter(route=>route.available()).length;
      return count===1?'1 solução pronta para Aldric':count>1?`${count} soluções prontas para Aldric`
        :`Depoimentos: ${chronicle.water.testimony.length}/3`;
    }

    function nextChapterObjective() {
      const tracked=chapters.find(chapter=>chapter.id===chronicle.tracked);
      if (!tracked || chronicle[tracked.id].phase==='done') return null;
      const giver=npcs.find(npc=>npc.id===tracked.npc);
      return {...tracked,desc:chronicle[tracked.id].phase==='open' ? tracked.task : `Fale com ${giver?.name || 'o responsável'}.`,
        ...(giver ? {pos:giver.pos} : {})};
    }

    function contextualLine(npc) {
      if (chronicle.water.phase==='done') {
        const route=chronicle.water.route;
        if(npc.id==='miller'){
          if(route==='repair') return 'A roda voltou a girar junto com o canal reparado. Pode colher na margem sem esperar a próxima chuva.';
          if(route==='record') return 'A carta indica onde começa nossa margem. Marquei o limite no chão para evitar outra disputa.';
          if(route==='mediate') return 'O turno do moinho voltou no quadro da praça. Agora o barqueiro sabe quando baixamos a comporta.';
        }
        if(npc.id==='porter'){
          if(route==='repair') return 'A comporta nova segura a água. Posso levar farinha na barca sem raspar no leito.';
          if(route==='record') return 'Redesenhei a rota de carga com a margem da carta. A outra fica para o moinho.';
          if(route==='mediate') return 'As barcas saem de manhã. À tarde esperamos a roda do moinho parar para seguir viagem.';
        }
        if(npc.id==='scribe' && route==='record') return 'Arquivei as duas versões ao lado da Carta das Águas. Quem vier depois poderá conferir as cláusulas.';
      }
      if (npc.id==='guild' && chronicle.fair.phase==='done') {
        return chronicle.fair.route==='open' ? 'Os viajantes já tomaram uma parte da praça. Ainda quero ver se cumprem a regra dos pesos.' : 'A oficina do tear já cobriu duas bancas. Agora os aprendizes têm lugar na feira.';
      }
      if (npc.id==='steward' && chronicle.charter.phase==='done') {
        return chronicle.charter.route==='keep' ? 'A guarda colocou lanternas no caminho. As rondas agora incluem a ponte.' : 'Os vendedores apresentaram a conta da manutenção. Registrei todas as contribuições.';
      }
      if (npc.id==='elder' && chronicle.water.phase==='open') return 'Investigue antes de decidir. Quem usa a água conhece partes diferentes da história.';
      return '';
    }
