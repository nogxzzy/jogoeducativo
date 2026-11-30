"""Original Chronos landscape sprites. One pixel here maps to one Canvas unit."""
from pathlib import Path
from random import Random
from PIL import Image, ImageDraw

ATLAS = Image.new('RGBA', (768, 440))
CELLS = {
    'oak': (0,0,128,128), 'goldOak': (128,0,128,128),
    'pine': (256,0,84,128), 'bluePine': (340,0,84,128),
    'iceCliff': (424,0,172,112), 'mossCliff': (596,0,172,112),
    'icePond': (0,128,166,86), 'arch': (166,128,86,82),
    'lily': (252,128,32,24), 'iris': (284,128,34,32),
    'flowers': (318,128,46,32), 'fern': (364,128,34,33),
    'mushroom': (398,128,36,30), 'iceGem': (434,128,50,45),
    'amethyst': (484,128,48,37), 'reeds': (532,128,36,30),
    'cargo': (568,128,70,43), 'garden': (638,128,74,42),
    'pergola': (0,228,110,82), 'scarecrow': (110,228,40,49),
    'apple': (150,228,64,73), 'well': (214,228,66,53),
    'butterfly': (280,228,48,14), 'fish': (328,228,48,12),
    'crops': (376,228,224,72), 'jugs': (600,228,56,32),
    'duskOak': (0,312,128,128), 'mireOak': (128,312,128,128)
}


def put(name, paint):
    x,y,w,h = CELLS[name]
    image=Image.new('RGBA',(w,h))
    paint(ImageDraw.Draw(image), w, h)
    ATLAS.paste(image,(x,y))


def oak(d,w,h,theme):
    p=['#143d41','#1d5a4d','#287955','#3a9a59','#67b963','#9cce70','#c5e28b']
    if theme=='gold': p=['#433454','#71465d','#9a6460','#bd8058','#df9f57','#efbe63','#ffe292']
    if theme=='dusk': p=['#252943','#333958','#4c4e72','#62638d','#8378a4','#9d90b5','#beb6d2']
    if theme=='mire': p=['#244249','#2d5558','#347166','#4b8c75','#74a376','#a2b179','#d2cc89']
    d.ellipse((10,102,121,121),fill='#102f3b80')
    d.polygon([(37,113),(54,87),(54,51),(43,36),(60,51),(69,43),(77,34),(71,58),(76,94),(92,115),(74,110),(64,120),(54,108),(47,115)],fill='#302b3b')
    d.polygon([(50,107),(58,85),(58,55),(67,64),(79,99),(84,109),(70,102),(64,113),(59,103)],fill='#895c4d')
    d.line([(60,63),(62,85),(57,101),(50,107)], fill='#c2865c',width=2)
    d.line([(63,75),(68,97),(79,108)], fill='#5c4147',width=4)
    rng=Random(821 if theme=='gold' else 575)
    crowns=[(18,54,17,15),(32,34,23,21),(48,27,23,19),(67,27,25,22),
            (89,32,22,20),(104,50,20,18),(89,65,24,19),(63,61,27,22),(42,64,25,19),(22,67,16,13)]
    for i,(x,y,rx,ry) in enumerate(crowns):
        points=[]
        for a,b in [(-1,0),(-.86,-.48),(-.53,-.85),(0,-1),(.49,-.9),(.87,-.48),(1,0),(.76,.66),(.38,1),(-.25,.98),(-.81,.59)]:
            points.append((round(x+a*rx+rng.randint(-2,2)),round(y+b*ry+rng.randint(-2,2))))
        d.polygon(points,fill=p[0])
        d.ellipse((x-rx+2,y-ry+2,x+rx-2,y+ry-4),fill=p[1])
        d.polygon([(x-rx+3,y+2),(x-rx//2,y-ry+4),(x+7,y-ry+3),(x+rx-3,y-3),(x+rx//2,y+ry//3),(x+1,y+ry//2),(x-rx//2,y+ry//3)],fill=p[2+i%2])
        for k in range(25):
            xx=x+rng.randint(-rx+4,rx-4); yy=y+rng.randint(-ry+3,ry-4)
            if ((xx-x)/rx)**2+((yy-y)/ry)**2>.74: continue
            color=p[4+(k%3 if yy<y and xx<x+7 else k%2)]
            d.rectangle((xx,yy,xx+rng.randrange(1,5),yy+rng.randrange(1,3)),fill=color)
            if k%5==0: d.point((xx-1,yy+2),fill=p[0])
    for i in range(11):
        x=rng.randrange(47,79); y=rng.randrange(91,110)
        d.rectangle((x,y,x+rng.randrange(2,7),y+1), fill=p[2 if i%3 else 4])


def pine(d,w,h,blue):
    shadow='#272745' if blue else '#233953'
    mid='#525681' if blue else '#356281'
    lit='#8d9bc0' if blue else '#73aeae'
    frost='#d8f9fc' if blue else '#ecfff4'
    d.ellipse((5,104,80,121),fill='#30386465')
    d.rectangle((37,79,45,113),fill='#564654')
    d.rectangle((38,93,40,110),fill='#9e716c')
    rng=Random(38+blue)
    for y,span,drop in [(73,38,26),(52,34,29),(33,27,30),(19,19,25),(4,12,21)]:
        cx=40+(y%3)-1
        d.polygon([(cx,y-2),(cx+span//2,y+drop//2),(cx+span,y+drop),(cx+span//2,y+drop+5),(cx,y+drop+1),(cx-span//2,y+drop+7),(cx-span,y+drop)],fill=shadow)
        d.polygon([(cx,y),(cx+span-3,y+drop-2),(cx+span//2,y+drop),(cx,y+drop-4),(cx-span+5,y+drop+2)],fill=mid)
        d.polygon([(cx,y),(cx+span//2,y+drop//2),(cx+span-9,y+drop-4),(cx+1,y+drop-8),(cx-span//2,y+drop-1),(cx-span+6,y+drop)],fill=lit)
        d.polygon([(cx,y),(cx+7,y+drop//2),(cx+span//3,y+drop//2+3),(cx+2,y+drop-10),(cx-5,y+drop-9),(cx-span+6,y+drop)],fill=frost)
        for _ in range(14):
            xx=cx+rng.randrange(-span+2,span-1); yy=y+drop+rng.randrange(-8,3)
            d.line((xx,yy,xx+2,yy), fill=lit if xx>cx else frost)


def cliff(d,w,h,ice):
    top,light,side,deep,fracture,tip=('#8ba5d6','#e3fbf5','#576598','#33375c','#7d8abc','#9fdff0') if ice else ('#367553','#8eab63','#4a645d','#253e43','#6d8572','#bdd682')
    outline=[(1,48),(14,31),(22,28),(28,10),(57,13),(72,2),(99,13),(118,11),(132,23),(150,20),(170,37),(170,72),(161,89),(147,90),(143,103),(111,106),(96,100),(76,106),(48,94),(33,97),(11,83)]
    d.polygon(outline,fill=deep)
    rim=[(4,46),(14,34),(26,28),(33,13),(57,16),(73,6),(98,16),(120,15),(135,27),(150,26),(166,38),(159,50),(139,55),(122,50),(107,63),(83,60),(62,69),(39,59),(29,62),(11,52)]
    d.polygon(rim,fill=top)
    d.line(rim[:-1],fill=side,width=2)
    d.polygon([(11,45),(32,26),(35,16),(56,19),(75,10),(101,19),(118,19),(132,31),(146,28),(159,39),(143,40),(132,36),(122,43),(101,47),(81,42),(65,48),(51,45),(37,51),(22,49)],fill=light)
    for i,(x,y) in enumerate(rim[11:-1]):
        length=14+(i*11)%16
        d.polygon([(x,y),(x+8,y-6),(x+6,y+length),(x+2,y+length+8),(x-5,y+length+4)],fill=side if i%3 else fracture)
        d.line((x+2,y+1,x+1,y+length),fill=tip,width=1 if ice else 2)
        d.line((x+8,y+1,x+5,y+length+3),fill=deep,width=2)
    rng=Random(11)
    for i in range(64):
        x=rng.randint(20,150); y=rng.randint(22,55)
        if d._image.getpixel((x,y))[3] and d._image.getpixel((x,y))!=d._image.getpixel((x,103)):
            d.line((x,y,x+rng.randrange(1,6),y),fill=tip if i%3 else top)
    if ice:
        for x,y,n in [(26,57,16),(36,62,12),(62,67,17),(90,61,19),(113,57,16),(140,55,14),(155,50,14)]:
            d.polygon([(x,y),(x+6,y),(x+4,y+n),(x+2,y+n+4)],fill=tip)
            d.line((x+2,y+1,x+2,y+n),fill=light)


def pond(d,w,h):
    rim=[(3,37),(17,19),(38,16),(55,6),(81,10),(98,4),(130,17),(154,20),(163,38),(155,56),(135,75),(112,73),(99,81),(73,76),(51,84),(30,67),(11,62)]
    d.polygon(rim,fill='#6885ac')
    d.polygon([(x, int((y-43)*.88+42)) for x,y in rim],fill='#a3dfe3')
    d.polygon([(28,33),(51,27),(62,16),(90,20),(102,14),(130,27),(146,26),(154,43),(134,60),(102,63),(92,71),(74,63),(63,65),(48,55),(25,55)],fill='#4385ab')
    d.polygon([(62,41),(88,25),(105,31),(124,29),(131,44),(110,52),(100,59),(82,48),(59,52)],fill='#295b8b')
    for x,y in [(13,35),(31,29),(40,55),(58,30),(94,64),(124,43),(132,62),(148,33)]:
        d.line([(x,y),(x+6,y+5),(x+16,y+4),(x+19,y+8)],fill='#d3f6ef',width=1)


def gem_set(d,w,h,ice):
    dark,edge,mid,lit,white=('#454672','#475e9c','#54a4c5','#85e8e5','#e0fffa') if ice else ('#43334e','#674088','#a263bc','#dd90db','#ffd6f6')
    d.ellipse((1,h-9,w-2,h-2),fill='#25294387')
    for i,(x,y,b) in enumerate([(12,h-6,13),(25,h-5,23),(34,h-6,14),(41,h-8,9)]):
        d.polygon([(x-b//3,y),(x-b//4,y-b+6),(x+2,y-b),(x+7,y-b+6),(x+5,y)],fill=dark)
        d.polygon([(x-b//3+2,y-2),(x-b//4+1,y-b+7),(x+2,y-b+1),(x+1,y-2)],fill=mid)
        d.polygon([(x+1,y-2),(x+2,y-b+1),(x+6,y-b+7),(x+4,y-2)],fill=edge)
        d.line((x+1,y-b+5,x,y-4),fill=lit)
        d.line((x+1,y-b+6,x+2,y-b+3),fill=white)
        d.line((x-3,y-b+11,x+1,y-b+8),fill=white)


def arch(d,w,h):
    color=['#293e48','#46515e','#637b75','#9aa78b','#bcc5a1']
    d.ellipse((4,64,81,78),fill='#172f3a88')
    for i,(x,y,ww,hh) in enumerate([(9,13,17,57),(62,11,15,57),(18,11,50,12),(25,4,35,10),(13,67,18,8),(60,66,22,8)]):
        d.rectangle((x,y,x+ww,y+hh),fill=color[0])
        d.rectangle((x+1,y+2,x+ww-4,y+hh-2),fill=color[2])
        for yy in range(y+3,y+hh,7):
            d.line((x+1,yy,x+ww-3,yy),fill=color[3])
            d.line((x+3,yy+5,x+ww-2,yy+5),fill=color[1])
        d.line((x+1,y+4,x+1,y+hh-3),fill=color[4])
    d.ellipse((36,10,49,20),fill='#33555c')
    d.line([(40,17),(44,11),(47,16),(43,18),(40,17)],fill='#93e2d2')
    for x,y in [(16,12),(24,10),(64,10),(68,27),(21,35),(12,61)]:
        d.polygon([(x-4,y),(x+5,y-2),(x+8,y+3),(x+3,y+8),(x,y+5)],fill='#4c895f')


def vegetation(d,w,h,kind):
    rng=Random(len(kind)*71)
    d.ellipse((0,h-10,w-1,h-2),fill='#183e4770' if kind=='lily' else '#17364358')
    if kind=='lily':
        for x,y,r in [(10,15,9),(21,14,8),(18,19,7)]:
            d.ellipse((x-r,y-5,x+r,y+5),fill='#23635d')
            d.ellipse((x-r,y-5,x+r-1,y+3),fill='#55ae72')
            d.polygon([(x,y),(x+r,y-4),(x+r,y-1)],fill='#277d73')
            d.line((x-r+3,y-4,x,y-4), fill='#b0d68a')
        d.polygon([(12,13),(8,8),(14,8),(15,4),(18,7),(23,6),(22,10),(19,13)],fill='#a53e7a')
        d.polygon([(12,12),(11,8),(15,9),(16,6),(18,9),(21,8),(19,12)],fill='#f5a8c5')
        d.point((16,10),fill='#ffe296')
        return
    for i in range(12):
        x=rng.randint(5,w-6); y=rng.randint(6,h-8)
        end=x+rng.randint(-4,4)
        d.line((w//2+rng.randint(-9,9),h-5,end,y),fill='#225557',width=2)
        d.line((w//2+rng.randint(-4,4),h-6,end,y),fill=['#3f9962','#72b969','#99c977'][i%3])
        d.line((end,y+3,end+3,y+1),fill='#92c966')
        if kind in ('flowers','iris','garden') and i%3!=1:
            c=['#eea2c0','#f6c272','#98b4f6','#ed7392'][i%4]
            d.rectangle((end-2,y-1,end+2,y+1),fill=c)
            d.rectangle((end-1,y-2,end+1,y+2),fill=c)
            d.point((end,y),fill='#ffe4a5')
        elif kind=='reeds' and i%2==0:
            d.rectangle((end-1,y-2,end+1,y+3),fill='#876952')
    if kind=='mushroom':
        for x,y,s in [(10,h-9,7),(21,h-10,9),(28,h-7,5)]:
            d.rectangle((x-1,y-4,x+1,y+4),fill='#d4bbb3')
            d.ellipse((x-s,y-s-4,x+s,y),fill='#6e426e')
            d.ellipse((x-s+1,y-s-3,x+s-1,y-3),fill='#ce799f')
            d.line((x-3,y-s,x+3,y-s),fill='#ffc2ad')


def cargo(d,w,h,kind):
    rng=Random(167)
    d.ellipse((3,h-12,w-4,h-2),fill='#203b4280')
    if kind=='jugs':
        for x,y,c in [(12,25,'#76afad'),(24,27,'#cf8b65'),(39,25,'#edb675'),(46,27,'#74769d')]:
            d.ellipse((x-6,y-13,x+6,y),fill='#533b4a')
            d.ellipse((x-5,y-12,x+4,y-1),fill=c)
            d.rectangle((x-3,y-15,x+3,y-11),fill=c)
            d.rectangle((x-4,y-16,x+4,y-14),fill='#483d4b')
            d.line((x-3,y-9,x-3,y-5),fill='#f1d7ac')
        return
    for x,y,n in [(5,32,22),(36,38,23),(25,27,17)]:
        d.rectangle((x,y-n,x+n,y),fill='#483449')
        d.rectangle((x+1,y-n+1,x+n-2,y-2),fill='#aa765b')
        d.line((x+2,y-n+2,x+n-3,y-n+2),fill='#ecc083',width=2)
        d.line((x+3,y-4,x+n-4,y-n+3),fill='#745151',width=2)
        for _ in range(9):
            xx=rng.randint(x+3,x+n-5); yy=rng.randint(y-n+4,y-5)
            d.line((xx,yy,xx+2,yy),fill='#d29b6f')
    for i in range(6):
        d.arc((49-i,8+i,65+i,21+i),0,360,fill=['#56474c','#d6ae77'][i%2],width=1)
    d.line([(61,25),(62,31),(68,33),(68,39)],fill='#d6ae77',width=2)


def garden(d,w,h):
    d.polygon([(7,13),(22,4),(55,5),(69,18),(64,29),(59,36),(18,38),(6,28)],fill='#453c52')
    d.polygon([(7,12),(22,4),(54,5),(68,17),(62,28),(53,32),(18,33),(6,26)],fill='#9ca49a')
    d.polygon([(10,14),(23,7),(53,8),(64,17),(58,24),(51,28),(20,30),(9,24)],fill='#387b60')
    rng=Random(73)
    for i in range(43):
        x=rng.randint(15,56); y=rng.randint(8,27)
        if (x-37)**2/540 + (y-18)**2/101>1: continue
        d.line((x,y+4,x-1,y),fill='#78b56b',width=2)
        c=['#f6a0b2','#f9c178','#c077b7','#d3dfa0'][i%4]
        d.line((x-2,y,x+2,y),fill=c,width=2)
        d.point((x,y),fill='#fff2ad')
    d.line([(9,23),(17,30),(50,31),(60,25)],fill='#c9c8ae')


def pergola(d,w,h):
    for x in [8,98]:
        d.rectangle((x-2,19,x+3,76),fill='#553a49')
        d.rectangle((x-1,21,x+1,75),fill='#d09464')
        d.rectangle((x-4,73,x+5,78),fill='#55444d')
    d.rectangle((3,13,107,19),fill='#7f514f')
    d.line((4,13,106,13),fill='#efb77a',width=2)
    for x in range(5,107,13):
        d.rectangle((x,7,x+4,19),fill='#ae745d')
        d.line((x,7,x+4,7),fill='#efd18c')
    rng=Random(217)
    for i in range(48):
        x=rng.randrange(8,102); y=rng.randrange(4,21)
        d.ellipse((x-3,y-2,x+4,y+3),fill=['#23736a','#55a370','#9ec36a','#dc82a1'][i%4])
        d.point((x,y-1),fill='#f7cba3')
    for x in [13,93]:
        d.line([(x,22),(x+3,31),(x-2,38),(x,45)],fill='#7eb364',width=2)
        d.ellipse((x-2,32,x+5,37),fill='#e293a7')


def farm(d,w,h,kind):
    if kind=='scarecrow':
        d.ellipse((6,40,34,47),fill='#27464c66')
        d.rectangle((18,11,21,45),fill='#624751')
        d.polygon([(7,18),(16,16),(24,18),(33,23),(29,28),(23,24),(24,36),(12,34),(15,25),(8,29),(4,24)],fill='#523e58')
        d.polygon([(8,19),(17,18),(24,19),(31,25),(28,26),(22,23),(23,32),(14,32),(15,23),(8,27),(5,24)],fill='#bf6472')
        d.rectangle((17,11,23,21),fill='#b9855f')
        d.rectangle((18,12,23,18),fill='#efbd7b')
        d.polygon([(10,11),(16,8),(17,3),(27,5),(28,10),(33,12),(29,15),(9,14)],fill='#6d4f51')
        d.line((13,11,31,12),fill='#deb47a',width=2)
        return
    d.ellipse((7,58,59,70),fill='#24424b77')
    d.polygon([(24,68),(29,46),(26,26),(42,24),(38,47),(44,66),(34,62)],fill='#694b50')
    rng=Random(31)
    for x,y in [(14,35),(19,24),(31,17),(43,20),(49,31),(39,40),(25,42)]:
        d.ellipse((x-12,y-12,x+12,y+10),fill='#286151')
        d.ellipse((x-10,y-10,x+10,y+6),fill='#55a461')
        for i in range(9):
            xx=x+rng.randrange(-8,8); yy=y+rng.randrange(-7,4)
            d.rectangle((xx,yy,xx+3,yy+1),fill='#9bc36d' if i%3 else '#f4a66e')
        d.rectangle((x+2,y+3,x+5,y+6),fill='#dc6d72')


def well(d,w,h):
    d.ellipse((3,33,62,52),fill='#34425179')
    d.ellipse((3,20,62,49),fill='#544d6b')
    d.ellipse((1,14,64,45),fill='#d9bb92')
    d.ellipse((5,17,60,41),fill='#716a78')
    d.ellipse((8,18,57,38),fill='#257b94')
    d.ellipse((12,19,51,35),fill='#60c4bd')
    d.arc((10,20,56,39),0,165,fill='#a6e5c3',width=2)
    for x in (12,46):
        d.rectangle((x,5,x+4,26),fill='#724955')
        d.rectangle((x+1,6,x+2,22),fill='#d7a06d')
    d.polygon([(5,8),(13,0),(47,0),(56,9),(54,13),(7,13)],fill='#724859')
    d.line((9,9,54,9),fill='#e29870',width=2)
    d.line((30,12,30,26),fill='#4f4e63')
    d.rectangle((27,25,33,29),fill='#edcc83')


def small_frames(d,w,h,kind):
    for i in range(4):
        x=i*12
        if kind=='butterfly':
            wing=[5,4,2,4][i]
            d.line((x+5,5,x+5,9),fill='#59395c')
            d.polygon([(x+5,7),(x+5-wing,3),(x+5-wing,6),(x+3,10),(x+5,8)],fill='#d766a7')
            d.polygon([(x+5,7),(x+5+wing,3),(x+5+wing,6),(x+8,10),(x+6,8)],fill='#f6a0b6')
            d.point((x+6,5),fill='#ffe38f')
        else:
            d.polygon([(x+2,6),(x+6,4),(x+9,5),(x+10,6),(x+7,8),(x+4,8)],fill='#72d1c2bd')
            d.polygon([(x+1,5+i%2),(x+3,6),(x+1,8-i%2)],fill='#b9e6b3a9')
            d.point((x+8,6),fill='#377989')


def crops(d,w,h):
    produce=['#f5c574','#eac45f','#ef9b64','#dbc077','#efa85b','#eb7782','#ed8191']
    for index,fruit in enumerate(produce):
        for stage in range(3):
            x=index*32; y=stage*24
            for i in range(3):
                cx=x+6+i*9; cy=y+19+(i%2)*2
                size=6+stage*4-i
                d.line((cx,cy,cx-1,cy-size),fill='#225747',width=2)
                d.line((cx-1,cy-3,cx-4,cy-7),fill='#6da655',width=2)
                d.line((cx+1,cy-4,cx+4,cy-9),fill='#a7be67',width=2)
                if stage:
                    r=2+stage
                    d.ellipse((cx-r,cy-size-r+2,cx+r,cy-size+r-1),fill=fruit if stage==2 else '#98ae58')
                    if stage==2: d.point((cx-1,cy-size-1),fill='#ffdfa1')


groups = {
    'oak':lambda d,w,h:oak(d,w,h,'green'),'goldOak':lambda d,w,h:oak(d,w,h,'gold'),
    'duskOak':lambda d,w,h:oak(d,w,h,'dusk'),'mireOak':lambda d,w,h:oak(d,w,h,'mire'),
    'pine':lambda d,w,h:pine(d,w,h,False),'bluePine':lambda d,w,h:pine(d,w,h,True),
    'iceCliff':lambda d,w,h:cliff(d,w,h,True),'mossCliff':lambda d,w,h:cliff(d,w,h,False),
    'icePond':pond,'arch':arch,'iceGem':lambda d,w,h:gem_set(d,w,h,True),
    'amethyst':lambda d,w,h:gem_set(d,w,h,False),'garden':garden,'pergola':pergola,'well':well,
    'crops':crops
}
for name in ('lily','iris','flowers','fern','mushroom','reeds'):
    groups[name]=lambda d,w,h,name=name:vegetation(d,w,h,name)
for name in ('cargo','jugs'):
    groups[name]=lambda d,w,h,name=name:cargo(d,w,h,name)
for name in ('apple','scarecrow'):
    groups[name]=lambda d,w,h,name=name:farm(d,w,h,name)
for name in ('butterfly','fish'):
    groups[name]=lambda d,w,h,name=name:small_frames(d,w,h,name)
for name,paint in groups.items():
    put(name,paint)

if __name__=='__main__':
    path=Path(__file__).resolve().parent
    ATLAS.save(path/'world-atlas.png',optimize=True)
    import json
    (path/'world-atlas.json').write_text(json.dumps(CELLS,indent=2)+'\n')
