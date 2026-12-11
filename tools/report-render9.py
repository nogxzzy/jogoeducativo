from pathlib import Path
import json,hashlib,statistics,math,subprocess
root=Path(__file__).resolve().parents[1];d=root/'docs/render-core-9';e=d/'evidencias'
sha=hashlib.sha256((root/'dist/chronos.html').read_bytes()).hexdigest()
tests=json.loads((e/'resultados.json').read_text())
assert len(tests)==30 and all(t['status']==0 and t['htmlSha256']==sha for t in tests)
final=json.loads((e/'benchmark.json').read_text());assert final['htmlSha256']==sha and len(final['runs'])==21
assert final['requested']['seconds']==60 and final['requested']['repeats']==3
abrows=json.loads((e/'ab-completo/resultados.json').read_text());assert len(abrows)==6 and all(r['status']==0 for r in abrows)
runs={'antes':[],'depois':[]}
for r in abrows:
    data=json.loads((root/r['file']).read_text());assert data['htmlSha256']==r['htmlSha256']
    assert data['requested']['seconds']==60 and len(data['runs'])==1
    if r['version']=='depois':assert r['htmlSha256']==sha
    runs[r['version']]+=data['runs']
assert all(len(v)==3 for v in runs.values())
pixels=json.loads((e/'programas-pixels.json').read_text());assert pixels['htmlSha256']==sha and len(pixels['rows'])==7
assert all(r['different']==0 and r['gl']==[0,0] and r['optimized']['variantDraws']>0 for r in pixels['rows'])
assets=json.loads((d/'assets-preservados.json').read_text());assert len(assets)==11 and all(r['unchanged'] for r in assets)
def mean(a):return statistics.fmean(a) if a else None
def quantile(a,p):return sorted(a)[max(0,math.ceil(len(a)*p)-1)] if a else None
def summarize(items):
    rows=[v for r in items for v in r['samples']];dt=[v['dt'] for v in rows if v.get('dt') is not None and v['dt']>0]
    worst=sorted(dt,reverse=True)[:max(1,math.ceil(len(dt)*.01))]
    gpu=[v['gpu'] for r in items if not r['gpuDisjoint'] for v in r['samples'] if v.get('gpu') is not None]
    heaps=[v['heapMiB'] for r in items for v in r['memory'] if v.get('heapMiB') is not None]
    return {'runs':len(items),'frames':sum(r['all']['frames'] for r in items),'fps':sum(r['all']['frames'] for r in items)*1000/sum(r['elapsed'] for r in items),
      'fpsMin':min(r['averageFps'] for r in items),'fpsMax':max(r['averageFps'] for r in items),
      'medianFps':1000/quantile(dt,.5),'low1':1000/mean(worst),'meanFrameMs':mean(dt),'p95':quantile(dt,.95),'p99':quantile(dt,.99),
      'calls':mean([v['calls'] for v in rows]),'triangles':mean([v['triangles'] for v in rows]),'cpuMs':mean([v['cpu'] for v in rows]),'gpuDriverMs':mean(gpu),
      'heapMeanMiB':mean(heaps),'heapMinMiB':min(heaps) if heaps else None,'heapMaxMiB':max(heaps) if heaps else None,
      'pixels':sorted({tuple(v['pixels']) for v in rows}),'npcsLoaded':sorted({v['npcsLoaded'] for v in rows if 'npcsLoaded' in v}),
      'enemiesLoaded':sorted({v['enemiesLoaded'] for v in rows if 'enemiesLoaded' in v}),'animalsLoaded':sorted({v['animalsLoaded'] for v in rows if 'animalsLoaded' in v})}
a,b=summarize(runs['antes']),summarize(runs['depois']);gain=(b['fps']/a['fps']-1)*100
assert a['pixels']==b['pixels']
def fmt(v):return 'indisponível' if v is None else f'{v:.2f}'
def delta(k):return 'indisponível' if a[k] in (None,0) or b[k] is None else f'{(b[k]/a[k]-1)*100:+.1f}%'
table=['| Métrica | Edição 8 | Edição 9 | Variação |','|---|---:|---:|---:|']
for label,k in [('FPS médio, quadros/tempo','fps'),('FPS mediano, inverso do frame mediano','medianFps'),('1% low, FPS','low1'),('Frame time médio, ms','meanFrameMs'),('Frame time P95, ms','p95'),('Frame time P99, ms','p99'),('Draw calls por quadro','calls'),('Triângulos por quadro','triangles'),('CPU de submissão/instrumentação, ms','cpuMs'),('Timer do driver por software, ms','gpuDriverMs'),('Heap JS médio, MiB','heapMeanMiB')]:table.append(f'| {label} | {fmt(a[k])} | {fmt(b[k])} | {delta(k)} |')
table.append(f'| Heap JS observado, MiB | {fmt(a["heapMinMiB"])}–{fmt(a["heapMaxMiB"])} | {fmt(b["heapMinMiB"])}–{fmt(b["heapMaxMiB"])} | série, sem somar à VRAM |')
comparison='\n'.join(table)
summaries={name:summarize([r for r in final['runs'] if r['preset']==name]) for name in final['requested']['presetNames']}
(e/'resumo-comparativo.json').write_text(json.dumps({'htmlSha256':sha,'gainPercent':gain,'before':a,'after':b,'finalProfiles':summaries},ensure_ascii=False,indent=2)+'\n')
performance=['# Desempenho real · edição 9','',comparison,'',f'A/B contrabalanceado antes/depois/depois/antes/antes/depois. Três passagens de 60 s por versão, 8 s de aquecimento, perfil Performance 120. Ganho agregado observado: {gain:+.1f}%. Backend SwiftShader, sem GPU física. Resolução efetiva {a["pixels"]}; viewport 1280×720/DPR 1. Hardware, navegador, amostras e transições estão em ab-completo/.','',
'A rota inclui praça, cais, floresta e residências à noite, com simulação ativa. Cada passagem do A/B inicia um contexto novo. A simulação mantém o limite de recuperação de tempo do jogo; a baixa taxa por software pode produzir estados de NPCs distintos por tempo de parede. Os A/B de renderização congelada isolam as intervenções; a rota ativa mede o jogo combinado. Os custos isolados não são somados. A bateria de sete perfis é uma sessão contínua: eventos e rotinas seguem ativos. Seus valores não isolam exclusivamente o custo gráfico de cada preset. Contagens de entidades carregadas estão nas amostras.','',
'CPU da tabela inclui submissão/API/instrumentação, não apenas lógica de jogo. O timer é do driver por software, não uma GPU física. CPU e GPU podem se sobrepor. Heap não equivale à VRAM total. O 0,1% low exige pelo menos 1000 intervalos por amostra e permanece indisponível abaixo disso. Nenhuma taxa foi interpolada.','',
'## Sete perfis · três passagens de 60 s cada','', '| Perfil | FPS agregado | Faixa por passagem | P95, ms | Framebuffer | Quadros |','|---|---:|---:|---:|---|---:|']
for name,r in summaries.items():
    resolution=' / '.join(f'{w}×{h}' for w,h in r['pixels'])
    performance.append(f'| {name} | {r["fps"]:.2f} | {r["fpsMin"]:.2f}–{r["fpsMax"]:.2f} | {r["p95"]:.1f} | {resolution} | {r["frames"]} |')
performance+=['','**120 FPS não aprovados.** A melhoria na nuvem não demonstra o desempenho da GPU do usuário. A cena mínima mediu aproximadamente 46 FPS neste ambiente, sem representar um teto universal de hardware. O benchmark local permite medir na máquina do tester.']
(d/'PERFORMANCE_REPORT.md').write_text('\n'.join(performance)+'\n');(root/'PERFORMANCE_REPORT.md').write_text('\n'.join(performance)+'\n')
# Exportable scientific plot, separate from actual game screenshots.
import os
os.environ.setdefault('MPLCONFIGDIR','/tmp/chronos-matplotlib')
import matplotlib;matplotlib.use('Agg')
import matplotlib.pyplot as plt
fig,ax=plt.subplots(figsize=(9,5));values=[a,b];means=[r['fps'] for r in values]
ax.bar([0,1],means,color=['#86795c','#3e7b68']);ax.errorbar([0,1],means,yerr=[[r['fps']-r['fpsMin'] for r in values],[r['fpsMax']-r['fps'] for r in values]],fmt='none',ecolor='black',capsize=5)
ax.axhline(120,color='#b34232',linestyle='--',label='Meta 120 FPS · não atingida');ax.set_yscale('log');ax.set_ylim(.5,180);ax.set_xticks([0,1],['Edição 8','Edição 9']);ax.set_ylabel('FPS · escala logarítmica');ax.set_title('A/B real · SwiftShader · três passagens de 60 s por versão');ax.legend();fig.tight_layout();fig.savefig(d/'desempenho-ab.png',dpi=150);plt.close(fig)
integrated=json.loads((e/'benchmark-integrado.json').read_text());assert integrated['htmlSha256']==sha and integrated['downloadVerified']
stress=json.loads((e/'estabilidade-cache.json').read_text());assert stress['htmlSha256']==sha and len(stress['laps'])==3
native=json.loads((e/'grafica-nativa-final.json').read_text());assert native['htmlSha256']==sha
captures=json.loads((d/'capturas/capturas.json').read_text());assert captures['sourceSha256']==sha
minfps=min(r['averageFps'] for r in final['runs']);maxfps=max(r['averageFps'] for r in final['runs'])
report=f'''# Chronos · edição 9 · recuperação do núcleo gráfico

Build SHA256 `{sha}`. Branch lab/render-core-edicao9, base c86250e. A versão mantém Chronos e seus sistemas; não reinicia o projeto. Há ganho mensurável nos ensaios por software, sem aprovação de 120 FPS em hardware físico. A remasterização artística integral dos protocolos anteriores continua pendente.

## Resultado comparativo

{comparison}

Ganho agregado no A/B completo: **{gain:+.1f}%**. Foram três passagens de 60 s por versão, em ordem contrabalanceada, com a mesma rota, preset, resolução e backend. Consulte PERFORMANCE_REPORT.md e os dados brutos, incluindo limites de interpretação. A faixa dos 21 percursos finais dos sete perfis foi {minfps:.2f}–{maxfps:.2f} FPS. Nada disso aprova 120 FPS; o ambiente continua usando SwiftShader.

## Implementação efetiva

1. O shader monolítico foi preservado como fallback e passou a ter programas especializados por estado discreto: qualidade, sombras, água, clareira, reflexão, recorte, vento e presença de luzes locais. As fórmulas de materiais, iluminação, água, névoa e cor permanecem iguais.
2. O cache LRU mantém até 24 programas. Usa conclusão não bloqueante via KHR quando disponível. Este navegador não oferece a extensão: o primeiro uso é síncrono e reutilizado; esse custo não é escondido. O caminho assíncrono teve sinal de conclusão emulado em teste, sem alegar disponibilidade real da extensão. Falhas mantêm o programa original.
3. Uma consulta conservadora de sobreposição projetada evita aplicar o shader com recorte a grupos que não podem cobrir o jogador, companheiro ou NPC focado. Ela inclui margem para vento. Não remove árvores, casas, personagens ou polígonos. Nos A/B curtos da praça, os triângulos permaneceram iguais e as chamadas passaram de 13 para 10.
4. Uniforms comuns são reutilizados por programa e quadro. Reflexos, rotor e sombras de contato recebem o estado correto de seu programa; os passes continuam separados da simulação.
5. O caminho de erro de compilação agora descarta shaders e programas parciais. O teste de falha injetada reproduziu dois shaders criados e nenhum descartado; após correção, dois criados e dois descartados. O fallback e a expulsão de cache foram exercitados.
6. O benchmark guiado corrigiu a iluminação da vista noturna, que antes mudava o relógio com dt zero sem atualizar a luz. Todos os valores atmosféricos anteriores, inclusive transições, são restaurados ao terminar. O JSON informa aquecimento, duração solicitada, mediana e uso efetivo do cache. O schema permanece compatível, version 8/revision 9.

## Investigação e intervenções rejeitadas

Cena mínima no mesmo RemasterScene: aproximadamente 46 FPS, uma geometria simples, câmera e loop, sem simulação. Herda recursos já carregados e não é um ensaio de memória vazia. Cena completa congelada: aproximadamente 1,9 FPS; retirar sólidos apenas no laboratório: 6,5; retirar terreno: 2,3. Um shader de cor simples chegou a 8,5 FPS, com perda visual, e foi rejeitado.

Retirar isoladamente amostragem de sombras, textura, sRGB ou normal derivada não demonstrou benefício robusto. Ordenar por proximidade aumentou chamadas sem ganho. Não foram integrados. A especialização curta da praça passou de cerca de 1,99 para 2,58–2,63 FPS; o núcleo integrado de 1,97 para 2,81–2,82; a consulta de recorte de 2,78–2,82 para 3,34–3,36. São escopos congelados, distintos do A/B completo acima.

O perfil V8 de 20 s observou cerca de 19,56 s idle, TaskDuration 0,64 s e ScriptDuration 0,20 s. Isso não mede o trabalho do driver em outros processos. O custo dominante observado por software não era a IA em JavaScript. Não houve reescrita sem evidência de benefício da física, história, missões ou NPCs, nem migração indiscriminada de engine.

## Preservação e testes

Os 11 recursos do manifesto artístico mantêm os hashes, incluindo poses, atlas, arquitetura, botânica e vetor oficial IFPI. Nenhuma nova produção artística é alegada. Sete comparações do framebuffer tiveram **zero pixels divergentes**, incluindo reflexos, noite, inverno e perfil baixo. O sétimo caso cobre o limiar de luz 0,74: uma divergência de precisão JS/GLSL foi reproduzida e corrigida com classificação float32.

{len(tests)} grupos terminaram com código zero, incluindo npm test, reconstrução, colisões, salvamento, studio, mira, visibilidade, restauração de contexto e benchmark integrado com download real de JSON. O código zero de um benchmark comprova execução, não aceite de FPS. A estabilidade exercitou 48 mudanças de região/preset, três submissões por caso, cache limitado e três amostras de heap após GC explícito. Isso não prova ausência absoluta de vazamentos.

O percurso integrado teve {integrated['report']['frames']} intervalos e {integrated['report']['summary']['fps']:.2f} FPS; simulação pausada. Não confundir com a rota técnica com simulação ativa. resultad​os.json e os logs identificam comandos, hashes e resultados.

## Limitações e portões abertos

Sem GPU física exposta; WebGPU não retornou adaptador. Quota de CPU equivalente a duas CPUs, afinidade de três threads e limite de memória do container de 8 GiB. O total virtual informado pelo sistema operacional é registrado separadamente. Meta de 120 FPS, 1% low próximo de 100 e P95 próximo de 8,33 ms não aprovados. Compilação paralela real e desempenho em GPU física aguardam teste no computador do usuário. O primeiro uso síncrono de variantes em navegadores sem KHR pode produzir picos; os dados de transição não foram omitidos.

Nem todos os 20 sistemas receberam benchmarks independentes; o isolamento priorizou os componentes dominantes e o perfil de CPU. Streaming amplo, novos LODs gerais, comparação executável com Three/Babylon/WebGPU e reconstrução completa de IA/física não foram implementados. Os recursos existentes de agrupamento, indexação, culling e navegação foram preservados e reexercitados. A fidelidade artística obrigatória dos protocolos anteriores continua sem aprovação global.

## Ferramentas e entrega

Uso real: Git/GitHub, Context7 (documentação WebGL/CDP/KHR), Superpowers (depuração, testes e verificação), Playwright/Chromium/CDP, Python e Matplotlib quando o gráfico for gerado. Sites hospeda a candidata privada apenas após confirmação da implantação. FAL, Adobe, Higgsfield, Figma, Canva, Replit, Vercel e PostHog não foram contabilizados como usados nesta etapa. Nenhum crédito pago, nova telemetria ou comunicação externa foi executado.

Arquivos principais: src/remaster-programs.js, src/remaster-shaders.js, src/remaster-renderer.js, src/local-benchmark.js, src/performance-metrics.js, modules.txt e os novos testes/ferramentas. Arquivos e evidências completas ficam nesta branch. Abra GUIA-TESTER.md e comparacao.html. Não mesclar no main nem considerar o protocolo integralmente concluído sem os portões pendentes.
'''
matrix=json.loads((d/'requisitos-resumo.json').read_text())
report+=f"\n## Rastreabilidade conservadora\n\n{matrix['enunciadosPorLinha']} enunciados textuais, incluindo tabelas. Estados: {matrix['estados']}. Parcela estritamente validada: {matrix['validadoPercentual']:.2f}%, mantendo bloqueados e pendentes no denominador. Não aplicáveis: {matrix['naoAplicaveis']}. A segmentação por linhas ainda exige revisão semântica dos compostos; não certifica os protocolos anteriores. Veja requisitos.tsv/requisitos.xlsx.\n"
heaps=[lap['heapAfterGcMiB'] for lap in stress['laps']]
report+=f"\nMemória: o heap médio amostrado no A/B variou {delta('heapMeanMiB')}; o aumento não foi omitido. performance.memory é aproximada e pode apresentar valores cacheados. O ensaio separado com GC explícito observou {[round(v,2) for v in heaps]} MiB. Métodos e escopos diferentes; não se interpreta isso como queda da mesma série nem como VRAM total.\n"
if (e/'implantacao.json').exists():
    deployment=json.loads((e/'implantacao.json').read_text());assert deployment['status']=='succeeded' and deployment['htmlSha256']==sha
    report+='\n## Implantação confirmada\n\nCandidata privada: '+deployment['url']+'. Deploy '+deployment['id']+', fonte do Site '+deployment['siteSourceCommit']+'. Mesmo hash dos testes e reconstrução independente. Audiência restrita ao proprietário, sem alteração do Site original ou main do GitHub.\n'
(d/'RELATORIO.md').write_text(report.replace('resultad​os','resultados'))
(root/'TEST_REPORT.md').write_text('# Testes · edição 9\n\n'+f'Build `{sha}`. {len(tests)} grupos com código zero. Meta 120 FPS não aprovada.\n\n'+''.join('- '+t['teste']+': `'+ ' '.join(t['command'])+'`\n' for t in tests)+'\nLimites e evidências: docs/render-core-9/RELATORIO.md.\n')
(root/'PROGRESS.md').write_text(f'# Progresso real de Chronos\n\nEdição 9, base c86250e, branch lab/render-core-edicao9. Cache de shaders por estado e consulta conservadora de recorte implementados. Ganho agregado {gain:+.1f}% no A/B completo por SwiftShader, três passagens de 60 s por versão. 30 grupos com código zero; nenhum aceite de 120 FPS. Build {sha}.\n\nLeia docs/render-core-9/RELATORIO.md e GUIA-TESTER.md. Arte preservada, reconstrução artística anterior pendente. O registro da implantação privada fica em evidencias/implantacao.json quando confirmado.\n')
(root/'GRAPHICS_AUDIT.md').write_text('# Auditoria gráfica\n\nEdição 9 preserva materiais e geometria, especializa programas e limita o recorte a grupos relevantes. Sete comparações de framebuffer com zero divergências, incluindo o limiar de luz. Onze recursos artísticos com hashes intactos. Não é aceite da remasterização artística integral. Evidências em docs/render-core-9.\n')
(root/'VISUAL_COMPARISON.md').write_text('# Comparação real\n\nAbra docs/render-core-9/comparacao.html. Capturas reais das edições 8 e 9; nenhuma imagem gerada é tratada como gameplay. A edição 9 preserva a arte e muda a execução. Comparações de pixels e tabela de desempenho estão no relatório.\n')
(d/'PROGRESSO.md').write_text(f'# Progresso verificável · edição 9\n\nBuild {sha}. 30 grupos com código zero; A/B de seis passagens e bateria de 21 percursos concluídos. Ganho agregado {gain:+.1f}% em SwiftShader. 120 FPS não aprovados. Cache de shaders, consulta de recorte, descarte em erro e benchmark corrigido estão implementados; sete vistas com zero pixels divergentes.\n\nVeja RELATORIO.md, PERFORMANCE_REPORT.md, GUIA-TESTER.md, comparacao.html e os dados brutos. Arte e requisitos abrangentes ainda pendentes permanecem abertos.\n')
parts=['<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Chronos 9 · comparação real</title><style>body{font:18px system-ui;background:#172a24;color:#eee;padding:24px}section{display:grid;grid-template-columns:1fr 1fr;gap:16px}figure{margin:0}img{width:100%}</style><h1>Chronos 8 e 9 · arte preservada</h1><p>Capturas reais com os mesmos enquadramentos, horário e estação. Posições de entidades podem variar na inicialização. A comparação controlada do framebuffer teve zero pixels divergentes em sete casos. A edição 9 não é uma reconstrução artística nova.</p>']
for scene in ['praca','residencial','comercio','floresta','fachada']:
    parts.append('<h2>'+scene+'</h2><section>')
    for src,label in [(f'../performance-8/capturas/{scene}-limpa.jpg','Antes · edição 8'),(f'capturas/{scene}-limpa.jpg','Depois · edição 9')]:parts.append(f'<figure><figcaption>{label}</figcaption><img loading="lazy" src="{src}"></figure>')
    parts.append('</section>')
parts.append('</html>');(d/'comparacao.html').write_text('\n'.join(parts))
changes=subprocess.check_output(['git','diff','--name-only','c86250e'],cwd=root,text=True).splitlines();new=subprocess.check_output(['git','ls-files','--others','--exclude-standard'],cwd=root,text=True).splitlines();(d/'arquivos-modificados.txt').write_text('\n'.join(sorted(set(changes+new)))+'\n')
print(json.dumps({'sourceSha256':sha,'groups':len(tests),'controlledGainPercent':gain,'beforeFps':a['fps'],'afterFps':b['fps'],'target120Approved':False},ensure_ascii=False))
