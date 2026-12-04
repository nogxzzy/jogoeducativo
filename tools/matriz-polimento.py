"""Rebuild the traceability workbook from the two original user attachments."""
import argparse
import csv
import hashlib
import json
import re
import zipfile
from collections import Counter, defaultdict
from pathlib import Path
from xml.etree import ElementTree as ET

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'docs/polimento'
OLD = ROOT / 'docs/reconstrucao/requisitos.tsv'
STUDIO = ROOT / 'docs/ultimate-studio-2/requisitos.tsv'
W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
DRAW = '{http://schemas.openxmlformats.org/drawingml/2006/main}'
R = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'
COLUMNS = ('ID','Origem','Localizador','Grupo','Classe','Contexto','Descrição','Prioridade',
           'Aplicabilidade','Estado','Ferramenta responsável','Arquivos envolvidos','Verificação',
           'Evidência atual','Pendência','Estado em 4dafc17','Evidência histórica','Critério canônico','Conta no denominador')
STATES = ('PENDENTE','EM IMPLEMENTAÇÃO','IMPLEMENTADO','EM TESTE','VALIDADO','REPROVADO','BLOQUEADO')
DOC = 'Ultimate Studio Edition 2.0'
TEXT = 'Extreme Graphics Remaster'
ABS = 'Absolute Execution Protocol'
RECON = 'Extreme Graphics Reconstruction'
HIST = 'Índice do documento em 4dafc17'
LABELS = {
    DOC: 'D', TEXT: 'T', ABS: 'P', RECON:'R', HIST:'M',
}
# Units that share one statement in the old protocol inventory and can be judged independently.
SPLITS = {
 'P02.01':'ID|prioridade|plugin responsável|arquivos|estratégia|estado|teste|evidência|pendência',
 'P03.04':'modelos|casas|vegetação|texturas|animações',
 'P04.01':'arquitetura|materiais|texturas|acabamento geral',
 'P04.02':'densidade|vegetação|composição|profundidade|atmosfera',
 'P04.03':'luz|sombras|perspectiva|integração 2D/3D',
 'P06.03':'telhados|paredes|portas|pisos',
 'P06.04':'rotação|escala|matrizes|orientação|eixos',
 'P06.10':'personagem|sombra','P07.01':'fachadas|entradas|telhados',
 'P07.02':'troncos|copas|raízes','P07.10':'rotas|acessos|áreas de interação|circulação',
 'P08.02':'luz ambiente|luz direcional','P08.04':'sombras suaves|sombras de contato',
 'P09.03':'batching|frustum culling','P09.05':'atlas|materiais|cache|descarte de buffers',
 'P09.13':'resolução|ambiente|navegador|cenário|draw calls|memória',
 'P09.14':'FPS médio|1% low|percentis|picos|submissão da CPU',
 'P10.01':'JavaScript|Python','P10.02':'imports|lista de módulos|caminhos de assets',
 'P10.04':'funções duplicadas|tipos|variáveis indefinidas',
 'P10.05':'inicialização|salvamento|recuperação','P10.06':'condições de corrida|rejeições|eventos duplicados',
 'P10.08':'compilação dos shaders|desenho|fallback|carregamento offline',
 'P10.09':'colisão|movimentação|interação com NPCs','P10.10':'missões|inventário|progressão|menus',
 'P10.11':'salvamento|som|transições','P10.12':'navegação|entrada móvel','P10.13':'tela cheia|redimensionamento',
 'P13.05':'floresta|trilha|lago','P13.06':'regiões de missão|interiores',
 'P13.07':'Björn|Agnes|NPCs|interface','P13.09':'centro da câmera|horário|clima',
 'P13.11':'fidelidade|densidade|arquitetura|profundidade|materiais|legibilidade',
 'P14.02':'inicialização|tela preta|perda de contexto','P14.03':'alinhamento das casas|perspectiva|apoio no solo',
 'P15.01':'total de registros|implementados|validados|pendentes|bloqueados',
 'R001':'nome Chronos|Björn|Agnes|NPCs originais','R002':'mundo 3D|personagens 2D',
 'R007':'relevo dos telhados|sobreposição de telhas','R008':'portas|janelas|chaminés|fachadas',
 'R011':'pedra|madeira|telhas','R012':'árvores|ramificações|massas de folhagem',
 'R013':'gramado|transições entre caminhos e solo','R014':'Baixo|Médio|Alto|Ultra',
 'R018':'Björn|Agnes','R020':'menu|atalhos','R021':'Baixo|Médio|Alto|Ultra',
 'R024':'FPS|percentis|memória|draw calls|gargalos','R025':'malhas|materiais',
 'R026':'captura A|referência B|captura C|origem das imagens',
 'R027':'floresta integral|luz e profundidade da floresta|margem e relevo|vilarejo integral|telhados e entradas|cercas e caminhos|praça integral|água e jardins|NPCs e circulação',
 'R029':'arquitetura|assets|cenários|câmera','R030':'luz|personagens|interface|desempenho',
 'R031':'funcionalidades|fidelidade às referências','R036':'salvamentos|circulação pelas casas',
 'R037':'tela cheia|redimensionamento|dez combinações de viewport e DPR','R038':'build offline|fontes',
}

ACTIONS = {
    'arte': ('Direção artística', 'VISUAL_COMPARISON.md', 'Comparar no jogo com a referência, na escala efetiva da câmera.'),
    'engenharia': ('WebGL / revisão de código', 'src/render.js', 'Conferir implementação e comportamento no jogo.'),
    'sistemas': ('QA de jogabilidade', 'tests/', 'Exercitar o fluxo real e registrar o resultado no build entregue.'),
    'medição': ('Perfilamento local', 'tools/studio-benchmark.cjs', 'Medir no percurso e no hardware descritos pelo requisito.'),
    'documentação': ('Auditoria documental', 'docs/polimento/', 'Conferir o artefato correspondente e sua origem.'),
    'plugin': ('Integração identificada na fonte', 'docs/ultimate-studio-2/plugins.tsv', 'Exigir registro da operação e do artefato na revisão correta.'),
}

def topic(source, section):
    if source == TEXT:
        groups = {'engenharia':(2,7,12,15,16,17,18,25),'sistemas':(29,31,32),
                  'medição':(26,27,28),'documentação':(1,5,30,33,34,35),'plugin':(4,)}
    else:
        groups = {'engenharia':(1,6,7,13,14),'sistemas':(12,19),'medição':(11,16),
                  'documentação':(0,), 'plugin':(9,10,17,18)}
    return next((key for key,sections in groups.items() if section in sections),'arte')

def sha(data):
    return hashlib.sha256(data).hexdigest()

def tsv(path):
    with path.open(encoding='utf-8-sig',newline='') as handle:
        return list(csv.DictReader(handle,delimiter='\t'))

def row(id_,source,loc,description,*,context='',group='',kind='Critério',section=0):
    who,files,verify=ACTIONS[topic(source,section)]
    return dict(zip(COLUMNS,[id_,source,loc,group,kind,context,description,
        'A classificar','A AVALIAR' if kind=='Condicional' else 'APLICÁVEL','PENDENTE',
        who,files,verify,'','Falta evidência individual desta rodada.','','','','']))

def clauses(value):
    # Keep alternatives, qualifiers and decimal numbers together.
    return [s.strip() for s in re.split(r'(?<=[.!?])\s+(?=[A-ZÁ-Ú0-9])',value) if s.strip()]

def classify(value,context=''):
    if re.search(r'\b(quando|se autorizado|se compatível|se necessário|quando aplicável|se disponível|opcional|caso|quando possível|se o usuário|quando viável|conforme a necessidade)\b',value+' '+context,re.I):
        return 'Condicional'
    if 'exemplo' in context.lower() or 'referências conceituais' in context.lower() or 'competências equivalentes' in context.lower():
        return 'Referência'
    return 'Critério'

def read_prompt(file):
    rows=[]
    sec=0
    heading=section_name=lead=''
    for pos,line in enumerate(file.read_text(encoding='utf-8-sig').splitlines(),1):
        line=line.strip()
        if not line or line=='---' or line.startswith('# '):continue
        if m:=re.match(r'^## (\d+)\. (.+)$',line):
            sec=int(m[1]);section_name=m[2];lead=heading='';continue
        if line.startswith('### '):
            heading=line[4:];lead='';continue
        if line.endswith(':'):
            lead=line;continue
        item=re.match(r'^(?:- |\d+\. )(.+)$',line)
        if not item:lead=''
        context=' · '.join(x for x in [section_name,heading,lead] if x)
        statement=item[1] if item else line
        for j,part in enumerate(clauses(statement),1):
            record=row(f'T{sec:02d}.L{pos:04d}.{j}',TEXT,f'§{sec:02d}, linha {pos}',part,
                context=context,kind=classify(part,lead),section=sec)
            if record['Classe']=='Referência':
                record['Aplicabilidade']='REFERÊNCIA'
                record['Pendência']='Parâmetro de leitura ou exemplo de direção artística.'
            rows.append(record)
    return rows

def read_docx(file):
    rows=[]
    with zipfile.ZipFile(file) as z:
        rels={e.get('Id'):e.get('Target') for e in ET.fromstring(z.read('word/_rels/document.xml.rels'))}
        body=ET.fromstring(z.read('word/document.xml')).find(W+'body')
        sec=0
        sub=title=''
        for index,element in enumerate(body,1):
            locus=f'bloco XML {index}'
            def add(key,value,context,kind=None):
                for j,part in enumerate(clauses(value),1):
                    rows.append(row(f'D{sec:02d}.{key}.{j}',DOC,f'§{sec:02d}, {locus}',part,
                        context=context,kind=kind or classify(part,context),section=sec))
            if element.tag==W+'p':
                value=''.join(t.text or '' for t in element.iter(W+'t')).strip()
                style=element.find(W+'pPr/'+W+'pStyle')
                st=style.get(W+'val','') if style is not None else ''
                if re.fullmatch(r'\d{2}(?: / .*)?',value):
                    sec=int(value[:2]);title=sub='';continue
                if st=='Heading1':title=value;sub='';continue
                if st=='Heading2':sub=value;continue
                if value and index>6 and not (sec==1 and 'Índice de execução'==sub) and not (st=='Caption' and value.startswith('Imagem original')):
                    add(f'B{index:03d}',value,' · '.join(x for x in [title,sub] if x))
            if element.tag==W+'tbl':
                for ir,tr in enumerate(element.findall(W+'tr')):
                    cells=[''.join(x.text or '' for x in c.iter(W+'t')).strip() for c in tr.findall(W+'tc')]
                    if not ir:headers=cells;continue
                    if index-1 in (30,42,54):continue
                    for ic,value in enumerate(cells[1:],1):
                        locus=f'bloco XML {index}, linha {ir+1}, coluna {ic+1}'
                        add(f'B{index:03d}T{ir+1}C{ic+1}',value,
                            ' · '.join([title,sub,cells[0],headers[ic]]))
            captions={}
            if index-1 in (30,42,54):
                first={30:2,42:5,54:8}[index-1]
                last=element.findall(W+'tr')[-1].findall(W+'tc')
                captions={f'image{first+c}.jpg':''.join(t.text or '' for t in cell.iter(W+'t')) for c,cell in enumerate(last)}
            for draw in element.iter(DRAW+'blip'):
                name=rels[draw.get(R+'embed')].split('/')[-1]
                if any(r['ID']=='DOCX.'+name for r in rows):continue
                record=row('DOCX.'+name,DOC,'word/media/'+name,'Disponibilizar a referência '+name+' para a comparação.',
                           context=captions.get(name,'Cena completa do DOCX'),section=15)
                record['Grupo']={'image1':'Floresta','image2':'Floresta','image3':'Floresta',
                                 'image4':'Vilarejo','image5':'Vilarejo','image6':'Vilarejo'}.get(name.split('.')[0],'Praça')
                record['_sourceImage']=sha(z.read('word/media/'+name))
                rows.append(record)
    return rows

def history():
    past={r['ID']:r for r in tsv(STUDIO)}
    prior=tsv(OLD)
    assert len(past)==371 and len(prior)==409
    rows=[]
    for old in prior:
        id_=old['ID']
        if id_ in past:
            assert past[id_]['Descrição']==old['Descrição']
        src=HIST if id_.startswith('M') else ABS if id_.startswith('P') else RECON
        group=id_.split('.')[0] if src!=RECON else 'Seção original indisponível'
        r=row(id_,src,'docs/reconstrucao/requisitos.tsv#'+id_,old['Descrição'],group=group,
              kind='Índice histórico' if src==HIST or id_ in SPLITS else 'Protocolo transcrito na matriz')
        r.update({'Ferramenta responsável':old['Plugin ou ferramenta responsável'],'Prioridade':old['Prioridade'],
            'Arquivos envolvidos':old['Arquivos envolvidos'],'Verificação':old['Estratégia'],
            'Aplicabilidade':old['Aplicabilidade'],'Estado em 4dafc17':old['Estado'],
            'Evidência histórica':f'docs/reconstrucao/requisitos.tsv#{id_}'+
                (f' · docs/ultimate-studio-2/requisitos.tsv#{id_}' if id_ in past else '')})
        if r['Classe']=='Índice histórico':
            r['Pendência']='Consultar os critérios de origem detalhados. Estado anterior preservado em coluna própria.'
        rows.append(r)
        if id_ in SPLITS:
            for n,unit in enumerate(SPLITS[id_].split('|'),1):
                child=dict(r)
                child.update(ID=f'{id_}.{n:02d}',Grupo=id_,Classe='Critério desdobrado',Contexto=old['Descrição'],
                             Descrição=unit,Pendência='Conferir este componente da instrução na build atual.')
                rows.append(child)
    return rows

RUBRIC = ('composição','arquitetura','densidade','materiais','iluminação','profundidade',
          'sprites','sombras e oclusão','legibilidade')

def rubric():
    rows=[]
    for scene in ('praca','residencial','floresta'):
        for i,aspect in enumerate(RUBRIC,1):
            r=row(f'ARTE.{scene}.{i:02d}',DOC,'§15, bloco XML 198',aspect,context=scene,
                  kind='Aceite do tester',group='D15.B198.1',section=15)
            r['Prioridade']='P1'
            r['Verificação']='Comparar a cena com B e pontuar este critério de 0 a 4; 4 exige aceite do tester.'
            r['Pendência']='Aceite pelo tester ainda não registrado.'
            rows.append(r)
    return rows

def read_glb(data):
    import struct
    magic,version,size=struct.unpack_from('<4sII',data)
    assert (magic,version,size)==(b'glTF',2,len(data))
    count,chunk=struct.unpack_from('<I4s',data,12)
    assert chunk==b'JSON'
    return json.loads(data[20:20+count])

RUNTIME_CHECKS = {
    'regressoes': [
        ('reg-colisao',['D19.B233T4C2.1.02'],'3.000 colisões comparadas com referência linear',
         '3.000 consultas de colisão confrontadas com busca linear.'),
        ('reg-portas',['D19.B233T4C2.1.03'],'15 portas com colisão e passagem','15 portas testadas com colisão e passagem.'),
        ('reg-movimento',['D19.B233T4C2.1.01'],'"travelled": true','Deslocamento normal e projeção exercitados na suíte de combate.'),
        ('reg-pausa',['D19.B233T6C2.1.02'],'pausa congela a simulação','A pausa conservou o estado da simulação.'),
        ('reg-regioes',['D19.B233T6C2.1.01'],'44 viagens rápidas, 11 regiões','44 viagens nas onze regiões passaram.'),
        ('reg-v7v8',['P10.05.03'],'migração de versões 7 e 8','Recuperação e migração de saves exercitadas, incluindo falha durante a escrita.'),
        ('reg-saves',['D19.B233T4C2.1.08'],'falha durante escrita preserva cópia válida','Integridade, recuperação e migração dos saves exercitadas.'),
        ('reg-navegacao',['P10.12.02'],'controle por toque e cancelamento','Toque, cancelamento e menu de talentos foram exercitados.'),
        ('reg-inventario',['D19.B233T4C2.1.07'],'"noEquippedSale": true','Compra, venda, equipamento e bolsa antiga exercitados nas regressões.'),
        ('reg-missoes',['D19.B233T4C2.1.05'],'Três rotas persistiram após recarga','Missões do canal percorridas por três rotas e persistidas.'),
        ('reg-npcs',['D19.B233T4C2.1.04'],'"fullyApproachable": 130','Interação, alcance e rotinas dos moradores testados, com 130 novos moradores alcançáveis.'),
        ('reg-combate',['D19.B233T4C2.1.06'],'"bossPhase": true','Combate, defesa, projéteis, chefe e vitória exercitados nas regressões.'),
        ('reg-config',['P10.11.02'],'modo mudo, preferências','Persistência do modo mudo e das preferências testada.'),
    ],
    'lotes': [
        ('lotes-rotas',['P07.10.01','P07.10.02','R036.02'],'"referenceCompared": true',
         'Novas entradas possuem trajeto desde a praça; rotas legadas antes livres continuam disponíveis.'),
        ('lotes-total',['R009','P07.08'],'"referenceCompared": true',
         'Contagem do mundo comparada com 4dafc17 e ao menos oito lotes adicionais testados.'),
    ],
    'hud': [
        ('hud-interacoes',['R020.01','R020.02','P10.12.01'],'"interactions": true',
         'Controles de navegação e atalhos acionados nos tamanhos de tela do teste do HUD.'),
    ],
    'lotes-gpu': [],
    'studio': [
        ('studio-viewport',['R037.03'],'"viewports":10','Projeção conferida nas dez combinações de viewport e DPR.'),
        ('studio-full',['R037.01','R037.02'],'"fullscreen":true','Entrada e saída de tela cheia e redimensionamento exercitados no navegador.')
    ],
    'floresta': [
        ('floresta-presets',['R014.01','R014.02','R014.03','R014.04','R015'],'"errors": []',
         'Quatro presets testados na floresta com WebGL ativo, triângulos e zero erro.')
    ],
    'batches': [
        ('lotes-render',['P09.03.01','T26.L0996.1','T26.L0997.1'],'0 pixels diferentes',
         'Asserções de redução de chamadas e equivalência de pixels passaram nas cenas medidas.')
    ],
}
def check(rows,docx,prompt,out):
    byid={r['ID']:r for r in rows}
    assert len(rows)==len(byid)
    evidence={}
    def attest(key,ids,files,finding,status='VALIDADO'):
        assert all((ROOT/p).is_file() for p in files),files
        evidence[key]={'resultado':finding,'arquivos':{p:sha((ROOT/p).read_bytes()) for p in files}}
        for id_ in ids:
            r=byid[id_]
            assert r['Classe']!='Índice histórico'
            r.update({'Estado':status,'Evidência atual':'docs/polimento/verificacoes-matriz.json#'+key,
                      'Verificação':finding,'Pendência':{'VALIDADO':'','IMPLEMENTADO':'Testar o recurso no jogo.','EM TESTE':'Aceite artístico reservado ao tester.','REPROVADO':'O ensaio executado ficou aquém do critério. Ver resultado e condições.'}[status]})

    for r in rows:
        imagehash=r.pop('_sourceImage',None)
        if not imagehash:continue
        filename=r['ID'].split('.',1)[1]
        rel='docs/reconstrucao/referencias/'+filename
        if (ROOT/rel).is_file() and sha((ROOT/rel).read_bytes())==imagehash:
            attest('referencia-'+filename,[r['ID']],[rel],
                   'O SHA-256 dos bytes locais coincide com o membro original do DOCX.')
    raw=ROOT/'dist/chronos.html'
    bundle='dist/Chronos-Remaster-25D.zip'
    with zipfile.ZipFile(ROOT/bundle) as z:
        names=[name for name in z.namelist() if name.lower().endswith('.html')]
        if len(names)==1 and z.testzip() is None and z.read(names[0])==raw.read_bytes():
            attest('pacote',['R038.01'],['dist/chronos.html',bundle],
                   'Integridade CRC do ZIP aprovada. O HTML extraído é idêntico ao arquivo distribuído.',
                   'IMPLEMENTADO')
    glb='art/remaster-modelos.glb'
    model=read_glb((ROOT/glb).read_bytes())
    for key,field,req in [('glb-malhas','meshes','R025.01'),('glb-materiais','materials','R025.02')]:
        assert len(model[field])>0
        attest(key,[req],[glb],f'Biblioteca GLB 2.0 lida diretamente, com {len(model[field])} registros em {field}.')
    html=raw.read_text()
    for i,name in enumerate(('bjorn','agnes'),1):
        if f'data-outfit="{name}"' in html:
            attest('selecao-'+name,[f'R018.{i:02d}'],['dist/chronos.html'],
                   'Opção individual presente no HTML empacotado. Seleção e início da aventura aguardam evidência funcional.',
                   'IMPLEMENTADO')
    for i,name in enumerate(('low','medium','high','ultra'),1):
        if re.search(r'^\s*'+name+r':\{particles:',html,re.M):
            attest('preset-'+name,[f'R021.{i:02d}'],['dist/chronos.html'],
                   f'Definição de {name} encontrada na tabela de presets do HTML.', 'IMPLEMENTADO')
    # Outputs evaluated by their own content, not by presence of a log from another version.
    captures=ROOT/'docs/polimento/capturas/capturas.json'
    if captures.is_file():
        j=json.loads(captures.read_text())
        if j.get('sourceSha256')==sha(raw.read_bytes()):
            for id_,scene in [('P13.01','village'),('P13.03','residencial'),('P13.04','comercio'),
                              ('P13.05.01','floresta'),('P13.05.02','trilha'),('P13.06.02','interior')]:
                view=j.get('scenes',{}).get(scene,{})
                shot=captures.parent/view.get('withHud','')
                if view.get('webgl') and view.get('glError')==0 and shot.is_file():
                    attest('captura-'+scene,[id_],[str(captures.relative_to(ROOT)),str(shot.relative_to(ROOT))],
                           'Captura do WebGL ativo com erro zero e manifesto cujo SHA-256 corresponde ao HTML atual.')
    notes='docs/polimento/rubrica-docx.md'
    current=sha(raw.read_bytes())
    if (ROOT/notes).is_file() and current in (ROOT/notes).read_text():
        for scene,expected in {
            'praca':'b88cc0e8ff61183dbb8a622a6b957a601500261d3885ad07951cc8fc477f8c93',
            'floresta':'1641f9de286be31f487b069b9c6ad1cf4df2874c9b953db3e619acfbd1a4e9d9',
            'residencial':'9ccafcecd26c5239c47e77a31558c810c63df60880aef33a370cd39f94677530'
        }.items():
            jpg=f'docs/polimento/capturas/{scene}-limpa.jpg'
            if (ROOT/jpg).is_file() and sha((ROOT/jpg).read_bytes())==expected:
                attest('rubrica-'+scene,[f'ARTE.{scene}.{i:02d}' for i in range(1,10)],[jpg,notes],
                       'Revisão visual registrada nos nove critérios da seção 15. Nenhuma nota 4 atribuída.','EM TESTE')
    meta='art/hero-poses.json'
    if (ROOT/meta).is_file():
        atlas=json.loads((ROOT/meta).read_text())
        textures=['art/bjorn-poses.png','art/agnes-poses.png']
        from base64 import b64encode
        if all(b64encode((ROOT/t).read_bytes()).decode() in html for t in textures):
            w,h=(atlas['cell']*atlas['columns'],atlas['cell']*len(atlas['modes']))
            import struct
            if all(struct.unpack('>II',(ROOT/t).read_bytes()[16:24])==(w,h) for t in textures):
                attest('atlas-herois',['T14.L0616.1','T14.L0624.1','T14.L0626.1'],[meta,*textures,'dist/chronos.html'],
                       f'Atlas dos dois protagonistas embutidos. Dimensões {w} × {h}, células {atlas["cell"]}, metadados de direções, pivô e tempo.')
            for direction,number in [('north',603),('east',605),('south',607),('west',609)]:
                if direction in atlas['directions']:
                    attest('atlas-'+direction,[f'T14.L{number:04d}.1'],[meta,*textures],
                           'Direção presente nos metadados de ambos os atlas integrados. A continuidade artística exige inspeção.','IMPLEMENTADO')
    committed_runs=ROOT/'docs/polimento/evidencias'
    lotlog=committed_runs/'lotes.log'
    # Plain logs can only be assigned to a build by their run record or an independently recorded digest.
    if lotlog.is_file():
        failure='Trajeto legado interrompido: knight_roland/0/2'
        log=lotlog.read_text()
        if current=='2a46a916966f7ba7a34c66b9102b98fdc04ce2dc3d61e6ed4034ba4c368bd363' and failure in log:
            attest('rota-legada-falhou',['P07.10.01'],['docs/polimento/evidencias/lotes.log','tests/vale-lotes.cjs'],
                   'Comparação com o checkpoint falhou ao verificar a rota legada knight_roland/0/2.','REPROVADO')
    # Simple presence checks for assets are distinct from acceptance of their artistic quality.
    import struct
    primitives=[p for mesh in model['meshes'] for p in mesh['primitives']]
    if all('NORMAL' in p['attributes'] and p['attributes']['NORMAL']<len(model['accessors']) for p in primitives):
        attest('glb-normais',['T25.L0947.1'],[glb],
               'Cada primitiva possui atributo NORMAL associado a um accessor. A direção artística das normais ainda exige inspeção.','IMPLEMENTADO')
    if all('material' in p and p['material']<len(model['materials']) for p in primitives) and model.get('textures'):
        attest('glb-atribuicao',['T25.L0945.1','T25.L0946.1'],[glb],
               f'{len(primitives)} primitivas com material válido e {len(model["textures"])} texturas declaradas no GLB.','IMPLEMENTADO')
    counts=[]
    for p in primitives:
        if p.get('mode',4)!=4:break
        accessor=p.get('indices',p['attributes']['POSITION'])
        count=model['accessors'][accessor]['count']
        if count%3:break
        counts.append(count//3)
    if len(counts)==len(primitives):
        attest('glb-poligonos',['T25.L0949.1'],[glb],
               f'Contagem estrutural do catálogo GLB: {sum(counts)} triângulos em {len(primitives)} primitivas.')
    evalfile=committed_runs/'execucoes-matriz.json'
    if evalfile.is_file():
        runtime=json.loads(evalfile.read_text())
        for run in runtime['testes']:
            if run['htmlSha256']!=current or run['codigoSaida']!=0:continue
            f=committed_runs/run['arquivo']
            if not f.is_file() or sha(f.read_bytes())!=run['sha256']:continue
            reported=f.read_text()
            for key,ids,marker,meaning in RUNTIME_CHECKS.get(run['teste'],[]):
                if marker in reported:
                    attest(key,ids,[str(f.relative_to(ROOT)),str(evalfile.relative_to(ROOT))],meaning)
    paths={'DOCX':sha(docx.read_bytes()),'TXT':sha(prompt.read_bytes()),
           'matriz371':sha(STUDIO.read_bytes()),'matriz409':sha(OLD.read_bytes())}
    return {'fontesSha256':paths,'htmlSha256':sha(raw.read_bytes()),'verificacoes':evidence}

def policy(rows):
    for r in rows:
        id_=r['ID'];text=(r['Descrição']+' '+r['Contexto']).lower()
        if r['Aplicabilidade']=='NÃO APLICÁVEL' and r['Classe']!='Índice histórico':
            if id_ in ('P03.11','P03.15','P03.16','P03.17'):
                r['Pendência']='Uso condicionado a solicitação ou autorização específica do usuário.'
            else:r['Aplicabilidade']='A AVALIAR'
        if r['Classe']=='Índice histórico':continue
        if id_ in ('R022','R023','P09.01','P09.02','P09.15') or (r['Origem']==DOC and r['Contexto'].startswith('60–90 FPS') and 'p95' in text and ('hz' in text or 'ms' in text)):
            r.update(Estado='BLOQUEADO',Pendência='Falta ensaio em GPU física e monitor de referência definidos pelo tester.')
        if id_ in ('R033','R034'):
            r.update(Estado='BLOQUEADO',Pendência='A produção solicitada depende de operação gratuita disponível ou autorização para crédito; não há artefato novo registrado.')
        if r['Origem'] in (ABS,RECON):continue
        if r['Prioridade']=='A classificar':
            sec=r['ID'][:3]
            r['Prioridade']=({'D13':'P0','D14':'P0','D15':'P1','D16':'P0/P1','D19':'P0'}
                             .get(sec,'Sem prioridade explícita'))

DOC_SPLITS = {
 'D01.B017.1':'controles|câmera|colisões|interação|missões|inventário|progressão|salvamento',
 'D08.B116T2C2.1':'casas variadas por região|módulos de telhado|módulos de fachada|portas|janelas|lojas|anexos',
 'D08.B116T3C2.1':'silhuetas de árvores|arbustos|grama|flores|rochas|raízes|margens',
 'D08.B116T4C2.1':'cercas|poços|fontes|placas|bancos|caixas|barris|lanternas|bancas',
 'D08.B116T5C2.1':'cavaleiro|NPCs variados|criaturas|atlas|animações coerentes',
 'D08.B116T6C2.1':'pedra|madeira|telhas|chão|metal|tecido|água|folhagem',
 'D06.B089.1':'atrás de uma casa|à frente de uma casa|em uma ponte|sob uma árvore|em terreno inclinado|durante transições da câmera',
 'D16.B211.1':'CPU|GPU|RAM|sistema|navegador|Hz|resolução|preset',
 'D16.B211.2':'aquecimento|três passagens de 60 segundos|mesma rota|região mais densa|NPCs|efeitos|transição',
 'D16.B211.3':'FPS médio|1% low|P95|P99|picos|draw calls|triângulos|tempo de carga|transições separadas',
 'D19.B233T2C2.1':'build|console|rede|assets ausentes|caminhos|dependências|ausência de erro crítico na inicialização',
 'D19.B233T3C2.1':'pivôs|escala|vertical|oclusão|resolução|tela cheia',
 'D19.B233T4C2.1':'movimento|colisão|acesso a portas|NPCs|missões|combate de fantasia|inventário|salvamento',
 'D19.B233T5C2.1':'direções|animações|transparência|depth|clique|foco|minimapa|menus|sobreposição',
 'D19.B233T6C2.1':'mudança de mapa|pausa|retomada|reinício|reentrada|perda de contexto WebGL quando aplicável|memória sem crescimento contínuo',
 'D19.B233T7C2.1':'benchmark da seção 16 em cada preset|comparativos visuais|métricas reais',
}

# Aliases are explicit. Similar words alone do not equate tests (e.g. design vs validation).
EQUIVALENT = [
 ('D09.B126.1','T34.L1292.1'),
 ('D16.B203T2C3.1','R022','P09.01'),
 ('D16.B203T3C3.1','R023','P09.02'),
 ('T02.L0041.1','R002.01','T34.L1280.1'), ('T02.L0042.1','R002.02','T34.L1279.1'),
 ('T02.L0053.1','T34.L1283.1'),
 ('D01.B017.1.01','T29.L1119.1'),('D01.B017.1.02','T29.L1111.1'),
 ('D01.B017.1.03','T29.L1110.1'),('D01.B017.1.04','T29.L1112.1'),
 ('D01.B017.1.05','T29.L1116.1','P05.05'),('D01.B017.1.06','T29.L1115.1'),
 ('D01.B017.1.07','T29.L1117.1'),('D01.B017.1.08','T29.L1118.1'),
 ('D16.B211.1.05','P09.13.03'),('D16.B211.1.07','P09.13.01'),
 ('D16.B211.3.01','P09.14.01'),('D16.B211.3.02','P09.14.02'),
 ('D16.B211.3.05','P09.14.04'),('D16.B211.3.06','P09.13.05','T28.L1082.1'),
 ('D16.B211.3.07','T28.L1083.1'),('D16.B211.3.08','T28.L1086.1'),
 ('D19.B233T4C2.1.01','P10.09.02'),('D19.B233T4C2.1.02','P10.09.01'),
 ('D19.B233T4C2.1.05','P10.10.01'),('D19.B233T4C2.1.07','P10.10.02'),
 ('D19.B233T4C2.1.08','P10.05.02','P10.11.01'),
 ('D19.B233T6C2.1.06','P14.02.03'),
 ('R037.01','P10.13.01'),('R037.02','P10.13.02'),
 ('P04.07','R028'),
]

def doc_parts(records):
    byid={r['ID']:r for r in records}
    for key,parts in DOC_SPLITS.items():
        parent=byid[key]
        parent['Classe']='Enunciado desdobrado'
        for n,part in enumerate(parts.split('|'),1):
            child=dict(parent)
            child.update(ID=f'{key}.{n:02d}',Grupo=key,Classe='Critério desdobrado',
                         Contexto=parent['Contexto']+' · '+parent['Descrição'],Descrição=part)
            records.append(child)

def countable(records):
    byid={r['ID']:r for r in records}
    for r in records:
        id_=r['ID']
        if r['Origem']==DOC and ('quando acessível' in r['Contexto'] or 'quando aplicável' in r['Descrição'].lower()):
            r['Aplicabilidade']='A AVALIAR'
        if id_ in ('D18.B221T4C2.1','D18.B221T5C2.1','D18.B221T5C2.2','D18.B221T6C2.1','D18.B221T6C2.2'):
            r['Aplicabilidade']='NÃO APLICÁVEL'
            r['Pendência']='O protocolo condiciona esta operação a um pedido específico.'
        if id_ in ('D15.B198.1','D15.B198.3'):r['Classe']='Enunciado desdobrado'
        if id_ in ('D15.B198.2','D15.B198.4','D16.B203T2C2.1','D16.B203T3C2.1') or r['Descrição'] in (
            'Eu serei o tester.','Eu serei o tester humano e avaliarei as versões produzidas.',
            'As 12 integrações são atribuídas a etapas específicas.','O usuário será o tester humano.'):
            r['Classe']='Referência';r['Aplicabilidade']='REFERÊNCIA'
        eligible=r['Classe'] not in ('Índice histórico','Enunciado desdobrado','Referência')
        r['Critério canônico']=id_ if eligible else ''
        r['Conta no denominador']='SIM' if eligible and r['Aplicabilidade']=='APLICÁVEL' else 'NÃO'
    for primary,*aliases in EQUIVALENT:
        r=byid[primary]
        for id_ in aliases:
            a=byid[id_]
            # A known applicable repetition establishes applicability even when a source is conditional.
            if a['Aplicabilidade']=='APLICÁVEL':
                r['Aplicabilidade']='APLICÁVEL';r['Conta no denominador']='SIM'
            a['Critério canônico']=primary;a['Conta no denominador']='NÃO'
            if a['Estado']=='VALIDADO' and r['Estado']!='VALIDADO':
                for key in ('Estado','Verificação','Evidência atual','Pendência'):r[key]=a[key]
    return [r for r in records if r['Conta no denominador']=='SIM']

def save_tsv(path,rows):
    with path.open('w',encoding='utf-8',newline='') as f:
        w=csv.DictWriter(f,fieldnames=COLUMNS,delimiter='\t',lineterminator='\n')
        w.writeheader();w.writerows(rows)

def workbook(rows,out,counts):
    book=Workbook()
    summary=book.active;summary.title='Leitura'
    summary.append(['Matriz de requisitos do polimento','Contagem'])
    summary.append(['Registros de rastreabilidade',len(rows)])
    for source,total in counts.items():summary.append([source,total])
    summary.append(['Cada linha representa uma ocorrência na fonte. As fontes repetem instruções.'])
    summary.append(['Índices históricos e referências informativas têm classificação própria.'])
    summary.append(['Filtre a coluna Conta no denominador por SIM para reproduzir a conformidade estrita.'])
    summary.column_dimensions['A'].width=90;summary.column_dimensions['B'].width=20
    sheet=book.create_sheet('Matriz');sheet.append(COLUMNS)
    for r in rows:sheet.append([r[k] for k in COLUMNS])
    sheet.auto_filter.ref=sheet.dimensions;sheet.freeze_panes='F2';sheet.sheet_view.zoomScale=75
    for i,width in enumerate([21,32,35,23,24,52,88,21,22,24,34,51,80,53,65,22,61,25,20],1):
        sheet.column_dimensions[get_column_letter(i)].width=width
    for tab in (sheet,summary):
        for cell in tab[1]:
            cell.font=Font(bold=True,color='FFFFFF');cell.fill=PatternFill('solid',fgColor='284F47')
    for line in sheet.iter_rows(min_row=2):
        for cell in line:cell.alignment=Alignment(wrap_text=True,vertical='top')
    book.save(out/'requisitos.xlsx')

def report(s):
    n=s['criteriosAplicaveisContados']
    v=s['estadosNoDenominador']['VALIDADO']
    pct=f"{s['conformidadeEstritaPct']:.2f}".replace('.',',')
    states=''.join(f"| {state} | {number} |\n" for state,number in s['estadosNoDenominador'].items())
    sources=''.join(f"| {source} | {number} |\n" for source,number in s['porOrigem'].items())
    return f"""# Cobertura da revisão

A conformidade estrita documentada é **{v} / {n} = {pct}%**. O numerador inclui apenas critérios validados por uma verificação identificada. Os {n} critérios aplicáveis têm a marca **SIM** na coluna **Conta no denominador**. Estão incluídos os aceites artísticos e as metas de desempenho que ainda dependem de medição ou do tester.

| Estado nos critérios contados | Quantidade |
|---|---:|
{states}
A matriz tem {s['totalRegistros']} registros de origem. Foram preservados os 409 IDs do checkpoint e associados {s['repeticoesEquivalentesMapeadas']} registros equivalentes a um critério canônico. Índices históricos, enunciados-pai desdobrados, exemplos, registros equivalentes, critérios confirmados como inaplicáveis e condições com aplicabilidade a avaliar ficam fora do denominador. Um conceito repetido em obrigações diferentes pode exigir verificações distintas. A medida descreve a cobertura documental aferida desta versão. Um item pendente pode ter implementação no jogo e ainda carecer da prova individual pedida.

| Fonte | Registros, incluindo índices e referências |
|---|---:|
{sources}
## Origem e limitações

O gerador lê os parágrafos, tabelas e relações de imagens em `word/document.xml` do DOCX. O localizador usa o índice do elemento no corpo XML, contado a partir de 1. O TXT tem 35 seções e cada item conserva número de linha, seção e instrução de contexto. Escopo, palavras condicionais, alternativas e exemplos permanecem visíveis.

Dos 409 IDs anteriores, M identifica o índice histórico do documento, P identifica o *Absolute Execution Protocol* de 16 seções e R identifica o *Extreme Graphics Reconstruction* de 22 seções. Os originais textuais desses dois protocolos de conversa não acompanham o checkout. As cláusulas P e R vêm dos inventários recuperados. A completude literal das 22 seções do segundo protocolo permanece indeterminada. Os hashes dos anexos e dos dois inventários estão em [totais.json](totais.json).

A coluna **Estado em 4dafc17** preserva contexto histórico. Para os arquivos novos, o gerador verifica conteúdo, identificadores, hashes e, no caso das capturas, a correspondência com o HTML construído. As inspeções do catálogo GLB e do pacote ZIP comprovam atributos do arquivo. Execução, qualidade visual ou segurança de uma rota precisam de testes próprios. A [rubrica do DOCX](rubrica-docx.md) mantém as 27 avaliações por vista na escala 0–4. A última nota depende do tester.

## Reprodução

Use Python 3 e openpyxl. A partir da raiz do repositório, execute o comando com os arquivos originais:

```sh
python3 tools/matriz-polimento.py caminho/RPG_2_5D_Prompt_Definitivo_Extreme_Studio_v2.docx "caminho/Texto colado.txt"
```

O script gera [TSV](requisitos.tsv), [planilha filtrável](requisitos.xlsx), [totais em JSON](totais.json), [registro das verificações](verificacoes-matriz.json) e este relatório. O argumento opcional `--out` direciona a saída para um diretório de conferência. Os testes de jogo têm registros próprios em [evidências](evidencias/).
"""

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('docx',type=Path)
    parser.add_argument('texto',type=Path)
    parser.add_argument('--out',type=Path,default=OUT)
    args=parser.parse_args()
    if sha(args.docx.read_bytes())!='073e38956f31903c0bbb6dd68519ceba95710e9049faae9922850b7623044c2e' or sha(args.texto.read_bytes())!='80101b6c84fe10a6911658f43399bc4159b93393a99b534c81396bdf2a94d096':
        parser.error('Esta matriz usa as versões identificadas dos dois anexos. Confira os arquivos.')
    out=args.out;out.mkdir(exist_ok=True,parents=True)
    rows=read_docx(args.docx)+read_prompt(args.texto)+history()+rubric()
    doc_parts(rows)
    policy(rows)
    evidence=check(rows,args.docx,args.texto,out)
    counts=Counter(r['Origem'] for r in rows)
    assert {int(r['ID'][1:3]) for r in rows if r['ID'].startswith('D') and r['ID'][1:3].isdigit()}==set(range(20))
    assert {int(r['ID'][1:3]) for r in rows if r['ID'].startswith('T')}==set(range(1,36))
    assert len([r for r in rows if r['ID'].startswith('DOCX.')])==9
    assert all(r['Estado'] in STATES and (r['Estado']!='VALIDADO' or r['Evidência atual']) for r in rows)
    assert all(len(r)==len(COLUMNS) for r in rows)
    denominator=countable(rows)
    states=Counter(r['Estado'] for r in denominator)
    summary={'totalRegistros':len(rows),'porOrigem':counts,'porClasse':Counter(r['Classe'] for r in rows),
             'porAplicabilidade':Counter(r['Aplicabilidade'] for r in rows),
             'criteriosAplicaveisContados':len(denominator),'estadosNoDenominador':{s:states[s] for s in STATES},
             'conformidadeEstritaPct':round(100*states['VALIDADO']/len(denominator),2),
             'repeticoesEquivalentesMapeadas':sum(len(group)-1 for group in EQUIVALENT),
             'idsHistoricosPreservados':409,'originaisDeProtocolosNoCheckout':False,
             'rubrica':{'vistas':3,'criteriosPorVista':9,'notaMaximaReservadaAoTester':4},
             'fontesSha256':evidence['fontesSha256']}
    assert sum(summary['estadosNoDenominador'].values())==len(denominator)
    persist=lambda name,value:(out/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
    persist('totais.json',summary);persist('verificacoes-matriz.json',evidence)
    save_tsv(out/'requisitos.tsv',rows)
    workbook(rows,out,counts)
    (out/'cobertura.md').write_text(report(summary),encoding='utf-8')
    print(json.dumps(summary,ensure_ascii=False,indent=2))

if __name__=='__main__':main()
