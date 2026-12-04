"""Illustrated figures for the four-direction Chronos sprite sheets.

Coordinates use a 48 × 52 design grid. Each part has its own local origin so
shoulders, props, heads and hems follow their respective joints through a step.
"""
from math import cos, sin, radians
from functools import lru_cache
from PIL import Image, ImageDraw, ImageColor

SCALE = 3
INK = '#342d34'


@lru_cache(maxsize=512)
def rgb(color):
    return ImageColor.getrgb(color if color.startswith('#') else '#' + color)


@lru_cache(maxsize=4096)
def mix(color, other, amount):
    return tuple(round(a + (b-a)*amount) for a,b in zip(rgb(color), rgb(other)))


class Pen:
    def __init__(self, image, x=0, y=0, sx=1, sy=1):
        self.image = image
        self.draw = ImageDraw.Draw(image)
        self.x, self.y, self.sx, self.sy = x,y,sx,sy

    def at(self, x, y, sx=1, sy=1):
        return Pen(self.image, self.x+x*self.sx, self.y+y*self.sy, self.sx*sx, self.sy*sy)

    def coords(self, points):
        if isinstance(points,str):
            points=[tuple(map(float,p.split(','))) for p in points.split()]
        return [(round((self.x+x*self.sx)*SCALE),round((self.y+y*self.sy)*SCALE)) for x,y in points]

    def shape(self, points, color, edge=None):
        pts=self.coords(points)
        self.draw.polygon(pts,fill=color)
        if edge:
            self.draw.line([*pts,pts[0]],fill=edge,width=max(1,round(.7*SCALE*abs(self.sx))),joint='curve')

    def line(self, points, color, width=.7):
        self.draw.line(self.coords(points),fill=color,width=max(1,round(width*SCALE*abs(self.sx))),joint='curve')

    def oval(self,x,y,w,h,color):
        a,b=self.coords([(x,y),(x+w,y+h)])
        self.draw.ellipse((min(a[0],b[0]),min(a[1],b[1]),max(a[0],b[0]),max(a[1],b[1])),fill=color)


def finish(image, size):
    image=image.resize(size,Image.Resampling.LANCZOS)
    # Remove the subpixel ringing outside the silhouette and keep genuine soft edges.
    image.putalpha(image.getchannel('A').point(lambda a: 0 if a<18 else 255 if a>237 else round(a/16)*16))
    return image


def boot(p, side, front, calf, leather, armor=False):
    dark=mix(leather,'241e29',.67)
    light=mix(leather,'ffc99a',.34)
    p.shape('-2,-9 2.5,-9 2,-5 1.8,-1 2,0 -1.6,0 -2,-4',calf,INK)
    p.shape('-2.4,-5 2,-5 1.6,-2 1.8,-.4 .9,1 -3.1,1 -3.6,.3 -3.2,-.6 -1.8,-1.7',dark,INK)
    p.shape('-2,-5 1.5,-5 .2,-3.8 -1.7,-2.5',light)
    if armor:
        p.shape('-2,-7.2 1,-7.8 1.4,-6 0,-4.4 -1.8,-5', '#afbfba', '#4b565b')
    if side:
        p.shape('-1.8,-1.9 .6,-1.3 .8,.3 -.5,.8 -4.5,.8 -4.8,.2 -4.1,-.6',dark,INK)
    if front:
        p.line([(-3.2,0),(-2.4,-.6),(-1,-.8)],light,.65)


def cloth(p, style, coat, trim, hair, width, side, back, swing):
    d=mix(coat,'2a2836',.55)
    mid=mix(coat,'e2c299',.22)
    lit=mix(coat,'ffdaa4',.50)
    shade=mix(coat,'393044',.26)
    gold=mix(trim,'fef1c9',.45)
    w=width*(.85 if side else 1)
    # Both side seams converge at the waist. Left shoulder catches the sky.
    p.shape([(-w,-1),(-3,-3),(2,-3),(w,-1),(w+.1,2),(w-1,5),(4,8),(3.9,11),(-3.7,11),(-4.3,8),(-w,4)],shade,INK)
    p.shape([(-w+.4,-.6),(-2,-2.5),(1,-1.6),(2.4,2),(.5,6),(-1,8),(-4.2,7),(-w+1,3)],coat)
    p.shape([(-w+.3,-.2),(-3,-2),(0,-1.4),(-2,.1),(-w+1,1.7)],lit)
    p.shape([(.2,-1.3),(w-1,-.5),(w-1.2,3.6),(4.2,5.2),(3,2.1)],mid)
    skirt=style in ('robe','skirt','apron','cape','coat')
    hem=(16 if style in ('robe','skirt') else 14 if skirt else 11)+swing*.2
    loosen=2 if skirt else 0
    p.shape([(-4,6.3),(4,6.2),(5.5,10),(5.8+loosen+swing*.3,hem-.4),(2.1,hem+1),(-1.1,hem+.4),(-4.4,hem+1),(-6.7-loosen+swing*.3,hem-.2),(-5.4,9.3)],d,INK)
    p.shape([(-4.1,7),(1.2,7.5),(.1,11),(-1.6,hem-.4),(-5.8-loosen+swing*.3,hem-.7),(-4.8,10)],mid)
    p.shape([(.3,8.2),(2.3,7.5),(3.4,hem+.2),(.3,hem-.5),(-.2,12)],coat)
    p.line([(-5.8-loosen+swing*.3,hem-1),(-2.9,hem),(-1.8,hem-.2)],trim,.65)
    if style=='armor':
        p.shape('-4.8,-1.8 -1.5,-2.5 2.5,-1.9 4.6,-.8 4.2,2.5 2.5,4.7 0,6 -2.9,4.9 -4.1,2.4','#82949a',INK)
        p.shape('-4,-1.3 -1.6,-1.9 1.2,-1.3 .2,1.2 -2.8,3.5 -3.7,1.9','#c3d0c9')
        p.line('-2.9,3.8 0,5 2.6,3.5',gold)
        p.line('-3.2,-1.1 -1.2,-1.6 .2,-1.1','#f6ebce')
    elif style=='apron' and not back:
        linen=mix(trim,'e5d6b0',.64)
        p.shape('-2.7,-1.5 -.8,-1.6 2,-1.2 2.8,4 2.5,6.6 5.4,13.7 1.4,14.8 -4.7,14 -3.7,8 -2.8,6.7',linen,shade)
        p.shape('1.2,4.4 2.1,2.9 2.1,7 4.7,13.4 2.2,13.9 .5,9',mix(trim,'928077',.58))
        p.line('-2.5,8.3 -.3,9.2 1.4,8.6',shade)
    elif style in ('robe','skirt'):
        p.shape('-3.3,-2 -.2,-.7 2.9,-2.2 3.5,-.8 .6,2.6',gold)
        p.line('1,2.5 1.5,5.4 .8,7',trim)
        p.line('-2.3,9.5 -3,13.9',lit,.55)
        p.line('2.8,9 4.4,14.7',shade,.8)
    else:
        p.line([(-w+2,-1.4),(-1,2.5),(3.4,6.1)],d,2.2)
        p.line([(-w+2.1,-1.8),(-1,2.1),(3.2,5.7)],mix(trim,'976f51',.41),1.1)
    p.line('-4.3,6.3 -1.5,7 2.1,7.2 4.3,6.5',INK,1.45)
    if not back:
        p.shape('-.9,6.5 1,6.8 .9,8 -.9,7.7',gold)
        p.oval(3.4,7.5,2.1,2.8,mix(hair,'ac7c65',.55))
    else:
        p.line('-3,7 .3,7.7 2.8,7.4',mid,.65)


def sleeve(p, start, end, coat, skin, trim, armor):
    x,y=start; ex,ey=end
    external=-1 if x<0 else 1
    elbow=(x+(ex-x)*.55+external*.8,y+(ey-y)*.52)
    pts=[start,elbow,end]
    p.line(pts,INK,4.2)
    p.line(pts,mix(coat,'3b303f',.30),3.3)
    p.line([(x-.6,y+.3),(elbow[0]-.65,elbow[1])],mix(coat,'ffdbb4',.43),1.05)
    if armor:
        p.shape([(x-2,y+.8),(x-1.4,y-1),(x+.3,y-2),(x+2.1,y-.5),(x+2.3,y+1.7),(x-.3,y+2.7)],'#9dabaa',INK)
        p.line([(x-1.6,y+.1),(x-.2,y-1.3),(x+1.1,y-.6)],'#e3e1c8',.8)
    p.oval(ex-1.7,ey-1.2,3.1,3.3,mix(skin,'744852',.38))
    p.oval(ex-1.5,ey-1.1,2,2,skin)
    p.line([(ex-1.6,ey-1.4),(ex+.9,ey-1.1)],trim,.65)


def head(p, form, hat, skin, hair, coat, trim, side, back, blink, beard, monster):
    shadow=mix(skin,'80505b',.45); highlight=mix(skin,'ffe3b6',.53)
    hairdeep=mix(hair,'282330',.48); hairlit=mix(hair,'edbb88',.47)
    # Hat coordinates are a separate design grid, enabling straw brims and veils
    # to keep their individual silhouettes above the smaller, rounder face.
    if form=='headless':
        p.oval(-3,-1,6,2,'#8ad2cf');return
    if monster and form in ('scout','archer','mohawk','stripes','mask','crown','raider','captain'):
        p.shape('-4,-5 -10,-7 -8,-2 -5,0 4,-1 8,-4 9,-7 4,-5',skin,INK)
    if back:
        p.shape('-6,-7 -4,-10 1,-11 5,-9 6.4,-6 6,0 3,2 -.8,3 -4,1.5 -6,-1',hairdeep,INK)
        p.shape('-5.6,-5 -3.5,-8 2,-9 4.8,-6 3.7,-3 1.1,.4 -2.4,1 -5.7,-1',hair)
        p.line('-4,-1.7 -2.5,0 -.2,.6',hairlit,.55)
    else:
        face=('-5,-7 -.8,-10 3.7,-8.6 5.6,-6 5.2,-1 2.8,1.2 .2,2.5 -3.8,1 -5,.1 -5.3,-1.8 -7,-2.5 -5.8,-4'
              if side else '-5.1,-7.9 -2,-10 2.5,-9.7 5.6,-7 6,-3.8 5.2,-1.2 2.6,1.2 .5,2.1 -1.8,1.9 -4.8,-.3 -6,-3.8')
        p.shape(face,shadow,INK)
        p.shape('-4.7,-7 -1.5,-8.8 2.6,-8 4,-5.1 3.2,-1.6 .2,.9 -2.2,.5 -4.5,-1.7 -5.1,-4.6',skin)
        p.shape('-4.1,-5.7 -.8,-6.4 1,-4.6 -.6,-3.3 -3.4,-3.4',highlight)
        if side:
            p.oval(3.2,-4.7,2.7,3.2,shadow)
            p.line('3.7,-3.8 4.6,-3.8 4,-2.7',highlight,.65)
        for eye in ([-4.3] if side else [-3.5,1.5]):
            ink='#39303d' if not monster else '#272f3b'
            p.line([(eye-.5,-4.5),(eye+.2,-4.9),(eye+1.35,-4.8)],hairdeep,.72)
            if blink:
                p.line([(eye-.3,-3.4),(eye+1.4,-3.3)],ink,.7)
            else:
                p.shape([(eye-.35,-3.6),(eye+.2,-4),(eye+1.55,-3.8),(eye+1.65,-2.8),(eye+.2,-2.7)],'#fff1cb')
                p.oval(eye+.12,-3.95,1.1,1.4,ink)
        nose=-4.8 if side else -.25
        p.line([(nose,-2.7),(nose-.5,-1.9),(nose+.4,-1.65)],shadow,.65)
        p.line([(-3 if side else -1,-.2),(-1.8 if side else .35,.1),(-.9 if side else 1,-.15)],'#995e61',.65)
        if beard:
            p.shape('-5.1,-2.6 -3.6,-.9 -1.4,-1.3 .2,-.8 1.8,-1.1 3,-.9 4.6,-2.3 4.3,.5 2.1,2.5 -.1,4.1 -3.3,2.5 -4.8,.5',hair, hairdeep)
            p.line('-3.6,.4 -2,1.7 -.7,2.3',hairlit,.85)
            p.line('1,-.1 2,-.6 3,-.7',hairlit,.7)
    outline,material=hat
    material={'hair':hair,'coat':coat,'gold':trim,'cream':'dacdb4','metal':'8b9ba0'}[material]
    hp=p.at(-24*.60,-9.2,.60,.60)
    hp.shape(outline,rgb(material),INK)
    xs,ys=zip(*outline); xmin,xmax=min(xs),max(xs); ymin,ymax=min(ys),max(ys)
    # Model individual fabric and hair masses inside the actual hat outline.
    # Local clipping keeps deep witch crowns, helmets and hair curls distinct.
    hatlayer=Image.new('RGBA',p.image.size)
    facets=Pen(hatlayer,hp.x,hp.y,hp.sx,hp.sy)
    middle=(xmin+xmax)/2
    facets.shape([(xmin-1,ymax),(xmin,ymin),(middle+3,ymin-1),(middle-1,ymin+4),(middle-6,ymax-3)],mix(material,'fff0c4',.31))
    facets.shape([(middle+2,ymin),(xmax+1,ymin-1),(xmax+1,ymax+1),(middle+4,ymax),(middle+7,ymin+6)],mix(material,'373144',.42))
    facets.line([(xmin+3,ymax-4),(middle-4,ymin+3),(middle+1,ymin+2)],mix(material,'fff1c4',.60),1.2)
    mask=Image.new('L',p.image.size); ImageDraw.Draw(mask).polygon(hp.coords(outline),fill=255)
    from PIL import ImageChops
    hatlayer.putalpha(ImageChops.multiply(hatlayer.getchannel('A'),mask))
    p.image.alpha_composite(hatlayer)
    hp.line([*outline,outline[0]],INK,1)
    if hat[1]=='hair':
        hp.line('15,5 19,1 23,0 20,3 18,5',hairlit,.95)
        hp.line('26,2 29,3 31,5',hairdeep,.95)
    if form in ('turban','wrapped','stripes','kerchief','bandana'):
        hp.line('13,5 18,3 28,2 32,3',mix(trim,'fff2c7',.24),1.5)
        hp.line('17,6 22,5 31,4',mix(material,'323341',.49),1)
    if form in ('straw','widehat','shortcap','flatcap','hooded_cap','feather','sharpshooter','fisherman'):
        hp.line('15,5 21,6 28,6 32,5',mix(material,'625045',.62),2.05)
        hp.line('14,8 24,9 32,8',mix(material,'ffdda2',.68),.85)
    if hat[1]=='metal':
        hp.line('18,3 23,0 27,0', '#dce5d8',1.5)
        hp.line('14,7 21,6 30,6 33,7',trim,1.5)
    if form in ('elder','broad','curls'):
        hp.line('14,6 16,3 18,2',mix(hair,'fff0d5',.65),1)
    if form in ('witch','hood','archer','veil','shawl','habit','wisp','mantle'):
        hp.line('14,6 19,2 23,1',mix(material,'f2ccad',.64),1.1)
    if form in ('circlet','crown','regal','plume','crested','highbun'):
        hp.line('17,5 24,6 30,5',trim,1.3)
        hp.oval(22,4,2.5,2,'#f9e4a3')
    if form=='goggles' and not back:
        for x in (17,24):
            hp.oval(x,4,5,4,INK);hp.oval(x+.7,4.5,3.2,2.4,'#a1d8c5')
    if form in ('tusk','skull','skullcrown') and not back:
        p.shape('-4,-.1 -4.7,-2.5 -2.5,.2','#f8e3c2')
        p.shape('2,.4 4,-2.3 3,.8','#f8e3c2')


def prop(p, key, trim, coat):
    """Handheld objects are constructed at the grip (0, 0)."""
    wood='#8f644e'; edge='#483941'; steel='#afc4c4'; pale='#f4dfaf'; leaf='#709466'
    if key in ('cane','staff','rod','fork','pick','chisel','club','hammer','axe','maul','blade','sword','dagger','slingshot'):
        tall=key in ('cane','staff','rod','fork')
        tip=-14 if tall else -8 if key in ('dagger','slingshot','chisel') else -12
        p.line([(-1.6,7 if tall else 3),(0,0),(3,tip)],edge,2.2)
        p.line([(-1.7,6 if tall else 2),(0,0),(2.8,tip)],'#cfaa7e',.75)
        if key=='rod':
            p.line([(2.8,tip),(5.5,tip-3),(7,tip-4),(7.2,0)],'#d6cfac',.38)
        elif key=='fork':
            p.line([(1,tip+2),(4.7,tip+3)],steel,1.3)
            for x in (1,3,4.7):p.line([(x,tip+2),(x+1,tip-2)],steel,.8)
        elif key in ('blade','sword','dagger','chisel'):
            p.shape([(0,-2),(1.5,-3),(4.5,tip-3),(4.4,tip),(1.5,-1)],steel,edge)
            p.line([(1.2,-2.2),(4.2,tip-2)],'#e5ecdb',.7)
            if key!='chisel':p.line('-2,-2.7 3,-1.3',trim,1.65)
        elif key in ('hammer','maul','axe','pick','club'):
            if key=='axe':
                p.shape([(2,tip-1),(4,tip),(6.5,tip-1.5),(6,tip+4),(4,tip+5),(1.4,tip+3)],steel,edge)
            elif key=='pick':
                p.shape([(-2.3,tip+2),(0,tip-.6),(3,tip-1.5),(6,tip-.8),(8,tip+2),(4,tip+.5),(1,tip+.8)],steel,edge)
            else:
                p.shape([(-.6,tip),(1,tip-2),(5.8,tip-1.8),(6.6,tip+.2),(5.7,tip+2),(0,tip+2)],wood if key=='club' else '#748088',edge)
                p.line([(0,tip),(1.3,tip-1.3),(4.9,tip-1.3)],pale)
        elif key in ('cane','staff','slingshot'):
            if key=='cane':p.line([(2,tip+1.5),(2.5,tip),(4,tip-.6),(5,tip+.6)],pale,1.5)
            elif key=='slingshot':p.line([(1,tip-1),(2.7,tip+3),(5,tip-1)],wood,1.8)
            else:p.oval(1.2,tip-2.3,3.5,3.5,trim);p.oval(1.7,tip-1.8,1.4,1.2,pale)
    elif key in ('bow','horseshoe','rope','keys','tools','loom'):
        if key=='bow':
            p.line('-2,-9 1,-7 2.6,-3 2.5,2 1,5 -2,8',wood,2)
            p.line('-2,-9 -2,8','#e4dbb5',.55)
        else:
            for dx in (-1,.6):
                p.line([(dx-2.7,-3),(dx-3,-1),(dx-2.6,2),(dx-.4,3.3),(dx+1.8,2.1),(dx+2.3,-1)],edge,1.6)
                p.line([(dx-2.7,-3),(dx-2.5,1.4),(dx-.4,2.8),(dx+1.4,1.7)],trim,.85)
    elif key in ('map','folio','tablet','scroll'):
        p.shape('-3,-4 2.7,-5 3.7,1.6 -2.4,3',pale if key!='folio' else coat,edge)
        p.line('-1.8,-2 1.6,-2.8 2,-2',wood,.65)
        p.line('-1.6,-.4 1.5,-1.3',wood,.57)
    elif key in ('flowers','herbs'):
        for x,y in ((-2.7,-3.8),(-.5,-5.7),(2.1,-4.8),(3.3,-2.2)):
            p.line([(0,2),(x,y)],leaf,.85)
            p.oval(x-1.1,y-1,2.4,2.1,trim if key=='flowers' else '#91b974')
            p.oval(x-.55,y-.65,.95,.75,pale)
    elif key in ('basket','sack','pouch','satchel','bread','relic','apple','jar','vial','lantern'):
        if key in ('vial','jar','relic','lantern'):
            p.shape('-1,-4 1.2,-4 1.2,-2.6 2.9,-1.2 3,1.9 1.4,3.2 -1.6,3 -2.9,1.4 -2.8,-1 -1,-2.6',trim,edge)
            p.line('-2,1 -2,-.8 -1,-1.8','#eff4cd',.95)
            p.line('-1.4,-4.1 1.5,-4.1',wood,1.3)
        else:
            p.oval(-3.9,-2.7,7.8,5.8,edge)
            p.oval(-3.1,-2.6,6.5,4.8,'#cba46d' if key!='apple' else '#ce785d')
            p.line('-2.8,-.3 -1.6,-1.4 .5,-1.8',pale,.85)
            if key in ('basket','pouch','satchel'):
                p.line('-3.3,-1 -2.6,-4 -.5,-5 1.1,-4.4 2.7,-1.2',wood,.95)
                p.line('-3,.4 2.6,-.4',wood,.65)
    elif key=='shield':
        p.shape('-4,-4 -1,-5 2.5,-4.5 4,-3.4 3.3,1.2 .5,4.8 -2.8,2.6 -4,.5',coat,edge)
        p.line('-3.2,-3.4 -1,-4.1 2,-3.8 3.2,-3',pale,.8)
        p.shape('-.4,-2 1,.2 -.3,2.5 -1.6,.2',trim)
    elif key in ('lute','spool','ladle','plane'):
        p.oval(-3,-.5,5.7,4.5,edge);p.oval(-2.5,-.4,4.6,3.5,'#d4a56b')
        p.line('-.3,1 3.8,-5.7',wood,1.65)
        p.line('-1.3,1.4 3.5,-5.3',pale,.6)


def trade_details(p, tool, coat, trim, identity, side, back, frame):
    """Pattern pieces follow the shoulders and bend with the waist and skirt."""
    binding=mix(trim,'e5d9b0',.38)
    suede=mix(coat,'9d684d',.61)
    shadow=mix(coat,'38353b',.56)
    x=-.8 if side else 0
    t=p.at(x,0)
    if back:
        t.line('-3,-1 -2,1 -2.7,4.3 -3.2,6',shadow,.6)
        t.line('1.4,-.5 2.3,2.1 2.1,5.5',mix(coat,'d5bd95',.4),.55)
    elif tool in ('hammer','maul','chisel','plane','pick','tools','ladle','bread','jar'):
        # Work bib; riveted leather for heat and tools, linen for kitchen trades.
        fabric=suede if tool not in ('ladle','bread','jar') else mix(trim,'d4c5a3',.65)
        t.shape('-2.8,-.8 -1.8,-1 .7,.15 2.7,-.65 3.15,4.9 2.5,6.9 4.25,12.1 2.2,13.5 -3.65,12.6 -2.9,7 -3.5,4.4',fabric,shadow)
        t.line('-2.45,.15 -2.4,3.1 -2,5.4',binding,.6)
        t.line('-2,8.1 .8,8.5 2.7,8 -2.1,8.1 -1.9,10.4 .3,11.2 2.4,10.4 2.65,8.1',shadow,.62)
        for x in (-2.2,2):t.oval(x,-.25,.75,.75,'#ead19a')
    elif tool in ('map','tablet','folio','scroll','satchel','rope','rod','fork','pouch','sack','basket'):
        t.line('-3.9,-1.3 -1.4,1.5 3.9,6.3',shadow,2.1)
        t.line('-3.8,-1.5 -1.2,1.3 4,6.1',suede,1.25)
        t.shape('2.9,6.2 5.5,6.1 6.5,7.4 6.4,10.5 3.65,11.4 2.45,10.4',suede,shadow)
        t.line('2.8,7.1 4.5,8.25 6,7.5',binding,.73)
        t.oval(4.4,8.05,.8,.75,binding)
        if tool in ('map','folio','scroll'):
            t.line('-3.8,7.9 -3.55,10.6',binding,1)
            t.line('-3.5,7.8 -3.6,7.1',shadow,.65)
    elif tool in ('flowers','herbs','spool','loom') or identity=='elder':
        t.shape('-4.8,-1.2 -2.6,-2.35 .3,-1.45 3.7,-2 5.45,-.25 3.9,2.1 .45,4 -3.9,2.4',mix(coat,'c2a188',.27),shadow)
        t.line('-4.5,.65 -2.6,1.9 .3,3.05 3.7,1.7 4.7,.45',binding,.7)
        for x,y in ((-2.7,1),(-1,1.9),(1.35,2),(3,.95)):
            t.line([(x-.5,y-.5),(x,y+.3),(x+.7,y-.25)],trim,.53)
        if identity=='elder':
            t.line('-.45,2.7 -.3,6 .6,7.4',binding,.65)
            t.oval(-.15,6.45,1.4,1.65,'#c89a67')
        else:
            t.oval(-2.9,1.3,1.25,1.25,'#e2ba9a')
    elif tool in ('shield','sword','blade','dagger','bow'):
        for x in (-3,1.1):
            t.shape([(x,7.9),(x+2.25,7.6),(x+2.55,10.4),(x+.9,11.65),(x-.35,10.5)],mix(coat,'adbbb1',.52),shadow)
            t.line([(x+.3,8.4),(x+1.85,8.1)],binding,.55)
    else:
        t.line('-3.75,-1 -.8,.7 2.5,-.7 3.45,-1.2',binding,.65)
        for y in (2,3.8,5.6):t.oval(.3,y,.75,.75,binding)
    if identity=='adventurer':
        t.shape('-5.6,-1.1 -3.6,-1.75 -2.1,.25 -3.2,3.1 -5.55,3.7 -6.25,2.6',mix(coat,'b7a37a',.36),shadow)
        t.line('-5.4,2.9 -3.6,2.25 -2.8,.8',binding,.65)
    for k in range(3):
        t.line([(-4.6+k*.9,10.85+k*.22),(-4.1+k*.9,11.15+k*.22)],binding,.38)

def actor_card(actor, direction, col, hats, monsters, resident=None, wardrobe=None, master=False):
    _,form,tool,skin,hair,coat,trim,person=actor
    ink=INK; skin='#'+skin; hair='#'+hair; coat='#'+coat; trim='#'+trim
    side=direction in (1,2); back=direction==3
    image=Image.new('RGBA',(48*SCALE,52*SCALE)); p=Pen(image)
    stride=(-1,.15,1,-.15)[col-2] if 2<=col<=5 else 0
    phase=(-.55,-.2,.5,.2)[col-2] if 2<=col<=5 else 0
    working=col==7; gesture=col==6; young=form in ('pigtail','shortcap') and resident is None
    heavy=form in ('broad','iron','geode','tusk','furry','flame','shards','dragon','obsidian','crown')
    helmet=hats[form][1]=='metal'
    style,shape,cut=wardrobe or (
        'armor' if helmet else 'apron' if form in ('broad','chef','straw','kerchief')
        else 'robe' if form in ('elder','witch','shawl','habit','veil','wisp','wrapped','regal')
        else 'skirt' if person==2 or form=='braids' else 'cape' if form in ('hood','feather','archer') else 'vest',3,0)
    height=(resident[0] if resident else 0)*.75+(4.3 if young else 0)
    chest=23.5+height+(.8 if col in (1,3,5) else -.4 if col in (4,6) else 0)
    if form=='elder':chest+=1.2
    width=5.8+(.9 if heavy else 0)+(shape%3-1)*.45+(cut-1)*.18
    center=23.5+phase+(1.15 if working else -.6 if gesture else 0)
    torso=p.at(center,chest)
    if style in ('robe','cape','coat') or form in ('crested','dragon','shards','wisp'):
        tail=torso.at(0,0)
        tail.shape([(-4,-1.5),(4,-1.8),(7,1),(7.5,8),(9+stride*1.4,16+cut),(4.5,15),(1,16.4),(-4,15),(-8.4+stride,16),(-7.1,12),(-6.2,2)],mix(coat,'32313f',.56),ink)
        tail.line([(-6.3,4),(-6.8,10),(-7.4+stride,14.8)],mix(coat,'ffdaa8',.36),.82)
        tail.line([(4.9,14.7),(7.9+stride,15.9+cut)],trim,.7)
    calf=mix(coat,'34333d',.67)
    leg_top=chest+8
    for sign in (1,-1):
        step=stride*sign
        foot=48.45-max(0,step)*2.85+(.35 if sign==-1 else -.45)
        x=center+sign*(2.8 if side else 3.45)+(step*3.25 if side else step*.70)
        p.shape([(center+sign*2.35-1.8,leg_top),(center+sign*2.35+2.2,leg_top),(x+1.8,foot-5),(x-1.5,foot-5)],calf,ink)
        boot(p.at(x,foot,1 if side or sign==-1 else -1),side,sign==-1,calf,hair,style=='armor')
    cloth(torso,style,coat,trim,hair,width,side,back,stride)
    if wardrobe and cut==1:
        torso.line([(-width+1,.5),(-3.5,2.1),(-1.2,2.25)],trim,.7)
        torso.oval(-1.9,1.4,1.8,1.8,'#e5c584')
    elif wardrobe and cut==2:
        torso.shape([(-width+.55,-1.3),(-width-1,1.2),(-width-1.45,3.4),(-width+1.75,2.6),(-width+2.35,.1)],mix(coat,'dcc3a0',.27),ink)
    if form not in monsters:
        trade_details(torso,tool,coat,trim,actor[0],side,back,col)
    hands={}
    for sign in (-1,1):
        sx=sign*width*(.78 if side else .94)
        dx=sign*(width+1.25)+sign*stride*(2.2 if side else .55)
        dy=7.9+sign*stride*1.3
        if sign==1 and (gesture or working):
            dx+=2.3 if gesture else -.9
            dy-=5.3 if gesture else 2.4
        if sign==-1 and working:
            dx-=.7;dy-=3.5
        if working and tool in ('hammer','pick','plane','chisel') and sign==1:
            dx+=1.9;dy-=4.1
        elif working and tool in ('map','folio','scroll','tablet','herbs','flowers'):
            dx-=sign*2.5;dy-=2.4
        elif gesture and tool=='cane' and sign==-1:
            dx-=1.25;dy-=3.8
        sleeve(torso,(sx,.6),(dx,dy),coat,skin,trim,style=='armor')
        hands[sign]=(dx,dy)
    if form in ('witch','braids','veil','habit','wisp','curls','highbun','shawl','pigtail'):
        for sign in (-1,1):
            h=torso.at(0,0)
            h.shape([(sign*4.1,-9),(sign*6.1,-8),(sign*6.8,-4),(sign*(6.4+phase),.4),(sign*(5.5+phase),2),(sign*4.8,-.3),(sign*5,-5)],hair,mix(hair,'28232d',.55))
            if form in ('pigtail','braids'):h.line([(sign*5.1,.1),(sign*6.1,.35)],trim,1)
    beard=form in ('elder','broad','straw','flatcap','widehat','wrapped','furhat','hooded_cap')
    # Head follows pelvis with a small delay. In profile the visible nose faces left.
    hs=.91 if young else 1.04 if heavy else .98
    head(torso.at(-1.65 if side else -.5 if form=='elder' else 0,-3.5,hs,hs),form,hats[form],skin,hair,coat,trim,side,back,col==1,beard,form in monsters)
    if tool:
        hx,hy=hands[1]
        if not back or tool in ('shield','fork','rod','bow','axe','blade','sword','map','sack','maul','staff'):
            prop(torso.at(hx+.4,hy+.3),tool,trim,coat)
    if direction==2:image=image.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    return image if master else finish(image,(48,52))
