from pathlib import Path
import os,json,subprocess,hashlib,sys
root=Path(__file__).resolve().parents[1];os.chdir(root)
e=root/'docs/performance-8/evidencias';e.mkdir(parents=True,exist_ok=True)
suites=[('indices',['node','tests/indexed-mesh.cjs']),('indices-render',['node','tests/indexed-render.cjs','dist/chronos.html']),('lotes-movimento',['node','tests/moving-batches.cjs']),('uploads',['node','tests/early-upload.cjs']),('benchmark-local',['node','tests/local-benchmark.cjs']),('ifpi',['node','tests/ifpi-vector.cjs']),('benchmark-mobile',['node','tests/benchmark-mobile.cjs']),('oclusao',['node','tests/tall-house-visibility.cjs']),('regressoes',['npm','test']),('reconstrucao',['npm','run','test:reconstruction']),('studio',['npm','run','test:studio']),('mira',['npm','run','test:studio-aim']),('floresta-menu',['node','tests/reconstrucao-regression.cjs']),('capturas',['node','tests/reconstrucao-capturas.cjs','dist/chronos.html','docs/performance-8/capturas']),('modelos',['node','tools/export-remaster-models.cjs','art/remaster-modelos.glb']),('benchmark',['node','tools/studio-benchmark.cjs',str(e/'benchmark.json')])]
os.environ['CHRONOS_EVIDENCE_DIR']=str(e)
os.environ['VISIBILITY_REPORT']=str(e/'oclusao.json')
os.environ.setdefault('STUDIO_SECONDS','60')
os.environ.setdefault('STUDIO_REPEATS','3')
os.environ.setdefault('STUDIO_PRESETS','low,medium,high,ultra,performance120,competitive,economy')
suites[0:0]=[('settings',['node','tests/performance-settings.cjs']),('metricas',['node','tests/performance-metrics.cjs']),('app',['node','tests/performance8-app.cjs']),('contatos',['node','tests/contact-streaming.cjs'])]
rows=[]
for name,cmd in suites:
 digest=hashlib.sha256(Path('dist/chronos.html').read_bytes()).hexdigest()
 with (e/(name+'.log')).open('w') as log:p=subprocess.run(cmd,stdout=log,stderr=subprocess.STDOUT)
 rows.append({'teste':name,'status':p.returncode,'htmlSha256':digest,'command':cmd});(e/'resultados.json').write_text(json.dumps(rows,indent=2)+'\n');print(name,p.returncode,flush=True)
 if p.returncode:sys.exit(p.returncode)
 assert digest==hashlib.sha256(Path('dist/chronos.html').read_bytes()).hexdigest()
