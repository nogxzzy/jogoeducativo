# Testes · edição 9

Build `04a6540f88f2096d8c179dc14a007def133ceb4ca8b2fbb525732ad2461c4a1e`. 30 grupos com código zero. Meta 120 FPS não aprovada.

- grafica-nativa: `node tools/probe-native-graphics.cjs /workspace/work/jogoeducativo/docs/render-core-9/evidencias/grafica-nativa-final.json`
- variantes: `node tests/mesh-variants.cjs`
- consulta-oclusao: `node tests/fade-broadphase.cjs`
- metricas: `node tests/performance-metrics.cjs`
- pixels-programas: `node tests/mesh-program-cache.cjs`
- ciclo-programas: `node tests/mesh-program-lifecycle.cjs`
- benchmark-luz: `node tests/benchmark-lighting.cjs`
- settings: `node tests/performance-settings.cjs`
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
- contexto-restaurado: `node tests/remaster-25d.cjs`
- estabilidade-cache: `node tools/stability-program9.cjs`
- capturas: `node tests/reconstrucao-capturas.cjs dist/chronos.html docs/render-core-9/capturas`
- benchmark-integrado: `node tools/benchmark-integrated8.cjs`
- capturas-ui: `node tools/capture-performance8.cjs docs/render-core-9/capturas-ui`
- ab-completo: `python3 tools/compare-render9.py`
- benchmark: `node tools/studio-benchmark.cjs /workspace/work/jogoeducativo/docs/render-core-9/evidencias/benchmark.json`

Limites e evidências: docs/render-core-9/RELATORIO.md.
