# Chronos · protocolo 8 · resultado da etapa

Implementação funcional em lab/performance-edicao8, base a98e3ee. Build SHA256 `65e0725167712789dc287fc7bcbd9d5c7ef2c2a2e44127383ed7b45841493e1e`. A meta de 120 FPS permanece sem aprovação física e foi reprovada no ambiente de software medido. A remasterização artística integral dos protocolos anteriores não está concluída.

## Alterações efetivas

- Sombras de contato: geometria estática das casas reutilizada, círculo de contato pré-calculado, TypedArray e VBO com crescimento por capacidade. No teste, nenhuma realocação em regime estável, zero pixels divergentes em três cenas e GL sem erro.
- VBO de sprites: armazenamento persistente, atualizado com bufferSubData, sem recriar sua alocação a cada quadro. Atlas, filtragem, sprites, marca e materiais preservados.
- Seletor funcional com 30/60/90/120/144/165/240 FPS e sem limite artificial. O agendador, saneamento e seleção pela interface foram testados. A simulação permaneceu em 60 passos/s no teste de todos os limites. Movimento efetivo validado nas sete taxas de atualização testadas.
- Perfis Performance 120, Competitivo 144+ e Econômico. Performance 120 mantém os campos visuais do Alto e altera o limite; Competitivo usa os mesmos campos e remove o limite artificial. Ultra, Alto, Médio e Baixo permanecem disponíveis. O orçamento adaptativo considera a taxa escolhida.
- Painel opcional com médias, percentis, lows, driver, resolução, buffers, texturas e entidades; janela limitada a 4096 intervalos e texto atualizado a cada 750 ms. Informação indisponível não é inventada. 0,1% low exige 1000 quadros.
- Benchmark local de 12 vistas, modo de exploração com IA e modo guiado pausado, JSON e resumos por cena. O estado da partida e o horário são restaurados; o teste ignora apenas o timestamp de geração do arquivo ao comparar saves.

## Medições e limitações

20 grupos executados com código zero. O comando de benchmark terminar sem erro significa que a medição executou, não que a meta passou. Sete perfis, três passagens de 60 s cada, aquecimento de 8 s, viewport 1280×720/DPR 1. A faixa final foi **1.63–4.42 FPS por SwiftShader**. PERFORMANCE_REPORT.md e evidencias/benchmark.json contêm hardware e métricas completas, além das amostras por quadro. A resolução interna efetiva é registrada; o motor mantém os limites de software anteriores.

Antes histórico: edição 7, 1,20–3,07 FPS por software. Não há ganho global de FPS confiável demonstrado a partir de uma comparação causal controlada entre as datas. As correções reduzem desperdício e ampliam a instrumentação; não se afirma que converteram 1 FPS em 120 FPS.

A investigação da GPU observou o custo dominante no desenho dos sólidos. Uma pré-passagem de profundidade preservou os pixels em cinco vistas, mas o A/B contrabalanceado não demonstrou benefício consistente. Foi rejeitada para integração. O laboratório e seus limites ficam preservados. Nenhuma engine foi instalada ou migrada sem prova de benefício.

Memória: o heap JavaScript observado ficou entre 64.8 e 92.9 MiB. Consulte a série completa heapMiB e os caches no JSON; o intervalo isolado não prova ausência absoluta de vazamento. Não existe medição confiável de VRAM total pela API utilizada. CPU de submissão e consultas do driver não representam a mesma coisa. O diagnóstico seguro sem forçar seleção de software está em evidencias/grafica-nativa.json quando executado. Os ensaios técnicos são headless; não se extrapola uma equivalência de desempenho com navegador visível ou GPU física.

## Preservação e revisão

Os 11 recursos do manifesto artístico da edição 7 permaneceram com os mesmos hashes, incluindo atlas, modelos, árvores e vetor IFPI. Nenhuma casa, personagem, animal, monstro, mapa ou sistema foi removido para fabricar um ganho. Saves, missões, colisões e interfaces foram reexercitados. comparacao.html mostra capturas reais; o padrão artístico das referências anteriores ainda não recebeu aceite integral.

As doze frentes de revisão estão em CICLOS.md. A compatibilidade de Three.js/WebGPU/Babylon/Pixi/Phaser, física, workers/WASM e compressão está em TECNOLOGIAS.md. Trata-se de avaliação arquitetônica, sem alegar benchmarks de backends não implementados. Novos cinco LODs gerais, streaming assíncrono completo e controlador novo de resolução dinâmica permanecem pendentes; a adaptação existente foi preservada.

A matriz por linhas tem 763 enunciados, dos quais 17 papéis de contexto são excluídos do denominador. Há 746 aplicáveis, com estados {"PENDENTE": 608, "BLOQUEADO": 3, "EM TESTE": 77, "VALIDADO": 17, "IMPLEMENTADO": 41}. A conformidade estritamente validada é 2.28% nessa matriz, mantendo bloqueados no denominador. A segmentação inclui listas ainda sem revisão semântica individual; não é uma certificação de todos os requisitos ou protocolos anteriores. Nenhum requisito abrangente recebe aprovação por simples menção.

## Ferramentas e arquivos

Utilizados: Git/GitHub para continuidade/versionamento; Context7 para documentação WebGL; Superpowers para investigação e verificação; Playwright e Chromium para regressão/capturas/perfil; Python/openpyxl/Matplotlib para rastreabilidade e gráficos. Sites hospeda a candidata privada quando a implantação for confirmada. Não houve produção paga, telemetria PostHog, mensagens externas, geração FAL/Higgsfield/Adobe, trabalho Figma/Canva ou validação Replit/Vercel nesta etapa; não são contabilizados como executados.

Principais arquivos: src/remaster-renderer.js, settings.js, input.js, evolution-diagnostics.js, performance-metrics.js, local-benchmark.js, combat-budget.js, shell.html, modules.txt e os testes/ferramentas de performance. A lista completa fica em arquivos-modificados.txt. Os shaders finais e os assets de arte foram preservados.

## Para o tester

Leia GUIA-TESTER.md. Escolha o backend Remaster 2.5D, mantenha resolução/estação/partida consistentes, selecione o perfil e faça três medições. Para 120 FPS reais, o monitor e a GPU precisam suportar a apresentação. O seletor de FPS não pode aumentar a frequência física de um monitor de 60 Hz. Baixe o JSON local e preserve sua partida exportada.

Pendências: medir hardware de referência com aceleração real, alcançar o orçamento de 8,33 ms com evidências, concluir a avaliação artística anterior e implementar apenas futuras otimizações que mostrem benefício. Esta etapa não recebe aprovação definitiva de performance.

## Ensaios complementares reais

Cinco comandos complementares terminaram com código zero e o mesmo SHA da build: diagnóstico nativo, A/B dos buffers, percurso integrado, capturas da interface e perfil final de CPU. Isso comprova sua execução, sem aprovar automaticamente a meta de FPS.

- Sem a flag que força SwiftShader, o diagnóstico nativo continuou identificando SwiftShader. A API WebGPU estava presente, mas não retornou um adaptador. Nenhuma GPU física ou nó de dispositivo gráfico foi exposto. Consulte grafica-nativa.json.
- A/B contrabalanceado de 20 s, ordem anterior/novo/novo/anterior: caminho anterior 2.05/2.00 FPS; caminho novo 2.00/1.95 FPS. Não demonstrou ganho global consistente de FPS. O resultado não valida o comportamento de bufferSubData em GPU física; o possível custo de sincronização permanece uma limitação a medir. A redução de realocações e a equivalência de pixels têm seus próprios ensaios.
- O benchmark integrado executou 60 s e registrou 135 intervalos nas 12 vistas: 2.28 FPS, média de 438.99 ms, P95 683.3 ms e P99 899.9 ms. O JSON foi baixado pelo botão real e comparado com o relatório em memória. A simulação estava pausada; não representa custo de IA. benchmark-integrado-exportado.json é o arquivo efetivamente exportado.
- O perfil final aquecido observou simulação média de 0.27 ms e submissão média de 0.84 ms, P95 de 0.90 ms. Amostra curta, com ordem de aquecimento: não corresponde ao frame time total nem constitui comparação causal de ganho. gl.finish não serve como substituto do intervalo real nesta configuração.
- As capturas Configurações/diagnóstico são imagens reais do jogo. A captura inicial do painel era precoce; foi substituída por outra após pelo menos 50 intervalos, sem inserir métricas artificiais. Nenhuma captura de UI substitui a bateria de benchmark.
