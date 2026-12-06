from pathlib import Path
import re,json,csv,collections
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill
root=Path(__file__).resolve().parents[1];d=root/'docs/recuperacao-7'
validated={
'Retome o projeto existente exatamente do ponto em que parou.':('DIAGNOSTICO.md; git merge-base 554548d HEAD','Continuidade da mesma árvore em branch de laboratório'),
'Preserve todos os documentos e protocolos anteriores.':('git diff --diff-filter=D 554548d; fontes históricas','Nenhum documento anterior removido'),
'Se o ambiente de testes utilizava GPU real ou renderização por software.':('evidencias/perfil-antes.json; evidencias/dispositivos.json','SwiftShader identificado, sem dispositivo GPU físico'),
'Se o navegador estava utilizando aceleração por hardware.':('evidencias/benchmark.json · hardware.renderer','Driver observado identificado por consulta WebGL; software nesta nuvem'),
'Por que a comparação visual foi reprovada.':('DIAGNOSTICO.md; comparacao-ABC.jpg','Vistas gerais anteriores quase idênticas; ambiente não reconstruído integralmente'),
'Quais alterações foram efetivamente implementadas.':('DIAGNOSTICO.md; ASSETS.md; git diff 554548d','Arquivos e mudanças reais separados das pendências'),
'Quais assets foram realmente substituídos.':('ASSETS.md; assets.json; capturas/','Oito casas, duas famílias de árvores, símbolo e texturas IFPI'),
'Quais ferramentas foram utilizadas.':('LIMITACOES-E-FERRAMENTAS.md','Somente operações efetivamente executadas'),
'Quais limitações impediram a conclusão.':('LIMITACOES-E-FERRAMENTAS.md; PORTOES.md','Limitações de GPU, produção e aceite artístico explícitas'),
'Determine se existem múltiplos loops de renderização ativos simultaneamente.':('DIAGNOSTICO.md; src/input.js; src/local-benchmark.js','Uma cadeia principal animate; medição reusa a cadeia'),
'Se o ambiente em nuvem não possuir GPU adequada, registre explicitamente essa limitação.':('evidencias/dispositivos.json; PERFORMANCE_REPORT.md','Ausência de GPU física e SwiftShader registrados'),
'Prepare um modo de benchmark que permita medir o desempenho no computador do usuário.':('src/local-benchmark.js; evidencias/benchmark-local.log; evidencias/benchmark-mobile.log','Execução, cancelamento, restauração, resize e simulação normal testados'),
'Crie uma branch isolada para avaliar alternativas de renderização.':('git branch --show-current; laboratorio/','lab/recuperacao-edicao7; experimentos preservados'),
'Utilize o símbolo oficial do Instituto Federal do Piauí.':('../../art/institucional/ifpi-vetor-origem.json; evidencias/ifpi.log','AI original publicado no link da instituição e símbolo extraído'),
'Aplique o arquivo vetorial institucional às texturas das roupas.':('../../art/hero-atlas.py; assets.json; evidencias/ifpi.log','Texturas regeneradas a partir da rasterização do vetor oficial'),
'Não utilize símbolos inventados por inteligência artificial.':('../../art/institucional/ifpi-vertical-oficial.ai; src/sprites.js','Símbolo vetorial institucional no atlas, fallback e inspeção'),
'Preserve a geometria, cores e proporções originais.':('../../art/institucional/ifpi-vetor-origem.json; ../../tools/preparar-marca-ifpi.py','Extração dos caminhos sem redesenho/recoloração'),
'Impeça espelhamentos incorretos.':('evidencias/ifpi.log; tests/ifpi-vector.cjs','Compensação de orientação: zero pixels divergentes no ensaio'),
'Utilize testes automatizados de movimentação e navegação.':('evidencias/reconstrucao.log; evidencias/floresta-menu.log','Varreduras, paredes, pontes, rio e entradas nos cenários cobertos'),
'Não migre o projeto principal antes de comprovar os benefícios.':('git branch --show-current; DIAGNOSTICO.md','Sem migração de motor; branch anterior e Site anterior preservados'),
'Não registre ferramentas como utilizadas sem efetivamente utilizá-las.':('LIMITACOES-E-FERRAMENTAS.md','Busca, produção e testes distinguidos; sem geração paga alegada'),
'Capture screenshots reais utilizando posições equivalentes de câmera.':('capturas/capturas.json; comparacao-origem.json; tools/comparacao-edicao7.py','A/C do motor com mesmas posições definidas pelo script de captura'),
'Não utilize imagens geradas externamente como se fossem screenshots reais.':('comparacao-origem.json; capturas/capturas.json','Referências B separadas de capturas A/C'),
}
implemented={
'Mesh batching.':('src/remaster-renderer.js; evidencias/lotes-movimento.log','Conjuntos estáveis reutilizados durante movimento, 60→12 chamadas no ensaio'),
'Verifique se a versão executada está realmente carregando os novos assets.':('capturas/; evidencias/modelos.log; assets.json','Código ativo no HTML identificado por hash e capturas reais'),
'Integre os novos arquivos ao jogo.':('modules.txt; build.py; capturas/','Novas malhas e texturas incorporadas à build'),
'Crie uma visualização aproximada das skins para inspeção dos detalhes.':('src/wardrobe.css; evidencias/ifpi.log; tests/trajes.cjs','Inspeção existente aprimorada com SVG e proporção correta'),
}
rows=[];section='';counts=collections.Counter()
for line_no,line in enumerate((d/'PROTOCOLO-7.txt').read_text().splitlines(),1):
 text=line.strip().removeprefix('* ').strip()
 if not text:continue
 if re.match(r'^\d\d\.',text):section=text;continue
 if not section or text.endswith(':') or text.startswith(('CHRONOS — CRITICAL RECOVERY PROTOCOL','REAL IMPLEMENTATION.','REAL GRAPHICAL','REAL PERFORMANCE','NO FALSE','NO SUPERFICIAL')):continue
 # Observações iniciais ficam visíveis, sem serem tratadas como tarefas executadas.
 context=(section.startswith('01.') and line_no<11) or text in ['A comparação visual anterior demonstrou que a reconstrução ambiental permanece insuficiente.'] or bool(re.match(r'^(30|60|90) FPS:',text))
 state='PENDENTE';evidence='';strategy='Implementar e verificar individualmente; aprovação artística não inferida de testes funcionais.';pending='Sem comprovação individual suficiente de cumprimento integral nesta etapa.'
 if text in validated:state='VALIDADO';evidence,strategy=validated[text];pending='Validade limitada ao ensaio e ao escopo descritos na evidência.'
 elif text in implemented:state='IMPLEMENTADO';evidence,strategy=implemented[text];pending='Integração real; aceite integral do requisito ainda pendente.'
 elif text.startswith(('PORTÃO I —','D — Alternativa WebGPU')):state='BLOQUEADO';pending='GPU física de referência indisponível; sem comprovação da meta ou alternativa executável.'
 elif section.startswith(('07.','11.')) and text in ['Casas.','Telhados.','Fachadas.','Janelas.','Portas.','Vegetação.','Skins.','Uniformes do IFPI.','Residências.','Floresta.','Áreas comerciais.']:state='EM IMPLEMENTAÇÃO';evidence='ASSETS.md; AVALIACAO-VISUAL.md';pending='Mudança parcial comprovada; reconstrução integral ainda pendente.'
 elif section.startswith('15.'):evidence='AVALIACAO-VISUAL.md; comparacao.html';pending='Comparação produzida; padrão artístico completo não aprovado.'
 if context:state='PENDENTE';pending='Contexto da solicitação, excluído do denominador de tarefas.'
 if text.startswith(('FAL:','Higgsfield:','Adobe:','Figma:','Canva:','Replit:','Vercel:','PostHog:')):evidence='LIMITACOES-E-FERRAMENTAS.md';pending='Consulta quando registrada não equivale à produção/validação exigida. Sem consumo pago autorizado.'
 rows.append({'ID':f'R7-{len(rows)+1:03d}','Seção':section,'Linha':line_no,'Descrição':text,'Aplicabilidade':'CONTEXTO' if context else 'SIM','Prioridade':'CRÍTICA' if section.startswith(('01.','03.','04.','12.','14.')) else 'ALTA','Plugin/ferramenta':'Cloud/Git/Playwright/Python; serviços externos conforme LIMITACOES-E-FERRAMENTAS.md','Arquivos envolvidos':evidence,'Estratégia':strategy,'Estado':state,'Testes/evidências':evidence,'Pendências':pending})
with (d/'requisitos.tsv').open('w') as f:
 w=csv.DictWriter(f,fieldnames=rows[0],delimiter='\t');w.writeheader();w.writerows(rows)
w=Workbook();s=w.active;s.title='Edição 7';s.append(list(rows[0]));
for row in rows:s.append(list(row.values()))
s.freeze_panes='D2';s.auto_filter.ref=s.dimensions
for c in s[1]:c.font=Font(bold=True,color='FFFFFF');c.fill=PatternFill('solid',fgColor='214C42')
for col in s.columns:s.column_dimensions[col[0].column_letter].width=min(60,max(14,len(str(col[0].value))+4))
w.save(d/'requisitos.xlsx')
app=[r for r in rows if r['Aplicabilidade']=='SIM'];states=collections.Counter(r['Estado'] for r in app)
summary={'enunciados':len(rows),'contexto':len(rows)-len(app),'requisitosAplicaveis':len(app),'estados':dict(states),'conformidadeValidadaPercentual':round(states['VALIDADO']/len(app)*100,2),'metodo':'Uma linha do protocolo por enunciado; introduções e títulos excluídos. Evidências associadas manualmente por correspondência explícita. Pendências mantidas, inclusive requisitos parcialmente implementados. Não é certificação dos protocolos anteriores.'}
(d/'requisitos-resumo.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False)+'\n');print(json.dumps(summary,ensure_ascii=False))
