from pathlib import Path
import os,json,subprocess,hashlib,sys
root=Path(__file__).resolve().parents[1];os.chdir(root)
e=root/'docs/render-core-9/evidencias/ab-completo';e.mkdir(parents=True,exist_ok=True)
books={'antes':Path('/workspace/Chronos-Edicao8-Baseline.html'),'depois':root/'dist/chronos.html'}
sha={k:hashlib.sha256(p.read_bytes()).hexdigest() for k,p in books.items()}
assert sha['antes']=='65e0725167712789dc287fc7bcbd9d5c7ef2c2a2e44127383ed7b45841493e1e'
env=os.environ.copy();env.update(STUDIO_SECONDS='60',STUDIO_REPEATS='1',STUDIO_PRESETS='performance120',STUDIO_WIDTH='1280',STUDIO_HEIGHT='720')
rows=[]
for n,label in enumerate(['antes','depois','depois','antes','antes','depois'],1):
    output=e/f'{n:02d}-{label}.json';command=['node','tools/studio-benchmark.cjs',str(output),str(books[label])]
    with (e/f'{n:02d}-{label}.log').open('w') as log:p=subprocess.run(command,env=env,stdout=log,stderr=subprocess.STDOUT)
    rows.append({'order':n,'version':label,'status':p.returncode,'htmlSha256':sha[label],'file':str(output.relative_to(root)),'command':command})
    (e/'resultados.json').write_text(json.dumps(rows,indent=2)+'\n');print(label,n,p.returncode,flush=True)
    if p.returncode:sys.exit(p.returncode)
    data=json.loads(output.read_text());assert data['htmlSha256']==sha[label] and len(data['runs'])==1
    assert all(hashlib.sha256(p.read_bytes()).hexdigest()==sha[k] for k,p in books.items())
