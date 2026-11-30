    const RARITY_LABELS = {
      common: 'Comum',
      uncommon: 'Incomum',
      rare: 'Raro',
      epic: 'Épico',
      legendary: 'Lendário'
    };

    const WEAPON_CATEGORY_LABELS = {
      sword: 'Espada',
      dagger: 'Adagas Duplas',
      axe: 'Machado Pesado',
      greatsword: 'Espada Pesada',
      bow: 'Arco Longo (Distância)',
      staff: 'Cajado Mágico (Arcano)',
      special: 'Arma Especial Lendária'
    };

    const ITEMS_DB = {
      /* Consumíveis & Materiais */
      hp_pot: { id: 'hp_pot', name: 'Poção Vermelha', type: 'consumable', rarity: 'common', icon: '🧪', price: 30, desc: 'Restaura 65 HP imediatamente.', healHp: 65 },
      hi_hp_pot: { id: 'hi_hp_pot', name: 'Poção Branca', type: 'consumable', rarity: 'uncommon', icon: '⚗️', price: 85, desc: 'Restaura 170 HP imediatamente.', healHp: 170 },
      sp_pot: { id: 'sp_pot', name: 'Poção Azul', type: 'consumable', rarity: 'common', icon: '💧', price: 45, desc: 'Restaura 35 SP imediatamente.', healSp: 35 },
      revive_pot: { id: 'revive_pot', name: 'Poção da Ressurreição Espectral', type: 'special', rarity: 'rare', icon: '👻', price: 110, desc: 'Ressuscita ou cura Sir Aldebaran, seu Cavaleiro Fantasma aliado!' },
      spectral_essence: { id: 'spectral_essence', name: 'Essência Espectral', type: 'material', rarity: 'rare', icon: '💠', price: 95, desc: 'Fortalece o vínculo e o Rank de Sir Aldebaran.' },
      crop_wheat: { id: 'crop_wheat', name: 'Feixe de Trigo Dourado', type: 'consumable', rarity: 'common', icon: '🌾', price: 18, desc: 'Colhido na fazenda. Restaura 25 HP.', healHp: 25 },
      crop_corn: { id: 'crop_corn', name: 'Espiga de Milho', type: 'consumable', rarity: 'common', icon: '🌽', price: 22, desc: 'Colhida na fazenda. Restaura 30 HP.', healHp: 30 },
      crop_carrot: { id: 'crop_carrot', name: 'Cenoura Fresca', type: 'consumable', rarity: 'common', icon: '🥕', price: 20, desc: 'Colhida na fazenda. Restaura 20 HP e 10 SP.', healHp: 20, healSp: 10 },
      crop_potato: { id: 'crop_potato', name: 'Batata da Terra', type: 'consumable', rarity: 'common', icon: '🥔', price: 18, desc: 'Colhida na fazenda. Restaura 25 HP.', healHp: 25 },
      crop_pumpkin: { id: 'crop_pumpkin', name: 'Abóbora Gigante', type: 'consumable', rarity: 'uncommon', icon: '🎃', price: 35, desc: 'Colhida na fazenda. Restaura 50 HP.', healHp: 50 },
      crop_tomato: { id: 'crop_tomato', name: 'Tomate Vermelho', type: 'consumable', rarity: 'common', icon: '🍅', price: 20, desc: 'Colhido na fazenda. Restaura 22 HP.', healHp: 22 },
      crop_apple: { id: 'crop_apple', name: 'Maçã do Pomar', type: 'consumable', rarity: 'common', icon: '🍎', price: 24, desc: 'Colhida nas árvores frutíferas. Restaura 25 HP e 12 SP.', healHp: 25, healSp: 12 },
      farm_egg: { id: 'farm_egg', name: 'Ovo Fresco', type: 'consumable', rarity: 'common', icon: '🥚', price: 16, desc: 'Produzido pelas galinhas da vila. Restaura 20 HP.', healHp: 20 },
      farm_milk: { id: 'farm_milk', name: 'Garrafa de Leite', type: 'consumable', rarity: 'common', icon: '🥛', price: 26, desc: 'Produzido pelas vacas. Restaura 35 HP e 10 SP.', healHp: 35, healSp: 10 },
      farm_wool: { id: 'farm_wool', name: 'Lã Macia', type: 'material', rarity: 'common', icon: '🧶', price: 32, desc: 'Produzida pelas ovelhas. Muito valorizada no comércio.' },

      /* Itens & Pratos Exclusivos do Festival */
      fest_pie: { id: 'fest_pie', name: 'Torta Dourada do Festival', type: 'consumable', rarity: 'rare', icon: '🥧', price: 90, desc: 'Receita festiva! Restaura 130 HP e 30 SP.', healHp: 130, healSp: 30 },
      fest_soup: { id: 'fest_soup', name: 'Sopa Real da Colheita', type: 'consumable', rarity: 'uncommon', icon: '🍲', price: 80, desc: 'Receita festiva! Restaura 110 HP e 25 SP.', healHp: 110, healSp: 25 },
      fest_banquet: { id: 'fest_banquet', name: 'Banquete do Dragão Festivo', type: 'consumable', rarity: 'epic', icon: '🍱', price: 150, desc: 'Obra-prima culinária! Restaura 240 HP e 60 SP.', healHp: 240, healSp: 60 },
      fest_tunic: { id: 'fest_tunic', name: 'Traje Festivo de Chronos', type: 'armor', slot: 'armor', rarity: 'rare', icon: '👘', price: 220, desc: 'Armadura festiva bordada a ouro. DEF +9, SOR +3.', def: 9, luk: 3 },
      fest_hat: { id: 'fest_hat', name: 'Chapéu de Mestre do Festival', type: 'headgear', slot: 'headgear', rarity: 'rare', icon: '🎩', price: 180, desc: 'Chapéu comemorativo da Grande Celebração. DEF +5, INT +3, SOR +3.', def: 5, int: 3, luk: 3 },
      fest_crown: { id: 'fest_crown', name: 'Coroa do Campeão Supremo', type: 'headgear', slot: 'headgear', rarity: 'legendary', icon: '👑', price: 650, desc: 'Prêmio lendário por vencer as competições do Festival! DEF +11, FOR +4, SOR +5.', def: 11, str: 4, luk: 5 },
      fest_lute: { id: 'fest_lute', name: 'Alaúde da Melodia Secreta', type: 'accessory', slot: 'accessory', rarity: 'epic', icon: '🪕', price: 500, desc: 'Relíquia musical do Bardo Misterioso. INT +5, AGI +4, SP +25.', int: 5, agi: 4 },
      fest_trophy: { id: 'fest_trophy', name: 'Troféu Dourado da Celebração', type: 'material', rarity: 'epic', icon: '🏆', price: 400, desc: 'Símbolo eterno da união do Vilarejo de Chronos.' },

      /* 7 CATEGORIAS DE ARMAS (Todas equipáveis, testadas e equilibradas!) */
      bronze_sword: {
        id: 'bronze_sword', name: 'Espada de Bronze', type: 'weapon', slot: 'weapon', weaponCat: 'sword',
        rarity: 'common', icon: '🗡️', price: 80, atk: 7, speed: 0.40, range: 3.1, critBonus: 3, reqLevel: 1,
        specialEffect: 'Equilíbrio clássico de corte rápido.', desc: 'Espada equilibrada inicial. ATQ +7, Vel. 0.40s, Alcance 3.1m.'
      },
      shadow_dagger: {
        id: 'shadow_dagger', name: 'Adagas Gêmeas do Vento', type: 'weapon', slot: 'weapon', weaponCat: 'dagger',
        rarity: 'uncommon', icon: '🔪', price: 175, atk: 11, agi: 4, speed: 0.24, range: 2.5, critBonus: 15, reqLevel: 1,
        specialEffect: 'Golpes ultrarrápidos com +15% Crítico!', desc: 'Adagas velozes de assalto. ATQ +11, AGI +4, Vel. 0.24s.'
      },
      forged_axe: {
        id: 'forged_axe', name: 'Machado de Batalha do Ferreiro', type: 'weapon', slot: 'weapon', weaponCat: 'axe',
        rarity: 'uncommon', icon: '🪓', price: 195, atk: 17, str: 2, speed: 0.58, range: 3.3, critBonus: 5, reqLevel: 1,
        specialEffect: 'Quebra-Armadura: +35% dano contra Golens e Blindados.', desc: 'Machado pesado de alto impacto. ATQ +17, FOR +2, Vel. 0.58s.'
      },
      ranger_bow: {
        id: 'ranger_bow', name: 'Arco Longo dos Patrulheiros', type: 'weapon', slot: 'weapon', weaponCat: 'bow',
        rarity: 'rare', icon: '🏹', price: 230, atk: 15, dex: 4, speed: 0.46, range: 11.5, critBonus: 10, reqLevel: 1,
        specialEffect: 'Dispara flechas velozes à distância (11.5m)!', desc: 'Arco de precisão para combate à distância. ATQ +15, DES +4.'
      },
      arcane_staff: {
        id: 'arcane_staff', name: 'Cajado Arcano de Morgana', type: 'weapon', slot: 'weapon', weaponCat: 'staff',
        rarity: 'rare', icon: '🪄', price: 250, atk: 16, int: 5, speed: 0.50, range: 10.5, critBonus: 8, reqLevel: 1,
        specialEffect: 'Dispara projéteis arcanos (2x dano contra Fantasmas e Espectros!).', desc: 'Cajado mágico canalizador. ATQ +16, INT +5, Alcance 10.5m.'
      },
      iron_saber: {
        id: 'iron_saber', name: 'Sabre de Ferro Temperado', type: 'weapon', slot: 'weapon', weaponCat: 'sword',
        rarity: 'rare', icon: '⚔️', price: 240, atk: 18, agi: 3, speed: 0.37, range: 3.2, critBonus: 7, reqLevel: 2,
        specialEffect: 'Corte preciso com recuperação veloz.', desc: 'Aço temperado por Borin. ATQ +18, AGI +3, Vel. 0.37s.'
      },
      fallen_greatsword: {
        id: 'fallen_greatsword', name: 'Montante do Rei Caído', type: 'weapon', slot: 'weapon', weaponCat: 'greatsword',
        rarity: 'epic', icon: '🗡️', price: 460, atk: 28, str: 4, speed: 0.65, range: 3.9, critBonus: 8, reqLevel: 3,
        specialEffect: 'Golpe Amplo: atinge múltiplos inimigos em arco largo.', desc: 'Espada pesada de duas mãos. ATQ +28, FOR +4, Alcance 3.9m.'
      },
      spectral_blade: {
        id: 'spectral_blade', name: 'Lâmina Espectral', type: 'weapon', slot: 'weapon', weaponCat: 'special',
        rarity: 'epic', icon: '🔮', price: 480, atk: 27, int: 4, speed: 0.38, range: 3.5, critBonus: 12, reqLevel: 3,
        specialEffect: 'Chama Azul: 1.8x dano contra Fantasmas e projétil espiritual!', desc: 'Espada azulada forjada com essência espectral. ATQ +27, INT +4.'
      },
      dragon_slayer: {
        id: 'dragon_slayer', name: 'Matadora de Dragões', type: 'weapon', slot: 'weapon', weaponCat: 'special',
        rarity: 'legendary', icon: '🔥', price: 880, atk: 40, str: 6, speed: 0.44, range: 3.8, critBonus: 15, reqLevel: 4,
        specialEffect: 'Fúria Dracônica: ondas ígneas e +50% dano contra Dragões!', desc: 'Arma lendária forjada com escamas ígneas. ATQ +40, FOR +6.'
      },

      /* Armaduras, Escudos, Elmos e Acessórios */
      cotton_tunic: { id: 'cotton_tunic', name: 'Túnica de Aventureiro', type: 'armor', slot: 'armor', rarity: 'common', icon: '👕', price: 60, desc: 'Leve e resistente. DEF +4.', def: 4 },
      chain_mail: { id: 'chain_mail', name: 'Cota de Malha Real', type: 'armor', slot: 'armor', rarity: 'rare', icon: '🦺', price: 240, desc: 'Armadura de cavaleiro. DEF +11, VIT +2.', def: 11, vit: 2 },
      dragon_plate: { id: 'dragon_plate', name: 'Armadura Dracônica', type: 'armor', slot: 'armor', rarity: 'legendary', icon: '🛡️', price: 780, desc: 'Placas forjadas no Território dos Dragões. DEF +22, VIT +5.', def: 22, vit: 5 },
      wooden_buckler: { id: 'wooden_buckler', name: 'Broquel de Carvalho', type: 'shield', slot: 'shield', rarity: 'common', icon: '🛡️', price: 70, desc: 'Escudo leve. DEF +3.', def: 3 },
      spectral_aegis: { id: 'spectral_aegis', name: 'Égide Espectral', type: 'shield', slot: 'shield', rarity: 'epic', icon: '💠', price: 390, desc: 'Bloqueia maldições e golpes pesados. DEF +10, VIT +2.', def: 10, vit: 2 },
      feather_cap: { id: 'feather_cap', name: 'Chapéu com Pena', type: 'headgear', slot: 'headgear', rarity: 'uncommon', icon: '🎩', price: 90, desc: 'Aumenta destreza. DEF +2, DES +2.', def: 2, dex: 2 },
      royal_helm: { id: 'royal_helm', name: 'Elmo dos Cavaleiros', type: 'headgear', slot: 'headgear', rarity: 'rare', icon: '⛑️', price: 320, desc: 'Proteção completa. DEF +8, FOR +2.', def: 8, str: 2 },
      luck_ring: { id: 'luck_ring', name: 'Anel do Trevo Antigo', type: 'accessory', slot: 'accessory', rarity: 'rare', icon: '💍', price: 150, desc: 'Aumenta sorte e crítico. SOR +4, AGI +1.', luk: 4, agi: 1 },
      goblin_crown: { id: 'goblin_crown', name: 'Coroa do Goblin Rei', type: 'material', rarity: 'epic', icon: '👑', price: 500, desc: 'Prova da derrota do Goblin Rei Grakthar.' },
      phantom_crest: { id: 'phantom_crest', name: 'Brasão do Rei Fantasma', type: 'material', rarity: 'epic', icon: '⚜️', price: 700, desc: 'Relíquia purificada da Floresta Assombrada.' }
    };

    const REGIONS_DB = [
      { id: 'village', name: 'Vilarejo de Chronos', diff: 'Segura (Nível 1+)', cx: 0, cz: 52, color: '#4ade80', desc: 'Praça central, palco do Festival, jardins, lojas, ferreiro, alquimista e casas personalizadas.' },
      { id: 'farmers', name: 'Vila dos Fazendeiros', diff: 'Segura (Nível 1+)', cx: -52, cz: 52, color: '#a3e635', desc: 'Fazendas, pomares frutíferos, 7 plantações cultiváveis e 7 espécies de animais interativos.' },
      { id: 'knights_kingdom', name: 'Reino dos Cavaleiros', diff: 'Segura (Nível 2+)', cx: 64, cz: 50, color: '#60a5fa', desc: 'Cidadela fortificada a leste com estábulo, guarnição real e campo de treinamento.' },
      { id: 'goblin_forest', name: 'Floresta dos Goblins', diff: 'Fácil (Nível 1-3)', cx: 0, cz: -14, color: '#22c55e', desc: 'Bosque ao norte da ponte dominado por batedores, arqueiros e guerreiros goblins.' },
      { id: 'haunted_forest', name: 'Floresta Assombrada', diff: 'Difícil (Nível 4-7)', cx: -78, cz: -18, color: '#38bdf8', desc: 'Mata envolta em névoa espectral, lápides, porta noturna e Cavaleiros Fantasmas.' },
      { id: 'cemetery', name: 'Cemitério dos Antigos', diff: 'Difícil (Nível 5-8)', cx: -135, cz: -18, color: '#a855f7', desc: 'Mausoléus antigos, Altar da Memória de Sir Aldebaran e espectros guardiões.' },
      { id: 'swamp', name: 'Pântano Sombrio', diff: 'Médio (Nível 3-5)', cx: 78, cz: -18, color: '#84cc16', desc: 'Brejo místico a leste habitado por feras do pântano e cogumelos luminescentes.' },
      { id: 'caverns', name: 'Cavernas Misteriosas', diff: 'Difícil (Nível 5-8)', cx: 138, cz: -18, color: '#22d3ee', desc: 'Grutas cristalinas subterrâneas guardadas por Golens de Cristal (vulneráveis a Machados).' },
      { id: 'ruins', name: 'Ruínas Perdidas', diff: 'Médio (Nível 3-6)', cx: 0, cz: -84, color: '#facc15', desc: 'Santuário antigo ao norte onde o Goblin Rei Grakthar ergueu seu trono.' },
      { id: 'frozen_mountains', name: 'Montanhas Congeladas', diff: 'Muito Difícil (Nível 7-10)', cx: -95, cz: -125, color: '#bae6fd', desc: 'Picos nevados ao noroeste habitados por Yetis Glaciais.' },
      { id: 'dragons_territory', name: 'Território dos Dragões', diff: 'Lendário (Nível 9+)', cx: 95, cz: -125, color: '#f87171', desc: 'Cânion vulcânico ao nordeste dominado por Cavaleiros Dracônicos e Ignis.' }
    ];

    /* 39 Missões Preservadas & Enriquecidas */
    const INITIAL_QUESTS = [
      {
        id: 'q1', unlocks: 'q2', category: 'História', title: '1. As Raízes do Feudalismo', npcId: 'elder', status: 'active',
        historyTopic: 'Sociedade Feudal & Cooperação',
        historyLesson: 'Na Idade Média, os vilarejos organizavam-se em torno da terra (o feudo), onde camponeses, artesãos e cavaleiros mantinham obrigações mútuas.',
        desc: 'Converse com o Ancião Aldric na praça central para compreender como Chronos sobrevive.',
        targetType: 'talk_elder', required: 1, progress: 0, rewardExp: 90, rewardZeny: 120, rewardItem: 'bronze_sword', rewardQty: 1,
        quiz: {
          question: 'Desafio Histórico: Qual era a principal base econômica e social dos vilarejos no Feudalismo medieval?',
          options: ['A posse da terra (o feudo) e as relações de proteção e trabalho entre cavaleiros e camponeses.', 'A produção industrial automatizada.', 'O comércio exclusivamente marítimo entre continentes.'],
          correct: 0, feedback: 'Exato! A terra e a cooperação entre proteção militar e produção agrícola sustentavam o mundo feudal.'
        }
      },
      {
        id: 'q2', unlocks: 'q3', category: 'História', title: '2. Rotas Comerciais e Guildas', npcId: 'merchant', status: 'locked',
        historyTopic: 'Renascimento Comercial & Guildas',
        historyLesson: 'Com a reabertura das estradas na Baixa Idade Média, surgiram as guildas (corporações de ofício) que protegiam mercadores e padronizavam moedas.',
        desc: 'Atravesse a Ponte Norte e derrote 4 Goblins Batedores que bloqueiam as caravanas.',
        targetType: 'kill_goblin', required: 4, progress: 0, rewardExp: 150, rewardZeny: 180, rewardItem: 'hp_pot', rewardQty: 3,
        quiz: {
          question: 'Desafio Histórico: Qual era a função das guildas (corporações de ofício) nas cidades medievais?',
          options: ['Organizar artesãos e comerciantes, regulando preços, qualidade e segurança das rotas.', 'Proibir o uso de moedas de metal.', 'Destruir pontes e estradas comerciais.'],
          correct: 0, feedback: 'Perfeito! As guildas garantiram o crescimento seguro do comércio e dos ofícios urbanos.'
        }
      },
      {
        id: 'q3', unlocks: 'q4', category: 'História', title: '3. A Era do Ferro e a Forja', npcId: 'blacksmith', status: 'locked',
        historyTopic: 'Idade do Ferro & Metalurgia',
        historyLesson: 'O domínio da fundição do ferro permitiu criar arados mais fortes para a agricultura e armas muito superiores às de pedra ou bronze.',
        desc: 'Derrote 2 Goblins Arqueiros na Floresta dos Goblins para liberar o carregamento de minério.',
        targetType: 'kill_goblin_archer', required: 2, progress: 0, rewardExp: 210, rewardZeny: 240, rewardItem: 'iron_saber', rewardQty: 1,
        quiz: {
          question: 'Desafio Histórico: Por que o domínio da metalurgia do ferro transformou as civilizações antigas e medievais?',
          options: ['Porque o ferro era mais abundante e resistente, aprimorando ferramentas agrícolas e armas.', 'Porque o ferro derretia com a luz da lua.', 'Porque substituiu totalmente a necessidade de água e alimentos.'],
          correct: 0, feedback: 'Correto! Ferramentas de ferro aumentaram a produtividade no campo e a eficiência das defesas.'
        }
      },
      {
        id: 'q4', unlocks: 'q5', category: 'História', title: '4. Fronteiras e Estratégia Medieval', npcId: 'guard', status: 'locked',
        historyTopic: 'Fortificações & Defesa Territorial',
        historyLesson: 'Rios, pontes estreitas e muralhas eram pontos estratégicos vitais na Idade Média para deter exércitos maiores com poucos defensores.',
        desc: 'Derrote o Capitão Goblin Guerreiro na Floresta dos Goblins para proteger a Ponte Norte.',
        targetType: 'kill_goblin_warrior', required: 1, progress: 0, rewardExp: 290, rewardZeny: 320, rewardItem: 'chain_mail', rewardQty: 1,
        quiz: {
          question: 'Desafio Histórico: Por que pontes estreitas e rios eram tão valorizados na estratégia militar medieval?',
          options: ['Porque criavam gargalos naturais que facilitavam a defesa contra invasores.', 'Porque impediam os defensores de enxergar o horizonte.', 'Porque serviam apenas para decoração artística.'],
          correct: 0, feedback: 'Muito bem! Controlar pontes e passagens fluviais era decisivo para proteger os vilarejos.'
        }
      },
      {
        id: 'q5', unlocks: 'q6', category: 'História', title: '5. Ruínas Antigas e o Fim da Tirania', npcId: 'elder', status: 'locked',
        historyTopic: 'Arqueologia, Fontes Materiais & Cidadania',
        historyLesson: 'Ruínas, monumentos e artefatos são fontes históricas materiais que revelam como povos antigos viveram e superaram regimes tirânicos.',
        desc: 'Avance até as Ruínas Perdidas ao norte e derrote o Goblin Rei Grakthar.',
        targetType: 'kill_goblin_king', required: 1, progress: 0, rewardExp: 450, rewardZeny: 500, rewardItem: 'goblin_crown', rewardQty: 1,
        quiz: {
          question: 'Desafio Histórico: Como os historiadores e arqueólogos classificam ruínas, coroas e ferramentas antigas?',
          options: ['Como fontes históricas materiais essenciais para reconstruir a memória dos povos.', 'Como objetos sem nenhum valor científico.', 'Como fenômenos meteorológicos passageiros.'],
          correct: 0, feedback: 'Excelente! Você concluiu os 5 fundamentos históricos e desbloqueou as grandes expedições!'
        }
      },
      {
        id: 'q6', unlocks: 'q7', category: 'Fazenda', title: '6. O Ciclo da Agricultura', npcId: 'campones_tomaz', status: 'active',
        historyTopic: 'Revolução Neolítica & Cultivo',
        historyLesson: 'A domesticação de plantas como trigo, milho e hortaliças permitiu a sedentarização humana e o surgimento das primeiras aldeias.',
        desc: 'Colha 3 plantações maduras na Vila dos Fazendeiros (aproxime-se e pressione [E]).',
        targetType: 'harvest_crop', required: 3, progress: 0, rewardExp: 130, rewardZeny: 140, rewardItem: 'crop_pumpkin', rewardQty: 2
      },
      {
        id: 'q7', unlocks: 'q8', category: 'Fazenda', title: '7. Pecuária e Cuidado Animal', npcId: 'esposa_helena', status: 'locked',
        historyTopic: 'Domesticação de Animais',
        historyLesson: 'A criação de galinhas, vacas, ovelhas e cavalos garantiu alimento, lã e transporte às comunidades rurais.',
        desc: 'Colete 2 recursos produzidos pelos animais (ovos, leite ou lã) nos cercados.',
        targetType: 'collect_animal', required: 2, progress: 0, rewardExp: 160, rewardZeny: 170, rewardItem: 'farm_milk', rewardQty: 2
      },
      {
        id: 'q8', unlocks: null, category: 'Fazenda', title: '8. Celeiro Abastecido', npcId: 'filho_lucas', status: 'locked',
        historyTopic: 'Segurança Alimentar',
        historyLesson: 'Armazenar excedentes agrícolas protegia as famílias contra invernos rigorosos e períodos de seca.',
        desc: 'Colha mais 5 plantações variadas para abastecer o celeiro da família.',
        targetType: 'harvest_crop', required: 5, progress: 0, rewardExp: 220, rewardZeny: 230, rewardItem: 'hi_hp_pot', rewardQty: 2
      },
      {
        id: 'q9', unlocks: 'q10', category: 'Assombrada', title: '9. O Segredo da Alquimista', npcId: 'alchemist', status: 'active',
        historyTopic: 'Alquimia & Ciência Experimental',
        historyLesson: 'Os alquimistas medievais catalogaram ervas, sais e destilados, lançando as bases da química e da farmácia moderna.',
        desc: 'Visite a Alquimista Morgana na vila e conheça a Poção da Ressurreição Espectral [3].',
        targetType: 'talk_alchemist', required: 1, progress: 0, rewardExp: 140, rewardZeny: 150, rewardItem: 'revive_pot', rewardQty: 2
      },
      {
        id: 'q10', unlocks: 'q11', category: 'Assombrada', title: '10. O Pacto Espectral', npcId: 'alchemist', status: 'locked',
        historyTopic: 'Lendas e Memória Ancestral',
        historyLesson: 'Invocar um guardião caído exige coragem e empatia para libertá-lo de antigas maldições.',
        desc: 'Use a Poção da Ressurreição Espectral [3] para invocar Sir Aldebaran ao seu lado.',
        targetType: 'summon_ghost_ally', required: 1, progress: 0, rewardExp: 220, rewardZeny: 200, rewardItem: 'spectral_essence', rewardQty: 2
      },
      {
        id: 'q11', unlocks: 'q12', category: 'Assombrada', title: '11. Patrulha na Névoa', npcId: 'alchemist', status: 'locked',
        historyTopic: 'Ordens de Cavalaria Caídas',
        historyLesson: 'Muitos cavaleiros antigos juraram proteger as fronteiras do vale mesmo após o fim de seus reinos.',
        desc: 'Entre na Floresta Assombrada a oeste e derrote 3 Cavaleiros Fantasmas com ajuda de Sir Aldebaran.',
        targetType: 'kill_ghost_knight', required: 3, progress: 0, rewardExp: 340, rewardZeny: 300, rewardItem: 'spectral_blade', rewardQty: 1
      },
      {
        id: 'q12', unlocks: 'q13', category: 'Assombrada', title: '12. O Trono do Rei Fantasma', npcId: 'alchemist', status: 'locked',
        historyTopic: 'Purificação de Relíquias',
        historyLesson: 'Derrotar o Rei dos Cavaleiros Fantasmas liberta as almas presas na névoa de Chronos.',
        desc: 'Enfrente e derrote o chefe multifase Rei dos Cavaleiros Fantasmas no coração da Floresta Assombrada.',
        targetType: 'kill_ghost_king', required: 1, progress: 0, rewardExp: 550, rewardZeny: 480, rewardItem: 'phantom_crest', rewardQty: 1
      },
      {
        id: 'q13', unlocks: null, category: 'Assombrada', title: '13. Aliança Imortal', npcId: 'alchemist', status: 'locked',
        historyTopic: 'Vínculo de Companheirismo',
        historyLesson: 'A cooperação entre aliados multiplica as chances de vitória diante de desafios extremos.',
        desc: 'Evolua Sir Aldebaran para o Rank 2 ou superior clicando no botão [⬆️] no card dele.',
        targetType: 'upgrade_ghost_ally', required: 1, progress: 0, rewardExp: 300, rewardZeny: 260, rewardItem: 'spectral_aegis', rewardQty: 1
      },
      {
        id: 'q14', unlocks: 'q15', category: 'Exploração', title: '14. Embaixada do Reino Leste', npcId: 'knight_roland', status: 'active',
        historyTopic: 'Diplomacia entre Reinos',
        historyLesson: 'Alianças diplomáticas entre vilarejos e cidadelas garantiam reforços em tempos de crise.',
        desc: 'Viaje até o Reino dos Cavaleiros a leste e fale com o Comandante Roland.',
        targetType: 'talk_roland', required: 1, progress: 0, rewardExp: 180, rewardZeny: 200, rewardItem: 'royal_helm', rewardQty: 1
      },
      {
        id: 'q15', unlocks: 'q16', category: 'Exploração', title: '15. Limpeza no Pântano Sombrio', npcId: 'knight_roland', status: 'locked',
        historyTopic: 'Ecossistemas Pantanosos',
        historyLesson: 'Pântanos são áreas úmidas ricas em biodiversidade, mas perigosas para viajantes desavisados.',
        desc: 'Derrote 4 Feras do Pântano no Pântano Sombrio a nordeste.',
        targetType: 'kill_swamp_beast', required: 4, progress: 0, rewardExp: 310, rewardZeny: 280, rewardItem: 'hi_hp_pot', rewardQty: 3
      },
      {
        id: 'q16', unlocks: null, category: 'Exploração', title: '16. Cristais das Profundezas', npcId: 'blacksmith', status: 'locked',
        historyTopic: 'Mineralogia & Geologia',
        historyLesson: 'Cavernas calcárias e cristalinas guardam minerais raros formados ao longo de milhares de anos.',
        desc: 'Explore as Cavernas Misteriosas a extremo leste e derrote 3 Golens de Cristal.',
        targetType: 'kill_crystal_golem', required: 3, progress: 0, rewardExp: 420, rewardZeny: 380, rewardItem: 'spectral_essence', rewardQty: 2
      },
      {
        id: 'q17', unlocks: 'q18', category: 'Exploração', title: '17. O Cemitério dos Antigos', npcId: 'elder', status: 'active',
        historyTopic: 'Preservação Histórica',
        historyLesson: 'Necrópoles antigas revelam rituais, inscrições e costumes das primeiras gerações do vale.',
        desc: 'Atravesse a Floresta Assombrada até o Cemitério dos Antigos a oeste e derrote 4 Espectros Esqueleto.',
        targetType: 'kill_skeleton_wraith', required: 4, progress: 0, rewardExp: 440, rewardZeny: 390, rewardItem: 'luck_ring', rewardQty: 1
      },
      {
        id: 'q18', unlocks: 'q19', category: 'Lendária', title: '18. Escalada às Montanhas Congeladas', npcId: 'knight_roland', status: 'locked',
        historyTopic: 'Adaptação Climática',
        historyLesson: 'Regiões de alta altitude e clima glacial exigem preparo físico e equipamentos térmicos.',
        desc: 'Suba até as Montanhas Congeladas ao noroeste e derrote 3 Yetis Glaciais.',
        targetType: 'kill_frost_yeti', required: 3, progress: 0, rewardExp: 580, rewardZeny: 500, rewardItem: 'dragon_plate', rewardQty: 1
      },
      {
        id: 'q19', unlocks: 'q20', category: 'Lendária', title: '19. A Guarda Dracônica', npcId: 'knight_roland', status: 'locked',
        historyTopic: 'Lendas Épicas',
        historyLesson: 'Nas crônicas antigas, dragões simbolizavam os maiores desafios da natureza e da coragem humana.',
        desc: 'Infiltre-se no Território dos Dragões ao nordeste e derrote 3 Cavaleiros Dracônicos.',
        targetType: 'kill_dragon_kin', required: 3, progress: 0, rewardExp: 720, rewardZeny: 640, rewardItem: 'dragon_slayer', rewardQty: 1
      },
      {
        id: 'q20', unlocks: null, category: 'Lendária', title: '20. Ignis, o Dragão Ancestral', npcId: 'elder', status: 'locked',
        historyTopic: 'O Ápice da Jornada',
        historyLesson: 'A vitória sobre Ignis sela uma era de paz duradoura entre todas as 11 regiões de Chronos.',
        desc: 'Derrote o chefe lendário Ignis no coração do Território dos Dragões.',
        targetType: 'kill_dragon_boss', required: 1, progress: 0, rewardExp: 1100, rewardZeny: 1000, rewardItem: 'revive_pot', rewardQty: 3
      },
      {
        id: 'q21', unlocks: 'q22', category: 'Exploração', title: '21. Cartógrafo de Chronos', npcId: 'adventurer', status: 'active',
        historyTopic: 'Cartografia & Orientação',
        historyLesson: 'Mapear territórios desconhecidos foi essencial para conectar vilas, rios e rotas seguras.',
        desc: 'Visite pelo menos 6 regiões diferentes do mundo aberto.',
        targetType: 'discover_region', required: 6, progress: 1, rewardExp: 250, rewardZeny: 250, rewardItem: 'feather_cap', rewardQty: 1
      },
      {
        id: 'q22', unlocks: null, category: 'Exploração', title: '22. Mestre Explorador das 11 Terras', npcId: 'adventurer', status: 'locked',
        historyTopic: 'Geografia Geral',
        historyLesson: 'Conhecer cada bioma — das fazendas aos picos nevados — revela a diversidade geográfica do mundo.',
        desc: 'Descubra todas as 11 regiões do mapa mundial.',
        targetType: 'discover_region', required: 11, progress: 1, rewardExp: 650, rewardZeny: 600, rewardItem: 'luck_ring', rewardQty: 1
      },
      {
        id: 'q23', unlocks: 'q24', category: 'Caça', title: '23. Caçador de Tesouros', npcId: 'merchant', status: 'active',
        historyTopic: 'Arqueologia de Campo',
        historyLesson: 'Baús antigos preservam moedas e relíquias deixadas por viajantes de outras épocas.',
        desc: 'Encontre e abra 3 baús de tesouro espalhados pelas regiões.',
        targetType: 'open_chest', required: 3, progress: 0, rewardExp: 200, rewardZeny: 260, rewardItem: 'hi_hp_pot', rewardQty: 2
      },
      {
        id: 'q24', unlocks: null, category: 'Caça', title: '24. Relíquias Esquecidas', npcId: 'merchant', status: 'locked',
        historyTopic: 'Patrimônio Cultural',
        historyLesson: 'Cada artefato recuperado ajuda a financiar o desenvolvimento do vilarejo.',
        desc: 'Abra um total de 6 baús de tesouro pelo mundo.',
        targetType: 'open_chest', required: 6, progress: 0, rewardExp: 380, rewardZeny: 450, rewardItem: 'spectral_essence', rewardQty: 2
      },
      {
        id: 'q25', unlocks: 'q26', category: 'História', title: '25. A Arte do Refino', npcId: 'blacksmith', status: 'active',
        historyTopic: 'Metalurgia Avançada',
        historyLesson: 'Reaquecer e martelar o aço remove impurezas e aumenta a dureza das lâminas.',
        desc: 'Melhore qualquer equipamento na aba Refino da loja do Ferreiro Borin.',
        targetType: 'refine_item', required: 1, progress: 0, rewardExp: 180, rewardZeny: 160, rewardItem: 'sp_pot', rewardQty: 3
      },
      {
        id: 'q26', unlocks: null, category: 'História', title: '26. Mestria na Bigorna', npcId: 'blacksmith', status: 'locked',
        historyTopic: 'Artesanato de Elite',
        historyLesson: 'Os grandes mestres ferreiros assinavam suas obras após sucessivos processos de têmpera.',
        desc: 'Realize 3 melhorias de equipamentos na forja.',
        targetType: 'refine_item', required: 3, progress: 0, rewardExp: 350, rewardZeny: 320, rewardItem: 'iron_saber', rewardQty: 1
      },
      {
        id: 'q27', unlocks: 'q28', category: 'Caça', title: '27. Defensor da Comunidade', npcId: 'guard', status: 'active',
        historyTopic: 'Segurança Coletiva',
        historyLesson: 'A vigilância constante impede que ameaças externas cheguem às famílias.',
        desc: 'Derrote 10 inimigos de qualquer tipo pelo mundo.',
        targetType: 'kill_any', required: 10, progress: 0, rewardExp: 240, rewardZeny: 220, rewardItem: 'wooden_buckler', rewardQty: 1
      },
      {
        id: 'q28', unlocks: null, category: 'Caça', title: '28. Campeão do Vale', npcId: 'guard', status: 'locked',
        historyTopic: 'Ordem e Paz',
        historyLesson: 'A paz duradoura é conquistada pela perseverança dos defensores do povo.',
        desc: 'Derrote 25 inimigos de qualquer tipo pelo mundo.',
        targetType: 'kill_any', required: 25, progress: 0, rewardExp: 520, rewardZeny: 480, rewardItem: 'royal_helm', rewardQty: 1
      },
      {
        id: 'q29', unlocks: null, category: 'Fazenda', title: '29. Feira da Colheita', npcId: 'baker', status: 'active',
        historyTopic: 'Comércio Local',
        historyLesson: 'As feiras locais conectavam produtores rurais diretamente aos moradores da vila.',
        desc: 'Venda 3 itens excedentes na aba Vender das lojas.',
        targetType: 'sell_item', required: 3, progress: 0, rewardExp: 160, rewardZeny: 200, rewardItem: 'crop_apple', rewardQty: 3
      },
      {
        id: 'q30', unlocks: 'q31', category: 'Assombrada', title: '30. Guardião dos Espíritos', npcId: 'alchemist', status: 'active',
        historyTopic: 'Equilíbrio Espiritual',
        historyLesson: 'Acalmar espíritos inquietos devolve a serenidade às florestas antigas.',
        desc: 'Derrote 6 Cavaleiros Fantasmas na Floresta Assombrada.',
        targetType: 'kill_ghost_knight', required: 6, progress: 0, rewardExp: 480, rewardZeny: 420, rewardItem: 'revive_pot', rewardQty: 2
      },
      {
        id: 'q31', unlocks: 'q32', category: 'Lendária', title: '31. Veterano de Chronos', npcId: 'elder', status: 'active',
        historyTopic: 'Sabedoria Acumulada',
        historyLesson: 'A experiência prática aliada ao estudo transforma aprendizes em líderes.',
        desc: 'Alcance o Nível 5 com seu personagem.',
        targetType: 'reach_level', required: 5, progress: 1, rewardExp: 400, rewardZeny: 400, rewardItem: 'hi_hp_pot', rewardQty: 3
      },
      {
        id: 'q32', unlocks: null, category: 'Lendária', title: '32. Guardião Supremo de Chronos', npcId: 'elder', status: 'locked',
        historyTopic: 'Legado & Heroísmo',
        historyLesson: 'Aquele que domina a espada, a empatia e o conhecimento histórico torna-se eterno nas crônicas.',
        desc: 'Derrote 35 inimigos e alcance o ápice do heroísmo em Chronos.',
        targetType: 'kill_any', required: 35, progress: 0, rewardExp: 1200, rewardZeny: 1000, rewardItem: 'revive_pot', rewardQty: 3
      },
      {
        id: 'q33', unlocks: null, category: 'Ciências', title: '33. A Última Flor do Reino', npcId: 'dona_marta', status: 'active',
        historyTopic: 'Ecologia & Polinização',
        historyLesson: 'Plantas raras dependem do equilíbrio entre polinizadores (abelhas e borboletas), solo fértil e água limpa.',
        desc: 'Colete 3 Flores Solares Raras nas clareiras e responda ao desafio ecológico de Dona Marta.',
        targetType: 'collect_rare_flower', required: 3, progress: 0, rewardExp: 340, rewardZeny: 260, rewardItem: 'hi_hp_pot', rewardQty: 2,
        quiz: {
          question: 'Desafio Ecológico: Por que a preservação das flores silvestres e insetos polinizadores é vital para a fazenda?',
          options: ['Porque garantem a polinização e a reprodução das plantações e árvores frutíferas.', 'Porque transformam pedras em ouro.', 'Porque impedem a chuva de cair.'],
          correct: 0, feedback: 'Excelente! Sem polinizadores, a produção agrícola e a biodiversidade entram em colapso.'
        }
      },
      {
        id: 'q34', unlocks: null, category: 'Mistérios', title: '34. O Fazendeiro Desaparecido', npcId: 'esposa_beatriz', status: 'active',
        historyTopic: 'Investigação & Dedução Lógica',
        historyLesson: 'Investigar vestígios no ambiente em sequência lógica permite reconstruir acontecimentos ocultos.',
        desc: 'Examine as 3 pistas deixadas por Bento (na casa, na horta de abóboras e na borda da Floresta Assombrada) e fale com Beatriz.',
        targetType: 'find_farmer_clue', required: 3, progress: 0, rewardExp: 380, rewardZeny: 300, rewardItem: 'luck_ring', rewardQty: 1
      },
      {
        id: 'q35', unlocks: null, category: 'Ciências', title: '35. O Rio das Memórias', npcId: 'mestre_elias', status: 'active',
        historyTopic: 'Geografia, Hidrologia & Proporção',
        historyLesson: 'Civilizações antigas construíam canais de irrigação calculando vazão e proporção para evitar tanto a seca quanto a erosão.',
        desc: 'Leia as 3 Inscrições Submersas ao longo do rio e resolva o enigma hidráulico do Mestre Elias.',
        targetType: 'read_river_lore', required: 3, progress: 0, rewardExp: 420, rewardZeny: 340, rewardItem: 'spectral_essence', rewardQty: 2,
        quiz: {
          question: 'Desafio de Proporção Hidráulica: Se um canal fornece 120 litros/hora divididos igualmente entre 4 canteiros, quanto cada canteiro recebe?',
          options: ['30 litros por hora.', '480 litros por hora.', '12 litros por hora.'],
          correct: 0, feedback: 'Cálculo perfeito! 120 ÷ 4 = 30 litros/hora, mantendo o equilíbrio hídrico da lavoura!'
        }
      },
      {
        id: 'q36', unlocks: null, category: 'Mistérios', title: '36. A Maldição dos Sete Sinos', npcId: 'elder', status: 'active',
        historyTopic: 'Acústica, Harmonia & Lendas Antigas',
        historyLesson: 'Os 7 sinos de bronze foram fundidos com proporções matemáticas musicais para afastar sombras do vale.',
        desc: 'Encontre e toque os 7 Sinos Antigos espalhados pelas regiões de Chronos.',
        targetType: 'ring_bell', required: 7, progress: 0, rewardExp: 750, rewardZeny: 650, rewardItem: 'spectral_aegis', rewardQty: 1
      },
      {
        id: 'q37', unlocks: null, category: 'Mistérios', title: '37. As Memórias de Sir Aldebaran', npcId: 'alchemist', status: 'active',
        historyTopic: 'História Pessoal do Companheiro',
        historyLesson: 'Antes de cair na Floresta Assombrada, Sir Aldebaran era o guardião do juramento da antiga cidadela.',
        desc: 'Invoque Sir Aldebaran [3] e visite o Altar da Memória no Cemitério dos Antigos (-132, -26) para despertar seu passado.',
        targetType: 'ally_memory', required: 1, progress: 0, rewardExp: 550, rewardZeny: 450, rewardItem: 'revive_pot', rewardQty: 2
      },
      {
        id: 'q38', unlocks: null, category: 'Ciências', title: '38. A Cidade que Não Existe', npcId: 'mestre_elias', status: 'active',
        historyTopic: 'Física & Óptica Atmosférica (Miragens)',
        historyLesson: 'Variações de temperatura e umidade na atmosfera desviam os raios de luz (refração), criando miragens no horizonte.',
        desc: 'Encontre a Miragem de Chronos (aparece ao entardecer ou sob Névoa Mística ao sul do lago, x: 46, z: 68) e fale com Mestre Elias.',
        targetType: 'find_mirage_city', required: 1, progress: 0, rewardExp: 600, rewardZeny: 500, rewardItem: 'dragon_plate', rewardQty: 1,
        quiz: {
          question: 'Desafio Científico: Qual fenômeno óptico explica o surgimento de miragens em condições específicas de névoa e temperatura?',
          options: ['A refração da luz ao atravessar camadas de ar com diferentes densidades.', 'A gravidade reversa das nuvens.', 'O magnetismo das moedas de bronze.'],
          correct: 0, feedback: 'Exato! A refração atmosférica explica as miragens observadas pelos antigos viajantes.'
        }
      },
      {
        id: 'q39', unlocks: null, category: 'Festival', title: '39. A Grande Celebração do Reino', npcId: 'elder', status: 'active',
        historyTopic: 'Patrimônio Imaterial & União Comunitária',
        historyLesson: 'Os festivais populares celebram a superação das crises, a partilha das colheitas e os laços culturais que unem a comunidade.',
        desc: 'Inicie o Festival da Vila [F], participe de pelo menos 3 atividades festivas e celebre com o Ancião Aldric na praça!',
        targetType: 'festival_activity', required: 3, progress: 0, rewardExp: 800, rewardZeny: 700, rewardItem: 'fest_tunic', rewardQty: 1
      }
    ];

    /* =========================================================================
     * 4. SISTEMA DE 15 EASTER EGGS, RELÍQUIAS, CONQUISTAS E EVOLUÇÃO DA VILA
     * ========================================================================= */
    const EASTER_EGGS_DB = [
      { id: 'watching_tree', icon: '🌳', title: '1. A Árvore que Observa', clue: 'Na Floresta dos Goblins (-18, -22), uma árvore ancestral acompanha seus passos com os olhos. Visite-a e toque seu tronco!' },
      { id: 'hidden_dev', icon: '🕶️', title: '2. O Desenvolvedor Escondido', clue: 'Atrás das rochas da Cachoeira do Vale (36, 37), alguém observa as linhas de código deste mundo...' },
      { id: 'dev_room', icon: '💻', title: '3. A Sala Secreta dos Programadores', clue: 'Um portal rúnico no extremo sudeste (158, 72) se abre quando você conversa com o Desenvolvedor ou completa o Segredo da Lua.' },
      { id: 'legendary_duck', icon: '🦆', title: '4. O Pato Lendário', clue: 'Um pato de coroa dourada nada perto do Lago Cristalino (27, 48). Siga-o com paciência até seu ninho secreto!' },
      { id: 'impossible_chest', icon: '🧰', title: '5. O Baú Impossível', clue: 'Um baú violeta que se teletransporta para outro canto do mundo toda vez que você o abre!' },
      { id: 'friendly_ghost', icon: '👻', title: '6. O Fantasma Amigável', clue: 'Na cabana abandonada a oeste da vila (-28, 24), um espírito bem-humorado aparece ao entardecer e à noite.' },
      { id: 'invisible_island', icon: '🏝️', title: '7. A Ilha Invisível', clue: 'Leia as inscrições no Rio das Memórias para revelar uma ponte de cristal sobre as águas a leste (52, 14).' },
      { id: 'secret_merchant', icon: '🎭', title: '8. O Comerciante Secreto', clue: 'Vesper, o mercador mascarado, surge na encruzilhada assombrada (-42, 6) durante a noite ou sob Névoa Mística.' },
      { id: 'headless_knight', icon: '🎃', title: '9. O Cavaleiro Sem Cabeça', clue: 'Uma figura espectral lendária cavalga entre a Floresta Assombrada e o Cemitério (-98, -18) durante a madrugada (22h às 04h).' },
      { id: 'moon_secret', icon: '🌙', title: '10. O Segredo da Lua', clue: 'Ative as 3 Pedras Lunares (nas Ruínas, Floresta Assombrada e Montanhas Congeladas)!' },
      { id: 'festival_bard', icon: '🪕', title: '11. O Músico Misterioso do Festival', clue: 'Durante o Festival da Vila, converse com o Bardo Lírico no palco para aprender a Melodia Secreta e a Dança Festiva [G]!' },
      { id: 'festival_chest', icon: '🎁', title: '12. O Baú Oculto Atrás da Forja', clue: 'Atrás da casa do Ferreiro Borin (14, 51.5), há um baú festivo escondido entre as pedras!' },
      { id: 'nocturnal_door', icon: '🚪', title: '13. A Porta que Aparece Somente à Noite', clue: 'Na borda da Floresta Assombrada (-52, -46), um portal de pedra azulado surge apenas entre 20:00 e 04:59!' },
      { id: 'secret_book', icon: '📖', title: '14. O Livro com Mensagens Secretas', clue: 'Um grimório antigo repousa sobre um pedestal nas Ruínas Perdidas (-12, -82), revelando segredos ocultos.' },
      { id: 'harmonic_melody', icon: '🎶', title: '15. A Música Misteriosa dos Sete Sinos', clue: 'Ao despertar todos os 7 Sinos Antigos, uma harmonia celestial ecoa por todo o vale!' }
    ];

    const ACHIEVEMENTS_DB = [
      { id: 'ach_explorer', icon: '🧭', title: 'Explorador Incansável', titleReward: 'Explorador Incansável', desc: 'Descubra todas as 11 regiões do mundo aberto.', bonus: '+10% Velocidade', check: () => discoveredRegions.size >= 11 },
      { id: 'ach_bells', icon: '🔔', title: 'Mestre dos Sete Sinos', titleReward: 'Portador da Harmonia', desc: 'Toque todos os 7 Sinos Antigos de Chronos.', bonus: '+15 SP Máx', check: () => world && world.bells.filter(b => b.rung).length >= 7 },
      { id: 'ach_animals', icon: '🐾', title: 'Amigo dos Animais', titleReward: 'Guardião da Fauna', desc: 'Interaja com animais e siga o Pato Lendário até seu tesouro.', bonus: '+20 HP Máx', check: () => discoveredSecrets.has('legendary_duck') },
      { id: 'ach_ghosts', icon: '👻', title: 'Libertador dos Fantasmas', titleReward: 'Senhor Espectral', desc: 'Ressuscite Sir Aldebaran e descubra suas memórias antigas.', bonus: '+6 ATQ', check: () => spectralAlly.active && quests.find(q => q.id === 'q37')?.status === 'completed' },
      { id: 'ach_impossible', icon: '🌀', title: 'Investigador do Impossível', titleReward: 'Caçador de Enigmas', desc: 'Encontre pelo menos 6 Easter Eggs secretos do mundo.', bonus: '+5% Crítico', check: () => discoveredSecrets.size >= 6 },
      { id: 'ach_village', icon: '🏮', title: 'Herói da Vila', titleReward: 'Benfeitor de Chronos', desc: 'Celebre o Festival da Vila e vença ao menos 3 minijogos festivos.', bonus: '+6 DEF', check: () => festivalState.winsCount >= 3 },
      { id: 'ach_legend', icon: '👑', title: 'O Último Segredo', titleReward: 'Lenda Eterna de Chronos', desc: 'Encontre todos os 15 Easter Eggs especiais.', bonus: '+15 ATQ & +15 DEF', check: () => discoveredSecrets.size >= 15 }
    ];

    const RELICS_DB = [
      { id: 'relic_code', icon: '💾', name: 'Monólito do Código Fonte', lore: 'Um cristal onde gravaram as leis da física 2.5D de Chronos.', bonus: '+8 ATQ, +5% Crítico' },
      { id: 'relic_duck', icon: '👑', name: 'Pena Dourada do Pato Rei', lore: 'Encontrada no ninho secreto após seguir o Pato Lendário.', bonus: '+30 HP, +15% Zeny' },
      { id: 'relic_moon', icon: '🌙', name: 'Astrolábio Lunar', lore: 'Desbloqueado pelas 3 Pedras Lunares sob o céu estrelado.', bonus: '+25 SP, +8 DEF' },
      { id: 'relic_statue', icon: '🗿', name: 'Selo do Sol, Lua e Estrela', lore: 'Concedido ao ativar as 3 Estátuas Guardiãs na ordem correta.', bonus: '+10 ATQ, +10 DEF' },
      { id: 'relic_island', icon: '💎', name: 'Coração da Ilha Invisível', lore: 'Cristal flutuante da ilha oculta revelada pelas inscrições antigas.', bonus: '+50 HP, +20 SP' },
      { id: 'relic_festival', icon: '🔥', name: 'Chama Eterna da Celebração', lore: 'Concedida ao Mestre do Festival que completou as competições da vila.', bonus: '+12 ATQ, +12 DEF, +40 HP' }
    ];

    const discoveredSecrets = new Set();
    const unlockedAchievements = new Set();
    const collectedRelics = new Set();
    const claimedRewards = new Set();
    const newlyAcquiredItems = new Set();
    let activeHeroTitle = 'Aprendiz de Chronos';

    const festivalState = {
      phase: 'idle', // 'idle' | 'active'
      editionsCompleted: 0,
      points: 0,
      winsCount: 0,
      danceUnlocked: false,
      mysterySolved: false,
      eggsFound: 0,
      completedGames: {
        archery: false,
        race: false,
        eggs: false,
        fishing: false,
        cooking: false,
        riddle: false,
        flowers: false,
        rhythm: false
      }
    };

    function claimOnce(rewardKey, fn) {
      if (claimedRewards.has(rewardKey)) return false;
      fn();
      claimedRewards.add(rewardKey);
      return true;
    }

    let discoveryBannerTimer;

    function showSpecialDiscoveryBanner(icon, title, subtitle, color = '#64dfdf') {
      const b = document.getElementById('discovery-banner');
      if (!b) return;
      b.style.borderColor = color;
      b.innerHTML = `
        <div style="font-size:26px;margin-bottom:2px;">${icon}</div>
        <div class="font-medieval" style="font-size:15px;font-weight:800;color:${color};">${title}</div>
        <div style="font-size:11.5px;color:#f4ebd9;margin-top:2px;">${subtitle}</div>
      `;
      b.style.display = 'block';
      b.style.animation = 'none';
      void b.offsetWidth;
      if (uiSettings.camera) b.style.animation = 'discoveryBoom 4.2s ease forwards';
      clearTimeout(discoveryBannerTimer);
      discoveryBannerTimer = setTimeout(() => { b.style.display = 'none'; }, 4250);
    }

    function unlockSecret(secretId, customMsg) {
      if (discoveredSecrets.has(secretId)) return false;
      discoveredSecrets.add(secretId);
      const egg = EASTER_EGGS_DB.find(e => e.id === secretId);
      if (audio) audio.playDiscovery();
      spawnFloatingText(player.pos, '✨ SEGREDO DESCOBERTO!', '#64dfdf');
      showSpecialDiscoveryBanner(
        egg ? egg.icon : '🔮',
        `SEGREDO DESCOBERTO: ${egg ? egg.title : secretId}`,
        customMsg || (egg ? egg.clue : 'Registrado no Códice de Descobertas [K]!'),
        '#64dfdf'
      );
      checkAchievements();
      return true;
    }

    function grantRelic(relicId) {
      if (collectedRelics.has(relicId)) return;
      collectedRelics.add(relicId);
      const rel = RELICS_DB.find(r => r.id === relicId);
      if (rel) {
        showSpecialDiscoveryBanner(rel.icon, `RELÍQUIA OBTIDA: ${rel.name}`, `${rel.bonus} — ${rel.lore}`, '#fbbf24');
        player.hp = player.getMaxHP();
        player.sp = player.getMaxSP();
      }
      checkAchievements();
    }

    function checkAchievements() {
      for (const ach of ACHIEVEMENTS_DB) {
        if (!unlockedAchievements.has(ach.id) && ach.check()) {
          unlockedAchievements.add(ach.id);
          activeHeroTitle = ach.titleReward;
          if (audio) audio.playLevelUp();
          showToast(`🏆 Conquista Desbloqueada: ${ach.title}! Novo Título: "${ach.titleReward}"`);
        }
      }
    }

    /* =========================================================================
     * 5. CONSTRUTOR DE MUNDO ABERTO 3D (ESTAÇÕES, NATUREZA, ÁGUA, PORTAS & VILA)
     * ========================================================================= */
    const SEASONS_DB = [
      { id: 'spring', name: 'Primavera', icon: '🌸', grassMult: [0.98, 1.08, 0.94], fogHex: 0x9ec5ab, particleHex: 0xf9a8d4 },
      { id: 'summer', name: 'Verão', icon: '☀️', grassMult: [0.92, 1.12, 0.85], fogHex: 0x8ecae6, particleHex: 0xfef08a },
      { id: 'autumn', name: 'Outono', icon: '🍂', grassMult: [1.35, 0.86, 0.55], fogHex: 0xd4a373, particleHex: 0xf97316 },
      { id: 'winter', name: 'Inverno', icon: '❄️', grassMult: [1.45, 1.52, 1.65], fogHex: 0xcbd5e1, particleHex: 0xffffff }
    ];

