# Testes da edição 8

Build 65e0725167712789dc287fc7bcbd9d5c7ef2c2a2e44127383ed7b45841493e1e. 20 grupos e cinco ensaios complementares com código zero; benchmark abaixo da meta.

- settings: `node tests/performance-settings.cjs`
- metricas: `node tests/performance-metrics.cjs`
- app: `node tests/performance8-app.cjs`
- contatos: `node tests/contact-streaming.cjs`
- indices: `node tests/indexed-mesh.cjs`
- indices-render: `node tests/indexed-render.cjs dist/chronos.html`
- lotes-movimento: `node tests/moving-batches.cjs`
- uploads: `node tests/early-upload.cjs`
- benchmark-local: `node tests/local-benchmark.cjs`
- ifpi: `node tests/ifpi-vector.cjs`
- benchmark-mobile: `node tests/benchmark-mobile.cjs`
- oclusao: `node tests/tall-house-visibility.cjs`
- regressoes: `npm test`
- reconstrucao: `npm run test:reconstruction`
- studio: `npm run test:studio`
- mira: `npm run test:studio-aim`
- floresta-menu: `node tests/reconstrucao-regression.cjs`
- capturas: `node tests/reconstrucao-capturas.cjs dist/chronos.html docs/performance-8/capturas`
- modelos: `node tools/export-remaster-models.cjs art/remaster-modelos.glb`
- benchmark: `node tools/studio-benchmark.cjs /workspace/work/jogoeducativo/docs/performance-8/evidencias/benchmark.json`
- grafica-nativa: `node tools/probe-native-graphics.cjs /workspace/work/jogoeducativo/docs/performance-8/evidencias/grafica-nativa.json`
- buffer-ab: `node tools/buffer-streaming-benchmark.cjs /workspace/work/jogoeducativo/docs/performance-8/evidencias/buffer-ab.json`
- benchmark-integrado: `node tools/benchmark-integrated8.cjs`
- capturas-ui: `node tools/capture-performance8.cjs`
- perfil-final: `node tools/profile-engine.cjs dist/chronos.html /workspace/work/jogoeducativo/docs/performance-8/evidencias/perfil-final.json`

Evidências e limites em docs/performance-8/RELATORIO.md.
