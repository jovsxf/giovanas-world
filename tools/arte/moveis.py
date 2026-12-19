"""Mobilia dos interiores."""
from px import *; from predios import sign,footing
def bloco(d,x,y,w,ht,hf,rp):
    """Movel visto de cima e de frente: tampo claro, face mais escura."""
    rect(d,x,y,w,ht,rp[4]); rect(d,x,y,w,1,rp[5]); rect(d,x,y+ht-1,w,1,rp[3]); rect(d,x,y+ht,w,hf,rp[2]); rect(d,x,y+ht,w,2,rp[1]); rect(d,x,y+ht+hf-1,w,1,rp[0]); rect(d,x,y+ht,1,hf,rp[3]); rect(d,x+w-1,y+ht,1,hf,rp[0])
def monitor(d,x,y,w=18,h=13,cor='63e0c0',on=True):
    rect(d,x-1,y-1,w+2,h+2,INK); rect(d,x,y,w,h,METAL[1]); rect(d,x+1,y+1,w-2,h-3,hx('1d3f4a') if on else METAL[0])
    if on:
        for i,l in enumerate((.7,.45,.85,.3)): 
            if 2+i*2<h-3: rect(d,x+2+(i%2)*2,y+2+i*2,int((w-6)*l),1,hx(cor) if i%3 else IPE[4])
    rect(d,x+w//2-2,y+h,4,2,METAL[2]); rect(d,x+w//2-4,y+h+2,8,1,METAL[3])
def livros(d,x,y,w,h,r,folga=.1):
    cs=[TERRA,INDIGO,MOSS,PLUM,TEAL,OCHRE,ROSA,BRICK]; i=0
    while i<w-2:
        l=r.choice((2,3,3,4)); a=h-r.choice((0,1,1,2,3)); c=r.choice(cs)
        if i+l>w: break
        if r.random()>folga: rect(d,x+i,y+h-a,l,a,c[2]); rect(d,x+i,y+h-a,1,a,c[4]); rect(d,x+i+l-1,y+h-a,1,a,c[1]); rect(d,x+i,y+h-a+2,l,1,IPE[3] if r.random()<.5 else c[4])
        i+=l
def estante(w=48,h=64,seed=1,rp=WOOD,placa=None,folga=.06):
    im,d=new(w,h); rect(d,0,0,w,h,rp[2]); rect(d,0,0,w,4,rp[4]); rect(d,0,0,w,1,rp[5]); rect(d,0,4,w,1,rp[1]); rect(d,0,5,3,h-5,rp[3]); rect(d,w-3,5,3,h-5,rp[1]); r=random.Random(seed)
    topo=6
    if placa: rect(d,w//2-11,5,22,7,IPE[2]); rect(d,w//2-10,6,20,5,placa[3]); rect(d,w//2-7,8,14,1,placa[5]); topo=13
    n=(h-topo-4)//13
    for i in range(n):
        y=topo+i*13; rect(d,3,y,w-6,11,rp[0]); livros(d,4,y+1,w-8,10,r,folga); rect(d,3,y+11,w-6,2,rp[4]); rect(d,3,y+12,w-6,1,rp[2])
    rect(d,0,h-3,w,3,rp[1]); return outline(im)
def mesa_pc():
    im,d=new(62,46); bloco(d,0,16,62,14,16,WOOD); rect(d,4,32,16,12,WOOD[1]); rect(d,5,33,14,5,WOOD[3]); rect(d,5,39,14,4,WOOD[3]); rect(d,11,35,2,1,IPE[4]); rect(d,11,41,2,1,IPE[4]); rect(d,24,32,32,14,INK); rect(d,24,32,32,13,WOOD[0])
    monitor(d,18,2,24,16); rect(d,20,23,20,4,METAL[4]); rect(d,20,26,20,1,METAL[2]); 
    for x in range(21,39,2): d.point((x,24),fill=(*METAL[2],255))
    rect(d,44,23,3,4,METAL[4]); rect(d,50,17,6,6,TERRA[3]); rect(d,50,17,6,1,WOOD[0]); rect(d,56,18,2,3,TERRA[3]); rect(d,5,10,9,14,METAL[1]); rect(d,5,10,9,1,METAL[3]); rect(d,7,13,5,1,TEAL[4]); rect(d,7,16,2,2,IPE[4]); return outline(im)
def mesa_estudo():
    im,d=new(56,42); bloco(d,0,14,56,13,15,WOOD); rect(d,6,30,44,12,WOOD[0]); rect(d,4,29,4,13,WOOD[3]); rect(d,48,29,4,13,WOOD[2])
    rect(d,18,16,11,8,WALLW[4]); rect(d,30,16,11,8,WALLW[5]); rect(d,29,16,1,8,WALLW[1])
    for y in(18,20,22): rect(d,20,y,7,1,INDIGO[4]); rect(d,32,y,7,1,INDIGO[4])
    d.line((42,23,46,18),fill=(*IPE[2],255)); livros(d,3,5,13,10,random.Random(4)); rect(d,3,14,13,2,WOOD[2])
    rect(d,47,15,7,2,METAL[1]); rect(d,50,5,1,10,METAL[2]); d.polygon([(44,7),(54,7),(51,0),(47,0)],fill=(*TEAL[3],255)); rect(d,45,7,9,2,IPE[5]); return outline(im)
def cadeira(rp=WOOD):
    im,d=new(14,20); rect(d,1,0,12,9,rp[3]); rect(d,1,0,12,2,rp[4]); rect(d,3,3,8,4,rp[2]); rect(d,0,9,14,5,TERRA[3]); rect(d,0,9,14,1,TERRA[4]); rect(d,1,14,2,6,rp[1]); rect(d,11,14,2,6,rp[1]); return outline(im)
def banquinho():
    im,d=new(14,13); d.ellipse((0,0,13,7),fill=(*WOOD[4],255)); d.ellipse((2,1,11,5),fill=(*WOOD[5],255)); rect(d,2,6,2,7,WOOD[2]); rect(d,10,6,2,7,WOOD[1]); return outline(im)
def cama():
    im,d=new(42,62); rect(d,0,0,42,16,WOOD[3]); rect(d,0,0,42,2,WOOD[5]); rect(d,3,4,36,10,WOOD[2]); rect(d,1,14,40,44,WALLW[3]); rect(d,6,13,30,10,WALLW[5]); rect(d,6,21,30,2,WALLW[1])
    G=MOSS; rect(d,1,25,40,31,G[3]); rect(d,1,25,40,4,G[4]); rect(d,1,25,40,1,G[5]); rect(d,1,29,40,1,G[2])
    for y in range(35,56,7): rect(d,3,y,36,1,G[2])
    rect(d,1,30,2,26,G[2]); rect(d,39,30,2,26,G[2]); rect(d,1,54,40,2,G[2]); rect(d,0,56,42,6,WOOD[3]); rect(d,0,56,42,1,WOOD[5]); rect(d,0,61,42,1,WOOD[1]); return outline(im)
def planta(seed=1,fl=None,h=34):
    im,d=new(24,h); rect(d,6,h-11,12,11,TERRA[2]); rect(d,5,h-12,14,4,TERRA[3]); rect(d,5,h-12,14,1,TERRA[4]); rect(d,15,h-8,3,8,TERRA[1])
    c=canopy(24,h-9,[(12,(h-9)*.5,9),(6,(h-9)*.62,6),(18,(h-9)*.62,6),(12,(h-9)*.28,6)],LEAF,seed); im.paste(c,(0,0),c)
    if fl:
        r=random.Random(seed)
        for _ in range(8): x,y=r.randrange(3,20),r.randrange(2,h-14); rect(d,x,y,2,2,fl[3]); d.point((x,y),fill=(*fl[5],255))
    return outline(im)
def prateleira_tec():
    im,d=new(44,52); rect(d,0,0,44,52,WOOD[2]); rect(d,0,0,44,3,WOOD[4]); rect(d,0,0,44,1,WOOD[5])
    for y in(4,20,36): rect(d,3,y,38,14,WOOD[0]); rect(d,3,y+14,38,2,WOOD[4])
    rect(d,6,7,9,8,METAL[4]); rect(d,7,9,7,3,METAL[0]); rect(d,8,10,2,1,TEAL[5]); rect(d,11,10,2,1,TEAL[5]); rect(d,8,15,5,3,TEAL[3]); rect(d,10,5,1,2,TERRA[3])
    rect(d,20,9,18,9,MOSS[2]); rect(d,22,11,4,4,INK); rect(d,28,11,2,2,IPE[3]); rect(d,32,11,4,1,IPE[4]); rect(d,28,15,8,1,METAL[5])
    rect(d,6,24,16,10,PLUM[2]); rect(d,8,26,8,6,TEAL[4]); rect(d,18,27,2,2,IPE[3]); rect(d,18,30,2,2,ROSA[3]); livros(d,25,23,14,11,random.Random(8))
    rect(d,6,41,12,9,OCHRE[3]); rect(d,6,41,12,2,OCHRE[5]); rect(d,10,44,4,2,WOOD[1]); d.ellipse((23,41,32,49),fill=(*METAL[3],255)); d.ellipse((25,43,30,47),fill=(*METAL[0],255)); rect(d,35,40,4,10,TERRA[3]); return outline(im)
def cachorro_dorme():
    """Cachorro caramelo dormindo de lado, com a cabeca apoiada nas patas."""
    rows=[".............ee..........",
          "............eeee.........",
          "............elleb........",
          "......bbbbb.bllllbbb.....",
          "...bbblllllbblllllllb....",
          "..blllllllllblllkklllb...",
          ".bllllllllllbllllllllwwn.",
          "tblllllllllbbbllllwwwwww.",
          "tbbllllllllbbbbbwwwwwww..",
          ".bbbbbbbbbbbbbbbbbb......",
          "..sbbbbbbbbbbbbwwwwww....",
          "...sssssssssss.wwwwww...."]
    return outline(pixmap(rows,{'b':WOOD[4],'l':WOOD[5],'s':WOOD[2],'e':WOOD[1],'t':WOOD[3],'w':WALLW[5],'k':INK,'n':INK}))
def gato_dorme():
    im,d=new(18,11); d.ellipse((0,1,16,10),fill=(*IPE[2],255)); d.ellipse((2,2,13,8),fill=(*IPE[3],255)); d.ellipse((10,2,17,9),fill=(*IPE[2],255)); d.point((11,1),fill=(*IPE[1],255)); d.point((16,1),fill=(*IPE[1],255)); rect(d,12,6,2,1,INK); rect(d,15,6,1,1,INK); d.arc((0,4,10,10),40,180,fill=(*IPE[1],255)); return outline(im)
def globo():
    im,d=new(24,36); rect(d,10,24,4,9,WOOD[3]); rect(d,4,32,16,4,WOOD[2]); rect(d,4,32,16,1,WOOD[4]); d.arc((0,0,23,25),300,160,fill=(*IPE[2],255),width=2); d.ellipse((3,3,20,22),fill=(*WATER[2],255)); d.ellipse((4,4,16,17),fill=(*WATER[3],255))
    for p in([(7,6),(12,5),(13,9),(9,12),(6,10)],[(13,13),(18,11),(17,17),(13,19)]): d.polygon(p,fill=(*LEAF[3],255))
    return outline(im)
def vitrine(cheia=True):
    im,d=new(62,42); bloco(d,0,14,62,10,18,WOOD); rect(d,2,2,58,20,(120,190,205)); rect(d,3,3,56,18,(178,222,226)); rect(d,2,2,58,1,METAL[5])
    if cheia:
     for i,x in enumerate((7,24,41)): rect(d,x,7,13,11,WALLW[5]); rect(d,x,7,13,1,IPE[2]); rect(d,x+2,10,9,1,INDIGO[3]); rect(d,x+2,12,6,1,INDIGO[4]); rect(d,x+9,14,3,3,[TERRA,TEAL,PLUM][i][3])
    d.line((10,20,24,3),fill=(236,250,248,255)); d.line((12,20,26,3),fill=(236,250,248,255)); rect(d,26,31,10,4,IPE[3]); return outline(im)
def balcao(w=74):
    im,d=new(w,40); bloco(d,0,10,w,10,20,WOOD)
    for x in range(5,w-12,18): rect(d,x,24,14,12,WOOD[1]); rect(d,x+1,25,12,10,WOOD[3])
    livros(d,6,2,12,10,random.Random(3)); rect(d,w-24,8,14,7,WALLW[5]); rect(d,w-17,8,1,7,WALLW[1]); rect(d,w//2-4,6,7,8,IPE[2]); rect(d,w//2-4,6,7,2,IPE[4]); return outline(im)
def mesa_redonda(cafe=False):
    im,d=new(48,38); rect(d,21,20,6,14,WOOD[2]); rect(d,14,33,20,4,WOOD[1]); d.ellipse((0,4,47,30),fill=(*WOOD[1],255)); d.ellipse((0,1,47,27),fill=(*WOOD[3],255)); d.ellipse((2,2,45,24),fill=(*WOOD[4],255)); d.arc((6,5,40,20),190,290,fill=(*WOOD[5],255))
    if cafe:
        for x,y in((10,9),(33,12)): rect(d,x,y,6,5,WALLW[5]); rect(d,x+1,y,4,2,WOOD[0]); rect(d,x+6,y+1,1,3,WALLW[1])
        d.ellipse((18,10,30,19),fill=(*WALLW[4],255))
        for x,y in((20,10),(24,9),(22,13),(26,13)): d.ellipse((x,y,x+4,y+4),fill=(*OCHRE[3],255)); d.point((x+1,y+1),fill=(*OCHRE[5],255))
    else: rect(d,13,9,10,8,WALLW[4]); rect(d,24,9,10,8,WALLW[5]); rect(d,23,9,1,8,WALLW[1]); [rect(d,x,y,6,1,INDIGO[4]) for x in(15,26) for y in(11,13,15)]
    return outline(im)
def escada_mao():
    im,d=new(16,66); 
    for x in(1,12): rect(d,x,0,3,66,WOOD[4]); rect(d,x+2,0,1,66,WOOD[2])
    for y in range(6,62,9): rect(d,3,y,10,3,WOOD[3]); rect(d,3,y,10,1,WOOD[5])
    return outline(im)
def bancada(on,seed=0):
    im,d=new(54,44); bloco(d,0,18,54,12,14,WOOD); rect(d,4,33,46,11,WOOD[0]); rect(d,2,31,4,13,METAL[2]); rect(d,48,31,4,13,METAL[1]); rect(d,8,38,38,3,WOOD[2])
    if on:
        cs=('63e0c0','ffd66b','f58fb0','9ccfff','c3f07a','ffb27a'); monitor(d,12,3,24,15,cs[seed%6]); rect(d,14,22,18,3,METAL[4]); rect(d,40,19,7,7,[TERRA,TEAL,PLUM,INDIGO,MOSS,OCHRE][seed%6][3]); rect(d,40,19,7,1,WALLW[5]); rect(d,3,22,6,4,METAL[3]); rect(d,11,39,10,4,TERRA[2]); rect(d,26,39,12,4,TEAL[2])
    else:
        d.polygon([(8,23),(22,20),(24,22),(10,25)],fill=(*METAL[3],255)); rect(d,30,21,14,2,TERRA[3]); rect(d,42,20,4,4,METAL[4]); rect(d,26,39,12,4,WOOD[3])
    return outline(im)
def maquina():
    im,d=new(84,74); rect(d,4,10,76,64,METAL[2]); rect(d,4,10,76,3,METAL[4]); rect(d,4,10,3,64,METAL[3]); rect(d,76,10,4,64,METAL[1]); rect(d,4,66,76,8,METAL[0])
    for x in range(8,78,8): d.point((x,14),fill=(*METAL[5],255)); d.point((x,63),fill=(*METAL[5],255))
    rect(d,24,18,38,26,INK); rect(d,25,19,36,24,hx('163a44'))
    for x in range(28,60,8): rect(d,x,20,1,22,hx('1f5560'))
    pts=[(28,38),(34,34),(40,36),(46,28),(52,26),(58,21)]; d.line(pts,fill=(*TEAL[5],255),width=1)
    for p in pts: rect(d,p[0]-1,p[1]-1,3,3,IPE[4])
    for i,c in enumerate((TERRA[3],IPE[3],LEAF[4])): rect(d,66,20+i*8,6,6,INK); rect(d,67,21+i*8,4,4,c)
    rect(d,10,20,9,22,INK); rect(d,11,21,7,20,TEAL[1]); rect(d,11,29,7,12,TEAL[4]); rect(d,11,29,7,1,TEAL[5])
    for i in range(4): rect(d,26+i*9,49,6,5,[ROSA,IPE,LILAC,TEAL][i][3]); rect(d,26+i*9,53,6,1,[ROSA,IPE,LILAC,TEAL][i][1])
    rect(d,10,48,10,10,METAL[1]); rect(d,12,50,6,1,METAL[4]); rect(d,12,53,6,1,METAL[4]); rect(d,64,0,8,11,METAL[3]); rect(d,62,0,12,3,METAL[4]); rect(d,12,3,12,8,TERRA[2]); rect(d,12,3,12,2,TERRA[4]); return outline(im)
def arquivo():
    im,d=new(36,48); rect(d,0,0,36,48,TEAL[2]); rect(d,0,0,36,6,TEAL[4]); rect(d,0,0,36,1,TEAL[5]); rect(d,33,6,3,42,TEAL[1])
    for y in(8,21,34): rect(d,2,y,30,12,TEAL[1]); rect(d,3,y+1,28,10,TEAL[3]); rect(d,12,y+3,10,3,WALLW[4]); rect(d,13,y+8,8,1,METAL[5])
    return outline(im)
def engrenagens(q=0):
    im,d=new(50,34)
    for cx,cy,r,s,rp in((14,17,12,1,METAL),(35,20,10,-1,OCHRE)):
        for y in range(34):
            for x in range(50):
                dx,dy=x-cx,y-cy; m=math.hypot(dx,dy); t=abs(((math.degrees(math.atan2(dy,dx))+22.5+s*q*11.25+(22.5 if s<0 else 0))%45)-22.5); lim=r if t<11 else r-3
                if m<lim+1: d.point((x,y),fill=(*INK,255))
                if 3<m<lim: d.point((x,y),fill=(*rp[3+(dx+dy<-5)-(dx+dy>6)],255))
    return im
def trofeus(cheia=True):
    im,d=new(60,56); rect(d,0,0,60,56,WOOD[2]); rect(d,0,0,60,4,WOOD[4]); rect(d,0,0,60,1,WOOD[5])
    for y in(6,30): rect(d,3,y,54,20,PLUM[0]); rect(d,3,y+20,54,3,WOOD[4])
    if not cheia: return outline(im)
    for i,(x,y) in enumerate(((8,12),(25,10),(42,12))): rect(d,x,y,10,6,IPE[3]); rect(d,x,y,10,1,IPE[5]); rect(d,x+3,y+6,4,4,IPE[2]); rect(d,x+1,y+10,8,3,WOOD[1]); rect(d,x-1,y+1,1,3,IPE[2]); rect(d,x+10,y+1,1,3,IPE[2])
    for x,c in((9,ROSA),(26,TEAL),(43,INDIGO)): rect(d,x+1,34,3,7,c[3]); rect(d,x+5,34,3,7,c[2]); d.ellipse((x,39,x+9,48),fill=(*IPE[2],255)); d.ellipse((x+2,41,x+7,46),fill=(*IPE[4],255))
    return outline(im)
def microfone():
    im,d=new(12,34); rect(d,5,6,2,26,METAL[2]); rect(d,1,31,10,3,METAL[1]); d.ellipse((2,0,9,8),fill=(*METAL[4],255)); rect(d,3,3,6,1,METAL[2]); return outline(im)
def guiche():
    im,d=new(92,62); rect(d,0,6,92,56,WOOD[2]); rect(d,0,2,92,8,TEAL[2]); rect(d,0,2,92,2,TEAL[4]); rect(d,8,13,76,24,INK); rect(d,9,14,74,23,hx('6d4a52')); rect(d,9,14,74,5,hx('543843')); rect(d,14,20,14,10,WOOD[3]); livros(d,15,21,12,8,random.Random(5)); rect(d,64,19,13,13,WALLW[5]); rect(d,70,21,1,5,INK); rect(d,70,25,4,1,INK)
    rect(d,0,37,92,5,WOOD[4]); rect(d,0,37,92,1,WOOD[5]); rect(d,0,42,92,2,WOOD[1])
    for x in(5,35,65): rect(d,x,46,22,13,WOOD[1]); rect(d,x+1,47,20,11,WOOD[3])
    rect(d,40,34,12,4,WALLW[5]); rect(d,20,33,5,5,IPE[3]); return outline(im)
def portao(i):
    c=[INDIGO,PLUM,TERRA,MOSS][i]; im,d=new(36,60); rect(d,0,6,36,54,STONE[3]); rect(d,0,6,36,2,STONE[5]); rect(d,33,6,3,54,STONE[1]); rect(d,5,22,26,38,INK); rect(d,6,23,24,37,c[2])
    for x in range(6,30,4): rect(d,x,23,1,37,c[1])
    rect(d,6,23,24,3,c[0]); rect(d,9,28,18,12,INK); rect(d,10,29,16,10,IPE[4]); rect(d,10,29,16,3,IPE[5]); rect(d,25,46,2,3,IPE[4]); rect(d,2,0,32,17,INK); rect(d,3,1,30,15,c[3]); rect(d,3,1,30,1,c[5])
    W=WALLW[5]
    if i==0: [rect(d,*a,W) for a in((11,4,2,2),(11,7,2,6),(15,7,2,6),(17,7,4,2),(20,8,2,5))]
    if i==1: [rect(d,*a,W) for a in((12,5,3,3),(12,8,1,3),(12,11,3,3),(20,5,3,3),(20,8,1,1),(13,9,8,1))]
    if i==2: rect(d,11,5,14,9,W); d.line((11,5,18,10),fill=(*c[1],255)); d.line((18,10,24,5),fill=(*c[1],255))
    if i==3: rect(d,13,3,10,12,W); [rect(d,15,y,6,1,c[1]) for y in(6,8,10)]
    return outline(im)
def mala(rp=TERRA):
    im,d=new(18,16); rect(d,6,0,6,2,WOOD[1]); rect(d,0,2,18,14,rp[2]); rect(d,0,2,18,2,rp[4]); rect(d,4,2,2,14,rp[1]); rect(d,12,2,2,14,rp[1]); rect(d,0,15,18,1,rp[0]); return outline(im)
def poltrona(rp=PLUM):
    im,d=new(32,32); rect(d,3,0,26,18,rp[3]); rect(d,3,0,26,2,rp[4]); rect(d,0,10,7,20,rp[3]); rect(d,25,10,7,20,rp[2]); rect(d,0,10,7,2,rp[4]); rect(d,25,10,7,2,rp[4]); rect(d,7,16,18,8,rp[4]); rect(d,7,24,18,6,rp[2]); rect(d,1,30,4,2,WOOD[1]); rect(d,27,30,4,2,WOOD[1]); return outline(im)
# ---------- itens de parede ----------
def diploma():
    im,d=new(30,22); rect(d,0,0,30,22,WOOD[3]); rect(d,0,0,30,1,WOOD[5]); rect(d,2,2,26,18,WALLW[5]); rect(d,7,5,16,1,INDIGO[2]); rect(d,5,9,20,1,WALLW[0]); rect(d,5,12,20,1,WALLW[0]); d.ellipse((19,13,24,18),fill=(*TERRA[3],255)); return outline(im)
def quadro(i=0):
    im,d=new(26,22); rect(d,0,0,26,22,IPE[1]); rect(d,0,0,26,1,IPE[4]); rect(d,2,2,22,18,WATER[4]); rect(d,2,12,22,8,LEAF[3]); d.polygon([(4,13),(10,6),(16,13)],fill=(*(INDIGO,PLUM)[i%2][4],255)); d.ellipse((17,4,21,8),fill=(*IPE[4],255)); d.ellipse((15,9,22,16),fill=(*(IPE,ROSA)[i%2][3],255)); return outline(im)
def janela(w=30,h=30,cor=WALLW):
    im,d=new(w,h); rect(d,0,0,w,h,cor[4]); rect(d,0,0,w,1,cor[5]); rect(d,3,3,w-6,h-7,(150,214,235)); rect(d,3,h-13,w-6,9,LEAF[3]); d.ellipse((5,h-18,15,h-8),fill=(*LEAF[4],255)); d.ellipse((w-16,h-17,w-5,h-7),fill=(*LEAF[2],255)); rect(d,w//2-1,3,2,h-7,cor[4]); rect(d,3,h//2-2,w-6,2,cor[4]); rect(d,0,h-4,w,4,cor[3]); rect(d,0,h-1,w,1,cor[0]); return outline(im)
def quadro_branco():
    im,d=new(76,34); rect(d,0,0,76,34,METAL[3]); rect(d,2,2,72,28,WALLW[5]); 
    for x,c in((6,TERRA),(29,TEAL),(52,INDIGO)): rect(d,x,6,16,9,c[3]); rect(d,x+1,7,14,7,WALLW[5]); rect(d,x+3,10,9,1,c[2])
    for x in(22,45): d.line((x,10,x+5,10),fill=(*INK,255)); d.point((x+4,9),fill=(*INK,255)); d.point((x+4,11),fill=(*INK,255))
    d.line((8,26,18,22,26,24,38,18),fill=(*TERRA[3],255)); rect(d,50,19,9,9,IPE[4]); rect(d,62,19,9,9,ROSA[4]); rect(d,24,31,10,2,TERRA[3]); return outline(im)
def mural():
    im,d=new(124,42); rect(d,0,0,124,42,WOOD[3]); rect(d,0,0,124,2,WOOD[5]); rect(d,3,3,118,36,OCHRE[1]); rect(d,3,3,118,1,OCHRE[0]); rect(d,8,21,108,2,TERRA[2])
    for i,x in enumerate((12,38,64,90)):
        c=[TEAL,IPE,ROSA,INDIGO][i]; y=7 if i%2==0 else 25; rect(d,x,y,20,12,WALLW[5]); rect(d,x,y,20,3,c[3]); rect(d,x+2,y+5,14,1,WALLW[0]); rect(d,x+2,y+8,10,1,WALLW[0]); d.ellipse((x+8,19,x+13,24),fill=(*c[3],255),outline=(*INK,255))
    return outline(im)
def quadro_destinos():
    im,d=new(116,40); rect(d,0,0,116,40,METAL[1]); rect(d,0,0,116,2,METAL[3]); rect(d,3,4,110,33,METAL[0]); r=random.Random(2)
    for j in range(4):
        y=7+j*7; x=8; rect(d,6,y-1,3,5,[INDIGO,PLUM,TERRA,MOSS][j][4])
        for w in(22,14,30,18): 
            if r.random()<.9: rect(d,x+6,y,w-4,3,IPE[3] if r.random()<.75 else TEAL[4])
            x+=w
    return outline(im)
def ferramentas():
    im,d=new(54,26); rect(d,0,0,54,26,WOOD[2]); rect(d,1,1,52,24,WOOD[3]); rect(d,5,4,3,14,METAL[4]); rect(d,4,3,5,4,METAL[3]); rect(d,14,9,3,12,TERRA[3]); rect(d,12,4,9,5,METAL[3]); d.line((26,5,30,20),fill=(*METAL[4],255),width=2); d.ellipse((35,4,44,13),outline=(*METAL[5],255),width=2); rect(d,48,5,2,15,IPE[3]); return outline(im)
def relogio_parede():
    im,d=new(20,20); d.ellipse((0,0,19,19),fill=(*WOOD[3],255)); d.ellipse((2,2,17,17),fill=(*WALLW[5],255)); d.line((10,10,10,5),fill=(*INK,255)); d.line((10,10,13,11),fill=(*INK,255)); return outline(im)
def luminaria():
    im,d=new(16,22); rect(d,7,0,2,10,METAL[1]); d.polygon([(0,18),(15,18),(11,9),(4,9)],fill=(*TEAL[2],255)); rect(d,2,18,12,3,IPE[5]); return outline(im)
