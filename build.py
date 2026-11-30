from base64 import b64encode
from pathlib import Path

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
