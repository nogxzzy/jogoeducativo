from pathlib import Path
import json,subprocess,os,time,hashlib,sys
root=Path(__file__).resolve().parents[1];os.chdir(root);e=root/'docs/performance-8/evidencias';sha=hashlib.sha256(Path('dist/chronos.html').read_bytes()).hexdigest();begin=time.monotonic()
while True:
 if time.monotonic()-begin>3000:raise RuntimeError('QA não terminou dentro da janela de acompanhamento; progresso preservado.')
 try:r=json.loads((e/'resultados.json').read_text())
 except (FileNotFoundError,json.JSONDecodeError):r=[]
 if any(x['status'] for x in r):raise RuntimeError('QA retornou falha; não iniciar outra carga gráfica.')
 if len(r)==20:break
 time.sleep(2)
assert all(x['htmlSha256']==sha for x in r)
commands=[('grafica-nativa',['node','tools/probe-native-graphics.cjs',str(e/'grafica-nativa.json')]),('buffer-ab',['node','tools/buffer-streaming-benchmark.cjs',str(e/'buffer-ab.json')]),('benchmark-integrado',['node','tools/benchmark-integrated8.cjs']),('capturas-ui',['node','tools/capture-performance8.cjs']),('perfil-final',['node','tools/profile-engine.cjs','dist/chronos.html',str(e/'perfil-final.json')])]
rows=[]
for name,cmd in commands:
 with (e/(name+'.log')).open('w') as log:p=subprocess.run(cmd,stdout=log,stderr=subprocess.STDOUT)
 rows.append({'teste':name,'status':p.returncode,'htmlSha256':sha,'command':cmd});(e/'complementos.json').write_text(json.dumps(rows,indent=2)+'\n');print(name,p.returncode,flush=True)
 if p.returncode:sys.exit(p.returncode)
 assert hashlib.sha256(Path('dist/chronos.html').read_bytes()).hexdigest()==sha
