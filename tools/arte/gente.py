from px import *
# Moldes 18 de largura: 22 linhas de cabeca+tronco e 8 de pernas.
FRENTE=[
"....HHHHHHHH....",
"...HhhhgghhhH...",
"..HhhgghhhhhhH..",
".HhhhhhhhhhhhhH.",
".HhhhhhhhhhghhH.",
".HhhHhhhhhHhhhH.",
".HhHSShHhSSShhH.",
".HhSSSSSSSSSShH.",
".HhSEESSSSEEShH.",
".HhSeiSSSSieShH.",
".LhpSSSSSSSSphL.",
".LHSSSSmmSSSSHL.",
".LLLsSSSSSSsLLL.",
".LLLLLsSSsLLLLL.",
".LMCCCsSSsCCCML.",
".LMCCCCttCCCCML.",
".LMDcCCCCCCcDML.",
"..MDCCCCCCCCDM..",
"...DCCCCCCCCD...",
"...SDDDDDDDDS...",
"....JJJJJJJJ....",
"....JJJJJJJJ....",
"....JJJ..JJJ....",
"....JJj..jJJ....",
"....JJj..jJJ....",
"....jjj..jjj....",
"....WWW..WWW....",
"...WWWw..wWWW...",
]
LADO=[
".....HHHHHH.....",
"...HHhhhgghH....",
"..HhhhhhhgghH...",
".HhhhhhhhhhghH..",
".HhhhhhhhhhhhhH.",
".HhhhhhhhhHhhhH.",
".HhhhhhhhSShHhH.",
".HhhhhhhHSSSSSS.",
".HhhhhhhHSSSEES.",
".HhhhhhhHSSSeiS.",
".LhhhhhhHSSpSSSS",
".LhhhhhHHsSSSmS.",
".LLhhhHHHHsssS..",
".LLLlllLLLsSs...",
"..LLlMCCCsSsC...",
"..XYlMCCCCCCC...",
"..XxYMCcCDDCC...",
"..XxYDCcCDDCC...",
"..XxYDCCCDDCC...",
"...xYDDDDSSDD...",
"......JJJJJJ....",
"......JJJJJJ....",
".......JJJJ.....",
".......JJJj.....",
".......JJJj.....",
".......jjjj.....",
".......WWWWW....",
".......wwwwWW...",
]
COSTAS=["....HHHHHHHH....", "...HhhhgghhhH...", "..HhhgghhhhhhH..", ".HhhhhhhhhhhhhH.", ".HhhhhHhhhhghhH.", ".HhhhhHhhhhhhhH.", ".HhhhhHhhhHhhhH.", ".HhhhhHhhhHhhhH.", ".HhhhhHhhhHhhhH.", ".HhhhhhhhhHhhhH.", ".LHhhhhhhhhhhHL.", ".LLHhhhhhhhhHLL.", ".LLLHHhhhhHHLLL.", ".LLLLLNnnNLLLLL.", ".LLMMQQQQQQMMLL.", ".LLMMQQQQQQMMLL.", ".LLDMMQQQQMMDLL.", "..LDCMMQQMMCDL..", "...DCZZZZZZCD...", "...SDzzzzzzDS...", "....JJJJJJJJ....", "....JJJJJJJJ....", "....JJJ..JJJ....", "....JJJ..JJJ....", "....JJj..jJJ....", "....jjj..jjj....", "....www..www....", "...WWWW..WWWW..."]
PF=["....JJJJJJJJ....","....JJJJJJJJ....","....JJJ..JJJ....","....jjj..JJJ....","....WWW..JJj....","...WWWw..jjj....",".........WWW....",".........wWWW..."]
PC=["....JJJJJJJJ....","....JJJJJJJJ....","....JJJ..JJJ....","....jjj..JJJ....","....www..JJj....",".........jjj....",".........www....","........WWWW...."]
LP=LADO[20:]
LA=["......JJJJJJ....","......JJJJJJ....",".....jjJ.JJJ....","....jjj...JJJ...","....jjj...JJj...","...www....jjjj..","...wwww...WWWWW.","..........wwwww."]
LB=["......JJJJJJ....","......JJJJJJ....",".....JJJ.jjj....","....JJJ...jjj...","....JJj...jjj...","...WWWW....www..","...wwwwW...wwww.","................"]
SF=["...JJJJJJJJJJ...","...JjJJJJJJjJ...","....JJj..jJJ....","....jjj..jjj....","....WWW..WWW....","...WWWw..wWWW..."]
SL=["......JJJJJJJ...","......JJJJJJJJJ.","......jjjjjjJJj.","............JJj.","............jjj.","...........WWWWW"]
SC=["...JJJJJJJJJJ...","...jjjjjjjjjj..."]
def claro(c,k=38): return tuple(min(255,v+k) for v in c)
def escuro(c,k=.72): return tuple(int(v*k) for v in c)
JEANS=hx('46639c')
def pal(hair,skin,top,acc=IPE[3],calca=JEANS,saia=None,olhos=hx('3a9a8c')):
    sa=saia or top[2]
    return {'g':claro(hair[1]),'e':(255,252,244),'K':sa,'k':escuro(sa),'J':calca,'j':escuro(calca,.68),'H':hair[0],'h':hair[1],'S':skin[0],'s':skin[1],'p':skin[2],'m':skin[3],'E':(46,28,44),'C':top[3],'c':top[4],'D':top[2],'t':acc,'W':hx('7a5038'),'w':hx('553529'),'i':olhos,'B':TERRA[2],'b':TERRA[4]}
CLARA=ramp('f7cfa8','dd9f80','f2a596','bd5360'); MORENA=ramp('d99c6c','b4714f','d9806a','93404a'); ESCURA=ramp('9a6044','74432f','a9564c','6a2c33')
# tons extras, só para o visitante: do mais claro ao mais escuro
PORCELANA=ramp('fbe2cf','e6b9a0','f5b3a8','c46a74'); BEGE=ramp('edc093','cf9a6d','eaa084','b05862'); CANELA=ramp('bb7c50','935a3a','c26c58','7d3440'); RETINTA=ramp('6f4332','50301f','8a4a40','4e1f27')
CAST=ramp('56303a','855044'); PRETO=ramp('2b2036','4c3c5c'); LOIRO=ramp('b9803c','e6b95c'); RUIVO=ramp('8f3a30','c9603f'); GRIS=ramp('8f90a6','c8cbd6')
def boneco(rows,p): return outline(pixmap(rows,p),(44,24,42))

# ---------- montagem ----------
LARG,TRONCO=16,20          # largura do molde e linhas de cabeca+tronco; o resto sao pernas
QW,QH=20,32                # tamanho de cada quadro na folha
esp=lambda l:[r[::-1] for r in l]
def corpo(rows,pisca=False):
    c=list(rows[:TRONCO])
    if pisca:
        olhos=[i for i,r in enumerate(c) if any(k in r for k in 'Eei')]
        if not olhos: return c          # oculos escuros: os olhos nao aparecem
        fecha,abre=str.maketrans('ei','EE'),str.maketrans('Eei','SSS')
        c=[r.translate(fecha) if i==olhos[-1] else r.translate(abre) if i in olhos else r for i,r in enumerate(c)]
    return c
def monta(rows,pernas,baixo=False,pisca=False):
    c=corpo(rows,pisca=pisca)
    return ['.'*LARG]+c[:-1]+pernas if baixo else c+pernas
CURTO=str.maketrans({'L':'.','l':'.','M':'C','Q':'C','N':'S','n':'S'})
LONGO=str.maketrans({'L':'H','l':'h','M':'H','Q':'h','N':'H','n':'h'})
COM_MOCHILA=str.maketrans('XxYyZz','BbBbBb'); SEM_MOCHILA=str.maketrans('XxYyZz','..DDCD')
# Cabelo do visitante: modelo (comprimento/penteado) e textura sao escolhas separadas.
MODELOS=('curto','medio','comprido','rabo','coque'); TEXTURAS=('liso','ondulado','cacheado')
ANTIGOS={'longo':('comprido','liso'),'curto':('curto','liso'),'cacheado':('medio','cacheado')}
def limite(modelo,homem):
    """Ate que linha o cabelo desce sobre o fundo e a roupa (0: so a cabeca)."""
    return (13 if homem else 17) if modelo=='medio' else 99 if modelo=='comprido' else 0
def pentear(rows,estilo,homem,vista,textura=None,corar=None):
    """Cabelo: L/l sobre o fundo, M/Q sobre a roupa e N/n sobre a pele somem no curto.
    Cacheado: volume, contorno ondulado e cachos marcados com luz e sombra. Ondulado: mechas em S.
    estilo aceita os nomes antigos (longo, curto, cacheado) ou um modelo novo junto com a textura."""
    modelo,textura=(estilo,textura) if textura else ANTIGOS[estilo]
    fim=limite(modelo,homem); lim=max(fim,13); corar=not homem if corar is None else corar
    out=[]
    for y,r in enumerate(rows):
        r=list(r.translate(LONGO if y<fim else CURTO))
        if fim==0 and homem and vista=='frente' and 10<=y<TRONCO:   # corte masculino: deixa as orelhas de fora
            for x in (*range(0,3),*range(LARG-3,LARG)):
                if r[x] in 'Hhg': r[x]='.'
        if textura=='cacheado' and y<lim:
            cab=[x for x,c in enumerate(r) if c in 'Hhg']
            if y==0: r=['.' if c=='H' and x%4==0 else c for x,c in enumerate(r)]
            elif cab and (y//2)%2==1:
                if cab[0]>0 and r[cab[0]-1]=='.': r[cab[0]-1]='H'
                if cab[-1]<LARG-1 and r[cab[-1]+1]=='.': r[cab[-1]+1]='H'
            for x,c in enumerate(r):
                if c=='h': k=(x+2*(y//2))%4; r[x]='g' if k==0 and y%2==0 else 'H' if k==1 and y%2 else 'h'
        elif textura=='ondulado' and y<lim:
            cab=[x for x,c in enumerate(r) if c in 'Hhg']
            if cab and y>=4 and y%4==2:            # a borda ondula para fora, alternando os lados
                lado=cab[0]-1 if (y//4)%2 else cab[-1]+1
                if 0<=lado<LARG and r[lado]=='.': r[lado]='H'
            for x,c in enumerate(r):
                if c in 'hg': k=(x+(0,1,1,0)[y%4])%4; r[x]='H' if k==0 and y%2==0 else 'g' if k==2 and y%4==1 else 'h'
        r=''.join(r)
        if not corar: r=r.replace('p','S')
        out.append(r)
    return prender(out,modelo,vista)
def _pinta(g,pts,c):
    for y,x in pts:
        if 0<=y<len(g) and 0<=x<LARG: g[y][x]=c
def prender(rows,modelo,vista):
    """Rabo de cavalo e coque: o cabelo curto na frente, preso atras."""
    if modelo not in ('rabo','coque'): return rows
    g=[list(r) for r in rows]
    if modelo=='rabo':
        if vista=='costas':
            _pinta(g,[(9,7),(9,8)],'F')
            for y,(a,b) in zip(range(10,18),((6,9),(6,9),(6,9),(6,9),(7,9),(7,8),(7,8),(7,8))):
                _pinta(g,[(y,x) for x in range(a,b+1)],'h'); _pinta(g,[(y,a),(y,b)],'H')
            _pinta(g,[(11,7),(13,8),(15,7)],'g')
        elif vista=='lado':
            _pinta(g,[(7,1)],'F')
            for y in range(8,17): _pinta(g,[(y,0)],'H')
            for y in range(8,15): _pinta(g,[(y,1)],'h')
            _pinta(g,[(10,1),(13,1)],'g')
        else:   # de frente, so as pontas aparecem atras do pescoco
            _pinta(g,[(12,2),(13,2),(12,13),(13,13)],'H')
    else:
        if vista=='costas':
            for y,(a,b) in zip(range(2,8),((6,9),(5,10),(5,10),(5,10),(5,10),(6,9))):
                _pinta(g,[(y,x) for x in range(a,b+1)],'h'); _pinta(g,[(y,a),(y,b)],'H')
            _pinta(g,[(2,x) for x in range(6,10)]+[(7,x) for x in range(6,10)],'H'); _pinta(g,[(3,7),(4,8),(5,6)],'g')
            _pinta(g,[(8,7),(8,8)],'F')
        elif vista=='lado':
            for y,(a,b) in zip(range(1,7),((1,4),(0,4),(0,4),(0,4),(1,4),(2,3))):
                _pinta(g,[(y,x) for x in range(a,b+1)],'h'); _pinta(g,[(y,a),(y,b)],'H')
            _pinta(g,[(2,2),(3,1)],'g'); _pinta(g,[(4,5),(5,5)],'F')
        else:
            _pinta(g,[(0,x) for x in range(4,12)],'.'); _pinta(g,[(0,x) for x in range(6,10)],'H')
            _pinta(g,[(1,x) for x in range(5,11)],'H'); _pinta(g,[(1,7),(1,8)],'g')
    return [''.join(r) for r in g]
# ---------- enfeites do visitante: cada um mexe so no seu pedaco do molde ----------
def _grade(f):
    def w(rows,vista,*a):
        g=[list(r) for r in rows]; f(g,vista,*a); return [''.join(r) for r in g]
    return w
@_grade
def oculos(g,vista,escuro=False):
    """G: armacao, O: lente escura."""
    if vista=='frente':
        _pinta(g,[(8,x) for x in range(3,13)]+[(9,x) for x in (3,6,9,12)]+[(10,x) for x in (4,5,10,11)],'G')
        if escuro: _pinta(g,[(9,x) for x in (4,5,10,11)],'O')
    elif vista=='lado':
        _pinta(g,[(8,x) for x in range(9,15)]+[(9,11),(9,14),(10,12),(10,13)],'G')
        if escuro: _pinta(g,[(9,12),(9,13)],'O')
@_grade
def sardas(g,vista):
    pts={'frente':[(11,3),(11,5),(11,10),(11,12)],'lado':[(11,10),(11,12)]}.get(vista,[])
    _pinta(g,[p for p in pts if g[p[0]][p[1]]=='S'],'s')
@_grade
def laco(g,vista):
    """R: laco, r: no. Fica do lado direito da cabeca (de costas, aparece a esquerda)."""
    x0={'frente':10,'lado':3,'costas':1}[vista]
    for y,linha in enumerate(("RR.RR","RRrRR","R...R"),1):
        _pinta(g,[(y,x0+i) for i,c in enumerate(linha) if c=='R'],'R'); _pinta(g,[(y,x0+i) for i,c in enumerate(linha) if c=='r'],'r')
# Chapeus mandam nas linhas 0 a 4 da cabeca: o desenho dessas linhas nao depende do penteado,
# assim a camada do chapeu serve para qualquer cabelo (ver REGIAO em gerar_jogo.py).
CHAPEU_LINHAS=5
def _molde(vista,y): return {'frente':FRENTE,'lado':LADO,'costas':COSTAS}[vista][y]
def _chapeu(g,vista,linha):
    for y in range(CHAPEU_LINHAS):
        m=_molde(vista,y); g[y]=[linha(y,x,m[x] in 'Hhg') for x in range(LARG)]
@_grade
def gorro(g,vista):
    """U: la, u: canelado, V: barra dobrada e pompom."""
    _chapeu(g,vista,lambda y,x,cab: '.' if not cab else 'V' if y==4 or (y==0 and x in (7,8)) else 'u' if x%3==0 and y else 'U')
@_grade
def bone(g,vista):
    """Copa U, costura u, aba V (de frente, a aba cruza a testa; de lado, aponta para a frente)."""
    def l(y,x,cab):
        if vista=='frente' and y==4: return 'V' if 1<=x<=14 else '.'
        if vista=='lado' and y==4 and x>=11: return 'V'
        if not cab: return '.'
        return 'u' if (y==0 and x in (7,8)) or (vista=='costas' and y==4 and x in (7,8)) else 'U'
    _chapeu(g,vista,l)
@_grade
def palha(g,vista):
    """Chapeu de palha: copa U com fita u e aba larga V."""
    copa=range(3,13) if vista!='lado' else range(3,12)
    _chapeu(g,vista,lambda y,x,cab: 'V' if y==4 else '.' if not cab or x not in copa else 'u' if y==3 else 'U')
ENFEITES=dict(oculos_redondos=lambda r,v:oculos(r,v),oculos_escuros=lambda r,v:oculos(r,v,True),sardas=sardas,laco=laco,gorro=gorro,bone=bone,palha=palha)
def vestir(rows,saia,mochila):
    """Mochila: X/x sobre o fundo e Y/y/Z/z sobre a roupa. Saia: as tres primeiras linhas das pernas."""
    out=[]
    for y,r in enumerate(rows):
        r=r.translate(COM_MOCHILA if mochila else SEM_MOCHILA)
        if saia and y>=TRONCO:
            r=list(r); ps=[x for x,c in enumerate(r) if c in 'Jj']
            if saia=='bermuda': ps=ps if y>=TRONCO+3 else []
            if ps and y<TRONCO+3:      # saia: cobre o vao entre as pernas e abre um pouco embaixo
                a,b=ps[0]-(y>TRONCO),ps[-1]+(y>TRONCO)
                for x in range(a,b+1): r[x]='k' if y==TRONCO+2 and x in (a,b) or r[x]=='j' else 'K'
            elif ps:                   # pernas de fora, mais finas que a calca
                for x in ps: r[x]='S' if r[x]=='J' else 's'
                for x in ps:
                    if (x-1 not in ps and x<LARG//2) or (x+1 not in ps and x>=LARG//2): r[x]='.'
            r=''.join(r)
        out.append(r)
    return out
def boneco(rows,p): return outline(pixmap(rows,p),(44,24,42))
def enfeitar(rows,vista,enfeites):
    for e in enfeites: rows=ENFEITES[e](rows,vista)
    return rows
def folha(p,estilo='longo',saia=False,mochila=False,homem=False,textura=None,corar=None,enfeites=()):
    """15 quadros: frente, lado, costas x (parado, passo A, passo B, piscar) e sentada de frente, de lado e de costas.
    saia: False, True ou 'bermuda'."""
    f,l,c=(enfeitar(pentear(m,estilo,homem,v,textura,corar),v,enfeites) for m,v in ((FRENTE,'frente'),(LADO,'lado'),(COSTAS,'costas'))); T=TRONCO
    q=[f,monta(f,PF,True),monta(f,esp(PF),True),monta(f,f[T:],pisca=True),
       l,monta(l,LA,True),monta(l,LB,True),monta(l,LP,pisca=True),
       c,monta(c,PC,True),monta(c,esp(PC),True),monta(c,c[T:]),
       f[:T]+SF,l[:T]+SL,c[:T]+SC]
    im=Image.new('RGBA',(QW*15,QH),(0,0,0,0))
    for i,r in enumerate(q): s=boneco(vestir(r,saia,mochila),p); im.paste(s,(i*QW+(QW-s.width)//2,QH-1-s.height),s)
    return im
AZUL=ramp('1f3560','2f5590','3f78b8','64a0d8','9cc8ec','d6ecfa')
CAQUI=hx('a08a5c'); MARROM=hx('6b4a3a'); GRAFITE=hx('3c3a52')
# (paleta, cabelo curto, saia, mochila)
CASTCL=ramp('7a4a30','a8744a')
O_CAST=hx('6b4a2e'); O_ESC=hx('4a3022'); O_AZUL=hx('3f78b8'); O_VERDE=hx('4f8a3a'); O_CINZA=hx('7c8494'); O_AGUA=hx('3a9a8c')
# (paleta, cabelo: longo/curto/cacheado, saia, mochila, homem)
PESSOAS={'giovana':(pal(CASTCL,CLARA,IPE,MOSS[4],saia=MOSS[2],olhos=O_CAST),'cacheado',True,False,False),
 'iris':(pal(GRIS,CLARA,OCHRE,saia=PLUM[2],olhos=O_CINZA),'curto',True,False,False),'luna':(pal(LOIRO,CLARA,ROSA,saia=TEAL[2],olhos=O_AZUL),'longo',True,False,False),
 'teo':(pal(PRETO,ESCURA,TEAL,calca=CAQUI,olhos=O_ESC),'curto',False,False,True),'nina':(pal(RUIVO,CLARA,MOSS,olhos=O_VERDE),'longo',False,False,False),
 'caio':(pal(PRETO,MORENA,INDIGO,calca=GRAFITE,olhos=O_CAST),'curto',False,False,True),'bento':(pal(GRIS,ESCURA,PLUM,calca=MARROM,olhos=O_ESC),'cacheado',False,False,True),
 'marina':(pal(PRETO,MORENA,TERRA,WALLW[4],saia=INDIGO[2],olhos=O_CAST),'longo',True,False,False),'davi':(pal(CAST,CLARA,AZUL,calca=CAQUI,olhos=O_AZUL),'curto',False,False,True),
 'helena':(pal(PRETO,CLARA,TEAL,saia=METAL[1],olhos=O_AGUA),'longo',True,False,False)}
# Moradores com penteados e acessorios (mesmas pecas do visitante). A Giovana fica como e.
def enfeitar_pal(p,chapeu=None,laco=None,oculos=None):
    """Cores dos acessorios: chapeu e uma rampa (usa os tons 2, 3 e 4), laco tambem; oculos e uma cor."""
    p=dict(p); p['F']=p['E']
    if chapeu: p.update(U=chapeu[3],u=chapeu[2],V=chapeu[4])
    if laco: p.update(R=laco[3],r=laco[2])
    p.update(G=oculos or hx('2b2036'),O=METAL[0])
    return p
# nome: (paleta, modelo, saia (False, True ou 'bermuda'), mochila, homem, textura, corar, enfeites)
PESSOAS.update({
 'iris':(enfeitar_pal(pal(GRIS,CLARA,OCHRE,saia=PLUM[2],olhos=O_CINZA),chapeu=OCHRE),'coque',True,False,False,'ondulado',True,('palha',)),
 'luna':(enfeitar_pal(pal(LOIRO,CLARA,ROSA,saia=TEAL[2],olhos=O_AZUL),laco=ROSA),'rabo',True,False,False,'ondulado',True,('laco',)),
 'teo':(enfeitar_pal(pal(PRETO,ESCURA,TEAL,calca=CAQUI,olhos=O_ESC),chapeu=TERRA),'curto','bermuda',False,True,'cacheado',False,('bone',)),
 'nina':(enfeitar_pal(pal(RUIVO,CLARA,MOSS,olhos=O_VERDE),chapeu=MOSS),'comprido',False,False,False,'ondulado',True,('sardas','gorro')),
 'caio':(enfeitar_pal(pal(PRETO,MORENA,INDIGO,calca=GRAFITE,olhos=O_CAST)),'curto',False,True,True,'liso',False,('oculos_escuros',)),
 'bento':(enfeitar_pal(pal(GRIS,ESCURA,PLUM,calca=MARROM,olhos=O_ESC),oculos=IPE[1]),'cacheado',False,False,True,None,None,('oculos_redondos',)),
 'marina':(enfeitar_pal(pal(PRETO,MORENA,TERRA,WALLW[4],saia=INDIGO[2],olhos=O_CAST),laco=IPE),'coque',True,False,False,'liso',True,('laco',)),
 'davi':(enfeitar_pal(pal(CAST,CLARA,AZUL,calca=CAQUI,olhos=O_AZUL),chapeu=METAL,oculos=hx('2b2036')),'medio',False,False,True,'liso',False,('oculos_redondos','gorro')),
 'helena':(enfeitar_pal(pal(PRETO,CLARA,TEAL,saia=METAL[1],olhos=O_AGUA),chapeu=TEAL),'rabo',True,False,False,'liso',True,('bone',)),
})
# visitante: gerado em gerar_jogo.py (uma folha por corpo, modelo e textura + camadas de roupas e acessorios)
