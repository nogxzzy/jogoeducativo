# Chronos — Crônicas do Vale
## Ultimate Studio Edition 2.0 · candidata para teste

O pacote inclui o RPG jogável offline, uma biblioteca GLB de autoria e evidências da versão. A referência de implementação é o remaster anterior, commit `5183d086e41e96184a54fd975888528cbcdade2b`. O repositório original tem visibilidade pública, conforme a consulta ao GitHub. A versão nova está versionada localmente em `remaster/ultimate-studio-2`, com a build em `d693842`. [Arquivos alterados no código](evidencias/arquivos-alterados.txt)

- [ZIP jogável](../../dist/Chronos-Remaster-25D.zip)
- [Matriz de rastreabilidade em Excel](requisitos.xlsx) · [TSV](requisitos.tsv) · [totais](totais.json)
- [Galeria de comparações](comparacao.html) · [capturas](capturas/) · [evidências](evidencias/)
- [Biblioteca GLB](../../art/remaster-modelos.glb) · [manifesto de recursos](manifesto.tsv) · [registro das 17 integrações](plugins.tsv)

## O que mudou no jogo

- A câmera ortográfica usa uma base de 55° compartilhada pela geometria 3D, sprites e entrada. O fator que alongava o plano vertical foi removido. O redimensionamento preserva a proporção e a seleção do terreno considera pisos, água e píeres.
- As fundações calculam a altura do terreno sob a construção. Pisos e soleiras coincidem com a entrada. As casas mantêm o eixo vertical, com gabletes, degraus, vigas, telhas e janelas alinhados.
- O mapa passou de 15 para 20 construções. Foram integrados o Ateliê dos Vidreiros, a Casa da Jardineira, a Oficina do Entalhador, o Pouso da Guarda e o Abrigo do Bosque. As cinco entradas têm rota, colisão e abertura. O nome dos lugares descreve os lotes novos. A história e o elenco continuam os do jogo.
- A praça ganhou fonte baixa no ponto do poço, marchetaria apoiada no terreno e pedras com juntas. A floresta ganhou água rasa com margem irregular, contraste entre copas e trilha, névoa fria e feixes quentes. A água rasa usa a regra já existente de deslocamento na água.
- O recorte dependente da profundidade abre espaço na copa ou parede em frente de Björn, Agnes e do NPC em foco. Os billboards ordenam pela profundidade, e as sombras de contato usam a altura do chão. Avisos de combate e projéteis recebem o mesmo deslocamento de altura nos dois modos gráficos.
- O renderizador agrupa árvores e terreno por setor, descarta setores fora do campo, reaproveita buffers e limita a área enviada do atlas de sprites. A simulação usa passos de 1/60 s e limita a recuperação de tempo após atrasos.

## Dez revisões executadas

| Revisão | Verificação e resultado |
|---|---|
| 01 · Arquitetura | Conferência da base 5183d08, módulos do HTML, fontes de jogos e build reproduzível. Motor WebGL 2 nativo e alternativa Canvas. |
| 02 · Funcionalidade | Suítes existentes e testes dos cinco lotes. Foram exercitados controles, rotas, moradores, missões, combate, inventário, salvamento e reentrada. |
| 03 · Gráficos | Comparação das nove imagens obrigatórias com capturas reais. A floresta recebeu uma segunda passagem de luz e cor. A rubrica registra as diferenças artísticas restantes. |
| 04 · Geometria | Relatório de 20 casas com teste de base, piso, eixo vertical e portas. Referências adicionais de grade, eixos, pivôs e colisores no modo de diagnóstico. |
| 05 · Câmera | Projeção inversa, cinco resoluções em DPR 1 e 2, tela cheia e interior. A resolução interna física varia segundo o preset e o limite do renderizador. |
| 06 · Desempenho | Contagem de geometrias nos mesmos centros de câmera, quatro presets e cronômetro de quadros realmente desenhados. SwiftShader executa por CPU. A meta de hardware permanece aberta. |
| 07 · Recursos | O Blender 4.3.2 importou 23 malhas e 16.566 triângulos. O manifesto registra escala, material e origem. O jogo gera a geometria em tempo de execução e a versão GLB fica disponível para autoria. |
| 08 · Interfaces | HUD, configurações, diálogos, minimapa, toque e modo de foto exercitados. As telas foram preservadas a partir do remaster anterior. |
| 09 · Regressões | Revisão independente reproduziu regressões de posicionamento e apontou diferenças de altura. As correções estão no código e os testes repetidos estão anexados. |
| 10 · Aceitação | Revisão linha a linha da matriz M01–M19 e P01–P16. Os portões de equivalência visual, cobertura integral de mapas e desempenho no computador do tester seguem abertos. |

## Comparação visual

Os enquadramentos usam os mesmos centros, hora e clima no par antes/depois. O campo visível mudou com a correção da projeção. As imagens do DOCX permanecem no arquivo original. A [galeria](comparacao.html) carrega os três originais e os seis recortes localmente e mostra as duas capturas do jogo ao lado.

A escala abaixo vem do documento. 0 indica ausência, 1 protótipo, 2 aceitável, 3 próximo da referência e 4 equivalência aprovada pelo tester. Estas são notas da revisão local. O valor 4 depende do teste humano.

| Vista | Composição | Arquitetura | Densidade | Materiais | Luz | Profundidade | Sprites | Sombras e oclusão | Legibilidade |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Floresta | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 3 |
| Vilarejo | 2 | 3 | 2 | 2 | 2 | 2 | 2 | 2 | 3 |
| Praça | 3 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 3 |

- **Floresta e recortes A/B.** A água entra na composição e a trilha recebe luz mais quente. As copas ainda têm menos detalhamento e o fundo menos profundidade que a referência. O recorte da copa deixa Björn e Agnes mais legíveis.
- **Vilarejo e recortes C/D.** As cinco famílias têm mais variação de silhueta e as fachadas acompanham pisos, janelas e telhados. O pavimento novo e as ruas preservam circulação. A densidade de jardins, cercas e adereços de entrada ainda pede outra passagem.
- **Praça e recortes E/F.** A fonte libera visão no centro e o piso ganhou juntas e anéis apoiados. A pedra tem menos microdetalhe, os canteiros são menores e a iluminação e o povoamento ficam aquém da referência.
- A perspectiva mais elevada e a escala dos sprites foram mantidas para conservar a leitura de Chronos. A escolha foi feita na implementação. Compare as silhuetas e a visibilidade da rota no seu monitor.

## Bugs reproduzidos e correções

| Sintoma | Causa | Evidência ou verificação |
|---|---|---|
| Aparência de alongamento da cena | A projeção anterior combinava os eixos com fator vertical não normalizado | Base de projeção unitária e eixo Y sem deslocamento horizontal em [qa.json](evidencias/qa.json) |
| Soleira visual desligada do piso e possíveis folgas na fundação | Uma altura no centro definia a construção inteira e os níveis da fundação eram separados do piso | Alturas amostradas no terreno triangulado para 20 lotes |
| Partida antiga reaparecia na praça quando salva na futura soleira do abrigo | A nova colisão acionava o fallback global de save | Desvio observado de 98,19 u na reprodução inicial, seguido por recuperação local. O teste novo carrega saves nas cinco soleiras |
| Rotina de Mestre Elias perdia o ponto noturno em um lote da oficina | O primeiro lote interferia com o ponto anterior | Oficina deslocada e posição original (12, 68) conferida livre |
| Clique podia alternar entre alturas na entrada, margem ou píer | Iteração por ponto fixo em superfície descontínua | A correção seleciona a superfície com menor erro visível. O maior desvio medido foi 0,026 px em 4.284 amostras. [Grade de teste](evidencias/mira.json) |
| Plantas e anel da praça pareciam flutuar | A malha era gerada em altura analítica ou constante, diferente das faces do terreno | Bases de plantas calculadas por vértice, anel no terreno triangulado |
| Avisos de combate ficavam abaixo do alvo em terreno alto | Os efeitos usavam coordenadas do plano de altura zero | Os centros aplicam a altura local antes do encurtamento do plano |
| Checagem de borda falhou no modo clássico durante a alteração de projeção | A nova largura lógica fracionária era arredondada no limite da câmera | Teste de fronteira e presets voltou a passar na suíte `omega-play` |

## Testes e desempenho

As 19 suítes de regressão passaram. Também passaram a suíte de WebGL, a verificação de 20 casas e cinco rotas, a migração de cinco partidas de teste, 10 combinações de viewport e DPR, tela cheia, o ZIP offline e a galeria com nove referências. O Chromium registrou zero solicitações HTTP no teste offline. Uma rodada intermediária reprovou ao testar o limite da câmera clássica. Rodadas intermediárias de captura também tiveram timeout no Chromium. A correção do limite e a captura em sessão própria foram revalidadas. [Logs e dados de teste](evidencias/)

O ambiente de medição usa Linux, AMD EPYC 9V74, 2 CPUs disponíveis ao processo, 9,73 GiB de RAM reportados pelo sistema e Chromium Headless 151.0.7922.34. O dispositivo gráfico é ANGLE SwiftShader, com renderização por software. A rota controlada passa por centro, cais, bosque e bairro residencial em 1280 × 720 CSS e DPR 1, com horário e tempo conhecidos. Os tamanhos internos e as transições são gravados por preset. Algumas execuções coincidiram com testes e capturas neste ambiente. As métricas servem como diagnóstico de software. A frequência física de uma tela e a GPU do tester seguem sem identificação.

O preset Baixo usa o limite original de 30 FPS. Para testar 90 Hz, use Ultra ou selecione **Limite de quadros → Sem limite** nas configurações gráficas.
- `averageFps` é a contagem de frames do jogo dividida pelo tempo real do teste. O 1% low é o inverso da média dos intervalos mais lentos. `cpuP95` mede submissão, enquanto `gpuP95` relata o cronômetro WebGL do dispositivo disponível. No SwiftShader o cronômetro também se refere ao dispositivo de software.
- Os relatórios registram transições separadamente. O P95 de 60 FPS equivale a 16,67 ms. O de 90 FPS equivale a 11,11 ms. Os ensaios em software ficaram aquém dessas metas e nenhum resultado certifica o desempenho em hardware físico.
- O comparativo de desenho mantém os centros da versão anterior. O novo campo visível abrange mais terreno e apresenta as casas e o lago novos. Confira chamadas e triângulos por cena antes de atribuir diferenças ao agrupamento.

Em 12 passagens de 60 s de uma iteração anterior, as medianas por preset foram as seguintes. O último snapshot é medido separadamente.

| Preset | FPS médio, mediana | 1% low, mediana | P95 mediano | P99 mediano |
|---|---:|---:|---:|---:|
| Baixo | 1,72 | 0,49 | 1.260 ms | 1.627 ms |
| Médio | 0,88 | 0,28 | 2.102 ms | 3.527 ms |
| Alto | 1,13 | 0,33 | 1.550 ms | 2.998 ms |
| Ultra | 0,97 | 0,52 | 1.923 ms | 2.001 ms |

[Medições estáveis e de transição em JSON](evidencias/benchmark-software.json) · [Planilha de métricas](benchmark.tsv)

Na candidata `48ef8a6`, uma passagem de 15 s em cada preset registrou 1,73 FPS no Baixo, 0,87 no Médio, 1,13 no Alto e 0,87 no Ultra. Essas amostras curtas complementam as doze passagens anteriores. [Dados da candidata](evidencias/benchmark-candidata.json)

Na build distribuída, identificada pelo SHA-256 do HTML, as passagens de 15 s renderizaram **3,67 FPS no Baixo, 1,93 no Médio, 1,67 no Alto e 2,60 no Ultra**, com P95 de 479, 1.138, 1.705 e 805 ms, respectivamente. O ensaio mediu o renderizador forçado em software. [Dados da build distribuída](evidencias/benchmark-final.json)

No comparativo de geometria, as chamadas passaram de 60 para 68 no bosque, de 83 para 84 no cais e de 85 para 92 na vila. Na caverna, passaram de 24 para 19. A cobertura visível mudou e a nova cena tem mais geometria em alguns pontos. A queda de custo global ainda precisa ser demonstrada na GPU de referência. [Contagens anteriores](evidencias/webgl-antes.json) · [Contagens da candidata](evidencias/webgl.json)

## Como testar no seu computador

1. Extraia o [ZIP jogável](../../dist/Chronos-Remaster-25D.zip) e abra **Chronos Remaster 2.5D.html** no Chrome ou Edge. Se for usar uma partida antiga, importe o arquivo de backup pela opção de importação da tela inicial.
2. Em **Esc → Gráficos**, escolha **Cenário → Remaster 2.5D** e comece em **Alto**. O modo **Automático** pode escolher Canvas em máquinas que executam WebGL por software.
3. Dê uma volta na praça, passe atrás de uma copa, entre e saia das casas novas e teste a rota do Bosque Ancestral. Use **WASD** ou as setas para andar, **E** para interagir e **M** para o mapa. Teste a visibilidade de Björn e Agnes perto de portas e durante o movimento.
4. Acrescente `?diagnostico` ao fim do endereço, com o mesmo HTML local, para ver FPS, resolução e chamadas de desenho. Para verificar as fundações, abra com `?geometria`. O segundo modo congela a simulação e mostra grade, eixos e colisores.
5. Para o teste de desempenho completo em uma máquina com Node e GPU, use `npm install`, `npx playwright install chromium`, `npm run build` e `STUDIO_GPU=native npm run bench:studio` no shell. No PowerShell, defina `$env:STUDIO_GPU = 'native'` e execute `npm run bench:studio`. O resultado fica em `test-results/studio-benchmark.json`. A rota automatizada mede renderização e travessia de cenas. Teste movimento e controles normalmente em uma rodada separada.

## Pendências de conformidade

A porcentagem da [matriz](requisitos.xlsx) divide apenas os **validados** pelos **aplicáveis** e inclui bloqueios no denominador. Os itens marcados não aplicáveis são condições de integração ou técnicas dependentes de ganho e permissão. Os IDs seguem seção e ordem em cada fonte. Requisitos repetidos nos dois protocolos mantêm registros próprios para rastreabilidade.

Dos 371 itens da matriz, 361 são aplicáveis. Foram validados 242, o que equivale a **67,04%**. Outros 22 estão implementados e aguardam validação, 62 estão em implementação, 4 em teste, 8 pendentes e 23 bloqueados. Dez itens são não aplicáveis. O total implementado, incluindo os validados, é 264.

Os registros detalhados, inclusive os não aplicáveis, estão em [totais.json](totais.json). A leitura do relatório deve considerar os estados por requisito, pois um elemento desenhado e integrado ainda pode aguardar teste de cobertura.

Restam o aceite visual, os testes na máquina do tester e as linhas específicas de acabamento por região e estação. Os principais itens de polimento são densidade de adereços e jardins, pavimento com escala e relevo mais próximos das referências, silhuetas de copa e luz de fundo. A validação integral de oclusão em movimento, UVs dos GLB de autoria, compressão, medição separada de GPU física e benchmark de duração completa da candidata também têm registros próprios.

Context7 foi usado para [projeção WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_model_view_projection) e [dimensionamento e desempenho WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices). O GitHub confirmou o repositório e o Superpowers orientou verificação e revisão independente. O histórico de Adobe, Figma, fal, restrições de transferência com Canva/Drive e os resultados de Replit e Vercel aparecem na [planilha de ferramentas](plugins.tsv). A build está disponível sem publicação e sem telemetria externa.
