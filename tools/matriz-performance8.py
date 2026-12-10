from pathlib import Path
import re,csv,json,collections
from openpyxl import Workbook
root=Path(__file__).resolve().parents[1];d=root/'docs/performance-8';rows=[];section=''
for n,line in enumerate((d/'PROTOCOLO-8.md').read_text().splitlines(),1):
 s=line.strip()
 if re.match(r'^# \d\d\.',s):section=s.lstrip('# ');continue
 if not section or not s or s.startswith(('#','---','|')):continue
 text=re.sub(r'^- (\[ \] )?','',s)
 if text.endswith(':'):continue
 state='PENDENTE';proof='';strategy='Avaliar o custo e implementar apenas com benefício demonstrado.';pending='Sem comprovação de atendimento integral deste enunciado.'
 if section.startswith('02.') or section.startswith('11.'):
  state='EM TESTE';proof='assets-preservados.json; evidencias/ifpi.log; evidencias/reconstrucao.log';strategy='Preservar recursos existentes e executar regressões; não inferir aceite artístico.'
 if section.startswith('29.'):
  state='VALIDADO';proof='evidencias/settings.log; evidencias/app.log; evidencias/reconstrucao.log';strategy='Seletor, saneamento e agendador exercitados; simulação fixa permanece independente.';pending='Validade limitada aos ensaios; taxa física máxima depende do monitor/navegador.'
 if section.startswith('30.'):
  state='IMPLEMENTADO';proof='src/evolution-diagnostics.js; src/performance-metrics.js; evidencias/app.log';strategy='Painel opcional com janela limitada e atualização a cada 750 ms; dados indisponíveis permanecem explícitos.';pending='A API não fornece VRAM total; 0,1% low exige ao menos 1000 quadros. GPU timing no profiler técnico.'
 if section.startswith('31.'):
  state='EM TESTE';proof='src/local-benchmark.js; evidencias/app.log; evidencias/benchmark.json';strategy='Doze vistas, dois escopos de medição, JSON local, hardware e métricas por cena.';pending='Execução em GPU física ainda pendente; testes de percurso guiado pausam a IA.'
 if section.startswith('27.'):
  state='IMPLEMENTADO';proof='src/settings.js; evidencias/settings.log; evidencias/benchmark.json';strategy='Presets Ultra/Alto preservados, novos Performance 120/Competitivo/Econômico.';pending='Nomes de perfis são metas e escolhas de configuração; não certificam o FPS.'
 if '120 FPS' in text and (text.startswith('A nova meta') or text.startswith('A meta principal') or text.startswith('Quero atingir')):
  state='BLOQUEADO';proof='evidencias/dispositivos.json; evidencias/grafica-nativa.json; evidencias/benchmark.json';pending='Sem GPU física de referência disponível; meta não aprovada nas medições por software.'
 if text in ['Não declare 120 FPS atingidos sem medições reais.','Não invente resultados.','Não registre medições que não foram realmente executadas.']:
  state='VALIDADO';proof='RELATORIO.md; evidencias/benchmark.json';strategy='Relatar métricas reais e manter reprovação/limitação visível.';pending='Não constitui aprovação de desempenho.'
 if 'Não migre o projeto sem comprovar benefícios' in text or 'Não instale todas as engines' in text:
  state='VALIDADO';proof='TECNOLOGIAS.md; package.json; git diff a98e3ee';strategy='Motor e dependências preservados; nenhuma migração integrada.';pending='Comparação de engines alternativas não implementadas continua pendente.'
 context=section.startswith('01.') and text.startswith(('Engenheiro','Especialista','Analista','Technical Artist'))
 if context:state='PENDENTE';pending='Papel de atuação no contexto; excluído do denominador de requisitos de produto.'
 rows.append({'Aplicabilidade':'CONTEXTO' if context else 'SIM','ID':f'R8-{len(rows)+1:03d}','Origem/linha':f'PROTOCOLO-8.md:{n}','Seção':section,'Descrição':text,'Prioridade':'P0' if section[:2] in ['02','03','04','12','29','34','36'] else 'P1','Ferramenta':'Git/Cloud/Playwright/Python; Context7 para API; Superpowers para investigação','Arquivos e evidências':proof,'Estratégia':strategy,'Estado':state,'Pendências':pending})
with (d/'requisitos.tsv').open('w') as f:w=csv.DictWriter(f,fieldnames=rows[0],delimiter='\t',lineterminator='\n');w.writeheader();w.writerows(rows)
b=Workbook();s=b.active;s.title='Edição 8';s.append(list(rows[0]));
for r in rows:s.append(list(r.values()))
s.freeze_panes='D2';s.auto_filter.ref=s.dimensions
for col in s.columns:s.column_dimensions[col[0].column_letter].width=45
b.save(d/'requisitos.xlsx');applicable=[r for r in rows if r['Aplicabilidade']=='SIM'];states=dict(collections.Counter(r['Estado'] for r in applicable));(d/'requisitos-resumo.json').write_text(json.dumps({'enunciadosSegmentadosPorLinha':len(rows),'contextos':len(rows)-len(applicable),'requisitosAplicaveis':len(applicable),'estados':states,'conformidadeValidadaPercentual':round(states.get('VALIDADO',0)/len(applicable)*100,2),'limite':'Matriz por enunciado textual, incluindo listas de papéis/tecnologias ainda sem revisão semântica individual. Não certifica todos os protocolos anteriores.'},ensure_ascii=False,indent=2)+'\n')
print(len(rows),states)
