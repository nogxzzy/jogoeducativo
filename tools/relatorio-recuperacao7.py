from pathlib import Path
import json,hashlib,collections,subprocess,shutil,statistics
root=Path(__file__).resolve().parents[1];d=root/'docs/recuperacao-7';e=d/'evidencias'
sha=hashlib.sha256((root/'dist/chronos.html').read_bytes()).hexdigest()
results=json.loads((e/'resultados.json').read_text());assert len(results)==16 and all(r['status']==0 and r['htmlSha256']==sha for r in results),'Validação final incompleta ou hash divergente'
bench=json.loads((e/'benchmark.json').read_text());assert bench['htmlSha256']==sha and len(bench['runs'])==12
matrix=json.loads((d/'requisitos-resumo.json').read_text());origin=json.loads((d/'capturas/capturas.json').read_text());assert origin['sourceSha256']==sha
old=root/'docs/reconstrucao-6/relatorios-raiz';old.mkdir(exist_ok=True)
files=['AGENTS.md','REQUIREMENTS.md','PROGRESS.md','GRAPHICS_AUDIT.md','ASSET_MANIFEST.md','TEST_REPORT.md','PERFORMANCE_REPORT.md','VISUAL_COMPARISON.md']
for name in files:
 p=root/name
 if p.exists() and not (old/name).exists():shutil.copy2(p,old/name)
assetpaths=['src/recovery-architecture.js','src/recovery-botany.js','art/bjorn-poses.png','art/agnes-poses.png','art/bjorn-detail.webp','art/agnes-detail.webp','art/remaster-modelos.glb','art/institucional/ifpi-vertical-oficial.ai','art/institucional/ifpi-assinatura-oficial.svg','art/institucional/ifpi-simbolo-oficial.svg','art/institucional/ifpi-simbolo-oficial.png']
assets={'housesRebuilt':8,'worldHousesPreserved':28,'newTreeFamilies':2,'glbMeshes':41,'heroPosesPreserved':1664,'faunaFramesPreservedNotNew':1480,'htmlSha256':sha,'assets':[{'path':p,'bytes':(root/p).stat().st_size,'sha256':hashlib.sha256((root/p).read_bytes()).hexdigest(),'origin':'Vetor oficial publicado pelo IFPI e derivações sem redesenho' if 'institucional/' in p else 'Produção local sobre o projeto existente; funções procedurais/atlas/exportação','tool':'PyMuPDF' if 'institucional/' in p else 'Python/Pillow' if p.endswith(('.png','.webp')) else 'JavaScript/motor Chronos','license':'Marca institucional; a página de origem não declara uma licença aberta para a identidade' if 'institucional/' in p else 'Autoria local/projeto existente; sem nova licença externa atribuída','integration':'Incorporado na build' if not p.endswith(('.ai','.glb')) else 'Fonte institucional preservada' if p.endswith('.ai') else 'Biblioteca de intercâmbio; não carregada em runtime'} for p in assetpaths]}
(d/'assets.json').write_text(json.dumps(assets,indent=2,ensure_ascii=False)+'\n')
changed=subprocess.check_output(['git','diff','--name-only','554548d'],cwd=root,text=True).splitlines();new=subprocess.check_output(['git','ls-files','--others','--exclude-standard'],cwd=root,text=True).splitlines();(d/'arquivos-modificados.txt').write_text('\n'.join(sorted(set(changed+new)))+'\n')
perf=['# Desempenho real · recuperação 7','',f'Build SHA256: `{sha}`. Chromium 151, Linux, CPU {bench["platform"]["cpu"]}, {bench["platform"]["availableThreads"]} threads disponíveis, RAM do ambiente {bench["platform"]["ramGiB"]} GiB. Viewport 1280×720, DPR 1. Resolução interna muda conforme preset e limite de software. Todos os doze ensaios abaixo usam SwiftShader, MSAA 4, sem GPU física. Três percursos de 60 s por preset, com aquecimento de 8 s.','', '| Passe | Preset | Quadros | FPS observado | Média entre quadros (ms) | 1% low FPS | P95 (ms) | P99 (ms) | Draw calls médias |','|---|---|---:|---:|---:|---:|---:|---:|---:|']
for r in bench['runs']:
 a=r['all'];perf.append(f'| {r["pass"]} | {r["preset"]} | {a["frames"]} | {r["averageFps"]:.2f} | {1000/a["fpsFromIntervals"]:.2f} | {a["low1"]:.2f} | {a["p95"]:.2f} | {a["p99"]:.2f} | {a["calls"]:.2f} |')
perf+=['','A meta de 60–90 FPS **não foi atingida nestes ensaios**. A ausência de GPU física impede validar o objetivo no computador do usuário. Não houve ganho de FPS confiável demonstrado em relação à edição anterior: as amostras variam e a nova vegetação acrescenta geometria. Não extrapolar estes números para uma placa gráfica real. As métricas por cena, consultas de GPU, amostras e heap ficam em evidencias/benchmark.json. As taxas muito baixas por software limitam o número de quadros e a robustez de 1% lows; leia a contagem de amostras, sem atribuir precisão de hardware físico a estes percentis. Heap JavaScript não equivale à memória total da GPU.','', 'O ensaio controlado de lotes móveis reduziu 60→12 chamadas e preservou os pixels. A indexação reduziu aproximadamente 40–50% dos buffers de geometria nas três vistas verificadas, preservando atributos, triângulos e pixels; isso não é uma medição de redução da VRAM total nem prova de 60 FPS. Caches mantêm limites de 24 MiB de fontes CPU e 16 MiB de lotes GPU, além dos limites de objetos.','', 'Reprodução: `PLAYWRIGHT_BROWSERS_PATH=/tmp/chronos-browsers STUDIO_SECONDS=60 STUDIO_REPEATS=3 npm run bench:studio -- docs/recuperacao-7/evidencias/benchmark.json`. Esse comando força software por padrão. `STUDIO_GPU=native` remove a opção de SwiftShader; a saída ainda deve identificar o renderizador observado. Para teste pessoal, use o benchmark no menu conforme GUIA-TESTER.md. O preset Baixo preserva o limite de 30 FPS do projeto; use Alto/Ultra e limite compatível para investigar 60–90 FPS.']
(d/'PERFORMANCE_REPORT.md').write_text('\n'.join(perf)+'\n');(root/'PERFORMANCE_REPORT.md').write_text('\n'.join(perf)+'\n')
tests=['# Testes da recuperação 7','',f'Build `{sha}`. {len(results)} grupos executados, {sum(r["status"]==0 for r in results)} com código zero. Isto não equivale à aprovação integral da arte nem da meta de FPS. O comando de benchmark executou e registrou resultados abaixo da meta.','', '| Grupo | Código | Comando |','|---|---:|---|']
for r in results:tests.append(f'| {r["teste"]} | {r["status"]} | `{" ".join(r["command"])}` |')
tests+=['','O grupo npm test contém 19 scripts. Reconstrução reúne oito scripts para movimento, colisões, poses, trajes, fauna, missões, lotes e navegação no rio. As asserções cobrem situações específicas, não provam ausência absoluta de bugs. O teste de colisões verifica 109 verificações contra paredes, 27 varreduras e oito animais no conjunto informado pelo log. Compare as quantidades com evidencias/reconstrucao.log.','', 'Novas regressões: indexação bit a bit de atributos/índices 16/32 bits; três cenas com zero pixels divergentes; lotes móveis com zero pixels divergentes; ordem de upload do atlas; ciclo de benchmark/resize/cancelamento/IA; interface móvel sem painel encobrindo jogo; símbolo vetorial sem espelhamento; visibilidade de mais de 99% dos pixels do herói atrás de dois telhados altos.','', 'A fixture de combate foi corrigida: o alvo podia morrer por um crítico antes do teste do segundo ataque. Um caso separado valida a recusa contra alvo derrotado. Doze sementes passaram no ensaio específico preservado em evidencias/combate-sementes-corrigido.log. O jogo não recebeu uma falsa correção de combate.','', 'Falhas anteriores preservadas: evidencias/oclusao-antes.*, benchmark-mobile-antes.log, combate-semente3-detalhe.log e laboratorio/floresta/. As candidatas intermediárias e suas métricas ficam em evidencias/candidata-indexada e candidata-5998. Nenhuma é apresentada como aprovação da build final.']
(d/'TEST_REPORT.md').write_text('\n'.join(tests)+'\n');(root/'TEST_REPORT.md').write_text('\n'.join(tests)+'\n')
(root/'PROGRESS.md').write_text(f'''# Progresso real de Chronos

A recuperação 7 parte de 554548d na branch local lab/recuperacao-edicao7. O motor HD-2.5D, a história, as identidades, missões, inventário e saves foram preservados. A versão anterior e seus documentos permanecem disponíveis. Não há migração para outra engine nem integração da candidata na branch principal.

Implementado: oito casas com novas malhas, duas famílias de árvores, vetor institucional oficial nas roupas/inspeção, buffers indexados, lotes reutilizáveis em movimento, upload antecipado do atlas, benchmark exportável e correção de oclusão em telhados altos. O total de casas continua 28. Arte de NPCs/monstros/animais da edição 6 não é contabilizada como produção nova.

A build de laboratório tem SHA256 {sha}. Os 16 grupos de execução terminaram com código zero; capturas reais e medições estão em docs/recuperacao-7. A meta de 60–90 FPS não foi comprovada e o desempenho por software ficou abaixo da meta. A reconstrução integral e os portões artísticos continuam pendentes. Esta é uma candidata para testes, não a conclusão da remasterização.

Leia docs/recuperacao-7/RELATORIO-FINAL.md, PORTOES.md, requisitos.xlsx e GUIA-TESTER.md. O Site de laboratório é privado e separado do Site anterior; a implantação, quando concluída, será registrada em evidencias/implantacao.json.
''')
(root/'REQUIREMENTS.md').write_text(f'''# Requisitos de Chronos

O documento Ultimate Studio Edition 2.0 e os protocolos anteriores permanecem especificações do mesmo jogo. As fontes e matrizes históricas não foram removidas. A matriz da edição 6 mantém 2.304 enunciados, sem inferir validação automática da recuperação atual.

A edição 7 foi preservada integralmente em docs/recuperacao-7/PROTOCOLO-7.txt. Sua matriz TSV/XLSX registra {matrix['enunciados']} enunciados, {matrix['contexto']} contextos fora do denominador e {matrix['requisitosAplicaveis']} requisitos aplicáveis. Há {matrix['estados']['VALIDADO']} validados individualmente, com evidências associadas; conformidade documentada {matrix['conformidadeValidadaPercentual']}%. Os demais estados e bloqueios ficam visíveis. A segmentação por linha não elimina a necessidade de revisão semântica dos requisitos abrangentes e dos protocolos anteriores.

Código/teste aprovado não significa qualidade artística aprovada. As pendências de personagens, fauna, ambiente integral e GPU física permanecem. Uma exigência parcialmente atendida não recebe VALIDADO. Consulte PORTOES.md e AVALIACAO-VISUAL.md.
''')
(root/'GRAPHICS_AUDIT.md').write_text('# Auditoria gráfica\n\nDiagnóstico, causas e experimentos em docs/recuperacao-7/DIAGNOSTICO.md. Oito malhas de casas substituídas e duas famílias de árvores reconstruídas. Vetor IFPI original aplicado, sem símbolo inventado. Personagens e fauna preservados da edição 6, sem alegação de novo redesenho integral.\n\nA comparação atual está em docs/recuperacao-7/comparacao.html e AVALIACAO-VISUAL.md. A imagem permanece abaixo do padrão completo das referências. Os relatórios anteriores estão preservados em docs/reconstrucao-6/relatorios-raiz.\n')
(root/'ASSET_MANIFEST.md').write_text('# Inventário real de recursos\n\nConsulte docs/recuperacao-7/assets.json para caminhos, tamanhos e SHA256 dos recursos novos/modificados; ASSETS.md para alcance e integração. Oito casas de 28 foram reconstruídas, duas famílias de árvores substituídas e quatro atlas/inspeções de heróis regenerados com vetor oficial. Biblioteca GLB: 41 malhas para intercâmbio; o jogo gera buffers das mesmas funções em execução, sem carregar esse GLB. A importação no Blender é registrada separadamente. Arte de NPCs, fauna e monstros da edição 6 continua integrada e não conta como produção nova.\n')
(root/'VISUAL_COMPARISON.md').write_text('# Comparação visual\n\nGaleria: docs/recuperacao-7/comparacao.html. Prancha A/B/C: comparacao-ABC.jpg. A é a build da edição 6; B contém as referências do documento; C contém capturas do motor com a build identificada pelo hash em capturas/capturas.json. As posições de câmera de A/C são equivalentes. captureRecipeOriginRevision indica a origem histórica da receita de enquadramentos, não o código-fonte da build capturada.\n\nA avaliação artística de 12 critérios fica em AVALIACAO-VISUAL.md. O resultado mostra mudanças estruturais locais, mas o acabamento global ainda não recebeu aprovação. Nenhuma referência externa é apresentada como captura do jogo.\n')
p=root/'AGENTS.md';s=p.read_text();extra='''
A recuperação 7 fica em lab/recuperacao-edicao7. Leia docs/recuperacao-7/DIAGNOSTICO.md, PORTOES.md e PROGRESS.md. tools/qa-recuperacao7.py executa sequencialmente a validação e registra SHA256 por grupo; não rode workloads gráficos concorrentes durante benchmarks. tests/tall-house-visibility.cjs cobre a abertura de visibilidade atrás de telhados altos. tests/benchmark-mobile.cjs impede o painel de medição durante exploração de cobrir controles. Preserve o vetor oficial em art/institucional e sua proveniência. Não recrie a marca manualmente. Não substitua evidências históricas nem classifique arte/60–90 FPS como aprovados por testes funcionais. O laboratório privado é separado do Site anterior.
'''
if extra.strip() not in s:p.write_text(s+extra)
print('Relatórios e inventário atualizados para',sha)

p=d/'PORTOES.md';s=p.read_text().replace('| J · Regressões | EM TESTE da build final |','| J · Regressões | VALIDADO nas asserções executadas |').replace('| I · Desempenho | EM TESTE da build final |','| I · Desempenho | REPROVADO no ambiente medido |');p.write_text(s)
fps=[r['averageFps'] for r in bench['runs']]
report=f"""# Chronos · entrega de laboratório da recuperação 7

Esta etapa contém implementação real, executável e isolada. **A remasterização integral não está concluída.** Os portões artísticos e a meta de 60–90 FPS não receberam aprovação.

Build SHA256: `{sha}`. Base preservada: 554548da088d95392012f5b293c5558f0b64a1a2, branch lab/recuperacao-edicao7. A implantação privada fica em evidencias/implantacao.json. O Site anterior permanece separado. Checkpoint recuperável: consulte git log da branch e a entrega ZIP das fontes.

## Implementação entregue

- Oito casas reconstruídas: novos pavimentos, telhados cruzados, fachadas, vigas, alvenaria, janelas, varandas, chaminés e detalhes de comércio. O total de casas preservado é 28.
- Duas famílias de árvores reconstruídas: copas urbanas com folhas dobradas e coníferas com ramos em verticilos/frondes. Espécie e paleta sazonal preservadas.
- Símbolo IFPI extraído do AI oficial, aplicado aos atlas de Björn/Agnes, sprites de emergência e inspeção. Caminhos originais, proporções e orientação preservados nos ensaios.
- Geometria indexada sem alteração de atributos/triângulos, lotes estáveis reutilizados durante movimento e upload do atlas antes das passagens de desenho.
- Benchmark local exportável: exploração com simulação/IA, ou percurso guiado com simulação pausada. Nenhum envio de telemetria.
- Oclusão de telhados altos corrigida: mais de 99% dos pixels do herói visíveis nos dois casos testados, antes 14–19%. Painel de benchmark de exploração removido da área de controles no teste móvel.

As animações e os atlas de NPCs, moradores, fauna e monstros da edição 6 permanecem funcionais. Não são apresentados como produção artística nova da edição 7. O manifesto de hashes e ASSETS.md distinguem os grupos.

## Resultados verificáveis

{len(results)} grupos com código zero, incluindo 19 scripts da regressão geral, oito da reconstrução, studio, mira, novas regressões, capturas, exportação e medição. Consulte TEST_REPORT.md e evidencias/resultados.json para comandos e SHA256. O benchmark executar sem erro não significa que a meta de FPS passou.

O ensaio controlado de câmera em movimento registrou **60→12 draw calls**, com zero pixels divergentes. Nas três cenas do ensaio de indexação, os **buffers de geometria diminuíram aproximadamente 40–50%**, sem reduzir triângulos. Isso não mede VRAM total nem comprova aumento de FPS.

A nuvem registrou **{min(fps):.2f}–{max(fps):.2f} FPS** nas doze amostras finais, quatro presets, três percursos de 60 s cada. Foi utilizado **SwiftShader**, sem GPU física, viewport 1280×720 e DPR 1. Frame time médio, 1% lows, P95/P99, draw calls, heap e dados por cena ficam em PERFORMANCE_REPORT.md e benchmark.json. A meta de 60–90 FPS foi reprovada neste ambiente e permanece sem validação no computador do usuário.

As capturas reais abrangem {len(origin['scenes'])} vistas/regiões. comparacao.html mostra A (edição 6), B (nove referências do documento) e C (build final). A/C usam os mesmos enquadramentos. AVALIACAO-VISUAL.md contém 12 avaliações artísticas, explicitamente subjetivas. Mudança local demonstrada; acabamento ambiental completo ainda reprovado.

## Conformidade e pendências

A matriz da edição 7 tem {matrix['enunciados']} enunciados, incluindo {matrix['contexto']} contextos fora do denominador e {matrix['requisitosAplicaveis']} requisitos aplicáveis. Estados: {json.dumps(matrix['estados'],ensure_ascii=False)}. Conformidade documentada por validação individual: **{matrix['conformidadeValidadaPercentual']}%**. O percentual é conservador e não certifica os protocolos anteriores. As matrizes/fontes históricas foram preservadas; a vinculação semântica completa de todos os protocolos continua pendente.

Pendências prioritárias: redesenho integral de personagens/NPCs/monstros/animais; construções restantes; terreno, margens, pontes e montanhas; composição regional; aceite artístico; benchmark em GPU física. As alternativas de engine não implementadas são descritas no laboratório. Não houve migração do projeto principal.

## Ferramentas e arquivos

Operações reais: Git local e auditoria pelo GitHub; documentação Context7; investigação/verificação Superpowers; buscas da biblioteca fal sem assets encontrados; consulta do laboratório Higgsfield sem projetos disponíveis; tentativas de leitura pública Google Drive sem resposta recuperável, seguidas do download público oficial; Python/Pillow/PyMuPDF para produção e vetor; Playwright para testes/capturas; Blender para importação GLB; Sites para hospedagem privada de laboratório. Não houve geração paga. Adobe, Figma, Canva, Replit, Vercel e PostHog não são contabilizados como operações executadas nesta recuperação. Não houve envio de mensagens a outras pessoas.

Arquivos de código/recursos alterados estão em arquivos-modificados.txt; os principais são src/remaster-renderer.js, remaster-shaders.js, recovery-architecture.js, recovery-botany.js, local-benchmark.js, input.js, sprites.js, shell.html, build.py, modules.txt e os atlas institucionais. assets.json registra bytes e SHA256. A biblioteca GLB exporta as mesmas funções do motor para intercâmbio; não é carregada pelo jogo. Importação no Blender: evidencias/glb-blender.json.

Bugs corrigidos e ensaios rejeitados constam de DIAGNOSTICO.md. A falha de combate era uma fixture dependente de crítico, corrigida sem alterar indevidamente o comando do jogo; 12 sementes foram verificadas. As evidências das falhas anteriores foram preservadas. Dez revisões técnicas/artísticas, com seus limites, constam de REVISOES.md.

## Para o tester

Leia GUIA-TESTER.md. Jogue no laboratório privado ou extraia o ZIP e abra o HTML offline. Antes de trocar de endereço, exporte sua partida na versão anterior e importe no laboratório. Para medir seu computador: Configurações → Medir desempenho durante exploração; ao terminar, Baixar última medição JSON. O percurso guiado é uma medição separada que pausa a simulação. A revisão humana ainda é necessária para a arte, o comportamento durante exploração e a meta física de FPS.
"""
(d/'RELATORIO-FINAL.md').write_text(report)
