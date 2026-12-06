# Assets da recuperação 7

Foram substituídas no motor as malhas de oito construções: Casa do Ancião Aldric, Mercado da Lira, Padaria do Davi, Ateliê dos Vidreiros, Casa dos Teares, Tinturaria da Ribeira, Hospedaria da Ponte Oeste e Casa da Família Tomaz. Os nomes, os lotes e as portas permanecem. As novas malhas incluem pavimento superior, vigas, alvenaria, janelas, balcões, chaminés e telhados cruzados. O código de produção está em src/recovery-architecture.js e é chamado por meshHouse.

As árvores urbanas de folha larga usam src/recovery-botany.js, com tronco ramificado e copas de folhas individuais dobradas. Os pinheiros e as coníferas artísticas do bosque passam a usar ramificações em verticilos e frondes individuais. A seleção preserva a composição de cores da clareira. A primeira tentativa não atingia as coníferas convertidas pelo gerador antigo; as capturas do estudo e a correção do seletor foram preservadas. As árvores de margem que não são coníferas mantêm sua produção anterior. A opção de menor detalhe reduz folhas distantes, mantendo espécie e paleta.

A biblioteca art/remaster-modelos.glb exporta as mesmas funções de produção, incluindo o novo carvalho urbano. O motor usa os buffers construídos pelas funções; não carrega esse GLB em tempo de execução. A finalidade do GLB é edição e intercâmbio. A importação e os hashes ficam no relatório de evidências quando concluídos.

A assinatura e o símbolo do IFPI foram extraídos do AI oficial vinculado pelo site institucional, sem reconstrução de caminhos. As texturas de Björn e Agnes foram regeneradas desse vetor. A inspeção usa SVG; o sprite de emergência também passa a utilizar o símbolo oficial, com compensação da orientação lateral.

Os atlas dos NPCs, moradores, monstros e animais da edição 6 continuam integrados. Não são contabilizados como produção nova da edição 7. A revisão artística integral desses grupos permanece pendente.
