"""Build the resident registry and bake four-direction animation into an original atlas."""
import hashlib
import json
from pathlib import Path
import re
import sys
from PIL import Image, ImageDraw
from cast import draw_actor, tone, INK

ROOT = Path(__file__).resolve().parents[1]

# Each trade specifies a real prop, forms of headwear, and the cut of the garment.
TRADES = {
    'florista': ('Floricultura', 'flowers', 'braids bonnet highbun pigtail curls kerchief', 'skirt vest'),
    'padeiro': ('Padaria', 'bread', 'chef broad flatcap bonnet wrapped kerchief', 'apron vest'),
    'costureira': ('Costura', 'spool', 'highbun pigtail veil curls flatcap braids', 'skirt sash vest'),
    'musico': ('Música', 'lute', 'feather curls turban highbun pigtail circlet', 'cape sash'),
    'mercadora': ('Comércio', 'pouch', 'turban flatcap bandana feather shawl broad', 'sash vest coat'),
    'escrivao': ('Escrita pública', 'scroll', 'highbun roundhood wrapped circlet elder shawl', 'coat sash vest'),
    'oleira': ('Olaria', 'jar', 'kerchief broad pigtail flatcap bun2 braids', 'apron skirt'),
    'sentinela': ('Vigilância', 'lantern', 'sallet plume hood flatcap circlet hooded_cap', 'coat cape vest'),
    'cozinheira': ('Cozinha', 'ladle', 'chef bonnet kerchief pigtail highbun wrapped', 'apron skirt'),
    'marinheiro': ('Marinharia', 'rope', 'bandana widehat turban shortcap flatcap feather', 'vest coat'),
    'pescador': ('Pesca', 'rod', 'widehat straw fisherman kerchief flatcap hooded_cap', 'coat vest'),
    'carpinteiro': ('Carpintaria', 'plane', 'broad flatcap kerchief bandana goggles shortcap', 'apron vest'),
    'cartografo': ('Cartografia', 'map', 'hood flatcap feather goggles highbun circlet', 'sash cape coat'),
    'agricultor': ('Cultivo', 'fork', 'straw widehat bonnet braidedcap kerchief shortcap', 'apron skirt vest'),
    'criador': ('Criação de animais', 'horseshoe', 'straw broad shawl flatcap bonnet hooded_cap', 'vest coat'),
    'herborista': ('Herbologia', 'herbs', 'shawl veil bonnet hood witch braids', 'cape skirt coat'),
    'mensageiro': ('Mensageria', 'satchel', 'shortcap feather hood bandana pigtail goggles', 'cape vest'),
    'guia': ('Guiagem', 'staff', 'hood hooded_cap furhat bandana shawl widehat', 'cape coat'),
    'pedreiro': ('Cantaria', 'chisel', 'broad kerchief flatcap wrapped bandana elder', 'apron vest'),
    'ferreiro': ('Ferraria', 'hammer', 'broad goggles flatcap bandana wrapped kerchief', 'apron vest'),
    'historiador': ('História', 'folio', 'elder highbun wrapped habit circlet roundhood', 'coat sash cape'),
    'mineiro': ('Mineração', 'pick', 'furhat goggles hooded_cap hood flatcap wrapped', 'coat apron')
}
from cast import HATS
HATS.update({
    'roundhood': ([(7,12),(9,3),(16,-4),(23,-7),(30,-6),(37,0),(40,7),(37,16),
                   (32,18),(31,9),(24,3),(17,8),(15,17)],'coat'),
    'bun2': ([(12,10),(10,4),(14,-1),(22,-3),(26,-1),(30,-5),(36,-7),(41,-4),
              (39,1),(36,4),(36,11),(29,14),(27,7),(17,8)],'hair'),
    'braidedcap': ([(10,16),(8,8),(13,3),(17,-1),(30,-2),(37,4),(40,8),(35,10),(35,21),
                    (31,19),(29,9),(18,9),(16,17)],'coat'),
    'fisherman': ([(7,9),(11,5),(12,-2),(17,-4),(28,-2),(35,1),(36,6),(43,8),(44,12),
                   (36,13),(28,9),(19,10),(12,12)],'coat')
})
PALETTES = {
    'coral': ['bd526d:eab565','38888d:ffd58a','6c6bb6:ffadc2','95682d:ffe29c','45866a:f7c780'],
    'marine': ['1b8995:f6ac67','2d5f9e:efe39e','62458c:f7a880','ad5b66:ded785','397a7a:def3b9'],
    'grain': ['9e5e36:eccc77','64884f:f6cc90','4c667b:ffb674','ac6583:ffe1ab','a77c3f:d5e8a6'],
    'moss': ['387e63:ffd178','4f6394:b1f4db','97634f:eed18e','6d547d:faabc0','568440:efed9c'],
    'royal': ['685597:efc273','8c4861:f4cb9c','356188:f2de96','41867c:dcf1b3','846552:eecf85'],
    'frost': ['476593:d5f1ed','775caa:eba6bb','347b8c:f0d799','8d506b:f2dbc5','406681:b3f1dd'],
    'stone': ['82704d:ffe090','5b5c99:b8ede9','476c6b:f6c774','985e47:e9b189','71568d:e8b0ba']
}
SKINS = ['6f453d','925745','ad7157','bd8065','d18d75','e0a480','e9b798','edc1a3']
HAIR = ['3c2e39','594039','814a38','9b6338','b5905e','c9b5a0','57495c','283d47','8795a5']


def records():
    residents = []
    legacy = {}
    seen = set()
    names = set()
    geometry = set()
    for line in (ROOT / 'data/residents.txt').read_text().splitlines():
        if not line or line.startswith('#'):
            continue
        if line.startswith('@'):
            district, region, coords, palette = line[1:].split('|')
            origin = list(map(int, coords.split(',')))
            continue
        key, name, trade, mood, quote, subject, site, habit = line.split('|')
        identity = 'resident-' + key
        if identity in seen or name.casefold() in names or not re.fullmatch('[a-z0-9-]+', key):
            raise ValueError(identity)
        seen.add(identity)
        names.add(name.casefold())
        role, prop, forms, outfits = TRADES[trade]
        seed = hashlib.sha256(key.encode()).digest()
        forms = forms.split()
        outfits = outfits.split()
        for n in range(len(forms) * len(outfits) * 21):
            a = (seed[0]+n) % (len(forms) * len(outfits) * 21)
            form = forms[a % len(forms)]
            outfit = outfits[a // len(forms) % len(outfits)]
            shape = a // (len(forms)*len(outfits)) % 7
            tailoring = a // (len(forms)*len(outfits)*7) % 3
            signature = (form, outfit, shape, tailoring, prop)
            if signature not in geometry:
                geometry.add(signature)
                break
        else:
            raise ValueError(f'Sem combinação gráfica livre para {identity}')
        coat, accent = PALETTES[palette][seed[1] % 5].split(':')
        skin, hair = SKINS[seed[2] % len(SKINS)], HAIR[seed[3] % len(HAIR)]
        residents.append(dict(id=identity,name=name,role=role,trade=trade,region=region,district=district,
                              origin=origin,phase=seed[4],mood=mood,quote=quote,subject=subject,site=site,habit=habit,
                              skin=[form,prop,outfit,shape,tailoring,coat,accent,skin,hair]))
    for line in (ROOT / 'data/legacy-residents.txt').read_text().splitlines():
        key,mood,quote,subject,site,habit = line.split('|')
        if key in legacy:
            raise ValueError(key)
        legacy[key]=dict(mood=mood,quote=quote,subject=subject,site=site,habit=habit)
    return residents, legacy


def prop_art(d, key, x, y, trim, shine, frame):
    wood = '#a47761'
    if key == 'jar':
        d.polygon([(x-4,y-9),(x+3,y-9),(x+2,y-6),(x+6,y-3),(x+5,y+4),(x+2,y+6),
                   (x-4,y+5),(x-7,y+2),(x-6,y-3),(x-3,y-6)],fill=trim,outline=INK)
        d.line((x-4,y-1,x+4,y-1),fill=wood)
        d.line((x-4,y+1,x-4,y+3),fill=shine)
    elif key == 'ladle':
        d.line((x-4,y+6,x+5,y-7),fill=INK,width=4)
        d.line((x-4,y+5,x+5,y-7),fill=wood,width=2)
        d.ellipse((x+1,y-14,x+9,y-7),fill=wood,outline=INK)
        d.arc((x+3,y-13,x+8,y-8),30,190,fill=shine)
    elif key == 'plane':
        d.polygon([(x-7,y+2),(x-6,y-3),(x+8,y-4),(x+8,y+4),(x-6,y+6)],fill=wood,outline=INK)
        d.polygon([(x-1,y-4),(x+1,y-9),(x+5,y-8),(x+2,y-4)],fill=shine,outline=INK)
        d.line((x-5,y+1,x+6,y-1),fill=trim)
    elif key == 'satchel':
        d.line((x-4,y-3,x-3,y-10,x+3,y-10,x+5,y-2),fill=wood,width=2)
        d.rounded_rectangle((x-6,y-6,x+6,y+5),radius=2,fill=wood,outline=INK)
        d.polygon([(x-5,y-5),(x+5,y-5),(x+3,y),(x-2,y+1)],fill=trim,outline=INK)
        d.point((x,y-1),fill=shine)
    else:
        reach = {'staff':21,'chisel':11,'pick':19}[key]
        d.line((x-5,y+7,x+2,y-reach),fill=INK,width=4)
        d.line((x-4,y+5,x+2,y-reach),fill=wood,width=2)
        if key == 'pick':
            d.polygon([(x-6,y-reach+2),(x-2,y-reach-4),(x+6,y-reach-4),(x+10,y-reach+1),
                       (x+4,y-reach-1),(x-2,y-reach-1)],fill=shine,outline=INK)
        elif key == 'chisel':
            d.line((x,y-5,x+3,y-reach-3),fill=shine,width=2)
        else:
            d.rounded_rectangle((x-1,y-reach-4,x+5,y-reach+2),radius=2,fill=trim,outline=INK)


def outfit_art(d, style, shape, tailoring, coat, accent, head, waist, side, back):
    shade=tone(coat,'292741',.52)
    highlight=tone(coat,'ffe1ae',.48)
    trim='#'+accent
    k=shape%3-1
    if style == 'cape':
        outline=[(15,head+20),(29,head+19),(33,head+24),(36+k,waist+6+tailoring),
                 (29,waist+9),(22,waist+6),(12-k,waist+8),(10,waist+6),(14,waist-6)]
        if side:
            outline=[(17,head+19),(28,head+19),(29,waist+4),(21,waist+9),(10-k,waist+7),(12,waist-1)]
        d.polygon(outline,fill=shade,outline=INK)
        d.line(outline[2:7],fill=trim)
        d.line((16,waist-3,14-k,waist+5),fill=highlight)
    elif style == 'skirt' or style == 'coat':
        last=waist+5+tailoring+k
        d.polygon([(17,waist-5),(30,waist-5),(33+k,last-1),(28,last+1),
                   (21,last),(14-k,last-1)],fill=shade,outline=INK)
        d.line((17-k,last-2,24,last,30+k,last-1),fill=trim)
        for x in (19,25,29):
            d.line((x,waist-2,x+k,last-2),fill=highlight if x==19 else '#'+coat)
    elif style == 'apron' and not back:
        d.polygon([(20,head+21),(27+side,head+21),(27,waist-6),(31+k,waist+4+tailoring),
                   (22,waist+6),(15-k,waist+4),(19,waist-5)],fill=highlight,outline=INK)
        d.line((17,waist-5,28,waist-5),fill=trim,width=2)
        d.rectangle((22,waist-1,27,waist+2),fill=shade)
        d.line((22,waist-1,27,waist-1),fill=trim)
    elif style == 'sash':
        d.line((15,head+21,30,waist+1),fill=INK,width=4)
        d.line((15,head+21,30,waist+1),fill=trim,width=2)
        d.polygon([(28,waist-3),(32,waist-2),(33+k,waist+4+tailoring),(30,waist+3)],
                  fill=highlight,outline=INK)
    else:
        d.polygon([(16,waist-6),(17,waist+2),(26,waist+2),(31+k,waist-1),(29,waist-6)],
                  fill=shade,outline=INK)
        d.line((19,waist-4,26,waist-4),fill=trim)
        for x in (20,23,26):
            d.point((x,waist-1),fill=trim)
    # Cloak clasps, hems, lapels and shoulder embroidery share a palette, not a shape.
    if tailoring == 0:
        d.line((18,head+20,23,head+24,28,head+20),fill=trim,width=2)
    elif tailoring == 1:
        d.polygon([(22,head+19),(25,head+21),(22,head+24),(19,head+21)],fill=trim,outline=INK)
    else:
        d.line((16,head+21,20,head+23,30,head+23),fill=trim)
        d.point((28,head+21),fill=highlight)


def resident_frame(person, direction, frame):
    form, prop, outfit, shape, tailoring, coat, accent, skin, hair = person['skin']
    custom = prop in ('jar','ladle','plane','satchel','staff','chisel','pick')
    height = [0,1,-1,-2,0,1,2][shape]
    body = [0,1,2,1,0,2,1][shape]
    # Work and conversation use separately drawn frames and arm poses.
    resident = (height, outfit == 'cape' or outfit == 'coat', frame == 7)
    block = (person['id'],form, None if custom else prop,skin,hair,coat,accent,body)
    sprite = draw_actor(block,direction,frame,resident,
                       lambda **args: outfit_art(**args, style=outfit,shape=shape,tailoring=tailoring,
                                                coat=coat,accent=accent))
    if custom and direction != 3:
        x = 10 if direction == 2 else 37
        y = 37 + (2 if frame == 7 else -5 if frame == 6 else 0)
        prop_art(ImageDraw.Draw(sprite),prop,x,y,'#'+accent,'#afdad6',frame)
    return sprite


def render(residents):
    width,height = 48*8,52*4
    columns = 8
    atlas = Image.new('RGBA',(width*columns, height*((len(residents)+columns-1)//columns)))
    frames = {}
    pixel_signatures = set()
    silhouette_signatures = set()
    for index, person in enumerate(residents):
        x,y = index%columns*width, index//columns*height
        frames[person['id']]=[x,y]
        shapes=[]
        for direction in range(4):
            for frame in range(8):
                tile=resident_frame(person,direction,frame)
                atlas.paste(tile,(x+frame*48,y+direction*52))
                if frame == 0:
                    shapes.append(tile.getchannel('A').tobytes())
                if (frame,direction) == (0,0):
                    pixel_signatures.add(tile.tobytes())
        silhouette_signatures.add(b''.join(shapes))
    if len(pixel_signatures) != len(residents) or len(silhouette_signatures) != len(residents):
        raise ValueError(f'Skins repetidas: {len(pixel_signatures)} cores, {len(silhouette_signatures)} formas.')
    atlas.save(ROOT/'art/genesis-atlas.webp',lossless=True,method=4)
    print(f'{len(residents)} novos sprites e {len(silhouette_signatures)} silhuetas distintas, {atlas.size}')
    return frames


if __name__ == '__main__':
    residents, legacy = records()
    if len(residents) != 130 or len(legacy) != 30:
        raise ValueError('Distribuição incompleta.')
    if '--catalog-only' not in sys.argv:
        frames = render(residents)
        data = dict(residents=residents,legacy=legacy,frames=frames)
        (ROOT/'art/genesis-registry.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
