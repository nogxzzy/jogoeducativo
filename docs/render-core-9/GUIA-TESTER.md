# Testar Chronos · edição 9

A candidata mantém o jogo e as partidas existentes. O endereço e o hash implantado ficam em evidencias/implantacao.json depois da confirmação. A meta de 120 FPS depende do computador e não foi aprovada na nuvem.

1. Exporte sua partida antes de comparar versões. Os formatos e slots de salvamento foram preservados. Em outro endereço ou HTML offline, importe a mesma cópia.
2. Abra Configurações → Gráficos e escolha **Remaster 2.5D**. Compare o perfil **Performance 120** com as mesmas opções, resolução e estação nas duas versões. Ultra continua disponível. Mantenha os efeitos adaptativos no mesmo estado; para uma comparação fixa, desligue-os nas duas versões.
3. Ative o painel de desempenho. O limite 120 é uma configuração; o FPS atual é a medição. Ao trocar perfil ou retornar de outra aba, desligue e religue o painel para limpar sua janela recente. O monitor precisa permitir mais de 60 Hz para apresentar mais de 60 quadros distintos por segundo.
4. Use **Medir desempenho durante exploração** para jogar normalmente com simulação e IA. Ao terminar, baixe o JSON nas Configurações. O arquivo fica local até você compartilhá-lo.
5. Use **Medir percurso de câmera** para comparar renderização em 12 vistas. Esse modo pausa a simulação, aquece por quatro segundos, mede por 60 e restaura a iluminação/horário anteriores. Não mede custo de IA. A última vista usa sua iluminação de entardecer/noite, corrigida nesta edição.
6. Faça três execuções por perfil. Mantenha a janela visível, sem redimensionar ou trocar opções durante a amostragem. O benchmark interrompe a medição ao ocultar ou redimensionar a aba. Feche outras tarefas gráficas pesadas para uma comparação consistente.
7. No JSON, confira hardware.renderer, settings, resolução efetiva, aquecimento e summary. A revisão do exportador é 9, com schema version 8 preservado. Em samples → graphics → programCache, variantGroups mostra os grupos que usaram os programas novos; failures deve ser zero. resident é limitado a 24 programas. O FPS mediano é o inverso do frame time mediano. O 0,1% low permanece indisponível abaixo de 1000 intervalos.

O nome do driver é mais informativo que uma configuração de limite. A identificação de software depende da informação exposta pelo navegador; ausência de detecção não prova aceleração física. CPU exata e Hz físicos podem não ser informados pela API. “Buffers geométricos” e heap JavaScript não representam toda a VRAM.

Na nuvem há quota equivalente a duas CPUs, limite de memória de 8 GiB e nenhum dispositivo gráfico exposto. O navegador utilizou SwiftShader. Os testes de FPS não descrevem seu computador. O motor preserva os limites internos de resolução da versão 8; o JSON registra os pixels efetivos para evitar comparar imagens de tamanhos diferentes.

Confira também: iniciar/carregar partida, movimentação e bloqueio por casas/árvores, pontes e rio, diálogos com os NPCs originais, missões, inventário, equipamentos, talentos, companheiros, minimapa, festivais, estações e tela cheia. Para relatar um problema, registre região, ação, preset, resolução, navegador e uma captura real. Preserve o JSON do benchmark junto ao relato.

Para executar as fontes: npm ci, npm run build e abra dist/chronos.html. A suíte longa é python3 tools/qa-render9.py e requer Playwright/Chromium. Rode os benchmarks sequencialmente. /workspace/Chronos-Edicao8-Baseline.html é uma cópia imutável da build de controle; o script compare-render9.py verifica seu hash. Os testes sintéticos de métricas, a simulação de sinal de compilação e as cenas mínimas não são prova de FPS do jogo completo.
