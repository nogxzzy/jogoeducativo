# Desempenho real · edição 9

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

A/B contrabalanceado antes/depois/depois/antes/antes/depois. Três passagens de 60 s por versão, 8 s de aquecimento, perfil Performance 120. Ganho agregado observado: +59.7%. Backend SwiftShader, sem GPU física. Resolução efetiva [(754, 424)]; viewport 1280×720/DPR 1. Hardware, navegador, amostras e transições estão em ab-completo/.

A rota inclui praça, cais, floresta e residências à noite, com simulação ativa. Cada passagem do A/B inicia um contexto novo. A simulação mantém o limite de recuperação de tempo do jogo; a baixa taxa por software pode produzir estados de NPCs distintos por tempo de parede. Os A/B de renderização congelada isolam as intervenções; a rota ativa mede o jogo combinado. Os custos isolados não são somados. A bateria de sete perfis é uma sessão contínua: eventos e rotinas seguem ativos. Seus valores não isolam exclusivamente o custo gráfico de cada preset. Contagens de entidades carregadas estão nas amostras.

CPU da tabela inclui submissão/API/instrumentação, não apenas lógica de jogo. O timer é do driver por software, não uma GPU física. CPU e GPU podem se sobrepor. Heap não equivale à VRAM total. O 0,1% low exige pelo menos 1000 intervalos por amostra e permanece indisponível abaixo disso. Nenhuma taxa foi interpolada.

## Sete perfis · três passagens de 60 s cada

| Perfil | FPS agregado | Faixa por passagem | P95, ms | Framebuffer | Quadros |
|---|---:|---:|---:|---|---:|
| low | 7.81 | 7.80–7.82 | 221.5 | 504×284 | 1406 |
| medium | 3.59 | 3.47–3.70 | 490.8 | 705×397 | 646 |
| high | 3.12 | 3.07–3.17 | 580.0 | 754×424 | 562 |
| ultra | 2.54 | 2.52–2.58 | 700.9 | 820×461 | 457 |
| performance120 | 3.15 | 3.15–3.15 | 541.2 | 754×424 | 567 |
| competitive | 3.17 | 3.10–3.22 | 560.7 | 754×424 | 570 |
| economy | 7.73 | 7.53–7.83 | 210.3 | 504×284 | 1391 |

**120 FPS não aprovados.** A melhoria na nuvem não demonstra o desempenho da GPU do usuário. A cena mínima mediu aproximadamente 46 FPS neste ambiente, sem representar um teto universal de hardware. O benchmark local permite medir na máquina do tester.
