# Testes e revisões

Esta entrega é um checkpoint executável da reconstrução. A aceitação artística integral continua em teste.

| Verificação | Estado e evidência |
|---|---|
| Build autocontida | Aprovada por python3 build.py |
| Sintaxe dos geradores Python e diff | Aprovada por AST e git diff --check |
| Regressões dos sistemas originais | Aprovadas, 19 suítes com código de saída 0, log em docs/reconstrucao/evidencias/regressoes-final.log |
| Geometria e circulação | Aprovadas em test:studio, com 20 casas e cinco lotes adicionais acessíveis |
| Câmera e seleção | Aprovadas em test:studio-aim, 4.284 pontos e erro inferior a um pixel |
| Redimensionamento e tela cheia | Aprovados em dez tamanhos de viewport por test:studio |
| Renderizador e comportamento WebGL | test:remaster concluído com código 0 |
| Floresta nos quatro presets | Aprovada por tests/reconstrucao-regression.cjs, sem fallback ou erro WebGL |
| Menu e atalhos recolhíveis | Aprovados pelo teste de cliques e visibilidade |
| Capturas finais | 19 vistas com WebGL ativo e glError 0, hash da build em capturas.json |
| Arquivo GLB | Aprovado por importação Blender 4.3.2, 23 malhas com UV e coordenadas finitas |
| Jogo offline real | Aprovado via file URL, aventura iniciada, zero solicitações HTTP e zero erros de página |
| Integridade do ZIP | Aprovada por ZipFile.testzip |
| Equivalência gráfica | Em teste, com avaliação artística explícita em VISUAL_COMPARISON.md |
| 60–90 FPS | Bloqueado para hardware de referência desconhecido. Consulte PERFORMANCE_REPORT.md |

O teste inicial da floresta reprovou a versão intermediária por estouro de pilha na montagem da vegetação.
Após substituir a expansão de argumentos por concatenação, o teste passou nos quatro presets e as 19 capturas permaneceram em WebGL.
Uma colisão de nomes locais no diagnóstico de geometria foi detectada na integração e corrigida antes das verificações aprovadas.
A matriz rastreia as pendências de cada requisito.

## Dez revisões

| Revisão | Execução e resultado |
|---|---|
| 01 Arquitetura | Conferidos ordem dos módulos, build, chamadas de projeção e exportação. Build aprovada. |
| 02 Assets | Conferidos atlas, silhuetas e GLB. Blender importou as 23 malhas com UV. |
| 03 Cenários | Verificados pisos, portas, paredes e rotas das 20 casas. Densidade arquitetônica adicional permanece pendente. |
| 04 Câmera | Verificados eixos, transformações de malhas, sprites, efeitos e inversa de seleção. Teste de 4.284 pontos aprovado. |
| 05 Iluminação | Examinadas capturas de dia, floresta e regiões noturnas. Sombras e atmosfera ainda requerem polimento artístico. |
| 06 Personagens | Preservados protagonistas e identidades. Geradas 130 silhuetas distintas. Harmonização de acabamento ainda aberta. |
| 07 Interface | Compactados HUD e minimapa. Testados botões de expansão, toque, viewport e tela cheia. |
| 08 Desempenho | Perfil local com SwiftShader. Resultado não valida a meta em hardware físico. |
| 09 Funcionalidades | Suíte original de 19 arquivos aprovada na build final. |
| 10 Fidelidade | Comparadas praça, vila e floresta às nove referências. Aceitação artística integral permanece EM TESTE. |

## Instruções para o tester

1. Extraia dist/Chronos-Remaster-25D.zip e abra o HTML no Chrome ou Edge.
2. Selecione Björn, Agnes e depois a dupla para conferir os três modos.
3. Use WASD ou setas, E para interagir, M para mapa e Esc para pausar. Os atalhos originais continuam disponíveis.
4. Expanda o nome do herói para detalhes, Menu para navegação e Atalhos para itens e combate.
5. Percorra praça, comércio, residências, floresta e entradas de casas. Confira a visão dos protagonistas atrás de vegetação e fachadas.
6. Importe uma cópia de sua partida e confira inventário, equipamentos, talentos, códice, companheiros e missões.
7. Em Configurações, compare Baixo, Médio, Alto e Ultra. Use ?diagnostico para exibir métricas e ?geometria para examinar alinhamentos.
8. Compare as imagens pela galeria docs/reconstrucao/comparacao.html e registre região, preset, navegador e resolução ao reportar uma falha.

Os arquivos históricos de docs/ultimate-studio-2 correspondem à versão anterior. Os resultados desta revisão estão em docs/reconstrucao.
