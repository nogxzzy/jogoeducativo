from pathlib import Path
from hashlib import sha256
root=Path(__file__).resolve().parent.parent
import subprocess,os,json
os.chdir(root)
e=Path('docs/reconstrucao-6/evidencias'); e.mkdir(parents=True,exist_ok=True)
# Configure PLAYWRIGHT_BROWSERS_PATH quando o navegador estiver fora do padrão.
suites=[
('navegacao',['node','tests/navegacao-rio.cjs']),
('movimento',['node','tests/movimento-suave.cjs']),
('colisoes',['node','tests/colisoes-continuas.cjs']),
('personagens',['node','tests/hero-poses.cjs','dist/chronos.html',str(e/'poses')]),
('trajes',['node','tests/trajes.cjs','dist/chronos.html',str(e/'trajes')]),
('fauna',['node','tests/fauna-art.cjs','dist/chronos.html',str(e/'fauna')]),
('missoes',['node','tests/quest-guidance.cjs','dist/chronos.html',str(e/'missoes')]),
('studio',['node','tests/studio-qa.cjs',str(e/'studio')]),
('mira',['node','tests/studio-aim.cjs']),
('floresta-menu',['node','tests/reconstrucao-regression.cjs']),
('hud',['node','tests/field-hud.cjs','dist/chronos.html',str(e/'hud')]),
('lotes',['node','tests/vale-lotes.cjs','dist/chronos.html',os.environ.get('CHRONOS_BASELINE_HTML','/workspace/work/recon-evidence/4dafc17-render.html')]),
('render',['node','tests/render-batches.cjs']),
('capturas',['node','tests/reconstrucao-capturas.cjs','dist/chronos.html','docs/reconstrucao-6/capturas']),
('paisagem',['node','tests/paisagem-edicao6.cjs','dist/chronos.html',str(e/'paisagem')]),
('regressoes',['npm','test']),
('benchmark',['node','tools/studio-benchmark.cjs',str(e/'benchmark.json')])]
index=e/'resultados.json'
rows=[]
for name,cmd in suites:
 h=sha256(Path('dist/chronos.html').read_bytes()).hexdigest()
 with (e/(name+'.log')).open('w') as f:r=subprocess.run(cmd,stdout=f,stderr=subprocess.STDOUT)
 rows.append(dict(teste=name,status=r.returncode,htmlSha256=h,log=name+'.log'))
 index.write_text(json.dumps(rows,indent=2)+'\n')
 print(name,r.returncode,flush=True)
 if r.returncode:raise RuntimeError('Verificação reprovada: '+name)
 if h!=sha256(Path('dist/chronos.html').read_bytes()).hexdigest():raise RuntimeError('Build alterada durante testes.')
