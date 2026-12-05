from pathlib import Path
import json,hashlib,csv,statistics,subprocess
from openpyxl import Workbook
r=Path(__file__).resolve().parent.parent; d=r/'docs/reconstrucao-6'; e=d/'evidencias'
h=hashlib.sha256((r/'dist/chronos.html').read_bytes()).hexdigest()
rows=json.loads((e/'resultados.json').read_text());state={x['teste']:x['status'] for x in rows}
required=['navegacao','movimento','colisoes','personagens','trajes','fauna','missoes','studio','mira','floresta-menu','hud','lotes','render','capturas','paisagem','regressoes','benchmark']
assert all(state.get(name)==0 for name in required),state
assert all(x['htmlSha256']==h for x in rows)
bench=json.loads((e/'benchmark.json').read_text());assert bench['htmlSha256']==h and len(bench['runs'])==12
photos=json.loads((d/'capturas/capturas.json').read_text());assert photos['sourceSha256']==h
metrics=[]
for row in bench['runs']:
 a=row['all']
 metrics.append([row['pass'],row['preset'],row['averageFps'],a['low1'],a['median'],a['p95'],a['p99'],a['max'],a['calls'],a['triangles'],a['cpuP95'],a['gpuP95'],max((v['heapMiB'] for v in row['memory'] if v['heapMiB'] is not None),default=None),str(row['transitions'][0]['pixels'])])
headers=['Repetição','Preset','FPS médio','1% low','Frame mediano ms','P95 ms','P99 ms','Máximo ms','Draw calls médias','Triângulos médios','Submissão P95 ms','GPU P95 ms','Heap máximo MiB','Framebuffer']
with (d/'desempenho.csv').open('w') as f:
 w=csv.writer(f);w.writerow(headers);w.writerows(metrics)
book=Workbook();sheet=book.active;sheet.title='Desempenho';sheet.append(headers)
for row in metrics:sheet.append(row)
sheet.freeze_panes='A2';sheet.auto_filter.ref=sheet.dimensions
book.save(d/'desempenho.xlsx')
table='| Preset | FPS médio entre repetições | 1% low médio | P95 médio em ms | Framebuffer |\n|---|---:|---:|---:|---|\n'
for preset in ['low','medium','high','ultra']:
 group=[v for v in metrics if v[1]==preset]
 table+='| '+preset+' | '+f'{statistics.mean(x[2] for x in group):.2f} | {statistics.mean(x[3] for x in group):.2f} | {statistics.mean(x[5] for x in group):.1f} | '+group[0][-1]+' |\n'
platform=bench['platform']; hardware=bench['runs'][0]['hardware']
(r/'PERFORMANCE_REPORT.md').write_text(f'''# Desempenho medido

Foram executadas 12 amostras, com três medições de 60 segundos por preset e oito segundos de aquecimento por amostra. O percurso reproduzível visita o centro, o cais, o bosque e as residências. A build medida tem SHA256 {h}.

A janela usa 1280 × 720 CSS pixels, DPR 1. O renderizador observado é {hardware['renderer']}. A plataforma registra {platform['cpu']}, {platform['availableThreads']} threads disponíveis e {platform['ramGiB']} GiB de RAM. O navegador é {hardware['browser']}.

{table}
A taxa de quadros local ficou abaixo da meta de 60 FPS. A meta de 60–90 FPS em GPU física permanece BLOQUEADA para validação, pois o hardware de referência do jogador é desconhecido e o ambiente disponível usa rasterização por software.

O arquivo evidencias/benchmark.json contém as 12 medições, 1% lows, percentis, transições, chamadas de desenho, triângulos, amostras de heap e identificação do renderizador. A extensão de timer foi consultada quando disponível. O tempo de submissão inclui bloqueios do driver. O heap JavaScript exclui memória de imagens e VRAM. A VRAM física permanece sem medição.

Os limites internos de resolução e as configurações de cada preset estão registrados por amostra. O perfil Baixo conserva o limite selecionado de 30 FPS. Alto utiliza limite de 60 FPS e Ultra usa execução sem limite. O diagnóstico por software constitui um limite desta medição.

A otimização de batches e culling foi comparada com o envio original em seis cenas na mesma build. O teste exige zero pixels diferentes e registra a redução de chamadas em evidencias/render.log. Esse resultado comprova equivalência de imagem no ensaio executado.
''')
test_table='| Verificação | Resultado | Evidência |\n|---|---|---|\n'
for row in rows:
 result='Executada, resultado local abaixo de 60 FPS' if row['teste']=='benchmark' else 'APROVADO nos casos executados'
 test_table+=f"| {row['teste']} | {result} | evidencias/{row['log']} |\n"
(r/'TEST_REPORT.md').write_text(f'''# Testes da edição 6

A build com SHA256 {h} concluiu os comandos registrados abaixo. A suíte original npm test contém 19 arquivos de testes. Os ensaios adicionais cobrem os recursos e os bugs desta reconstrução.

{test_table}
As evidências ficam em docs/reconstrucao-6. O catálogo GLB foi importado no Blender com 40 malhas, UVs e coordenadas finitas. O pacote inclui 13 imagens de materiais, com 11 utilizadas pelas malhas exportadas. A abertura offline e a integridade do ZIP possuem relatórios próprios.

## Dez revisões

| Revisão | Conferência realizada |
|---|---|
| Arquitetura | Sintaxe, ordem dos módulos, build autocontida e diff |
| Recursos | 1.664 poses dos protagonistas, 1.480 quadros da fauna e bordas de 5.984 quadros de elenco |
| Cenários | 28 casas, portas, circulação e 140 percursos comparados |
| Câmera | Inversa da projeção, terreno, água, pontes e seleção |
| Iluminação | Capturas reais e recepção de sombras pelos sprites |
| Personagens | Identidades, pés, empunhaduras e visualização dos trajes |
| Interface | HUD, mapa, missões, inspeção, teclado e viewports |
| Desempenho | 12 amostras medidas por software, abaixo de 60 FPS |
| Funcionalidades | 19 suítes originais, migração e testes específicos de navegação |
| Fidelidade | Comparações com a versão anterior e referências. Equivalência ambiental profunda REPROVADA nas três vistas gerais |

## Falhas encontradas e corrigidas

O teste de colisão reproduziu travessia de uma porta por NPC, inimigo e Agnes em deslocamentos longos. A correção verifica o segmento completo. A verificação do atlas encontrou um joelho do golem abaixo do apoio na pose de queda. A interpolação da articulação foi corrigida e o atlas regenerado.

A inspeção inicialmente não participava do bloqueio de modais e podia reter uma tecla de movimento. Os diálogos nativos bloqueiam a simulação, e a abertura limpa a entrada e a velocidade acumulada.

A rotina de Mestre Elias não concluía a ida e atravessava água na volta. O planejador utiliza as pontes. O trabalho histórico de Jonas fica dentro do lago. A navegação o conduz à margem, mantendo os dados originais. Nove casos aquáticos cobrem pontes, cristal, quadro longo e recuperação gradual.

Os resultados intermediários foram preservados separadamente. Os testes de aceitação desta build passaram nos casos executados. A aceitação artística, a associação completa da matriz e a meta em GPU física continuam pendentes.

## Instruções para o tester

1. Abra o link privado com a mesma conta do ChatGPT, ou extraia o ZIP e abra o HTML no Chrome ou Edge.
2. Selecione Björn, Agnes e a dupla. Use WASD ou setas, E para interagir, M para o mapa, I para o inventário e Esc para os menus.
3. Abra a inspeção de trajes. Confira direções, roupas, emblema, equipamentos, animação e fechamento da janela após segurar uma tecla.
4. Rastreie uma missão no mapa. Observe a indicação do próximo NPC, o marcador na borda do minimapa e a atualização após diálogo.
5. Confira portas, quinas, esquivas, companheiros e animais. Visite as três pontes, a nascente, a foz e as bordas montanhosas.
6. Importe uma cópia da partida para conferir progresso, inventário, equipamentos, talentos e missões.
7. Experimente os quatro presets. O parâmetro diagnostico no endereço habilita o painel técnico para observar o desempenho no seu computador.

Para reproduzir a validação funcional do código, use npm run build e npm run test:release. A medição completa está em npm run bench:studio.
''')
subprocess.run(['python3','tools/requisitos-edicao6.py'],cwd=r,check=True,stdout=subprocess.DEVNULL)
coverage=json.loads((d/'cobertura.json').read_text())
(d/'RELATORIO.md').write_text(f'''# Entrega verificável de Chronos

Esta versão integra personagens em oito direções, fauna redesenhada, inspeção de roupas, o símbolo oficial do IFPI, marcadores de missão, colisões contínuas, navegação por pontes, margens, nascente, foz e montanhas. O jogo conserva o estilo 2.5D e os sistemas históricos e educacionais.

A equivalência ambiental profunda é REPROVADA nas três vistas gerais A/C, que permanecem muito semelhantes. A meta em hardware físico segue sem validação. Esta entrega é uma versão para testes, com trabalho artístico substancial ainda pendente. Os resultados executados e as limitações estão nos relatórios da raiz. A produção artística desta edição foi local. As operações de ferramentas e as escolhas técnicas estão em IMPLEMENTACAO.md.

A matriz possui {coverage['registros']} enunciados, com {coverage['criteriosCanonicos']} formas textuais normalizadas. Há {coverage['validadosIndividualmente']} formas canônicas individualmente relacionadas a evidências, de {coverage['canonicosAplicaveis']} aplicáveis na classificação atual. A conformidade formal registrada é {coverage['conformidadeIndividualPct']}%. A associação individual e a revisão semântica ainda limitam esse indicador. Os estados por registro são {json.dumps(coverage['porEstado'],ensure_ascii=False)}.

O protocolo 5.0 termina com uma frase incompleta. Os três textos foram preservados com hashes. Os requisitos anteriores continuam nos diretórios históricos. As novas referências da conversa foram examinadas e descritas em referencias.md. As comparações locais incluem as nove imagens incorporadas ao documento anterior.

As instruções do tester estão em TEST_REPORT.md. O relatório de desempenho contém as 12 amostras da build {h}. As fontes incluem o manifesto assets.json e a biblioteca GLB com todas as 28 casas e 12 recursos adicionais.

A lista de arquivos desta reconstrução é registrada em arquivos-modificados.txt. Os relatórios de execução registram resultados reais, incluindo as reprovações intermediárias tratadas.
''')
files=subprocess.run(['git','diff','--name-only','4dafc17'],cwd=r,text=True,stdout=subprocess.PIPE,check=True).stdout
files+=subprocess.run(['git','ls-files','--others','--exclude-standard'],cwd=r,text=True,stdout=subprocess.PIPE,check=True).stdout
(d/'arquivos-modificados.txt').write_text('\n'.join(sorted(set(files.splitlines())))+'\n')
print('Relatórios verificados para',h)
