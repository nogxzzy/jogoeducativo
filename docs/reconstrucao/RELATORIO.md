# Relatório do checkpoint de reconstrução

A reconstrução gráfica completa permanece em andamento. Este checkpoint possui código, recursos integrados, build executável, testes e evidências reais.

A matriz rastreia 409 requisitos, com 399 aplicáveis e 10 não aplicáveis.
Há 20 validados, 36 implementados aguardando validação, 244 em teste, 63 em implementação, 19 pendentes e 27 bloqueados.
A conformidade estrita desta revalidação é 5.01%, calculada como validados divididos pelos aplicáveis.
A cobertura individual do protocolo mais recente ainda precisa ser revisada. As aprovações da versão anterior foram reabertas quando necessário.

Foram produzidos e integrados modelos arquitetônicos detalhados, copas de árvores, materiais pintados, atlas do elenco e 130 habitantes.
O GLB possui 23 malhas e 13 imagens embutidas. O Blender confirmou 23 meshes, UVs e coordenadas finitas.
Confira ASSET_MANIFEST.md para recursos, autoria e caminhos.

Foram corrigidos o estouro de pilha na floresta, o diagnóstico com nome local duplicado e a ausência do comando de expansão dos atalhos.
A câmera e sua inversa, o recorte de oclusão, o frustum e os efeitos no plano do terreno foram adaptados à projeção diagonal.

As 19 suítes de npm test passaram com código 0. test:studio, test:studio-aim, test:remaster e o teste dirigido da floresta/menu também passaram.
Foram capturadas 19 vistas finais sem erro WebGL. O jogo iniciou via file URL sem solicitações remotas e sem erros de página.
As falhas das versões intermediárias foram corrigidas e os testes afetados repetidos.
Os critérios artísticos continuam em teste. O perfil local ficou abaixo de 60 FPS, com hardware por software e carga compartilhada.
Confira TEST_REPORT.md, PERFORMANCE_REPORT.md, VISUAL_COMPARISON.md e a galeria comparacao.html.

As operações e limitações de plugins estão em PROGRESS.md e no registro histórico docs/ultimate-studio-2/plugins.tsv.
A produção nova desta revisão foi local. fal e Higgsfield exigiam orçamento pago para as operações avaliadas.
Parte das tarefas paralelas foi interrompida por limite de uso das integrações de agentes. Os arquivos resultantes foram inspecionados e as verificações executadas no fluxo principal.
A quantidade de casas permanece 20. Novos lotes candidatos apresentaram obstáculos, pontos narrativos ou NPCs próximos e requerem estudo adicional.
A harmonização dos protagonistas, o acabamento por região, a fidelidade artística e a medição em GPU física seguem pendentes.

As instruções do tester estão em TEST_REPORT.md. As fontes e o checkpoint são locais, na branch remaster/reconstrucao-grafica.

Arquivos de implementação modificados nesta revisão

- art/cast-atlas.png
- art/cast.py
- art/genesis-atlas.webp
- art/genesis.py
- art/remaster-modelos.glb
- dist/Chronos-Remaster-25D.zip
- dist/chronos.html
- src/battle-art.js
- src/input.js
- src/remaster-materials.js
- src/remaster-models.js
- src/remaster-renderer.js
- src/remaster-shaders.js
- src/render.js
- src/shell.html
- src/studio-geometry.js
- tools/export-remaster-models.cjs

Os arquivos novos incluem os relatórios solicitados, art/figure.py, src/zzzzzzzzzz-field.css e testes de captura/regressão.
