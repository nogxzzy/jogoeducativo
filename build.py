from base64 import b64encode
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parent
src = root / 'src'
names = [name.strip() for name in (root/'modules.txt').read_text().splitlines() if name.strip()]
script = '\n'.join((src/f'{name}.js').read_text().rstrip() for name in names)
atlas = root/'art'/'world-atlas.png'
cells = root/'art'/'world-atlas.json'
script = script.replace('/* LANDSCAPE_CELLS */ {}', cells.read_text().strip(), 1)
script = script.replace("/* LANDSCAPE_PNG */ ''",
                        "'data:image/png;base64,"+b64encode(atlas.read_bytes()).decode('ascii')+"'", 1)
cast = root/'art'/'cast-atlas.png'
cast_frames = root/'art'/'cast-atlas.json'
script = script.replace('/* CAST_FRAMES */ {}', cast_frames.read_text().strip(), 1)
script = script.replace("/* CAST_PNG */ ''",
                        "'data:image/png;base64,"+b64encode(cast.read_bytes()).decode('ascii')+"'", 1)
resident_data = root/'art'/'genesis-registry.json'
resident_atlas = root/'art'/'genesis-atlas.webp'
script = script.replace('/* RESIDENTS_DATA */ {}',resident_data.read_text().strip(),1)
script = script.replace("/* RESIDENTS_WEBP */ ''",
                        "'data:image/webp;base64,"+b64encode(resident_atlas.read_bytes()).decode('ascii')+"'",1)
knight_art = root/'art'/'bjorn-remaster.png'
script = script.replace("/* REMASTER_KNIGHT_PNG */ ''",
                        "'data:image/png;base64,"+b64encode(knight_art.read_bytes()).decode('ascii')+"'",1)
# Detail plates are decoded only when a portrait or the wardrobe requests them.
import json
detail_files = {'bjorn':'bjorn-detail.webp','agnes':'agnes-detail.webp',
                'ifpi':'institucional/ifpi-assinatura-oficial.svg'}
indices = json.loads((root/'art'/'resident-detail.json').read_text())
for page in sorted({v[0] for v in indices.values()}):
    detail_files[str(page)] = f'resident-detail-{page}.webp'
detail_sources = {}
for key, filename in detail_files.items():
    asset = root/'art'/filename
    mime = {'.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp'}[asset.suffix]
    detail_sources[key] = f'data:{mime};base64,'+b64encode(asset.read_bytes()).decode('ascii')
script = script.replace('/* HUMAN_DETAIL_IMAGES */ {}',json.dumps(detail_sources,separators=(',',':')),1)
script = script.replace('/* HUMAN_DETAIL_FRAMES */ {}',json.dumps(indices,separators=(',',':')),1)
institutional_symbol = root/'art'/'institucional'/'ifpi-simbolo-oficial.svg'
script = script.replace("/* IFPI_SYMBOL_SVG */ ''", "'data:image/svg+xml;base64,"+b64encode(institutional_symbol.read_bytes()).decode('ascii')+"'",1)
pose_manifest = root/'art'/'hero-poses.json'
script = script.replace('/* HERO_POSE_LAYOUT */ {}', pose_manifest.read_text().strip(), 1)
for hero in ('bjorn', 'agnes'):
    artwork = (root/'art'/f'{hero}-poses.png').read_bytes()
    marker = f"/* {hero.upper()}_POSES_PNG */ ''"
    if script.count(marker) != 1:
        raise ValueError(f'Marcador de atlas ausente ou duplicado para {hero}.')
    script = script.replace(marker, "'data:image/png;base64,"+b64encode(artwork).decode('ascii')+"'", 1)
fauna_manifest = root/'art'/'fauna-atlas.json'
fauna_artwork = root/'art'/'fauna-atlas.webp'
script = script.replace('/* FAUNA_LAYOUT */ {}', fauna_manifest.read_text().strip(), 1)
script = script.replace("/* FAUNA_WEBP */ ''",
                        "'data:image/webp;base64," + b64encode(fauna_artwork.read_bytes()).decode('ascii') + "'", 1)
if '</script' in script.lower():
    raise ValueError('A marca de fechamento de script deve ser escapada no código.')
styles = '\n'.join(file.read_text() for file in sorted(src.glob('*.css')))
shell = (src/'shell.html').read_text()
html = shell.replace('  <!-- CHRONOS_STYLE -->', f'  <style>\n{styles}  </style>', 1)
html = html.replace('  <!-- CHRONOS_SCRIPT -->', f'  <script>\n{script}\n  </script>', 1)
dist = root/'dist'
dist.mkdir(exist_ok=True)
file = dist/'chronos.html'
file.write_text(html)
print(f'{file.name} · {file.stat().st_size} bytes')

guide = """CHRONOS · CRÔNICAS DO VALE
Reconstrução visual 2.5D · Versão para testes

1. Extraia o ZIP e abra Chronos Remaster 2.5D.html no Chrome ou Edge.
2. Selecione Björn, Agnes ou a dupla e inicie uma aventura.
3. Use WASD para andar, E para interagir, M para abrir o mapa e Esc para pausar.
4. Marque a Pedra da Cheia para começar a investigação do rio.
5. Em Configurações, use Medir desempenho durante exploração para registrar o computador.
6. O resultado pode ser baixado em JSON. O percurso de câmera oferece uma medição separada.

Em Configurações, escolha a qualidade ou alterne para a pixel art clássica.
Acrescente ?diagnostico ao endereço para ver FPS e métricas do renderizador.
Acrescente ?geometria para abrir o modo de inspeção com simulação congelada.
O jogo funciona offline e aceita partidas exportadas das versões anteriores.
"""
archive = dist/'Chronos-Remaster-25D.zip'
with ZipFile(archive, 'w', ZIP_DEFLATED, compresslevel=9) as package:
    for name, content in [('Chronos Remaster 2.5D.html', html), ('LEIA-ME.txt', guide)]:
        item = ZipInfo(name)
        package.writestr(item, content.encode('utf-8'), ZIP_DEFLATED, compresslevel=9)
print(f'{archive.name} · {archive.stat().st_size} bytes')
