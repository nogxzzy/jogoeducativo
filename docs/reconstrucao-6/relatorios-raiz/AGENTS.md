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
