"""Lossless SVG extraction and texture baking from the institutional AI/PDF source."""
from pathlib import Path
import re,json,hashlib
import fitz
root=Path(__file__).resolve().parents[1];folder=root/'art/institucional'
source=folder/'ifpi-vertical-oficial.ai'
page=fitz.open(source)[0]
drawings=page.get_drawings();assert len(drawings)==10 and not page.get_images()
symbol=fitz.Rect(drawings[0]['rect'])
for item in drawings[1:]:symbol|=item['rect']
full=fitz.Rect(symbol)
for block in page.get_text('blocks'):full|=fitz.Rect(block[:4])
svg=page.get_svg_image(text_as_path=True)
for name,rect in [('ifpi-simbolo-oficial',symbol),('ifpi-assinatura-oficial',full)]:
 cropped=re.sub(r'width="[^"]+" height="[^"]+" viewBox="[^"]+"',f'width="{rect.width}" height="{rect.height}" viewBox="{rect.x0} {rect.y0} {rect.width} {rect.height}"',svg,count=1)
 assert cropped!=svg
 (folder/(name+'.svg')).write_text(cropped)
 if name=='ifpi-simbolo-oficial':page.get_pixmap(matrix=fitz.Matrix(4,4),clip=rect,alpha=True).save(str(folder/(name+'.png')))
report={'source':'https://www.ifpi.edu.br/a-instituicao/reitoria/comunicacao/manuais-e-marcas','folder':'https://drive.google.com/drive/folders/1RsJI_RDhGuCzjRJ0nLfnS6wdolBZ8xYz','fileId':'1DXLpkpBZDb5qYbjZ4FKIeq2xucneLNDG','originalSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'vectorPaths':10,'embeddedRasterImages':0,'symbolBounds':list(symbol),'signatureBounds':list(full),'process':'SVG extraído sem reconstruir caminhos; recorte por viewBox. PNG de textura rasterizado a partir do vetor oficial.'}
(folder/'ifpi-vetor-origem.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
print(json.dumps(report,ensure_ascii=False))
