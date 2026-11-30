"""Original resident, companion and enemy sheets for Chronos.

Each card defines a silhouette, profession prop, hair, clothing palette and trim.
The runtime uses each sheet in the world and crops its front for dialogue portraits.
"""
from pathlib import Path
import json
from PIL import Image, ImageDraw

# id, silhouette, prop, skin, hair, fabric, accent, complexion
CAST = [
    ('elder','elder','cane','d7b39b','d4dbce','674c83','e9b97c',0),
    ('merchant','turban','pouch','ac7058','54364a','257778','f1ac5e',1),
    ('blacksmith','broad','hammer','bf8168','4e3641','814b43','ea9b66',0),
    ('alchemist','witch','vial','dbb5b0','7f57a4','245a66','95d5bf',2),
    ('guard','sallet','shield','bb8966','634956','4c6680','e1ae69',0),
    ('adventurer','hood','map','bd957d','5e493d','786444','e6a968',1),
    ('baker','chef','bread','d1a38b','65434b','a77257','f0d5a1',1),
    ('campones_tomaz','straw','fork','ad7157','584131','546c47','dfb561',0),
    ('esposa_helena','braids','basket','b17967','423448','9a6277','eec388',2),
    ('filho_lucas','shortcap','slingshot','dfa384','643d35','3c6c82','e5965d',1),
    ('fazendeiro_bento','hooded_cap','apple','b78468','87716e','914b50','a4c274',0),
    ('esposa_beatriz','bonnet','loom','d7a17f','51394d','3f726c','e2a1ab',2),
    ('filha_clara','pigtail','flowers','d69279','8b5247','a16078','f2bc58',1),
    ('knight_roland','plume','sword','cc9c79','564754','344d84','e7bb65',0),
    ('knight_gareth','horns','blade','9a6458','4b3746','635871','c6c5a7',1),
    ('stable_master','flatcap','horseshoe','926456','493c44','73546a','87bfab',0),
    ('dona_marta','shawl','herbs','b4826a','aeb2ac','4e7660','ed9cb2',2),
    ('pescador_jonas','widehat','rod','ab785d','514954','426f84','d9c282',0),
    ('mestre_elias','wrapped','tablet','875b51','b4aba0','75698d','efb27c',0),
    ('festival_bard','feather','lute','b98064','492842','93366b','fac077',1),
    ('dev_npc','goggles','tools','d6a49b','326d75','46456e','e0a36a',1),
    ('friendly_ghost','wisp','lantern','aeebe4','428e9b','4a719c','a5ffd9',1),
    ('secret_merchant','veil','relic','946e76','31273e','583c72','daa3ee',1),
    ('miller','kerchief','sack','aa6b57','4c3040','9f5360','f6cc80',2),
    ('porter','bandana','rope','b5896e','5b4149','3f7882','f18f74',1),
    ('keeper','habit','keys','d2a78b','594855','4c5075','bcdfcb',2),
    ('scribe','highbun','folio','e3ad82','804c3c','41578a','e6c67f',2),
    ('guild','curls','spool','a55f55','4e2c43','9a426e','eda98a',1),
    ('steward','circlet','scroll','cf8b75','3f3346','79568d','e4ac64',2),
    ('woodsman','furhat','axe','9c765f','53433e','2e6756','d7bb80',0),
    ('aldebaran','crested','sword','9de2f0','57759a','4e77ae','fde3a6',0),
    ('triz','scout','dagger','88ad63','3f5248','696d47','efbb67',1),
    ('ruk','mohawk','dagger','73a071','754956','395160','bfe16d',1),
    ('dorga','mask','club','7b9e56','51453c','6e4852','ed9e59',0),
    ('vark','stripes','axe','a9ab67','674452','435b61','d2d582',0),
    ('neri','archer','bow','6da78e','3c5857','3b6353','e89d70',2),
    ('fenn','sharpshooter','bow','8caa62','6c4659','675a80','d1c47d',1),
    ('brak','iron','axe','7da262','467043','604755','eea06a',0),
    ('grakthar','crown','blade','769357','555242','774353','f5bb65',0),
    ('orven','visor','sword','a4d8e9','5b74a5','486e88','bbeae1',0),
    ('velkan','mantle','blade','a8b5e0','655b98','494a79','e3b4f0',0),
    ('myris','splithelm','shield','a7ece3','4a8394','3d7379','e3eb9a',2),
    ('morveth','regal','blade','c1b8ee','6c527f','553c72','f3d2a8',0),
    ('soren','skull','vial','d3d7c1','6e7e87','4b5b72','a9bfed',0),
    ('ivora','skullcrown','dagger','e2d4c2','7a677a','71546e','d7b18a',2),
    ('sarga','reed','club','86aa74','39635a','497964','dfbf79',0),
    ('moro','lilypad','fork','79a99a','3d5359','476c7c','e1a4af',0),
    ('azur','geode','maul','95c7d9','50738b','466080','adeadf',0),
    ('quartzo','shards','maul','c7b8e3','6c5986','665687','f2c1df',0),
    ('boreal','furry','club','d9e3dc','7b9eb3','67899d','d4cadf',0),
    ('nevask','tusk','maul','c2dacc','8caeb8','59758d','f5d2b0',0),
    ('valkar','dragon','blade','c48369','683c5d','763f64','efb06a',0),
    ('obsidia','obsidian','shield','a67c88','3f304f','543a63','b5a1d9',0),
    ('ignis','flame','blade','d99b6d','893f53','9d4a49','ffe08d',0),
    ('sem-cabeca','headless','lantern','88b3c1','53507a','4c467a','8dd4df',0),
    ('skarn','raider','club','a4a761','654453','5e5a69','f1a06f',0),
    ('vald','captain','axe','86a479','545666','5c4458','e7cc88',0),
]

INK='#252538'
LIGHT='#fff0c2'


def rgb(color):
    return tuple(bytes.fromhex(color))


def tone(color, mix, amount):
    a,b=rgb(color),rgb(mix)
    return tuple(round(x+(y-x)*amount) for x,y in zip(a,b))


def face_details(d,skin,hair,side,back,y,blink,form,eye):
    shadow=tone(skin,'8b455f',.46)
    gleam=tone(skin,'ffedbc',.33)
    if back:
        d.polygon([(14,y+3),(16,y),(29,y),(33,y+5),(33,y+14),(29,y+18),(16,y+17),(13,y+10)],fill=INK)
        d.polygon([(15,y+4),(17,y+2),(28,y+2),(31,y+5),(31,y+14),(28,y+16),(16,y+15)],fill='#'+hair)
        d.line((16,y+6,28,y+6),fill=tone(hair,'ffcea4',.35),width=2)
        d.line((24,y+11,31,y+13),fill=tone(hair,'2b2741',.38))
        return
    shape=[(15,y+3),(18,y),(29,y),(33,y+4),(33,y+12),(29,y+17),(18,y+17),(13,y+12),(13,y+7)]
    if side:
        shape=[(16,y+2),(20,y),(29,y+2),(32,y+6),(32,y+14),(29,y+17),(18,y+17),(15,y+14),(12,y+12),(12,y+10),(14,y+9)]
    d.polygon(shape,fill=INK)
    d.polygon([(16,y+5),(19,y+2),(28,y+2),(31,y+5),(31,y+12),(28,y+15),(18,y+15),(15,y+11)],fill='#'+skin)
    d.polygon([(26,y+4),(30,y+5),(31,y+11),(27,y+15),(19,y+15),(23,y+13),(27,y+10)],fill=shadow)
    d.line((18,y+6,25,y+6),fill=gleam)
    d.point((17,y+12),fill=gleam)
    if form in MONSTERS:
        eye_positions=[16,25] if not side else [16]
        eye_color=eye
    else:
        eye_positions=[18,26] if not side else [17]
        eye_color=INK
    for x in eye_positions:
        if blink:
            d.line((x,y+10,x+2,y+10),fill=eye_color)
        else:
            d.rectangle((x,y+9,x+1,y+11),fill=eye_color)
            if eye_color==INK: d.point((x+1,y+9),fill=LIGHT)
    if not side: d.line((21,y+13,23,y+13),fill=shadow)
    if form in ('elder','broad','straw','flatcap','widehat','wrapped','furhat','hooded_cap'):
        d.polygon([(15,y+12),(19,y+13),(22,y+12),(26,y+14),(30,y+12),(29,y+17),(25,y+20),(18,y+19)],fill='#'+hair)
        d.line((19,y+17,26,y+17),fill=tone(hair,'ffe5bb',.36))


MONSTERS=set('scout mohawk mask stripes archer sharpshooter iron crown visor mantle splithelm regal skull skullcrown reed lilypad geode shards furry tusk dragon obsidian flame headless raider captain'.split())
LONG=set('witch hood braids bonnet pigtail shawl feather veil kerchief habit highbun curls circlet wisp mantle regal'.split())

# The silhouettes below are separate outlines, not palette swaps.
HATS={
'elder': ([(13,3),(17,0),(25,-1),(30,2),(34,4),(32,7),(15,7)],'hair'),
'turban': ([(11,7),(13,0),(20,-3),(29,-2),(34,2),(36,8),(27,9),(20,7)],'coat'),
'broad': ([(13,5),(17,0),(31,0),(34,3),(34,8),(16,8)],'hair'),
'witch': ([(8,8),(16,6),(20,-5),(29,-8),(26,-2),(31,2),(33,6),(40,8),(34,11),(12,11)],'coat'),
'sallet': ([(12,10),(12,3),(18,-2),(29,-1),(34,4),(34,10),(30,13),(27,7),(16,7),(16,12)],'metal'),
'hood': ([(11,13),(11,4),(17,-2),(23,-4),(31,0),(36,6),(35,14),(31,18),(29,7),(23,3),(16,8),(16,15)],'coat'),
'chef': ([(11,7),(11,2),(15,-3),(21,-3),(23,-6),(29,-4),(31,-2),(34,-1),(37,3),(35,8)],'cream'),
'straw': ([(6,7),(15,4),(18,-3),(28,-4),(32,0),(33,4),(42,8),(37,11),(10,11)],'gold'),
'braids': ([(12,9),(13,1),(19,-2),(29,-2),(35,2),(37,9),(35,14),(36,18),(33,21),(30,12),(29,6),(17,6),(16,16),(12,19),(10,15)],'hair'),
'shortcap': ([(11,6),(15,0),(25,-3),(32,-1),(35,3),(34,7),(20,7),(17,10),(10,9)],'coat'),
'hooded_cap': ([(12,10),(12,3),(17,-2),(29,-4),(32,0),(35,2),(33,10),(27,6),(20,6),(17,11)],'coat'),
'bonnet': ([(12,12),(10,6),(16,-1),(27,-3),(33,0),(38,6),(36,12),(31,13),(29,6),(17,6),(16,11)],'cream'),
'pigtail': ([(8,11),(8,6),(13,5),(14,0),(21,-2),(29,-2),(34,1),(35,5),(40,6),(40,12),(36,14),(34,8),(28,7),(25,4),(19,8),(15,7),(13,14)],'hair'),
'plume': ([(12,10),(12,3),(22,-2),(22,-7),(27,-9),(36,-7),(32,-4),(28,-4),(29,0),(34,4),(35,10),(30,12),(29,7),(17,7),(16,12)],'metal'),
'horns': ([(12,13),(9,9),(9,1),(5,-4),(13,-2),(17,2),(29,1),(34,-2),(41,-3),(36,1),(37,9),(33,13),(28,8),(18,8)],'metal'),
'flatcap': ([(10,7),(11,3),(17,-1),(26,-3),(32,-1),(36,4),(34,8),(16,8),(14,10)],'coat'),
'shawl': ([(9,16),(10,7),(14,0),(23,-4),(31,-1),(37,6),(39,14),(33,19),(31,9),(26,3),(20,4),(16,9),(16,17)],'coat'),
'widehat': ([(4,7),(15,4),(17,-1),(22,-4),(28,-4),(30,-1),(33,4),(44,6),(41,10),(31,11),(17,10),(8,10)],'gold'),
'wrapped': ([(10,8),(12,1),(17,-3),(29,-4),(34,-1),(37,4),(36,10),(30,8),(16,8),(15,13),(11,12)],'cream'),
'feather': ([(7,9),(13,6),(16,1),(28,1),(34,0),(34,-6),(40,-4),(42,-1),(37,4),(37,8),(40,9),(32,12),(12,11)],'coat'),
'goggles': ([(12,8),(11,3),(17,1),(19,-3),(22,1),(28,-2),(30,1),(34,4),(35,9),(31,10),(16,10)],'hair'),
'wisp': ([(11,17),(12,3),(16,0),(22,-1),(27,-6),(28,-3),(27,0),(34,4),(36,13),(38,18),(30,17),(30,8),(18,7),(16,17)],'coat'),
'veil': ([(10,19),(11,4),(15,0),(22,-4),(30,-3),(35,1),(37,8),(39,17),(34,20),(31,9),(26,6),(19,7),(16,15),(15,20)],'coat'),
'kerchief': ([(12,9),(12,3),(18,-1),(28,-3),(32,0),(35,4),(34,10),(40,16),(34,16),(30,9),(25,6),(16,8)],'gold'),
'bandana': ([(13,8),(12,3),(16,1),(25,-2),(31,0),(34,4),(36,8),(42,10),(37,14),(29,9),(16,9)],'hair'),
'habit': ([(9,20),(10,9),(13,2),(18,-3),(29,-4),(34,0),(37,8),(39,20),(31,18),(31,8),(27,6),(19,6),(16,11),(16,19)],'coat'),
'highbun': ([(13,8),(13,3),(18,0),(22,-1),(20,-5),(26,-7),(32,-4),(31,0),(34,4),(35,9),(31,12),(29,8),(17,7)],'hair'),
'curls': ([(9,11),(10,6),(13,4),(12,1),(16,-2),(20,-2),(25,-4),(28,-2),(33,-2),(37,2),(37,6),(40,9),(38,15),(39,18),(33,18),(31,9),(25,6),(18,8),(16,17),(10,18)],'hair'),
'circlet': ([(12,11),(12,3),(18,-3),(29,-3),(33,1),(36,5),(35,13),(30,16),(29,8),(22,6),(18,9),(16,13)],'hair'),
'furhat': ([(10,11),(11,5),(14,0),(20,-4),(29,-3),(35,2),(37,8),(33,15),(29,14),(29,8),(19,7),(17,13)],'coat'),
'crested': ([(11,12),(12,3),(18,-1),(20,-7),(27,-10),(36,-7),(30,-3),(29,0),(35,4),(35,12),(29,14),(28,8),(18,8),(16,13)],'metal'),
'scout': ([(13,6),(16,0),(22,-4),(27,-4),(27,0),(34,1),(36,6),(30,8),(19,7)],'coat'),
'mohawk': ([(14,6),(18,2),(22,1),(22,-3),(26,-5),(34,-4),(35,0),(31,1),(31,5),(34,8),(19,7)],'hair'),
'mask': ([(11,13),(10,5),(15,-3),(23,-5),(30,-2),(35,3),(36,13),(31,16),(27,8),(18,8),(16,15)],'metal'),
'stripes': ([(11,8),(14,3),(17,2),(19,-2),(29,-3),(35,2),(36,9),(30,11),(27,6),(17,7)],'coat'),
'archer': ([(10,12),(10,5),(17,-2),(28,-3),(35,1),(38,9),(34,14),(29,8),(22,5),(16,8),(15,13)],'coat'),
'sharpshooter': ([(8,9),(13,3),(21,-1),(34,0),(32,-4),(38,-6),(40,-2),(36,3),(37,8),(31,11),(12,10)],'coat'),
'iron': ([(10,12),(10,5),(16,0),(21,-3),(30,-2),(35,2),(37,12),(32,16),(29,8),(17,8),(15,15)],'metal'),
'crown': ([(10,10),(10,0),(14,-2),(18,2),(22,-6),(27,1),(34,-5),(35,3),(37,8),(31,11),(16,11)],'gold'),
'visor': ([(10,13),(10,4),(15,1),(19,-3),(30,-2),(36,3),(36,10),(32,15),(16,15)],'metal'),
'mantle': ([(9,16),(10,6),(16,0),(25,-4),(34,0),(37,8),(39,16),(32,19),(30,9),(26,6),(18,7),(16,17)],'coat'),
'splithelm': ([(10,13),(10,6),(15,-1),(22,-5),(23,-1),(31,-4),(36,3),(37,13),(31,16),(28,8),(19,8),(15,15)],'metal'),
'regal': ([(10,15),(9,3),(15,0),(14,-5),(21,0),(27,-6),(29,-1),(34,-4),(37,3),(38,15),(32,18),(29,7),(17,7),(15,16)],'gold'),
'skull': ([(11,8),(12,3),(18,-2),(30,-1),(35,4),(35,9),(30,10),(19,8)],'cream'),
'skullcrown': ([(9,9),(10,0),(16,-5),(20,1),(26,-3),(29,1),(34,-3),(37,4),(37,12),(31,14),(27,8),(18,8)],'cream'),
'reed': ([(10,14),(13,6),(12,1),(16,-5),(20,0),(27,-4),(31,1),(35,-3),(37,4),(36,12),(30,13),(27,7),(17,7),(15,14)],'coat'),
'lilypad': ([(7,7),(11,1),(19,-4),(29,-4),(37,1),(41,8),(35,10),(26,7),(15,10)],'coat'),
'geode': ([(10,14),(10,4),(15,-2),(21,1),(26,-8),(34,-3),(36,3),(38,13),(31,14),(28,8),(17,8),(16,15)],'metal'),
'shards': ([(8,15),(10,5),(7,-2),(17,0),(19,-5),(23,2),(29,-3),(32,-7),(37,0),(39,11),(33,17),(28,8),(19,8),(16,16)],'metal'),
'furry': ([(9,16),(9,5),(14,0),(17,-4),(22,-2),(28,-5),(35,-1),(38,7),(40,15),(34,20),(29,7),(17,7),(15,18)],'cream'),
'tusk': ([(8,17),(10,5),(15,-2),(21,-4),(28,-3),(35,-1),(39,5),(40,17),(35,21),(29,9),(18,8),(15,20)],'cream'),
'dragon': ([(7,13),(11,5),(11,-3),(18,0),(23,1),(27,-3),(34,0),(41,-6),(39,4),(37,11),(33,16),(28,9),(17,9),(14,16)],'metal'),
'obsidian': ([(8,15),(10,5),(14,-3),(19,-6),(24,0),(32,-4),(37,-2),(40,9),(34,15),(29,9),(18,9),(15,17)],'metal'),
'flame': ([(7,17),(8,6),(13,0),(14,-5),(21,-2),(26,-10),(30,-4),(35,-4),(40,3),(42,13),(35,19),(29,8),(18,8),(13,18)],'gold'),
'headless': ([(12,20),(13,14),(17,11),(30,11),(35,16),(35,20),(31,23),(17,23)],'coat'),
'raider': ([(11,11),(12,3),(17,-2),(28,-2),(34,2),(37,7),(33,12),(27,8),(17,8),(15,13)],'coat'),
'captain': ([(9,12),(11,5),(15,1),(19,0),(22,-7),(31,-7),(28,-3),(32,0),(38,3),(39,9),(33,13),(28,8),(18,8),(15,15)],'metal')
}


def headpiece(d,form,base,skin,hair,coat,accent,side,back,blink):
    if form!='headless':
        face_details(d,skin,hair,side,back,base,blink,form,'#'+accent)
    outline,fabric=HATS[form]
    c={'hair':'#'+hair,'coat':'#'+coat,'metal':tone(coat,'bee3e9',.48),'gold':'#'+accent,'cream':'#e1d3b5'}[fabric]
    if side:
        outline=[(x-2 if x<21 else x-1,y) for x,y in outline]
    points=[(x,base+y) for x,y in outline]
    d.polygon(points,fill=c,outline=INK,width=2)
    if len(points)>3:
        bright=tone(hair if fabric=='hair' else coat,'fff1bb',.48 if fabric!='hair' else .28)
        a,b,c=points[1:4]
        d.line([(max(0,a[0]+1),a[1]+1),(b[0],b[1]+2),(c[0]-1,c[1]+2)],fill=bright,width=1)
    if form in ('turban','straw','bandana','kerchief','widehat','hooded_cap','shortcap','wrapped','flatcap','raider'):
        d.line((14,base+5,32,base+5),fill='#'+accent,width=2)
    if form in ('circlet','goggles','visor','regal','crown','shards','flame','crested','splithelm','plume'):
        d.line((16,base+5,31,base+5),fill='#'+accent,width=2)
        d.rectangle((22,base+3,24,base+6),fill=LIGHT)
    if form in ('wisp','veil','habit','hood','furhat','mantle'):
        d.line([(13,base+8),(15,base+3),(20,base+1)],fill='#'+accent,width=1)
    if form=='goggles' and not back:
        for x in (17,25):
            d.rectangle((x,base+3,x+4,base+7),fill=INK)
            d.rectangle((x+1,base+4,x+3,base+6),fill='#82d6ca')
    if form in ('tusk','skull','skullcrown') and not back:
        d.line((17,base+12,19,base+14),fill='#fff4cf',width=2)
        d.line((27,base+12,27,base+15),fill='#fff4cf',width=2)


def gear(d,key,x,y,ink,a,b,walking,back):
    if back and key not in ('shield','fork','rod','bow','axe','blade','sword','map','sack','maul'):
        return
    y+=walking
    if key in ('fork','rod','cane'):
        reach={'fork':18,'rod':24,'cane':12}[key]
        d.line([(x-3,y+6),(x+2,y-5),(x+6,y-reach)],fill=ink,width=3)
        d.line([(x-2,y+4),(x+3,y-6),(x+6,y-reach)],fill='#bd916e',width=1)
        if key=='fork':
            d.line((x+2,y-15,x+10,y-15),fill=b)
            for t in (2,6,10): d.line((x+t,y-15,x+t,y-21),fill=b)
        if key=='rod': d.line([(x+6,y-reach),(x+10,y-16),(x+10,y-7)],fill='#dce3c2')
    elif key in ('sword','blade','dagger','hammer','club','axe','maul','slingshot'):
        h=13 if key in ('dagger','slingshot') else 18
        d.line((x-3,y+6,x+4,y-h),fill=ink,width=4)
        d.line((x-2,y+4,x+4,y-h),fill='#a5755b',width=2)
        if key in ('sword','blade','dagger'):
            d.polygon([(x+7,y-h-4),(x+7,y-h+1),(x+1,y-1),(x-2,y-1),(x+4,y-h+1)],fill=b,outline=ink)
            d.line((x-5,y-2,x+3,y+1),fill=a,width=2)
        elif key in ('hammer','maul','axe','club'):
            d.polygon([(x,y-h-3),(x+8,y-h-4),(x+9,y-h+3),(x+6,y-h+5),(x,y-h+3)],fill=b,outline=ink)
            d.line((x+2,y-h-2,x+7,y-h-2),fill=a)
        else: d.line([(x-1,y-10),(x+1,y-14),(x+5,y-10)],fill=a,width=2)
    elif key=='bow':
        d.line([(x+1,y-19),(x+6,y-11),(x+6,y-6),(x,y+2)],fill=ink,width=3)
        d.line([(x+1,y-19),(x+6,y-11),(x+6,y-6),(x,y+2)],fill=a,width=1)
        d.line((x+1,y-18,x,y+1),fill=b)
    elif key in ('tablet','scroll','map','folio'):
        d.polygon([(x-5,y-9),(x+4,y-10),(x+6,y+2),(x-3,y+4)],fill=ink)
        d.polygon([(x-4,y-7),(x+3,y-8),(x+4,y+1),(x-2,y+2)],fill=a)
        d.line((x-2,y-5,x+2,y-5),fill=b)
        d.line((x-1,y-2,x+2,y-2),fill=b)
    elif key in ('shield','lantern','relic','vial'):
        d.polygon([(x-5,y-7),(x+4,y-7),(x+6,y-2),(x+2,y+5),(x-3,y+3)],fill=b,outline=ink)
        d.polygon([(x-2,y-5),(x+2,y-5),(x+3,y),(x,y+2),(x-2,y)],fill=a)
        d.point((x,y-3),fill=LIGHT)
    elif key in ('rope','horseshoe','keys','tools','loom'):
        d.ellipse((x-4,y-7,x+4,y+3),outline=ink,width=2)
        d.arc((x-4,y-7,x+4,y+3),10,345,fill=a,width=2)
        d.line((x-2,y-8,x+4,y+3),fill=b)
    elif key in ('flowers','herbs'):
        d.line([(x-2,y+3),(x,y-3),(x+4,y-10)],fill='#78bc82',width=2)
        for sx,sy in [(-2,-8),(3,-11),(5,-6)]:
            d.rectangle((x+sx-1,y+sy,x+sx+1,y+sy+2),fill=a)
            d.point((x+sx,y+sy),fill=LIGHT)
    elif key in ('lute','spool'):
        d.ellipse((x-5,y-6,x+5,y+4),fill=a,outline=ink,width=2)
        d.line((x,y,x+7,y-11),fill=b,width=2)
        d.point((x-2,y-2),fill=LIGHT)
    else:
        d.polygon([(x-6,y-4),(x-4,y-8),(x+4,y-8),(x+6,y-4),(x+4,y+4),(x-4,y+4)],fill=a,outline=ink)
        d.line((x-3,y-4,x+3,y-4),fill=b,width=2)
        d.point((x-1,y-6),fill=LIGHT)


def draw_actor(actor,direction,col,resident=None,tailor=None):
    _,form,prop,skin,hair,coat,accent,person=actor
    img=Image.new('RGBA',(48,52))
    d=ImageDraw.Draw(img)
    back=direction==3
    side=direction in (1,2)
    walk=col in (2,3,4,5)
    stride=[-3,0,3,0][col-2] if walk else 0
    bob=-1 if col in (2,4,6) else 1 if col in (1,5) else 0
    head=12+bob+(2 if form in ('pigtail','shortcap','wisp') else 0)
    waist=39+bob
    adult_height=waist+(2 if person==2 else 0)
    low=person==2 or form=='shortcap'
    armor=person==0 and form not in ('elder','straw','widehat','wrapped','flatcap','furry','tusk')
    trail=form in LONG or form in ('plume','crested','circlet','shards','wisp')
    shade=tone(coat,'35213e',.58)
    stitch=tone(coat,'f9cdae',.4)
    trim='#'+accent
    broad=person==0 or form in ('geode','tusk','flame','furry','shards')
    width=10 if broad else 8 if low else 9
    if resident:
        height, trail, working = resident
        head -= height
        waist -= height // 2
        adult_height = waist
    if trail:
        d.polygon([(16,head+10),(30,head+11),(33,head+21),(35+stride//2,adult_height+6),(31,adult_height+7),(25,adult_height+3),
                   (15,adult_height+6),(12+stride//3,adult_height+5)],fill=shade,outline=INK)
        d.line((15+stride//3,adult_height+4,24,adult_height+3),fill=trim)
        d.line((27,adult_height+3,33+stride//3,adult_height+5),fill=trim)
    for i,step in enumerate([stride,-stride]):
        foot=46+min(0,step)+(1 if form=='headless' else 0)
        x=18+i*10+(step if side else 0)
        if resident and walk:
            foot += (col==3 and i==0) - (col==5 and i==1)
            x += (step//2 if not side else 0)
        d.polygon([(x-2,waist-3),(x+4,waist-4),(x+4,foot),(x+5,foot+3),(x-3,foot+3),(x-4,foot+1)],fill=INK)
        d.rectangle((x-1,waist-2,x+3,foot),fill=tone(coat,'363343',.59))
        d.line((x-2,foot+1,x+4,foot+1),fill=tone(hair,'b07b64',.35))
    shoulders=head+18
    d.polygon([(23-width,shoulders+2),(20,shoulders-1),(28,shoulders-1),(24+width,shoulders+2),(30,waist),(25,waist+4),(19,waist+3),(16,waist)],fill='#'+coat,outline=INK,width=2)
    d.line([(22-width,shoulders+2),(19,shoulders),(28,shoulders),(24+width-1,shoulders+2)],fill=trim,width=2)
    if armor:
        d.polygon([(18,shoulders+3),(28,shoulders+3),(27,waist-4),(23,waist-1),(19,waist-4)],fill=stitch,outline=shade)
        d.line((20,shoulders+5,26,shoulders+5),fill=trim)
        d.line((22,shoulders+7,24,shoulders+9),fill=LIGHT)
    elif person==2:
        d.polygon([(21,shoulders+3),(25,shoulders+3),(29,waist+1),(17,waist+1)],fill=trim,outline=shade)
        d.line((21,waist-1,25,waist-1),fill=stitch)
    else:
        d.line((18,shoulders+3,28,waist-3),fill=stitch,width=2)
        d.rectangle((26,waist-4,29,waist-2),fill=trim)
    d.line((17,waist-2,29,waist-2),fill=INK,width=2)
    d.point((23,waist-2),fill=trim)
    if tailor:
        tailor(d=d,head=head,waist=waist,side=side,back=back)
    for sign in (-1,1):
        x=23+sign*(width-1)
        hand=waist-3+(stride*sign)//2
        if col==6 and sign==1: hand-=5
        reach = sign*2
        if resident and col==6 and sign==1:
            hand = shoulders+1
            reach += 3
        if resident and working and sign==-1:
            hand = shoulders+4
            reach -= 4
        end = x+reach
        d.line([(x,shoulders+4),(end,hand-2)],fill=INK,width=5)
        d.line([(x,shoulders+4),(end,hand-2)],fill=shade,width=3)
        d.rectangle((end-1,hand-1,end+1,hand+2),fill='#'+skin)
        d.point((end-1,hand-1),fill=trim)
    if not back and form in MONSTERS and form in ('scout','mohawk','mask','stripes','archer','sharpshooter','iron','crown','raider','captain'):
        for u in (10,33):
            d.polygon([(u,head+5),(u+5,head+8),(u+2,head+12)],fill='#'+skin,outline=INK)
    headpiece(d,form,head,skin,hair,coat,accent,side,back,col==1)
    if prop:
        gear(d,prop,37 if not back else 12,waist+1,INK,trim,stitch,stride//2-(3 if col==6 else 0),back)
    if direction==2:
        img=img.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    return img


def paint_atlas():
    frame_w,frame_h=48,52
    block_w,block_h=8*frame_w,4*frame_h
    across=5
    rows=(len(CAST)+across-1)//across
    atlas=Image.new('RGBA',(across*block_w,rows*block_h))
    index={}
    for number,actor in enumerate(CAST):
        key=actor[0]
        x=number%across*block_w
        y=number//across*block_h
        index[key]=[x,y]
        for direction in range(4):
            for col in range(8):
                atlas.paste(draw_actor(actor,direction,col),(x+col*frame_w,y+direction*frame_h))
    where=Path(__file__).resolve().parent
    atlas.save(where/'cast-atlas.png',optimize=True)
    (where/'cast-atlas.json').write_text(json.dumps(index,indent=2)+'\n')
    print(len(index),'personagens',atlas.size)


if __name__=='__main__':
    paint_atlas()
