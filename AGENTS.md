# Trabalho em Chronos

Preserve nomes, personagens, história, missões, sistemas, controles e compatibilidade de saves.
Leia REQUIREMENTS.md e PROGRESS.md antes de modificar o remaster.
O jogo usa WebGL 2 nativo e fallback Canvas. A build é gerada por python3 build.py.
Mantenha a projeção de malhas, sprites, seleção, recortes e efeitos baseada em projectRelief e reliefPickGround.
Grandes buffers de vértices devem ser concatenados sem expansão em argumentos.
Execute testes pertinentes, incluindo npm test, test:studio, test:studio-aim e tests/reconstrucao-regression.cjs.
Registre limitações reais. Capturas do motor comprovam a implementação. Aceitação artística e 60–90 FPS exigem evidências próprias.
As alterações estão em branch local. Publicação e gastos pagos exigem autorização.

A edição 6 registra evidências em docs/reconstrucao-6. npm run test:release reúne regressões e testes de reconstrução; tools/validar-entrega-edicao6.py também executa capturas e benchmark. Para comparação dos lotes, configure CHRONOS_BASELINE_HTML com a build preservada de 4dafc17. Não atribua validação de FPS em GPU física às medições SwiftShader.

A recuperação 7 fica em lab/recuperacao-edicao7. Leia docs/recuperacao-7/DIAGNOSTICO.md, PORTOES.md e PROGRESS.md. tools/qa-recuperacao7.py executa sequencialmente a validação e registra SHA256 por grupo; não rode workloads gráficos concorrentes durante benchmarks. tests/tall-house-visibility.cjs cobre a abertura de visibilidade atrás de telhados altos. tests/benchmark-mobile.cjs impede o painel de medição durante exploração de cobrir controles. Preserve o vetor oficial em art/institucional e sua proveniência. Não recrie a marca manualmente. Não substitua evidências históricas nem classifique arte/60–90 FPS como aprovados por testes funcionais. O laboratório privado é separado do Site anterior.

A edição 8 fica em lab/performance-edicao8. Consulte docs/performance-8/PROGRESSO.md e RELATORIO.md. tools/qa-performance8.py registra os grupos sequencialmente em diretório próprio. CHRONOS_EVIDENCE_DIR direciona saídas de indexação/lotes; VISIBILITY_REPORT direciona o ensaio de oclusão. Não sobrescreva evidências históricas. Os dados sintéticos de agendamento/métricas não são FPS reais. Preserve os buffers persistentes e a separação entre taxa de simulação e renderização. A pré-passagem de profundidade foi rejeitada, sem benefício comprovado. A meta atual é 120 FPS em hardware compatível, ainda sem aprovação física.

A edição 9 fica em lab/render-core-edicao9, base c86250e. Consulte docs/render-core-9/RETOMADA.md e RELATORIO.md. O cache de shaders tem limite de 24 programas e fallback genérico; preserve o fluxo de conclusão KHR e a compatibilidade sem a extensão. Os flags estáticos devem corresponder à precisão float32 do shader. A consulta de recorte precisa ser conservadora e manter a projeção compartilhada. Testes específicos: mesh-variants, fade-broadphase, mesh-program-cache, mesh-program-lifecycle e benchmark-lighting. tools/qa-render9.py executa 30 grupos sequenciais com SHA por grupo, A/B completo e 21 percursos. Não executar cargas gráficas concorrentes nem misturar hashes de protótipos. Ganho de FPS em SwiftShader não certifica 120 FPS em GPU física.
