# Testar os perfis e medir o computador

Abra a build da edição 8. O endereço privado e o hash implantado ficam em evidencias/implantacao.json quando a implantação terminar. O HTML também funciona offline depois de extraído do ZIP.

1. Exporte a partida antiga e guarde a cópia. Importe-a na candidata se estiver usando outro endereço. O formato do save e os sistemas de progressão foram preservados.
2. Em Configurações → Gráficos, escolha Cenário: Remaster 2.5D. O relatório identifica se o backend efetivo é WebGL ou Canvas. Não compare uma medição Canvas com uma medição HD-2.5D como se fossem a mesma imagem.
3. Escolha Ultra, Alto, Performance 120, Competitivo ou Econômico. Baixo e Médio continuam disponíveis. Econômico replica os valores do Baixo como perfil de compatibilidade; por isso a identificação automática por valores pode aparecer como Baixo. Performance 120 conserva os campos visuais do Alto e muda o limite para 120; Competitivo usa os mesmos campos visuais e remove o limite artificial. Os nomes indicam metas/configurações, não uma garantia de FPS.
4. O limite permite 30, 60, 90, 120, 144, 165, 240 ou sem limite. Para observar mais de 60 FPS, navegador, monitor e hardware precisam permitir essa apresentação. O jogo não acelera a simulação para acompanhar a taxa selecionada.
5. Ative Mostrar/ocultar painel de desempenho para ver a janela recente de quadros, percentis, lows, chamadas, triângulos, atores, memória e backend. O painel atualiza o texto a cada 750 ms. A média é uma janela por quantidade de quadros e inclui menus/transições; ao trocar de perfil ou retomar uma aba, desative e reative o painel para iniciar uma janela limpa. O benchmark mantém uma amostragem própria e é interrompido ao ocultar a aba. “Buffers geométricos” soma os caches estáticos; não é a VRAM total. 0,1% low permanece indisponível enquanto houver menos de 1000 quadros na janela.
6. Para medir enquanto joga, escolha Medir desempenho durante exploração. Continue jogando normalmente e baixe o JSON ao final, nas Configurações. O painel do benchmark de exploração não cobre os controles. Amostras com menu aberto são identificadas no arquivo.
7. Para comparação de renderização, escolha Medir percurso de câmera. O jogo pausa a simulação, percorre 12 vistas e restaura o estado ao terminar/cancelar. Esse modo não mede a IA durante exploração. Não misture seus resultados com os do modo de exploração.
8. Repita três vezes cada perfil, mantendo a mesma resolução, estação fixa, partida e navegador. Deixe a cena carregar antes de começar. Não mude o perfil durante a medição nem alterne de aba; a medição é interrompida ao ocultar/redimensionar a janela.
9. O JSON fica no computador até você escolher compartilhá-lo. A CPU exata e os Hz físicos do monitor não são expostos automaticamente de forma confiável pelo navegador; permanecem desconhecidos em vez de serem inventados. deviceMemory, quando disponível, é uma aproximação do navegador.

Teste também diálogos, missões, minimapa, equipamento, animais/monstros, regiões, salvamento e carregamento. Informe região, ação, preset, resolução e navegador ao relatar um problema.

A meta de 120 FPS não foi aprovada na nuvem com SwiftShader. É necessário medir a GPU do computador de referência. Esta etapa preserva a arte existente; não conclui as reconstruções artísticas ainda pendentes.

Fontes: npm ci; npm run build; abra dist/chronos.html. QA: tools/qa-performance8.py usa Playwright instalado e executa os grupos sequencialmente. Os limites e estatísticas também possuem testes unitários com dados sintéticos, que não são benchmarks reais. Não rode benchmarks gráficos concorrentes.
