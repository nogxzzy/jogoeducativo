from pathlib import Path
from PIL import Image,ImageOps,ImageDraw,ImageFont
import json,html,hashlib
root=Path(__file__).resolve().parents[1];d=root/'docs/recuperacao-7';before=root/'docs/reconstrucao-6/capturas';refs=root/'docs/reconstrucao/referencias'
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
scenes=[('praca','image7.png','Praça'),('residencial','image4.png','Residências'),('floresta','image1.png','Floresta')]
canvas=Image.new('RGB',(1440,990),'#111b1b');draw=ImageDraw.Draw(canvas)
for row,(scene,ref,label) in enumerate(scenes):
 for col,(file,title) in enumerate([(before/f'{scene}-limpa.jpg','A · Edição 6'),(refs/ref,'B · Referência obrigatória'),(d/'capturas'/f'{scene}-limpa.jpg','C · Laboratório 7')]):
  im=ImageOps.contain(Image.open(file).convert('RGB'),(480,290));x=col*480;y=row*330
  canvas.paste(im,(x+(480-im.width)//2,y+35+(290-im.height)//2));draw.text((x+8,y+8),title+' · '+label,font=font,fill='#eee8d6')
canvas.save(d/'comparacao-ABC.jpg',quality=94)
parts=['<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Chronos · Comparação real 7</title><style>body{background:#14211f;color:#eee8d6;font:17px system-ui;margin:24px}section{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}img{width:100%;height:auto}figure{margin:0}h2{margin-top:40px}p{max-width:1000px}</style><h1>Chronos · Comparação do laboratório 7</h1><p>A e C são capturas do motor nas mesmas posições de câmera. B contém referências obrigatórias extraídas do documento; cenas de outros jogos não são evidências de implementação. A remasterização integral permanece sem aprovação artística. Consulte AVALIACAO-VISUAL.md.</p>']
for scene,ref,label in scenes:
 parts.append('<h2>'+label+'</h2><section>')
 for src,title in [(f'../reconstrucao-6/capturas/{scene}-limpa.jpg','A · Edição 6'),(f'../reconstrucao/referencias/{ref}','B · Referência'),(f'capturas/{scene}-limpa.jpg','C · Laboratório 7')]:parts.append(f'<figure><figcaption>{title}</figcaption><img loading="lazy" src="{src}"></figure>')
 parts.append('</section>')
parts.append('<h2>Todas as nove referências do documento</h2><section>')
for file in sorted(refs.glob('image*')):parts.append(f'<figure><figcaption>{html.escape(file.name)}</figcaption><img loading="lazy" src="../reconstrucao/referencias/{file.name}"></figure>')
parts.append('</section><h2>Capturas reais adicionais</h2><section>')
for file in sorted((d/'capturas').glob('*.jpg')):
 if '-limpa' not in file.name:parts.append(f'<figure><figcaption>{html.escape(file.stem)}</figcaption><img loading="lazy" src="capturas/{file.name}"></figure>')
parts.append('</section></html>');(d/'comparacao.html').write_text('\n'.join(parts))
manifest={'A':'Edição 6, 554548d, build 2bb01734a435dd7867eb42970703983e8df93d15be67af5d2ccd988045fb2b45','B':'Nove imagens incorporadas ao documento mestre; novos anexos inline orientaram a leitura visual, sem alegação de cópia binária local.','C':json.loads((d/'capturas/capturas.json').read_text()),'pranchaSha256':hashlib.sha256((d/'comparacao-ABC.jpg').read_bytes()).hexdigest()}
(d/'comparacao-origem.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+'\n')
