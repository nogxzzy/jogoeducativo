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
headers=['ID','Fonte','Linha','Seção','Critério','Prioridade','Critério canônico','Estado','Estratégia','Responsável','Arquivos','Evidência','Pendência']
with (out/'requisitos.tsv').open('w') as f:
 w=csv.writer(f,delimiter='\t');w.writerow(headers);w.writerows(rows)
wb=Workbook();ws=wb.active;ws.title='Requisitos'
ws.append(headers)
for row in rows:ws.append(row)
ws.freeze_panes='A2';ws.auto_filter.ref=ws.dimensions
for cell in ws[1]:cell.font=Font(bold=True,color='FFFFFF');cell.fill=PatternFill('solid',fgColor='254C42')
for col in ['A','B','C','D','E','F','G','H','I','J','K','L','M']:ws.column_dimensions[col].width=26 if col!='E' else 90
wb.save(out/'requisitos.xlsx')
(out/'cobertura.json').write_text(json.dumps({'registros':len(rows),'criteriosCanonicos':len(canon),'validadosIndividualmente':0,'conformidadeIndividualPct':0,'observacao':'As validações funcionais por suíte estão em evidencias/resultados.json. Esta matriz ainda requer associação individual. O protocolo 5 termina com uma frase incompleta na seção 31.','hashes':{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in (out/'fontes').glob('*.txt')}},indent=2,ensure_ascii=False)+'\n')
print(len(rows),len(canon))
