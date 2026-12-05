# Reconstrução de Chronos · edição 6

Esta edição integra os protocolos 4.0, 5.0 e 6.0 ao RPG existente. A reconstrução e a aceitação artística integral continuam em acompanhamento.

## Alterações integradas

- Björn e Agnes possuem 1.664 poses no total, com oito direções e 13 modos. As duas imagens de jogo usam células de 64 × 64. Os mestres de inspeção usam células de 192 × 192.
- Os 30 personagens narrativos e os 130 moradores receberam acabamento de roupas, acessórios e formas. A inspeção oferece quatro vistas de cada um dos 160 habitantes, distribuídas em cinco páginas carregadas sob demanda.
- O emblema aplicado aos protagonistas utiliza o pictograma recortado do arquivo oficial do portal do IFPI. A assinatura completa aparece na inspeção. A fonte e o tratamento estão em art/institucional/FONTE.md.
- O atlas da fauna possui 1.480 quadros de 26 desenhos, com cinco orientações produzidas e três obtidas por espelhamento. A divisão inclui animais, famílias de inimigos e fauna ambiental existente. O comportamento e os atributos de combate continuam ligados às entidades originais.
- A inspeção de trajes abre pela seleção de personagem e pelo inventário. Permite alternar pessoa, direção, enquadramento, caminhada e equipamento dos protagonistas.
- A navegação de missões resolve o alvo a partir da etapa atual e da posição real da entidade. O mapa permite selecionar a missão e diferencia próxima etapa, entrega, área e missões disponíveis. O minimapa indica a direção de objetivos distantes.
- As colisões verificam o segmento percorrido. O jogador utiliza passos curtos com deslizamento junto a paredes. NPCs, inimigos, Agnes e Sir Aldebaran verificam o trajeto antes de deslocar. Os animais terrestres respeitam obstáculos e escolhem outro alvo quando bloqueados.
- A aceleração e a desaceleração do jogador usam integração temporal da resposta exponencial. A cadência visual da caminhada acompanha a distância realmente percorrida.
- O terreno inclui maciços em camadas nas bordas, afloramentos alpinos, uma nascente a oeste e uma foz a leste. As máscaras de água e o desenho compartilham o curso e a largura. As travessias e inscrições existentes são preservadas pelos testes.
- Os sprites recebem influência das sombras projetadas. Os animais terrestres têm sombra de contato no plano do terreno. O renderizador utiliza antialiasing quando fornecido pelo contexto, filtragem de sombras e limites de resolução superiores em GPU física.
- A vila conserva 28 casas, incluindo os oito lotes da revisão anterior. A biblioteca GLB foi atualizada a partir das malhas do motor: 28 casas e 12 recursos adicionais, totalizando 40 malhas.

A navegação dos NPCs usa margens acessíveis e pontes para atravessar o rio. A ida e a volta de Mestre Elias são verificadas. O destino histórico do Pescador Jonas permanece nos dados, mas o ponto caminhável é resolvido na margem.

## Bugs tratados

| Caso | Causa identificada | Correção e verificação |
|---|---|---|
| Mestre Elias não concluía a ida e cruzava água na volta | Planejamento sem restrição aquática e sem pontos de travessia | Rotas por pontes e nove casos em tests/navegacao-rio.cjs |
| Pescador Jonas ficava dentro do lago | Destino histórico dentro da água | Resolução de ponto seco na margem e recuperação gradual |
| NPC, inimigo e Agnes atravessavam uma porta em deslocamentos longos | Verificação exclusiva do ponto de chegada | Teste de segmento e regressão em tests/colisoes-continuas.cjs |
| Potencial travessia durante passos rápidos ou diagonais | Movimento sem cobertura contínua do corpo | Interseção segmento–círculo e passos limitados do jogador |
| Animal continuava escolhendo deslocamento bloqueado | Caminhada direta até um destino | Movimento com colisão e nova escolha após bloqueio |
| Mundo continuava respondendo durante a inspeção | Diálogo nativo ausente da detecção de modais | dialog[open] participa do bloqueio da entrada |
| Golem de cristal arrastava o joelho em pose de queda | Mistura das coordenadas das articulações pela soma escalada | Interpolação correta entre tronco e apoio, seguida de regeneração |
| Orientação com quatro direções nos protagonistas | Atlas e seleção limitados a quatro fileiras | Oito fileiras dirigidas pela orientação visual da câmera |

## Limitações em acompanhamento

A comparação A/C das três vistas gerais permanece muito semelhante. A etapa de equivalência ambiental profunda é REPROVADA e requer nova produção artística e composição. A entrega atual é uma versão funcional para testes, sem aprovação artística final.

A equivalência artística integral às referências requer refinamento e aceite do tester. O cenário utiliza geometria estilizada e conserva diferenças visíveis de detalhe, materiais e composição em relação às imagens de referência. Os NPCs têm quatro direções. A fauna utiliza espelhamento em três direções. A inspeção dos habitantes utiliza quatro vistas estáticas.

O hardware de referência do jogador é desconhecido. A medição disponível usa SwiftShader em uma CPU compartilhada. A meta de 60–90 FPS em GPU física permanece sem validação.

O protocolo 5.0 fornecido termina na seção 31 com a frase “Não considere a primeira versão”. Os três arquivos recebidos foram preservados em fontes, com seus hashes na matriz. As imagens novas visíveis na conversa foram examinadas como referências. As nove imagens do documento anterior permanecem disponíveis no projeto para comparação.

A matriz registra enunciados por linha e aponta repetições textuais. Essa contagem serve à rastreabilidade e requer revisão semântica e associação de evidências por requisito. Uma aprovação por suíte não valida automaticamente todos os enunciados.

## Ferramentas efetivamente empregadas

A implementação desta edição utiliza WebGL 2, Canvas, Python/Pillow, Git, Blender e Playwright. Context7 forneceu documentação MDN para a amostragem de profundidade. Superpowers orientou divisão de frentes e verificação. Cloud Environment forneceu o ambiente de execução. A hospedagem pessoal utiliza Sites.

Os recursos artísticos novos foram produzidos localmente. A geração paga por fal e Higgsfield continua condicionada à autorização de gastos. As operações históricas de Figma e demais integrações estão nos relatórios das etapas anteriores. Esses registros históricos não comprovam produção nova por essas ferramentas nesta edição.
