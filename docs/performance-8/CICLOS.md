# Revisões em doze frentes

Cada linha identifica a revisão executada, seu resultado e seus limites. As frentes não são doze aprovações de FPS nem doze revisores humanos. Resultados de execução e hashes estão em evidencias/resultados.json. Medições e aceites pendentes permanecem visíveis.

| Ciclo | Revisão e evidência | Resultado |
|---|---|---|
| 1 · Auditoria | Continuidade de a98e3ee, AGENTS/PROGRESS/REQUIREMENTS, protocolo 8 lido integralmente, motor e dependências. | Projeto preservado na branch de desempenho. |
| 2 · Gargalos | Perfil síncrono e consultas assíncronas por passagem, três posições. evidencias/perfil-inicial.json e passagens-iniciais.json. | Rasterização de sólidos domina o tempo observado no SwiftShader; CPU de submissão não equivale ao frame total. |
| 3 · CPU | Causa: concatenação e arrays das sombras de contato a cada quadro. Cache estático, círculo pré-calculado e armazenamento reutilizável. | Zero pixels diferentes, GL sem erro e nenhuma realocação em regime estável nos três ensaios. Microtempos variam; não equivalem a ganho global de FPS. |
| 4 · GPU | Buffers persistentes de sprites/contato; experimento de pré-passagem de profundidade. | Pré-passagem rejeitada por ganho inconclusivo no A/B; buffers reutilizáveis mantidos. Nenhuma aprovação física de 120 FPS. |
| 5 · Shaders | Revisão de vento, recorte, materiais, sombras, água e reflexão; fragment shader simplificado no laboratório. | Shaders finais preservados. Experimento não adotado; não há alegação de redução de custo de shader comprovada. |
| 6 · Geometria | Indexação, lotes e culling anteriores reexercitados; transformação comum preservada. | Sem novo instancing massivo nem remoção de geometria para fabricar ganho. |
| 7 · Texturas e sprites | Hashes de 11 recursos, vetor IFPI, atlas e upload/billboard tests; armazenamento do VBO de sprites reutilizado. | Arte-mestre preservada; sem compressão destrutiva ou redução nova de resolução. |
| 8 · Entidades | Auditoria do escalonamento espacial/distante já existente em residents.js; regressões de fauna/poses/população. | Sistema anterior preservado. Não houve redesenho ou reescrita de todas as IAs. |
| 9 · Física | Simulação fixa e agendador exercitados em oito limites; movimento efetivo em sete taxas; colisões e rio. | Aprovação limitada aos ensaios executados. Nenhuma colisão foi desativada. |
| 10 · Benchmark/estresse | Percurso integrado de 12 vistas e medições técnicas sequenciais por perfil, GC/heap e passagens de regiões. | Métricas reais no JSON; alvo de 120 FPS depende de resultado físico e não é inferido do seletor. |
| 11 · Visual/regressões | Capturas do motor, comparação dos buffers e testes completos. | Sem alegação de nova remasterização artística. Arquivos originais preservados; arte anterior ainda tem pendências. |
| 12 · Residual/aceite | Falhas de fixtures investigadas: timestamp do save, detalhes Gráficos recolhidos e estado de textura nos microtestes. | Fixtures corrigidas sem mudar indevidamente o jogo. Contagem de atores sem billboards, estado acessível do botão e condições iniciais do benchmark foram corrigidos e revalidados na candidata final. Aceite definitivo de performance segue pendente de hardware compatível. |

Falhas históricas das fixtures e o experimento rejeitado ficam em evidencias e laboratorio. O patch experimental foi produzido sobre a base a98e3ee para reconstruir o estudo; as fontes e o HTML do estudo depois da inclusão do painel não são a mesma revisão exata usada no primeiro A/B. Não confundir seus hashes. Nenhum dado sintético dos testes de métricas/agendador é apresentado como FPS real do jogo.
