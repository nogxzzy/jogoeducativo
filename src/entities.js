    let painter, sprites, audio, world;
    let selectedOutfit = 'agnes';
    let gameRunning = false;
    const cameraFocus = new WorldPoint();
    let worldClockMinutes = 8 * 60;
    let worldDay = 1;
    let currentSeasonIdx = 0; // 0: Primavera, 1: Verão, 2: Outono, 3: Inverno
    let weatherState = 'Céu Limpo';
    let weatherTimer = 0;
    let eventTimer = 0;
    let raidActive = false;
    let secretHintTimer = 0;
    let viewHeight = matchMedia('(pointer: coarse)').matches ? 425 : 365;
    const discoveredRegions = new Set(['village']);
    let currentRegionId = 'village';

    const projectiles = [];
    const combatEffects = [];

    const player = {
      id:'hero-primary',
      name: 'Bjorn',
      outfit: 'bjorn',
      level: 1,
      exp: 0,
      nextExp: 100,
      statPoints: 0,
      zeny: 250,
      reputation: 50,
      stats: { str: 6, agi: 5, vit: 6, int: 4, dex: 5, luk: 4, knowledge:5, charisma:5, endurance:5, perception:5 },
      hp: 120,
      sp: 40,
      pos: new WorldPoint(0, 54),
      facing: 0,
      speed: 6.2,
      blocking: false,
      dodgeTimer: 0,
      dodgeDir: new WorldPoint(),
      attackCooldown: 0,
      skillCooldown: 0,
      invulnTimer: 0,
      danceTimer: 0,
      sprite: null,
      equipped: {
        weapon: 'bronze_sword',
        armor: 'cotton_tunic',
        shield: null,
        headgear: null,
        accessory: null
      },
      inventory: [
        { id: 'hp_pot', qty: 5 },
        { id: 'sp_pot', qty: 3 },
        { id: 'revive_pot', qty: 2 },
        { id: 'crop_apple', qty: 2 },
        { id: 'shadow_dagger', qty: 1 },
        { id: 'ranger_bow', qty: 1 },
        { id: 'arcane_staff', qty: 1 }
      ],
      getEquippedWeaponItem() {
        const eq = this.equipped.weapon;
        if (!eq) return null;
        const itemId = typeof eq === 'string' ? eq : eq.id;
        return ITEMS_DB[itemId] || null;
      },
      getWeaponCategory() {
        const w = this.getEquippedWeaponItem();
        return w?.weaponCat || 'sword';
      },
      getAttackCooldownDuration() {
        const w = this.getEquippedWeaponItem();
        const base = w?.speed || 0.42;
        const agiReduction = Math.min(0.14, (this.stats.agi + this.getBonusStats().agi) * 0.006);
        return Math.max(0.18, base - agiReduction);
      },
      getAttackRange() {
        const w = this.getEquippedWeaponItem();
        return w?.range || 3.1;
      },
      getBonusStats() {
        const b = { atk: 0, def: 0, str: 0, agi: 0, vit: 0, int: 0, dex: 0, luk: 0, crit: 0 };
        Object.values(this.equipped).forEach(eq => {
          if (!eq) return;
          const itemId = typeof eq === 'string' ? eq : eq.id;
          const refLevel = typeof eq === 'object' ? (eq.refine || 0) : 0;
          const item = ITEMS_DB[itemId];
          if (!item) return;
          if (item.atk) b.atk += item.atk + refLevel * 3;
          if (item.def) b.def += item.def + refLevel * 2;
          if (item.critBonus) b.crit += item.critBonus;
          ['str', 'agi', 'vit', 'int', 'dex', 'luk'].forEach(k => { if (item[k]) b[k] += item[k]; });
        });
        if (collectedRelics.has('relic_code')) { b.atk += 8; b.luk += 3; }
        if (collectedRelics.has('relic_moon')) { b.def += 8; }
        if (collectedRelics.has('relic_statue')) { b.atk += 10; b.def += 10; }
        if (collectedRelics.has('relic_festival')) { b.atk += 12; b.def += 12; }
        if (unlockedAchievements.has('ach_ghosts')) b.atk += 6;
        if (unlockedAchievements.has('ach_village')) b.def += 6;
        if (unlockedAchievements.has('ach_legend')) { b.atk += 15; b.def += 15; }
        return b;
      },
      getMaxHP() {
        const b = this.getBonusStats();
        let extra = 0;
        if (collectedRelics.has('relic_duck')) extra += 30;
        if (collectedRelics.has('relic_island')) extra += 50;
        if (collectedRelics.has('relic_festival')) extra += 40;
        if (unlockedAchievements.has('ach_animals')) extra += 20;
        return 85 + this.level * 18 + (this.stats.vit + b.vit) * 8 + extra;
      },
      getMaxSP() {
        const b = this.getBonusStats();
        let extra = 0;
        if (collectedRelics.has('relic_moon')) extra += 25;
        if (collectedRelics.has('relic_island')) extra += 20;
        if (unlockedAchievements.has('ach_bells')) extra += 15;
        if (this.equipped.accessory === 'fest_lute' || this.equipped.accessory?.id === 'fest_lute') extra += 25;
        return 25 + this.level * 6 + (this.stats.int + b.int) * 4 + extra;
      },
      getATK() {
        const b = this.getBonusStats();
        const cat = this.getWeaponCategory();
        const primaryStat = cat === 'staff'
          ? (this.stats.int + b.int) * 3.2
          : cat === 'bow' || cat === 'dagger'
            ? (this.stats.dex + b.dex) * 2.4 + (this.stats.str + b.str) * 1.2
            : (this.stats.str + b.str) * 3.0 + Math.floor((this.stats.dex + b.dex) * 0.6);
        return Math.floor(8 + primaryStat + b.atk);
      },
      getDEF() {
        const b = this.getBonusStats();
        return 2 + Math.floor((this.stats.vit + b.vit) * 1.3) + b.def + (hasTalent('guarda') ? 2 : 0);
      },
      getCritChance() {
        const b = this.getBonusStats();
        return Math.min(75, 5 + (this.stats.luk + b.luk) * 1.4 + b.crit + (unlockedAchievements.has('ach_impossible') ? 5 : 0));
      }
    };

    function refreshPlayerSpriteAppearance() {
      if (!player.sprite || !sprites) return;
      const cat = player.getWeaponCategory();
      player.sprite.sheet = sprites.getSheet(player.outfit, cat);
      player.sprite.heroEyes=heroReferenceImages.has(player.outfit)?heroEyePixels[player.outfit]:null;
      sprites.renderPortraitToCanvas(document.getElementById('hud-portrait'), player.outfit, cat);
    }

    const spectralAlly = {
      id:'aldebaran',
      active: false,
      name: 'Sir Aldebaran',
      rank: 1,
      hp: 180,
      maxHp: 180,
      pos: new WorldPoint(-2, 52),
      facing: 0,
      attackCooldown: 0,
      sprite: null,
      dialogues: [
        'Minha espada espectral ainda serve aos justos de Chronos!',
        'Na Floresta Assombrada, minha chama azul queima com o dobro de força contra os espectros!',
        'Obrigado por me libertar das sombras com a Poção da Ressurreição Espectral.',
        'Lembro-me de proteger a antiga cidadela... o Altar no Cemitério guarda o resto da minha memória!'
      ],
      dialogueIdx: 0,
      getATK() {
        return 22 + this.rank * 11 + Math.floor(player.getATK() * 0.35);
      }
    };

    let quests = JSON.parse(JSON.stringify(INITIAL_QUESTS));
    let npcs = [];
    let enemies = [];
    let currentDialogueNPC = null;
    let dialogueLineIdx = 0;
    const keys = {};
    const mobileDir = { x: 0, z: 0 };
    const touchMoves = new Map();
    const guardPointers = new Set();
    let mouseGuard = false;
    let stopFestivalGame = null;

    function initGame() {
      if (world) return;
      painter = new PixelPainter();
      document.getElementById('game-canvas-container').append(painter.canvas);
      sprites = new SpriteGenerator();
      audio = new AudioEngine();
      world = new World2D();
      createAllNPCs();
      createAllEnemies();
      addResidents();
      prepareExpedition();
      setViewHeight(viewHeight);
      window.addEventListener('resize', onWindowResize);
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      window.addEventListener('mouseup', onMouseUp);
      window.addEventListener('blur', clearPlayerInput);
      document.addEventListener('visibilitychange', () => { clearPlayerInput(); audio.applyVolume(); });
      painter.canvas.addEventListener('mousedown', onMouseDown);
      painter.canvas.addEventListener('contextmenu', event => event.preventDefault());
      painter.canvas.addEventListener('wheel', onMouseWheel, { passive: true });
    }

    function setViewHeight(height) {
      viewHeight = Math.max(235, Math.min(560, height));
      for (const button of document.querySelectorAll('[data-view]')) {
        const selected = Number(button.dataset.view) === viewHeight;
        button.classList.toggle('ro-btn-primary', selected);
        button.setAttribute('aria-pressed', String(selected));
      }
      onWindowResize();
    }

    function setWorldSeason(idx) {
      currentSeasonIdx = Math.trunc(SafeGuard.clampNum(idx, 0, SEASONS_DB.length - 1, 0));
      clearBreathClouds();
      if(!seasonLooks[currentSeasonIdx].weather.includes(weatherState)) {
        weatherState=seasonLooks[currentSeasonIdx].weather[0];
        weatherTimer=0;
      }
      lightingMinute=-1;
      const s = SEASONS_DB[currentSeasonIdx];
      showToast(`${s.icon} Estação alterada para ${s.name}!`);
      updateHUD();
    }

    function createAllNPCs() {
      const npcDefs = [
        {
          id: 'elder', name: 'Ancião Aldric', role: 'Líder do Vilarejo', family: 'Fundadores de Chronos',
          type: 'npc_elder', home: new WorldPoint(-13, 40), work: new WorldPoint(-2.5, 46),
          festivalPos: new WorldPoint(0, 36.2),
          bubbles: ['Que paz maravilhosa em Chronos!', 'O saber protege nosso vale.'],
          lines: [
            'Bem-vindo ao Vilarejo de Chronos, jovem guardião! Nossa força vem da cooperação entre lavradores, artesãos e defensores.',
            'O Festival da Grande Celebração do Reino celebra a união que salvou Chronos! Pressione [F] para abrir o painel do Festival.'
          ],
          festivalLines: [
            'Que alegria ver a praça iluminada e todos reunidos na Grande Celebração do Reino!',
            'Participe das 8 atividades festivas e celebre a amizade de Chronos!'
          ]
        },
        {
          id: 'merchant', name: 'Comerciante Lira', role: 'Mercadora da Guilda', family: 'Guilda Comercial',
          type: 'npc_merchant', home: new WorldPoint(13, 40), work: new WorldPoint(8.5, 42),
          festivalPos: new WorldPoint(8.5, 40.2),
          bubbles: ['Temos novas armas e poções!', 'Rotas seguras trazem prosperidade!'],
          lines: [
            'As guildas garantem o comércio justo entre as 11 regiões de Chronos.',
            'Abra minha loja para comprar arcos, adagas, poções ou vender colheitas!'
          ],
          festivalLines: [
            'Bem-vindo à minha barraca festiva! Preparei pratos especiais e roupas comemorativas da Grande Celebração!'
          ]
        },
        {
          id: 'blacksmith', name: 'Ferreiro Borin', role: 'Mestre da Forja', family: 'Clã da Bigorna',
          type: 'npc_blacksmith', home: new WorldPoint(14, 56), work: new WorldPoint(9.5, 55),
          festivalPos: new WorldPoint(6.5, 52),
          bubbles: ['Clang! Aço bem temperado!', 'Traga suas armas para refinar!'],
          lines: [
            'O domínio do ferro mudou o destino das civilizações! Forjo espadas, machados pesados e montantes.',
            'Na aba Refino da minha forja você pode fortalecer suas armas e armaduras!'
          ],
          festivalLines: [
            'Até a bigorna descansa hoje para celebrar! Dizem que deixei um baú surpresa escondido atrás da minha oficina...'
          ]
        },
        {
          id: 'alchemist', name: 'Alquimista Morgana', role: 'Mestra das Poções', family: 'Círculo Arcano',
          type: 'npc_alchemist', home: new WorldPoint(-14, 56), work: new WorldPoint(-9.5, 55),
          festivalPos: new WorldPoint(-8.5, 52.2),
          bubbles: ['Essências espectrais fervendo...', 'Cajados arcanos vencem espectros!'],
          lines: [
            'Bem-vindo ao meu laboratório! Cajados mágicos canalizam energia arcana capaz de ferir fantasmas com o dobro de potência.',
            'Use a Poção da Ressurreição Espectral [3] para invocar Sir Aldebaran, o Cavaleiro Fantasma aliado!'
          ],
          festivalLines: [
            'Minhas essências hoje criam fogos coloridos nos céus de Chronos!'
          ]
        },
        {
          id: 'guard', name: 'Guarda Cedric', role: 'Sentinela da Ponte', family: 'Guarda do Vale',
          type: 'npc_guard', home: new WorldPoint(64, 38), work: new WorldPoint(2.5, 26),
          festivalPos: new WorldPoint(-8.5, 43.2),
          bubbles: ['Ponte Norte sob vigilância!', 'Mantenha o escudo erguido!'],
          lines: [
            'Mantenho vigilância constante na Ponte Norte! Rios e pontes estreitas são defesas naturais.',
            'Atravesse com cautela: a Floresta dos Goblins começa logo após a ponte.'
          ],
          festivalLines: [
            'Hoje troquei a guarda da ponte pela Barraca de Arco e Flecha! Venha testar sua pontaria no Festival [F]!'
          ]
        },
        {
          id: 'adventurer', name: 'Aventureiro Kael', role: 'Explorador', family: 'Cartógrafos Livres',
          type: 'npc_adventurer', home: new WorldPoint(0, 68), work: new WorldPoint(4.5, 51),
          festivalPos: new WorldPoint(4.5, 49),
          bubbles: ['11 regiões aguardam no Mapa [M]!', 'Ouvi rumores de 15 segredos...'],
          lines: [
            'Já mapeei quase todas as 11 regiões deste mundo! Pressione [M] para abrir o Mapa Mundial.',
            'Você pode usar Viagem Rápida no Mapa para qualquer região já descoberta!'
          ],
          festivalLines: [
            'Escondi 6 Ovos Dourados pelos cantos da vila! Consegue encontrar todos durante o Festival?'
          ]
        },
        {
          id: 'baker', name: 'Padeiro Davi', role: 'Mestre Culinário', family: 'Família Davi',
          type: 'npc_baker', home: new WorldPoint(0, 68), work: new WorldPoint(-4.5, 62),
          festivalPos: new WorldPoint(7.2, 41.2),
          bubbles: ['Pães quentinhos saindo do forno!', 'Tortas frescas restauram energia!'],
          lines: [
            'Nada supera o aroma de pão quente e tortas de maçã pela manhã!',
            'Compre ingredientes e receitas na minha padaria para recuperar HP e SP.'
          ],
          festivalLines: [
            'O Desafio de Culinária do Festival está aberto! Combine trigo, maçãs, milho e abóboras para criar banquetes!'
          ]
        },
        {
          id: 'campones_tomaz', name: 'Camponês Tomaz', role: 'Lavrador Chefe', family: 'Família Tomaz',
          type: 'npc_farmer', home: new WorldPoint(-46, 40), work: new WorldPoint(-56, 52),
          festivalPos: new WorldPoint(-4.2, 45),
          bubbles: ['A colheita está farta este ano!', 'Trigo, milho e abóboras maduros!'],
          lines: [
            'Cultivamos trigo, milho, cenoura, batata, abóbora, tomate e maçãs!',
            'Aproxime-se das plantações maduras e pressione [E] para colher.'
          ],
          festivalLines: [
            'Trouxemos o melhor da nossa colheita para a praça! E nossos animais estão prontos para a Corrida!'
          ]
        },
        {
          id: 'esposa_helena', name: 'Helena', role: 'Criadora de Animais', family: 'Família Tomaz',
          type: 'npc_family_wife', home: new WorldPoint(-46, 40), work: new WorldPoint(-58, 39),
          festivalPos: new WorldPoint(-3.0, 45.5),
          bubbles: ['Nossas vacas e ovelhas estão bem!', 'Colete ovos e leite nos cercados!'],
          lines: [
            'Cuido com carinho das galinhas, vacas, porcos e ovelhas da família Tomaz.',
            'Interaja com os animais nos cercados [E] para coletar ovos, leite e lã!'
          ],
          festivalLines: [
            'Colocamos laços festivos nos animais! Venha torcer na Corrida dos Animais no painel do Festival [F]!'
          ]
        },
        {
          id: 'filho_lucas', name: 'Jovem Lucas', role: 'Aprendiz Rural', family: 'Família Tomaz',
          type: 'npc_family_child', home: new WorldPoint(-46, 40), work: new WorldPoint(-52, 48),
          festivalPos: new WorldPoint(-1.8, 42.5),
          bubbles: ['Vamos brincar na praça!', 'Adoro observar os cavaleiros!'],
          lines: [
            'Um dia vou cavalgar até o Reino dos Cavaleiros a leste!',
            'Se precisar de suprimentos rurais, fale comigo!'
          ],
          festivalLines: [
            'Obaaa! Lanternas, música e corrida de animais! Encontrei um brilho dourado perto da ponte!'
          ]
        },
        {
          id: 'fazendeiro_bento', name: 'Fazendeiro Bento', role: 'Pomicultor', family: 'Família Bento',
          type: 'npc_farmer', home: new WorldPoint(-46, 64), work: new WorldPoint(-44, 58),
          festivalPos: new WorldPoint(3.2, 45.2),
          lines: [
            'Minhas árvores frutíferas dão as maçãs mais doces de todo o vale!',
            'A água limpa do riacho mantida pelas montanhas irriga toda a nossa lavoura.'
          ],
          festivalLines: [
            'Graças à ajuda da comunidade, nossa colheita superou todas as expectativas!'
          ]
        },
        {
          id: 'esposa_beatriz', name: 'Beatriz', role: 'Tecelã', family: 'Família Bento',
          type: 'npc_family_wife', home: new WorldPoint(-46, 64), work: new WorldPoint(-48, 62),
          festivalPos: new WorldPoint(2.2, 46.0),
          lines: [
            'Com a lã das ovelhas tecemos mantos quentes para o inverno.',
            'A vida no campo é simples, mas cheia de propósito.'
          ],
          festivalLines: [
            'Bordei bandeirinhas coloridas para toda a praça central! Ficou encantador, não é?'
          ]
        },
        {
          id: 'filha_clara', name: 'Pequena Clara', role: 'Jardineira', family: 'Família Bento',
          type: 'npc_family_child', home: new WorldPoint(-46, 64), work: new WorldPoint(-40, 54),
          festivalPos: new WorldPoint(1.5, 41.8),
          bubbles: ['Olha as borboletas coloridas!', 'Vamos dançar na praça [G]!'],
          lines: [
            'Adoro correr entre as margaridas, rosas e girassóis!',
            'Você já viu os peixes nadando no Lago Cristalino perto da cachoeira?'
          ],
          festivalLines: [
            'Estou dançando ao som do alaúde do Bardo! Pressione [G] para dançar com a gente!'
          ]
        },
        {
          id: 'knight_roland', name: 'Comandante Roland', role: 'Líder dos Cavaleiros', family: 'Ordem Real',
          type: 'npc_knight_royal', home: new WorldPoint(64, 38), work: new WorldPoint(64, 46),
          festivalPos: new WorldPoint(-5.8, 39.5),
          lines: [
            'Saudações do Reino dos Cavaleiros! Guardamos a fronteira leste contra feras e dragões.',
            'Aceite minhas missões para provar seu valor como cavaleiro de Chronos!'
          ],
          festivalLines: [
            'A Ordem Real trouxe sua guarda de honra para proteger a Grande Celebração do Reino!'
          ]
        },
        {
          id: 'knight_gareth', name: 'Cavaleiro Gareth', role: 'Instrutor de Armas', family: 'Ordem Real',
          type: 'npc_guard', home: new WorldPoint(64, 38), work: new WorldPoint(60, 50),
          lines: [
            'Cada arma tem seu estilo: Adagas atacam rápido, Machados quebram armaduras e Arcos/Cajados atacam à distância!',
            'Use [Shift] para bloquear golpes pesados com seu escudo e [Espaço] para esquivar!'
          ]
        },
        {
          id: 'stable_master', name: 'Mestre Arthur', role: 'Tratador de Cavalos', family: 'Cavalaria Real',
          type: 'npc_farmer', home: new WorldPoint(64, 38), work: new WorldPoint(68, 58),
          lines: [
            'Nossos cavalos são treinados para cruzar montanhas e planícies.',
            'Visite o estábulo sempre que precisar de tônicos e suprimentos!'
          ]
        },
        {
          id: 'dona_marta', name: 'Dona Marta', role: 'Herborista & Florista', family: 'Anciãos do Vale',
          type: 'npc_family_wife', home: new WorldPoint(-13, 40), work: new WorldPoint(-8, 48),
          festivalPos: new WorldPoint(-8.5, 51.2),
          lines: [
            'Cada flor que cresce ao redor de Chronos tem propriedades curativas.',
            'Respeite a natureza e ela sempre cuidará de você.'
          ],
          festivalLines: [
            'Bem-vinda ao Concurso de Flores do Festival! Abra o painel do Festival [F] para apresentar suas flores!'
          ]
        },
        {
          id: 'pescador_jonas', name: 'Pescador Jonas', role: 'Pescador do Lago', family: 'Ribeirinhos',
          type: 'npc_farmer', home: new WorldPoint(13, 40), work: new WorldPoint(26, 48),
          festivalPos: new WorldPoint(24.5, 47.5),
          lines: [
            'As águas que descem da cachoeira mantêm o Lago Cristalino repleto de peixes!',
            'Entre na água quando quiser: ela é rasa, cristalina e revigorante.'
          ],
          festivalLines: [
            'A Competição de Pesca do Festival começou! Abra o Festival [F] ou fale comigo para lançar a linha!'
          ]
        },
        {
          id: 'mestre_elias', name: 'Mestre Elias', role: 'Arqueólogo Real', family: 'Ordem dos Cronistas',
          type: 'npc_elder', home: new WorldPoint(12, 68), work: new WorldPoint(-6, -58),
          festivalPos: new WorldPoint(5.2, 56.5),
          lines: [
            'Estudo as Ruínas Perdidas ao norte e o Cemitério dos Antigos a oeste.',
            'Dica secreta: As 3 Estátuas Guardiãs das ruínas devem ser ativadas na ordem do céu: Sol, Lua e Estrela!'
          ],
          festivalLines: [
            'Preparei o Enigma do Festival! Leia as pistas nas decorações da praça e resolva o mistério no painel [F]!'
          ]
        },
        {
          id: 'festival_bard', name: 'Elian, o Bardo Lírico', role: 'Músico Misterioso do Festival', family: 'Menestréis Errantes',
          type: 'npc_bard', home: new WorldPoint(1.8, 36.2), work: new WorldPoint(1.8, 36.2),
          festivalPos: new WorldPoint(1.8, 36.2),
          festivalOnly: true,
          bubbles: ['♪ Melodia da Harmonia de Chronos ♪', 'Aceita o Duelo Musical no Festival [F]?'],
          lines: [
            '♪ Ouça esta melodia antiga de Chronos... Ela desperta a alegria nos corações e desbloqueia a Dança Especial [G]!',
            'Tome meu Alaúde da Melodia Secreta como lembrança por apreciar a música!'
          ]
        },
        {
          id: 'dev_npc', name: 'Arquiteto Zero', role: 'O Desenvolvedor Escondido', family: 'Criadores de Chronos',
          type: 'npc_alchemist', home: new WorldPoint(36, 37), work: new WorldPoint(36, 37),
          lines: [
            'Ei! Como você me encontrou atrás desta cachoeira?! Eu estava ajustando os shaders da água!',
            'Já que descobriu meu esconderijo, abri o Portal da Sala Secreta dos Programadores no extremo sudeste (158, 72)!'
          ]
        },
        {
          id: 'friendly_ghost', name: 'Gasparin de Chronos', role: 'O Fantasma Amigável', family: 'Hóspede da Cabana Oeste',
          type: 'ghost_knight', home: new WorldPoint(-28, 24), work: new WorldPoint(-28, 24),
          festivalPos: new WorldPoint(-11.5, 48),
          lines: [
            'Buuu! Calma, não vim assustar ninguém — só gosto de observar as estrelas da minha varanda!',
            'Durante o Festival da Vila, até os espíritos amigáveis vêm celebrar na praça!'
          ]
        },
        {
          id: 'secret_merchant', name: 'Vesper das Sombras', role: 'O Comerciante Secreto', family: 'Viajante Dimensional',
          type: 'npc_merchant', home: new WorldPoint(-42, 6), work: new WorldPoint(-42, 6),
          festivalPos: new WorldPoint(11.8, 48),
          lines: [
            'Poucos enxergam minha tenda entre as brumas ou nos cantos ocultos do Festival...',
            'Trago relíquias e armas raras para os curiosos de Chronos!'
          ]
        }
      ];

      npcDefs.push(...chapterNpcDefinitions());
      npcDefs.forEach(d => {
        const isGhost = d.type === 'ghost_knight';
        const sprite = createCastSprite(d.id,d.type,2.4,isGhost);
        sprite.visible = !d.festivalOnly && d.id !== 'friendly_ghost' && d.id !== 'secret_merchant';
        const pos = nearestPassable(d.work.x,d.work.z,0.36) || d.work.clone();
        npcs.push({
          ...d,
          pos,
          sprite,
          homeStop: scheduledHome(d),
          routineLabel: 'Trabalhando na Vila',
          wanderTimer: Math.random() * 3,
          bubbleTimer: 3 + Math.random() * 8
        });
      });
    }

    function createAllEnemies() {
      const enemyDefs = [
        { id: 'triz', kind: 'goblin', questKey: 'kill_goblin', name: 'Triz, batedor goblin', x: -12, z: -10, hp: 58, atk: 12, def: 2, exp: 32, zeny: 22, speed: 3.1, range: 1.9 },
        { id: 'ruk', kind: 'goblin', questKey: 'kill_goblin', name: 'Ruk, vigia goblin', x: 10, z: -12, hp: 58, atk: 12, def: 2, exp: 32, zeny: 22, speed: 3.1, range: 1.9 },
        { id: 'dorga', kind: 'goblin', questKey: 'kill_goblin', name: 'Dorga, saqueadora goblin', x: -8, z: -26, hp: 64, atk: 13, def: 2, exp: 35, zeny: 25, speed: 3.2, range: 1.9 },
        { id: 'vark', kind: 'goblin', questKey: 'kill_goblin', name: 'Vark, saqueador goblin', x: 12, z: -28, hp: 64, atk: 13, def: 2, exp: 35, zeny: 25, speed: 3.2, range: 1.9 },
        { id: 'neri', kind: 'goblin_archer', questKey: 'kill_goblin_archer', name: 'Neri, arqueira goblin', x: -16, z: -38, hp: 74, atk: 16, def: 3, exp: 48, zeny: 35, speed: 2.9, range: 4.5 },
        { id: 'fenn', kind: 'goblin_archer', questKey: 'kill_goblin_archer', name: 'Fenn, arqueiro goblin', x: 16, z: -40, hp: 74, atk: 16, def: 3, exp: 48, zeny: 35, speed: 2.9, range: 4.5 },
        { id: 'brak', kind: 'goblin_warrior', questKey: 'kill_goblin_warrior', name: 'Brak, capitão goblin', x: 0, z: -48, hp: 160, atk: 22, def: 6, exp: 115, zeny: 85, speed: 3.4, range: 2.3 },
        { id: 'grakthar', kind: 'goblin_king', questKey: 'kill_goblin_king', name: 'Goblin Rei Grakthar', x: 0, z: -88, hp: 460, atk: 32, def: 10, exp: 420, zeny: 380, speed: 3.6, range: 2.8, boss: true },

        { id: 'orven', kind: 'ghost_knight', questKey: 'kill_ghost_knight', name: 'Orven, cavaleiro fantasma', x: -64, z: -12, hp: 145, atk: 26, def: 8, exp: 110, zeny: 75, speed: 3.5, range: 2.3, ghost: true },
        { id: 'velkan', kind: 'ghost_knight', questKey: 'kill_ghost_knight', name: 'Velkan, cavaleiro fantasma', x: -82, z: -16, hp: 150, atk: 27, def: 8, exp: 115, zeny: 80, speed: 3.5, range: 2.3, ghost: true },
        { id: 'myris', kind: 'ghost_knight', questKey: 'kill_ghost_knight', name: 'Myris, sentinela espectral', x: -72, z: -32, hp: 165, atk: 29, def: 9, exp: 125, zeny: 85, speed: 3.6, range: 2.3, ghost: true },
        { id: 'morveth', kind: 'ghost_king', questKey: 'kill_ghost_king', name: 'Morveth, Rei dos Cavaleiros Fantasmas', x: -92, z: -42, hp: 640, atk: 38, def: 13, exp: 620, zeny: 520, speed: 3.8, range: 2.9, boss: true, ghost: true },

        { id: 'soren', kind: 'skeleton_wraith', questKey: 'kill_skeleton_wraith', name: 'Soren, espectro esqueleto', x: -126, z: -12, hp: 175, atk: 31, def: 10, exp: 135, zeny: 90, speed: 3.4, range: 2.2, ghost: true },
        { id: 'ivora', kind: 'skeleton_wraith', questKey: 'kill_skeleton_wraith', name: 'Ivora, guardiã da tumba', x: -140, z: -24, hp: 185, atk: 32, def: 10, exp: 140, zeny: 95, speed: 3.4, range: 2.2, ghost: true },

        { id: 'sarga', kind: 'swamp_beast', questKey: 'kill_swamp_beast', name: 'Sarga, fera do pântano', x: 68, z: -12, hp: 120, atk: 21, def: 5, exp: 85, zeny: 60, speed: 3.3, range: 2.1 },
        { id: 'moro', kind: 'swamp_beast', questKey: 'kill_swamp_beast', name: 'Moro, fera do pântano', x: 86, z: -24, hp: 125, atk: 22, def: 5, exp: 90, zeny: 65, speed: 3.3, range: 2.1 },
        { id: 'azur', kind: 'crystal_golem', questKey: 'kill_crystal_golem', name: 'Azur, golem de cristal', x: 132, z: -14, hp: 210, atk: 34, def: 14, exp: 165, zeny: 120, speed: 2.6, range: 2.4, armored: true },
        { id: 'quartzo', kind: 'crystal_golem', questKey: 'kill_crystal_golem', name: 'Quartzo, o Colosso', x: 146, z: -28, hp: 225, atk: 36, def: 15, exp: 175, zeny: 130, speed: 2.6, range: 2.4, armored: true },

        { id: 'boreal', kind: 'frost_yeti', questKey: 'kill_frost_yeti', name: 'Boreal, yeti glacial', x: -88, z: -118, hp: 240, atk: 38, def: 13, exp: 190, zeny: 140, speed: 3.2, range: 2.4 },
        { id: 'nevask', kind: 'frost_yeti', questKey: 'kill_frost_yeti', name: 'Nevask, titã da nevasca', x: -104, z: -132, hp: 260, atk: 40, def: 14, exp: 205, zeny: 150, speed: 3.2, range: 2.4 },
        { id: 'valkar', kind: 'dragon_knight', questKey: 'kill_dragon_kin', name: 'Valkar, cavaleiro dracônico', x: 88, z: -118, hp: 260, atk: 42, def: 15, exp: 210, zeny: 150, speed: 3.9, range: 2.5, dragon: true },
        { id: 'obsidia', kind: 'dragon_knight', questKey: 'kill_dragon_kin', name: 'Obsidia, guardiã de obsidiana', x: 112, z: -122, hp: 280, atk: 44, def: 16, exp: 225, zeny: 165, speed: 3.9, range: 2.5, dragon: true },
        { id: 'ignis', kind: 'dragon_knight', questKey: 'kill_dragon_boss', name: 'Ignis, o Dragão Ancestral', x: 100, z: -144, hp: 1050, atk: 56, def: 22, exp: 1200, zeny: 1000, speed: 3.9, range: 3.2, boss: true, dragon: true },
        { id: 'sem-cabeca', kind: 'ghost_king', questKey: 'kill_any', name: 'Edran, o Cavaleiro Sem Cabeça', x: -98, z: -18, hp: 620, atk: 44, def: 14, exp: 650, zeny: 550, speed: 4.4, range: 2.8, boss: true, ghost: true, nocturnalOnly: true }
      ];

      enemyDefs.forEach(e => spawnEnemyEntity(e));
    }

    function spawnEnemyEntity(e) {
      const size = e.boss ? 3.5 : 2.35;
      const sprite = createCastSprite(e.id,e.kind,size,Boolean(e.ghost));
      const spawn = new WorldPoint(e.x, e.z);
      sprite.visible = !e.nocturnalOnly;
      const offset=seededPixel(Math.round(e.x),Math.round(e.z),5);
      const angle=(offset%64)*Math.PI/32;
      const patrolX=spawn.x+Math.sin(angle)*2.2,patrolZ=spawn.z+Math.cos(angle)*2.2;
      const patrol=residentSegment(spawn,new WorldPoint(patrolX,patrolZ))?new WorldPoint(patrolX,patrolZ):spawn;

      const enemy={
        ...e,
        maxHp: e.hp,
        baseAttack: e.atk,
        baseSpeed: e.speed,
        spawn,
        pos: spawn.clone(),
        state: 'IDLE',
        attackCooldown: 0,
        cast:{move:null, center:spawn.clone(),facing:0,remaining:0},
        moveCount:0,patrol,patrolPhase:offset%97,
        respawnTimer: 0,
        phase2: false,
        lastHitId: null,
        sprite
      };
      enemies.push(enemy);
      return enemy;
    }

    /* =========================================================================
     * 7. FESTIVAL DA VILA (EVENTO REUTILIZÁVEL & 8 ATIVIDADES INTERATIVAS)
     * ========================================================================= */
