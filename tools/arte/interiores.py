"""Cinco interiores. Cada funcao devolve fundo, objetos, colisoes, interacoes e moradores."""
from moveis import *; from natureza import banco,caixa,barril
IW,IH=336,224; PAR=56
class Sala:
    def __init__(s,nome,piso,parede,rodape,seed):
        s.nome=nome; s.im=Image.new('RGBA',(IW,IH),(*hx('1c1430'),255)); s.d=ImageDraw.Draw(s.im); s.obj=[]; s.col=[]; s.it=[]; s.npc=[]; s.sol=[]
        piso(s.im,seed); parede(s.im,seed); d=s.d
        rect(d,6,PAR-9,IW-12,9,rodape[2]); rect(d,6,PAR-9,IW-12,2,rodape[4]); rect(d,6,PAR-1,IW-12,1,rodape[0])
        for y in range(PAR,PAR+7): d.line((6,y,IW-7,y),fill=tuple(int(c*(.72+.04*(y-PAR))) for c in s.im.getpixel((20,y))[:3])+(255,)) if y<PAR+2 else None
        rect(d,0,0,IW,5,rodape[1]); rect(d,0,4,IW,1,rodape[4])
        for x,w in((0,7),(IW-7,7)): rect(d,x,0,w,IH,rodape[1]); rect(d,x+(w-1 if x==0 else 0),5,1,IH-5,rodape[0])
        rect(d,0,IH-9,IW,9,rodape[1]); rect(d,0,IH-9,IW,1,rodape[3]); c=IW//2
        rect(d,c-17,IH-9,34,9,rodape[3]); rect(d,c-14,IH-13,28,13,TERRA[2]); rect(d,c-12,IH-11,24,9,TERRA[4]); rect(d,c-10,IH-9,20,5,TERRA[3])
        s.col+=[(0,0,IW,PAR+4),(0,0,8,IH),(IW-8,0,IW,IH),(0,IH-8,c-16,IH),(c+16,IH-8,IW,IH),(0,IH-1,IW,IH)]
    def chao(s,nome,spr,cx,by,prof=14,larg=None,z=0):
        s.som(cx,by,spr.width*.5,4); s.obj.append((nome,spr,cx,by,z)); w=larg or spr.width-4
        if prof: s.col.append((cx-w/2,by-prof,cx+w/2,by))
    def som(s,cx,by,rx,ry):
        o=Image.new('RGBA',s.im.size,(0,0,0,0)); ImageDraw.Draw(o).ellipse((cx-rx,by-ry-1,cx+rx+3,by+ry-1),fill=(30,16,50,80)); s.im.alpha_composite(o)
    def mur(s,spr,x,y): s.im.alpha_composite(spr,(x,y))
    def luz(s,x,w,y0=PAR+2,y1=150):
        o=Image.new('RGBA',s.im.size,(0,0,0,0)); ImageDraw.Draw(o).polygon([(x,y0),(x+w,y0),(x+w+34,y1),(x+18,y1)],fill=(255,240,180,46)); s.im.alpha_composite(o)
    def tapete(s,x,y,w,h,rp,oval=False):
        d=s.d
        for i,k in((0,1),(1,3),(4,5),(5,2),(8,3)):
            b=(x+i,y+i,x+w-i,y+h-i); (d.ellipse if oval else d.rectangle)(b,fill=(*rp[k],255))
        for xx in range(x+14,x+w-12,12):
            for yy in range(y+13,y+h-10,10):
                if not oval or ((xx-x-w/2)/(w/2))**2+((yy-y-h/2)/(h/2))**2<.6: rect(d,xx,yy,3,1,rp[4]); rect(d,xx+1,yy-1,1,3,rp[4])
        if not oval:
            for yy in range(y+1,y+h,3): rect(d,x-3,yy,3,1,rp[4]); rect(d,x+w+1,yy,3,1,rp[4])
    def inter(s,tipo,alvo,x,y,raio=22): s.it.append((tipo,alvo,x,y,raio))
    def assento(s,lado,cx,by,pe,ix,iy,raio=12):
        """Lugar para sentar: pe e a altura dos pes acima da base do movel; (ix,iy) e onde a jogadora para."""
        s.inter('assento',f'{lado}@{cx},{by-pe},{by+1}',ix,iy,raio)
def tabuas(rp):
    def f(im,seed):
        d=ImageDraw.Draw(im)
        for j,y in enumerate(range(PAR,IH,10)):
            off=int(r_hash(j,3,seed)*60)
            for x in range(-off,IW,60):
                k=3+(r_hash(j,x//60+9,seed)>.65)-(r_hash(j,x//60+9,seed)<.2); rect(d,x,y,60,10,rp[k]); rect(d,x,y,60,1,rp[min(5,k+1)]); rect(d,x,y+9,60,1,rp[1]); rect(d,x+59,y,1,10,rp[1]); d.point((x+2,y+4),fill=(*rp[1],255)); d.point((x+56,y+4),fill=(*rp[1],255))
                for q in range(3): a=int(r_hash(j*9+q,x,seed)*46); rect(d,x+a+4,y+3+q*2,8,1,rp[k-1])
    return f
def ladrilho(a,b,t=16):
    def f(im,seed):
        d=ImageDraw.Draw(im)
        for y in range(PAR,IH,t):
            for x in range(0,IW,t):
                c=a if (x//t+(y-PAR)//t)%2 else b; n=r_hash(x,y,seed); rect(d,x,y,t,t,c[1]); rect(d,x,y,t,1,c[2]); rect(d,x,y,1,t,c[2]); rect(d,x,y+t-1,t,1,c[0]); rect(d,x+t-1,y,1,t,c[0])
                if n>.7: rect(d,x+4,y+5,4,1,c[0]); rect(d,x+8,y+6,3,1,c[0])
    return f
def papel(a,b,rp):
    def f(im,seed):
        d=ImageDraw.Draw(im); rect(d,0,0,IW,PAR,a)
        for x in range(0,IW,12): rect(d,x,5,5,PAR-5,b)
        for x in range(2,IW,12):
            for y in range(11,PAR-10,12): rect(d,x,y,1,1,rp)
        rect(d,0,5,IW,3,tuple(int(c*.8) for c in a))
    return f
def murop(kind,rp):
    def f(im,seed): wall(im,(0,4,IW-1,PAR-1),kind,rp,seed)
    return f
def casa_():
    s=Sala('casa',tabuas(WOOD),papel(hx('efe2f2'),hx('e2d0ea'),LILAC[2]),WOOD,3)
    s.mur(janela(),64,10); s.mur(janela(),212,10); s.mur(diploma(),155,14); s.mur(quadro(0),262,14); s.mur(quadro(1),104,14)
    s.tapete(104,118,128,64,ROSA,True); s.luz(66,28); s.luz(214,28)
    s.chao('estante_casa',estante(44,62,1),36,104,16); s.chao('mesa_pc',mesa_pc(),104,102,22); s.chao('cadeira',cadeira(),108,119,6,10); s.assento('cima',108,119,6,108,128)
    s.chao('mesa_estudo',mesa_estudo(),204,98,20); s.chao('cadeira',cadeira(),204,115,6,10); s.assento('cima',204,115,6,204,124); s.chao('prateleira_tec',prateleira_tec(),262,102,16); s.chao('cama',cama(),305,140,56)
    s.chao('poltrona',poltrona(),44,160,16); s.assento('baixo',44,160,4,44,168,14); s.chao('planta1',planta(1),22,206,8,14); s.chao('planta2',planta(2,ROSA),312,206,8,14); s.chao('planta1',planta(1),72,76,0)
    s.inter('janela','sobre',104,110); s.inter('janela','formacao',160,66,20); s.inter('fala','mesa-estudos',204,106); s.inter('fala','estante-casa',36,112); s.inter('fala','bancada-eletronica',262,110); s.inter('fala','cama',276,128)
    s.npc.append(('giovana','giovana',178,128,0)); s.npc.append(('cachorro-casa','cachorro_dorme',146,152,0)); s.som(146,152,9,2); return s
def biblioteca_():
    s=Sala('biblioteca',tabuas(ramp('2d1a30','4a2c38','6b4038','8a5540','a86f4b','c79260')),murop('stone',INDIGO),WOOD,5)
    s.tapete(140,120,56,90,INDIGO); s.mur(janela(26,32,STONE),155,8); s.luz(158,22,PAR+2,130)
    for i,(x,c) in enumerate(((40,TERRA),(102,TEAL),(234,PLUM),(296,OCHRE))):
        s.chao(f'estante_bib{i}',estante(56,84,20+i,WOOD,c,.02),x,108,18); s.inter('estante',str(i),x,116)
    s.chao('escada',escada_mao(),71,106,0); s.chao('balcao',balcao(66),168,126,16); s.inter('janela','habilidades',168,134); s.npc.append(('bento','bento',168,100,0))
    s.chao('VITRINE',vitrine(),62,178,18); s.inter('janela','certificados',62,186); s.chao('globo',globo(),112,166,8,18); s.inter('fala','globo',112,172,18)
    s.chao('mesa_leitura',mesa_redonda(),266,180,16,40); s.chao('banquinho',banquinho(),232,178,5,10); s.chao('banquinho',banquinho(),300,178,5,10); s.assento('dir',232,178,5,232,187); s.assento('esq',300,178,5,300,187); s.inter('fala','mesa-leitura',266,188); s.chao('planta3',planta(3),20,208,8,14); s.chao('planta3',planta(3),316,208,8,14); return s
def oficina_():
    s=Sala('oficina',ladrilho((STONE[0],hx('8b8390'),hx('9c949f')),(STONE[0],hx('7d7585'),hx('8f8796'))),murop('plank',WOOD),MOSS,7)
    s.mur(quadro_branco(),14,12); s.mur(ferramentas(),96,16); s.mur(janela(26,30,WOOD),216,12); s.tapete(118,124,100,30,MOSS)
    s.chao('maquina',maquina(),168,118,26); s.inter('janela','projetos',168,126,26)
    for i,(x,y) in enumerate(((52,112),(286,112),(52,178),(286,178),(110,178))): s.chao(f'BANCADA{i+1}',bancada(1,i),x,y,16); s.inter('bancada',str(i+1),x,y+8)
    s.chao('arquivo',arquivo(),106,106,14); s.inter('janela','projetos',106,114,18); s.inter('fala','quadro-ideias',24,68,18)
    s.obj.append(('engrenagens_0',engrenagens(0),282,44,-200)); s.chao('caixa',caixa(),240,106,8); s.chao('barril',barril(),20,208,7); s.chao('caixa',caixa(),316,208,9); s.npc.append(('faisca','robo',226,160,0)); return s
def centro_():
    s=Sala('centro',tabuas(ramp('5f3a37','855340','a87048','c08a55','d6a468','ecc88c')),murop('plaster',OCHRE),PLUM,9)
    d=s.d; cs=[ROSA,IPE,TEAL,TERRA,LILAC]
    for i,x in enumerate(range(12,IW-12,9)):
        y=9+round(4*abs(math.sin(x/34))); rect(d,x,y,9,1,INK); rect(d,x+2,y+1,5,3,cs[i%5][3]); rect(d,x+3,y+4,3,2,cs[i%5][3])
    s.mur(mural(),105,14-4+2)
    rect(d,14,66,90,46,WOOD[1]); rect(d,14,62,90,44,WOOD[4])
    for y in range(62,106,8): rect(d,14,y,90,1,WOOD[2])
    rect(d,14,106,90,6,PLUM[2]); rect(d,14,106,90,1,PLUM[4])
    for x in range(18,104,8): rect(d,x,108,4,4,PLUM[3])
    s.col.append((8,56,106,112)); s.chao('microfone',microfone(),58,96,0); s.chao('cadeira',cadeira(),84,94,0); s.inter('fala','palco',58,120)
    s.tapete(118,96,100,40,PLUM); s.inter('janela','experiencias',168,68,30)
    s.chao('TROFEUS',trofeus(),288,108,16); s.inter('janela','premiacoes',288,116)
    s.chao('mesa_cafe',mesa_redonda(True),76,178,16,40); s.chao('banquinho',banquinho(),42,176,5,10); s.chao('banquinho',banquinho(),110,176,5,10); s.assento('dir',42,176,5,42,185); s.assento('esq',110,176,5,110,185); s.inter('fala','mesa-cafe',76,186)
    s.chao('mesa_leitura',mesa_redonda(),262,178,16,40); s.chao('banquinho',banquinho(),228,176,5,10); s.chao('banquinho',banquinho(),296,176,5,10); s.assento('dir',228,176,5,228,185); s.assento('esq',296,176,5,296,185)
    s.chao('planta2',planta(2,ROSA),20,208,8,14); s.chao('planta3',planta(3),316,208,8,14); s.chao('planta3',planta(3),242,82,0)
    s.npc+=[('marina','marina',228,112,0),('davi','davi',130,160,26)]; return s
def estacao_():
    s=Sala('estacao',ladrilho((STONE[1],STONE[4],STONE[5]),(STONE[1],hx('8fb9b0'),hx('a8cdc2'))),murop('brick',BRICK),TEAL,11)
    s.mur(quadro_destinos(),109,9); s.tapete(134,130,68,74,TEAL)
    for i,(x,n) in enumerate(((34,'linkedin'),(78,'github'),(258,'email'),(302,'curriculo'))): s.chao('portao_'+n,portao(i),x,106,14); s.inter('link',n,x,114,20)
    s.chao('guiche',guiche(),168,118,20); s.inter('janela','contato',168,126,26); s.npc.append(('helena','helena',226,126,0))
    s.chao('banco',banco(),70,170,8); s.chao('banco',banco(),262,170,8); s.assento('baixo',70,170,1,70,178); s.assento('baixo',262,170,1,262,178); s.chao('mala0',mala(),98,170,7); s.chao('mala1',mala(INDIGO),232,172,7); s.chao('planta1',planta(1),22,206,8,14); s.chao('planta1',planta(1),314,206,8,14); return s
SALAS=[casa_,biblioteca_,oficina_,centro_,estacao_]
