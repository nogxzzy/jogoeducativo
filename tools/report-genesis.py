"""Build the evidence report and source archive from the latest actual run."""
from base64 import b64encode
import hashlib
from html import escape
from io import BytesIO
import json
from pathlib import Path
import sys
from zipfile import ZipFile, ZIP_DEFLATED
from collections import Counter
from PIL import Image

root=Path(__file__).resolve().parents[1]
aud=Path(sys.argv[1])
dist=root/'dist'
cast=json.loads((aud/'cast.json').read_text())
bench=json.loads((aud/'bench.json').read_text())
log=(aud/'testes.log').read_text()+'\n'+(aud/'catalogo.log').read_text()
static=json.loads((aud/'static.json').read_text())
basehash=hashlib.sha256((root/'backup/personagens-v41.html').read_bytes()).hexdigest()
releasehash=hashlib.sha256((dist/'chronos.html').read_bytes()).hexdigest()
district=Counter(n['region'] for n in cast if not n['legacy'])
newfiles=[
    'src/residents.js', 'src/resident-social.js', 'src/zzz-resident.css',
    'data/residents.txt', 'data/legacy-residents.txt',
    'art/genesis.py', 'art/genesis-catalog.py', 'art/genesis-atlas.webp', 'art/genesis-registry.json',
    'tests/genesis.cjs', 'tests/genesis-routines.cjs', 'tests/genesis-bench.cjs',
    'tests/genesis-capture.cjs', 'tests/genesis-catalog.cjs', 'tools/preview.py', 'tools/report-genesis.py'
]
changes=[
    'art/cast.py','build.py','modules.txt','README.md','package.json',
    'src/entities.js','src/simulation.js','src/render.js','src/sprites.js','src/cast.js',
    'src/cast-ui.js','src/menus.js','src/interactions.js','src/shell.html','src/input.js',
    'src/career.js','src/save-migration.js','tests/personagens.cjs'
]

def preview(file,label):
    with Image.open(aud/file) as im:
        out=BytesIO()
        im.thumbnail((1100,688),Image.Resampling.NEAREST)
        im.save(out,'WEBP',quality=91,method=4)
    uri=b64encode(out.getvalue()).decode()
    return f'<figure><img src="data:image/webp;base64,{uri}" width="1100" height="688" alt="{escape(label)}"><figcaption>{escape(label)}</figcaption></figure>'

def table(headers,rows):
    header=''.join(f'<th scope="col">{escape(str(v))}</th>' for v in headers)
    body=''.join('<tr>'+''.join(f'<td>{escape(str(v))}</td>' for v in row)+'</tr>' for row in rows)
    return f'<div class="table"><table><thead><tr>{header}</tr></thead><tbody>{body}</tbody></table></div>'

def pt(n):
    return str(n).replace('.',',')

perf=table(['Cenário','FPS médios','1% baixo','P95/P99 quadro (ms)','CPU média/P95/P99 (ms)','Heap JS (MiB)','Pronto (ms)','drawImage/quadro','Perto / visíveis distantes','Erros'],
    [('Personagens',*map(pt,[row['meanFps'],row['low1']]),f"{pt(row['frameP95'])} / {pt(row['frameP99'])}",
        f"{pt(row['cpuMean'])} / {pt(row['cpuP95'])} / {pt(row['cpuP99'])}",*map(pt,[row['heapMiB'],row['readyMs'],row['drawImagePerFrame']]),
        '—',row['errors']) if row['edition']=='personagens' else
     ('Gênese '+(str(row['amount'])+' em estresse' if row['amount'] else 'natural'),*map(pt,[row['meanFps'],row['low1']]),
        f"{pt(row['frameP95'])} / {pt(row['frameP99'])}",
        f"{pt(row['cpuMean'])} / {pt(row['cpuP95'])} / {pt(row['cpuP99'])}",*map(pt,[row['heapMiB'],row['readyMs'],row['drawImagePerFrame']]),
        f"{row['maxNear']} / {row['maxFarVisible']}",row['errors']) for row in bench])
listfiles=lambda paths:'<ul>'+''.join('<li><code>'+escape(p)+'</code></li>' for p in paths)+'</ul>'
versioned=f'''<!doctype html><html lang="pt-BR"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Chronos · Edição Gênese · Relatório e capturas</title>
<style>
:root{{color-scheme:dark;background:#151c2a;color:#f0e4d2;font:16px/1.55 system-ui}}
body{{max-width:1180px;margin:auto;padding:22px 18px 58px}}
h1,h2,h3{{font-family:Georgia,serif;color:#ffe1a1;line-height:1.15}}
h1{{font-size:clamp(35px,6vw,57px);margin:8px 0 12px}}
h2{{margin-top:36px}}
a{{color:#a7eadb}}
p,li{{max-width:90ch}}
figcaption{{padding:5px 0 10px}}
figure{{margin:0;min-width:0}}
figure img{{display:block;width:100%;height:auto;image-rendering:pixelated;border-radius:6px}}
.pair{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:15px 0}}
@media(max-width:660px){{.pair{{grid-template-columns:1fr}}}}
.table{{overflow-x:auto}}
table{{border-collapse:collapse;width:100%;text-align:left;font-size:14px}}
td,th{{padding:8px 10px;border-bottom:1px solid #6f645e;vertical-align:top}}
th{{color:#ffe1a1}}
pre{{max-height:540px;overflow:auto;background:#242d41;padding:15px}}
code{{overflow-wrap:anywhere}}
</style></head>
<body>
<header><h1>Chronos · Edição Gênese</h1>
<p>160 moradores com IDs, nomes e aparências distintas. O elenco reúne 130 novos moradores e 30 personagens anteriores. A validação encontrou 156 abordáveis na rotina comum. Quatro personagens originais seguem as regras de aparição do mundo.</p>
<!-- DELIVERY_LINKS --></header>
<h2>Capturas reais do jogo</h2>
<div class="pair">{preview('praca-anterior.png','Praça central · Edição Personagens')}{preview('praca.png','Praça central · Edição Gênese')}</div>
<div class="pair">{preview('porto-anterior.png','Porto das Memórias · Edição Personagens')}{preview('porto.png','Porto das Memórias · Edição Gênese')}</div>
<div class="pair">{preview('bosque.png','Bosque Ancestral · Edição Gênese')}{preview('montanhas.png','Montanhas Congeladas · Edição Gênese')}</div>
{preview('conversa.png','Agnes conversa com Nerissa do Cabo no Porto das Memórias')}
<h2>População e sistemas sociais</h2>
{table(('Distrito dos novos moradores','População'), sorted(district.items()))}
<p>O catálogo também lista os 30 personagens originais com família, comunidade ou instituição. Os 130 novos moradores ocupam 13 áreas de rotina, incluindo duas áreas portuárias, dentro do mapa existente.</p>
<p>São 22 ofícios para os novos moradores, entre marinharia, pesca, costura, cartografia, ferraria, olaria, cantaria e escrita pública. Seis perfis combinam dois traços e modulam pausas individuais, tom e reações. Os dados registram uma história pessoal, hábito, assunto profissional e referência no mapa para cada morador.</p>
<p>Há 14 falas sociais por personagem, com 160 falas pessoais escritas individualmente. As demais combinam frases de temperamento, detalhes específicos escritos para cada personagem e contexto. O repertório passou na verificação de duplicatas de texto integral. As falas de missões e dos eventos anteriores permanecem separadas.</p>
<p>Agnes pode cumprimentar, conversar, perguntar sobre o ofício e a região, elogiar o trabalho, provocar de leve, pedir desculpas e despedir-se. Horário, chuva, festival, familiaridade, reputação prévia e eventos de algumas missões mudam as respostas. Elogios e conflitos têm efeito limitado por dia. Desculpas recuperam o prejuízo efetivamente registrado. A afinidade social não concede itens, moedas ou XP e é gravada no save v9 como um campo opcional e compacto.</p>
<h2>Arte, rotinas e navegação</h2>
<ul>
<li>O atlas original com aliados, residentes e inimigos foi mantido. O atlas WebP adicional contém 4.160 quadros de 48 × 52 para 130 personagens em quatro direções. Ofícios usam formas de chapéu, penteado, cortes de roupa, adereços, tons de pele, estaturas e ferramentas diferentes. O teste também compara as silhuetas sem cor.</li>
<li>Repouso, caminhada, gestos e trabalho foram renderizados em quadros próprios. As pausas, aproximações de vizinhos e reações se alternam de acordo com horários individuais. Os novos moradores têm pontos de trabalho, descanso, casa e abrigo, com festa na praça e recolhimento em invasões.</li>
<li>As rotas curtas são validadas por colisão e água. O motor verifica novos obstáculos durante o deslocamento. A entidade próxima reduz a aproximação quando a passagem já está ocupada pelo jogador. A navegação existente continua disponível para os personagens originais.</li>
<li>O índice espacial limita a seleção por tela, minimapa, interação e identificação. A atualização completa se concentra nos próximos. Os visíveis distantes fazem passos em intervalos maiores. Os de fora da tela recebem simulação espaçada, e os de fora da área recuperam a rotina ao se aproximarem. O limite de retratos em cache é 32.</li>
<li>O painel usa retrato, nome, ofício, vínculo, temperamento e respostas textuais, respeita fontes escaláveis e permite rolagem em telas estreitas. Nomes só surgem ao se aproximar e o minimapa usa marcadores menores para os novos moradores.</li>
</ul>
<h2>Auditoria e correções</h2>
<p>Foram revisados o empacotamento HTML e Canvas, loop, atualização de diálogos, controles, áudio, sprite caches, clima, festivais, colisão, regiões, progresso, economia, inventário, equipamentos, talentos e salvamento. Há testes anteriores cobrindo os três desfechos de O canal silencioso, recompensas únicas, mapas, água, equipamentos, estoque, áudio mudo, interfaces, restauração de saves e eventos.</p>
{table(['Problema observado durante a integração','Gravidade','Causa e correção'],[
    ['Algumas direções compartilhavam poses de trabalho e gesto','Média','Nos primeiros atlas, o braço ficava ocluído pelo tronco e certos passos coincidiam. Alterei alcance e posição de braços e pés e conferi as 520 combinações de personagem e direção.'],
    ['Pedido de desculpas poderia recuperar mais afinidade que a perdida no limite','Média','Uma primeira versão somava a penalidade nominal. Agora o save guarda apenas o valor efetivamente retirado e o devolve uma vez.'],
    ['Uma implementação direta faria renderização, rótulos e prompts percorrer a população inteira','Média','O índice espacial substituiu a varredura global nos caminhos de execução frequente. O mapa geral pode percorrer a lista ao ser aberto.'],
    ['Estados de invasão podiam mostrar o texto de abrigo de chuva','Baixa','Separei os estados seguro e abrigo e testei a prioridade do evento.'],
    ['Rótulos dos novos NPCs podiam reter nós DOM visitados','Baixa','Rótulos são descartados depois que o jogador se afasta e retratos usam cache com limite.']
])}
<p>As alternativas descartadas foram redesenhar o elenco original, simular todos os moradores por frame e recalcular caminhos longos para cada rotina. O jogo conserva os três finais e as consequências de O canal silencioso, reputação, inventário, lojas, atividades, talentos, códice, festivais, clima, áudio, configurações gráficas e bancos de dados existentes.</p>
<h2>Validação automatizada</h2>
<p>12 arquivos de testes no comando <code>npm test</code>. A suíte nova percorreu os 160 registros, executou 1.280 ações de diálogo e reconheceu 160 nomes, IDs, artes de frente e silhuetas sem repetição. A busca por área caminhável partiu da vila, verificou 102.673 células e conectou todos os pontos dos 130 moradores novos. O início, a compra, as três rotas da missão principal, a restauração do save e a interface móvel foram exercitados pelas suítes. Também foram executados 7.800 passos simulados de agenda, passes por regiões, oito gravações e recargas, troca de resolução, pausa e retorno de foco.</p>
<p>Análise estática em {static['lines']:,} linhas, {static['ids']} IDs estáticos e {static['handlers']} manipuladores inline. Foram encontrados {len(static['duplicates'])} IDs repetidos, {len(static['unresolved'])} referências de elemento pendentes e {len(static['errors'])} diagnósticos das regras aplicadas.</p>
<details><summary>Log integral dos testes</summary><pre>{escape(log)}</pre></details>
<h2>Benchmark comparativo</h2>
<p>Chromium headless em 1.200 × 760, áudio mudo, mesma posição e início às 8h. Uma amostra de 120 intervalos <code>requestAnimationFrame</code> e 180 iterações de atualização e renderização cronometradas por cenário, depois de aquecimento. As chamadas são de <code>drawImage</code> no canvas principal e não representam comandos da GPU. O heap mede apenas JavaScript após coleta. A aglomeração artificial é criada pelo teste.</p>
{perf}
<p>Foram solicitados {sum(b['routeRequests'] for b in bench)} cálculos A* no trecho amostrado. As rotas curtas dos novos moradores usam segmentos pré-validados. O teste sintético mantém os atores em posições próximas no mesmo enquadramento para isolar o custo de simulação e desenho.</p>
<h2>Limitações restantes</h2>
<ul>
<li>As 2.240 falas incluem 160 histórias pessoais com texto integral próprio. A maior parte usa modelos redigidos e dados individuais. Ainda pode haver semelhança percebida de estrutura ou repetição temática numa exploração longa.</li>
<li>Os NPCs têm gestos e atividades compartilhados animados, com adaptação de ferramenta e contexto. Animações manuais exclusivas para todos os ofícios, expressões faciais detalhadas, sistemas de trabalho próprios e relações NPC–NPC persistentes continuam fora desta edição.</li>
<li>O teste comprova acesso geométrico e interação de todos os novos moradores. Os quatro personagens originais condicionais preservam suas regras, e as cenas de conversa foram validadas por ação direta além dos testes na interface. A expansão usa as localidades e o mapa contínuo existentes.</li>
<li>Os resultados de desempenho dizem respeito a este Chromium e a uma sessão automatizada curta. Uso de GPU, memória total de texturas, outros navegadores e estabilidade em várias horas de jogo real ficaram sem medição.</li>
</ul>
<h2>Executar, editar e restaurar</h2>
<p>Abra <code>chronos.html</code> no navegador. Para preservar o acesso ao save de outro endereço, navegador ou arquivo, use a função Exportar da edição anterior e Importar na edição Gênese. O arquivo inclui jogo, sprites e dados. O catálogo e este relatório são arquivos separados.</p>
<p>Use <code>npm run build</code> para recompilar o HTML. <code>python3 art/genesis.py</code> recria o atlas com Pillow. <code>npm install</code> e <code>npx playwright install chromium</code> preparam <code>npm test</code>.</p>
<p>Backup <code>backup/personagens-v41.html</code><br>SHA-256 <code>{basehash}</code></p>
<p>Entrega <code>dist/chronos.html</code><br>SHA-256 <code>{releasehash}</code></p>
<h2>Arquivos novos</h2>{listfiles(newfiles)}
<h2>Arquivos atualizados</h2>{listfiles(changes)}
</body></html>'''
(dist/'relatorio.html').write_text(versioned)
with ZipFile(dist/'chronos-genese-fontes.zip','w',ZIP_DEFLATED) as archive:
    for p in sorted(root.rglob('*')):
        relative=p.relative_to(root)
        if not p.is_file() or relative.parts[0]=='dist' or '__pycache__' in relative.parts or 'node_modules' in relative.parts:
            continue
        archive.write(p,relative.as_posix())
    for p in ['chronos.html','catalogo.html','folha-de-contato.png','relatorio.html']:
        archive.write(dist/p,'dist/'+p)
    for p in sorted(aud.iterdir()):
        if p.suffix in ('.png','.json','.log'):
            archive.write(p,'evidencias/'+p.name)
