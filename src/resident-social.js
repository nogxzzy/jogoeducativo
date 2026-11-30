    const residentMoods = {
      afetuoso: {traits:'Afetuoso · paciente', greet:'Ainda bem que chegou.', praise:'Fico contente que tenha reparado',
        insult:'Doeu ouvir isso. Podemos falar com mais cuidado', apology:'Aceito suas desculpas', farewell:'Vá com cuidado',
        trust:'Vou lhe contar algo que costumo guardar', reaction:'Sorriso', pace:15, gain:2, conflict:2},
      preciso: {traits:'Metódico · franco', greet:'Chegou em boa hora.', praise:'Obrigado por prestar atenção aos detalhes',
        insult:'Se há uma crítica, diga qual é', apology:'Está esclarecido', farewell:'Até nosso próximo encontro',
        trust:'Vale a pena ouvir sua opinião sobre isto', reaction:'Aceno', pace:21, gain:1, conflict:1},
      brincalhao: {traits:'Brincalhão · observador', greet:'Até que enfim uma boa interrupção!', praise:'Vou fingir que não gostei de ouvir isso',
        insult:'Bela provocação. Desperdiçada, mas bela', apology:'Aceito, e sem multa', farewell:'Leve um bom causo para a volta',
        trust:'Se você prometer não rir antes da hora, conto uma coisa', reaction:'Riso', pace:13, gain:2, conflict:1},
      sonhador: {traits:'Imaginativo · curioso', greet:'Eu estava com a cabeça longe.', praise:'Seu elogio me deu outra ideia',
        insult:'Tinha imaginado uma conversa melhor do que essa', apology:'Podemos recomeçar', farewell:'Espero que encontre algo bonito no caminho',
        trust:'Tenho pensado nisto desde ontem', reaction:'Surpresa', pace:19, gain:2, conflict:2},
      reservado: {traits:'Reservado · atento', greet:'Posso ouvir por um instante.', praise:'Isso significa mais do que parece',
        insult:'Prefiro voltar ao que estava fazendo', apology:'Agradeço por dizer isso', farewell:'Boa viagem',
        trust:'Já nos conhecemos o bastante para eu falar disso', reaction:'Gratidão', pace:25, gain:1, conflict:3},
      diplomatico: {traits:'Diplomático · ponderado', greet:'Podemos conversar sem pressa.', praise:'Agradeço. Muita gente ajudou',
        insult:'Podemos discordar sem estragar o dia', apology:'Vamos deixar a discussão para trás', farewell:'Que sua viagem corra bem',
        trust:'Quero ouvir mais de um ponto de vista sobre isto', reaction:'Sorriso', pace:17, gain:1, conflict:1}
    };

    function residentLines(person) {
      const {mood,quote,subject,site,habit} = person;
      const voice = residentMoods[mood];
      const tone = {
        afetuoso: [
          `Quer andar comigo? Hoje posso mostrar ${site}. Tem companhia que faz bem logo de manhã.`,
          `Guardei um tempo para conversar. Se quiser, explico por que me importo tanto com ${subject}.`,
          `Meu jeito de descansar é ${habit}. Se eu parar de fazer isso, provavelmente preciso de companhia.`,
          `Quando voltar, procure alguém disposto a ouvir em ${site}. Gosto de saber por onde as pessoas andaram.`
        ],
        preciso: [
          `Bom dia. Antes de seguir, preciso verificar um detalhe em ${site}. Posso lhe indicar o caminho.`,
          `Tenho um intervalo antes de retomar ${subject}. O que você quer saber primeiro?`,
          `Tenho o hábito de ${habit}. Descobri que o trabalho sai melhor quando faço isso antes de recomeçar.`,
          `Se for a ${site}, reserve tempo para voltar antes que as sombras escondam os detalhes.`
        ],
        brincalhao: [
          `Bom dia! Em ${site} costumo trabalhar antes que o vale abra os olhos. Assim ninguém me manda trabalhar mais depressa.`,
          `Quer ouvir sobre ${subject}? Prometo contar primeiro a parte em que eu quase fiz tudo errado.`,
          `Gosto de ${habit}. Dizem que é mania, mas até agora ninguém sugeriu uma mais divertida.`,
          `Boa viagem. Se alguém em ${site} contar um causo melhor que os meus, traga a história inteira.`
        ],
        sonhador: [
          `A primeira luz muda as cores de ${site}. Um dia ainda vou conseguir descrever aquele clarão direito.`,
          `Eu tinha uma ideia sobre ${subject}. Acho que preciso conversar antes de tentar pôr tudo em prática.`,
          `Às vezes começo a ${habit} e esqueço que o mundo continuou andando enquanto isso.`,
          `Espero que passe por ${site} em uma hora diferente da última vez. O vale se transforma quando a luz vira.`
        ],
        reservado: [
          `Chegou cedo. Costumo apreciar o silêncio de ${site} antes que as estradas encham.`,
          `Tenho uns minutos. Prefiro conversar sobre ${subject}; pelo menos conheço o assunto.`,
          `Quando preciso ficar só, procuro ${habit}. Governo melhor meu tempo assim.`,
          `Boa viagem. ${site[0].toLocaleUpperCase('pt-BR')+site.slice(1)} parece outro lugar quando você para para escutar.`
        ],
        diplomatico: [
          `Bom dia. Antes de a pressa tomar conta da estrada, quero conversar com quem frequenta ${site}.`,
          `Sobre ${subject}, há opiniões diferentes. Posso contar como cheguei à minha, se você tiver tempo.`,
          `Costumo ${habit} antes de uma conversa difícil. Isso me ajuda a fazer perguntas em vez de dar ordens.`,
          `Quando visitar ${site}, ouça também quem chega de fora. Sempre aprendemos algo com a segunda versão.`
        ]
      }[mood];
      const details = {
        morning:tone[0],
        afternoon:tone[1],
        night:`Boa noite. A esta hora já deixei de lado ${subject}. Amanhã podemos nos encontrar aqui: ${site}.`,
        weather:`A chuva mudou meus planos para hoje. Se quiser saber sobre ${subject}, é melhor conversarmos longe do caminho.`,
        familiar:`${voice.trust}: ${subject}. Sempre aprendo algo quando explico meu trabalho.`,
        reserved:`Depois da nossa última conversa, prefiro manter o assunto no meu ofício. Posso lhe falar sobre ${subject}.`,
        chat:quote,
        work:`Meu trabalho agora envolve ${subject}. Reservei a manhã para isso; mais tarde talvez consiga mostrar os detalhes.`,
        region:tone[3],
        habit:tone[2],
        praise:`${voice.praise}. Quero dedicar o mesmo cuidado a ${subject}.`,
        insult:`${voice.insult}. Tenho ${subject} para resolver e pouco tempo para essa conversa.`,
        apology:`${voice.apology}. Se quiser conversar de novo, podemos começar por ${subject}.`,
        farewell:`${voice.farewell}. Se lembrar de mim durante o passeio, procure este lugar: ${site}.`
      };
      return Object.freeze(details);
    }

    const socialActions = [
      ['greet','Cumprimentar'],['chat','Conversar'],['work','Ofício'],['region','Região'],
      ['praise','Elogiar o trabalho'],['insult','Insultar de leve'],['apology','Pedir desculpas'],['farewell','Despedir-se']
    ];
    let socialConversation = 0;
    let socialMode = false;
    let dialogueOpener = null;

    function cleanSocialMemory(raw) {
      const result = Object.create(null);
      if (!raw || typeof raw!=='object') return result;
      const clamp = (value,min,max) => Number.isInteger(value) ? Math.max(min,Math.min(max,value)) : 0;
      for (const id of residentDirectory.keys()) {
        const item = raw[id];
        if (!Array.isArray(item) || item.length!==6) continue;
        result[id] = [clamp(item[0],-8,8),clamp(item[1],0,31),clamp(item[2],0,999999),
          clamp(item[3],0,999999),clamp(item[4],0,999999),clamp(item[5],0,16)];
      }
      return result;
    }

    function residentAffinity(id) {
      const score = chronicle.social[id]?.[0] || 0;
      return score>=7?'Amizade':score>=4?'Cordial':score>=2?'Simpatia':score<=-5?'Descontente':score<0?'Desconfiança'
        :chronicle.social[id]?'Conhecido':'Primeiro encontro';
    }

    function socialGreeting(npc) {
      const memory = chronicle.social[npc.id];
      const lines = npc.social.lines;
      if (weatherState==='Chuva Suave') return lines.weather;
      if (memory?.[0]<0) return lines.reserved;
      if (memory?.[0]>=4 || (chronicle.favor[npc.id]?.trust || 0)>=5) return lines.familiar;
      if (festivalState.phase==='active' && npc.social.district==='praca') {
        return 'Hoje a praça está em festa. '+lines.region;
      }
      if (worldClockMinutes>=1140 || worldClockMinutes<330) return lines.night;
      return worldClockMinutes<720 ? lines.morning : lines.afternoon;
    }

    function speakWithResident(npc,action) {
      if (currentDialogueNPC!==npc || !socialActions.some(([id])=>id===action)) return;
      const voice = residentMoods[npc.social.mood];
      const lines = npc.social.lines;
      const memory = chronicle.social[npc.id];
      const previous=[memory[0],memory[1]];
      const context = contextualLine(npc);
      const status = document.getElementById('dlg-reaction');
      let text = lines[action], reaction = '';
      switch (action) {
        case 'greet':
          text = socialGreeting(npc);
          reaction = 'Cumprimento';
          break;
        case 'chat':
          text = [context || lines.chat,lines.habit,lines.region,lines.work][socialConversation++%4];
          memory[1] |= 2;
          if (context) memory[1] |= 8;
          break;
        case 'praise':
          if (memory[2]!==worldDay) {
            memory[0] = Math.min(8,memory[0]+voice.gain);
            memory[2] = worldDay;
          }
          reaction = voice.reaction;
          break;
        case 'insult':
          if (memory[3]!==worldDay) {
            const previous = memory[0];
            memory[0] = Math.max(-8,memory[0]-voice.conflict);
            memory[5] += previous-memory[0];
            memory[3] = worldDay;
            memory[1] |= 4;
          }
          reaction = npc.social.mood==='brincalhao' ? 'Ironia' : 'Desagrado';
          break;
        case 'apology':
          if (memory[1]&4) {
            memory[0] = Math.min(8,memory[0]+memory[5]);
            memory[1] &= ~4;
            memory[5] = 0;
          }
          reaction = 'Reconciliação';
          break;
        case 'farewell':
          if (socialMode && document.getElementById('dlg-text').textContent===lines.farewell) {
            closeDialogue();
            return;
          }
          reaction = 'Até logo · E ou Despedir-se para fechar';
          break;
      }
      const former = document.activeElement?.dataset.socialAction;
      socialMode = true;
      document.getElementById('dlg-text').textContent = text;
      const emotion=residentEmotion(npc,action,previous);
      if(action==='apology') memory[1] |= 16;
      status.textContent = reaction && reaction!==emotion ? emotion+' · '+reaction : emotion;
      status.hidden = false;
      npc.gesture = 0.85;
      if (audio) audio.playSocialCue(npc.livingReaction.emotion);
      updateResidentDialogueIdentity(npc);
      renderResidentActions(npc);
      const buttons = document.getElementById('dlg-social');
      (buttons.querySelector(`[data-social-action="${former}"]`) || buttons.querySelector('[data-social-action="chat"]')).focus({preventScroll:true});
    }

    function updateResidentDialogueIdentity(npc) {
      const role = document.getElementById('dlg-npc-role');
      role.textContent = [npc.role,npc.family,residentAffinity(npc.id)].join(' · ');
      const traits = document.getElementById('dlg-traits');
      traits.textContent = residentMoods[npc.social.mood].traits+(npc.genesis?'':' · '+relationshipLabel(npc.id));
    }

    function beginResidentDialogue(npc) {
      dialogueOpener = document.activeElement;
      socialConversation = 0;
      socialMode = false;
      const status = document.getElementById('dlg-reaction');
      delete document.getElementById('dialogue-box').dataset.emotion;
      status.textContent = '';
      status.hidden = true;
      if (!chronicle.social[npc.id]) chronicle.social[npc.id] = [0,1,0,0,worldDay,0];
      updateResidentDialogueIdentity(npc);
    }

    function renderResidentActions(npc) {
      const group = document.getElementById('dlg-social');
      group.hidden = false;
      group.replaceChildren();
      for (const [action,label] of socialActions) {
        if (action==='apology' && !(chronicle.social[npc.id][1]&4)) continue;
        const button = document.createElement('button');
        button.className = 'ro-btn';
        button.type = 'button';
        button.textContent = label;
        button.dataset.socialAction = action;
        button.addEventListener('click',()=>speakWithResident(npc,action));
        group.append(button);
      }
    }
