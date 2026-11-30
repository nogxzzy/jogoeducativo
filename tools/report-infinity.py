"""Build the Infinity report from actual benchmark and regression results."""
from html import escape
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
import json
import sys

root = Path(__file__).resolve().parents[1]
audit = Path(sys.argv[1])
out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
rows = json.loads((audit/'comparacao.json').read_text())
earlier, current = [row['census'] for row in rows if 'census' in row]
log = (audit/'final-tests.log').read_text()
assert '1.280 ações' in log and '"particlePoolTotal":24' in log
static = json.loads((audit/'static.json').read_text())
stress = json.loads((audit/'stress.log').read_text())
names = {
    'village':'Vilarejo de Chronos','farmers':'Vila dos Fazendeiros','knights_kingdom':'Reino dos Cavaleiros',
    'goblin_forest':'Floresta dos Goblins','haunted_forest':'Floresta Assombrada','cemetery':'Cemitério dos Antigos',
    'swamp':'Pântano Sombrio','caverns':'Cavernas Misteriosas','ruins':'Ruínas Perdidas',
    'frozen_mountains':'Montanhas Congeladas','dragons_territory':'Território dos Dragões'
}
extent = [
    ('Praça central','praça'),('Porto das Memórias','porto'),('Ruínas Perdidas','ruínas'),
]
screens = ['genese-'+slug+'.png' for _,slug in extent]+['infinity-'+slug+'.png' for _,slug in extent]+[
    'sinal-cristal.png','impacto-cristal.png'
]
for f in screens:
    images=out/'capturas'
    images.mkdir(exist_ok=True)
    (images/f).write_bytes((audit/f).read_bytes())

def number(value):
    return ('{:.2f}'.format(value)).replace('.',',')

def figures(filenames, labels):
    pics = ''.join(f'<figure><img src="capturas/{name}" width="1280" height="800" alt="{escape(label)}" loading="lazy"><figcaption>{escape(label)}</figcaption></figure>' for name,label in zip(filenames,labels))
    return '<div class="frames">'+pics+'</div>'

def table(headers, items):
    columns = ''.join(f'<th scope="col">{escape(str(value))}</th>' for value in headers)
    body = ''.join('<tr>'+''.join(f'<td>{escape(str(value))}</td>' for value in row)+'</tr>' for row in items)
    return '<div class="table"><table><thead><tr>'+columns+'</tr></thead><tbody>'+body+'</tbody></table></div>'

def files(names):
    return '<ul>'+''.join('<li><code>'+escape(name)+'</code></li>' for name in names)+'</ul>'

changes=[str(p.relative_to(root)) for part in ['src','tests','tools'] for p in sorted((root/part).iterdir())
         if p.is_file() and (not (root.parent/'chronos-genesis'/part/p.name).exists()
         or p.read_bytes()!=(root.parent/'chronos-genesis'/part/p.name).read_bytes())]
changes+=['README.md','modules.txt','package.json']
shots=''.join('<h3>'+escape(title)+'</h3>'+figures(
    [f'genese-{slug}.png',f'infinity-{slug}.png'],[title+' · Gênese',title+' · Infinity']) for title,slug in extent)
boss=figures(['sinal-cristal.png','impacto-cristal.png'],['Grakthar prepara as Colunas de Cristal','Impacto e recuperação do chefe'])
population=table(['Região por proximidade do ponto de trabalho','Gênese','Infinity'],
    [(label,earlier['byRegion'].get(key,0),current['byRegion'].get(key,0)) for key,label in names.items()])
bench=table(['Edição e cena','FPS','1% mais lento','Quadro médio / P95 / P99 (ms)','CPU P95 / P99 (ms)','Heap JS (MiB)','drawImage / quadro','NPCs visíveis (máx.)','Erros'],[
    ((('Gênese' if r['edition']=='genese' else 'Infinity')+' · '+r['name']),number(r['fps']),number(r['low1']),
     ' / '.join(number(r[k]) for k in ('mean','frameP95','frameP99')),
     ' / '.join(number(r[k]) for k in ('cpuP95','cpuP99')),number(r['heapMiB']),
     number(r['drawPerObservedFrame']),r['visible'],r['errors']) for r in rows if 'name' in r])

markup=f'''<!doctype html>
<html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Chronos Infinity · Relatório técnico</title>
<style>
:root{{color-scheme:dark;background:#141d2c;color:#f7ead6;font-family:system-ui,sans-serif}}
body{{max-width:1180px;margin:auto;padding:28px 18px 62px;line-height:1.55}}
h1,h2,h3{{font-family:Georgia,serif;line-height:1.2;color:#ffe1a2}}
h1{{font-size:clamp(38px,7vw,70px);margin:0 0 10px}}h2{{margin-top:34px}} a{{color:#abebd6}}
p,li{{max-width:96ch}}figure{{margin:0;min-width:0}}img{{display:block;width:100%;height:auto;image-rendering:pixelated}}
.frames{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}}
figcaption{{margin-top:7px}}.table{{overflow:auto}}table{{width:100%;border-collapse:collapse;text-align:left}}
th,td{{padding:6px 10px;border-bottom:1px solid #5e6470}}pre{{max-height:530px;overflow:auto;background:#242e41;padding:15px}}
@media(max-width:650px){{.frames{{grid-template-columns:1fr}}}}
</style>
<body>
<header><h1>Chronos Infinity</h1>
<p>Relatório técnico da edição 5.1</p>
<p><a href="index.html">Jogar Chronos</a> · <a href="chronos-infinity-fontes.zip" download>Baixar fontes, testes e cópia da Gênese</a></p></header>
<h2>Capturas reais</h2><p>Praça, porto e ruínas foram capturados a partir do jogo, com posição, zoom, horário inicial e tamanho de tela equivalentes. As duas últimas imagens mostram a leitura de um ataque e sua resolução.</p>
{shots}{boss}
<h2>População e circulação</h2>
<p>O elenco permaneceu com 160 personagens, 156 abordáveis na rotina comum. Os 130 habitantes adicionados pela Gênese conservam nomes, imagens, diálogos, IDs e afinidades. Os pontos de atividade desses habitantes foram redistribuídos no mapa contínuo. A tabela mostra esses 130 pontos de trabalho, agrupados pela região de jogo mais próxima. Os 30 personagens originais conservam os locais ligados a missões.</p>
{population}
<p>Pares de pontos de trabalho a menos de 4 unidades no mapa inteiro passaram de <strong>{earlier['neighbors']} para {current['neighbors']}</strong>. A menor distância entre pontos de trabalho foi de <strong>{number(earlier['closest'])} para {number(current['closest'])}</strong> unidades. As 520 posições de trabalho, descanso, moradia e visita passaram nas validações de acesso, água, colisão, afastamento de portas e distância entre moradores. As amostras da praça, do porto e das ruínas também registram moradores visíveis.</p>
<p>Cada bairro usa núcleos com capacidade própria. As pausas têm horários individuais, e parte dos moradores visita pontos reservados nas redondezas. Cinco moradores percorrem a rotina nas bordas de regiões de aventura. Nas rotas novas, a consulta espacial de proximidade faz o NPC ceder passagem e buscar um ponto alternativo quando há bloqueio persistente.</p>
<h2>Combate, animação e expedição</h2>
<ul>
<li>Inimigos próximos patrulham, perseguem, anunciam ataques, executam, recuperam e retornam à sua área. Arqueiros têm ataque linear e recuo. Espíritos usam zonas fixas. Golens erguem cristais. Criaturas glaciais alternam zonas perigosas e seguras no próprio anel.</li>
<li>Grakthar, Morveth, Ignis e o Cavaleiro Sem Cabeça alternam ataques na segunda fase. A interface mostra o nome da técnica em preparação e sinaliza a recuperação. A apresentação usa aviso de entrada e motivo sonoro breve, sem cortar o controle. A arena de Grakthar ganhou mosaico em cache e braseiros que reagem à segunda fase.</li>
<li>Sete técnicas mantêm os custos de SP e ganham assinaturas de vento, sombra, terra, sol, chuva de flechas, cristais e fogo. Armas pesadas podem interromper a preparação de inimigos comuns. A adaga ganha uma breve janela evasiva. Agnes recebe sequências de antecipação, conjuração e esquiva com o atlas existente. Áudio procedural, partículas, iluminação localizada e efeitos de nível, vitória e defesa complementam a ação.</li>
<li>Em Os Selos das Ruínas, Leonor pede três inscrições com registros sobre uso comum, comércio e cantaria. O diário e o mapa acompanham a investigação. Agnes conclui abrindo um acervo ou voltando após vencer Grakthar. As rotas têm recompensas, reputação e registros distintos, com entrega única.</li>
</ul>
<h2>Falhas corrigidas</h2>
{table(['Gravidade','Sintoma','Causa e correção'],[
    ('Média','Concentração de atividades em poucos pontos','Os moradores de cada bairro eram espalhados em torno de um centro. Os novos núcleos têm limites, pontos reservados e consulta de vizinhança.'),
    ('Alta','Projéteis atravessavam obstáculos e avançavam durante diálogos','A atualização ignorava paredes e o estado do diálogo. O motor verifica o segmento e pausa projéteis enquanto a interface bloqueia o mundo.'),
    ('Média','Contagem dupla na missão genérica de derrota','O inimigo que já tinha kill_any como objetivo acionava a mesma chave duas vezes. A progressão usa cada chave uma vez.'),
    ('Média','Queda de Agnes mantinha efeitos e deslocamento temporário','A posição mudava sem limpar a batalha ou os efeitos. O socorro limpa a esquiva, cancela preparações e realinha a câmera.'),
    ('Média','Ataques imediatos com pouca indicação de alcance','As táticas usam preparação, área de impacto fixa e janela de recuperação, com testes dentro e fora da área.')
])}
<h2>Testes e desempenho</h2>
<p>14 suítes automatizadas passaram. Incluem 1.280 ações sociais, catálogo de nomes e sprites, navegação, festival, inventário, equipamentos, combate, áudio mudo, os três desfechos de O canal silencioso, migração do save v9 e as duas rotas da expedição. A simulação de estresse específica executou {stress['ticks']:,} passos, {stress['draws']} desenhos, 20 mudanças de posição e {stress['loads']} gravações e recargas, com {stress['actors']} figuras cadastradas no momento da leitura e máximo de {stress['largest']} efeitos mágicos ativos. A análise estática encontrou {len(static['errors'])} diagnósticos nas regras aplicadas, {len(static['duplicates'])} IDs duplicados e {len(static['unresolved'])} referências de elementos sem correspondência.</p>
<p>Chromium headless em 1.280 × 800. Cerca de 90 intervalos de tela e 85 iterações de atualização e desenho por cena. A coluna de CPU mede atualização e renderização no processo do navegador. O heap cobre JavaScript após coleta. As chamadas de drawImage são contagens de Canvas 2D. Os fatores da sessão e do ambiente afetam as amostras.</p>
{bench}
<details><summary>Log dos testes</summary><pre>{escape(log)}</pre></details>
<h2>Compatibilidade e limites</h2>
<p>Formato v9 preservado. O novo campo da expedição é opcional para saves antigos. IDs dos moradores, afinidade, inventário, equipamentos, talentos, economia, missões e festivais seguem compatíveis com a Gênese. A cópia de restauração está em <code>backup/genese-v50.html</code>.</p>
<p>Foram descartados o aumento do mapa, a troca de todos os sprites e o recálculo global de caminhos. Os habitantes usam deslocamentos locais, inclusive nas bordas remotas, com os percursos antigos dos personagens de missão. As silhuetas e os sprites originais dos inimigos foram aproveitados. A edição inclui uma nova expedição, uma arena remodelada e táticas compartilhadas entre famílias. Apresentações por chefe usam áudio curto e HUD. Música exclusiva, novas campanhas inteiras, sprites quadro a quadro independentes por chefe e rotinas persistentes de viagem longa seguem fora desta edição. Uso de GPU, Chrome no Windows e FPS durante horas de jogo real ficaram sem medição.</p>
<h2>Arquivos alterados</h2>{files(changes)}
<p>Para regenerar o jogo a partir das fontes, execute <code>npm run build</code>. Para testar, instale Playwright com <code>npm install</code> e <code>npx playwright install chromium</code>, depois execute <code>npm test</code>. Para jogar offline, abra o arquivo <code>dist/chronos.html</code>.</p>
</body></html>'''
(out/'relatorio.html').write_text(markup)

with ZipFile(out/'chronos-infinity-fontes.zip','w',ZIP_DEFLATED) as bundle:
    for p in sorted(root.rglob('*')):
        relative=p.relative_to(root)
        if p.is_file() and not {'node_modules','__pycache__'}.intersection(relative.parts) and (relative.parts[0]!='dist' or relative.as_posix()=='dist/chronos.html'):
            bundle.write(p,relative)
    for filename in ['comparacao.json','final-tests.log','stress.log','static.json','baseline.sha256','infinity-test.log']:
        bundle.write(audit/filename,'evidencias/'+filename)
