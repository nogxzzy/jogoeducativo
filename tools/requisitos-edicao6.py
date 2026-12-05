from pathlib import Path
import re,csv,json,hashlib
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill
root=Path(__file__).resolve().parents[1];out=root/'docs/reconstrucao-6'
rows=[];canon={}
for edition in [4,5,6]:
 source=out/'fontes'/f'protocolo-{edition}.txt'; section='00'; seq=0
 for lineNo,line in enumerate(source.read_text().splitlines(),1):
  text=line.strip()
  heading=re.match(r'#\s*(\d+)\.',text)
  if heading:section=heading[1].zfill(2);seq=0;continue
  if not text or text.startswith('#') or text=='---' or re.match(r'^\|[- :|]+\|$',text):continue
  seq+=1;desc=re.sub(r'^-\s*(?:\[ \]\s*)?','',text)
  key=re.sub(r'[^a-z0-9]','',desc.lower())
  ident=f'E{edition}-{section}-{seq:03}'
  canonical=canon.setdefault(key,ident)
  rows.append([ident,f'protocolo-{edition}.txt',lineNo,section,desc,'P0' if re.search(r'colis|salv|preserv|IFPI|crític',desc,re.I) else 'P1',canonical,'PENDENTE','Implementação e verificação individual conforme o enunciado','Motor local e ferramentas pertinentes','', '', 'Validação individual ainda aberta'])
headers=['ID','Fonte','Linha','Seção','Critério','Prioridade','Critério canônico','Estado','Estratégia','Responsável','Arquivos','Evidência','Pendência','Aplicabilidade']
proof_file=out/'evidencias/resultados.json'
proof={r['teste']:r['status']==0 for r in json.loads(proof_file.read_text())} if proof_file.exists() else {}
checks={
 'O jogo inicia normalmente.':('regressoes','src/input.js'),
 'Os personagens não atravessam casas nos testes executados.':('colisoes','src/navigation.js'),
 'O mapa identifica o próximo NPC da missão.':('missoes','src/journal.js'),
 'O minimapa acompanha os objetivos corretamente.':('missoes','src/wayfinder-map.js'),
 'As missões continuam funcionando.':('regressoes','src/chapters.js'),
 'O inventário continua funcionando.':('regressoes','src/inventory-core.js'),
 'O salvamento continua funcionando.':('regressoes','src/save.js'),
 'Os testes de regressão foram executados.':('regressoes','tests/'),
 'A build foi validada.':('regressoes','dist/chronos.html'),
 'Testes executados.':('regressoes','tests/'),
 'Comparações visuais reais produzidas.':('capturas','docs/reconstrucao-6/capturas'),
 'Funcionalidades anteriores preservadas.':('regressoes','tests/'),
}
for row in rows:
 desc=row[4].strip()
 applicability='A AVALIAR' if re.search(r'quando|avalie|se configurado|quando viável',desc,re.I) else 'APLICÁVEL'
 if desc.startswith('|'):applicability='REFERÊNCIA'
 row.append(applicability)
 preservation=(int(row[0][1])==4 and row[3]=='02') or (int(row[0][1])==6 and row[3]=='03')
 data_items={'O nome Chronos.','O protagonista Björn.','Agnes.','Björn.','Ancião Aldric.','Elowen da Fita.','Aventureiro Kael.','Todos os demais personagens existentes.','Todos os NPCs existentes.','Todos os monstros existentes.','Todos os animais existentes.','História principal.','Missões principais e secundárias.','Diálogos.','Sistema de companheiros.','Progressão.','Atributos.','Inventário.','Equipamentos.','Talentos.','Códice.','Festivais.','Estações.','Sistema de salvamento.','Controles.','Mecânicas existentes.','História.','Missões.','Mecânicas atuais.'}
 if preservation and desc in data_items and proof.get('regressoes'):
  row[7]='VALIDADO';row[10]='src/catalog.js; src/chapters.js; src/save.js; art/genesis-registry.json';row[11]='evidencias/sistemas-preservados.json; evidencias/identidades-preservadas.json; evidencias/regressoes.log';row[12]='Cobertura funcional limitada aos casos executados.'
 elif desc in checks:
  test,file=checks[desc]
  if proof.get(test):
   row[7]='VALIDADO';row[10]=file;row[11]='evidencias/'+test+'.log';row[12]='Limites do teste registrados no respectivo relatório.'
 else:
  edition=int(row[0][1]);section=int(row[3])
  implemented=(edition==4 and section in [5,6,7,8,9,12,13,17,18,19]) or (edition==5 and section in [4,5,6,7,10,11,15,16,18,19,20,21,23,25]) or (edition==6 and section in [3,4,5,6,7,8,9,10,11,13,16,17,19,20,23,24,25])
  if implemented:
   row[7]='EM TESTE';row[11]='IMPLEMENTACAO.md; evidencias/resultados.json';row[12]='Aceite individual, artístico ou técnico ainda em revisão.'
 if desc in {'Quero uma transformação visual completa, coerente e tecnicamente sofisticada.','Melhore profundamente as construções atuais.','Revise profundamente a composição do mundo.'}:
  row[7]='REPROVADO';row[10]='src/remaster-models.js';row[11]='comparacao-ABC.jpg; ../../VISUAL_COMPARISON.md';row[12]='Vistas gerais muito semelhantes à edição anterior e acabamento abaixo das referências; reconstrução ambiental profunda ainda não atingida.'
 if re.search(r'60.?90 FPS|60 FPS.*hardware|hardware de referência',desc,re.I):
  row[7]='BLOQUEADO';row[12]='Hardware físico de referência desconhecido. Medição local por SwiftShader disponível no relatório de desempenho.'

with (out/'requisitos.tsv').open('w') as f:
 w=csv.writer(f,delimiter='\t');w.writerow(headers);w.writerows(rows)
wb=Workbook();ws=wb.active;ws.title='Requisitos'
ws.append(headers)
for row in rows:ws.append(row)
ws.freeze_panes='A2';ws.auto_filter.ref=ws.dimensions
for cell in ws[1]:cell.font=Font(bold=True,color='FFFFFF');cell.fill=PatternFill('solid',fgColor='254C42')
for col in ['A','B','C','D','E','F','G','H','I','J','K','L','M']:ws.column_dimensions[col].width=26 if col!='E' else 90
from openpyxl.worksheet.datavalidation import DataValidation
validation=DataValidation(type='list',formula1='"PENDENTE,EM IMPLEMENTAÇÃO,IMPLEMENTADO,EM TESTE,VALIDADO,REPROVADO,BLOQUEADO"')
ws.add_data_validation(validation);validation.add('H2:H'+str(len(rows)+1))
wb.save(out/'requisitos.xlsx')
(out/'cobertura.json').write_text(json.dumps({'registros':len(rows),'criteriosCanonicos':len(canon),'validadosIndividualmente':sum(r[7]=='VALIDADO' and r[0]==r[6] for r in rows),'conformidadeIndividualPct':round(100*sum(r[7]=='VALIDADO' and r[0]==r[6] for r in rows)/sum(r[13]=='APLICÁVEL' and r[0]==r[6] for r in rows),2),'porEstado':{state:sum(r[7]==state for r in rows) for state in sorted({r[7] for r in rows})},'canonicosAplicaveis':sum(r[13]=='APLICÁVEL' and r[0]==r[6] for r in rows),'observacao':'As validações funcionais por suíte estão em evidencias/resultados.json. Esta matriz ainda requer associação individual. O protocolo 5 termina com uma frase incompleta na seção 31.','hashes':{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in (out/'fontes').glob('*.txt')}},indent=2,ensure_ascii=False)+'\n')
print(len(rows),len(canon))
