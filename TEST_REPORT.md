# Testes da recuperação 7

Build `99d64bc1ea9c90bf2c77e2e5390d2b17cab9c0a32b7877bc7ed2e1b4e137a28f`. 16 grupos executados, 16 com código zero. Isto não equivale à aprovação integral da arte nem da meta de FPS. O comando de benchmark executou e registrou resultados abaixo da meta.

| Grupo | Código | Comando |
|---|---:|---|
| indices | 0 | `node tests/indexed-mesh.cjs` |
| indices-render | 0 | `node tests/indexed-render.cjs dist/chronos.html` |
| lotes-movimento | 0 | `node tests/moving-batches.cjs` |
| uploads | 0 | `node tests/early-upload.cjs` |
| benchmark-local | 0 | `node tests/local-benchmark.cjs` |
| ifpi | 0 | `node tests/ifpi-vector.cjs` |
| benchmark-mobile | 0 | `node tests/benchmark-mobile.cjs` |
| oclusao | 0 | `node tests/tall-house-visibility.cjs` |
| regressoes | 0 | `npm test` |
| reconstrucao | 0 | `npm run test:reconstruction` |
| studio | 0 | `npm run test:studio` |
| mira | 0 | `npm run test:studio-aim` |
| floresta-menu | 0 | `node tests/reconstrucao-regression.cjs` |
| capturas | 0 | `node tests/reconstrucao-capturas.cjs dist/chronos.html docs/recuperacao-7/capturas` |
| modelos | 0 | `node tools/export-remaster-models.cjs art/remaster-modelos.glb` |
| benchmark | 0 | `env STUDIO_SECONDS=60 STUDIO_REPEATS=3 node tools/studio-benchmark.cjs docs/recuperacao-7/evidencias/benchmark.json` |

O grupo npm test contém 19 scripts. Reconstrução reúne oito scripts para movimento, colisões, poses, trajes, fauna, missões, lotes e navegação no rio. As asserções cobrem situações específicas, não provam ausência absoluta de bugs. O teste de colisões verifica 109 verificações contra paredes, 27 varreduras e oito animais no conjunto informado pelo log. Compare as quantidades com evidencias/reconstrucao.log.

Novas regressões: indexação bit a bit de atributos/índices 16/32 bits; três cenas com zero pixels divergentes; lotes móveis com zero pixels divergentes; ordem de upload do atlas; ciclo de benchmark/resize/cancelamento/IA; interface móvel sem painel encobrindo jogo; símbolo vetorial sem espelhamento; visibilidade de mais de 99% dos pixels do herói atrás de dois telhados altos.

A fixture de combate foi corrigida: o alvo podia morrer por um crítico antes do teste do segundo ataque. Um caso separado valida a recusa contra alvo derrotado. Doze sementes passaram no ensaio específico preservado em evidencias/combate-sementes-corrigido.log. O jogo não recebeu uma falsa correção de combate.

Falhas anteriores preservadas: evidencias/oclusao-antes.*, benchmark-mobile-antes.log, combate-semente3-detalhe.log e laboratorio/floresta/. As candidatas intermediárias e suas métricas ficam em evidencias/candidata-indexada e candidata-5998. Nenhuma é apresentada como aprovação da build final.
