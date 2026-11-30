    const historicalRecords = [
      {id:'senhorio',title:'A terra e o senhorio',topic:'Sociedade medieval e feudalismo',source:'Marc Bloch — A sociedade feudal (1939–1940)',
        fact:'Feudalismo é um termo usado com sentidos diversos. O senhorio concentrava direitos sobre a terra e podia exigir rendas ou serviços. Relações e obrigações variavam conforme o lugar e a época.',
        fiction:'O senhor de Chronos cedeu uma margem à vila por meio de um acordo específico. A Carta das Águas foi criada para o jogo.'},
      {id:'arquivo',title:'A carta de duas margens',topic:'Suserania, vassalagem e escrita',source:'Marc Bloch — A sociedade feudal (1939–1940)',
        fact:'Em contextos da Europa medieval, a vassalagem ligava pessoas de elite por obrigações recíprocas. As obrigações dos trabalhadores nos senhorios pertenciam a relações diferentes. Cartas documentavam direitos, mas podiam circular em cópias divergentes.',
        fiction:'Leonor confronta duas cópias sobre o canal. O documento e suas cláusulas são ficcionais.'},
      {id:'rio',title:'Regular o fluxo',topic:'Agricultura, moinhos e engenharia',source:'Richard Holt — The Mills of Medieval England (1988)',
        fact:'Rodas hidráulicas podiam mover moinhos de cereais e outras instalações. Canais, barragens e direitos da água envolviam manutenção e negociação entre usuários da mesma corrente.',
        fiction:'A roda de Mila e o antigo desvio das barcas situam a disputa no Rio das Memórias, um lugar inventado.'},
      {id:'oficio',title:'Dentro da oficina',topic:'Corporações de ofício e aprendizagem',source:'Steven A. Epstein — Wage Labor and Guilds in Medieval Europe (1991)',
        fact:'Algumas corporações organizavam a formação de aprendizes, a qualidade da produção e o acesso ao ofício. O alcance dessas regras variava. Cidades e trabalhadores também disputavam quem poderia exercer uma profissão.',
        fiction:'A oficina de Madalena é um exemplo ficcional. Os dois regimes da feira foram escritos para explorar escolhas com efeitos diferentes.'},
      {id:'comercio',title:'Pesos no cais',topic:'Comércio e circulação',source:'Spufford, Peter — Power and Profit: The Merchant in Medieval Europe (2002)',
        fact:'Feiras e portos ligavam espaços rurais a redes mercantis. Passagens, pesos, medidas e moedas podiam variar, então a verificação das cargas e a conversão de valores importavam para negociar.',
        fiction:'O manifesto de Nuno e o Zeny pertencem ao jogo.'},
      {id:'mosteiro',title:'O hospício e a cópia',topic:'Cultura escrita e hospitalidade',source:'Regra de São Bento, capítulos 48 e 53',
        fact:'A Regra de São Bento dedica passagens à leitura, ao trabalho e à recepção de hóspedes. Mosteiros concretos tinham práticas e recursos diferentes, e a circulação de manuscritos também envolvia espaços seculares.',
        fiction:'O Mosteiro de Santa Brisa e Irmã Inês são inventados. A prática local de guardar duas cópias pertence à história do jogo.'},
      {id:'castelo',title:'Portões e jurisdição',topic:'Organização política e defesa',source:'Joseph R. Strayer — On the Medieval Origins of the Modern State (1970)',
        fact:'O poder medieval podia envolver autoridades locais, senhoriais, eclesiásticas e régias com competências sobrepostas. Pontes e portões eram locais onde proteção, cobrança e circulação entravam em contato.',
        fiction:'A administradora Ada e a proposta sobre o Marco Leste foram criadas para mostrar o efeito de distribuir custos.'},
      {id:'cidade',title:'A praça e a cidade',topic:'Urbanização e transformação social',source:'Derek Keene — Medieval London and its Region (1989)',
        fact:'O crescimento urbano dependia de redes de abastecimento, trabalho, acesso a mercados e arranjos políticos. A presença de feiras por si só não explica o crescimento de toda cidade.',
        fiction:'A expansão do Mercado do Vale é o efeito de decisões do jogador em uma região fictícia.'},
      {id:'memoria',title:'As marcas do bosque',topic:'Recursos comuns e fronteiras',source:'Oliver Rackham — Trees and Woodland in the British Landscape (1976)',
        fact:'O acesso a lenha, pastos e madeira podia ser regulado por usos e direitos específicos. Paisagens que parecem intocadas podem registrar séculos de trabalho e gestão.',
        fiction:'A pedra do Bosque Ancestral é uma pista ficcional. Ela representa marcas e registros de uso, sem reproduzir uma relíquia real.'},
      {id:'trabalho',title:'A primavera no campo',topic:'Produção agrícola e relações sociais',source:'Christopher Dyer — Making a Living in the Middle Ages (2002)',
        fact:'A produção agrícola dependia de trabalho, terra, clima e acesso aos mercados. Famílias rurais podiam combinar cultivo, criação e venda, mas as possibilidades dependiam da região e da posição social.',
        fiction:'As parcelas da Aldeia da Ponte Oeste e suas colheitas são uma representação simplificada para jogar.'}
    ];
    const historicalSites = [
      {record:'senhorio',name:'Placa dos deveres da praça',x:-6.3,z:52.2},
      {record:'arquivo',name:'Registro das duas margens',house:'h_archive',x:-11.1,z:30.0},
      {record:'rio',name:'Marca de enchente do cais',x:23.0,z:29.2},
      {record:'oficio',name:'Livro da oficina',x:-12.9,z:46.5},
      {record:'comercio',name:'Manifesto das barcas',x:28.9,z:29.7},
      {record:'mosteiro',name:'Regra do hospício',house:'h_priory',x:-23.5,z:57.1},
      {record:'castelo',name:'Rol da ponte leste',house:'h_keep',x:63.3,z:28.1},
      {record:'cidade',name:'Livro municipal da feira',x:-6.8,z:43.9},
      {record:'memoria',name:'Pedra das veredas',x:-17.2,z:-34.6},
      {record:'trabalho',name:'Calendário da aldeia',x:-75.9,z:39.1}
    ];

    function discoverHistoricalRecord(id) {
      const entry=historicalRecords.find(row=>row.id===id);
      if (!entry || chronicle.records.includes(id)) return false;
      chronicle.records.push(id);
      gainExp(12 + Math.min(18,(player.stats.knowledge-5)*2) + (hasTalent('arquivo')?20:0));
      recordChronicle(entry.title,`Registro acrescentado à enciclopédia. Tema: ${entry.topic}.`);
      emitFeedback('reward');
      audio?.playDiscovery();
      showToast(`Enciclopédia: ${entry.title}.`);
      return true;
    }

    function openHistory(focusId = '') {
      closeAllModals();
      const modal=document.getElementById('history-modal');
      modal.style.display='flex';
      syncHUDOverlay();
      const body=document.getElementById('history-body');
      body.innerHTML=`<p class="chapter-note">${chronicle.records.length}/${historicalRecords.length} registros. Examine marcas, cartas e livros em Chronos para descobrir mais.</p>`;
      for (const record of historicalRecords) {
        const known=chronicle.records.includes(record.id);
        const entry=document.createElement('details');
        entry.className='chronos-options';
        entry.open=known && (record.id===focusId || focusId==='' && chronicle.records.at(-1)===record.id);
        entry.innerHTML=`<summary>${record.title} · ${known?'descoberto':'a descobrir'}</summary>`;
        if (known) entry.innerHTML+=`
          <h4>${record.topic}</h4><p><b>Contexto histórico</b> · ${record.fact}</p>
          <p><b>Ficção em Chronos</b> · ${record.fiction}</p><p class="record-source">${record.source}</p>`;
        else {
          const site=historicalSites.find(row=>row.record===record.id);
          entry.innerHTML+=`<p>Pista: ${site.name}. Consulte os marcos no mapa.</p>`;
        }
        body.appendChild(entry);
        if (record.id===focusId) requestAnimationFrame(()=>entry.scrollIntoView({block:'nearest'}));
      }
    }
