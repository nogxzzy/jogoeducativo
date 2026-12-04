"""Bake the original Chronos heroes into four-direction illustrated animation atlases.

Run `python3 art/hero-atlas.py` with Pillow. The original in-game face/hair
paintings are the sources for the head layers. Clothes, limbs, hands and poses
are authored in the same miniature illustration system as the residents.
"""
from base64 import b64decode
from io import BytesIO
import json
import math
from pathlib import Path
import re

from PIL import Image, ImageDraw
from figure import Pen, SCALE, finish

ROOT = Path(__file__).resolve().parent
CELL = 64
INK = '#39313b'
CLOAK = '#336852'
CLOAK_LIGHT = '#75937a'
CLOAK_SHADE = '#29443e'
GOLD = '#caa36b'
CREAM = '#f3dfb1'
IRON = '#70868a'
SILVER = '#bdcac4'
LEATHER = '#714d41'

MODES = ('field', 'idle', 'stride', 'attack', 'heavy', 'special', 'cast', 'bow',
         'support', 'block', 'hurt', 'dodge', 'victory')


def poses(kind, frame, side, female):
    """Pelvis, head and hand motion on a facing-local skeleton."""
    i = frame
    phase = 2 * math.pi * i / 8
    extent, lift, twist, step = 0, .34*math.sin(phase), 0, 0
    w = 6.8 if female else 7.5
    left, right = (-w-1, 10.4), (w+1, 10.1)
    angle = -70
    if kind == 'field':
        if i in (2,3,4,5):
            return poses('stride',[0,2,4,6][i-2],side,female)
        if i==6: return poses('attack',4,side,female)
        if i==7: return poses('hurt',3,side,female)
        if i==1: lift=.8
    if kind == 'stride':
        step=math.cos(phase)
        lift=-.88*abs(math.sin(phase))
        twist=.85*math.sin(phase-.35)
        right=(w+1.3+step*(3.2 if side else .9),10.4+step*2)
        left=(-w-.6-step*(2.5 if side else .8),10.1-step*2.2)
        angle=-70+step*11
    elif kind == 'idle':
        twist=.45*math.sin(phase+.8)
        right=(w+.35+.6*math.cos(phase),8.4+.8*math.sin(phase))
        left=(-w-1,8.5+.7*math.sin(phase-1))
    elif kind in ('attack', 'heavy', 'special'):
        extent=(-1,-2.1,-2.7,-3.2,3.5,3.1,2.1,.7)[i]
        lift=(-.4,-.8,-1.25,-1.35,-.6,.7,.95,.4)[i]
        reach=(-1,-3.2,-5,-6.4,11,10.6,7.3,3.8)[i]
        right=(w*.78+reach, (7,4.2,1.8,.6,4.6,6.2,8,9.2)[i])
        left=(-w*.78+extent*.50,8.4-abs(extent)*.9)
        twist=extent*.4;step=extent*.17
        angle=(-86,-102,-123,-138,-18,8,28,-48)[i]
        if kind=='special':angle-=11;lift-=.6
        if kind=='heavy':lift+=.7;right=(right[0]-.8,right[1]+.8)
    elif kind=='bow':
        draw=(0,.15,.38,.64,1,.90,.65,.3)[i]
        extent=-.55+draw*1.35;twist=-draw*1.1
        right=(w+2+5.8*draw,5.8-3.8*draw)
        left=(1.2-6*draw,6.4-3.3*draw);angle=-90
    elif kind in ('support','cast','victory'):
        h=(1,3,5,7,8.4,7.5,4.4,2)[i];extent=h*.13;lift=-h*.13
        right=(w+1+h*.46,8-h*1.45);left=(-w-1.8,9-h*.53)
        angle=-83-h*2
    elif kind=='block':
        right=(w*.43,5.8+.45*math.cos(phase));left=(-w+1.8,8.2)
        extent=-1;lift=.9;step=-.35
    elif kind=='hurt':
        recoil=math.sin(math.pi*(i+1)/9)
        extent=-recoil*2.8;lift=1.3*recoil;twist=-1.1*recoil
        right=(w-1.3,8.3-recoil*3.4);left=(-w-2.2,8.1-recoil*3.8);angle=-56
    elif kind=='dodge':
        lunge=math.sin(math.pi*(i+1)/9)
        extent=lunge*3.3;lift=2*lunge;step=lunge*.85;twist=lunge
        right=(w+1.1,8.4+lunge*1.1);left=(-w-2.1,5.9);angle=-65
    return extent,lift,twist,step,left,right,angle


def original_head(cell, hero, direction):
    # Bottom follows the original jaw line, keeping dark locks and the green hairpin.
    head=cell.crop((14,6,50,44))
    mask=Image.new('L',cell.size)
    brush=ImageDraw.Draw(mask)
    brush.rectangle((14,6,49,30),fill=255)
    if hero=='agnes':
        # Continue the original locks along their pointed ends. The small space
        # between the two front locks exposes the illustrated armour underneath.
        locks={
            0:[[(17,27),(25,27),(23,33),(21,40),(18,42),(16,38)],
               [(37,27),(44,26),(46,33),(46,38),(42,42),(40,37)]],
            1:[[(28,26),(41,25),(45,30),(46,37),(44,41),(40,44),(35,43),(33,37)]],
            2:[[(22,25),(35,26),(30,37),(28,43),(23,44),(18,40),(17,33)]],
            3:[[(17,25),(46,25),(47,33),(45,39),(42,42),(40,40),(37,42),
                (33,41),(31,42),(26,40),(22,42),(21,39),(18,40),(16,34)]]
        }
        for lock in locks[direction]:brush.polygon(lock,fill=255)
    from PIL import ImageChops
    head.putalpha(ImageChops.multiply(head.getchannel('A'),mask.crop((14,6,50,44))))
    colors=head.load()
    for y in range(head.height):
        for x in range(head.width):
            r,g,b,a=colors[x,y]
            if not a: continue
            # Preserve the eyes and mouth. Direct warm edge light highlights the hair.
            if max(r,g,b)<100 and y<18:
                light=max(0,1-abs((x-.36*y)-12)/14)
                colors[x,y]=(min(255,round(r*.93+11+10*light)),min(255,round(g*.91+9+6*light)),min(255,round(b*.92+13+3*light)),a)
    return head


def leg(p, sign, foot, side, back, female):
    x,y=foot
    hip=sign*(2.8 if side else 3.1)
    calf='#4b4448'
    p.shape([(hip-2,42),(hip+2.5,42),(x+2,53),(x+1.4,y-1),(x-1.6,y-.6),(x-2,53)],calf,INK)
    p.shape([(x-2,50),(x+2,49.5),(x+1.5,53.5),(x-.15,55.1),(x-1.6,54.1)],'#81776a',INK)
    p.line([(x-1.5,50.8),(x+.1,50.1),(x+.95,50.1)],'#bfb9a0',.72)
    boot=p.at(x,y,1 if side or sign==1 else -1)
    boot.shape('-1.8,-5.4 1.8,-5.3 1.25,-2 3.2,-1.25 3.7,-.4 3.4,.45 -2.2,.45 -2.35,-.4 -1.75,-1.7',LEATHER,INK)
    boot.line('-1.6,-4.9 1.4,-4.6',GOLD,.74)
    boot.line('-.5,-1.35 1.7,-1.1 2.8,-.55','#b78c71',.85)


def mantle(p, side, back, swing, female):
    lean=2.2*swing
    if side:
        p.shape([(-3,-2),(3,-1),(4,2),(1.3,11),(-2,17),(-6.8+lean,19),(-9.8+lean,17.8),(-7,12),(-6,3)],CLOAK_SHADE,INK)
        p.shape([(-4,-.9),(-.8,1.5),(-2.6,10),(-6.3+lean,17.8),(-9+lean,17.5),(-6.1,11)],CLOAK)
        p.line([(-9.1+lean,17.1),(-6.5+lean,18.1),(-4.8+lean,17.1)],GOLD,.85)
    else:
        p.shape([(-7,-1),(-4,-2),(5,-2),(7,.5),(7.7,8),(10+lean,17.2),(7.5+lean,19.3),(3.7+lean,17.4),(1,15.7),(-3,17),(-7+lean,18.8),(-10.5+lean,17),(-8.1,10)],CLOAK_SHADE,INK)
        p.shape([(-5.7,-.5),(-2,-1),(3,-1),(4,6),(6,12.5),(7.4+lean,18),(2.1,15.2),(0,13.5),(-4.5,15.9),(-8.8+lean,17),(-6.8,8.4)],CLOAK)
        p.line([(-8.8+lean,16.7),(-7+lean,17.8),(-4.8+lean,16.6)],GOLD,.8)
        p.line([(4.7+lean,16.8),(7.4+lean,18.4),(9.1+lean,17.1)],GOLD,.8)


def tunic(p, side, back, female):
    # Fitted leather doublet, banded cuirass, split mantle and gilt waist clasp.
    w=5.2 if female else 6.1
    if side:w-=1.2
    p.shape([(-w,-1),(-3,-2.8),(2.6,-2.8),(w,-.7),(w-.1,3.5),(3.7,7.3),(4.3,10.2),(6.4,15.8),(2.6,16.3),(-.3,14.4),(-4.3,16.2),(-6.5,15.4),(-4.8,10),(-4.1,7.7),(-w,3)],'#5a524d',INK)
    p.shape([(-w+.6,-.3),(-2.7,-2),(0,-1.5),(1.2,2.7),(-.3,6),(-3,7.2),(-4.3,5.8)],IRON)
    p.shape([(-w+.75,-.4),(-2.8,-1.85),(-.4,-1.25),(-.7,.75),(-3.2,2.5),(-4.3,2.3)],SILVER)
    p.shape([(-.3,-1.3),(2.7,-1.7),(w-.55,-.2),(w-1.1,2.1),(1,2.6),(-.35,1.8)],'#9faeaa')
    for row in (3.35,5.65):
        p.line([(-4.15,row),(-.65,row+1.35),(2.1,row+.85),(3.8,row+.1)],'#504e50',1.05)
        p.line([(-3.8,row-.08),(-.6,row+.85),(.6,row+.72)],'#d1cec0',.7)
    p.shape('-4.9,9.2 -1,10.4 -1.6,14.2 -4.3,15.7 -5.7,15.3',CLOAK)
    p.shape('1,10 4.2,9.2 5.5,14.9 3.9,15.8 1.1,14.3','#52765f')
    p.line('-5.1,14.9 -4.1,15.4 -2.8,14.8',GOLD,.8)
    p.line('2.2,14.3 3.8,15.15 5.1,14.8',GOLD,.8)
    p.line('-4.3,7.3 -.4,8.35 3.8,7.5',INK,2.3)
    p.line('-3.95,7.05 -.35,7.95 3.5,7.2','#af8260',1.1)
    p.shape('-.85,7.5 .6,7.45 1.4,8.15 .6,9.1 -.95,8.8 -1.45,8.1',GOLD,INK)
    # The shield-shaped ivory patch follows the shoulders; the official mark is
    # composited separately in display coordinates, prior to foreground hair.
    if back:
        p.shape('-5.6,-2.1 -.2,-2.9 5.5,-2 5.2,10.7 .2,14.1 -4.8,11.6','#eee9d6',INK)
        p.line('-4.75,-1.1 -4,10.6 .3,13 4.4,10.2','#c1ad85',.7)
        return
    if female:
        # An archer's short split skirt, laced leather corset and map case.
        p.shape('-3.6,3.3 -.7,4.7 2.5,3.7 3.6,7.3 .4,8.2 -3.6,7.1','#875b44',INK)
        for row in (4.8,6):
            p.line([(-1.5,row),(.2,row+.7),(1.4,row-.05)],CREAM,.45)
        p.shape('3.9,7.6 6,7.5 6.4,11.4 5.2,12.3 3.2,11.5','#997052',INK)
        p.line('3.5,8.4 4.8,9.5 6.1,8.75',GOLD,.6)
    else:
        # Asymmetric sword belt, riveted plates and two separate hanging tassets.
        p.line('-4.5,-1.8 -1,1.7 3.8,5.8','#543c37',1.8)
        p.line('-4.5,-2 -1,1.4 3.7,5.5','#bc9063',.78)
        for x,y in ((-3.8,9.2),(-.1,10.2),(3.4,9.1)):
            p.shape([(x-1,y),(x+1.2,y),(x+1.35,y+3.3),(x+.15,y+4.2),(x-1.05,y+3)],'#89999a',INK)
            p.line([(x-.65,y+.6),(x+.7,y+.6)],CREAM,.48)
    for y in (11.8,13.1,14.4):
        p.line([(-4.25,y),(-3.7,y+.4)],'#afbf9f',.4)


def arm(p,sx,hand,far,female):
    x,y=hand
    shoulderY=.45 if far else .05
    elbow=((sx+x)/2+(1.85 if sx>0 else -1.85),(shoulderY+y)*.55+1.55)
    p.line([(sx,shoulderY),elbow,(x,y)],INK,4.3)
    p.line([(sx,shoulderY),elbow,(x,y)],'#455955' if far else '#637367',3.1)
    p.line([(elbow[0]-.25,elbow[1]),(x-.38,y-.7)],'#a9aaa0',1.32)
    p.shape([(sx-2.1,-.25),(sx-1.45,-2.1),(sx+.15,-2.8),(sx+2.1,-1.55),(sx+2.55,.8),(sx+.3,2.25),(sx-2.1,1.4)],CLOAK,INK)
    p.line([(sx-1.7,-.55),(sx-.8,-1.8),(sx+.35,-2.05)],CLOAK_LIGHT,.85)
    p.line([(sx-1.7,1),(sx+.25,1.8),(sx+2.15,.65)],GOLD,.8)
    p.oval(x-1.8,y-1.05,3.5,3.25,INK)
    p.oval(x-1.5,y-1.2,2.8,2.6,'#bc8d75' if far else '#deb096')
    p.line([(x-1.25,y-.75),(x-.3,y-1.08)],CREAM,.7)


def hair_lengths(p, side, back, swing):
    if back:
        p.shape([(-6,-7),(5.8,-7),(6.9,-2),(7.5,1.5),(6.8,3.8),(5.9,3.15),(5.4,4.6),(2.7,3.5),(.4,4.15),(-2.2,3.2),(-4.8,4),(-4.8,2.9),(-6.7,3.3),(-7.2,1)],'#443334',INK)
        p.line('-4.6,-4.5 -4.8,-1.6 -4,1.65','#765748',.8)
        p.line('2.2,-4.4 3,-2.3 3.6,1.3','#5d453f',.85)
    else:
        for sign in ((-1,) if side else (-1,1)):
            sway=swing*.45
            p.shape([(sign*5.7,-10),(sign*7.1,-7.1),(sign*7.3,-4),(sign*8.6+sway,-.25),(sign*8.9+sway,4),(sign*7.3+sway,6.3),(sign*7.3+sway,3.8),(sign*5.9+sway,5.35),(sign*6.4,.35),(sign*5,-2.4)],'#4a3837',INK)
            p.line([(sign*6.3,-5),(sign*6.65,-2),(sign*7.8+sway,.4),(sign*7.9+sway,2.4)],'#805f4d',.85)


# Official transparent header graphic from www.ifpi.edu.br, cropped without
# recolouring, tracing or synthesising its geometry. See institucional/FONTE.md.
EMBLEM=Image.open(ROOT/'institucional'/'ifpi-portal.png').convert('RGBA').crop((52,8,98,70))


def frame(head_layer, hero, direction, kind, i, master=False):
    diagonal=direction>=4
    side=direction in (1,2);back=direction in (3,6,7);female=hero=='agnes'
    flip=direction in (1,3,5,7)
    image=Image.new('RGBA',(CELL*SCALE,CELL*SCALE))
    p=Pen(image)
    lean,lift,twist,step,farhand,hand,angle=poses(kind,i,side,female)
    cx=32+lean;chest=32.7+lift;shoulder=(4.4 if side else 6.15)-(0.5 if female else 0)
    if diagonal:
        shoulder*=.85
        farhand=(farhand[0]*.62,farhand[1]-.8)
        hand=(hand[0]-.7,hand[1]+.45)
    torso=p.at(cx+twist,chest)
    for sign in (-1,1):
        footx=sign*(1.8 if side else 3.9)+step*sign*(4.4 if side else 1)
        if diagonal:footx=footx*.85+sign*step*1.85+.7
        footy=59.6-(.8 if sign<0 else 0)-max(0,step*sign)*2.65
        leg(p.at(32,0),sign,(footx,footy),side,back,female)
    mantle(torso,side,back,step*.58-twist*.2,female)
    arm(torso,-shoulder,farhand,True,female)
    garment=torso.at(-1.05 if diagonal else 0,-.35 if diagonal else 0,
                     (-1 if back else 1)*(.86 if diagonal else 1),1)
    tunic(garment,side,back,female)
    torso.shape('-3.9,-2.1 -2.5,-4.1 2.4,-4.2 4.3,-2.3 2.4,-1.1 -.2,-.55 -2.35,-1.0',CLOAK_LIGHT,INK)
    torso.line('-3.25,-2.4 -.15,-1.25 2.8,-2.15',GOLD,.9)
    torso.oval(-1.05,-2,1.75,1.6,CREAM)
    arm(torso,shoulder,hand,False,female)
    if female: hair_lengths(torso,side,back,step+twist)
    head_dx=cx+twist+(1.7 if diagonal else 1 if side else 0)
    if flip:
        image=image.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        head_dx=CELL-head_dx
    # Resize the original face to the shared adult proportions. Both side views
    # retain their own source painting, including the asymmetric hair ornament.
    face_width,face_height=29.5,31.92
    if diagonal:
        # Shorten the far cheek and temple around the skull's centre. The rear
        # three-quarter silhouette keeps the occiput from the rear-facing source.
        split=18 if back else 15
        left=head_layer.crop((0,0,split,head_layer.height))
        right=head_layer.crop((split,0,head_layer.width,head_layer.height))
        turned=Image.new('RGBA',head_layer.size)
        near=split+3 if direction in (4,6) else split-3
        turned.paste(left.resize((near,left.height),Image.Resampling.LANCZOS),(0,0))
        turned.paste(right.resize((head_layer.width-near,right.height),Image.Resampling.LANCZOS),(near,0))
        head_layer=turned
    head_img=head_layer.resize((round(face_width*SCALE),round(face_height*SCALE)),Image.Resampling.LANCZOS)
    head_left=round((head_dx-face_width/2)*SCALE)
    head_top=round((chest-22.6)*SCALE)
    if back:
        cloth_x=cx+twist-(1.05 if diagonal else 0)
        if flip:cloth_x=CELL-cloth_x
        # The long-haired heroine wears her badge lower on the mantle.
        size=round(6.6*SCALE)
        emblem=EMBLEM.resize((size,round(size*EMBLEM.height/EMBLEM.width)),Image.Resampling.LANCZOS)
        image.alpha_composite(emblem,(round(cloth_x*SCALE-size/2),round((chest+(3.4 if female else .25))*SCALE)))
    image.alpha_composite(head_img,(head_left,head_top))
    hair=Pen(image).at(head_dx, chest-20.3, -1 if direction==1 else 1,1)
    if not back:
        # Highlights are authored at master resolution, in the original hair mass.
        if female:
            hair.line('-4.6,3.5 -3.5,1.8 -1.8,1 -1,.9','#77574b',.52)
            hair.line('2.9,1.4 4.1,2.6 4.8,4.1','#674b42',.46)
            hair.line('-5.5,6.1 -5.8,7.5 -5.5,9.4','#60463d',.45)
        else:
            hair.line('-4.2,3.5 -2.7,1.9 -.9,1.4 -1.55,2.6','#7d5947',.56)
            hair.line('.75,1.4 2.6,2.25 4.2,4.1','#735343',.48)
    if master:
        return image

    def grip(pt):
        x=cx+twist+pt[0]
        return [round((CELL-x if flip else x)*4)/4,round((chest+pt[1])*4)/4]
    return finish(image,(CELL,CELL)), [*grip(hand),*grip(farhand),angle]


def bake():
    matches=re.findall(r"'(bjorn|agnes)': 'data:image/png;base64,([^']+)'",(ROOT.parent/'src/sprites.js').read_text().splitlines()[0])
    if {name for name,_ in matches}!={'bjorn','agnes'}: raise ValueError('Fontes dos heróis ausentes')
    modes=list(MODES)
    manifest=dict(cell=CELL,columns=64,directions=['south','west','east','north','southeast','southwest','northeast','northwest'],
                  pivot=[32,60],modes=modes,field=['idle','breath','step-a','passing-a','step-b','passing-b','action','hurt'],
                  walkFrameMs=111,grips={})
    for hero,data in matches:
        source=Image.open(BytesIO(b64decode(data))).convert('RGBA')
        atlas=Image.new('RGBA',(manifest['columns']*CELL,len(modes)*CELL))
        grips=[];maxfoot=0
        heads=[original_head(source.crop((d*CELL,0,(d+1)*CELL,CELL)),hero,d) for d in range(4)]
        heads.extend([heads[0],heads[0],heads[3],heads[3]])
        for mode_index,kind in enumerate(modes):
            row=[]
            for direction,head_layer in enumerate(heads):
                for i in range(8):
                    rendered,grip=frame(head_layer,hero,direction,kind,i)
                    box=rendered.getbbox()
                    if not box or min(box[:2])<1 or box[2]>=CELL or box[3]>=CELL:
                        raise ValueError((hero,kind,direction,i,box))
                    maxfoot=max(maxfoot,box[3])
                    atlas.paste(rendered,((direction*8+i)*CELL,mode_index*CELL))
                    row.append(grip)
            grips.append(row)
        manifest['grips'][hero]=grips
        atlas.save(ROOT/f'{hero}-poses.png',optimize=True)
        # UI sheet at the native design size (192 px), independent of field LOD.
        detail=Image.new('RGBA',(CELL*SCALE*8,CELL*SCALE*16))
        for direction,head_layer in enumerate(heads):
            for k,mode in enumerate(('idle','stride')):
                for i in range(8):
                    cell=frame(head_layer,hero,direction,mode,i,True)
                    detail.paste(cell,(i*CELL*SCALE,(direction*2+k)*CELL*SCALE))
        detail.save(ROOT/f'{hero}-detail.webp',lossless=True,method=5)
        print(f'{hero}: {len(modes)*manifest["columns"]} quadros de {CELL} px, pé em {maxfoot-1}.')
    (ROOT/'hero-poses.json').write_text(json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+'\n')


if __name__=='__main__':bake()
