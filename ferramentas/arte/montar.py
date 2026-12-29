"""Fotografa tudo. Uso: python montar.py [nome ...] (sem nome, lista). Saída: img/*.webp"""
import sys, tempfile, os; from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from salas import *; import selos; from estudio import _reamostra; from PIL import Image
IMG = Path(__file__).resolve().parents[2]/'img'; FONTE = os.environ.get('FONTE', '/tmp/dmserif.ttf'); T = {}
def sombra_quente(i, borda=0):
    """A sombra sai preta e com um véu fraco até a beirada: aqui ela fica marrom, mais leve e some antes do fim da foto."""
    import numpy as np; a = np.array(i.convert('RGBA')).astype(float); s = (a[..., :3].max(-1) < 26) & (a[..., 3] < 235); al = a[..., 3]/255
    a[s, :3] = (58, 36, 14); a[..., 3] = np.where(s, np.clip((al-.07)/.93, 0, 1)*.74, al)*255
    if borda: H, W = s.shape; Y, X = np.mgrid[:H, :W]; d = np.minimum.reduce([X, Y, W-1-X, H-1-Y])/borda; a[..., 3] *= np.where(s, np.clip(d, 0, 1), 1)
    return Image.fromarray(a.round().astype('uint8'))
def foto(nome, x, y, w, h, escala=2, am=40, q=88, disco=False, **k):
    t = f'/tmp/r/{nome.replace("/", "-")}.png'; os.makedirs('/tmp/r', exist_ok=True)
    if not os.environ.get('SO_ACABA'): fotografar(t, x, y, w, h, escala, am, **k)
    i = Image.open(t); i = i if k.get('fundo') else sombra_quente(i, 14*escala if nome[:2] in ('ce', 'sa', 'bo', 'pi', 'ku', 'o/') else 0)
    if nome == 'mesa' or nome.startswith('p/feltro'): # espelhada, para repetir sem emenda
        from PIL import ImageOps; W, H = i.size; lado = nome != 'mesa'; j = Image.new('RGB', (W*(2 if lado else 1), H*2)); j.paste(i, (0, 0)); j.paste(ImageOps.flip(i), (0, H))
        if lado: j.paste(ImageOps.mirror(j.crop((0, 0, W, H*2))), (W, 0))
        i = j
    if disco: # a sombra do retrato some antes da beirada
        import numpy as np; a = np.array(i); Y, X = np.mgrid[:a.shape[0], :a.shape[1]]; c = a.shape[0]/2; d = np.hypot(X-c, Y-c)/c; a[..., 3] = a[..., 3]*np.clip((1-d)/(.09 if nome[:2] == "ro" else .3), 0, 1); i = Image.fromarray(a)
    (IMG/nome).parent.mkdir(parents=True, exist_ok=True); i.save(IMG/f'{nome}.webp', quality=q, method=6); print(nome, i.size, (IMG/f'{nome}.webp').stat().st_size//1024, 'KB', flush=True)
def tarefa(n):
    def d(f): T[n] = f; return f
    return d
for i, s in enumerate(SALAS, 1): T[f'sala-{i:02d}'] = (lambda s=s, i=i: (s(), foto(f'sala-{i:02d}', 0, 0, 360, 330, 1.5)))
for hu in ('normal', 'feliz', 'preocupa', 'pensa'): T[f'bower-{hu}'] = (lambda hu=hu: (bowerbird(hu, 0, 0, 1), foto(f'bower-{hu}', -112, -222, 300, 246, 2)))
for hu in ('normal', 'feliz', 'preocupa'):
    T[f'pipa-{hu}'] = (lambda hu=hu: (pipa(hu, 0, 0, 1.3), foto(f'pipa-{hu}', -96, -256, 236, 280, 2)))
    T[f'kuka-{hu}'] = (lambda hu=hu: (kuka(hu, 0, 0, 1), foto(f'kuka-{hu}', -128, -232, 262, 302, 2)))
def espelha(cx):
    from mathutils import Matrix; bpy.context.view_layer.update(); M = Matrix.Translation((cx*U, 0, 0)) @ Matrix.Scale(-1, 4, (1, 0, 0)) @ Matrix.Translation((-cx*U, 0, 0))
    for o in list(bpy.data.objects):
        if o.type in ('MESH', 'CURVE') and not o.parent: o.matrix_world = M @ o.matrix_world
T['bower-direita'] = lambda: (bowerbird('normal', 0, 0, 1), espelha(38), foto('bower-direita', -112, -222, 300, 246, 2))
def ret_(nome, f, cx, cy, r, cor): 
    recorte(circ(cx, cy, r, 80), ('feltro', cor), 6, 2, 0, tremor=.3); costura(circ(cx, cy, r*.9, 80), '#f6ecd2', r*.014, r*.09, r*.07, 7); f(); espelha(cx); foto(nome, cx-r*1.12, cy-r*1.12, r*2.24, r*2.24, 200/(r*2.24), disco=True)
for hu in ('normal', 'feliz', 'preocupa'):
    T[f'rosto-bower-{hu}'] = (lambda hu=hu: ret_(f'rosto-bower-{hu}', lambda: rosto(lambda: bowerbird(hu), -36, -152, 72), -36, -152, 72, '#e6b64c'))
    T[f'rosto-pipa-{hu}'] = (lambda hu=hu: ret_(f'rosto-pipa-{hu}', lambda: rosto(lambda: pipa(hu), -8, -88, 54), -8, -88, 54, '#cfd9c2'))
    T[f'rosto-kuka-{hu}'] = (lambda hu=hu: ret_(f'rosto-kuka-{hu}', lambda: rosto(lambda: kuka(hu), -34, -168, 90), -34, -168, 90, '#d98f5a'))
T['icone'] = lambda: (recorte(circ(-36, -152, 72, 90), ('feltro', '#e6b64c'), 6, 2, 0, tremor=.3), costura(circ(-36, -152, 65, 90), '#f6ecd2', 1, 6.5, 5, 7), rosto(lambda: bowerbird('normal'), -36, -152, 72), foto('icone', -112, -228, 152, 152, 512/152, 48, disco=True))
def arvore(x, y, r, c='#4f8a55', sem=0):
    recorte(circ(x, y, r), ('feltro', escurece(c, .78)), 6, 2, 2, tremor=.6); recorte(circ(x-1, y-2, r*.74), ('feltro', c), 6, 2, 9, tremor=.6); [folha(x+math.cos(a)*r*.2, y+math.sin(a)*r*.2, r*.66, math.degrees(a), escurece(c, 1.12), 17+k) for k, a in enumerate([sem+i*math.tau/6 for i in range(6)])]
@tarefa('tema-arvores')
def _():
    papel(ret(12, 12, 336, 230, -1, 4), '#e4ead9', tremor=.35); recorte(ret(4, 98, 352, 58, -2, 3), ('feltro', '#8d8677'), 5, 1.5, 2, tremor=.4); [tubo([(28+i*50, 128-i*1.7), (52+i*50, 127-i*1.7)], 1.8, ('fio', '#f6ecd2'), z=8) for i in range(6)]
    [arvore(44+i*56, 60-i*2, 25, ('#4f8a55', '#5f9a4e', '#3f7a50')[i % 3], i) for i in range(6)]; arvore(74, 204, 23, '#5f9a4e', 1)
    for x in (140, 206, 272): recorte(circ(x, 200, 17), ('papelao', '#a9835a'), 3, .8, 2, tremor=.5); recorte(circ(x, 200, 9), ('feltro', '#6b4a2b'), 3, 1, 4, tremor=.4)
    folha(272, 200, 26, -60, '#6fae4e', 12); folha(272, 200, 24, -120, '#5f9a4e', 12)
@tarefa('tema-praca')
def _():
    papel(ret(12, 12, 336, 230, 1, 4), '#efe2c4', tremor=.35); recorte(ret(40, 32, 280, 192, 0, 14), ('feltro', '#7fae6d'), 5, 1.5, 2, tremor=.5)
    recorte(ret(40, 116, 280, 24), ('papel', '#f1e6cf'), 2, .4, 8); recorte(ret(168, 32, 24, 192), ('papel', '#f1e6cf'), 2, .4, 8); recorte(circ(180, 128, 42), ('papel', '#f1e6cf'), 2, .4, 9.6); tampinha(180, 128, 24, '#4a86e8', z=12)
    arvore(78, 66, 21); arvore(288, 194, 21, '#3f7a50', 1)
    for x, y in ((250, 58), (74, 190)): [graveto(x, y+k*8, x+50, y+k*8+1, 3.2, '#8a6237', z=8, sem=k+x) for k in range(3)]
    [botao(x, y, 11, c, z=12, ang=x) for x, y, c in ((122, 128, AZ), (146, 96, AZ), (222, 100, AZ), (238, 130, AM), (182, 190, AZ), (212, 158, VM), (276, 128, AZ))]
@tarefa('tema-agua')
def _():
    papel(ret(12, 12, 336, 230, -1, 4), '#dfe6ea', tremor=.35); recorte('M12 172 L348 160 L348 240 L16 242Z', ('feltro', '#8a6237'), 5, 1.5, 2, tremor=.5)
    tubo('M10 104 L150 104', 20, ('plastico', '#9aa3a8'), z=20); tubo('M196 104 L350 104', 20, ('plastico', '#2a58c8'), z=20)
    for x, c in ((56, '#7d868b'), (146, '#7d868b'), (200, '#1d3f96'), (300, '#1d3f96')): tubo([(x-7, 104), (x+7, 104)], 25, ('plastico', c), z=22)
    barbante('M150 104 C160 96 186 112 196 104', 5, '#4a86e8', z=20); [esfera(x, y, r, ('vidro', '#3b78e0'), z=r*.8, achata=.7) for x, y, r in ((172, 132, 11), (160, 158, 9), (186, 170, 13), (170, 196, 10), (198, 206, 8), (150, 188, 6), (208, 182, 6))]
for n in ('arvores', 'praca', 'agua'): T[f'tema-{n}'] = (lambda f=T[f'tema-{n}'], n=n: (f(), foto(f'tema-{n}', 0, 0, 360, 254, 1.5)))
def rosto(f, cx, cy, r):
    """O bicho inteiro, mas só o que cabe no disco de feltro (o resto é cortado por uma caixa redonda)."""
    antes = set(bpy.data.objects); f(); novos = [o for o in bpy.data.objects if o not in antes]
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=r*.985*U, depth=6, location=(cx*U, -cy*U, 0)); k = bpy.context.object; k.hide_render = True
    bpy.ops.object.select_all(action='DESELECT')
    for o in novos: o.select_set(True)
    bpy.context.view_layer.objects.active = novos[0]; bpy.ops.object.convert(target='MESH')
    for o in novos:
        o.location.z += .06; m = o.modifiers.new('b', 'BOOLEAN'); m.object = k; m.operation = 'INTERSECT'; m.solver = 'FLOAT'
for k, f in vars(selos).copy().items():
    if k[:2] in ('q_', 'o_'): n = {'q_ato': 'selos/ato-'}.get(k[:5], ''); n = n+k[5:] if n else ('selos/' if k[0] == 'q' else 'o/')+k[2:]; T[n] = (lambda f=f, n=n: (f(), foto(n, 0, 0, 160, 160, 2, 48)))
@tarefa('mesa')
def _():
    for i, (a, b) in enumerate(((-20, 216), (216, 442), (442, 694), (694, 892), (892, 1130))): recorte(ret(-60, a, 1740, b-a, 0, 2), ('madeira', ['#c8a57a', '#c29d70', '#cbaa80', '#c5a176', '#c9a67b'][i], {'desl': i*3.7, 'esc': 1.1}), 8, .35)
    foto('mesa', 0, 0, 1600, 1100, 1.2, 40, 76, fundo=material('couro', '#9a7146'))
@tarefa('papel')
def _():
    P = ret(30, 30, 540, 540, 0, 2); recorte(_reamostra(P+[P[0]], 6)[:-1], ('papel', '#fbf5e7'), 2.4, .6, 0, tremor=.45); foto('papel', 0, 0, 600, 600, 1, 48)
@tarefa('opc')
def _():
    P = [(50, 20), (580, 20), (580, 180), (50, 180), (20, 150), (20, 50)]; recorte(_reamostra(P+[P[0]], 6)[:-1], ('papelao', '#d9b98a'), 5, 1.2, 0, tremor=.4); foto('opc', 0, 0, 600, 200, 1, 48)
@tarefa('etiqueta')
def _():
    P = ret(14, 14, 372, 92, 0, 3); recorte(_reamostra(P+[P[0]], 5)[:-1], ('papel', '#fffaf0'), 2, .5, 0, tremor=.3); foto('etiqueta', 0, 0, 400, 120, 1, 48)
for n, mt, li in (('azul', ('feltro', '#2447a6'), '#dfe8ff'), ('cru', ('linho', '#f1e7cf'), '#2447a6'), ('amarelo', ('feltro', '#e9b23c'), '#6b3f08'), ('cinza', ('feltro', '#8d8677'), '#f1e7cf')):
    def f(n=n, mt=mt, li=li):
        P = ret(14, 14, 372, 92, 0, 16); recorte(P, mt, 9, 3.4, 0, tremor=.3); costura(ret(23, 23, 354, 74, 0, 10), li, 1.3, 10, 6, 9); foto(f'btn-{n}', 0, 0, 400, 120, 1.5, 48)
    T[f'btn-{n}'] = f
CORES = {'azul': '#2a58c8', 'vermelho': '#c8402f', 'amarelo': '#e6a823', 'verde': '#4f8a55', 'cinza': '#b0a591', 'roxo': '#7d57b0', 'ceu': '#7fb0e6', 'marrom': '#7a4f2e'}
for n, c in CORES.items():
    T[f'p/botao-{n}'] = (lambda n=n, c=c: (botao(0, 0, 20, c, ang=17), foto(f'p/botao-{n}', -26, -26, 52, 52, 2.5, 64, disco=True)))
    T[f'p/alfinete-{n}'] = (lambda n=n, c=c: (alfinete(0, 0, 9, c), foto(f'p/alfinete-{n}', -18, -18, 36, 36, 2.5, 64, disco=True)))
    T[f'p/feltro-{n}'] = (lambda n=n, c=c: foto(f'p/feltro-{n}', 0, 0, 200, 200, 1.5, 40, 70, fundo=material('feltro', c)))
T['p/tampinha'] = lambda: (tampinha(0, 0, 22), foto('p/tampinha', -32, -32, 64, 64, 3, 64, disco=True))
T['p/laranja'] = lambda: (laranja(0, 0, 50), foto('p/laranja', -80, -80, 160, 160, 2, 64, disco=True))
T['p/meia'] = lambda: (meia_laranja(0, 0, 50), foto('p/meia', -80, -80, 160, 160, 2, 64, disco=True))
T['p/regua'] = lambda: (regua(10, 10, 40, 480, 0, 8), foto('p/regua', 0, 0, 60, 500, 1.5))
T['p/fita'] = lambda: (fita_adesiva(60, 30, 92, 28, -4, z=0), foto('p/fita', 0, 0, 120, 60, 2))
@tarefa('p/vegetal')
def _():
    papel(ret(16, 14, 328, 302, 0, 3), '#efe9da', amassado=True, tremor=.5); tubo([(17, 164), (180, 166), (343, 165)], .7, ('papel', '#fffdf6'), z=1.9); fita_adesiva(40, 26, 74, 22, -38); fita_adesiva(322, 26, 74, 22, 38); foto('p/vegetal', 0, 0, 360, 330, 1.5)
def caramanchao(x, y, e=1):
    """O caramanchão do pássaro-cetim: duas paredes de gravetos arqueados formando uma avenida."""
    rd = random.Random(5)
    for k in range(150):
        l = -1 if k % 2 else 1; u = rd.uniform(-1, 1); bx, by = x+l*(26+rd.uniform(0, 16))*e+u*6*e, y+u*62*e; an = math.radians((0 if l > 0 else 180)+rd.uniform(-42, 42)); c = rd.uniform(46, 86)*e
        graveto(bx-math.cos(an)*14*e, by-math.sin(an)*14*e, bx+math.cos(an)*c, by+math.sin(an)*c, rd.uniform(1.5, 2.8)*e, rd.choice(['#6b4a2b', '#8a6237', '#523620', '#a07a48']), z=rd.uniform(0, 26)*e, sem=k)
def cena(nome, pronta):
    caramanchao(560, 120, 1.15); [f() for f in (lambda: tampinha(556, 214, 18), lambda: tampinha(600, 250, 16, '#3a6fe0'), lambda: botao(520, 252, 14), lambda: botao(646, 226, 12, '#4a86e8', 2))]
    pena(640, 270, 74, 17, 24, ('cetim', '#1f3bb0'), z=3, nervura=('fio', '#dfe8ff')); lapis(706, 60, 150, 62, r=6)
    papel(ret(34, 40, 330, 350, -3, 3), '#fbf5e7'); fita_adesiva(200, 40, 84, 26, -5)
    tubo('M66 76 L82 350 L356 336', 1.8, ('fio', '#4a4238'), z=4)
    for i, (n, c) in enumerate(((2, '#e6a823'), (4, '#c8402f'), (3, '#4f8a55'), (5, '#2a58c8'))):
        for k in range(n - (0 if i < 3 or pronta else 1)): botao(116+i*62-k*1.9, 326-i*3.2-k*37.2, 18, c, z=3, ang=k*29+i*11)
    bowerbird('feliz' if pronta else 'normal', 452, 366, 1.42, **({} if pronta else {'presa': lambda x, y, e: botao(x-13, y+1, 18, '#2a58c8', z=24, ang=20)}))
    regua(20, 430, 420, 34, 0, 10); laranja(700, 408, 46); folha(703, 405, 50, -38); meia_laranja(806, 318, 38)
    barbante('M560 470 L612 438 L664 480 L742 470 L800 420', 3.6, '#b8372a', z=1); [alfinete(x, y, 8, '#e6a823') for x, y in ((560, 470), (612, 438), (800, 420))]
    foto(nome, 0, 0, 880, 560, 2, 56, 86)
T['cena'] = lambda: cena('cena', False)
T['cena-b'] = lambda: cena('cena-b', True)
@tarefa('logo')
def _():
    w = letras('Bowerbird', 14, 120, 128, ('feltro', '#1f3f9e'), FONTE, 12, 2.4); w2 = letras('.viz', 14+w, 120, 128, ('feltro', '#c8571d'), FONTE, 12, 2.4); print('larg', w, w2)
    foto('logo', 0, 0, round(w+w2+34), 156, 1.5, 48)
if __name__ == '__main__':
    pedidos = [n for n in T if any(n == a or (a.endswith('*') and n.startswith(a[:-1])) for a in sys.argv[1:])]
    if not pedidos: print(' '.join(T))
    for n in pedidos:
        if not (os.environ.get('SO_FALTA') and (IMG/f'{n}.webp').exists()): limpar(); T[n]()
