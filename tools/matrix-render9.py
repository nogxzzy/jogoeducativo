from pathlib import Path
import re,csv,json,collections
from openpyxl import Workbook
root=Path(__file__).resolve().parents[1];d=root/'docs/render-core-9';rows=[];section=''
metrics={'FPS médio.','FPS mediano.','1% low.','Frame time médio.','Frame time p95.','Frame time p99.','Draw calls.','Triângulos.','Backend gráfico.','Resolução.','Configuração gráfica.','Exportação em JSON ou CSV.'}
for line_no,line in enumerate((d/'PROTOCOLO-9.md').read_text().splitlines(),1):
    s=line.strip()
    if re.match(r'^# \d\d\.',s):section=s.lstrip('# ');continue
    if not section or not s or s.startswith(('#','---')) or s.endswith(':'):continue
    if s.startswith('|'):
        if set(s.replace('|','').strip())<=set('- '):continue
        s=' / '.join(v.strip() for v in s.strip('|').split('|'))
    text=re.sub(r'^-\s*','',s);state='PENDENTE';proof='';pending='Sem comprovação integral deste enunciado; consultar limites do relatório.'
    if section.startswith('04.') and (line.strip().startswith('- ') or text in ['Não reinicie o jogo do zero.','Não apague dados.']):
        state='VALIDADO';proof='assets-preservados.json; evidencias/regressoes.log; evidencias/reconstrucao.log; git diff c86250e';pending='Validação de preservação nesta alteração; não certifica qualidade artística ou todos os estados possíveis.'
    if section.startswith('31.') and text in metrics:
        state='VALIDADO';proof='evidencias/benchmark-integrado.json; evidencias/benchmark-integrado-exportado.json; evidencias/benchmark.json';pending='Limite de amostras/hardware documentado; nenhum aceite de 120 FPS.'
    if section.startswith('31.') and text=='0,1% low.':
        state='IMPLEMENTADO';proof='src/performance-metrics.js; evidencias/metricas.log';pending='Indisponível nas amostras reais com menos de 1000 intervalos; não inventar precisão.'
    if section.startswith('32.') and line.strip().startswith('- '):
        state='BLOQUEADO';proof='evidencias/grafica-nativa-final.json; evidencias/dispositivos.json; PERFORMANCE_REPORT.md';pending='Sem hardware físico de referência. Medições SwiftShader abaixo da meta; sem aprovação de desempenho.'
    if text in ['Não utilize interpolação de contador, estimativas ou resultados inventados.','Não confunda uma configuração de limite de FPS com FPS efetivamente renderizado.','Não declare aprovação definitiva sem evidências.']:
        state='VALIDADO';proof='RELATORIO.md; evidencias/benchmark.json; evidencias/ab-completo/resultados.json';pending='Não constitui aceite da meta ou de todos os protocolos.'
    if section.startswith('28.') and text in ['Gerenciamento centralizado de recursos.','Gerenciamento de materiais.','Controle de iluminação.','Controle de sombras.','Instrumentação de performance.']:
        state='EM TESTE';proof='src/remaster-programs.js; src/remaster-renderer.js; evidencias/programas-pixels.json';pending='Intervenção parcial no núcleo; não foi criada uma engine completa nova.'
    strategy='Investigar custo e aceitar alterações com A/B e regressões.'
    if section.startswith('04.'):strategy='Preservar dados e hashes; reexercitar os sistemas existentes.'
    if section.startswith('31.'):strategy='Reutilizar o loop principal, calcular estatísticas e exportar dados locais.'
    rows.append({'ID':f'R9-{len(rows)+1:03d}','Origem':f'PROTOCOLO-9.md:{line_no}','Seção':section,'Requisito':text,'Prioridade':'P0' if section[:2] in ['04','05','08','32','35','37'] else 'P1','Aplicável':'SIM','Estado':state,'Ferramentas efetivas':'Git/GitHub; Playwright/Chromium/CDP; Context7; Superpowers; Python' if proof else 'Não executado integralmente','Estratégia':strategy,'Arquivos e testes':proof,'Pendências':pending})
with (d/'requisitos.tsv').open('w') as f:
    w=csv.DictWriter(f,fieldnames=rows[0],delimiter='\t',lineterminator='\n');w.writeheader();w.writerows(rows)
b=Workbook();s=b.active;s.title='Protocolo 9';s.append(list(rows[0]))
for r in rows:s.append(list(r.values()))
s.freeze_panes='D2';s.auto_filter.ref=s.dimensions
for col in s.columns:s.column_dimensions[col[0].column_letter].width=42
b.save(d/'requisitos.xlsx');states=dict(collections.Counter(r['Estado'] for r in rows))
summary={'enunciadosPorLinha':len(rows),'aplicaveis':len(rows),'naoAplicaveis':0,'estados':states,'validadoPercentual':round(states.get('VALIDADO',0)/len(rows)*100,2),'limite':'Rastreio conservador por enunciado textual, incluindo tabelas; requer revisão semântica para decompor compostos. Não é conformidade global dos protocolos anteriores. Bloqueados e pendentes continuam no denominador.'}
(d/'requisitos-resumo.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n');print(json.dumps(summary,ensure_ascii=False))
