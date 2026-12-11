# Ciclos efetivamente executados

Os escopos abaixo não equivalem a quinze aprovações globais. A meta física de 120 FPS permanece aberta.

| Ciclo | Operação e evidência | Resultado |
|---|---|---|
| 1 · inicial | Build 8 preservada; isolamento-render.json | Referência medida, sem reiniciar o projeto |
| 2 · ambiente | grafica-nativa-final.json e dispositivos.json | SwiftShader; quota 2 CPUs; sem GPU exposta |
| 3 · isolamento | Cena mínima, terreno, sólidos e variantes de fragmento | Custos por escopo registrados; vinte sistemas completos ainda pendentes |
| 4 · gargalo | Renderização versus cpu-antes.cpuprofile | Sólidos/shader dominantes neste software; V8 não era o caminho crítico observado |
| 5 · reconstrução | Cache de programas por estado | Implementado, limite 24 e fallback |
| 6 · A/B inicial | especializacao-plaza.json e nucleo-ab-praca.json | Ganhos repetidos na vista fixa |
| 7 · remanescentes | Recorte aplicado a grupos sem sobreposição | Hipótese de sobreposição testada |
| 8 · intervenção | modelNeedsFade, 43.200 pontos e oclusao-pixels.json | Consulta conservadora; zero divergência nas cenas verificadas |
| 9 · completo | ab-completo/ e benchmark.json | 6 passagens A/B e 21 passagens finais reais |
| 10 · imagem | programas-pixels.json e capturas/ | Sete comparações zero pixels divergentes; capturas reais |
| 11 · regressões | npm test, reconstrução, studio, mira e demais logs | Grupos executados com código zero; alcance documentado |
| 12 · estabilidade | estabilidade-cache.json e contexto-restaurado.log | 48 trocas, cache limitado, GC e restauração de WebGL exercitados |
| 13 · alternativa de engine | Nenhuma Three/Babylon/WebGPU instalada | PENDENTE/condicional: núcleo nativo mostrou ganho; sem adaptação WebGPU disponível |
| 14 · residuais | Falha sem KHR, descarte de shaders, limiar float32 e iluminação do benchmark | Causas reproduzidas e corrigidas, com regressões |
| 15 · candidata | resultados.json, hashes, reconstrução independente e implantação | 30 grupos zero; candidata verificável; 120 FPS físicos não aprovados |

Não foram removidas entidades, reduzida a resolução ou alterado o Ultra para produzir os ganhos. As opções gráficas e os recursos de arte são os mesmos da edição 8. Comparações de qualidades diferentes e sessões com eventos ativos não foram tratadas como experimento puro de custo de preset.
