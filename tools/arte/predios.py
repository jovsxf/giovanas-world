from px import *
def ridge(d,x0,x1,y,rp):
    rect(d,x0,y,x1-x0+1,1,rp[5]); rect(d,x0,y+1,x1-x0+1,2,rp[4]); rect(d,x0,y+3,x1-x0+1,1,rp[1])
    for x in range(x0+5,x1,7): rect(d,x,y,1,3,rp[2])
def eave(d,x0,x1,y,rp):
    rect(d,x0,y,x1-x0+1,2,rp[4]); rect(d,x0,y+2,x1-x0+1,1,rp[1]); rect(d,x0,y+3,x1-x0+1,1,INK)
def footing(d,x0,x1,y,h=6):
    for i,x in enumerate(range(x0,x1+1,8)):
        w=min(8,x1-x+1); k=2+(i*7%3); rect(d,x,y-h+1,w,h,STONE[k]); rect(d,x,y-h+1,w,1,STONE[min(5,k+1)]); rect(d,x+w-1,y-h+1,1,h,STONE[1]); rect(d,x,y,w,1,STONE[0])
def chimney(d,x,y,h,w=10):
    rect(d,x-1,y-1,w+2,h+1,INK); rect(d,x,y,w,h,BRICK[2]); rect(d,x,y,2,h,BRICK[4]); rect(d,x+w-2,y,2,h,BRICK[1])
    for yy in range(y+3,y+h,4): rect(d,x,yy,w,1,BRICK[1])
    rect(d,x-2,y-3,w+4,4,INK); rect(d,x-1,y-2,w+2,2,STONE[4])
def ivy(d,x,y,w,h,seed,fl=None):
    """Trepadeira: folhas 3x2 densas no alto, rareando para baixo."""
    r=random.Random(seed); P=[(x+r.randrange(w),y+int(r.random()**1.8*h)) for _ in range(w*h//5)]
    for k0,off in((0,1),(2,0)):
        for px,py in P:
            k=k0+(r.random()<.45 if k0 else 1)+(1 if k0 and r.random()<.2 else 0)
            rect(d,px,py+off,3,2,LEAF[int(k)])
    for px,py in P:
        if fl and r.random()<.16: rect(d,px,py,2,2,r.choice(fl))
def casa():
    im,d=new(128,124); G=123
    chimney(d,92,14,34)
    wall(im,(14,70,113,G),'plaster',WALLW,3)
    tiles(im,[(20,26),(107,26),(120,74),(7,74)],TERRA,11); ridge(d,19,108,24,TERRA); eave(d,6,121,73,TERRA)
    rect(d,14,77,100,3,WALLW[0])
    footing(d,14,113,G)
    for x in(14,111): rect(d,x,78,3,G-83,hx('3f6fae')); rect(d,x,78,1,G-83,hx('7fb0dc'))
    BL=ramp('1c3a73','2b569a','3f74bb','5f97d3','93c1e8','d0e8f8')
    window(d,25,88,13,15,WALLW[5],glow=False,shut=BL,box=True)
    window(d,91,88,13,15,WALLW[5],glow=False,shut=BL,box=True)
    # alpendre
    gable(im,d,64,74,20,20,14,TERRA,21,lambda t,b:wall(t,b,'plaster',WALLW,5))
    window(d,60,62,8,7,WALLW[5],glow=True)
    rect(d,46,78,36,5,WALLW[1]); rect(d,46,78,36,2,WALLW[0])
    door(d,57,93,14,25,BL)
    for x in(45,81):
        rect(d,x-1,77,5,45,INK); rect(d,x,77,3,45,WOOD[4]); rect(d,x,77,1,45,WOOD[5]); rect(d,x+2,77,1,45,WOOD[2])
    sign(d,im,57,79,'casa')
    ivy(d,14,78,9,30,4,[ROSA[3],ROSA[4]])
    # antena
    rect(d,34,10,1,16,METAL[1]); rect(d,29,12,11,1,METAL[2]); rect(d,31,15,7,1,METAL[2])
    return outline(im)

def biblioteca():
    im,d=new(164,146); G=145
    wall(im,(16,74,147,G),'stone',STONE,8)
    tiles(im,[(26,34),(137,34),(156,78),(7,78)],INDIGO,31,tw=6,th=5); ridge(d,25,138,32,INDIGO); eave(d,6,157,77,INDIGO)
    rect(d,16,81,132,3,STONE[0])
    footing(d,16,147,G,7)
    for x in(26,45,107,126): window(d,x,97,11,24,WOOD[3],glow=x in(44,107),arch=True)
    # corpo central
    wall(im,(60,60,103,G),'stone',STONE,18)
    gable(im,d,82,62,24,30,20,INDIGO,33,lambda t,b:wall(t,b,'stone',STONE,12))
    d.ellipse((73,46,91,64),fill=(*INK,255)); d.ellipse((74,47,90,63),fill=(*STONE[5],255)); d.ellipse((76,49,88,61),fill=(*INDIGO[1],255))
    for a,c in((0,ROSA[3]),(60,IPE[3]),(120,TEAL[4]),(180,TERRA[3]),(240,LILAC[4]),(300,WATER[4])):
        ax=82+4*math.cos(math.radians(a)); ay=55+4*math.sin(math.radians(a)); d.ellipse((ax-1.6,ay-1.6,ax+1.6,ay+1.6),fill=(*c,255))
    rect(d,81,54,3,3,IPE[5])
    rect(d,60,70,44,3,STONE[5]); rect(d,60,73,44,1,STONE[0])
    sign(d,im,75,78,'livro')
    door(d,72,106,20,33,WOOD,double=True)
    d.arc((69,97,94,122),180,360,fill=(*STONE[5],255),width=2)
    for x in(61,99):
        rect(d,x,74,4,G-74,STONE[4]); rect(d,x,74,1,G-74,STONE[5]); rect(d,x+3,74,1,G-74,STONE[1])
    for x,c in((65,0),(97,0)):
        rect(d,x,100,3,5,IPE[4]); rect(d,x,99,3,1,INK); rect(d,x,105,3,1,INK)
    ivy(d,16,82,7,44,9); ivy(d,139,82,7,52,10)
    # cupula
    rect(d,76,2,13,12,INK); rect(d,77,3,11,10,STONE[4]); rect(d,80,5,5,8,INDIGO[0]); rect(d,81,6,3,4,IPE[3])
    d.polygon([(73,3),(82,-9),(91,3)],fill=(*INDIGO[3],255))
    return outline(im)

def oficina():
    im,d=new(148,128); G=127
    chimney(d,22,8,44,12)
    wall(im,(14,68,133,G),'plank',WOOD,14)
    tiles(im,[(18,28),(129,28),(142,72),(5,72)],MOSS,41,tw=8,th=6); ridge(d,17,130,26,MOSS); eave(d,4,143,71,MOSS)
    # claraboia
    for x in(96,):
        d.polygon([(x,38),(x+22,38),(x+25,56),(x-3,56)],fill=(*INK,255)); d.polygon([(x+1,39),(x+21,39),(x+23,54),(x-1,54)],fill=(95,166,189,255))
        d.line((x+10,39,x+10,54),fill=(*METAL[4],255)); d.line((x+4,40,x+2,52),fill=(210,240,238,255)); d.line((x+16,40,x+15,52),fill=(210,240,238,255))
    rect(d,14,75,120,3,WOOD[0]); footing(d,14,133,G,6)
    for x in(14,130): rect(d,x,76,4,G-82,WOOD[1]); rect(d,x,76,1,G-82,WOOD[3])
    gable(im,d,56,74,27,27,16,MOSS,44,lambda t,b:wall(t,b,'plank',WOOD,6))
    # engrenagem grande na empena
    for y in range(52,79):
        for x in range(43,70):
            dx,dy=x-56,y-65; q=math.hypot(dx,dy); t=abs(((math.degrees(math.atan2(dy,dx))+22.5)%45)-22.5)
            lim=11.5 if t<11 else 8.6
            if q<lim+1: d.point((x,y),fill=(*INK,255))
            if 3.4<q<lim:
                k=3+(dx+dy<-6)-(dx+dy>6)-(4.4<q<5.6); d.point((x,y),fill=(*METAL[max(1,k)],255))
            elif q<=2.4: d.point((x,y),fill=(*IPE[3],255))
    # portao largo aberto com bancada iluminada
    rect(d,36,84,42,39,INK); rect(d,38,86,38,36,hx('4a2c38')); rect(d,38,86,38,4,hx('2f1c2c'))
    rect(d,40,107,16,3,WOOD[4]); rect(d,41,110,2,9,WOOD[2]); rect(d,53,110,2,9,WOOD[2])
    rect(d,42,98,11,9,METAL[1]); rect(d,43,99,9,6,hx('63e0c0')); rect(d,44,101,5,1,hx('dffff0')); rect(d,44,103,3,1,hx('dffff0'))
    rect(d,61,94,12,15,METAL[2]); rect(d,61,94,12,1,METAL[4]); rect(d,63,96,8,4,hx('f08a4b')); rect(d,64,102,2,2,IPE[3]); rect(d,68,102,2,2,hx('e0506a')); rect(d,62,109,10,11,METAL[1])
    d.line((57,86,57,91),fill=(*METAL[3],255)); rect(d,55,91,5,3,IPE[4])
    rect(d,34,122,46,2,STONE[4]); rect(d,33,124,48,2,STONE[2])
    for x,s in((24,0),(80,0)):
        rect(d,x-1,84,11,40,INK); rect(d,x,85,9,38,MOSS[3]); rect(d,x,85,1,38,MOSS[4]); rect(d,x,85,9,2,MOSS[4]); rect(d,x,120,9,2,MOSS[1]); d.line((x,87,x+8,119),fill=(*MOSS[1],255)); d.line((x+8,87,x,119),fill=(*MOSS[1],255))
    window(d,101,90,20,16,WOOD[4],glow=True)
    sign(d,im,104,74,'engrenagem')
    return outline(im)

def centro():
    im,d=new(156,148); G=147
    wall(im,(12,84,143,G),'plaster',OCHRE,52)
    tiles(im,[(20,44),(135,44),(150,88),(5,88)],PLUM,51,tw=7,th=5); ridge(d,19,136,42,PLUM); eave(d,4,151,87,PLUM)
    rect(d,12,91,132,3,OCHRE[0]); footing(d,12,143,G,7)
    for x in(22,42,104,124): window(d,x,104,12,18,WALLW[5],glow=x in(42,104),arch=True,box=True)
    # torre do relogio
    wall(im,(59,36,96,G),'plaster',OCHRE,55); rect(d,58,36,1,G-36,INK); rect(d,97,36,1,G-36,INK)
    footing(d,59,96,G,7)
    tiles(im,[(78,3),(78,3),(103,38),(53,38)],PLUM,57,tw=6,th=5); eave(d,52,103,37,PLUM)
    d.line((78,2,53,37),fill=(*PLUM[4],255)); rect(d,77,-1,2,6,IPE[3])
    for x in(59,94): rect(d,x,41,3,G-48,WALLW[4]); rect(d,x+2,41,1,G-48,WALLW[1])
    rect(d,59,86,38,3,WALLW[4]); rect(d,59,89,38,1,OCHRE[0])
    d.ellipse((66,46,90,70),fill=(*INK,255)); d.ellipse((67,47,89,69),fill=(*WALLW[5],255)); d.arc((67,47,89,69),300,120,fill=(*WALLW[1],255),width=2)
    for a in range(0,360,30): d.point((round(78+9*math.cos(math.radians(a))),round(58+9*math.sin(math.radians(a)))),fill=(*PLUM[1],255))
    d.line((78,58,78,51),fill=(*INK,255)); d.line((78,58,83,60),fill=(*PLUM[2],255))
    sign(d,im,71,77,'estrela')
    door(d,67,108,22,33,WOOD,double=True); d.arc((64,98,91,125),180,360,fill=(*WALLW[5],255),width=2)
    # bandeirinhas
    cols=[ROSA[3],IPE[3],TEAL[4],TERRA[3],LILAC[3]]
    for (xa,xb) in((14,57),(98,142)):
        for i,x in enumerate(range(xa,xb-3,6)):
            t=(x-xa)/(xb-xa); y=95+round(5*math.sin(math.pi*t)); d.line((x,y,x+6,y+(1 if t<.4 else -1 if t>.6 else 0)),fill=(*INK,255))
            c=cols[i%5]; rect(d,x+1,y+1,4,2,c); rect(d,x+2,y+3,2,1,c)
    return outline(im)

def estacao():
    im,d=new(192,112); G=111
    wall(im,(30,52,161,G),'brick',BRICK,61)
    tiles(im,[(36,16),(155,16),(168,54),(23,54)],TEAL,62,tw=7,th=5); ridge(d,35,156,14,TEAL); eave(d,22,169,53,TEAL)
    rect(d,30,57,132,2,BRICK[0]); footing(d,30,161,G,5)
    gable(im,d,96,56,22,24,14,TEAL,63,lambda t,b:wall(t,b,'brick',BRICK,64))
    d.ellipse((87,40,105,58),fill=(*INK,255)); d.ellipse((88,41,104,57),fill=(*WALLW[5],255))
    d.line((96,49,96,44),fill=(*INK,255)); d.line((96,49,100,49),fill=(*TERRA[2],255))
    # marquise
    for x in(34,64,124,154):
        rect(d,x-1,74,5,37,INK); rect(d,x,74,3,37,METAL[2]); rect(d,x,74,1,37,METAL[4]); rect(d,x-2,108,7,3,METAL[1])
    for x in(42,132): window(d,x,84,16,13,WALLW[5],glow=True)
    door(d,87,81,18,25,TEAL,double=True)
    rect(d,12,64,168,2,TEAL[0])
    for i in range(0,168,8):
        k=(WALLW[4],TEAL[3])[i//8%2]; s=(WALLW[1],TEAL[1])[i//8%2]
        rect(d,12+i,65,8,8,k); rect(d,12+i,65,8,1,WALLW[5] if k==WALLW[4] else TEAL[5]); rect(d,12+i,73,8,2,s); rect(d,13+i,75,6,1,s); rect(d,12+i+7,65,1,9,s)
    sign(d,im,89,64,'trem')
    # malas e relogio de plataforma
    rect(d,110,100,11,9,INK); rect(d,111,101,9,7,TERRA[3]); rect(d,111,104,9,1,TERRA[1]); rect(d,114,99,3,1,INK)
    rect(d,114,93,7,7,INK); rect(d,115,94,5,5,INDIGO[3])
    rect(d,68,98,16,2,WOOD[4]); rect(d,68,103,16,2,WOOD[3]); rect(d,69,105,1,5,METAL[1]); rect(d,82,105,1,5,METAL[1]); rect(d,68,100,16,3,WOOD[1])
    return outline(im)
