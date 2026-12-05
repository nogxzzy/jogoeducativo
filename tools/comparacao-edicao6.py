from pathlib import Path
from PIL import Image,ImageOps,ImageDraw,ImageFont
import json
root=Path(__file__).resolve().parent.parent
d=root/'docs/reconstrucao-6'
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
def tile(canvas,filename,xy,size,label):
    x,y=xy;w,h=size
    image=Image.open(filename).convert('RGB');image=ImageOps.contain(image,(w,h))
    canvas.paste(image,(x+(w-image.width)//2,y+30+(h-image.height)//2))
    ImageDraw.Draw(canvas).text((x+8,y+6),label,font=font,fill='#eee8d6')
canvas=Image.new('RGB',(1200,840),'#111b1b')
for row,(scene,ref,label) in enumerate([('praca','image7.png','Praça'),('residencial','image4.png','Residências'),('floresta','image1.png','Floresta')]):
    for col,(file,heading) in enumerate([(d/'antes'/f'{scene}-limpa.jpg','A · Antes da edição 6'),(root/'docs/reconstrucao/referencias'/ref,'B · Referência do documento'),(d/'capturas'/f'{scene}-limpa.jpg','C · Build atual')]):
        tile(canvas,file,(col*400,row*280),(400,250),heading+' · '+label)
canvas.save(d/'comparacao-ABC.jpg',quality=93)
canvas=Image.new('RGB',(1280,1290),'#111b1b')
for row,(scene,label) in enumerate([('fazenda','Animais da fazenda'),('cavalo','Cavalo'),('grakthar','Grakthar')]):
    for col,(suffix,heading) in enumerate([('antes','Desenho anterior'),('depois','Novo atlas integrado')]):
        tile(canvas,d/'evidencias/fauna'/f'{scene}-{suffix}.jpg',(col*640,row*430),(640,400),heading+' · '+label)
canvas.save(d/'comparacao-fauna.jpg',quality=93)
p=d/'comparacao.html';s=p.read_text().replace('<title>Chronos · Reconstrução gráfica</title>','<title>Chronos · Comparação da edição 6</title>').replace('Captura oficial da Ultimate Studio Edition 2.0','Build anterior à edição 6 · fd5099c6')
p.write_text(s)
print('Pranchas recompostas com as capturas locais atuais.')
