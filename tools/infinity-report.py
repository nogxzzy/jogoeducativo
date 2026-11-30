"""Build the standalone delivery report and traceability table from test artifacts."""

import csv
import html
import json
import shutil
import sys
from collections import Counter
from pathlib import Path
from statistics import median

root = Path(__file__).resolve().parents[1]
audit = Path(sys.argv[1])
output = Path(sys.argv[2])
output.mkdir(parents=True, exist_ok=True)
esc = html.escape


def document(title, body):
    return f'''<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · Chronos</title>
<style>
:root{{--paper:#f4eedc;--ink:#263431;--deep:#182d2b;--gold:#8b632c;--line:#c5b898}}
*{{box-sizing:border-box}}
body{{margin:0;background:#e8dfc8;color:var(--ink);font:1rem/1.58 system-ui,sans-serif}}
header{{background:var(--deep);color:var(--paper);padding:36px max(20px,calc((100vw - 1080px)/2));border-bottom:4px solid #b99853}}
header p{{margin-bottom:0;color:#e9cea2}} h1,h2,h3{{font-family:Georgia,serif;line-height:1.25}} h1{{font-size:clamp(2rem,5vw,3.6rem);margin:.25em 0}}
main{{max-width:1120px;margin:auto;padding:22px 20px 54px}} nav{{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 25px}}
a{{color:#25514a}} nav a{{display:inline-block;padding:6px 13px;border:1px solid var(--line);border-radius:6px;background:var(--paper);font-weight:650}}
section{{margin:24px 0}} aside,.table-wrap,figure,pre{{background:var(--paper);border:1px solid var(--line);border-radius:7px}}
aside,pre{{padding:12px 16px}} .table-wrap{{overflow:auto}} table{{width:100%;border-collapse:collapse;text-align:left;font-size:.9rem}} th,td{{padding:8px 10px;vertical-align:top;border-bottom:1px solid #d7cdb1}}
thead{{background:#ded0aa}} tbody tr:nth-child(even){{background:#ebe3cc}} code{{overflow-wrap:anywhere}} pre{{overflow:auto}}
.gallery{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,370px),1fr));gap:12px}} figure{{padding:8px;margin:0}} figure img{{display:block;width:100%;height:auto}} figcaption{{padding:6px 3px}}
fieldset{{margin-bottom:12px;border:1px solid var(--line)}} input,select{{max-width:100%;font:inherit;padding:4px 8px;margin:4px}}
:focus-visible{{outline:3px solid #3b776b;outline-offset:2px}}
</style></head><body><header><p>Chronos · Crônicas do Vale</p><h1>{title}</h1></header><main>{body}</main></body></html>'''


matrix_path = root / "docs/matriz-infinity.tsv"
with matrix_path.open(encoding="utf-8", newline="") as stream:
    columns, *systems = csv.reader(stream, delimiter="\t")
assert [int(row[0]) for row in systems] == list(range(1, 101))
assert all(len(row) == len(columns) and 0 <= int(row[3]) <= 10 for row in systems)
status = Counter(row[2] for row in systems)
options = "".join(f'<option>{esc(key)}</option>' for key in status)
table_rows = "".join(
    '<tr data-state="' + esc(row[2]) + '">' +
    "".join(f"<td>{esc(cell)}</td>" for cell in row) + "</tr>" for row in systems
)
table_heads = "".join(f'<th scope="col">{esc(item)}</th>' for item in columns)
status_labels = {
    "Implementada e testada": "implementados e testados",
    "Implementada, mas ainda não testada": "implementados e aguardando testes",
    "Parcialmente implementada": "parciais",
    "Pendente por limitação técnica": "pendentes",
}
summary = " · ".join(f"{status[key]} {label}" for key, label in status_labels.items() if status[key])
matrix_body = f'''
<nav><a href="relatorio-project-infinity.html">Relatório e capturas</a><a href="matriz-project-infinity.tsv" download>Baixar planilha TSV</a></nav>
<p>Os 100 sistemas solicitados. As evidências indicam recursos em uso, incluindo a base V12. As pendências incluem componentes da especificação e validação em outros cenários.</p>
<p>Escala de 0 a 10. Zero indica que a entrega solicitada está ausente. De 1 a 4, a cobertura é inicial. De 5 a 7, há integração parcial. Oito ou nove exige evidência de funcionamento e limitações delimitadas. Dez exige cobertura integral e validação completa.</p>
<fieldset><legend>Filtrar matriz</legend><label>Texto <input type="search" id="filter"></label>
<label>Estado <select id="state"><option value="">Todos</option>{options}</select></label></fieldset>
<p id="systems-count" aria-live="polite">100 sistemas · {esc(summary)}</p>
<div class="table-wrap" role="region" aria-label="Matriz dos sistemas" tabindex="0"><table><thead><tr>{table_heads}</tr></thead><tbody>{table_rows}</tbody></table></div>
<script>
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');
const filter=document.getElementById('filter'),state=document.getElementById('state');
function update(){{
  let count=0;const terms=normalize(filter.value.trim()).split(/\\s+/);
  for(const row of document.querySelectorAll('tbody tr')){{
    const content=normalize(row.textContent);
    row.hidden=(state.value&&row.dataset.state!==state.value)||terms.some(term=>!content.includes(term));
    if(!row.hidden) count++;
  }}
  document.getElementById('systems-count').textContent=count+' de 100 sistemas';
}}
filter.addEventListener('input',update);state.addEventListener('change',update);
</script>'''
(output / "matriz-project-infinity.html").write_text(document("Matriz de rastreabilidade", matrix_body), encoding="utf-8")
shutil.copyfile(matrix_path, output / "matriz-project-infinity.tsv")

with (audit / "bench.log").open() as stream:
    bench_lines = [line.split(maxsplit=1) for line in stream if line.startswith(("BASE ", "NOVA "))]
pairs = {tag: [json.loads(raw) for key, raw in bench_lines if key == tag] for tag in ("BASE", "NOVA")}
assert len(pairs["BASE"]) == len(pairs["NOVA"]) == 3
measurements = [
    ("FPS renderizado", "fps", 1),
    ("Frame médio (ms)", "mean", 2),
    ("Frame p95 (ms)", "p95", 2),
    ("Frame p99 (ms)", "p99", 2),
    ("1% mais lento (FPS)", "onePercentLow", 1),
    ("Heap JS (MiB)", "heap", 2),
]
bench_rows = []
for label, key, digits in measurements:
    values = tuple(median(sample[key] for sample in group) for group in pairs.values())
    if key == "heap":
        values = tuple(value / 2**20 for value in values)
    bench_rows.append("<tr><th scope='row'>" + label + "</th>" +
                      "".join(f"<td>{value:.{digits}f}</td>" for value in values) + "</tr>")
bench_table = "".join(bench_rows)
pics = output / "infinity-capturas"
pics.mkdir(exist_ok=True)
captions = {
    "rio-antes": "Antes · V12 à beira do rio.",
    "rio-depois": "Depois · A mesma margem, com correnteza e ponto de descanso.",
    "relogio": "O Segredo do Rio no Relógio de Chronos.",
    "acervo": "O Acervo do Vale após concluir as investigações.",
    "mapa": "Mapa real com a legenda dos símbolos.",
    "foto": "Enquadramento com HUD oculto no modo fotografia.",
}
for name in captions:
    shutil.copyfile(audit / "capturas" / (name + ".png"), pics / (name + ".png"))
figures = "".join(f'<figure><a href="infinity-capturas/{name}.png"><img loading="lazy" src="infinity-capturas/{name}.png" alt="{caption}"></a><figcaption>{caption}</figcaption></figure>'
                  for name, caption in captions.items())
logs = output / "infinity-evidencias"
logs.mkdir(exist_ok=True)
for name in ("baseline.log", "final.log", "target-final.log", "bench.log"):
    shutil.copyfile(audit / name, logs / name)

report = f'''
<nav><a href="matriz-project-infinity.html">Consultar os 100 sistemas</a><a href="chronos-project-infinity-fontes.zip" download>Baixar código e restauração</a></nav>
<aside><strong>Entrega incremental da edição 13.0.</strong> {esc(summary)}. A matriz contém a revisão item a item e indica a próxima implementação ou teste necessário.</aside>
<section><h2>O que entrou no jogo</h2>
<ul><li>Os 15 Ecos podem ser investigados nos mapas existentes. Cada caso tem um local, duas evidências, uma interpretação, até três pistas e a escolha de destino do fragmento. O Relógio restaurado mostra futuros explicitamente hipotéticos. Oito registros históricos do códice dão contexto.</li>
<li>O diário, os rumores, a navegação, a reputação, a experiência, o Acervo e as Cartas usam o mesmo progresso. O jardim ganha uma alteração visual persistente. Nove títulos cosméticos acompanham investigação, exploração, artesanato e pesquisa.</li>
<li>O rio usa uma largura compartilhada entre arte, movimentação e inspeção, com correnteza e reflexo de atores em qualidade alta. A travessia entre as margens mantém a dupla junta. O mapa mostra legenda, banco, barca e lugares de investigação próximos.</li>
<li>Descanso, contemplação, câmera de fotografia e álbum local. As opções incluem HUD imersivo, suporte a gamepad e quatro dificuldades ajustáveis durante a campanha. Personalizada permite ajustar aviso inimigo, oportunidade de contra-ataque e dano recebido.</li></ul></section>
<section><h2>Correções e preservação</h2>
<p><strong>Rio.</strong> As margens, o mapa e a água jogável usavam larguras discrepantes. A seção transversal comum mantém continuidade das margens e preserva os trechos navegáveis das pontes. Os reflexos são limitados ao contorno da água. O custo da correnteza é limitado ao campo de visão.</p>
<p><strong>Progresso.</strong> O formato v9 mantém os três espaços e os backups existentes. Os dados dos Ecos são opcionais e carregam apenas conclusões válidas, pistas e leituras. O álbum é separado da partida e guarda até 12 fotos no navegador. Os testes de regressão exercitam a migração legada, os cenários, a campanha e os três modos de personagens.</p>
<p>A base preservada e as referências verificadas continuam em Canvas 2D. O artefato atual é o Relógio narrativo 2D. A remoção anterior do Orbe continua vigente.</p>
</section>
<section><h2>Testes e regressão</h2>
<p>O conjunto de referência executou 17 suítes na V12. Foram executadas 18 suítes na edição atual, incluindo uma rodada dedicada à nova integração e importação de um save gerado na V12. A inspeção automatizada percorreu 1.199 amostras do rio e as três pontes, com e sem a passagem cristalina. As 15 investigações foram validadas em sua ordem de dependências, com recompensas únicas, dois desfechos e recarga de progresso. O fluxo inicial, álbum, cartas, títulos, dificuldade e legenda foram verificados pela interface, e o gamepad por entradas simuladas.</p>
<ul><li><a href="infinity-evidencias/baseline.log">Saída das 17 suítes da V12</a></li>
<li><a href="infinity-evidencias/final.log">Saída das 18 suítes</a></li>
<li><a href="infinity-evidencias/target-final.log">Teste das funcionalidades Infinity e compatibilidade V12</a></li>
<li><a href="infinity-evidencias/bench.log">Medições brutas das três rodadas</a></li></ul>
</section>
<section><h2>Desempenho medido</h2>
<p>Medianas das três rodadas de 136 intervalos de quadro, com aquecimento e o mesmo enquadramento à margem do rio em modo dupla. Chromium 156 headless no Debian 13, resolução 1280 × 800, câmera sem efeitos de impacto e áudio silenciado. A amostra de heap é aproximada e não indica vazamento. 1% mais lento representa a média dos dois maiores intervalos por rodada convertida em FPS.</p>
<div class="table-wrap"><table><thead><tr><th>Métrica</th><th>V12</th><th>Infinity</th></tr></thead><tbody>{bench_table}</tbody></table></div>
<p>No ensaio acelerado de 7.200 segundos de simulação, a execução durou 65,49 s na V12 e 73,92 s em Infinity. Os dois ensaios mantiveram o estado válido, caches limitados e zero erros de execução. Como cada edição teve uma rodada nesse ensaio, a diferença precisa de repetição isolada antes de ser atribuída ao código. Sessões reais de várias horas, latência, GPU, memória total, draw calls e aparelhos físicos ainda precisam de perfil próprio.</p>
</section>
<section><h2>Capturas reais</h2>
<p>As duas primeiras são capturas da mesma margem, com posição, enquadramento e seleção equivalentes. As demais foram registradas durante os testes da edição Infinity.</p>
<div class="gallery">{figures}</div>
</section>
<section><h2>Arquivos e restauração</h2>
<p>O pacote inclui o HTML original V12 com SHA-256, a matriz, os fontes e os testes. Para jogar offline, abra <code>dist/chronos.html</code>. Execute <code>npm run build</code> para recompilar e <code>npm test</code> para verificar. Instale o Playwright e o Chromium para rodar os testes.</p>
<p>Ao voltar à V12, exporte a partida Infinity antes e use o HTML <code>backup/project-infinity-v12.html</code>. Guarde o save da edição nova separado. A V12 lê os campos que conhecia e pode descartar os campos dos Ecos ao salvar outra vez. A cópia de restauração dos fontes também é fornecida.</p>
<p><b>Novos módulos</b> <code>infinity-controls.js</code>, <code>infinity-echo-data.js</code>, <code>infinity-echo.js</code>, <code>infinity-exploration.js</code>, <code>infinity-river.js</code> e <code>zzzzzzz-infinity.css</code>.</p>
<p><b>Integração</b> <code>battle-art.js</code>, <code>battle-tactics.js</code>, <code>cast-ui.js</code>, <code>combat.js</code>, <code>input.js</code>, <code>interactions.js</code>, <code>journal.js</code>, <code>menus.js</code>, <code>omega-terrain.js</code>, <code>render.js</code>, <code>save.js</code>, <code>settings.js</code>, <code>shell.html</code>, <code>simulation.js</code>, <code>wayfinder-map.js</code> e <code>world.js</code>. Além de <code>modules.txt</code>, <code>package.json</code>, <code>README.md</code>, <code>tests/project-infinity.cjs</code> e os geradores de relatório e matriz.</p>
</section>
<section><h2>Pendências de produção</h2>
<p>Continuam abertas a renovação HD-2D mais ampla, mudanças completas de terreno por época, novas regiões com exploração vertical, transportes terrestres, chefes e novas habilidades, residência, museu como edifício, áudio regional em camadas e Nova Jornada+. A matriz acompanha também as revisões técnicas incompletas, a diversidade de soluções nas missões e as necessidades de testes com jogadores reais.</p>
</section>'''
(output / "relatorio-project-infinity.html").write_text(document("Project Infinity", report), encoding="utf-8")
