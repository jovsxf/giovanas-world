"""Vila: terreno, objetos e colisoes do mapa principal. Importado por gerar_jogo.py."""
import json, os, sys, heapq
sys.dont_write_bytecode=True
from px import *; from predios import *; from gente import *; from natureza import *
T=16; GW,GH=48,32; W,H=GW*T,GH*T
R=random.Random(7); N=noise(W,H,7,1)*.6+noise(W,H,3,2)*.4
Y,X=np.mgrid[0:H,0:W].astype('f4')

# ---------- mascaras do terreno ----------
def seg(x0,y0,x1,y1,w):
    dx,dy=x1-x0,y1-y0; t=np.clip(((X-x0)*dx+(Y-y0)*dy)/(dx*dx+dy*dy+1e-6),0,1)
    return np.sqrt((X-x0-t*dx)**2+(Y-y0-t*dy)**2)-w/2
def poly(pts,w): return np.minimum.reduce([seg(*a,*b,w) for a,b in zip(pts,pts[1:])])
PCX,PCY=384,254
plaza=(np.sqrt(((X-PCX)/124)**2+((Y-PCY)/80)**2)-1)*95
cam=[poly([(120,164),(120,186),(190,194),(262,214),(330,240)],28),
     poly([(384,148),(384,200)],34),
     poly([(644,164),(644,186),(580,196),(506,214),(440,240)],28),
     poly([(128,346),(150,358),(214,346),(250,304),(310,280)],28),
     poly([(470,290),(500,316),(512,366),(520,384)],28)]
path=np.minimum.reduce(cam)+(N-.5)*9
plz=plaza+(N-.5)*3
lago=(np.sqrt(((X-330)/84)**2+((Y-377)/24)**2)-1)*28
lago=np.minimum(lago,(np.sqrt(((X-274)/42)**2+((Y-375)/21)**2)-1)*24)+(N-.5)*8
plat=np.maximum(np.abs(X-624)-146,np.abs(Y-382)-14)
TY=422 # topo do leito dos trilhos

img=np.zeros((H,W,3),'u1')
# ---------- grama ----------
big=noise(W,H,46,3)*.65+noise(W,H,17,4)*.35
fine=rng(9).random((H,W))
k=np.full((H,W),2); k[big+(N-.5)*.22>.54]=3; k[big+(N-.5)*.22>.70]=4; k[big+(N-.5)*.2<.33]=1
img[:]=np.array(GRASS,'u1')[k]
def P(x,y,c):
    if 0<=x<W and 0<=y<H: img[int(y),int(x)]=c
livre=(path>3)&(plz>3)&(lago>4)&(plat>2)
for _ in range(5200):
    x,y=R.randrange(2,W-3),R.randrange(3,H-2)
    if not livre[y,x]: continue
    b=k[y,x]; lo,hi=GRASS[max(0,b-1)],GRASS[min(5,b+1)]; t=R.random()
    if t<.42: P(x,y,lo);P(x+1,y-1,lo);P(x-1,y-1,hi)
    elif t<.75: P(x,y,lo);P(x,y-1,lo);P(x-1,y-2,hi);P(x+1,y-2,hi);P(x+2,y,lo)
    elif t<.93: P(x,y,hi);P(x+1,y,hi)
    else:
        c=R.choice((WALLW[4],IPE[4],ROSA[4],LILAC[4])); P(x,y-1,c);P(x-1,y,c);P(x+1,y,c);P(x,y+1,c);P(x,y,IPE[3])

# ---------- pedras (voronoi): praca em aneis, caminhos soltos ----------
def voronoi(pts,mask,rp,seed,gap=1.15,vary=True):
    pts=np.array(pts,'f4'); ys,xs=np.where(mask); r=rng(seed); tone=r.random(len(pts))
    for i in range(0,len(ys),6000):
        yy,xx=ys[i:i+6000],xs[i:i+6000]
        D=np.sqrt((xx[:,None]-pts[None,:,0])**2+((yy[:,None]-pts[None,:,1])*1.18)**2)
        o=np.argpartition(D,1,axis=1)[:,:2]; d=np.take_along_axis(D,o,1); s=d.argsort(1); o=np.take_along_axis(o,s,1); d=np.take_along_axis(d,s,1)
        a=o[:,0]; e=d[:,1]-d[:,0]; px=xx-pts[a,0]; py=yy-pts[a,1]
        q=np.full(len(a),3); q+=tone[a]>.70; q-=tone[a]<.22
        lit=(-px*.5-py*.8); q+=((e<3.1)&(lit>1.2)); q-=((e<3.1)&(lit<-1.4)); q=np.clip(q,1,5); q[e<gap]=1
        img[yy,xx]=np.array(rp,'u1')[q]
# terra batida sob os caminhos
m=(path<0)&(plz>0); dk=np.full((H,W),3); dk[N>.60]=4; dk[N<.36]=2
img[m]=np.array(DIRT,'u1')[dk][m]
pts=[]
for yy in range(0,H,9):
    for xx in range(0,W,12): pts.append((xx+(yy//9%2)*6+R.uniform(-2.5,2.5),yy+R.uniform(-1.8,1.8)))
pts=[p for p in pts if 0<=p[0]<W and 0<=p[1]<H and path[int(p[1]),int(p[0])]<6]
ms=(path<-3.2)&(plz>1); voronoi(pts,ms,STONE,5,1.5)
pts=[(PCX,PCY)]
for i in range(1,17):
    n=max(6,int(i*5.6)); o=R.random()*6.28
    for j in range(n): a=o+j/n*6.283; pts.append((PCX+i*8.4*math.cos(a)*1.0,PCY+i*8.4*math.sin(a)*.66+R.uniform(-.6,.6)))
voronoi(pts,plz<-4,STONE,6,1.0)
m=(plz<0)&(plz>=-4); ang=(np.arctan2((Y-PCY)/80,(X-PCX)/124)*30/math.pi); img[m]=STONE[4]; img[m&(np.abs(ang-np.round(ang))<.07)]=STONE[1]
img[(plz<-3)&(plz>=-4)]=STONE[1]; img[(plz<0)&(plz>=-1.2)]=STONE[2]
# borda da grama sobre o caminho
def borda(f,dark,n=2):
    ins=f<0
    for i in range(1,n+1):
        up=np.zeros_like(ins); up[i:]=~ins[:-i]; img[ins&up]=dark
    e=np.zeros_like(ins); e[:,1:]|=~ins[:,:-1]; e[:,:-1]|=~ins[:,1:]; e[:-1]|=~ins[1:]; img[ins&e]=dark
pu=np.minimum(path,plz)
ins=(pu<0)&(plz>0); up=np.zeros_like(ins); up[2:]=pu[:-2]>=0; img[ins&up]=DIRT[1]
e=np.zeros_like(ins); e[:,1:]|=pu[:,:-1]>=0; e[:,:-1]|=pu[:,1:]>=0; e[:-1]|=pu[1:]>=0; img[ins&e]=DIRT[2]
out=(pu>=0)&(pu<1.5); img[out]=GRASS[1]
for _ in range(900):
    x,y=R.randrange(2,W-3),R.randrange(3,H-3)
    if abs(pu[y,x])<2.4 and plz[y,x]>2: P(x,y,GRASS[2]);P(x,y-1,GRASS[3]);P(x+1,y,GRASS[1]);P(x-1,y-1,GRASS[4])

# ---------- lago ----------
wm=lago<0; dep=-lago; q=np.full((H,W),3); q[dep>7]=2; q[dep>17]=1; q[(N>.64)&(dep>4)]+=1; img[wm]=np.array(WATER,'u1')[q][wm]
for i in range(1,8):
    up=np.zeros_like(wm); up[i:]=~wm[:-i]; img[wm&up]=DIRT[1] if i<6 else (WATER[0])
up=np.zeros_like(wm); up[2:]=~wm[:-2]; img[wm&up]=DIRT[2]
e=np.zeros_like(wm); e[:,2:]|=~wm[:,:-2]; e[:,:-2]|=~wm[:,2:]; e[:-2]|=~wm[2:]; u7=np.zeros_like(wm); u7[7:]=~wm[:-7]; img[wm&e&~u7]=WATER[5]
img[(lago>=0)&(lago<1.6)]=GRASS[0]
for _ in range(60):
    x,y=R.randrange(236,412),R.randrange(360,400)
    if dep[y,x]>9 and dep[y-8,x]>2:
        for i in range(R.randrange(3,9)):
            if dep[y,x+i]>4: P(x+i,y,WATER[4])
        P(x+1,y-1,WATER[5]);P(x+2,y-1,WATER[5])

# ---------- plataforma e trilhos ----------
for y in range(368,402):
    for x in range(478,768):
        yy=y-368
        if yy<27: c=STONE[4] if ((x//16+yy//9)%2) else STONE[3]; c=STONE[2] if yy%9==8 or x%16==15 else c
        else: c=STONE[[5,2,1,1,1,0,0][yy-27]]
        if 20<=yy<24: c=IPE[3] if (x//6)%2 else IPE[2]
        if x<480: c=STONE[1]
        img[y,x]=c
for y in range(TY-18,TY+22):
    for x in range(W):
        v=fine[y//2,x//2]; edge=min(y-(TY-18),TY+21-y); 
        if edge<3 and fine[y,x]>.3+edge*.2 : continue
        img[y,x]=STONE[1 if v<.3 else 2 if v<.75 else 3]
for x in range(2,W,10):
    for y in range(TY-12,TY+16):
        for i in range(6): P(x+i,y,WOOD[[3,3,2,2,2,1][i]] if y<TY+14 else WOOD[0])
for ry in(TY-7,TY+9):
    for x in range(W): P(x,ry,METAL[5]);P(x,ry+1,METAL[3]);P(x,ry+2,METAL[1]);P(x,ry+3,WOOD[0])

# ---------- objetos ----------
base=Image.fromarray(img).convert('RGBA'); sombra=np.zeros((H,W),'f4'); OBJ=[]; COL=[]; LUZ=[]
def som(cx,cy,rx,ry,a=.34):
    global sombra; sombra=np.maximum(sombra,np.where(((X-cx)/rx)**2+((Y-cy)/ry)**2<1,a,0))
def somp(pts,a=.34):
    global sombra; sombra=np.maximum(sombra,fill_poly((W,H),pts)*a)
BANCOS=[]
def put(s,cx,by,col=None,sh=None,z=0,nome=None):
    OBJ.append((nome,s,int(cx-s.width/2)+s.width/2,int(by),z))
    if col: COL.append((cx-col[0]/2,by-col[1],cx+col[0]/2,by))
    if sh: som(cx+sh[0]*.14,by-sh[1]*.45,sh[0],sh[1])
def pred(f,cx,by,w,prof):
    s=f(); put(s,cx,by,nome=f.__name__); COL.append((cx-w/2,by-prof,cx+w/2,by-2)); somp([(cx-w/2+2,by),(cx+w/2,by),(cx+w/2+15,by-9),(cx+w/2+15,by-48),(cx+w/2,by-56)])
PRED={'casa':(120,162),'biblioteca':(384,152),'oficina':(644,162),'centro':(128,344),'estacao':(624,368)}
pred(casa,*PRED['casa'],102,54); pred(biblioteca,*PRED['biblioteca'],134,70); pred(oficina,*PRED['oficina'],122,60); pred(centro,*PRED['centro'],134,60)
pred(estacao,624,366,134,48)

AR={n:[arvore(rp,s+i*11) for i in range(3)] for n,rp,s in(('verde',LEAF,100),('amarelo',IPE,200),('rosa',ROSA,300),('lilas',LILAC,400))}
AC=[araucaria(500+i) for i in range(3)]
def tree(n,x,y):
    i=R.randrange(3); s=(AC if n=='arau' else AR[n])[i]; put(s,x,y,(14,9),(21,8) if n!='arau' else (15,6),nome=f'arv_{n}{i}')
    if n in('amarelo','rosa','lilas'):
        c={'amarelo':IPE,'rosa':ROSA,'lilas':LILAC}[n]
        for _ in range(70):
            a,q=R.random()*6.28,R.random()**.6*36; px_,py_=int(x+q*math.cos(a)),int(y-3+q*.42*math.sin(a))
            if 1<px_<W-2 and 1<py_<H-1 and lago[py_,px_]>0: base.putpixel((px_,py_),(*c[R.choice((2,3,4))],255)); base.putpixel((px_+1,py_),(*c[3],255))
# moldura de mata: fecha o mapa sem criar floresta para atravessar
for x in range(4,W,34):
    if 286<x<482: continue
    tree('arau' if R.random()<.33 else 'verde',x+R.randrange(-4,5),44+R.randrange(-8,9))
for x in(206,236,284,486,522,556): tree(R.choice(('verde','verde','arau')),x,76+R.randrange(-6,8))
for x,y,n in((10,86,'verde'),(6,128,'arau'),(12,170,'verde'),(4,222,'rosa'),(8,262,'verde'),(12,306,'arau'),(8,352,'verde'),(14,394,'verde'),
             (758,84,'verde'),(752,128,'arau'),(760,172,'verde'),(752,220,'lilas'),(760,262,'verde'),(754,304,'arau'),(760,344,'verde'),
             (216,154,'amarelo'),(270,172,'rosa'),(500,172,'lilas'),(548,152,'amarelo'),(246,262,'amarelo'),(530,268,'rosa'),(462,366,'amarelo'),
             (206,404,'lilas'),(44,398,'amarelo'),(228,130,'verde'),(556,330,'verde'),(706,262,'amarelo')): tree(n,x,y)
for x in range(16,W,36): tree('arau' if x in(88,268,592) else R.choice(('verde','verde','verde','amarelo','rosa','lilas')),x+R.randrange(-6,7),505+R.randrange(0,22))
# praca
POSTE=poste()
put(fonte(),PCX,PCY+22,(64,34),(40,17),nome='fonte'); 
for x,y in((284,226),(484,226),(296,296),(472,296)): put(POSTE,x,y,(6,5),(7,3)); LUZ.append((x,y-30))
for x,y in((332,212),(436,212),(318,318),(424,324)): put(banco(),x,y,(30,9),(17,5)); BANCOS.append((x,y))
put(placa(),338,262,(8,6),(14,5),nome='placa'); 
HORT=[ramp('3a3f8f','5560b4','7688d0','9fb2e6','d0dcf8','ffffff'),ROSA,LILAC]
for x,y,i in((306,204,0),(462,204,1),(276,256,2),(492,256,0),(340,180,1),(430,180,0),(328,166,0),(442,166,2)): put(arbusto(LEAF,x,26,20,HORT[i]),x,y,(22,8),(14,5))
def canteiro(x0,y0,w,h,cs,seed,dens=.5):
    r=random.Random(seed)
    for y in range(y0,y0+h,6):
        for x in range(x0,x0+w,6):
            if r.random()<dens and pu[min(H-1,y),min(W-1,x)]>1 and lago[min(H-1,y),min(W-1,x)]>2: put(flor(r.choice(cs),0,r.random()<.4),x+r.randrange(-1,2),y+r.randrange(-1,2))
canteiro(256,206,36,40,(ROSA,IPE),1); canteiro(486,232,36,30,(LILAC,WALLW,ROSA),2); canteiro(268,310,60,24,(IPE,TERRA),3,.45); canteiro(418,334,50,18,(ROSA,LILAC),4)
# casa
for x in(50,192): put(cerca(2),x,182,(32,6),(17,4))
put(cerca(2),82,182,(32,6),(17,4)); put(cerca(1),158,182,(16,6))
put(correio(),146,184,(8,5),(7,3)); canteiro(60,166,40,8,(ROSA,IPE,LILAC),5,.9); canteiro(140,166,40,8,(ROSA,WALLW),6,.9)
hz=horta(); base.paste(hz,(38,190),hz); COL.append((38,194,92,234)); som(176,231,6,2)
# biblioteca
for x in(300,468): put(arbusto(LEAF,x,28,22),x,158,(24,8),(15,5))
put(banco(),300,186,(30,9),(17,5)); BANCOS.append((300,186)); put(POSTE,356,178,(6,5),(7,3)); put(POSTE,412,178,(6,5),(7,3)); LUZ+=[(356,148),(412,148)]
# oficina
put(caixa(),722,166,(14,10),(10,4)); put(caixa(12,11),724,150); put(barril(),702,168,(12,8),(8,4)); put(caixa(13,12),566,168,(13,9),(9,4)); som(690,194,8,3)
for x,y in((598,176),(612,178)): put(pedra(x),x,y,(12,6),(8,3))
# centro
put(arbusto(LEAF,71,30,22,ROSA),46,356,(24,8),(15,5)); put(arbusto(LEAF,72,30,22,HORT[0]),206,322,(24,8),(15,5)); canteiro(62,352,44,12,(IPE,TERRA,ROSA),7,.8); canteiro(154,350,36,6,(IPE,ROSA),8,.8); put(banco(),86,380,(30,9),(17,5)); BANCOS.append((86,380))
put(POSTE,160,378,(6,5),(7,3)); LUZ.append((160,348))
# estacao
put(POSTE,492,384,(6,5),(7,3)); put(POSTE,748,384,(6,5),(7,3)); LUZ+=[(492,354),(748,354)]; put(banco(),724,384,(30,9),(17,5)); BANCOS.append((724,384)); put(arbusto(LEAF,81,26,20,ROSA),540,362,(22,8),(14,5)); put(arbusto(LEAF,82,26,20,HORT[2]),712,362,(22,8),(14,5))
COL.append((478,395,768,402))
put(trem(),430,TY+14,(172,20),None,nome='trem'); somp([(346,TY+10),(518,TY+10),(526,TY+18),(350,TY+18)],.4)
# lago: deque, taboas, pedras
dk,dd=new(22,30)
for y in range(0,27,4): rect(dd,0,y,22,3,WOOD[4]); rect(dd,0,y,22,1,WOOD[5]); rect(dd,0,y+3,22,1,WOOD[1])
for x in(1,18): rect(dd,x,22,3,8,WOOD[2])
dk=outline(dk); base.paste(dk,(345,342),dk)
for x,y in((292,378),(304,386),(380,376),(264,374),(372,388),(390,383)):
    lp,ld=new(11,6); ld.ellipse((0,0,10,5),fill=(*LEAF[1],255)); ld.ellipse((0,0,10,4),fill=(*LEAF[3],255)); ld.line((5,2,9,0),fill=(*WATER[1],255)); 
    if x%4==0: rect(ld,2,0,3,2,ROSA[4]); rect(ld,3,0,1,1,IPE[4])
    base.paste(lp,(x,y),lp)
for x,y,s in((238,394,1),(412,392,2),(246,362,3),(404,366,4)): put(pedra(s,16,12),x,y,(14,7),(9,4))
for x in(230,236,262,396,402):
    tb,td=new(7,18)
    for i,h in((1,12),(3,17),(5,14)): rect(td,i,18-h,1,h,LEAF[2]); rect(td,i,18-h,1,4,WOOD[2])
    put(outline(tb),x,396+x%5)
for _ in range(34):
    x,y=R.randrange(30,740),R.randrange(90,404)
    if pu[y,x]>8 and lago[y,x]>8 and plat[y,x]>8 and not any(a-6<x<c+6 and b-10<y<d+10 for a,b,c,d in COL): put(flor(R.choice((ROSA,IPE,LILAC,WALLW)),0),x,y)
