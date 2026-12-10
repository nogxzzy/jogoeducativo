from pathlib import Path
import json,hashlib,subprocess,collections,statistics,html
root=Path(__file__).resolve().parents[1];d=root/'docs/performance-8';e=d/'evidencias'
sha=hashlib.sha256((root/'dist/chronos.html').read_bytes()).hexdigest();tests=json.loads((e/'resultados.json').read_text());b=json.loads((e/'benchmark.json').read_text());previous=json.loads((root/'docs/recuperacao-7/evidencias/benchmark.json').read_text())
assert len(tests)==20 and all(t['status']==0 and t['htmlSha256']==sha for t in tests)
assert b['htmlSha256']==sha and len(b['runs'])==21 and b['requested']['seconds']==60 and b['requested']['repeats']==3
caps=json.loads((d/'capturas/capturas.json').read_text());assert caps['sourceSha256']==sha
extra=json.loads((e/'complementos.json').read_text())
assert len(extra)==5 and all(t['status']==0 and t['htmlSha256']==sha for t in extra)
native=json.loads((e/'grafica-nativa.json').read_text())
ab=json.loads((e/'buffer-ab.json').read_text())
integrated=json.loads((e/'benchmark-integrado.json').read_text())
final_profile=json.loads((e/'perfil-final.json').read_text())
assert all(item['htmlSha256']==sha for item in [native,ab,integrated,final_profile])
assert integrated['downloadVerified'] and not integrated['errors'] and integrated['gl']==0
guided=integrated['report'];assert len(guided['byScene'])==12 and guided['frames']>=100
ab_old=[r['averageFps'] for r in ab['runs'] if not r['streaming']]
ab_new=[r['averageFps'] for r in ab['runs'] if r['streaming']]
last_profile=final_profile['profile']['samples'][-1]['summary']
extra_text=f'''## Ensaios complementares reais

Cinco comandos complementares terminaram com código zero e o mesmo SHA da build: diagnóstico nativo, A/B dos buffers, percurso integrado, capturas da interface e perfil final de CPU. Isso comprova sua execução, sem aprovar automaticamente a meta de FPS.

- Sem a flag que força SwiftShader, o diagnóstico nativo continuou identificando SwiftShader. A API WebGPU estava presente, mas não retornou um adaptador. Nenhuma GPU física ou nó de dispositivo gráfico foi exposto. Consulte grafica-nativa.json.
- A/B contrabalanceado de 20 s, ordem anterior/novo/novo/anterior: caminho anterior {ab_old[0]:.2f}/{ab_old[1]:.2f} FPS; caminho novo {ab_new[0]:.2f}/{ab_new[1]:.2f} FPS. Não demonstrou ganho global consistente de FPS. O resultado não valida o comportamento de bufferSubData em GPU física; o possível custo de sincronização permanece uma limitação a medir. A redução de realocações e a equivalência de pixels têm seus próprios ensaios.
- O benchmark integrado executou 60 s e registrou {guided['frames']} intervalos nas 12 vistas: {guided['summary']['fps']:.2f} FPS, média de {guided['summary']['meanFrameMs']:.2f} ms, P95 {guided['summary']['p95']:.1f} ms e P99 {guided['summary']['p99']:.1f} ms. O JSON foi baixado pelo botão real e comparado com o relatório em memória. A simulação estava pausada; não representa custo de IA. benchmark-integrado-exportado.json é o arquivo efetivamente exportado.
- O perfil final aquecido observou simulação média de {last_profile['simulation']['mean']:.2f} ms e submissão média de {last_profile['submit']['mean']:.2f} ms, P95 de {last_profile['submit']['p95']:.2f} ms. Amostra curta, com ordem de aquecimento: não corresponde ao frame time total nem constitui comparação causal de ganho. gl.finish não serve como substituto do intervalo real nesta configuração.
- As capturas Configurações/diagnóstico são imagens reais do jogo. A captura inicial do painel era precoce; foi substituída por outra após pelo menos 50 intervalos, sem inserir métricas artificiais. Nenhuma captura de UI substitui a bateria de benchmark.
'''
m=json.loads((d/'requisitos-resumo.json').read_text())
heaps=[row['heapMiB'] for run in b['runs'] for row in run['memory'] if row.get('heapMiB') is not None]
summary=[];lines=['# Medições de desempenho · edição 8','',f'Build `{sha}`. {b["platform"]}. Browser/driver, resolução efetiva, MSAA, hardware e amostras são registrados por execução no JSON. O arquivo é separado das medições históricas.','', '| Perfil | FPS médio dos 3 percursos | Faixa FPS | P95 (ms), faixa | Quadros, total |','|---|---:|---:|---:|---:|']
for name in b['requested']['presetNames']:
 runs=[r for r in b['runs'] if r['preset']==name];values=[r['averageFps'] for r in runs];p95=[r['all']['p95'] for r in runs];summary.append({'profile':name,'meanFps':statistics.mean(values),'minFps':min(values),'maxFps':max(values),'p95Min':min(p95),'p95Max':max(p95),'frames':sum(r['all']['frames'] for r in runs)})
 r=summary[-1];lines.append(f'| {name} | {r["meanFps"]:.2f} | {r["minFps"]:.2f}–{r["maxFps"]:.2f} | {r["p95Min"]:.1f}–{r["p95Max"]:.1f} | {r["frames"]} |')
lines+=['','**120 FPS não aprovados.** Todos estes ensaios foram por SwiftShader. Não há GPU física exposta nesta nuvem. As taxas baixas e contagens reduzidas limitam a robustez de lows; nenhum 0,1% low é estimado para uma amostra abaixo de 1000 quadros. O benchmark local registra n e retorna null nessa situação.','', 'A edição 7 registrou historicamente 1,20–3,07 FPS, também por software. Esses dados são apresentados com sua origem; não formam um experimento causal controlado entre datas. O ensaio cirúrgico das sombras de contato verificou zero pixels divergentes e zero realocações após aquecimento. A redução de alocações não é apresentada como prova de 120 FPS.','', 'O perfil inicial do processo de submissão aquecido registrou aproximadamente 1,34 ms médios, com simulação por volta de 0,19 ms. Esses intervalos não medem o tempo completo até apresentação. A chamada finish do diagnóstico antigo não é uma medição confiável do frame observado nesta configuração. Consultas assíncronas por passagem mediram o driver: sólidos cerca de 185–381 ms nas posições testadas; terreno cerca de 80–129 ms. Não se trata de hardware acelerado.','', 'Os dados completos de 1% low, P95/P99, máximo, transições, draw calls, triângulos, CPU de submissão, consultas de GPU, resolução e heap estão em benchmark.json, incluindo as amostras por quadro. Valores de GPU indisponíveis permanecem ausentes/nulos nos agregados. Desconsidere as consultas de uma passagem com gpuDisjoint=true, mesmo que algumas linhas brutas contenham valores anteriores ao sinal de invalidação. Heap JS, bytes de buffers e texturas não equivalem à VRAM total.','', 'A comparação de pré-passagem foi inconclusiva: false 1,30/1,55 FPS, true 1,50/1,55 FPS. Chamadas extras não tiveram benefício consistente; experimento não integrado. A medição de 20 s desse laboratório tem alcance menor que os ensaios finais de 60 s.','', 'O benchmark técnico executa a rota original de quatro setores durante exploração com simulação ativa. O benchmark integrado da edição 8 oferece um percurso guiado de 12 vistas, com simulação pausada, e outro modo de exploração normal. Esses escopos são distintos; os dados sintéticos dos testes de agendador/percurso não são métricas reais de FPS.']
(d/'PERFORMANCE_REPORT.md').write_text('\n'.join(lines)+'\n\n'+extra_text);(root/'PERFORMANCE_REPORT.md').write_text('\n'.join(lines)+'\n\n'+extra_text);(e/'resumo-perfis.json').write_text(json.dumps(summary,indent=2)+'\n')
# Scientific plot; the target remains visible without compressing the measured bars to zero.
import matplotlib;matplotlib.use('Agg')
import matplotlib.pyplot as plt
fig,ax=plt.subplots(figsize=(10,5));x=list(range(len(summary)));means=[r['meanFps'] for r in summary];ax.bar(x,means,color='#3e7b68');ax.errorbar(x,means,yerr=[[r['meanFps']-r['minFps'] for r in summary],[r['maxFps']-r['meanFps'] for r in summary]],fmt='none',ecolor='black',capsize=4);ax.axhline(120,color='#b34232',linestyle='--',label='Meta 120 FPS · não atingida');ax.set_yscale('log');ax.set_ylim(.5,180);ax.set_xticks(x,[r['profile'] for r in summary],rotation=18);ax.set_ylabel('FPS · escala logarítmica');ax.set_title('Chronos 8 · SwiftShader · três percursos de 60 s por perfil');ax.legend();fig.tight_layout();fig.savefig(d/'desempenho.png',dpi=150);plt.close(fig)
# Compare actual engine screenshots, without editing them or treating references as implementations.
parts=['<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Chronos · Preservação visual 8</title><style>body{font:18px system-ui;background:#162620;color:#eee;padding:20px}section{display:grid;grid-template-columns:1fr 1fr;gap:12px}img{width:100%}figure{margin:0}</style><h1>Preservação visual durante a otimização</h1><p>Capturas reais das builds 7 e 8 nos mesmos enquadramentos. A edição 8 preserva a arte; não é uma nova reconstrução artística. As mesmas funções de captura, horário e estação foram utilizadas. Posições/animações de entidades podem variar com a inicialização. O ensaio cirúrgico do buffer de contato teve zero pixels divergentes.</p>']
for scene in ['praca','residencial','floresta','comercio','fachada']:
 parts.append('<h2>'+scene+'</h2><section>')
 for file,label in [(f'../recuperacao-7/capturas/{scene}-limpa.jpg','Antes · edição 7'),(f'capturas/{scene}-limpa.jpg','Depois · edição 8')]:parts.append(f'<figure><figcaption>{label}</figcaption><img src="{file}" loading="lazy"></figure>')
 parts.append('</section>')
parts.append('<h2>Interface de desempenho</h2><section>')
for f in ['configuracoes-120.jpg','diagnostico.jpg']:parts.append(f'<figure><figcaption>{f}</figcaption><img src="capturas-ui/{f}"></figure>')
parts.append('</section></html>');(d/'comparacao.html').write_text('\n'.join(parts))
lo=min(r['averageFps'] for r in b['runs']);hi=max(r['averageFps'] for r in b['runs'])
report=f'''# Chronos · protocolo 8 · resultado da etapa

Implementação funcional em lab/performance-edicao8, base a98e3ee. Build SHA256 `{sha}`. A meta de 120 FPS permanece sem aprovação física e foi reprovada no ambiente de software medido. A remasterização artística integral dos protocolos anteriores não está concluída.

## Alterações efetivas

- Sombras de contato: geometria estática das casas reutilizada, círculo de contato pré-calculado, TypedArray e VBO com crescimento por capacidade. No teste, nenhuma realocação em regime estável, zero pixels divergentes em três cenas e GL sem erro.
- VBO de sprites: armazenamento persistente, atualizado com bufferSubData, sem recriar sua alocação a cada quadro. Atlas, filtragem, sprites, marca e materiais preservados.
- Seletor funcional com 30/60/90/120/144/165/240 FPS e sem limite artificial. O agendador, saneamento e seleção pela interface foram testados. A simulação permaneceu em 60 passos/s no teste de todos os limites. Movimento efetivo validado nas sete taxas de atualização testadas.
- Perfis Performance 120, Competitivo 144+ e Econômico. Performance 120 mantém os campos visuais do Alto e altera o limite; Competitivo usa os mesmos campos e remove o limite artificial. Ultra, Alto, Médio e Baixo permanecem disponíveis. O orçamento adaptativo considera a taxa escolhida.
- Painel opcional com médias, percentis, lows, driver, resolução, buffers, texturas e entidades; janela limitada a 4096 intervalos e texto atualizado a cada 750 ms. Informação indisponível não é inventada. 0,1% low exige 1000 quadros.
- Benchmark local de 12 vistas, modo de exploração com IA e modo guiado pausado, JSON e resumos por cena. O estado da partida e o horário são restaurados; o teste ignora apenas o timestamp de geração do arquivo ao comparar saves.

## Medições e limitações

{len(tests)} grupos executados com código zero. O comando de benchmark terminar sem erro significa que a medição executou, não que a meta passou. Sete perfis, três passagens de 60 s cada, aquecimento de 8 s, viewport 1280×720/DPR 1. A faixa final foi **{lo:.2f}–{hi:.2f} FPS por SwiftShader**. PERFORMANCE_REPORT.md e evidencias/benchmark.json contêm hardware e métricas completas, além das amostras por quadro. A resolução interna efetiva é registrada; o motor mantém os limites de software anteriores.

Antes histórico: edição 7, 1,20–3,07 FPS por software. Não há ganho global de FPS confiável demonstrado a partir de uma comparação causal controlada entre as datas. As correções reduzem desperdício e ampliam a instrumentação; não se afirma que converteram 1 FPS em 120 FPS.

A investigação da GPU observou o custo dominante no desenho dos sólidos. Uma pré-passagem de profundidade preservou os pixels em cinco vistas, mas o A/B contrabalanceado não demonstrou benefício consistente. Foi rejeitada para integração. O laboratório e seus limites ficam preservados. Nenhuma engine foi instalada ou migrada sem prova de benefício.

Memória: o heap JavaScript observado ficou entre {min(heaps):.1f} e {max(heaps):.1f} MiB. Consulte a série completa heapMiB e os caches no JSON; o intervalo isolado não prova ausência absoluta de vazamento. Não existe medição confiável de VRAM total pela API utilizada. CPU de submissão e consultas do driver não representam a mesma coisa. O diagnóstico seguro sem forçar seleção de software está em evidencias/grafica-nativa.json quando executado. Os ensaios técnicos são headless; não se extrapola uma equivalência de desempenho com navegador visível ou GPU física.

## Preservação e revisão

Os 11 recursos do manifesto artístico da edição 7 permaneceram com os mesmos hashes, incluindo atlas, modelos, árvores e vetor IFPI. Nenhuma casa, personagem, animal, monstro, mapa ou sistema foi removido para fabricar um ganho. Saves, missões, colisões e interfaces foram reexercitados. comparacao.html mostra capturas reais; o padrão artístico das referências anteriores ainda não recebeu aceite integral.

As doze frentes de revisão estão em CICLOS.md. A compatibilidade de Three.js/WebGPU/Babylon/Pixi/Phaser, física, workers/WASM e compressão está em TECNOLOGIAS.md. Trata-se de avaliação arquitetônica, sem alegar benchmarks de backends não implementados. Novos cinco LODs gerais, streaming assíncrono completo e controlador novo de resolução dinâmica permanecem pendentes; a adaptação existente foi preservada.

A matriz por linhas tem {m['enunciadosSegmentadosPorLinha']} enunciados, dos quais {m['contextos']} papéis de contexto são excluídos do denominador. Há {m['requisitosAplicaveis']} aplicáveis, com estados {json.dumps(m['estados'],ensure_ascii=False)}. A conformidade estritamente validada é {m['conformidadeValidadaPercentual']:.2f}% nessa matriz, mantendo bloqueados no denominador. A segmentação inclui listas ainda sem revisão semântica individual; não é uma certificação de todos os requisitos ou protocolos anteriores. Nenhum requisito abrangente recebe aprovação por simples menção.

## Ferramentas e arquivos

Utilizados: Git/GitHub para continuidade/versionamento; Context7 para documentação WebGL; Superpowers para investigação e verificação; Playwright e Chromium para regressão/capturas/perfil; Python/openpyxl/Matplotlib para rastreabilidade e gráficos. Sites hospeda a candidata privada quando a implantação for confirmada. Não houve produção paga, telemetria PostHog, mensagens externas, geração FAL/Higgsfield/Adobe, trabalho Figma/Canva ou validação Replit/Vercel nesta etapa; não são contabilizados como executados.

Principais arquivos: src/remaster-renderer.js, settings.js, input.js, evolution-diagnostics.js, performance-metrics.js, local-benchmark.js, combat-budget.js, shell.html, modules.txt e os testes/ferramentas de performance. A lista completa fica em arquivos-modificados.txt. Os shaders finais e os assets de arte foram preservados.

## Para o tester

Leia GUIA-TESTER.md. Escolha o backend Remaster 2.5D, mantenha resolução/estação/partida consistentes, selecione o perfil e faça três medições. Para 120 FPS reais, o monitor e a GPU precisam suportar a apresentação. O seletor de FPS não pode aumentar a frequência física de um monitor de 60 Hz. Baixe o JSON local e preserve sua partida exportada.

Pendências: medir hardware de referência com aceleração real, alcançar o orçamento de 8,33 ms com evidências, concluir a avaliação artística anterior e implementar apenas futuras otimizações que mostrem benefício. Esta etapa não recebe aprovação definitiva de performance.
'''
(d/'RELATORIO.md').write_text(report+'\n'+extra_text)
(root/'TEST_REPORT.md').write_text('# Testes da edição 8\n\n'+f'Build {sha}. '+str(len(tests))+' grupos e cinco ensaios complementares com código zero; benchmark abaixo da meta.\n\n'+''.join('- '+t['teste']+': `'+ ' '.join(t['command'])+'`\n' for t in tests+extra)+'\nEvidências e limites em docs/performance-8/RELATORIO.md.\n')
(root/'PROGRESS.md').write_text(f'# Progresso real de Chronos\n\nA edição 8 parte de a98e3ee em lab/performance-edicao8. Foram implementados buffers reutilizáveis, limites até 240 FPS/sem limite, novos perfis, painel opcional e benchmark de 12 vistas. Build {sha}. Vinte grupos executaram com código zero, com medições reais por software abaixo da meta. 120 FPS físicos não aprovados.\n\nLeia docs/performance-8/RELATORIO.md, PROGRESSO.md, requisitos.xlsx e GUIA-TESTER.md. O cenário e os 11 recursos do manifesto artístico foram preservados. Arte e exigências abrangentes dos protocolos anteriores permanecem pendentes. A implantação privada e o checkpoint são registrados nas evidências quando confirmados.\n')
(root/'REQUIREMENTS.md').write_text('# Requisitos de Chronos\n\nO documento 2.0 e os protocolos anteriores permanecem preservados. A edição 8, em docs/performance-8/PROTOCOLO-8.md, eleva a meta para 120 FPS em hardware compatível. A matriz por enunciados está em requisitos.tsv/requisitos.xlsx; não há aprovação sem evidências. FPS configurável não é FPS atingido. O motor HD-2.5D e os sistemas originais devem ser mantidos.\n')
(root/'GRAPHICS_AUDIT.md').write_text('# Auditoria gráfica\n\nA edição 8 preserva a arte da edição 7 e otimiza buffers/instrumentação. Onze recursos com hashes intactos. Experimento de pré-passagem rejeitado por benefício inconsistente. comparacao.html e capturas reais em docs/performance-8. A remasterização artística integral permanece pendente.\n')
(root/'VISUAL_COMPARISON.md').write_text('# Comparação real\n\nAbra docs/performance-8/comparacao.html para as mesmas vistas das edições 7 e 8 e a nova interface técnica. Arquivos artísticos preservados; nenhuma nova reconstrução artística é alegada. Testes de buffer registraram zero pixels divergentes nas cenas verificadas. As referências obrigatórias anteriores continuam em docs/reconstrucao/referencias.\n')
p=root/'AGENTS.md';s=p.read_text();line='\nA edição 8 fica em lab/performance-edicao8. Consulte docs/performance-8/PROGRESSO.md e RELATORIO.md. tools/qa-performance8.py registra os grupos sequencialmente em diretório próprio. CHRONOS_EVIDENCE_DIR direciona saídas de indexação/lotes; VISIBILITY_REPORT direciona o ensaio de oclusão. Não sobrescreva evidências históricas. Os dados sintéticos de agendamento/métricas não são FPS reais. Preserve os buffers persistentes e a separação entre taxa de simulação e renderização. A pré-passagem de profundidade foi rejeitada, sem benefício comprovado. A meta atual é 120 FPS em hardware compatível, ainda sem aprovação física.\n'
if line.strip() not in s:p.write_text(s+line)
changed=subprocess.check_output(['git','diff','--name-only','a98e3ee'],cwd=root,text=True).splitlines();new=subprocess.check_output(['git','ls-files','--others','--exclude-standard'],cwd=root,text=True).splitlines();(d/'arquivos-modificados.txt').write_text('\n'.join(sorted(set(changed+new)))+'\n')
print('Relatórios finais gerados para',sha)
