"""Gera todos os assets do jogo em public/assets. Uso: npm run arte"""
import json, os, sys
sys.dont_write_bytecode=True; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import vila as V
from interiores import *; from gente import *; from natureza import *; import moveis as M
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','public','assets'); os.makedirs(OUT,exist_ok=True)
SPR={}; HASH={}
def reg(nome,s):
    h=(s.size,s.tobytes())
    if nome is None:
        if h in HASH: return HASH[h]
        nome=f'obj{len(SPR)}'
    if nome in SPR: return nome
    SPR[nome]=s; HASH[h]=nome; return nome
def vento(s):
    """Segundo quadro da copa: o alto da arvore cede 1 px."""
    a=np.asarray(s).copy(); h=a.shape[0]; n=int(h*.52); b=a.copy()
    for y in range(n): 
        if (y//5)%3!=2 or y<n*.5: b[y]=np.roll(a[y],1,0)
    return Image.fromarray(b)
def retangulos(blk,S=4):
    """Decompoe a mascara de colisao em retangulos (celulas de 4 px)."""
    h,w=blk.shape; g=blk[:h//S*S,:w//S*S].reshape(h//S,S,w//S,S).mean((1,3))>=.5; R=[]; ab={}
    for y in range(g.shape[0]+1):
        runs=set()
        if y<g.shape[0]:
            x=0
            while x<g.shape[1]:
                if g[y,x]:
                    x0=x
                    while x<g.shape[1] and g[y,x]: x+=1
                    runs.add((x0,x))
                else: x+=1
        for k in [k for k in ab if k not in runs]: y0=ab.pop(k); R.append((k[0]*S,y0*S,k[1]*S,y*S))
        for k in runs: ab.setdefault(k,y)
    return R
def prop(**k): return [dict(name=n,type='string' if isinstance(v,str) else 'bool' if isinstance(v,bool) else 'float',value=v) for n,v in k.items() if v is not None]
def salvar_tmj(nome,fundo,w,h,objs,cols,inter,npcs,entradas,saidas,extra=()):
    uid=[0]
    def o(**k): uid[0]+=1; return dict(id=uid[0],rotation=0,visible=True,width=0,height=0,**k)
    def cam(i,n,l): return dict(id=i,name=n,type='objectgroup',draworder='index',objects=l,opacity=1,visible=True,x=0,y=0)
    L=[dict(id=1,name='fundo',type='imagelayer',image=f'{nome}.png',opacity=1,visible=True,x=0,y=0),
     cam(2,'objetos',[o(name=n,type='objeto',x=x,y=y,point=True,properties=prop(z=z or None)) for n,x,y,z in objs]),
     cam(3,'colisoes',[{**o(name='',type='colisao',x=a,y=b),'width':c-a,'height':d-b} for a,b,c,d in cols]),
     cam(4,'interacoes',[o(name=a,type=t,x=x,y=y,point=True,properties=prop(raio=r)) for t,a,x,y,r in inter]),
     cam(5,'moradores',[o(name=f,type=s,x=x,y=y,point=True,properties=prop(rota=r or None)) for f,s,x,y,r in npcs]),
     cam(6,'entradas',[o(name=n,type='entrada',x=x,y=y,point=True) for n,x,y in entradas]),
     cam(7,'portas',[{**o(name=n,type='porta',x=a,y=b),'width':c-a,'height':d-b} for n,a,b,c,d in saidas])]
    m=dict(type='map',version='1.10',tiledversion='1.11.0',orientation='orthogonal',renderorder='right-down',infinite=False,width=w//16,height=h//16,tilewidth=16,tileheight=16,nextlayerid=8,nextobjectid=uid[0]+1,tilesets=[],layers=L)
    json.dump(m,open(f'{OUT}/{nome}.tmj','w',encoding='utf8'),ensure_ascii=False,indent=1); fundo.convert('RGB').quantize(256,dither=0).save(f'{OUT}/{nome}.png',optimize=True)
# ---------- vila ----------
a=np.asarray(V.base).astype('f4'); s=V.sombra[...,None]; a[...,:3]=a[...,:3]*(1-s)+np.array([44,38,92])*s; terreno=Image.fromarray(a.astype('u1'))
objs=[]
for n,sp,x,y,z in V.OBJ:
    if n and n.startswith('arv_'): reg(n+'_0',sp); reg(n+'_1',vento(sp)); n+='_0'
    elif n=='fonte': n='fonte_0'
    else: n=reg(n,sp)
    objs.append((n,x,y,z))
base=V.fonte()
for q in range(4):
    f=base.copy(); d=ImageDraw.Draw(f)
    for i,(x,y,w) in enumerate(((15,33,8),(43,35,9),(21,45,9),(37,47,8),(12,40,5),(49,42,5))):
        rect(d,x,y,w,1,WATER[3]); rect(d,x+(q+i)%4-1,y,w-(q+i)%3*2,1,WATER[5])
    for sx in(-1,1):
        for y in range(18,37): d.point((round(33.5+sx*(13+(y-18)*.12)),y),fill=(*WATER[5 if (y+4-q)%4 in(0,1) else 4],255))
    r=10+q*3; rect(d,24,35,20,8,WATER[3]) if 0 else None; d.ellipse((33.5-r,39-r*.42,33.5+r,39+r*.42),outline=(*WATER[5 if q<2 else 4],255)); p=base.crop((29,0,39,40)); f.alpha_composite(p,(29,0)); reg(f'fonte_{q}',f)
Wm=V.lago<-9; rr=random.Random(4); pts=[(x,y,rr.randrange(4),rr.randrange(4,10)) for x,y in ((rr.randrange(232,414),rr.randrange(356,398)) for _ in range(150)) if Wm[y,x] and Wm[y,min(767,x+9)] and not 340<x+5<372]
for q in range(4):
    im,d=new(190,56)
    for x,y,f,w in pts:
        e=(q+f)%4
        if e<2: rect(d,x-228+e,y-350,w-e*2,1,WATER[4]); rect(d,x-227+e*2,y-351,max(1,w-5),1,WATER[5])
    reg(f'lago_{q}',im)
P=V.PRED
portas=[('casa',120,168),('biblioteca',384,158),('oficina',628,168),('centro',128,350),('estacao',624,372)]
vint=[('porta',n,x,y,18) for n,x,y in portas]+[('fala','placa',338,270,22),('fala','fonte',410,288,20),('fala','horta',100,214,20),('fala','trem',500,388,24),('janela','contato',146,190,16)]
vint+=[('item','petala',250,280,16),('item','pedra',356,362,14),('item','parafuso',586,178,16),('item','marcador',300,194,16),('item','bilhete',700,384,16)]
vint+=[('assento',f'baixo@{x},{y-1},{y+1}',x,y+7,12) for x,y in V.BANCOS]
vnpc=[('iris','iris',296,262,14),('luna','luna',452,262,0),('teo','teo',226,352,20),('nina','nina',356,352,0),('caio','caio',586,386,36),('faisca','robo',690,196,18),('gato','gato',176,232,24)]
blk=np.zeros((V.H,V.W),bool)
for x0,y0,x1,y1 in V.COL: blk[max(0,int(y0)):max(0,int(y1)),max(0,int(x0)):max(0,int(x1))]=True
blk|=V.lago<1; blk[338:366,346:366]=False; blk[366:370,340:372]=True; blk[:100]=True; blk[395:]=True; blk[:,:22]=True; blk[:,-22:]=True
salvar_tmj('vila',terreno,V.W,V.H,objs,retangulos(blk),vint,vnpc,[('inicio',384,304)]+[(n,x,y+4) for n,x,y in portas],[(n,x-9,y-8,x+9,y) for n,x,y in portas])
m=terreno.copy()
for n,x,y,z in sorted(objs,key=lambda o:o[2]+o[3]):
    q=SPR[n]; X,Y=int(x-q.width/2),int(y-q.height); m.alpha_composite(q,(max(0,X),max(0,Y)),(max(0,-X),max(0,-Y)))
m.convert('RGB').quantize(256,dither=0).save(f'{OUT}/mapa.png',optimize=True)
# ---------- interiores ----------
for f in SALAS:
    s=f(); ob=[(reg(n,sp),x,y,z) for n,sp,x,y,z in s.obj]; b=np.zeros((IH,IW),bool)
    for x0,y0,x1,y1 in s.col: b[max(0,int(y0)):max(0,int(y1)),max(0,int(x0)):max(0,int(x1))]=True
    salvar_tmj(s.nome,s.im,IW,IH,ob,retangulos(b),s.it,s.npc,[('porta',168,204)],[('vila',152,213,184,224)])
reg('VITRINE_vazia',M.vitrine(False)); reg('TROFEUS_vazia',M.trofeus(False)); reg('estante_vazia',M.estante(56,84,9,WOOD,OCHRE,.9)); reg('BANCADA_vazia',M.bancada(0))
for q in range(4): reg(f'engrenagens_{q}',M.engrenagens(q))
for n,fn in dict(gato=gato,robo=robo,cachorro_dorme=M.cachorro_dorme).items(): reg(n,fn())
# itens, marcadores e particulas
def item(rows,p): return outline(pixmap(rows,p))
I={'i':IPE[3],'I':IPE[5],'o':IPE[1],'s':STONE[3],'S':STONE[5],'d':STONE[1],'m':METAL[3],'M':METAL[5],'n':METAL[1],'r':TERRA[3],'R':TERRA[5],'b':TEAL[3],'B':TEAL[5],'w':WALLW[5]}
reg('item_petala',item(["..ii....",".iIIi...","iIIIii..","iIiiiio.",".iiiioo.","..iooo.."],I)); reg('item_pedra',item(["..sSs..",".sSSsd.","sSSssdd","sssssdd",".ddddd."],I)); reg('item_parafuso',item([".mMMm.","mMnnMm",".mMMm.","..mn..","..Mm..","..mn..","...m.."],I)); reg('item_marcador',item(["rrrr","rRRr","rrrr","rRRr","rrrr","rrrr","r..r"],I)); reg('item_bilhete',item(["bbbbbbbb","bBBwwBbb","bbwwwwbb","bBBwwBbb","bbbbbbbb"],I))
reg('marcador',item(["..iii..",".iIIIi.","iIIwIIi","iIwwwIi","iIIwIIo",".iIIIo.","..ioo..","...o..."],I))
reg('brilho_0',pixmap(["...w...","...w...","..wIw..","wwIIIww","..wIw..","...w...","...w..."],I)); reg('brilho_1',pixmap([".......",".......","...w...","..wIw..","...w...",".......","......."],I))
for i,c in enumerate((IPE,ROSA,LILAC,LEAF)): reg(f'folha{i}_0',pixmap(["aa.",".ab"],{'a':c[4],'b':c[2]})); reg(f'folha{i}_1',pixmap([".a","ab"],{'a':c[4],'b':c[3]}))
for i,c in enumerate((ROSA,LILAC,IPE)): reg(f'borboleta{i}_0',pixmap(["a...a","aa.aa",".aka.","aakaa"],{'a':c[4],'k':INK})); reg(f'borboleta{i}_1',pixmap([".a.a.",".aka.",".aka.",".aka."],{'a':c[3],'k':INK}))
for i,r in enumerate((3,4,5)): im,d=new(r*2+1,r*2+1); d.ellipse((0,0,r*2,r*2),fill=(*WALLW[4],255)); d.ellipse((0,0,r*2-2,r*2-2),fill=(*WALLW[5],255)); reg(f'fumaca{i}',im)
im,d=new(18,7); d.ellipse((0,0,17,6),fill=(30,16,50,90)); reg('sombra',im)
for n,(p,*o) in PESSOAS.items():
    f=folha(p,*o)
    for i in range(15): reg(f'{n}_{i}',f.crop((i*QW,0,i*QW+QW,QH)))
# ---------- visitante ----------
# Folhas de base (corpo x modelo x textura do cabelo), sem mochila, corado ou acessorios.
# Roupas e acessorios viram camadas: o que muda em relacao a base, recortado; APAGA marca pixel que some.
# No navegador: base + camadas escolhidas, depois troca das cores de base pelas escolhidas.
APAGA=(255,0,255)
VPAL=pal(CAST,CLARA,LILAC,saia=JEANS); VPAL.update(F=VPAL['E'],G=METAL[1],O=METAL[0],R=PLUM[3],r=PLUM[2],U=TEAL[3],u=TEAL[2],V=TEAL[4])
def vfolha(corpo='mulher',modelo='curto',textura='liso',baixo=False,mochila=False,corar=False,enfeites=()):
    return folha(VPAL,modelo,baixo,mochila,corpo=='homem',textura,corar,tuple(enfeites))
for g in ('mulher','homem'):
    for m in MODELOS:
        for t in TEXTURAS:
            f=vfolha(g,m,t)
            for i in range(15): reg(f'visitante_{g}_{m}_{t}_{i}',f.crop((i*QW,0,i*QW+QW,QH)))
# ordem de desenho: de baixo para cima
CAMADAS=dict(saia=dict(baixo=True),bermuda=dict(baixo='bermuda'),mochila=dict(mochila=True),bochechas=dict(corar=True),
             sardas=dict(enfeites=['sardas']),oculos_redondos=dict(enfeites=['oculos_redondos']),oculos_escuros=dict(enfeites=['oculos_escuros']),
             laco=dict(enfeites=['laco']),gorro=dict(enfeites=['gorro']),bone=dict(enfeites=['bone']),palha=dict(enfeites=['palha']))
REGIAO=dict(gorro=CHAPEU_LINHAS,bone=CHAPEU_LINHAS,palha=CHAPEU_LINHAS)  # linhas da cabeca que a camada substitui por inteiro
def diferenca(ref,var,regiao=0):
    ra,va=np.asarray(ref),np.asarray(var); quadros=[]
    for i in range(15):
        a,b=ra[:,i*QW:(i+1)*QW],va[:,i*QW:(i+1)*QW]; dif=(a!=b).any(-1)
        if regiao:   # do contorno de cima ate a linha `regiao` do molde, tudo vem da camada
            topo=int(np.nonzero(a[...,3].any(1))[0][0]); dif[:topo+1+regiao]=True
        if not dif.any(): quadros.append(None); continue
        out=np.zeros_like(b); out[dif]=b[dif]; out[dif&(b[...,3]==0)]=(*APAGA,255)
        ys,xs=np.nonzero(dif); y0,x0=int(ys.min()),int(xs.min())
        quadros.append((x0,y0,Image.fromarray(out[y0:ys.max()+1,x0:xs.max()+1])))
    return quadros
def compor(base,camadas):
    a=np.asarray(base).copy()
    for q in camadas:
        for i,c in enumerate(q):
            if not c: continue
            x0,y0,im=c; o=np.asarray(im); h,w=o.shape[:2]; reg_=a[y0:y0+h,i*QW+x0:i*QW+x0+w]; m=o[...,3]>0
            apaga=m&(o[...,:3]==APAGA).all(-1); reg_[m]=o[m]; reg_[apaga]=0
    return a
# Cada camada e calculada contra todas as bases; quando o resultado muda (ex.: mochila com cabelo nos ombros),
# vira uma variante `nome~k`, e `usos` diz qual base usa qual variante. Assim a soma e exata para qualquer cabelo.
BASES={f'{g}_{m}_{t}':vfolha(g,m,t) for g in ('mulher','homem') for m in MODELOS for t in TEXTURAS}
CAM={}; desloc={}; usos={}
for n,k in CAMADAS.items():
    vistas={}
    for chave,base in BASES.items():
        g,m,t=chave.split('_'); q=diferenca(base,vfolha(g,m,t,**k),REGIAO.get(n,0))
        assinatura=tuple((c[0],c[1],c[2].size,c[2].tobytes()) if c else None for c in q)
        if assinatura not in vistas:
            v=len(vistas); vistas[assinatura]=v; nome=n if v==0 else f'{n}~{v}'; desloc[nome]=[[c[0],c[1]] if c else None for c in q]
            for i,c in enumerate(q):
                if c: reg(f'visitante_camada_{nome}_{i}',c[2])
        v=vistas[assinatura]; CAM[n,chave]=q
        if v: usos.setdefault(n,{})[chave]=f'{n}~{v}'
def confere():
    pior=0
    for chave,base in BASES.items():
        g,m,t=chave.split('_')
        for combo in ([],*([c] for c in CAMADAS),['saia','mochila','bochechas','sardas','oculos_redondos','gorro'],['bermuda','mochila','oculos_escuros','palha'],['saia','bochechas','sardas','laco'],['mochila','bone','sardas']):
            k=dict(baixo=False,mochila=False,corar=False,enfeites=[])
            for c in combo:
                for a,b in CAMADAS[c].items(): k[a]=k[a]+b if a=='enfeites' else b
            real=np.asarray(vfolha(g,m,t,**k)); feito=compor(base,[CAM[c,chave] for c in sorted(combo,key=list(CAMADAS).index)])
            erro=int(((real!=feito).any(-1)).sum()); pior=max(pior,erro)
            if erro: print('  diferenca',chave,combo,erro,'px')
    return pior
if '--conferir' in sys.argv: print('pior diferenca:',confere(),'px')
hexa=lambda c:'#%02x%02x%02x'%tuple(c[:3])
def cabelo(r): return [r[0],r[1],claro(r[1])]
def pele(r): return list(r[:4])
def roupa(r): return [r[3],r[4],r[2]]
def baixo(c): return [c,escuro(c,.68),escuro(c,.72)]
def mochila(r): return [r[2],r[4]]
def chapeu(r): return [r[3],r[2],r[4]]
def laco_(r): return [r[3],r[2]]
ROSA_C=ramp('7a2f55','b0507e'); AZUL_C=ramp('233a66','3d5d99')
PERS=dict(base=dict(cabelo=cabelo(CAST),pele=pele(CLARA),roupa=roupa(LILAC),olhos=[O_AGUA],baixo=baixo(JEANS),sapato=[VPAL['W'],VPAL['w']],
                    mochila=[VPAL['B'],VPAL['b']],chapeu=[VPAL['U'],VPAL['u'],VPAL['V']],oculos=[VPAL['G']],laco=[VPAL['R'],VPAL['r']]),
  opcoes=dict(olhos=dict(castanhos=[O_CAST],escuros=[O_ESC],verdes=[O_VERDE],azuis=[O_AZUL],cinzas=[O_CINZA],agua=[O_AGUA]),
              cabelo=dict(castanho_claro=cabelo(CASTCL),castanho=cabelo(CAST),preto=cabelo(PRETO),loiro=cabelo(LOIRO),ruivo=cabelo(RUIVO),rosa=cabelo(ROSA_C),azul=cabelo(AZUL_C),grisalho=cabelo(GRIS)),
              pele=dict(porcelana=pele(PORCELANA),clara=pele(CLARA),bege=pele(BEGE),morena=pele(MORENA),canela=pele(CANELA),escura=pele(ESCURA),retinta=pele(RETINTA)),
              roupa=dict(lilas=roupa(LILAC),rosa=roupa(ROSA),verde=roupa(MOSS),azul=roupa(AZUL),amarela=roupa(OCHRE),vermelha=roupa(TERRA)),
              baixo=dict(jeans=baixo(JEANS),caqui=baixo(CAQUI),grafite=baixo(GRAFITE),marrom=baixo(MARROM),verde=baixo(MOSS[2]),vinho=baixo(PLUM[2])),
              sapato=dict(marrom=[VPAL['W'],VPAL['w']],preto=[hx('3c3a52'),hx('2a2838')],branco=[hx('ece6da'),hx('b9b2bd')],vermelho=[TERRA[2],TERRA[1]],azul=[INDIGO[3],INDIGO[2]],amarelo=[IPE[2],IPE[1]]),
              mochila=dict(terracota=mochila(TERRA),azul=mochila(AZUL),verde=mochila(MOSS),amarela=mochila(OCHRE),lilas=mochila(LILAC),rosa=mochila(ROSA)),
              chapeu=dict(palha=chapeu(OCHRE),vermelho=chapeu(TERRA),azul=chapeu(INDIGO),verde=chapeu(MOSS),rosa=chapeu(ROSA),cinza=chapeu(METAL)),
              oculos=dict(preto=[hx('2b2036')],marrom=[WOOD[2]],dourado=[IPE[2]],vermelho=[TERRA[2]],azul=[INDIGO[2]]),
              laco=dict(vermelho=laco_(TERRA),rosa=laco_(ROSA),azul=laco_(AZUL),amarelo=laco_(IPE),lilas=laco_(LILAC),verde=laco_(MOSS))))
TROCAM='Hhg' 'Sspm' 'CcD' 'Kk' 'i' 'Jj' 'Ww' 'Bb' 'G' 'Rr' 'UuV'
outras=set(map(tuple,(v for k,v in VPAL.items() if k not in TROCAM)))|{(44,24,42),APAGA}
bases=[tuple(c) for l in PERS['base'].values() for c in l]
assert len(set(bases))==len(bases) and not set(bases)&outras, 'cores de base repetidas'
json.dump(dict(base={p:[hexa(c) for c in l] for p,l in PERS['base'].items()},opcoes={p:{o:[hexa(c) for c in l] for o,l in d.items()} for p,d in PERS['opcoes'].items()},
               apaga=hexa(APAGA),camadas=desloc,usos=usos),open(f'{OUT}/personagem.json','w'),indent=1)
# ---------- atlas ----------
A=1024; x=y=m=0; F={}; at=Image.new('RGBA',(A,A),(0,0,0,0))
for n,s in sorted(SPR.items(),key=lambda k:(-k[1].height,k[0])):
    if x+s.width+2>A: x=0;y+=m+2;m=0
    at.paste(s,(x,y)); F[n]=dict(frame=dict(x=x,y=y,w=s.width,h=s.height)); x+=s.width+2; m=max(m,s.height)
at=at.crop((0,0,A,y+m+2)); at.save(f'{OUT}/atlas.png',optimize=True); json.dump(dict(frames=F,meta=dict(image='atlas.png',size=dict(w=at.width,h=at.height),scale='1')),open(f'{OUT}/atlas.json','w'))
print(len(F),'sprites, atlas',at.size)

ic=Image.new('RGBA',(32,32),(0,0,0,0)); g=SPR['giovana_0'].crop((2,1,18,17)); d=ImageDraw.Draw(ic); d.rectangle((0,0,31,31),fill=(*LEAF[4],255)); ic.alpha_composite(g.resize((32,32),0)); ic.resize((64,64),0).save(f'{OUT}/icone.png')
