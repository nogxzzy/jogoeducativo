# Chronos · Relatório do remaster 2.5D

## Auditoria da versão inicial

A referência é o commit `4a7b44e`, que já inclui o guia para a Pedra da Cheia e as mudanças dos Ecos de Chronos. O motor usava Canvas 2D, terreno em blocos raster, câmera elevada pelo desenho e uma fila de desenhistas ordenada por `z`. A simulação já tinha um mapa contínuo, colisões, edifícios com portas, rotas, animações de sprites e um ciclo de tempo e clima. Esses sistemas formam a base da versão atual.

| Prioridade | Diagnóstico |
| --- | --- |
| Crítica | O cenário plano não oferecia geometria 3D nem um buffer de profundidade para ocultar corretamente os sprites nas construções e árvores. |
| Alta | Silhuetas, materiais, reflexos e sombras tinham representação raster dependente de cada objeto. A evolução exigia uma malha, um material e projeção comuns. |
| Média | Os efeitos gráficos compartilhavam o orçamento com a simulação. A resolução interna e os presets existiam, com poucas métricas ligadas à renderização. |
| Baixa | Os painéis usavam estilos de várias edições. A tela inicial, barras e molduras precisavam de uma linguagem comum. |

## Direção artística

A praça combina reboco linho, tijolo queimado, madeira de carvalho e ferragens em bronze. O cais usa jade, caramelo e água verde-azulada. O Bosque Ancestral combina verde úmido, musgo e cinza esverdeado, com âmbar nos detalhes e lilás nos cristais. O norte nevado usa ardósia e azul-claro. À noite, a luz azul separa-se das lanternas âmbar. Na interface, o verde profundo `#142624`, o dourado `#e5bf7a` e o texto marfim `#f0e4ca` ligam HUD, menu e janelas.

O desenho usa as coordenadas originais de portas, ruas, árvores e pontos de interação. A praça tem o poço e um mosaico de alvenaria como referências. A floresta tem o arco e as formações de musgo. O cais destaca a roda, as embarcações e as lanternas. Os jogos citados no briefing orientam o contraste entre sprites 2D e cenários 3D. Os modelos e materiais novos são próprios de Chronos.

| Cena | Visual Fidelity | Remaster 2.5D |
| --- | --- | --- |
| Praça | ![Praça antes](capturas/antes/vila.png) | ![Praça depois](capturas/depois/vila.png) |
| Bosque | ![Bosque antes](capturas/antes/bosque.png) | ![Bosque depois](capturas/depois/bosque.png) |

[Galeria com dez pares](comparacao.html) · [Capa com captura do Bosque Ancestral](capa.html)

## Entregas por etapa

| Etapa | Status | Implementação e resultado |
| --- | --- | --- |
| 1. Auditoria | Testada | Leitura do jogo, renderizadores, atlas, controles, salvamento, histórico e medições anteriores. A comparação usa o HTML anterior executável. |
| 2. Direção de arte | Implementada | Paleta por ambiente, materiais de arquitetura, escala, iluminação e sistema visual dos menus. |
| 3. Renderização | Testada | Cenário WebGL 2 com malhas, sombreamento em espaço linear, conversão de cor, câmera ortográfica elevada e girada, relevo, sombras por mapa de profundidade e profundidade real. Canvas 2D é a alternativa de compatibilidade. |
| 4. Recursos 3D | Testada | Casa de Aldric, mercado, forja, torre, biblioteca, armazém, pontes, barcos, roda, poço, bancos, adereços, árvores, rochas e vegetação. A biblioteca GLB exporta 18 modelos das mesmas funções usadas no jogo. |
| 5. Personagens | Parcial | Björn em quatro direções com cabelo e armadura refinados. Os sprites, retratos e a máquina de estados existentes continuam em uso. A reformulação integral de NPCs e criaturas e os quadros exclusivos em oito direções estão pendentes. |
| 6. Vilarejo | Testada | Edifícios com silhuetas e telhados distintos, janela com emissivo, interiores abertos, poço, mercado, mosaico, canal, cais e embarcações. |
| 7. Bosque | Testada | Arco, rocha com musgo, cristais, árvore que observa, samambaias, fungos, clareiras, copas diferenciadas e bruma. |
| 8. Atmosfera e efeitos | Implementada | Sombreamento por horário, luzes quentes, vento no vértice, partículas de pólen e forja, roda giratória, água animada e reflexos geométricos com máscara. O combate mantém o tempo de impacto e ganha arcos e partículas discretos. |
| 9. Interface | Parcial | Menu, barras, mapa, janelas, inventário, pausa, diálogo e carregamento recebem o tratamento visual no jogo. O Figma contém 11 estudos editáveis e três componentes reutilizáveis. O layout de cada janela conserva seus controles existentes. |
| 10. Otimização | Testada | Instalação sem biblioteca gráfica externa, culling de quadros e objetos, atlas por quadro, buffers de geometria em cache com limite, níveis de detalhe e resolução adaptativa. |
| 11. Testes | Testada | Suíte de regressão do jogo, fluxo em WebGL, rota, teclado, toque emulado, seleção gráfica, fotografia e recuperação de contexto. |
| 12. Polimento | Parcial | Comparação em nove cenas e testes em Chromium. A manutenção de 60 FPS em GPU física requer medição no equipamento do tester. |

## Arquivos

- `src/remaster-models.js` contém modelagem, paletas e altura visual.
- `src/remaster-shaders.js` e `src/remaster-renderer.js` implementam os passes de terreno, água, sombras, reflexos, objetos e sprites. `src/remaster-materials.js` produz 13 camadas de material de 128 × 128 com mipmaps.
- `src/remaster-effects.js`, `src/render.js` e `src/infinity-exploration.js` integram efeitos, controles espaciais e exportação de fotografia.
- `src/settings.js`, `src/combat-budget.js` e `src/evolution-diagnostics.js` expõem os ajustes e medidas.
- `src/zzzzzzzzz-remaster.css` aplica a linguagem dos painéis. [Figma editável](https://www.figma.com/design/hsGyiRhARmbmxnZS6re8es?node-id=1-10)
- `art/` guarda o sprite de Björn e a biblioteca de 18 modelos. O manifesto registra origens e formatos. [Manifesto](ativos.tsv)
- `tools/export-remaster-models.cjs` exporta os modelos. `tests/remaster-25d.cjs` registra a comparação e verifica o renderizador.

## Validação e desempenho

Passaram `npm run build`, as 19 suítes de `npm test` e a suíte `npm run test:remaster`. A suíte WebGL alterna o cenário clássico, automático e forçado. Também verifica a projeção do clique, a rota, o fechamento de uma investigação, os presets, o toque em tela de 390 px, a fotografia com cenário e sprites e a recuperação após perda de contexto. O HTML extraído do ZIP abriu em Chromium com a rede desativada, calculou a primeira rota e iniciou o WebGL com código de erro zero. O Blender 4.3.2 abriu o GLB com 18 modelos e 10.649 triângulos.

As amostras de cena foram obtidas num Chromium headless em Linux com janela de 1.280 × 800 e WebGL em SwiftShader. Na praça, no cais e no bosque, o quadro Ultra usou 820 × 513 pixels internos e enviou 38.107, 26.725 e 41.717 triângulos em 85, 83 e 60 chamadas, respectivamente. O cais mostrou dez chamadas de reflexo no quadro amostrado. O mapa de sombra de 1.024 × 1.024 é reutilizado entre atualizações, portanto as chamadas de sombra variam por quadro.

As amostras curtas de cadência do navegador virtual oscilaram e algumas janelas não registraram quadros. Na última coleta, a janela de Ultra registrou 3 quadros em 2,76 s e a de qualidade adaptativa forçada registrou 26 quadros em 2,76 s. A cadência de exploração depende de GPU e navegador físicos. O ensaio de submissão com finalização da fila WebGL obteve medianas de 1,40 ms no Baixo, 1,05 ms no adaptativo e 1,00 ms no Ultra na praça parada. Essa medição termina antes da composição e da apresentação do navegador. Ela não mede a taxa de quadros percebida.

A seleção de cenário **Automático** ativa o Canvas 2D quando detecta renderização por software ou falta de WebGL. **Remaster 2.5D** permite testar WebGL inclusive por software. Em GPU compatível, a qualidade **Automático adaptativo** reduz a resolução e os efeitos secundários sob carga. O limite de 60 FPS é uma meta para GPU física a confirmar. O heap JS na amostra final foi de 12,11 MiB. Memória total e VRAM não foram medidas.

[Dados do Canvas anterior](capturas/antes/medicoes.json) · [Dados de cenas e verificações WebGL](capturas/depois/medicoes.json) · [Finalização de desenho](capturas/quadro-finalizado.json)

Para repetir o ensaio de submissão após o build, execute `node tools/medir-remaster.cjs`. As capturas foram feitas pelo jogo em Chromium. A prévia em aba compartilhada do Sites ficou indisponível por falha no relay da porta.

## Integrações

- **GitHub** recebeu os commits de implementação, compatibilidade e evidências na branch do remaster.
- **Figma** entregou 11 vistas e três componentes reutilizáveis. Os estudos são editáveis. [Interface](https://www.figma.com/design/hsGyiRhARmbmxnZS6re8es?node-id=1-10)
- **Adobe** recebeu as duas capturas reais da praça para comparação.
- **fal** consultou o catálogo com orçamento zero, sem confirmar uma geração GLB dentro desse orçamento. Os modelos foram produzidos no código do projeto e exportados localmente.
- **Canva** teve a importação do material bloqueada pela revisão automática por incluir uma captura privada do jogo. A capa está disponível com a galeria do GitHub. Uma transferência da captura para o Canva exige autorização explícita.
- **Google Drive** recebeu a pasta da biblioteca. A revisão automática bloqueou a transferência do manifesto devido à procedência dos recursos privados do repositório. O manifesto e os modelos estão disponíveis na branch. Uma cópia para o Drive exige autorização explícita para os arquivos e o destino.

## Técnicas e limites

O shader usa materiais procedurais para pedra, pavimento, metal, madeira, telha, reboco, tecido, folhagem e água. Os valores de rugosidade controlam o brilho. A superfície recebe sombras com filtragem na amostra de profundidade. As copas podem abrir uma região de visibilidade temporária quando passam na frente do herói. O shader da água anima as ondulações e o preset Ultra permite reflexos espelhados mascarados pela superfície. Os reflexos são estilizados. O projeto não inclui mapas PBR fotográficos, SSAO, GTAO, IBL ou uma reformulação completa dos atlas de todas as criaturas.

As 11 regiões são acessíveis com o novo renderizador. A produção detalhada se concentrou no vilarejo, no cais e no bosque. Certos ícones interativos e adereços antigos ainda são sprites. O GLB guarda malhas, normais, cores de vértice e materiais de intercâmbio. O jogo usa as mesmas funções de modelagem e seus shaders em tempo real, sem carregar o arquivo GLB durante a partida.

## Teste manual

1. Extraia `dist/Chronos-Remaster-25D.zip` e abra **Chronos Remaster 2.5D.html** no Chrome ou Edge. Se quiser trazer uma partida do site, use a importação de save da tela de pausa.
2. Selecione **Björn** ou **Björn e Agnes**. Na praça, aproxime-se do poço, contorne uma árvore e atravesse a porta de uma casa. Verifique a oclusão à frente da câmera e o interior.
3. Marque a rota da Pedra da Cheia. Observe a roda e as barcas do cais e percorra a ponte em direção ao bosque. Os atalhos principais são **WASD**, **E**, **M** e **Esc**.
4. Na pausa, abra **Gráficos**. Em **Cenário**, escolha **Remaster 2.5D** para testar o WebGL ou **Pixel art clássica** para usar Canvas 2D. Em **Qualidade**, alterne **Baixo**, **Médio**, **Alto**, **Ultra cinematográfico** e **Automático adaptativo**.
5. Use **Códice › Fotografias** para registrar a cena sem HUD. Acrescente `?diagnostico` ao endereço do HTML para visualizar FPS do jogo, tempo entre quadros, resolução e contagens do renderizador.
6. No relatório de um teste, registre o navegador, resolução, preset e FPS observado na praça, no cais e no bosque. A próxima etapa de produção é revisar essas medições em GPU física e expandir as animações dos sprites em oito direções.
