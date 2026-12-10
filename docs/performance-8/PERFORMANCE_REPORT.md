# Medições de desempenho · edição 8

Build `65e0725167712789dc287fc7bcbd9d5c7ef2c2a2e44127383ed7b45841493e1e`. {'release': '6.18.64', 'cpu': 'AMD EPYC 9V45 96-Core Processor', 'ramGiB': 9.73, 'availableThreads': 2}. Browser/driver, resolução efetiva, MSAA, hardware e amostras são registrados por execução no JSON. O arquivo é separado das medições históricas.

| Perfil | FPS médio dos 3 percursos | Faixa FPS | P95 (ms), faixa | Quadros, total |
|---|---:|---:|---:|---:|
| low | 4.38 | 4.35–4.42 | 403.7–491.2 | 788 |
| medium | 2.41 | 2.38–2.45 | 711.9–777.4 | 434 |
| high | 1.99 | 1.97–2.03 | 967.8–1079.8 | 359 |
| ultra | 1.67 | 1.63–1.68 | 1141.7–1260.1 | 300 |
| performance120 | 2.04 | 2.02–2.07 | 652.7–998.2 | 367 |
| competitive | 2.04 | 2.02–2.08 | 907.9–961.3 | 368 |
| economy | 4.36 | 4.33–4.37 | 387.9–504.1 | 784 |

**120 FPS não aprovados.** Todos estes ensaios foram por SwiftShader. Não há GPU física exposta nesta nuvem. As taxas baixas e contagens reduzidas limitam a robustez de lows; nenhum 0,1% low é estimado para uma amostra abaixo de 1000 quadros. O benchmark local registra n e retorna null nessa situação.

A edição 7 registrou historicamente 1,20–3,07 FPS, também por software. Esses dados são apresentados com sua origem; não formam um experimento causal controlado entre datas. O ensaio cirúrgico das sombras de contato verificou zero pixels divergentes e zero realocações após aquecimento. A redução de alocações não é apresentada como prova de 120 FPS.

O perfil inicial do processo de submissão aquecido registrou aproximadamente 1,34 ms médios, com simulação por volta de 0,19 ms. Esses intervalos não medem o tempo completo até apresentação. A chamada finish do diagnóstico antigo não é uma medição confiável do frame observado nesta configuração. Consultas assíncronas por passagem mediram o driver: sólidos cerca de 185–381 ms nas posições testadas; terreno cerca de 80–129 ms. Não se trata de hardware acelerado.

Os dados completos de 1% low, P95/P99, máximo, transições, draw calls, triângulos, CPU de submissão, consultas de GPU, resolução e heap estão em benchmark.json, incluindo as amostras por quadro. Valores de GPU indisponíveis permanecem ausentes/nulos nos agregados. Desconsidere as consultas de uma passagem com gpuDisjoint=true, mesmo que algumas linhas brutas contenham valores anteriores ao sinal de invalidação. Heap JS, bytes de buffers e texturas não equivalem à VRAM total.

A comparação de pré-passagem foi inconclusiva: false 1,30/1,55 FPS, true 1,50/1,55 FPS. Chamadas extras não tiveram benefício consistente; experimento não integrado. A medição de 20 s desse laboratório tem alcance menor que os ensaios finais de 60 s.

O benchmark técnico executa a rota original de quatro setores durante exploração com simulação ativa. O benchmark integrado da edição 8 oferece um percurso guiado de 12 vistas, com simulação pausada, e outro modo de exploração normal. Esses escopos são distintos; os dados sintéticos dos testes de agendador/percurso não são métricas reais de FPS.

## Ensaios complementares reais

Cinco comandos complementares terminaram com código zero e o mesmo SHA da build: diagnóstico nativo, A/B dos buffers, percurso integrado, capturas da interface e perfil final de CPU. Isso comprova sua execução, sem aprovar automaticamente a meta de FPS.

- Sem a flag que força SwiftShader, o diagnóstico nativo continuou identificando SwiftShader. A API WebGPU estava presente, mas não retornou um adaptador. Nenhuma GPU física ou nó de dispositivo gráfico foi exposto. Consulte grafica-nativa.json.
- A/B contrabalanceado de 20 s, ordem anterior/novo/novo/anterior: caminho anterior 2.05/2.00 FPS; caminho novo 2.00/1.95 FPS. Não demonstrou ganho global consistente de FPS. O resultado não valida o comportamento de bufferSubData em GPU física; o possível custo de sincronização permanece uma limitação a medir. A redução de realocações e a equivalência de pixels têm seus próprios ensaios.
- O benchmark integrado executou 60 s e registrou 135 intervalos nas 12 vistas: 2.28 FPS, média de 438.99 ms, P95 683.3 ms e P99 899.9 ms. O JSON foi baixado pelo botão real e comparado com o relatório em memória. A simulação estava pausada; não representa custo de IA. benchmark-integrado-exportado.json é o arquivo efetivamente exportado.
- O perfil final aquecido observou simulação média de 0.27 ms e submissão média de 0.84 ms, P95 de 0.90 ms. Amostra curta, com ordem de aquecimento: não corresponde ao frame time total nem constitui comparação causal de ganho. gl.finish não serve como substituto do intervalo real nesta configuração.
- As capturas Configurações/diagnóstico são imagens reais do jogo. A captura inicial do painel era precoce; foi substituída por outra após pelo menos 50 intervalos, sem inserir métricas artificiais. Nenhuma captura de UI substitui a bateria de benchmark.
