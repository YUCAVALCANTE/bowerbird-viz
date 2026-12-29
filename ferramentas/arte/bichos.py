"""Os três da galeria, montados com retalhos: Bowerbird em cetim (é um pássaro-cetim), Pipa em jeans, feltro e fita,
Dona Kuka em linho, couro e botões. Perfis de Ptilonorhynchus violaceus, Malurus cyaneus e Dacelo novaeguineae."""
from estudio import *
def gira(P, cx, cy, g):
    a = math.radians(g); return [(cx+(x-cx)*math.cos(a)-(y-cy)*math.sin(a), cy+(x-cx)*math.sin(a)+(y-cy)*math.cos(a)) for x, y in P]
def fundo(tom): return ('cetim', tom)
def pes(x, y, x2, y2, mat, r=3.4, lado=-1, z=3, dedo=20):
    """Perna e pé de passarinho: três dedos para a frente e um para trás."""
    tubo([(x, y), ((x+x2)/2+2, (y+y2)/2), (x2, y2)], r, mat, z=z+r)
    for dx, dy in ((1.05, .12), (.85, .5), (.95, -.24), (-.7, .2)):
        tubo([(x2, y2), (x2+lado*dedo*dx*.55, y2+dedo*dy*.7-1.5), (x2+lado*dedo*dx, y2+dedo*dy)], r*.8, mat, z=z+r*.8, afina=True)

def asa(p1, e, ox, oy, comp, larg, ang, longas, curtas, z, nerv, aberta=False):
    """Asa: rêmiges em leque embaixo e três fileiras de coberteiras que formam o ombro arredondado."""
    a = math.radians(ang); W = lambda u, v: p1(ox+math.cos(a)*u-math.sin(a)*v, oy+math.sin(a)*u+math.cos(a)*v); ab = 1.7 if aberta else 1
    n = 8
    for i in range(n):
        t = i/(n-1); px, py = W(comp*.22+t*2, (t-.5)*larg*.62); pena(px, py, comp*e*(.86-.34*abs(t-.12)), larg*.3*e, ang+(t-.35)*14*ab*ab-2, longas[i % len(longas)], z=(z+(n-i)*.9)*e, ponta=.3, domo=.12, queda=5*e, nervura=nerv)
    for f, (u0, l, q) in enumerate(((.24, .4, 6), (.11, .32, 6), (0, .25, 5), (-.09, .2, 4))):
        for i in range(q):
            t = i/(q-1); h = larg*(.84-.1*f)*(1 if f < 2 else .86 if f == 2 else .6); px, py = W(comp*(u0-.09*(2*t-1)**2*0+.10*(2*t-1)**2), (t-.5)*h); pena(px, py, comp*l*e, larg*.33*e, ang+(t-.5)*26, curtas[(i+f) % len(curtas)], z=(z+9+f*3+i*.35)*e, domo=.16, queda=4*e, ponta=.45)

CORPO = "M-62 -166 C-60 -186 -42 -200 -20 -198 C2 -196 18 -184 28 -166 C46 -148 70 -126 84 -98 C94 -78 92 -60 82 -48 C66 -30 32 -24 4 -32 C-22 -40 -40 -62 -47 -92 C-51 -114 -53 -132 -60 -148Z"
AZUIS = ['#0d174e', '#121f68', '#0a113c', '#172a86', '#101b5a']
def bowerbird(humor='normal', x=0, y=0, e=1, presa=None):
    """humor: normal, feliz (asa aberta, cabeça erguida), preocupa (cabeça baixa), pensa (cabeça de lado)."""
    rd = random.Random(7); g = {'normal': 0, 'feliz': 9, 'preocupa': -16, 'pensa': -7}[humor]; cx, cy = -14, -150
    T = lambda P: [(x+a*e, y+b*e) for a, b in P]; K = lambda P: T(gira(P, cx, cy, g)); n = ('osso', '#b7a25a')
    p1 = lambda a, b: T([(a, b)])[0]; k1 = lambda a, b: K([(a, b)])[0]
    for a, b, c, d in ((14, -36, 2, 0), (36, -34, 34, 2)): (u, v), (s, t) = p1(a, b), p1(c, d); pes(u, v, s, t, n, 3.2*e, dedo=21*e)
    for i, (dy, l) in enumerate(((10, 74), (5, 80), (0, 84), (-5, 82), (-9, 74))): # cauda curta e reta
        px, py = p1(68, -62+dy); pena(px, py, l*e, 17*e, 27+dy*.55, ('cetim', AZUIS[i % 4]), z=(6+i*1.4)*e, ponta=.12, domo=.12)
    corpo = [q for q in pontos(CORPO)]; cab = lambda a, b: b < -140+(a+14)*.35
    base = [gira([q], cx, cy, g)[0] if cab(*q) else q for q in corpo]
    recorte(T(encolhe(base, 3)), ('cetim', '#0c1240', {'uv': False}), 16*e, 6*e, 2*e)
    L_ = [] # penas do corpo em telhado, da cauda para a cabeça
    ly = -204; fila = 0
    while ly < -26:
        lx = -66+(fila % 2)*6
        while lx < 96:
            a, b = lx+rd.uniform(-1.6, 1.6), ly+rd.uniform(-1.6, 1.6)
            if dentro(encolhe(corpo, 7), a, b): L_.append((a, b))
            lx += 12.5
        ly += 8.5; fila += 1
    flux = lambda a, b: (a+62)*.62+(b+200)*.78
    L_.sort(key=lambda q: -flux(*q)); tot = len(L_)
    for i, (a, b) in enumerate(L_):
        f = flux(a, b)/170; c = cab(a, b); (px, py), ang = (gira([(a, b)], cx, cy, g)[0], g) if c else ((a, b), 0); px, py = T([(px, py)])[0]
        t = 15+min(1, max(0, f))*15; an = 52-(b+110)*.12 if a > -20 or b > -120 else 72
        if c: an = 28+(b+190)*.9; t = 15
        if not c and a < -22: an = 78-(b+120)*.35
        pena(px, py, t*e*1.25, t*e*.78, an+ang+rd.uniform(-7, 7), ('cetim', rd.choice(AZUIS)), z=(15+i/tot*10+(4 if c else 0))*e, domo=.16, queda=5*e)
    asa(p1, e, 0, -132, 100, 46, 34 if humor != 'feliz' else -14, [('cetim', c) for c in ('#0a1038', '#0f1955', '#0c1446')], [('cetim', c) for c in ('#1d3199', '#172784', '#2440a8')], 26, ('cetim', '#2a3c9c'), humor == 'feliz')
    # bico curto e grosso, marfim esverdeado, e o olho violeta
    almofada(K(pontos("M-54 -167 C-70 -168 -87 -162 -98 -150 C-88 -148 -72 -148 -54 -150Z")), ('osso', '#ece5ac'), 13*e, 19*e, .7*e)
    almofada(K(pontos("M-54 -151 C-70 -149 -82 -148 -92 -147 C-84 -141 -70 -138 -52 -141Z")), ('osso', '#c9c284'), 9*e, 17*e, .7*e)
    px, py = k1(-70, -158); esfera(px, py, 1.5*e, ('vidro', '#2a2a18'), z=31.6*e, achata=.4)
    ox, oy = k1(-37, -170); recorte(circ(ox, oy, 10.5*e), ('couro', '#070a22'), 5*e, 2*e, 36*e); esfera(ox, oy, 8.6*e, ('vidro', '#7a4ff0'), z=39*e, achata=.55); esfera(ox-.8*e, oy, 4.7*e, ('vidro', '#06050f'), z=43*e, achata=.35); esfera(ox-3.2*e, oy-3.2*e, 1.5*e, ('papel', '#ffffff'), z=45.5*e, achata=.5)
    if humor in ('preocupa', 'pensa'): # pálpebra de cetim
        q = [(ox+math.cos(t)*10*e, oy+math.sin(t)*10*e) for t in [math.radians(190+k*14+(12 if humor == 'preocupa' else 0)) for k in range(12)]]; recorte(q, ('cetim', '#1b2f92'), 4*e, 1.5*e, 44*e)
    if presa: px, py = k1(-101, -150); presa(px, py, e)

def pipa(humor='normal', x=0, y=0, e=1):
    """Corruíra-soberba: barriga de feltro cru, asa de couro marrom, coroa e bochecha de jeans claro, máscara marinho, cauda de fita em pé."""
    T = lambda P: [(x+a*e, y+b*e) for a, b in P]; p1 = lambda a, b: T([(a, b)])[0]; per = ('couro', '#3a2a20'); g = {'normal': 0, 'feliz': 8, 'preocupa': -12}[humor]; K = lambda d: T(gira(pontos(d), 0, -78, g))
    for a, b, c, d in ((-4, -34, -8, 0), (10, -34, 10, 2)): (u, v), (s, t) = p1(a, b), p1(c, d); pes(u, v, s, t, per, 1.9*e, dedo=13*e)
    for i in range(6):
        px, py = p1(20+i*1.8, -62+i*2); pena(px, py, (112-abs(i-2.5)*5)*e, 13*e, -78+i*4.4+(8 if humor == 'feliz' else 0), ('jeans', ['#24427c', '#1c3768'][i % 2], {'esc': 9}), z=(3+i*1.3)*e, ponta=.14, domo=.08, nervura=('fio', '#0f1f40'))
    CO = "M-42 -84 C-42 -104 -28 -118 -8 -116 C10 -114 26 -102 34 -84 C42 -66 40 -48 30 -38 C18 -28 -6 -28 -20 -38 C-34 -48 -42 -64 -42 -84Z"
    recorte(T(pontos(CO)), ('feltro', '#efe6d2'), 24*e, 10*e, 4*e, tremor=.5*e)
    recorte(T(pontos("M-37 -62 C-24 -54 -4 -53 14 -58 L10 -49 C-6 -44 -24 -46 -35 -54Z")), ('feltro', '#141d42'), 5*e, 2*e, 27*e, tremor=.4*e)
    recorte(K("M-44 -92 C-42 -112 -26 -124 -8 -122 C10 -120 24 -110 30 -92 C32 -82 30 -74 26 -70 C16 -76 4 -78 -8 -76 C-22 -72 -36 -74 -42 -82Z"), ('feltro', '#141d42'), 18*e, 6*e, 14*e, tremor=.4*e)
    recorte(K("M-40 -98 C-37 -113 -25 -121 -8 -119 C6 -117 16 -110 22 -100 C10 -103 -4 -102 -12 -98 C-20 -94 -32 -93 -40 -98Z"), ('jeans', '#5fb4ea', {'esc': 11}), 7*e, 3*e, 31*e); costura(K("M-34 -102 C-30 -111 -20 -116 -8 -114 C2 -113 9 -109 14 -104"), '#e7f4ff', .75*e, 4*e, 3.4*e, 38.5*e, fecha=False)
    recorte(K("M-28 -86 C-18 -92 -6 -90 0 -84 C-2 -77 -12 -73 -22 -76 C-27 -78 -30 -82 -28 -86Z"), ('jeans', '#6fc0f0', {'esc': 11}), 6*e, 2.5*e, 31*e)
    asa(p1, e, 0, -84, 52, 28, 42 if humor != 'feliz' else -16, [('couro', '#6b4526'), ('couro', '#7c5330')], [('couro', '#a06f42'), ('couro', '#8d5f37')], 28, ('fio', '#4a2d16'), humor == 'feliz')
    almofada(K("M-40 -92 C-48 -91 -56 -88 -61 -86 C-54 -85 -47 -83 -39 -83Z"), ('osso', '#2a2420'), 6*e, 22*e, .4*e); ox, oy = T(gira([(-32, -92)], 0, -78, g))[0]; esfera(ox, oy, 4.6*e, ('vidro', '#0a0808'), z=34*e, achata=.7); esfera(ox-1.6*e, oy-1.6*e, 1*e, ('papel', '#ffffff'), z=37.6*e, achata=.5)

def kuka(humor='normal', x=0, y=0, e=1, galho=True):
    """Cucaburra-risonho: corpo de linho, coroa e faixa do olho de couro, bico de madeira escura e osso, manchas azuis = botões."""
    T = lambda P: [(x+a*e, y+b*e) for a, b in P]; g = {'normal': 0, 'feliz': 14, 'preocupa': -9}[humor]; K = lambda d: T(gira(pontos(d), 0, -150, g)); p1 = lambda a, b: T([(a, b)])[0]
    for i in range(5): px, py = p1(16+i*3.4, -48); pena(px, py, (104-abs(i-2)*5)*e, 13*e, 78-i*3.4, ('couro', ['#b0612c', '#9a5122'][i % 2]), z=(3+i)*e, ponta=.14, domo=.08)
    for i in range(5):
        a, b = p1(16+i*2.2, -22+i*14), p1(49+i*1.2, -28+i*14); tubo([a, ((a[0]+b[0])/2, (a[1]+b[1])/2+1.5*e), b], 1.5*e, ('fio', '#3a1c0a'), z=12*e)
    if galho: (a, b), (c, d) = p1(-112, 8), p1(112, 0); graveto(a, b, c, d, 7*e, '#7a5530', z=6*e, sem=3); (a, b), (c, d) = p1(-70, 5), p1(-104, -18); graveto(a, b, c, d, 3.4*e, '#7a5530', z=8*e, sem=5)
    CO = "M-46 -160 C-52 -128 -46 -94 -32 -68 C-20 -46 -2 -32 16 -28 C32 -32 44 -50 46 -76 C50 -112 42 -146 28 -168Z"
    recorte(T(pontos(CO)), ('linho', '#efe3c6'), 24*e, 9*e, 6*e); 
    for i in range(9): a, b = (-30+(i % 3)*13+(i//3)*4, -112+(i//3)*19); q = p1(a, b); r_ = p1(a+8, b+1.5); tubo([q, ((q[0]+r_[0])/2, q[1]+2.4*e), r_], .9*e, ('fio', '#a58a5c'), z=30.4*e)
    asa(p1, e, 14, -138, 110, 44, 68 if humor != 'feliz' else -4, [('couro', '#4a3018'), ('couro', '#5e3f22')], [('couro', '#7a5430'), ('couro', '#6b4826')], 27, ('fio', '#2c1a0a'), humor == 'feliz')
    if humor != 'feliz':
        for a, b, r in ((20, -112, 5.4), (31, -101, 4.6), (18, -95, 4.2)): px, py = p1(a, b); botao(px, py, r*e, '#4aa3dc', 2, z=53*e)
    CAB = "M-56 -168 C-58 -192 -40 -212 -12 -214 C16 -216 38 -198 40 -174 C42 -152 26 -136 2 -134 C-24 -132 -52 -144 -56 -168Z"
    recorte(K(CAB), ('linho', '#f3e8cd'), 22*e, 8*e, 22*e)
    recorte(K("M-50 -188 C-42 -208 -16 -217 8 -213 C28 -208 40 -194 40 -178 C28 -189 6 -195 -16 -193 C-32 -193 -44 -190 -50 -188Z"), ('couro', '#6e4a28'), 6*e, 2.5*e, 43*e); costura(K("M-40 -193 C-30 -204 -10 -210 8 -207 C20 -204 28 -197 33 -189"), '#e7d2a4', .8*e, 5*e, 4*e, 49.5*e, fecha=False)
    recorte(K("M-51 -174 C-32 -178 -6 -174 38 -161 C38 -152 32 -147 25 -147 C2 -158 -26 -164 -50 -165Z"), ('couro', '#4a2f18'), 5*e, 2*e, 43*e)
    ab = 13 if humor == 'feliz' else 0
    almofada(T(gira(gira(pontos("M-46 -166 C-72 -164 -100 -161 -118 -158 C-100 -151 -74 -149 -46 -152Z"), -48, -160, -ab), 0, -150, g)), ('osso', '#e0d3b2'), 13*e, 30*e, .8*e)
    almofada(T(gira(gira(pontos("M-46 -181 C-74 -182 -100 -174 -121 -160 C-100 -160 -76 -162 -46 -164Z"), -48, -166, ab), 0, -150, g)), ('madeira', '#4a3628', {'esc': 3}), 17*e, 33*e, .8*e)
    ox, oy = T(gira([(-24, -171)], 0, -150, g))[0]; esfera(ox, oy, 6.6*e, ('vidro', '#160d06'), z=49*e, achata=.7); esfera(ox-2.2*e, oy-2.4*e, 1.5*e, ('papel', '#ffffff'), z=54*e, achata=.5)
    for a in (-10, 20): # cada pé: três dedos que abraçam o galho, abertos em leque
        tubo([p1(a+3, -36), p1(a, -6)], 3.4*e, ('couro', '#8d7f6c'), z=16*e)
        for k in (-1, 0, 1): tubo([p1(a, -8), p1(a+k*7.5, -3), p1(a+k*9, 7), p1(a+k*7, 14)], 2.7*e, ('couro', '#8d7f6c'), z=21*e, afina=True)
