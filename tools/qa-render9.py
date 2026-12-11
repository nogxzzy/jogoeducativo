from pathlib import Path
import os,json,subprocess,hashlib,sys
root=Path(__file__).resolve().parents[1];os.chdir(root);e=root/'docs/render-core-9/evidencias';e.mkdir(parents=True,exist_ok=True)
suites=[
 ('grafica-nativa',['node','tools/probe-native-graphics.cjs',str(e/'grafica-nativa-final.json')]),
 ('variantes',['node','tests/mesh-variants.cjs']),('consulta-oclusao',['node','tests/fade-broadphase.cjs']),
 ('metricas',['node','tests/performance-metrics.cjs']),('pixels-programas',['node','tests/mesh-program-cache.cjs']),
 ('ciclo-programas',['node','tests/mesh-program-lifecycle.cjs']),('benchmark-luz',['node','tests/benchmark-lighting.cjs']),
 ('settings',['node','tests/performance-settings.cjs']),('app',['node','tests/performance8-app.cjs']),
 ('contatos',['node','tests/contact-streaming.cjs']),('indices',['node','tests/indexed-mesh.cjs']),
 ('indices-render',['node','tests/indexed-render.cjs','dist/chronos.html']),('lotes-movimento',['node','tests/moving-batches.cjs']),
 ('uploads',['node','tests/early-upload.cjs']),('benchmark-local',['node','tests/local-benchmark.cjs']),
 ('ifpi',['node','tests/ifpi-vector.cjs']),('benchmark-mobile',['node','tests/benchmark-mobile.cjs']),
 ('oclusao',['node','tests/tall-house-visibility.cjs']),('regressoes',['npm','test']),
 ('reconstrucao',['npm','run','test:reconstruction']),('studio',['npm','run','test:studio']),
 ('mira',['npm','run','test:studio-aim']),('floresta-menu',['node','tests/reconstrucao-regression.cjs']),
 ('contexto-restaurado',['node','tests/remaster-25d.cjs']),('estabilidade-cache',['node','tools/stability-program9.cjs']),
 ('capturas',['node','tests/reconstrucao-capturas.cjs','dist/chronos.html','docs/render-core-9/capturas']),
 ('benchmark-integrado',['node','tools/benchmark-integrated8.cjs']),
 ('capturas-ui',['node','tools/capture-performance8.cjs','docs/render-core-9/capturas-ui']),
 ('ab-completo',['python3','tools/compare-render9.py']),
 ('benchmark',['node','tools/studio-benchmark.cjs',str(e/'benchmark.json')])]
os.environ.update(CHRONOS_EVIDENCE_DIR=str(e),VISIBILITY_REPORT=str(e/'oclusao.json'))
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH','/tmp/chronos-browsers')
os.environ.update(STUDIO_SECONDS='60',STUDIO_REPEATS='3',STUDIO_PRESETS='low,medium,high,ultra,performance120,competitive,economy')
rows=[];sha=hashlib.sha256(Path('dist/chronos.html').read_bytes()).hexdigest()
for name,command in suites:
    with (e/(name+'.log')).open('w') as log:p=subprocess.run(command,stdout=log,stderr=subprocess.STDOUT)
    rows.append({'teste':name,'status':p.returncode,'htmlSha256':sha,'command':command})
    (e/'resultados.json').write_text(json.dumps(rows,indent=2)+'\n');print(name,p.returncode,flush=True)
    if p.returncode:sys.exit(p.returncode)
    assert hashlib.sha256(Path('dist/chronos.html').read_bytes()).hexdigest()==sha
