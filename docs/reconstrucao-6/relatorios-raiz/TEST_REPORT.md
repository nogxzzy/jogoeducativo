# Testes da edição 6

A build com SHA256 2bb01734a435dd7867eb42970703983e8df93d15be67af5d2ccd988045fb2b45 concluiu os comandos registrados abaixo. A suíte original npm test contém 19 arquivos de testes. Os ensaios adicionais cobrem os recursos e os bugs desta reconstrução.

| Verificação | Resultado | Evidência |
|---|---|---|
| navegacao | APROVADO nos casos executados | evidencias/navegacao.log |
| movimento | APROVADO nos casos executados | evidencias/movimento.log |
| colisoes | APROVADO nos casos executados | evidencias/colisoes.log |
| personagens | APROVADO nos casos executados | evidencias/personagens.log |
| trajes | APROVADO nos casos executados | evidencias/trajes.log |
| fauna | APROVADO nos casos executados | evidencias/fauna.log |
| missoes | APROVADO nos casos executados | evidencias/missoes.log |
| studio | APROVADO nos casos executados | evidencias/studio.log |
| mira | APROVADO nos casos executados | evidencias/mira.log |
| floresta-menu | APROVADO nos casos executados | evidencias/floresta-menu.log |
| hud | APROVADO nos casos executados | evidencias/hud.log |
| lotes | APROVADO nos casos executados | evidencias/lotes.log |
| render | APROVADO nos casos executados | evidencias/render.log |
| capturas | APROVADO nos casos executados | evidencias/capturas.log |
| paisagem | APROVADO nos casos executados | evidencias/paisagem.log |
| regressoes | APROVADO nos casos executados | evidencias/regressoes.log |
| benchmark | Executada, resultado local abaixo de 60 FPS | evidencias/benchmark.log |

As evidências ficam em docs/reconstrucao-6. O catálogo GLB foi importado no Blender com 40 malhas, UVs e coordenadas finitas. O pacote inclui 13 imagens de materiais, com 11 utilizadas pelas malhas exportadas. A abertura offline e a integridade do ZIP possuem relatórios próprios. A comparação adicional de cinco personagens, de frente e de costas, preserva os hashes das duas builds em evidencias/personagens-comparacao/capturas.json. A cena desse ensaio isola os personagens para inspecionar o componente, sem alterar o jogo publicado.

## Dez revisões

| Revisão | Conferência realizada |
|---|---|
| Arquitetura | Sintaxe, ordem dos módulos, build autocontida e diff |
| Recursos | 1.664 poses dos protagonistas, 1.480 quadros da fauna e bordas de 5.984 quadros de elenco |
| Cenários | 28 casas, portas, circulação e 140 percursos comparados |
| Câmera | Inversa da projeção, terreno, água, pontes e seleção |
| Iluminação | Capturas reais e recepção de sombras pelos sprites |
| Personagens | Identidades, pés, empunhaduras e visualização dos trajes |
| Interface | HUD, mapa, missões, inspeção, teclado e viewports |
| Desempenho | 12 amostras medidas por software, abaixo de 60 FPS |
| Funcionalidades | 19 suítes originais, migração e testes específicos de navegação |
| Fidelidade | Comparações com a versão anterior e referências. Equivalência ambiental profunda REPROVADA nas três vistas gerais |

## Falhas encontradas e corrigidas

O teste de colisão reproduziu travessia de uma porta por NPC, inimigo e Agnes em deslocamentos longos. A correção verifica o segmento completo. A verificação do atlas encontrou um joelho do golem abaixo do apoio na pose de queda. A interpolação da articulação foi corrigida e o atlas regenerado.

A inspeção inicialmente não participava do bloqueio de modais e podia reter uma tecla de movimento. Os diálogos nativos bloqueiam a simulação, e a abertura limpa a entrada e a velocidade acumulada.

A rotina de Mestre Elias não concluía a ida e atravessava água na volta. O planejador utiliza as pontes. O trabalho histórico de Jonas fica dentro do lago. A navegação o conduz à margem, mantendo os dados originais. Nove casos aquáticos cobrem pontes, cristal, quadro longo e recuperação gradual.

Os resultados intermediários foram preservados separadamente. Os testes de aceitação desta build passaram nos casos executados. A aceitação artística, a associação completa da matriz e a meta em GPU física continuam pendentes.

## Instruções para o tester

1. Abra o link privado com a mesma conta do ChatGPT, ou extraia o ZIP e abra o HTML no Chrome ou Edge.
2. Selecione Björn, Agnes e a dupla. Use WASD ou setas, E para interagir, M para o mapa, I para o inventário e Esc para os menus.
3. Abra a inspeção de trajes. Confira direções, roupas, emblema, equipamentos, animação e fechamento da janela após segurar uma tecla.
4. Rastreie uma missão no mapa. Observe a indicação do próximo NPC, o marcador na borda do minimapa e a atualização após diálogo.
5. Confira portas, quinas, esquivas, companheiros e animais. Visite as três pontes, a nascente, a foz e as bordas montanhosas.
6. Importe uma cópia da partida para conferir progresso, inventário, equipamentos, talentos e missões.
7. Experimente os quatro presets. O parâmetro diagnostico no endereço habilita o painel técnico para observar o desempenho no seu computador.

Para reproduzir a validação funcional do código, use npm run build e npm run test:release. A medição completa está em npm run bench:studio.
