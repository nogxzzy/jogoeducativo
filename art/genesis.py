"""Build the resident registry and bake four-direction animation into an original atlas."""
import hashlib
import json
from pathlib import Path
import re
import sys
from PIL import Image
from cast import draw_actor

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


def resident_frame(person, direction, frame):
    form, prop, outfit, shape, tailoring, coat, accent, skin, hair = person['skin']
    height = [0,1,-1,-2,0,1,2][shape]
    body = [0,1,2,1,0,2,1][shape]
    actor = (person['id'],form,prop,skin,hair,coat,accent,body)
    return draw_actor(actor,direction,frame,(height,), (outfit,shape,tailoring))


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
