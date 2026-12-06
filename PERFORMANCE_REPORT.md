# Desempenho real · recuperação 7

Build SHA256: `99d64bc1ea9c90bf2c77e2e5390d2b17cab9c0a32b7877bc7ed2e1b4e137a28f`. Chromium 151, Linux, CPU AMD EPYC 9V74 80-Core Processor, 2 threads disponíveis, RAM do ambiente 9.73 GiB. Viewport 1280×720, DPR 1. Resolução interna muda conforme preset e limite de software. Todos os doze ensaios abaixo usam SwiftShader, MSAA 4, sem GPU física. Três percursos de 60 s por preset, com aquecimento de 8 s.

| Passe | Preset | Quadros | FPS observado | Média entre quadros (ms) | 1% low FPS | P95 (ms) | P99 (ms) | Draw calls médias |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | low | 181 | 3.02 | 332.81 | 1.16 | 687.20 | 829.80 | 17.67 |
| 1 | medium | 103 | 1.72 | 580.38 | 0.57 | 1050.10 | 1506.50 | 47.03 |
| 1 | high | 87 | 1.45 | 692.20 | 0.66 | 1397.20 | 1516.80 | 59.93 |
| 1 | ultra | 72 | 1.20 | 827.85 | 0.53 | 1682.60 | 1874.80 | 67.86 |
| 2 | low | 184 | 3.07 | 325.79 | 1.16 | 579.80 | 834.60 | 28.24 |
| 2 | medium | 104 | 1.73 | 579.92 | 0.70 | 1129.50 | 1368.70 | 75.53 |
| 2 | high | 91 | 1.52 | 658.23 | 0.67 | 1082.50 | 1496.30 | 78.67 |
| 2 | ultra | 73 | 1.22 | 821.24 | 0.51 | 1802.20 | 1973.50 | 75.77 |
| 3 | low | 178 | 2.97 | 335.12 | 1.10 | 586.00 | 901.50 | 28.35 |
| 3 | medium | 108 | 1.80 | 554.18 | 0.84 | 1111.90 | 1167.40 | 74.53 |
| 3 | high | 91 | 1.52 | 663.28 | 0.63 | 1286.90 | 1578.50 | 78.74 |
| 3 | ultra | 74 | 1.23 | 817.93 | 0.50 | 1620.30 | 1994.70 | 73.93 |

A meta de 60–90 FPS **não foi atingida nestes ensaios**. A ausência de GPU física impede validar o objetivo no computador do usuário. Não houve ganho de FPS confiável demonstrado em relação à edição anterior: as amostras variam e a nova vegetação acrescenta geometria. Não extrapolar estes números para uma placa gráfica real. As métricas por cena, consultas de GPU, amostras e heap ficam em evidencias/benchmark.json. As taxas muito baixas por software limitam o número de quadros e a robustez de 1% lows; leia a contagem de amostras, sem atribuir precisão de hardware físico a estes percentis. Heap JavaScript não equivale à memória total da GPU.

O ensaio controlado de lotes móveis reduziu 60→12 chamadas e preservou os pixels. A indexação reduziu aproximadamente 40–50% dos buffers de geometria nas três vistas verificadas, preservando atributos, triângulos e pixels; isso não é uma medição de redução da VRAM total nem prova de 60 FPS. Caches mantêm limites de 24 MiB de fontes CPU e 16 MiB de lotes GPU, além dos limites de objetos.

Reprodução: `PLAYWRIGHT_BROWSERS_PATH=/tmp/chronos-browsers STUDIO_SECONDS=60 STUDIO_REPEATS=3 npm run bench:studio -- docs/recuperacao-7/evidencias/benchmark.json`. Esse comando força software por padrão. `STUDIO_GPU=native` remove a opção de SwiftShader; a saída ainda deve identificar o renderizador observado. Para teste pessoal, use o benchmark no menu conforme GUIA-TESTER.md. O preset Baixo preserva o limite de 30 FPS do projeto; use Alto/Ultra e limite compatível para investigar 60–90 FPS.
