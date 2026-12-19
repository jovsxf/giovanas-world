from px import *
def arvore(rp,seed,w=58,h=70,trunk=WOOD,bias=0):
    r=random.Random(seed); im,d=new(w,h); cx=w//2
    d.polygon([(cx-4,h-24),(cx+4,h-24),(cx+5,h-4),(cx+9,h-1),(cx-9,h-1),(cx-5,h-4)],fill=(*trunk[2],255))
    d.line((cx-3,h-24,cx-4,h-3),fill=(*trunk[4],255)); d.line((cx-2,h-24,cx-2,h-2),fill=(*trunk[3],255)); d.line((cx+4,h-24,cx+5,h-2),fill=(*trunk[1],255),width=2)
    rect(d,cx-5,h-25,11,5,trunk[0])
    t=h-18; c=[(cx,t*.5,w*.36)]
    for a in range(0,360,40): c.append((cx+w*.30*math.cos(math.radians(a)),t*.52+t*.27*math.sin(math.radians(a)),w*.19))
    c.sort(key=lambda q:-q[1]); c=c[::-1]
    for _ in range(9): c.append((cx+r.uniform(-.26,.26)*w,t*.48+r.uniform(-.3,.3)*t,w*r.uniform(.10,.15)))
    cp=canopy(w,h-14,c,rp,seed,bias); im.paste(cp,(0,0),cp); return outline(im)
def araucaria(seed,w=58,h=86):
    """Araucaria: tronco alto e copa em taca, simbolo da serra."""
    im,d=new(w,h); cx=w//2
    rect(d,cx-3,24,6,h-25,WOOD[2]); rect(d,cx-3,24,2,h-25,WOOD[3]); rect(d,cx+2,24,1,h-25,WOOD[1]); rect(d,cx-5,h-3,10,2,WOOD[1])
    for y in range(34,h-4,6): rect(d,cx-3,y,6,1,WOOD[1])
    r=random.Random(seed)
    tiers=[(46,15,24),(33,20,26),(21,24,27)]
    for (y,sp,top) in tiers:
        for s in(-1,1): d.line((cx,y+5,cx+s*sp,y),fill=(*WOOD[2],255),width=2)
        c=[(cx+i*sp/3,y-abs(i)*1.5+r.uniform(-1,1),6.2) for i in range(-3,4)]
        cp=canopy(w,h,c,PINE,seed+y); im.paste(cp,(0,0),cp)
    c=[(cx+i*5,12+abs(i)*1.2,6.5) for i in(-3,-2,-1,0,1,2,3)]+[(cx,8,6)]
    cp=canopy(w,h,c,PINE,seed+77,.05); im.paste(cp,(0,0),cp); return outline(im)
def arbusto(rp,seed,w=26,h=20,fl=None):
    c=[(w*.5,h*.5,h*.44),(w*.25,h*.62,h*.33),(w*.75,h*.62,h*.33),(w*.45,h*.36,h*.28)]
    im=canopy(w,h,c,rp,seed); d=ImageDraw.Draw(im); r=random.Random(seed)
    if fl:
        for _ in range(w*h//34):
            x,y=r.randrange(2,w-3),r.randrange(2,h-4)
            if im.getpixel((x,y))[3]:
                rect(d,x-1,y,3,3,fl[2]); rect(d,x-1,y,2,2,fl[3]); d.point((x,y),fill=(*fl[4],255))
    return outline(im)
def flor(c,seed,alto=False):
    h=9 if alto else 7; im,d=new(7,h); rect(d,3,3,1,h-3,LEAF[1]); d.point((2,h-2),fill=(*LEAF[3],255)); d.point((4,h-3),fill=(*LEAF[2],255)); d.point((5,h-4),fill=(*LEAF[3],255))
    rect(d,2,0,3,1,c[4]); rect(d,1,1,5,2,c[3]); rect(d,2,3,3,1,c[2]); rect(d,3,1,1,1,IPE[4] if c is not IPE else TERRA[2]); return im
def poste():
    im,d=new(11,38); rect(d,5,10,2,27,METAL[1]); rect(d,5,10,1,27,METAL[3]); rect(d,3,35,6,3,METAL[1]); rect(d,3,35,6,1,METAL[3])
    d.polygon([(1,3),(10,3),(8,11),(3,11)],fill=(*IPE[4],255)); rect(d,4,4,2,5,IPE[5]); rect(d,0,2,11,1,METAL[1]); rect(d,2,0,7,2,METAL[2]); rect(d,3,11,5,1,METAL[1]); return outline(im)
def banco():
    im,d=new(30,17)
    for x in(2,26): rect(d,x,2,2,15,METAL[1])
    rect(d,0,1,30,3,WOOD[4]); rect(d,0,1,30,1,WOOD[5]); rect(d,0,5,30,3,WOOD[3]); rect(d,0,9,30,4,WOOD[4]); rect(d,0,9,30,1,WOOD[5]); rect(d,0,12,30,1,WOOD[1]); return outline(im)
def placa():
    """Placa de orientacao: cinco setas nas cores dos telhados."""
    im,d=new(34,44); rect(d,15,0,4,44,WOOD[3]); rect(d,15,0,1,44,WOOD[4]); rect(d,18,0,1,44,WOOD[1]); rect(d,14,0,6,2,WOOD[5])
    for i,(c,s) in enumerate(((TERRA,-1),(INDIGO,1),(MOSS,1),(PLUM,-1),(TEAL,1))):
        y=3+i*7; p=[(5,y),(29,y),(33,y+2.5),(29,y+5),(5,y+5)] if s>0 else [(29,y),(5,y),(1,y+2.5),(5,y+5),(29,y+5)]
        d.polygon(p,fill=(*c[3],255)); d.line((6,y,28,y),fill=(*c[4],255)); d.line((6,y+5,28,y+5),fill=(*c[1],255)); rect(d,11,y+2,12,1,c[5])
    return outline(im)
def fonte():
    im,d=new(66,62)
    d.ellipse((0,22,65,61),fill=(*STONE[1],255)); d.ellipse((0,18,65,56),fill=(*STONE[3],255)); d.ellipse((1,18,64,54),fill=(*STONE[4],255))
    for a in range(0,360,15):
        x=32.5+30.5*math.cos(math.radians(a)); y=36+17*math.sin(math.radians(a)); x2=32.5+25*math.cos(math.radians(a)); y2=36+13*math.sin(math.radians(a)); d.line((x,y,x2,y2),fill=(*STONE[2],255))
    for x in range(6,64,9):
        yy=37+19*math.sqrt(max(0,1-((x-32.5)/32.5)**2)); d.line((x,yy-1,x,yy+5),fill=(*STONE[0],255))
    d.ellipse((6,22,59,50),fill=(*STONE[1],255)); d.ellipse((7,24,58,50),fill=(*WATER[2],255)); d.ellipse((9,29,56,50),fill=(*WATER[3],255))
    for x,y,w in((14,32,8),(42,34,9),(20,44,9),(36,46,8),(11,39,5),(48,41,5)): rect(d,x,y,w,1,WATER[5])
    d.ellipse((23,34,42,42),outline=(*WATER[5],255))
    rect(d,29,16,8,22,STONE[3]); rect(d,29,16,2,22,STONE[5]); rect(d,35,16,2,22,STONE[1])
    d.ellipse((18,11,47,21),fill=(*STONE[1],255)); d.ellipse((18,9,47,18),fill=(*STONE[4],255)); d.ellipse((21,10,44,16),fill=(*WATER[3],255))
    rect(d,31,4,4,9,STONE[4]); rect(d,34,4,1,9,STONE[1])
    for s in(-1,1):
        for i in range(12): d.point((round(32.5+s*(1+i*.8)),round(3-2.2*math.sin(i/11*math.pi)+i*.7)),fill=(*WATER[5],255))
        for y in range(17,36,1):
            if y%5: d.point((round(32.5+s*(13+(y-17)*.12)),y),fill=(*WATER[5 if y%3 else 4],255))
    rect(d,32,0,2,4,WATER[5]); return outline(im)
def cerca(n=1):
    im,d=new(16*n,15)
    rect(d,0,4,16*n,2,WALLW[4]); rect(d,0,6,16*n,1,WALLW[1]); rect(d,0,9,16*n,2,WALLW[4]); rect(d,0,11,16*n,1,WALLW[1])
    for x in range(1,16*n,5): rect(d,x,1,3,14,WALLW[4]); rect(d,x+2,1,1,14,WALLW[1]); d.point((x+1,0),fill=(*WALLW[5],255))
    return outline(im)
def caixa(w=14,h=14):
    im,d=new(w,h+4); rect(d,0,0,w,6,WOOD[4]); rect(d,0,6,w,h-2,WOOD[3]); d.rectangle((0,6,w-1,h+3),outline=(*WOOD[1],255)); d.line((1,7,w-2,h+2),fill=(*WOOD[1],255)); rect(d,0,0,w,1,WOOD[5]); return outline(im)
def barril():
    im,d=new(12,16); rect(d,1,1,10,15,WOOD[3]); rect(d,0,4,12,9,WOOD[3]); rect(d,2,2,2,13,WOOD[4]); rect(d,9,2,2,13,WOOD[1]); rect(d,0,5,12,1,METAL[2]); rect(d,0,11,12,1,METAL[2]); d.ellipse((1,0,10,4),fill=(*WATER[3],255),outline=(*WOOD[4],255)); return outline(im)
def correio():
    im,d=new(11,20); rect(d,5,8,2,12,WOOD[2]); rect(d,0,2,11,8,TERRA[2]); rect(d,0,2,11,2,TERRA[4]); rect(d,2,5,5,1,TERRA[0]); rect(d,10,0,1,5,IPE[3]); return outline(im)
def pedra(seed,w=14,h=10):
    c=[(w*.5,h*.55,w*.40),(w*.3,h*.65,w*.24)]; return outline(canopy(w,h,c,STONE,seed,-.05))
def horta():
    im,d=new(54,46)
    for j in range(3):
        y=6+j*14; rect(d,0,y,54,9,DIRT[0]); rect(d,0,y,54,6,DIRT[1]); rect(d,0,y,54,1,DIRT[2])
        for i in range(5):
            x=3+i*10
            if j==0: d.ellipse((x,y-3,x+7,y+4),fill=(*LEAF[1],255)); d.ellipse((x,y-4,x+6,y+2),fill=(*LEAF[3],255)); rect(d,x+2,y-3,2,3,LEAF[5]); rect(d,x+4,y-1,2,1,LEAF[4])
            if j==1: rect(d,x+3,y-6,1,11,LEAF[1]); rect(d,x,y-5,3,2,LEAF[3]); rect(d,x+4,y-6,3,2,LEAF[4]); rect(d,x+4,y-2,3,3,TERRA[3]); rect(d,x+4,y-2,1,1,TERRA[5]); rect(d,x,y-1,3,3,TERRA[2])
            if j==2: d.ellipse((x,y-2,x+8,y+4),fill=(*TERRA[2],255)); d.ellipse((x,y-3,x+7,y+3),fill=(*TERRA[3],255)); rect(d,x+2,y-2,1,4,TERRA[4]); rect(d,x+5,y-2,1,4,TERRA[2]); rect(d,x+3,y-5,2,2,LEAF[2])
    return im
def robo():
    """Pequeno robo jardineiro, mascote da oficina."""
    im,d=new(16,22); rect(d,7,0,2,3,METAL[2]); rect(d,7,0,2,1,TERRA[3]); rect(d,2,3,12,9,METAL[4]); rect(d,2,3,12,2,METAL[5]); rect(d,2,11,12,1,METAL[2]); rect(d,4,6,8,4,METAL[0]); rect(d,5,7,2,2,TEAL[5]); rect(d,9,7,2,2,TEAL[5])
    rect(d,3,12,10,6,TEAL[3]); rect(d,3,12,10,1,TEAL[4]); rect(d,6,14,4,2,IPE[3]); rect(d,0,12,2,5,METAL[3]); rect(d,14,12,2,5,METAL[3]); rect(d,3,18,10,4,METAL[1]); rect(d,4,20,2,1,METAL[3]); rect(d,10,20,2,1,METAL[3]); return outline(im)
def gato():
    rows=["..........k.","k.k......kk.","kkkk.....k..","kwkw....kk..","kkkkkkkkk...",".kkkkkkkk...",".kwwkkkkk...",".k.k..k.k..."]
    return outline(pixmap(rows,{'k':IPE[2],'w':IPE[5]}))
def trem():
    im,d=new(172,46)
    def rodas(xs,y=40,r=4):
        for x in xs: d.ellipse((x-r,y-r,x+r,y+r),fill=(*METAL[1],255)); d.ellipse((x-r+2,y-r+2,x+r-2,y+r-2),fill=(*TERRA[2],255)); d.point((x,y),fill=(*IPE[4],255))
    for x0 in(2,):
        rect(d,x0,8,78,28,WALLW[3]); rect(d,x0,8,78,2,WALLW[5]); rect(d,x0-2,4,82,5,PLUM[2]); rect(d,x0-2,4,82,1,PLUM[4]); rect(d,x0,26,78,10,PLUM[2]); rect(d,x0,26,78,2,PLUM[3]); rect(d,x0,29,78,1,IPE[3]); rect(d,x0,35,78,2,METAL[0])
        for i in range(5):
            x=x0+5+i*15; rect(d,x-1,12,11,12,INK); rect(d,x,13,9,10,(255,214,107)); rect(d,x,13,9,2,IPE[1]); d.line((x+2,22,x+7,15),fill=(*IPE[5],255))
    rect(d,80,33,8,2,METAL[1])
    rect(d,88,4,32,32,PLUM[2]); rect(d,88,4,32,2,PLUM[4]); rect(d,86,0,36,5,TEAL[1]); rect(d,86,0,36,1,TEAL[4]); rect(d,93,10,9,11,INK); rect(d,94,11,7,9,IPE[4]); rect(d,106,10,9,11,INK); rect(d,107,11,7,9,IPE[4]); rect(d,88,27,32,2,IPE[3])
    rect(d,120,13,42,22,TEAL[1])
    for i,k in enumerate((4,3,3,2,2,2,2,1,1)): rect(d,120,13+i*2,42,2,TEAL[k])
    for x in(128,142,156): rect(d,x,13,2,20,IPE[2])
    rect(d,160,12,5,22,METAL[1]); rect(d,165,18,2,8,METAL[2]); d.ellipse((161,9,168,16),fill=(*IPE[4],255))
    rect(d,146,2,8,12,METAL[1]); rect(d,144,0,12,3,METAL[2]); rect(d,146,3,2,10,METAL[3]); rect(d,131,8,7,6,IPE[2]); rect(d,131,8,7,1,IPE[4])
    rect(d,88,35,78,3,METAL[0]); d.polygon([(163,35),(171,44),(163,44)],fill=(*TERRA[2],255)); rodas((12,26,56,70)); rodas((98,114),38,6); rodas((132,146,158)); rect(d,98,39,50,1,METAL[4])
    return outline(im)
