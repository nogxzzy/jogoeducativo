# Chronos · edição 9 · recuperação do núcleo gráfico

Build SHA256 `04a6540f88f2096d8c179dc14a007def133ceb4ca8b2fbb525732ad2461c4a1e`. Branch lab/render-core-edicao9, base c86250e. A versão mantém Chronos e seus sistemas; não reinicia o projeto. Há ganho mensurável nos ensaios por software, sem aprovação de 120 FPS em hardware físico. A remasterização artística integral dos protocolos anteriores continua pendente.

## Resultado comparativo

| Métrica | Edição 8 | Edição 9 | Variação |
|---|---:|---:|---:|
| FPS médio, quadros/tempo | 2.00 | 3.19 | +59.7% |
| FPS mediano, inverso do frame mediano | 2.00 | 3.23 | +61.3% |
| 1% low, FPS | 0.74 | 1.29 | +74.1% |
| Frame time médio, ms | 500.97 | 312.61 | -37.6% |
| Frame time P95, ms | 955.70 | 580.10 | -39.3% |
| Frame time P99, ms | 1200.90 | 765.80 | -36.2% |
| Draw calls por quadro | 55.96 | 55.86 | -0.2% |
| Triângulos por quadro | 124505.65 | 124337.98 | -0.1% |
| CPU de submissão/instrumentação, ms | 15.91 | 8.30 | -47.8% |
| Timer do driver por software, ms | 435.51 | 266.73 | -38.8% |
| Heap JS médio, MiB | 80.94 | 92.89 | +14.8% |
| Heap JS observado, MiB | 77.63–87.45 | 92.89–92.89 | série, sem somar à VRAM |

Ganho agregado no A/B completo: **+59.7%**. Foram três passagens de 60 s por versão, em ordem contrabalanceada, com a mesma rota, preset, resolução e backend. Consulte PERFORMANCE_REPORT.md e os dados brutos, incluindo limites de interpretação. A faixa dos 21 percursos finais dos sete perfis foi 2.52–7.83 FPS. Nada disso aprova 120 FPS; o ambiente continua usando SwiftShader.

## Implementação efetiva

1. O shader monolítico foi preservado como fallback e passou a ter programas especializados por estado discreto: qualidade, sombras, água, clareira, reflexão, recorte, vento e presença de luzes locais. As fórmulas de materiais, iluminação, água, névoa e cor permanecem iguais.
2. O cache LRU mantém até 24 programas. Usa conclusão não bloqueante via KHR quando disponível. Este navegador não oferece a extensão: o primeiro uso é síncrono e reutilizado; esse custo não é escondido. O caminho assíncrono teve sinal de conclusão emulado em teste, sem alegar disponibilidade real da extensão. Falhas mantêm o programa original.
3. Uma consulta conservadora de sobreposição projetada evita aplicar o shader com recorte a grupos que não podem cobrir o jogador, companheiro ou NPC focado. Ela inclui margem para vento. Não remove árvores, casas, personagens ou polígonos. Nos A/B curtos da praça, os triângulos permaneceram iguais e as chamadas passaram de 13 para 10.
4. Uniforms comuns são reutilizados por programa e quadro. Reflexos, rotor e sombras de contato recebem o estado correto de seu programa; os passes continuam separados da simulação.
5. O caminho de erro de compilação agora descarta shaders e programas parciais. O teste de falha injetada reproduziu dois shaders criados e nenhum descartado; após correção, dois criados e dois descartados. O fallback e a expulsão de cache foram exercitados.
6. O benchmark guiado corrigiu a iluminação da vista noturna, que antes mudava o relógio com dt zero sem atualizar a luz. Todos os valores atmosféricos anteriores, inclusive transições, são restaurados ao terminar. O JSON informa aquecimento, duração solicitada, mediana e uso efetivo do cache. O schema permanece compatível, version 8/revision 9.

## Investigação e intervenções rejeitadas

Cena mínima no mesmo RemasterScene: aproximadamente 46 FPS, uma geometria simples, câmera e loop, sem simulação. Herda recursos já carregados e não é um ensaio de memória vazia. Cena completa congelada: aproximadamente 1,9 FPS; retirar sólidos apenas no laboratório: 6,5; retirar terreno: 2,3. Um shader de cor simples chegou a 8,5 FPS, com perda visual, e foi rejeitado.

Retirar isoladamente amostragem de sombras, textura, sRGB ou normal derivada não demonstrou benefício robusto. Ordenar por proximidade aumentou chamadas sem ganho. Não foram integrados. A especialização curta da praça passou de cerca de 1,99 para 2,58–2,63 FPS; o núcleo integrado de 1,97 para 2,81–2,82; a consulta de recorte de 2,78–2,82 para 3,34–3,36. São escopos congelados, distintos do A/B completo acima.

O perfil V8 de 20 s observou cerca de 19,56 s idle, TaskDuration 0,64 s e ScriptDuration 0,20 s. Isso não mede o trabalho do driver em outros processos. O custo dominante observado por software não era a IA em JavaScript. Não houve reescrita sem evidência de benefício da física, história, missões ou NPCs, nem migração indiscriminada de engine.

## Preservação e testes

Os 11 recursos do manifesto artístico mantêm os hashes, incluindo poses, atlas, arquitetura, botânica e vetor oficial IFPI. Nenhuma nova produção artística é alegada. Sete comparações do framebuffer tiveram **zero pixels divergentes**, incluindo reflexos, noite, inverno e perfil baixo. O sétimo caso cobre o limiar de luz 0,74: uma divergência de precisão JS/GLSL foi reproduzida e corrigida com classificação float32.

30 grupos terminaram com código zero, incluindo npm test, reconstrução, colisões, salvamento, studio, mira, visibilidade, restauração de contexto e benchmark integrado com download real de JSON. O código zero de um benchmark comprova execução, não aceite de FPS. A estabilidade exercitou 48 mudanças de região/preset, três submissões por caso, cache limitado e três amostras de heap após GC explícito. Isso não prova ausência absoluta de vazamentos.

O percurso integrado teve 266 intervalos e 4.46 FPS; simulação pausada. Não confundir com a rota técnica com simulação ativa. resultados.json e os logs identificam comandos, hashes e resultados.

## Limitações e portões abertos

Sem GPU física exposta; WebGPU não retornou adaptador. Quota de CPU equivalente a duas CPUs, afinidade de três threads e limite de memória do container de 8 GiB. O total virtual informado pelo sistema operacional é registrado separadamente. Meta de 120 FPS, 1% low próximo de 100 e P95 próximo de 8,33 ms não aprovados. Compilação paralela real e desempenho em GPU física aguardam teste no computador do usuário. O primeiro uso síncrono de variantes em navegadores sem KHR pode produzir picos; os dados de transição não foram omitidos.

Nem todos os 20 sistemas receberam benchmarks independentes; o isolamento priorizou os componentes dominantes e o perfil de CPU. Streaming amplo, novos LODs gerais, comparação executável com Three/Babylon/WebGPU e reconstrução completa de IA/física não foram implementados. Os recursos existentes de agrupamento, indexação, culling e navegação foram preservados e reexercitados. A fidelidade artística obrigatória dos protocolos anteriores continua sem aprovação global.

## Ferramentas e entrega

Uso real: Git/GitHub, Context7 (documentação WebGL/CDP/KHR), Superpowers (depuração, testes e verificação), Playwright/Chromium/CDP, Python e Matplotlib quando o gráfico for gerado. Sites hospeda a candidata privada apenas após confirmação da implantação. FAL, Adobe, Higgsfield, Figma, Canva, Replit, Vercel e PostHog não foram contabilizados como usados nesta etapa. Nenhum crédito pago, nova telemetria ou comunicação externa foi executado.

Arquivos principais: src/remaster-programs.js, src/remaster-shaders.js, src/remaster-renderer.js, src/local-benchmark.js, src/performance-metrics.js, modules.txt e os novos testes/ferramentas. Arquivos e evidências completas ficam nesta branch. Abra GUIA-TESTER.md e comparacao.html. Não mesclar no main nem considerar o protocolo integralmente concluído sem os portões pendentes.

## Rastreabilidade conservadora

624 enunciados textuais, incluindo tabelas. Estados: {'PENDENTE': 563, 'VALIDADO': 48, 'EM TESTE': 5, 'IMPLEMENTADO': 1, 'BLOQUEADO': 7}. Parcela estritamente validada: 7.69%, mantendo bloqueados e pendentes no denominador. Não aplicáveis: 0. A segmentação por linhas ainda exige revisão semântica dos compostos; não certifica os protocolos anteriores. Veja requisitos.tsv/requisitos.xlsx.

Memória: o heap médio amostrado no A/B variou +14.8%; o aumento não foi omitido. performance.memory é aproximada e pode apresentar valores cacheados. O ensaio separado com GC explícito observou [7.9, 8.2, 8.27] MiB. Métodos e escopos diferentes; não se interpreta isso como queda da mesma série nem como VRAM total.

## Implantação confirmada

Candidata privada: https://chronos-laboratorio-recuperacao-7.cloudlesscucumber64.chatgpt.site. Deploy appgdep_6b1be624331c8191b4056dfe8309b91b, fonte do Site 4e9603e2473cebfd514a4bc99f080bae651a39f0. Mesmo hash dos testes e reconstrução independente. Audiência restrita ao proprietário, sem alteração do Site original ou main do GitHub.
