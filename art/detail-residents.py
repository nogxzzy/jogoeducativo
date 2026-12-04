"""Bake four native 144 × 156 inspection views of all 160 named people.
Six small pages load individually on demand. Gameplay retains 48 × 52 cells.
"""
from pathlib import Path
import json
from PIL import Image
from cast import CAST, HATS, MONSTERS
from genesis import records
from figure import actor_card

ROOT=Path(__file__).resolve().parent
people=[(actor,None,None) for actor in CAST[:30]]
residents,_=records()
for person in residents:
    form,tool,style,shape,cut,coat,accent,skin,hair=person['skin']
    actor=(person['id'],form,tool,skin,hair,coat,accent,[0,1,2,1,0,2,1][shape])
    people.append((actor,([0,1,-1,-2,0,1,2][shape],),(style,shape,cut)))
catalog={}
for page,offset in enumerate(range(0,len(people),32)):
    chunk=people[offset:offset+32]
    sheet=Image.new('RGBA',(4*4*144,((len(chunk)+3)//4)*156))
    for j,(actor,resident,wardrobe) in enumerate(chunk):
        x,y=j%4*576,j//4*156
        catalog[actor[0]]=[page,x,y]
        for d in range(4):
            tile=actor_card(actor,d,0,HATS,MONSTERS,resident,wardrobe,True)
            sheet.paste(tile,(x+d*144,y))
    sheet.save(ROOT/f'resident-detail-{page}.webp',lossless=True,method=4)
(ROOT/'resident-detail.json').write_text(json.dumps(catalog,separators=(',',':'))+'\n')
print(f'{len(catalog)} habitantes, {len(catalog)*4} vistas de inspeção, {page+1} páginas.')
