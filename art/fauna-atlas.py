"""Draw Chronos fauna from articulated shapes, then pack transparent game frames."""
from math import cos, pi, sin
from pathlib import Path
from random import Random
import json

from PIL import Image, ImageColor, ImageDraw

CELL, MASTER, COLUMNS, FOOT = 80, 192, 24, 69
INK = '#302a2d'
SCALE = MASTER / CELL
OUT = Path(__file__).resolve().parent


def color(value, amount):
    rgb = ImageColor.getrgb(value) if isinstance(value, str) else value[:3]
    target = (255, 234, 193) if amount > 0 else (24, 34, 47)
    return tuple(round(channel + (other - channel) * abs(amount)) for channel, other in zip(rgb, target))


class Frame:
    def __init__(self, direction=2):
        self.image = Image.new('RGBA', (MASTER, MASTER))
        self.pen = ImageDraw.Draw(self.image)
        self.rng = Random(7203)
        self.side = sin(direction * pi / 4)
        self.front = cos(direction * pi / 4)

    def points(self, points):
        return [(round(x * SCALE), round(y * SCALE)) for x, y in points]

    def limb(self, points, base, width, dark=INK):
        self.line(points, dark, width + 1.15)
        self.line(points, base, width)

    def line(self, points, fill, width=.7):
        self.pen.line(self.points(points), fill=fill, width=max(1, round(width * SCALE)), joint='curve')

    def poly(self, points, fill, outline=INK):
        coords = self.points(points)
        self.pen.polygon(coords, fill=fill)
        if outline:
            self.line([*points, points[0]], outline)

    def orb(self, x, y, w, h, fill, edge=INK, bright=.24):
        box = self.points(((x-w, y-h), (x+w, y+h)))
        self.pen.ellipse(box, fill=edge or fill)
        for i in range(8):
            t = i / 7
            dx, dy = -w * t * .12, -h * t * .18
            rx, ry = (w-.57)*(1-t*.75), (h-.54)*(1-t*.73)
            if rx > 0 and ry > 0:
                self.pen.ellipse(self.points(((x+dx-rx,y+dy-ry), (x+dx+rx,y+dy+ry))),
                                 fill=color(fill, -.22 + t*(.22+bright)))

    def dot(self, x, y, r, fill):
        self.pen.ellipse(self.points(((x-r,y-r), (x+r,y+r))), fill)

    def eye(self, x, y, iris, blink=False):
        if blink:
            self.line(((x-1.5,y),(x+1.6,y+.2)), INK, .8)
        else:
            self.orb(x,y,1.9,1.5,iris,INK)
            self.dot(x+.47,y-.15,.73,INK)
            self.dot(x-.35,y-.51,.40,'#fff8dc')

    def texture(self, x, y, w, h, base, count, fur=False):
        for _ in range(count):
            dx, dy = self.rng.uniform(-1,1), self.rng.uniform(-1,1)
            if dx*dx+dy*dy > .86:
                continue
            px, py = x+dx*w, y+dy*h
            shade = color(base, self.rng.choice((-.27,-.12,.12,.27)))
            if fur:
                self.line(((px,py),(px+1.8,py+1.05),(px+2.6,py+.94)),shade,.46)
            else:
                self.dot(px,py,self.rng.uniform(.27,.56),shade)


# Separate builds, coats and markings for domesticated species already in the world.
QUADRUPEDS = {
    # trunk radius x/y, hip height, head reach, coat, muzzle, feet
    'Vaca': (19, 10, 18, 23, '#d9c8ab', '#d39b91', '#493e43'),
    'Ovelha': (17, 11, 10, 17, '#d8d1bb', '#726d68', '#61564d'),
    'Porco': (17, 9, 11, 19, '#ce8e86', '#e6a297', '#77565e'),
    'Cavalo': (18, 8, 23, 20, '#ad704b', '#664a40', '#473b36'),
    'Cachorro': (15, 7, 13, 18, '#c08d54', '#e1c093', '#654b40'),
    'Gato': (13, 5, 8, 15, '#77848a', '#bcc5bd', '#4c525d'),
}


def quadruped(name, direction, pose):
    f=Frame(direction)
    length, height, hips, reach, coat, muzzle, feet=QUADRUPEDS[name]
    dx, front=f.side,f.front
    moving=2<=pose<=5
    swing=sin((pose-2)*pi/2) if moving else 0
    lift=cos((pose-2)*pi/2) if moving else 0
    lowered=(pose in (6,7))
    resting=pose==8
    bob=(lift*.65 if moving else -.8 if pose==1 else 0)
    back_y=FOOT-hips-height*.63+bob
    if resting:
        back_y=FOOT-height*.70
    cx=40-dx*2
    body_w=length*(.54+.46*dx)
    body_h=height*(1 if not resting else .72)
    chest=back_y-.3
    hx=cx+reach*dx+1.7*front
    hy=back_y-height*.48-(7 if name=='Cavalo' else 0)
    if lowered:
        hy+=hips*.51+(3 if pose==7 else 0)
        hx+=3.0*dx
    if resting:
        hy=FOOT-height*.62
    for far in (True,False):
        for leg in (-1,1):
            px=cx+leg*length*.65*dx+(3.6 if far else -3.6)*(.36+abs(front)*.64)
            py=back_y+body_h*.40+(-2.0 if far else 1)
            side=leg*(-1 if far else 1)
            shift=swing*side*(5.0 if name=='Cavalo' else 3.6)
            fy=FOOT-(2.4 if far else 0)-max(0,lift*side)*2.8
            knee=px+shift*.29-leg*1.5
            if resting:
                f.limb(((px,py),(px+leg*3,FOOT-2),(px+leg*7,FOOT-1)),color(feet,-.22 if far else .14),2.1)
                continue
            limb_width=3.8 if name in ('Vaca','Porco') else 2.9 if name!='Gato' else 2.0
            f.limb(((px,py),(knee,(py+fy)*.51),(px+shift,fy-.6)),color(feet if name=='Ovelha' else coat,-.43 if far else -.15),limb_width)
            f.orb(px+shift+dx*.9,fy-.48,limb_width*.72,1.15,feet)
        if far:
            tx=cx-body_w*.83
            wag=sin(pose*1.21)*3
            if name=='Cavalo':
                tip=(tx-7.9*dx-2, min(FOOT-3,back_y+10+wag))
                f.poly(((tx+2,back_y-2),(tx-3,back_y-4),(tx-8*dx-4,back_y+4),tip,(tip[0]+5,tip[1]-1)), '#644131')
                for i in range(4): f.line(((tx-2+i*.7,back_y-1),(tip[0]+i,tip[1]-1.5)), '#9a6145', .55)
            elif name in ('Cachorro','Gato'):
                tip=(tx-(10 if name=='Gato' else 7)*dx-4,back_y-(8 if name=='Gato' else 6)+wag)
                f.limb(((tx+2,back_y),(tx-5,back_y-3),tip,(tip[0]+1.3,tip[1]-2)),color(coat,.15),3 if name=='Cachorro' else 2.5)
            elif name=='Porco':
                f.limb(((tx,back_y+3),(tx-5,back_y+1),(tx-6,back_y-2),(tx-3,back_y-4),(tx-2,back_y-2)),color(coat,.3),1.1)
            elif name=='Vaca':
                tail_y=min(FOOT-2.5,back_y+10)
                f.limb(((tx,back_y),(tx-4,min(tail_y,back_y+5)),(tx-4+wag,tail_y)),color(coat,-.28),1.5)
                f.orb(tx-4+wag,tail_y,1.55,2.0,'#6c5448')
            else:
                f.orb(tx,back_y+2,4,3.4,coat)
            f.orb(cx,back_y,body_w,body_h,coat)
            f.orb(cx+body_w*.47,chest,body_w*.45,body_h*.90,coat,INK)
            if name=='Vaca':
                f.poly(((cx-body_w*.75,back_y-5),(cx-body_w*.67,back_y-8),(cx-3,back_y-9),(cx+.8,back_y-6),(cx-3.8,back_y-2),(cx-body_w*.48,back_y-1)), '#61544b',None)
                f.poly(((cx+2,back_y+3),(cx+7,back_y-.5),(cx+body_w*.70,back_y+1),(cx+body_w*.66,back_y+5),(cx+8,back_y+7.1)), '#725c51',None)
            if name=='Ovelha':
                for i in range(16):
                    ox=f.rng.uniform(-.85,.86); oy=f.rng.uniform(-.77,.77)
                    if ox*ox+oy*oy<1:
                        f.orb(cx+ox*body_w,back_y+oy*body_h,3.35,2.9,color(coat,.13-oy*.17),None)
            if name=='Gato':
                for i in range(4):
                    tx=cx+(-.73+i*.27)*body_w
                    f.line(((tx,back_y-body_h+1),(tx+1.6,back_y-1),(tx+.4,back_y+1)),color(coat,-.32),.94)
            if name=='Cachorro':
                f.orb(cx+body_w*.37,back_y+body_h*.4,body_w*.39,body_h*.40,'#e9ce9f',None)
            f.texture(cx,back_y,body_w*.83,body_h*.77,coat,33,name not in ('Vaca','Porco'))
    neck_paint='#514234' if name=='Cavalo' else color(coat,-.09)
    hsize=7 if name in ('Vaca','Cavalo','Porco') else 6.4 if name!='Gato' else 5.1
    f.limb(((cx+dx*length*.56,back_y+1),(hx-dx*2.5,hy+.5)),neck_paint,7 if name=='Cavalo' else 6)
    if name=='Cavalo':
        f.poly(((hx-2,hy-6),(hx-6,hy-7),(hx-10,hy-2),(hx-13,back_y+.5),(hx-6,back_y-2),(hx-3,hy+4)), '#4c392c')
        f.line(((hx-5,hy-5),(hx-8,hy-1),(hx-10,back_y-1)), '#92634a',1.15)
    for ear in (-1,1):
        ex=hx+ear*hsize*.63
        if name=='Cachorro':
            f.orb(ex,hy+1,2.6,5.8,'#825330')
        elif name=='Vaca':
            f.poly(((ex,hy-2),(ex+ear*5.6,hy-4),(ex+ear*4.6,hy+.7),(ex,hy+1.1)),coat)
            f.poly(((ex,hy-3),(ex+ear*1.4,hy-8),(ex+ear*3.2,hy-8.9),(ex+ear*2.7,hy-5),(ex+ear*1.9,hy-2)), '#c1aa7b')
        elif name=='Ovelha':
            f.orb(ex+ear*2.05,hy+1.1,4.1,1.65,muzzle)
        else:
            flex=(pose==1)*ear*1.4
            f.poly(((ex-2,hy-3),(ex+ear*1.7+flex,hy-(9 if name=='Gato' else 8)),(ex+2,hy-4)),coat)
            if name!='Cavalo':
                f.poly(((ex-.85,hy-4),(ex+ear*1.35+flex,hy-7),(ex+1.1,hy-4)),'#bc8281',None)
    face=muzzle if name=='Ovelha' else coat
    f.orb(hx,hy,hsize,hsize*(.76 if name!='Cavalo' else .94),face)
    if name=='Ovelha':
        for i in range(4): f.orb(hx-3.6+i*2.5,hy-3.9,2.2,2.1,coat,None)
    nx=hx+dx*(hsize*.55 if name!='Gato' else 2.3)
    if front>=-.4 or dx>.8:
        ny=hy+2.3+(1.7 if name=='Cavalo' else 0)
        snout=4.3 if name in ('Porco','Vaca') else 3.0
        f.orb(nx,ny,snout,2.5,muzzle)
        f.dot(nx+1.4,ny-.2,.50,INK)
        if name in ('Porco','Vaca'): f.dot(nx-1.3,ny-.2,.48,INK)
        else: f.dot(nx+dx*.45,ny-1.2,.8,INK)
        f.eye(hx+1.8+dx,hy-1.34,'#c9a560' if name=='Gato' else '#ab7e53',resting or pose==9)
        if front>.43: f.eye(hx-2.2,hy-1.4,'#b28b5d',resting or pose==9)
        if name=='Gato':
            for offset in (-.7,.8):
                f.line(((nx+2.4,ny+offset),(nx+7,ny+offset*2)),'#ccc9b7',.46)
    return f


def poultry(name,direction,pose):
    f=Frame(direction)
    duck=name=='Pato'
    dx, front=f.side,f.front
    moving=2<=pose<=5
    swing=sin((pose-2)*pi/2) if moving else 0
    lift=cos((pose-2)*pi/2) if moving else 0
    float_pose=duck and pose in (6,7)
    idle_down=not duck and pose in (6,7)
    seated=pose==8 or float_pose
    light='#f1ead3' if duck else '#c57f42' if name=='Galinha' else '#e2d0a7'
    crown='#729085' if duck else '#ad4539'
    neck='#b7c0a4' if duck else color(light,.31)
    dark='#80776d' if duck else color(light,-.36)
    by=FOOT-(10 if seated else 16)+(lift*.63 if moving else pose%2*.7)
    cx=39
    for leg in (-1,1):
        if seated: continue
        x=cx+leg*3.7+swing*leg*3.5
        y=FOOT-max(0,lift*leg)*3.6
        f.limb(((cx+leg*3,by+6),(x,y-1.5),(x+3.1*dx,y-.9)), '#d19a54',1.35)
        if duck:
            f.poly(((x-1,y-2.2),(x+4,y-1.4),(x+3.0,y+.15),(x-.65,y-.27)), '#d89b48')
        else:
            f.line(((x,y-1.1),(x+2,y)), '#e1b575',.95)
    for i in range(5):
        tip=(cx-10-i*1.35*dx,by-8.3+i*1.35)
        f.poly(((cx-6,by+2),(tip[0]-1,tip[1]+3),tip,(tip[0]+4,tip[1]-2),(cx+3,by+3)),color(dark,.21 if i%2 else -.04))
    f.orb(cx,by,12*(.71+dx*.29),7.4,light)
    f.orb(cx-dx*1.7,by-.2,8.4*(.78+dx*.22),4.6,color(light,-.14),None)
    for i in range(5):
        px=cx-5+i*2
        f.poly(((px-2.3,by-2.4),(px+2.1,by-3.2),(px+2.3,by+.9),(px-1.1,by+2.3)),color(light,-.05-i*.033),None)
        f.line(((px-1.8,by-1.8),(px+.75,by-2.4)),color(light,.36),.46)
    f.texture(cx,by,9,6,light,29)
    hx=cx+9.8*dx; hy=by-(6 if seated else 10)
    if idle_down: hx+=6*dx; hy+=12+(pose==7)*2
    f.limb(((cx+dx*5,by+1),(hx-1.5*dx,hy-.15)),neck,5.9)
    f.orb(hx,hy,5.3,5.0,crown if duck else neck)
    if not duck:
        f.poly(((hx-3,hy-3.8),(hx-3.4,hy-7.3),(hx-.85,hy-6.45),(hx+.62,hy-8),(hx+2.5,hy-6.2),(hx+3.6,hy-5),(hx+2.5,hy-3.8)),crown)
        f.orb(hx+2.25*dx,hy+3.3,1.5,2.6,'#a4423a')
    if front>-.36 or dx>.8:
        beak='#e4b959' if duck else '#d5a25b'
        f.poly(((hx+dx*2.6,hy+.55),(hx+dx*8.2+1.5,hy+1.5),(hx+dx*7.2+.9,hy+3),(hx+dx*2.0,hy+2.4)),beak)
        f.eye(hx+dx*1.6,hy-1.1,'#c88542',pose==9)
        if front>.4: f.eye(hx-1.9,hy-.96,'#c88542',pose==9)
    return f


# Each enemy material intersects a distinct rig. Bosses keep the same footprint as
# their gameplay sprite, with their own crown, armour or wing silhouettes.
RAIDERS={
    'goblin': ('#7d9257','#725742','#c9a16b'),
    'goblin_archer': ('#78926a','#5b6552','#e0ae68'),
    'goblin_warrior': ('#8b995c','#53665d','#cfac70'),
    'goblin_king': ('#8c9a58','#56634a','#e4ba67'),
    'ghost_knight': ('#81bcb8','#526d77','#a6dbd3'),
    'ghost_king': ('#9cbab8','#586674','#b0cfd0'),
    'skeleton_wraith': ('#d1c2a2','#655c66','#dec7a3'),
    'dragon_knight': ('#a07564','#655051','#e8a66d'),
    'ignis': ('#a46c52','#673f47','#f6b374'),
    'sem-cabeca': ('#8fafa8','#535d6c','#a7d1cc'),
}


def enemy_motion(pose):
    if 2<=pose<=5:
        return sin((pose-2)*pi/2), cos((pose-2)*pi/2), 0, 0
    return 0, 0, (-3,-5,5,7,1,-4,-2,0)[pose-6] if pose>=6 else 0, (pose==13)*20


def raider(name,direction,pose):
    f=Frame(direction)
    skin, plate, trim=RAIDERS[name]
    goblin=name.startswith('goblin')
    ghost=name.startswith('ghost') or name=='sem-cabeca'
    bones=name=='skeleton_wraith'
    dragon=name in ('dragon_knight','ignis')
    king=name in ('goblin_king','ghost_king','ignis','sem-cabeca')
    step, knee, reach, fallen=enemy_motion(pose)
    dx, front=f.side, f.front
    dx*=1 if pose!=11 else .65
    body=40+dx*reach*.59
    y=FOOT-(16 if king else 14)-fallen*.05
    chest=y-(14 if king else 12)+reach*.23+fallen*.61+(pose==1)*-.8
    head=chest-(12 if goblin else 11)+fallen*.54
    if fallen:
        head=FOOT-6
        chest=FOOT-7
        y=FOOT-7
        body=40
    # Weapons and body remain anchored to the same world foot in every pose.
    if dragon:
        wing=7+(pose in (6,7,8))*4+(name=='ignis')*3
        for side in (-1,1):
            wx=body+side*(13+wing)
            wy=chest-16-(pose==7)*3
            outline=((body+side*7,chest+7),(wx,wy),(wx+side*4,wy+5),(wx+side*6,wy+15),
                     (wx-side*5,wy+12),(wx-side*4,wy+20),(body+side*6,chest+8))
            if not fallen:
                f.poly(outline,color(plate,-.12 if side==-1 else .08))
                f.line(((body+side*6,chest+5),(wx,wy+2),(wx+side*5,wy+14)),color(skin,.28),1.1)
                f.line(((body+side*7,chest+5),(wx-side*5,wy+12)),color(trim,-.35),.62)
        f.limb(((body-3,y),(body-10,y+2),(body-18,y+4),(body-23,y+1+reach*.2)),color(skin,-.24),3)
    if ghost or king:
        f.poly(((body-6,chest-5),(body+6,chest-5),(body+11+reach*.4,y+7),(body+6,y+3),(body+2,y+9),(body-3,y+6),(body-11,y+9)),color(plate,-.38))
        for x in (-6,-2,3,6):
            f.line(((body+x*.60,chest),(body+x,y+5)),color(skin,-.23),.8)
    bones_col='#c0b395' if bones else color(plate,.09)
    for side in (-1,1):
        x=body+side*(5.5-dx*1.4)
        foot_y=FOOT-max(0,knee*side)*3.7-(side<0)*1.2
        foot_x=x+step*side*4.1+dx*side*2.2
        if fallen: foot_x-=side*7
        f.limb(((x,y-4),(x+step*side*1.65,(y+foot_y)*.5),(foot_x,foot_y-1)),bones_col,2.75 if bones else 4.3)
        f.orb(foot_x+dx,foot_y-1,3.0,1.7,color(plate,-.28))
    for side in (-1,1):
        shoulder=(body+side*(8-dx),chest)
        hand=(shoulder[0]+side*(4.5+dx*2)+reach*(.57 if side>0 else .19),chest+10+step*side*3-max(0,reach)*.62)
        if fallen: hand=(shoulder[0]+side*9,FOOT-3)
        f.limb((shoulder,(shoulder[0]+side*2,shoulder[1]+6),hand),skin if goblin else bones_col,3.3 if bones else 4.6)
        if side>0:
            item=name.split('_')[-1]
            ux,uy=hand
            if item=='archer':
                pts=(((ux-9,uy-1.5),(ux-5,uy-5),(ux+3,uy-4.7),(ux+8,uy-1.5)) if fallen else
                     ((ux-1.8,uy-10),(ux+4.2,uy-6),(ux+5.1,uy+2.5),(ux-1.9,uy+9)))
                f.limb(pts,'#c19958',1.65)
                f.line((pts[0],(ux-(4 if pose in (6,7) else 1.3),uy),pts[-1]),'#ddc9a3',.57)
            elif item in ('king','warrior','knight','sem-cabeca') or dragon:
                edge=trim if dragon or ghost else '#e1c9a2'
                tx=ux+3+max(0,reach)*1.05; ty=uy-(12 if reach<4 else 6)
                f.poly(((ux-2,uy+1),(tx-1,ty-4),(tx+2,ty-5),(tx+2,ty+1),(ux+1.5,uy+1)),edge)
                f.line(((ux-2.8,uy),(ux+2.4,uy+1.7)), '#d9ab5e',1.25)
            elif not bones:
                f.limb(((ux,uy+3),(ux+3.2+reach*.30,uy-8)), '#9d7955',2.1)
                f.orb(ux+3.4+reach*.30,uy-8.4,2.1,3.1,'#927d65')
        f.orb(*hand,2.5,2.3,skin)
    width=(11.7 if king else 9.0)-(1.8*dx)
    f.poly(((body-width,chest-3),(body+width,chest-3.5),(body+width*.74,y),(body-width*.79,y)),plate)
    if bones:
        for i in range(4):
            f.line(((body-6.0,chest-2+i*2.1),(body,chest+i*2.15),(body+6.0,chest-2+i*2.1)),skin,1.4)
    elif front<-.55 and not goblin:
        f.poly(((body-5,chest-2),(body+5,chest-2),(body+3,y),(body-3,y)),color(plate,.14),None)
        f.line(((body,chest-2),(body,y)),color(trim,-.26),1.0)
    else:
        for i in range(3):
            py=chest+i*2.9
            f.poly(((body-width*.80,py-2),(body+width*.88,py-2),(body+width*.65,py+.4),(body,py+1.7),(body-width*.72,py+.5)),color(plate,.15-i*.12),None)
            f.line(((body-width*.73,py-1.8),(body+width*.67,py-1.8)),color(trim,-.28 if i else .07),.55)
    f.line(((body-width*.74,y-1),(body+width*.69,y-1)), '#514034',1.9)
    f.orb(body+dx*1.6,y-.9,2.3,1.7,trim)
    if name=='sem-cabeca':
        f.orb(body, chest-4, 4.4, 2.6, color(skin,-.32))
        f.orb(body-7,chest-6,3.3,4.7,trim)
        f.poly(((body-9,chest-5),(body-7,chest-13),(body-5,chest-6)), '#b5e7cf',None)
        return f
    hw=8.3 if goblin else 7.4 if king else 6.0
    hx=body+dx*(1.1+reach*.13)
    if fallen: hx-=14*dx+2
    if goblin:
        for side in (-1,1):
            tip=(hx+side*(hw+5),head-4+(pose==1)*side*1.75)
            f.poly(((hx+side*3,head-3),tip,(hx+side*(hw+2),head+1),(hx+side*4,head+3)),skin)
            f.line(((hx+side*5,head-1),(tip[0]-side*2,tip[1]+1)),color(skin,-.38),1.18)
    if dragon:
        for side in (-1,1):
            f.poly(((hx+side*4,head-1),(hx+side*6,head-8),(hx+side*9,head-11),(hx+side*9,head-6),(hx+side*7,head+1)),trim)
    f.orb(hx,head,hw,6.8,skin)
    if not goblin and not bones:
        f.poly(((hx-hw,head+3),(hx-hw,head-3),(hx-4,head-7),(hx+2,head-8),(hx+hw,head-4),(hx+hw,head+3),(hx+2,head+1.9),(hx,head+5.9),(hx-2,head+2.7)),color(plate,.11))
        f.line(((hx-hw+.7,head-3.9),(hx-3,head-6.2),(hx+2,head-6.6),(hx+hw-.8,head-4.2)),trim,1.12)
    if king and name!='ignis':
        f.poly(((hx-7.8,head-5),(hx-7.3,head-11),(hx-3.8,head-8.5),(hx-.9,head-13),(hx+2,head-8.3),(hx+6.6,head-11),(hx+6.6,head-4.4)),trim)
        f.dot(hx-.7,head-7.9,1.15,'#a06d79' if goblin else '#9ce4cd')
    if front>-.58 or dx>.80:
        f.eye(hx+2.2+dx,head-.26, '#e5aa57' if goblin or dragon else '#a8f0d9',pose==12)
        if front>.28: f.eye(hx-2.6,head-.35,'#e5aa57' if goblin else '#b5e5d6',pose==12)
        if goblin or bones or dragon:
            f.orb(hx+dx*3.2,head+2,2.5,1.6,color(skin,-.14),None)
            f.line(((hx-2+dx*2,head+3.6),(hx+3.7+dx*2,head+3.8)),INK,.8)
            f.dot(hx+2.9+dx*2,head+3.1,.51,'#ded1a4')
    f.texture(body,chest+4,width-2,4,plate,21)
    return f


def heavy(name,direction,pose):
    f=Frame(direction)
    goo=name=='swamp_beast'; ice=name=='frost_yeti'
    step,knee,punch,fall=enemy_motion(pose)
    dx,front=f.side,f.front
    x=40+dx*punch*.55
    body=FOOT-(15 if goo else 24)+(pose==1)*.8+fall*.66
    head=body-(0 if goo else 12)+fall*.32
    if fall and goo:
        body=FOOT-10
        head=FOOT-6
    coat='#5e7455' if goo else '#c0c7c1' if ice else '#607d82'
    secondary='#a09b5e' if goo else '#758b97' if ice else '#7eadb8'
    accent='#d5ba71' if goo else '#c6e1df' if ice else '#99dede'
    for side in (-1,1):
        sx=x+side*(13 if goo else 6)
        fy=FOOT-max(0,knee*side)*4.0
        f.limb(((sx,body+6),(sx+step*side*3,body+(fy-body)*.55),(sx+step*side*5,fy-1)),color(coat,-.19),5 if goo else 7)
        f.orb(sx+2*dx+step*side*5,fy-1.1,4.5,2.0,secondary)
    if goo:
        f.poly(((x-10,body+4),(x-20,body+1),(x-27,body+3),(x-24,body-3),(x-15,body-5),(x-7,body-4)),color(coat,-.19))
        f.orb(x-4,body-1,18,10,coat)
        for i in range(6):
            px=x-16+i*4
            f.poly(((px-2,body-5),(px-.6,body-11-(i%3)*1.3),(px+2.4,body-6),(px+2,body-4)),secondary)
        hx=x+dx*13+5*front
        f.orb(hx,head+1,11,6.5,secondary)
        f.orb(hx+dx*5.8,head+4,8.6,3.0,coat)
        f.line(((hx-2,head+4.6),(hx+dx*12,head+4.8)),INK,1)
        f.texture(x-4,body,14,7,coat,55,False)
        f.eye(hx+dx*3.4,head-1.9,accent,pose==12)
        if front>.3: f.eye(hx-4.7,head-1.8,accent,pose==12)
        return f
    shoulder=15 if ice else 13
    for side in (-1,1):
        hx=x+side*(shoulder+3)+punch*(.75 if side>0 else .22)
        hy=body+6-abs(punch)*(.73 if side>0 else .24)
        if fall: hy=FOOT-6
        f.limb(((x+side*shoulder,body-7),(x+side*shoulder*1.22,body+2),(hx,hy)),secondary,8.8)
        f.orb(hx,hy,5.4,5.3,coat)
        for arm in range(3):
            f.line(((hx-2+arm*1.65,hy+1),(hx-1.8+arm*1.65,hy+3.3)),color(secondary,-.28),.59)
    f.orb(x,body,15.3,10.1 if not fall else 6.1,coat)
    if ice:
        for side in (-1,1):
            for a in range(4):
                px=x+side*(5+a*2.6)
                f.poly(((px-3.8,body-6),(px+3,body-6),(px+side*1.8,body+3.5+a%2),(px-side*1.1,body+.6)),color(coat,.24-a*.08),None)
        f.orb(x,head,8.4,7.0,coat)
        f.orb(x+dx*2,head+.4,6,4.4,secondary)
        f.poly(((x-5,head+3),(x+5,head+3),(x+1,head+8),(x-1.2,head+6),(x-2.7,head+7)),accent,None)
        f.texture(x,body,12,8,coat,64,True)
    else:
        for i in range(7):
            px=x-12+i*4
            py=body-3+(i%2)*6
            f.poly(((px-3.9,py-2.4),(px+.4,py-5.5),(px+3.4,py-2.5),(px+2.6,py+1.7),(px-2.5,py+3)),color(coat,.04+i*.034))
            f.line(((px-2.7,py-2.9),(px+.4,py-4.1),(px+2.1,py-2.5)),color(accent,-.29),.67)
        if not fall:
            for i in range(3):
                px=x-11+i*10
                py=head-6-(i%2)*3
                f.poly(((px-3.6,py+9),(px-3.2,py+1),(px+.9,py-4),(px+4.1,py+1.4),(px+4.1,py+8)),secondary)
                f.poly(((px+.9,py-3),(px-.1,py+8),(px-2.4,py+6),(px-2.6,py+.9)),accent,None)
        f.poly(((x-6,head-2),(x-3,head-5),(x+3,head-5),(x+6,head-2),(x+5,head+2),(x-5,head+2)),color(coat,-.19))
    if front>-.55 or dx>.8:
        f.eye(x+2.5+dx*1.6,head-.7,accent,pose==12)
        if front>.2: f.eye(x-2.7,head-.7,accent,pose==12)
    return f


def ambient(name,direction,pose):
    f=Frame(direction)
    y=54
    side, front=f.side,f.front
    beat=(0, .86, 1, .18, -.77, -.95)[pose]
    if name=='peixe':
        dx=7+beat*2.9
        f.poly(((29,y),(21-dx,y-6),(24-dx,y-1),(20-dx,y+7),(33,y+2)),'#9bb1a4')
        f.poly(((32,y-2),(37,y-12),(47,y-3)),'#7c9d8e')
        f.poly(((39,y+3),(45,y+8),(48,y+1)),'#829c8b')
        f.orb(41,y,15,5.5,'#83b2a4')
        f.line(((42,y-3),(43,y),(42,y+3)),'#487b79',1.3)
        f.texture(36,y,8,4,'#a2c1a1',33)
        f.eye(51,y-.9,'#dfc991')
        return f
    if name=='borboleta':
        width=5+abs(beat)*13+side*2
        for sign in (-1,1):
            root=(40,y)
            tip=(40+sign*width,y-14-front*2)
            f.poly((root,(40+sign*7,y-13),tip,(40+sign*(width+3),y-8),
                    (40+sign*(width-1),y-1),(40+sign*6,y+3)),'#a95f4b')
            f.poly((root,(40+sign*8,y-9),(40+sign*(width-.8),y-10),
                    (40+sign*(width-.3),y-5),(40+sign*6,y)),'#e4a264',None)
            f.orb(40+sign*width*.65,y+2,5,4,'#bd785b')
            f.dot(40+sign*width*.78,y-7,.95,'#ebd2a1')
            f.dot(40+sign*width*.60,y-5,1.0,'#4e4745')
        f.limb(((40,y+5),(40,y-5)), '#473d41', 1.8)
        for sign in (-1,1): f.line(((40,y-4),(40+sign*3,y-10)),INK,.60)
        return f
    if name=='vagalume':
        intensity=(.22,.48,.79,1,.77,.42)[pose]
        for i in range(8,0,-1):
            f.dot(41,y-2,1.2+i*.67,(238,204,108,round(intensity*15+i*.2)))
        f.orb(41,y-2,1.9,2.45, '#e9d48d',None)
        f.dot(41,y-2,1.25,(255,239,165,round(intensity*255)))
        return f
    for sign in (-1,1):
        reach=19 if sign==1 else 18
        wx=40+sign*reach
        wy=y-beat*(12 if sign==1 else 9)
        f.poly(((40,y+2),(40+sign*9,y-beat*7-3),(wx,wy-4),(wx+sign*5,wy-2),
                (wx+sign*1.3,wy+2),(40+sign*5,y+4)),'#e6e0ce')
        f.poly(((wx-sign*.8,wy-3.1),(wx+sign*5,wy-2),(wx+sign*1.3,wy+2),
                (wx-sign*3,wy+1.6)),'#59605d',None)
        f.line(((40+sign*4,y+1),(40+sign*9,y-beat*6),(wx-sign*2,wy-.3)),'#b8b4a6',.65)
    f.poly(((39,y+2),(29,y-1),(27,y+2),(33,y+4),(39,y+4)),'#a4a39b')
    f.orb(42,y+1,8,3.6,'#d7d6c7')
    f.orb(49,y-.2,4.0,3.2,'#e6e0ce')
    f.poly(((51,y),(57,y+1),(51,y+1.8)),'#d3ab68')
    f.dot(50,y-.7,.71,'#4a4943')
    return f


NAMES={**{name:('animal',quadruped) for name in QUADRUPEDS},
       **{name:('animal',poultry) for name in ('Galinha','GalinhaClara','Pato')},
       **{name:('enemy',raider) for name in RAIDERS},
       **{name:('enemy',heavy) for name in ('swamp_beast','frost_yeti','crystal_golem')},
       **{name:('ambient',ambient) for name in ('peixe','borboleta','vagalume','gaivota')}}


def main():
    pose_counts={'animal':10, 'enemy':14, 'ambient':6}
    total=sum(pose_counts[group]*5 for group,_ in NAMES.values())
    rows=(total+COLUMNS-1)//COLUMNS
    sheet=Image.new('RGBA',(COLUMNS*CELL,rows*CELL))
    manifest={'cell':CELL,'columns':COLUMNS,'rows':rows,'pivot':[40,FOOT],'frames':{}}
    offset=0
    for name,(group,draw) in NAMES.items():
        count=pose_counts[group]
        manifest['frames'][name]=[offset,count]
        for direction in range(5):
            for pose in range(count):
                frame=draw(name,direction,pose).image.resize((CELL,CELL),Image.Resampling.LANCZOS)
                frame.paste((0,0,0,0),(0,0,CELL,2))
                frame.paste((0,0,0,0),(0,CELL-2,CELL,CELL))
                frame.paste((0,0,0,0),(0,0,2,CELL))
                frame.paste((0,0,0,0),(CELL-2,0,CELL,CELL))
                sheet.paste(frame,((offset%COLUMNS)*CELL,(offset//COLUMNS)*CELL))
                offset+=1
    sheet.save(OUT/'fauna-atlas.webp',lossless=True,method=4,exact=True)
    (OUT/'fauna-atlas.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    print(f'{total} frames · {sheet.width} × {sheet.height} · {len(NAMES)} local designs')


if __name__=='__main__':
    main()
