"""Nucleo de desenho: paletas, ruido e primitivas de pixel art. Tudo original e gerado por codigo."""
import math, random
import numpy as np
from PIL import Image, ImageDraw

def hx(s): s=s.lstrip('#'); return tuple(int(s[i:i+2],16) for i in (0,2,4))
def ramp(*c): return [hx(x) for x in c]

# Rampas do escuro para o claro, com desvio de matiz (sombra fria, luz quente)
GRASS = ramp('2f6b46','47893f','63a544','7dbb4c','9bcf58','bfe070')
DIRT  = ramp('6e4433','8f5f40','b48255','cfa36c','e3c188','f3dca8')
STONE = ramp('5d5468','857a84','aa9d98','cabda9','e2d7bd','f5eed8')
WATER = ramp('1d4a7d','246a9e','3089b9','4aabcf','82d0e0','d2f4f0')
WOOD  = ramp('3d2430','5f3a37','855340','ab744b','cd9a5f','e8c384')
WALLW = ramp('8d86a3','b9b2bd','dcd3cb','f0e8d8','fbf6e8','ffffff')
BRICK = ramp('5b2b3a','86403f','ad5a48','c97a58','dd9c72','f0c097')
OCHRE = ramp('8a5136','b97a3c','d99f48','ecbf62','f7d985','fff0b4')
TERRA = ramp('5c2436','8c3437','b94c3c','d96f48','ee9660','fbbf83')
INDIGO= ramp('221f4d','33326f','484d94','6470b4','8a9bd0','b9c9ea')
MOSS  = ramp('1f3b3c','2f5a4a','467c55','669c5f','90ba6e','bdd68b')
PLUM  = ramp('35193f','54275a','793b73','a0548a','c578a0','e6a9bd')
TEAL  = ramp('133a4c','1b5a68','27807f','43a596','74c8ad','b2e6c9')
METAL = ramp('2d2f47','4a5069','6f7a90','9aa8b6','c5d1d6','eff6f2')
LEAF  = ramp('1f4a42','2d6a43','458a45','63a84a','8cc553','bfe06d')
PINE  = ramp('16343c','1f4d47','2e6a4c','458650','6ba558','9cc66c')
IPE   = ramp('9a5224','cc7f25','eaa92c','f9cc3d','ffe566','fff6ae')
ROSA  = ramp('7a3468','a94b86','cf6c9f','e993b7','f8bbce','ffe2e6')
LILAC = ramp('4b3682','6a4fa6','8a6fc5','ab92dc','cdb9ee','ece0fb')
INK=(48,28,46)

def rng(seed): return np.random.default_rng(seed)

def noise(w,h,cell,seed):
    r=rng(seed); g=r.random((h//cell+3,w//cell+3)).astype('f4')
    im=Image.fromarray((g*255).astype('u1')).resize((g.shape[1]*cell,g.shape[0]*cell),Image.BICUBIC)
    return np.asarray(im,dtype='f4')[cell//2:cell//2+h,cell//2:cell//2+w]/255

def new(w,h): 
    im=Image.new('RGBA',(w,h),(0,0,0,0)); return im,ImageDraw.Draw(im)

def outline(im,col=INK,pad=1):
    """Contorno externo de 1 px, o que separa o sprite do fundo."""
    w,h=im.size; o=Image.new('RGBA',(w+2*pad,h+2*pad),(0,0,0,0)); o.paste(im,(pad,pad))
    a=np.asarray(o).copy(); m=a[...,3]>0; n=m.copy()
    n[1:]|=m[:-1]; n[:-1]|=m[1:]; n[:,1:]|=m[:,:-1]; n[:,:-1]|=m[:,1:]
    a[n&~m]=(*col,255); return Image.fromarray(a)

def pixmap(rows,pal):
    h=len(rows); w=max(map(len,rows)); im=Image.new('RGBA',(w,h),(0,0,0,0))
    for y,r in enumerate(rows):
        for x,c in enumerate(r):
            if c in pal: im.putpixel((x,y),(*pal[c],255))
    return im

def canopy(w,h,clumps,rp,seed,bias=0.0):
    """Copa: aglomerados de folhagem iluminados do alto-esquerda e quantizados na rampa."""
    Y,X=np.mgrid[0:h,0:w].astype('f4'); L=np.full((h,w),-9.,'f4')
    r=rng(seed); n=r.random((h,w)).astype('f4')
    leaf=np.maximum(n,np.roll(n,1,1)*.95); leaf=np.maximum(leaf,np.roll(n,(1,1),(0,1))*.8)
    ragged=noise(w,h,3,seed+5)
    for cx,cy,rad in clumps:
        dx=(X-cx)/rad; dy=(Y-cy)/(rad*.9); d=np.sqrt(dx*dx+dy*dy)+(ragged-.5)*.30
        m=d<1
        lum=.50-.42*dx-.62*dy-.18*d*d
        L[m]=lum[m]
    m=L>-5
    ys=np.where(m.any(1))[0]; top,bot=ys[0],ys[-1]
    L=L*.62+.40*(1-(Y-top)/(bot-top+1))+(leaf-.72)*.62+bias
    q=np.clip((L*6).astype(int),0,5); q[~m]=0
    a=np.zeros((h,w,4),'u1'); a[...,:3]=np.array(rp,'u1')[q]; a[...,3]=m*255
    return Image.fromarray(a)

def fill_poly(size,pts):
    im=Image.new('1',size); ImageDraw.Draw(im).polygon(pts,fill=1); return np.asarray(im)

def tiles(im,pts,rp,seed,tw=6,th=5,base=3,slant=0,dark=0):
    """Telhas em fiadas alternadas dentro de um poligono."""
    w,h=im.size; m=fill_poly((w,h),pts); a=np.asarray(im).copy(); r=rng(seed)
    v=r.random((h//th+3,w//tw+60)); ys,xs=np.where(m); y0=ys.min(); y1=ys.max()
    for y,x in zip(ys,xs):
        row=(y-y0)//th; ry=(y-y0)%th
        sx=x+(row%2)*(tw//2)+int(slant*(y-y0))+tw*25; col=sx//tw; rx=sx%tw
        k=base-dark
        t=v[row,col%v.shape[1]]
        if t>.86:k+=1
        elif t<.13:k-=1
        if ry==0: k-=2
        elif ry==1 : k-=1
        elif ry==th-1: k+=1 if 0<rx<tw-1 else -1
        if rx==0: k-=1
        if (y-y0)/(y1-y0+1)<.16: k+=1
        a[y,x]=(*rp[max(0,min(5,k))],255)
    im.paste(Image.fromarray(a),(0,0))

def wall(im,box,kind,rp,seed):
    x0,y0,x1,y1=box; r=rng(seed); w=x1-x0+1; h=y1-y0+1; n=r.random((h,w)); big=noise(w,h,9,seed)
    px=im.load()
    for y in range(h):
        for x in range(w):
            k=3
            if kind=='plaster':
                k=3+int(big[y,x]>.66)-int(big[y,x]<.24)
                if n[y,x]>.985:k-=1
            elif kind=='brick':
                ro=y//4; s=x+(ro%2)*4; b=r_hash(ro,s//8,seed)
                k=3+(b>.75)-(b<.22)
                if y%4==3 or s%8==7:k=1
                elif y%4==0:k+=1 if b>.4 else 0
            elif kind=='stone':
                ro=y//7; s=x+(ro%2)*6+int(r_hash(ro,9,seed)*5); b=r_hash(ro,s//12,seed)
                k=3+(b>.65)-(b<.3)
                if y%7==6 or s%12==11:k=1
                elif y%7==0 or s%12==0:k=min(5,k+1)
            elif kind=='plank':
                c=x//6; b=r_hash(c,1,seed); k=3+(b>.7)-(b<.3)
                if x%6==5:k=1
                elif x%6==0:k+=1
                elif r_hash(c*7+x%6,y//5,seed)>.82:k-=1
            elif kind=='log':
                ro=y//6; k=[4,4,3,3,2,1][y%6]
                if r_hash(ro,x//7,seed)>.8:k-=1
            if y<3:k-=2
            elif y<6:k-=1
            if x<2:k=min(5,k+1) if y>=3 else k
            if x>w-4:k-=1
            px[x0+x,y0+y]=(*rp[max(0,min(5,k))],255)
def r_hash(a,b,c):
    v=math.sin(a*127.1+b*311.7+c*74.7)*43758.5453; return v-math.floor(v)

def rect(d,x,y,w,h,c): d.rectangle((x,y,x+w-1,y+h-1),fill=(*c,255))

def window(d,x,y,w,h,frame,glow=False,shut=None,box=False,arch=False):
    if shut:
        for sx in (x-6,x+w+1):
            rect(d,sx,y,5,h,shut[2]); rect(d,sx,y,1,h,shut[4]); rect(d,sx+4,y,1,h,shut[0])
            for yy in range(y+2,y+h-1,3): rect(d,sx+1,yy,3,1,shut[1])
    rect(d,x-1,y-1,w+2,h+2,INK)
    rect(d,x,y,w,h,frame)
    g=ramp('c26a2f','f2a63f','ffd66b','fff3b8') if glow else ramp('1f3b66','356a94','5fa6bd','c2ecea')
    rect(d,x+1,y+1,w-2,h-2,g[1])
    for yy in range(h-2):
        for xx in range(w-2):
            s=(xx+yy)%9
            if yy<2: c=g[0]
            elif s in(2,3): c=g[3]
            elif s in(1,4): c=g[2]
            else: continue
            d.point((x+1+xx,y+1+yy),fill=(*c,255))
    rect(d,x+w//2,y,1,h,frame); rect(d,x,y+h//2,w,1,frame)
    if arch:
        for p in((x-1,y-1),(x+w,y-1)): d.point(p,fill=(0,0,0,0))
        rect(d,x,y-2,w,1,INK); rect(d,x+1,y-1,w-2,1,frame)
    rect(d,x-2,y+h,w+4,2,WALLW[4]); rect(d,x-2,y+h+2,w+4,1,INK)
    if box:
        rect(d,x-2,y+h+1,w+4,4,WOOD[2]); rect(d,x-2,y+h+4,w+4,1,WOOD[0])
        r=random.Random(x*7+y)
        for i in range(x-2,x+w+2):
            d.point((i,y+h),fill=(*LEAF[r.choice((1,2,3))],255))
            d.point((i,y+h-1),fill=(*r.choice((ROSA[3],ROSA[4],IPE[3],LEAF[3],LEAF[2])),255))
            if r.random()<.4:d.point((i,y+h-2),fill=(*r.choice((ROSA[2],ROSA[4],IPE[4])),255))

def door(d,x,y,w,h,rp,arch=True,double=False):
    rect(d,x-2,y-2,w+4,h+2,INK); rect(d,x-1,y-1,w+2,h+1,STONE[3])
    rect(d,x,y,w,h,rp[2])
    for i in range(0,w,3): rect(d,x+i,y,1,h,rp[1])
    rect(d,x,y,w,2,rp[0]); rect(d,x,y+h-4,w,1,rp[3])
    if arch:
        for p in((x-2,y-2),(x+w+1,y-2)): d.point(p,fill=(0,0,0,0))
        rect(d,x+1,y+3,w-2,max(3,h//3),rp[0]); rect(d,x+2,y+4,w-4,max(1,h//3-2),IPE[3])
        rect(d,x+2,y+4,w-4,1,IPE[5])
    if double:
        rect(d,x+w//2,y,1,h,INK); d.point((x+w//2-2,y+h//2+2),fill=(*IPE[4],255)); d.point((x+w//2+2,y+h//2+2),fill=(*IPE[4],255))
    else: rect(d,x+w-4,y+h//2+2,2,2,IPE[4])
    rect(d,x-3,y+h,w+6,2,STONE[4]); rect(d,x-4,y+h+2,w+8,2,STONE[3]); rect(d,x-4,y+h+4,w+8,1,STONE[1])

ICON={
'casa':["..r..r..",".rRrrRr.","rRRrrrrr","rRrrrrrr",".rrrrrr.","..rrrr..","...rr..."],
'livro':["........","bbb.bbb.","bwwbwwb.","bwgbwgb.","bwwbwwb.","bwgbwgb.","bbbbbbb.","...b...."],
'engrenagem':["..k.k...",".kkkkk..","kkyyykk.",".ky.yk..","kkyyykk.",".kkkkk..","..k.k..."],
'estrela':["...y....","...Y....",".yYYYy..","..YYY...","..Y.Y...",".y...y.."],
'trem':['..kkk...','.kkykk..','kkkkkkk.','kcckcck.','kcckcck.','rrrrrrr.','.k.k.k..','k..k..k.']}
IPAL={'r':(208,60,74),'R':(255,158,150),'b':INDIGO[1],'w':(255,250,235),'g':INDIGO[4],'k':METAL[1],'y':IPE[2],'Y':IPE[3],'c':(150,214,225)}
def sign(d,im,x,y,icon,rp=WOOD):
    """Placa pendurada com icone: identifica o predio sem depender so da cor."""
    rect(d,x+3,y-3,1,3,METAL[1]); rect(d,x+10,y-3,1,3,METAL[1])
    rect(d,x-1,y-1,16,13,INK); rect(d,x,y,14,11,WOOD[4]); rect(d,x,y,14,1,WOOD[5]); rect(d,x,y+10,14,1,WOOD[2])
    rect(d,x+1,y+1,12,9,(255,244,214)); ic=pixmap(ICON[icon],IPAL); im.paste(ic,(x+3,y+2),ic)

def gable(im,d,cx,eave,half,rise,depth,rp,seed,wallfn=None,ov=4):
    """Empena frontal com as duas aguas recuando para o fundo."""
    top=eave-rise
    L=[(cx-half-ov,eave+2),(cx,top),(cx,top-depth),(cx-half-ov,eave+2-depth)]
    R=[(cx+half+ov,eave+2),(cx,top),(cx,top-depth),(cx+half+ov,eave+2-depth)]
    tiles(im,L,rp,seed,base=3,slant=0); tiles(im,R,rp,seed+1,base=2,slant=0)
    if wallfn:
        tmp=Image.new('RGBA',im.size); wallfn(tmp,(cx-half,top,cx+half,eave+2))
        m=Image.fromarray((fill_poly(im.size,[(cx-half,eave+2),(cx,top+3),(cx+half,eave+2)])*255).astype('u1'))
        im.paste(tmp,(0,0),m)
    for t,c in((0,rp[0]),(1,rp[4]),(2,rp[3]),(3,rp[2]),(4,rp[0])):
        d.line((cx-half-ov,eave+2+t-2,cx,top+t-2),fill=(*c,255)); d.line((cx,top+t-2,cx+half+ov,eave+2+t-2),fill=(*(c if t in(0,4) else rp[max(0,3-t)+1]),255))
