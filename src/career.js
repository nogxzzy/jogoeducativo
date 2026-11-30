    const disciplines = [
      {id:'scholar',name:'Erudito',talents:[
        ['leitura','Leitura crítica','Reconheça pistas documentais e use registros como prova nas negociações.'],
        ['arquivo','Arquivo de campo','Receba 20 EXP adicionais por registro histórico novo.']
      ]},
      {id:'artisan',name:'Artesão',talents:[
        ['oficina','Oficina de reparos','Desbloqueie o Broquel Rebitado e obtenha acesso às soluções de reparo do canal.'],
        ['reuso','Reaproveitamento','Reduza em um os minérios exigidos nas receitas da forja, preservando o mínimo de um.']
      ]},
      {id:'explorer',name:'Explorador',talents:[
        ['trilhas','Cartógrafo','Descubra os pontos de ofício no mapa e caminhe 8% mais rápido em terra.'],
        ['margens','Leitura da corrente','Inicie a pescaria com uma etapa vencida.']
      ]},
      {id:'trader',name:'Comerciante',talents:[
        ['balanca','Balança justa','Receba um desconto de 9% nas compras dos comerciantes.'],
        ['feira','Rede de feiras','Receba 15% a mais ao vender produtos da mochila.']
      ]},
      {id:'envoy',name:'Diplomata',talents:[
        ['escuta','Escuta atenta','Abra a via de mediação mesmo sem reunir duas testemunhas.'],
        ['acordo','Acordos duradouros','Receba +2 de confiança nas ajudas e nas mediações.']
      ]},
      {id:'warden',name:'Guardião',talents:[
        ['guarda','Guarda firme','Receba +2 DEF e reduza mais o dano ao bloquear.'],
        ['passo','Passo de proteção','Ganhe 0,14 s a mais de proteção após a esquiva.']
      ]}
    ];

    const professionNames = {fishing:'Pesca', mining:'Mineração', cultivation:'Cultivo', crafting:'Artesanato', cooking:'Culinária', trade:'Comércio'};
    const supplementalStats = {
      knowledge:['Conhecimento','Aumenta a experiência obtida ao estudar registros.'],
      charisma:['Carisma','Amplia ganhos de confiança em decisões que ajudam NPCs.'],
      endurance:['Resistência','Melhora a recuperação de HP durante a exploração.'],
      perception:['Percepção','Aumenta a distância de percepção de interações.']
    };
    const questIds = new Set(INITIAL_QUESTS.map(quest => quest.id));
    const skillIds = new Set(disciplines.flatMap(branch => branch.talents.map(([id]) => id)));

    function freshChronicle() {
      return {
        talents: [], professions:{}, favor:{}, social:Object.create(null), regional:{}, records:[], landmarks:[],
        tracked:'q1', hidden:[], notes:[], favorites:[], shortcuts:[null,null,null,null],
        trade:{day:0,items:{}}, garden:null, veins:{}, decor:'simple',
        water:{phase:'untouched',testimony:[],route:null}, fair:{phase:'unheard',route:null},
        charter:{phase:'unheard',route:null},
        expedition:{phase:'guide',stones:[],route:null,defeated:false},
        villageEventDay:0
      };
    }
    let chronicle = freshChronicle();

    function hasTalent(id) {
      return chronicle.talents.includes(id);
    }

    function talentPoints() {
      return Math.max(0,2 + Math.floor((player.level - 1) / 2) - chronicle.talents.length);
    }

    function learnTalent(id) {
      const branch = disciplines.find(group => group.talents.some(([key]) => key === id));
      if (!branch || !gameRunning || hasTalent(id) || !talentPoints()) return false;
      const [first,second] = branch.talents;
      if (id === second[0] && (!hasTalent(first[0]) || player.level < 4)) return false;
      chronicle.talents.push(id);
      emitFeedback('level');
      audio?.playDiscovery();
      showToast(`Talento aprendido: ${branch.talents.find(([key]) => key === id)[1]}.`);
      updateHUD();
      return true;
    }

    function earnProfession(id, amount) {
      if (!Object.hasOwn(professionNames,id) || amount < 1) return;
      const before = chronicle.professions[id] || 0;
      const next = Math.min(999,before+amount);
      chronicle.professions[id] = next;
      if (Math.floor(before/4) < Math.floor(next/4)) {
        showToast(`${professionNames[id]} atingiu o grau ${1+Math.floor(next/4)}.`);
        emitFeedback('task');
      }
    }

    function addStanding(region, amount) {
      if (!REGIONS_DB.some(entry => entry.id === region)) return;
      chronicle.regional[region] = Math.max(-20,Math.min(50,(chronicle.regional[region] || 0)+amount));
    }

    function changeRelationship(npcId, trust, respect = 0) {
      if (!npcs.some(npc => npc.id === npcId)) return;
      const entry = chronicle.favor[npcId] || {trust:0,respect:0};
      const bonus = trust > 0 ? (hasTalent('acordo') ? 2 : 0) + Math.floor((player.stats.charisma-5)/5) : 0;
      entry.trust = Math.min(30,Math.max(-20, entry.trust + trust + bonus));
      entry.respect = Math.min(30,Math.max(0, entry.respect + respect));
      chronicle.favor[npcId] = entry;
    }

    function relationshipLabel(id) {
      const relation = chronicle.favor[id];
      if (!relation) return 'Conhecido';
      if (relation.trust >= 10 && relation.respect >= 5) return 'Amizade';
      if (relation.trust >= 4) return 'Confiança';
      if (relation.trust <= -4) return 'Rivalidade';
      if (relation.respect >= 3) return 'Respeito';
      return 'Conhecido';
    }

    function recordChronicle(title, note) {
      chronicle.notes.unshift({title,note,day:worldDay});
      chronicle.notes.length = Math.min(chronicle.notes.length,50);
    }

    function trackQuest(id) {
      if (!questIds.has(id) && !['water','fair','charter','expedition'].includes(id)) return false;
      chronicle.tracked = id;
      chronicle.hidden = chronicle.hidden.filter(key => key !== id);
      updateHUD();
      return true;
    }

    function setQuestHidden(id, hidden) {
      if (!questIds.has(id)) return false;
      if (hidden && !chronicle.hidden.includes(id)) chronicle.hidden.push(id);
      if (!hidden) chronicle.hidden = chronicle.hidden.filter(key => key !== id);
      if (chronicle.tracked === id && hidden) chronicle.tracked = null;
      updateHUD();
      return true;
    }

    function renderCareer() {
      const body = document.getElementById('career-body');
      body.innerHTML = `
        <p class="chapter-note"><b>${talentPoints()} pontos de talento.</b> Você pode combinar especializações. Ganhe mais um ponto a cada dois níveis.</p>
        <div class="skill-grid">${disciplines.map(branch=>`
          <section class="chronos-card">
            <h3>${branch.name}</h3>
            ${branch.talents.map(([id,name,desc],i)=>{
              const known = hasTalent(id), locked = i===1 && (player.level<4 || !hasTalent(branch.talents[0][0]));
              return `<div class="talent-row"><b>${name}</b><p>${desc}</p>
                <button class="ro-btn" data-learn="${id}" ${known || locked || !talentPoints() ? 'disabled' : ''}>
                  ${known ? 'Aprendido' : locked ? 'Nível 4 + talento anterior' : 'Aprender · 1 ponto'}
                </button></div>`;
            }).join('')}
          </section>`).join('')}</div>
        <details class="chronos-options"><summary>Ofícios e relações</summary>
          <div class="skill-grid">${Object.entries(professionNames).map(([id,label])=>{
            const xp = chronicle.professions[id]||0;
            return `<div class="chronos-card"><b>${label}</b><p>Grau ${1+Math.floor(xp/4)} · ${xp%4}/4 práticas</p></div>`;
          }).join('')}</div>
          <p>Reputação profissional se obtém praticando. Confiança e respeito vêm das decisões registradas.</p>
          ${Object.entries(chronicle.favor).map(([id,rel])=>{
            const npc = npcs.find(n=>n.id===id);
            return npc ? `<div class="stat-row"><b>${npc.name}</b> ${relationshipLabel(id)} · Confiança ${rel.trust} · Respeito ${rel.respect}</div>` : '';
          }).join('')}
        </details>`;
      body.querySelectorAll('[data-learn]').forEach(button=>button.onclick=()=>{
        if (learnTalent(button.dataset.learn)) renderCareer();
      });
    }
