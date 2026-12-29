"""Bowerbird.viz: o estúdio. Objetos modelados em 3D e "fotografados" de cima (Blender/Cycles, pacote bpy),
com a mesma luz para todos: uma janela grande no alto à esquerda. As medidas são em pixels, como num SVG (y para baixo).
Uso: venv com `pip install bpy pillow numpy`; ver montar.py."""
import bpy, math, random, re, os
from mathutils import Vector
U = 0.01  # 1 px = 0,01 unidade do Blender

# ---------- cena ----------
def limpar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()
_mats = {}
def _hex(c, a=1):
    c = c.lstrip('#'); r = [int(c[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple((v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4) for v in r) + (a,)

def fotografar(arq, x, y, w, h, escala=1, amostras=64, fundo=None, sombra=True, luz=.8):
    """Recorta a mesa no retângulo x,y,w,h (px) e grava em arq. Sem fundo, sai transparente com a sombra."""
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; cy = sc.cycles
    cy.device = 'CPU'; cy.samples = amostras; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
    cy.max_bounces = 5; cy.transparent_max_bounces = 6; cy.caustics_reflective = False; cy.caustics_refractive = False
    sc.render.film_transparent = fundo is None
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    sc.render.resolution_x = round(w*escala); sc.render.resolution_y = round(h*escala); sc.render.resolution_percentage = 100
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(w, h)*U; cam.location = ((x+w/2)*U, -(y+h/2)*U, 40); cam.data.clip_end = 100
    t = max(w, h)*U
    def area(nome, dx, dy, z, tam, forca, cor):
        l = bpy.data.lights.new(nome, 'AREA'); l.shape = 'DISK'; l.size = tam; l.energy = forca; l.color = cor
        o = bpy.data.objects.new(nome, l); o.location = (cam.location.x+dx, cam.location.y+dy, z)
        o.rotation_euler = (Vector((cam.location.x, cam.location.y, 0))-o.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
    d = max(t, 6)
    area('janela', -d*1.15, d*1.15, d*1.35, d*.55, 62*d*d*luz, (1, .965, .9))
    area('rebatedor', d*1.4, -d*.8, d*1.2, d*1.6, 9*d*d*luz, (.85, .92, 1))
    w_ = bpy.data.worlds.new('w'); sc.world = w_; w_.use_nodes = True; bg = w_.node_tree.nodes.get('Background') or w_.node_tree.nodes.new('ShaderNodeBackground')
    bg.inputs[0].default_value = (1, .97, .93, 1); bg.inputs[1].default_value = .42*luz
    if sombra or fundo:
        bpy.ops.mesh.primitive_plane_add(size=400, location=(cam.location.x, cam.location.y, 0)); p = bpy.context.object
        if fundo: p.data.materials.append(fundo)
        else: p.is_shadow_catcher = True
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA' if fundo is None else 'RGB'
    sc.render.filepath = arq; bpy.ops.render.render(write_still=True)

# ---------- materiais ----------
def _mat(nome):
    m = bpy.data.materials.new(nome); m.use_nodes = True; nt = m.node_tree
    return m, nt, next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
def _no(nt, tipo, **k):
    n = nt.nodes.new(tipo)
    for a, v in k.items():
        if a.startswith('i_'): n.inputs[a[2:].replace('_', ' ')].default_value = v
        else: setattr(n, a, v)
    return n
def _coord(nt, sx=1, sy=1, sz=1, rot=0, obj=True):
    c = _no(nt, 'ShaderNodeTexCoord'); m = _no(nt, 'ShaderNodeMapping'); m.inputs['Scale'].default_value = (sx, sy, sz); m.inputs['Rotation'].default_value = (0, 0, rot)
    nt.links.new(c.outputs['Object' if obj else 'UV'], m.inputs[0]); return m
def _relevo(nt, b, alt, forca, dist=.02):
    n = _no(nt, 'ShaderNodeBump', i_Strength=forca, i_Distance=dist); nt.links.new(alt, n.inputs['Height'])
    if b.inputs['Normal'].is_linked: nt.links.new(b.inputs['Normal'].links[0].from_socket, n.inputs['Normal'])
    nt.links.new(n.outputs[0], b.inputs['Normal'])
def _mancha(nt, b, c1, c2, fac, lo=.35, hi=.65):
    r = _no(nt, 'ShaderNodeValToRGB'); r.color_ramp.elements[0].color = _hex(c1); r.color_ramp.elements[1].color = _hex(c2)
    r.color_ramp.elements[0].position = lo; r.color_ramp.elements[1].position = hi
    nt.links.new(fac, r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Base Color'])
def escurece(c, f):
    c = c.lstrip('#'); return '#' + ''.join(f'{max(0, min(255, round(int(c[i:i+2], 16)*f))):02x}' for i in (0, 2, 4))
def material(tipo, cor, **k):
    ch = (tipo, cor, tuple(sorted(k.items())))
    if ch in _mats: return _mats[ch]
    m, nt, b = _mat(f'{tipo}{cor}'); b.inputs['Base Color'].default_value = _hex(cor); L = nt.links
    noise = lambda esc, det=4, **kk: (lambda n, c: (L.new(c.outputs[0], n.inputs['Vector']), n.outputs[0])[1])(_no(nt, 'ShaderNodeTexNoise', i_Scale=esc, i_Detail=det), _coord(nt, **kk))
    if tipo == 'cetim':
        b.inputs['Metallic'].default_value = .72; b.inputs['Roughness'].default_value = .27; b.inputs['Anisotropic'].default_value = .4; b.inputs['Coat Weight'].default_value = .25; b.inputs['Coat Roughness'].default_value = .2; b.inputs['Coat Tint'].default_value = _hex('#aab6ff')
        b.inputs['Sheen Weight'].default_value = .25; b.inputs['Sheen Tint'].default_value = _hex(k.get('brilho', '#8ea0ff'))
        if k.get('uv', True):
            w = _no(nt, 'ShaderNodeTexWave', i_Scale=7, i_Distortion=1.2); c = _coord(nt, .35, 1.8, obj=False, rot=.42); L.new(c.outputs[0], w.inputs[0]); _relevo(nt, b, w.outputs[1], .16)
        else: _relevo(nt, b, noise(.9, 2, sx=1.6, sy=.5, rot=.7), .8, .12)
    elif tipo == 'feltro':
        b.inputs['Roughness'].default_value = .95; b.inputs['Sheen Weight'].default_value = .35; b.inputs['Sheen Roughness'].default_value = .5
        _mancha(nt, b, escurece(cor, .9), escurece(cor, 1.05), noise(13, 9)); _relevo(nt, b, noise(30, 6), .55, .03); _relevo(nt, b, noise(7, 3, sx=1, sy=4, rot=.6), .3, .03)
    elif tipo in ('jeans', 'linho'):
        esc = k.get('esc', 13); a, v = [], None
        for r in ((math.pi/4, 0) if tipo == 'jeans' else (0, math.pi/2)):
            w = _no(nt, 'ShaderNodeTexWave', i_Scale=esc if r else esc*(.35 if tipo == 'jeans' else 1), i_Distortion=.7, i_Detail=2); c = _coord(nt, rot=r); L.new(c.outputs[0], w.inputs[0]); a.append(w.outputs[1])
        mx = _no(nt, 'ShaderNodeMath', operation='MULTIPLY' if tipo == 'jeans' else 'MAXIMUM'); L.new(a[0], mx.inputs[0]); L.new(a[1], mx.inputs[1])
        _mancha(nt, b, escurece(cor, .72), escurece(cor, 1.45 if tipo == 'jeans' else 1.08), mx.outputs[0], .1, .95); _relevo(nt, b, mx.outputs[0], .5, .02); b.inputs['Roughness'].default_value = .9
    elif tipo == 'couro':
        v = _no(nt, 'ShaderNodeTexVoronoi', i_Scale=16); c = _coord(nt); L.new(c.outputs[0], v.inputs[0]); _relevo(nt, b, v.outputs[0], .35, .02)
        _mancha(nt, b, escurece(cor, .72), escurece(cor, 1.15), noise(2.6, 6)); b.inputs['Roughness'].default_value = .5
    elif tipo == 'papel':
        _mancha(nt, b, escurece(cor, .965), escurece(cor, 1.02), noise(5, 9)); _relevo(nt, b, noise(22, 8), .16, .02); b.inputs['Roughness'].default_value = .92
        if k.get('amassado'): _relevo(nt, b, noise(.55, 3), .7, .1)
    elif tipo == 'papelao':
        _mancha(nt, b, escurece(cor, .88), escurece(cor, 1.06), noise(14, 9, sx=.4, sy=2)); _relevo(nt, b, noise(26, 8), .25, .02); b.inputs['Roughness'].default_value = .95
    elif tipo == 'madeira':
        r = k.get('rot', 0); e = k.get('esc', 1); ct = k.get('contraste', 1)
        w = _no(nt, 'ShaderNodeTexWave', bands_direction='Y', i_Scale=.55*e, i_Distortion=9, i_Detail=5, i_Detail_Scale=.7); c = _coord(nt, .1, 1, rot=r); c.inputs['Location'].default_value = (k.get('desl', 0),)*3; L.new(c.outputs[0], w.inputs[0])
        n2 = noise(16*e, 7, sx=.05, sy=2.6, rot=r); n3 = noise(60*e, 4, sx=.04, sy=2, rot=r)
        def soma(p, q, f):
            mm = _no(nt, 'ShaderNodeMath', operation='MULTIPLY'); mm.inputs[1].default_value = f; L.new(q, mm.inputs[0]); ad = _no(nt, 'ShaderNodeMath', operation='ADD'); L.new(p, ad.inputs[0]); L.new(mm.outputs[0], ad.inputs[1]); return ad.outputs[0]
        t0 = soma(soma(n2, w.outputs[1], .34), n3, .3)
        _mancha(nt, b, escurece(cor, 1-.2*ct), escurece(cor, 1+.08*ct), t0, .42, 1.0); _relevo(nt, b, n3, .12, .012); b.inputs['Roughness'].default_value = .5
    elif tipo == 'plastico':
        b.inputs['Roughness'].default_value = .22; b.inputs['Coat Weight'].default_value = .4; b.inputs['Subsurface Weight'].default_value = .12; b.inputs['Subsurface Radius'].default_value = (.2, .2, .2)
    elif tipo == 'osso':
        _mancha(nt, b, escurece(cor, .84), cor, noise(5, 6, sx=.3, sy=3)); b.inputs['Roughness'].default_value = .35; b.inputs['Coat Weight'].default_value = .25
    elif tipo == 'laranja':
        v = _no(nt, 'ShaderNodeTexVoronoi', i_Scale=k.get('esc', 30)); c = _coord(nt); L.new(c.outputs[0], v.inputs[0]); r = _no(nt, 'ShaderNodeValToRGB'); r.color_ramp.elements[1].position = .5; L.new(v.outputs[0], r.inputs[0]); _relevo(nt, b, r.outputs[0], .3, .012)
        _mancha(nt, b, escurece(cor, .9), cor, noise(1.2, 4)); b.inputs['Roughness'].default_value = .38; b.inputs['Subsurface Weight'].default_value = .15
    elif tipo == 'latao': b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = .25
    elif tipo == 'esmalte': b.inputs['Metallic'].default_value = .35; b.inputs['Roughness'].default_value = .28; b.inputs['Coat Weight'].default_value = .6
    elif tipo == 'fio': b.inputs['Roughness'].default_value = .85; b.inputs['Sheen Weight'].default_value = .4; _relevo(nt, b, noise(40, 4), .4, .01)
    elif tipo == 'vidro': b.inputs['Roughness'].default_value = .05; b.inputs['Coat Weight'].default_value = 1
    elif tipo == 'gomo': 
        _mancha(nt, b, escurece(cor, .85), escurece(cor, 1.12), noise(5, 6, sx=1, sy=1)); b.inputs['Roughness'].default_value = .18; b.inputs['Subsurface Weight'].default_value = .3; b.inputs['Coat Weight'].default_value = .5; _relevo(nt, b, noise(8, 3), .3, .03)
    _mats[ch] = m; return m
M = lambda x: x if not isinstance(x, tuple) else material(x[0], x[1], **(x[2] if len(x) > 2 else {}))

# ---------- formas ----------
def pontos(d, passo=14):
    """Caminho SVG (M, L, H, V, C, Q, Z absolutos) -> lista de pontos."""
    t = re.findall(r'[A-Za-z]|-?\d*\.?\d+', d); P = []; i = 0; cmd = ''; x = y = 0; n = lambda: float(t[i])
    def pega(q):
        nonlocal i
        v = [float(z) for z in t[i:i+q]]; i += q; return v
    while i < len(t):
        if t[i].isalpha(): cmd = t[i]; i += 1
        if cmd in 'ML': x, y = pega(2); P.append((x, y)); cmd = 'L'
        elif cmd == 'H': x, = pega(1); P.append((x, y))
        elif cmd == 'V': y, = pega(1); P.append((x, y))
        elif cmd == 'C':
            a = pega(6)
            for k in range(1, passo+1):
                u = k/passo; v = 1-u; P.append((v**3*x+3*v*v*u*a[0]+3*v*u*u*a[2]+u**3*a[4], v**3*y+3*v*v*u*a[1]+3*v*u*u*a[3]+u**3*a[5]))
            x, y = a[4:]
        elif cmd == 'Q':
            a = pega(4)
            for k in range(1, passo+1):
                u = k/passo; v = 1-u; P.append((v*v*x+2*v*u*a[0]+u*u*a[2], v*v*y+2*v*u*a[1]+u*u*a[3]))
            x, y = a[2:]
        elif cmd in 'Zz':
            if len(P) > 1 and math.dist(P[0], P[-1]) < .5: P.pop()
            if i < len(t) and not t[i].isalpha(): break
    return P
def _obj(nome, dados, mat, z=0):
    o = bpy.data.objects.new(nome, dados); bpy.context.scene.collection.objects.link(o)
    if mat: dados.materials.append(M(mat))
    o.location.z = z*U; return o
def recorte(P, mat, esp=6, bisel=2, z=0, furos=(), tremor=0, sem=1):
    """Peça plana recortada: P = pontos ou caminho SVG; esp = espessura em px; tremor = irregularidade da tesoura."""
    if isinstance(P, str): P = pontos(P)
    r = random.Random(sem); c = bpy.data.curves.new('rec', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'
    c.extrude = max(.01, esp/2-bisel)*U; c.bevel_depth = bisel*U; c.bevel_resolution = 3; c.offset = -bisel*U
    for Q in [P, *furos]:
        s = c.splines.new('POLY'); s.points.add(len(Q)-1); s.use_cyclic_u = True
        for p, (x, y) in zip(s.points, Q): p.co = ((x+r.uniform(-tremor, tremor))*U, -(y+r.uniform(-tremor, tremor))*U, 0, 1)
    return _obj('rec', c, mat, z+esp/2)
def circ(x, y, r, n=40, r2=None): return [(x+math.cos(i/n*math.tau)*r, y+math.sin(i/n*math.tau)*(r2 or r)) for i in range(n)]
def ret(x, y, w, h, g=0, r=0):
    cx, cy, a = x+w/2, y+h/2, math.radians(g); q = []
    if r:
        for ox, oy, s in ((w/2-r, -h/2+r, -90), (w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180)): q += [(ox+r*math.cos(math.radians(s+k*15)), oy+r*math.sin(math.radians(s+k*15))) for k in range(7)]
    else: q = [(-w/2, -h/2), (w/2, -h/2), (w/2, h/2), (-w/2, h/2)]
    return [(cx+u*math.cos(a)-v*math.sin(a), cy+u*math.sin(a)+v*math.cos(a)) for u, v in q]
def tubo(P, r, mat, z=None, fecha=False, alturas=None, afina=False):
    if isinstance(P, str): P = pontos(P)
    c = bpy.data.curves.new('tubo', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r*U; c.bevel_resolution = 3; c.use_fill_caps = True
    s = c.splines.new('POLY'); s.points.add(len(P)-1); s.use_cyclic_u = fecha; s.use_smooth = True; n = len(P)
    for i, (p, q) in enumerate(zip(s.points, P)):
        p.co = (q[0]*U, -q[1]*U, (alturas[i] if alturas else 0)*U, 1)
        if afina: p.radius = 1-.75*i/(n-1)
    return _obj('tubo', c, mat, r if z is None else z)
def _reamostra(P, passo):
    out = [P[0]]; falta = passo
    for a, b in zip(P, P[1:]):
        d = math.dist(a, b); p = 0
        while d-p >= falta: p += falta; out.append((a[0]+(b[0]-a[0])*p/d, a[1]+(b[1]-a[1])*p/d)); falta = passo
        falta -= d-p
    return out
def barbante(P, r, cor, z=0, fios=3, volta=None, mat='fio'):
    """Barbante torcido: fios em hélice em volta do caminho."""
    if isinstance(P, str): P = pontos(P)
    Q = _reamostra(P, max(1.2, r*.6)); volta = volta or r*6; n = len(Q)
    for f in range(fios):
        R, A = [], []
        for i, (x, y) in enumerate(Q):
            a = Q[max(0, i-1)]; b = Q[min(n-1, i+1)]; d = math.dist(a, b) or 1; nx, ny = -(b[1]-a[1])/d, (b[0]-a[0])/d
            t = i*max(1.2, r*.6)/volta*math.tau+f*math.tau/fios; R.append((x+nx*math.cos(t)*r*.5, y+ny*math.cos(t)*r*.5)); A.append(math.sin(t)*r*.5)
        tubo(R, r*.56, (mat, escurece(cor, 1-.08*f)), z=z+r, alturas=A)
def costura(P, cor='#f1e6cf', r=1, ponto=7, vao=5, z=8, fecha=True):
    if isinstance(P, str): P = pontos(P)
    Q = _reamostra(P+([P[0]] if fecha else []), 1.5); per = ponto+vao; n = int(len(Q)*1.5/per)
    for k in range(n):
        a = Q[min(len(Q)-1, int(k*per/1.5))]; b = Q[min(len(Q)-1, int((k*per+ponto)/1.5))]; m = ((a[0]+b[0])/2, (a[1]+b[1])/2)
        tubo([a, m, b], r, ('fio', cor), z=z, alturas=[-r, r*.7, -r])
def dentro(P, x, y):
    c = False
    for (a, b), (d, e) in zip(P, P[1:]+P[:1]):
        if (b > y) != (e > y) and x < (d-a)*(y-b)/(e-b)+a: c = not c
    return c
def encolhe(P, d):
    n = len(P); s = sum(a[0]*b[1]-b[0]*a[1] for a, b in zip(P, P[1:]+P[:1])); g = 1 if s > 0 else -1; R = []
    for i, (x, y) in enumerate(P):
        a, b = P[i-1], P[(i+1) % n]; l = math.dist(a, b) or 1; R.append((x-g*(b[1]-a[1])/l*d, y+g*(b[0]-a[0])/l*d))
    return R
def esfera(x, y, r, mat, z=None, achata=1, seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg//2, radius=r*U, location=(x*U, -y*U, (r*achata if z is None else z)*U)); o = bpy.context.object
    o.scale.z = achata; bpy.ops.object.shade_smooth(); o.data.materials.append(M(mat)); return o
def pena(x, y, comp, larg, ang, mat, z=0, ponta=.35, domo=.3, queda=0, curva=0, nervura=None):
    """Pena de tecido: nasce em x,y e aponta para ang (graus, 0 = direita, 90 = baixo)."""
    NU, NV = 16, 8; V, F, UV = [], [], []; a = math.radians(ang)
    for i in range(NU+1):
        u = i/NU; w = larg/2*min(1, (u/.18+.25)**.6)*(1 if u < 1-ponta else math.sqrt(max(0, 1-((u-(1-ponta))/ponta)**2)))
        for j in range(NV+1):
            v = j/NV*2-1; px = u*comp-abs(v)*w*.12; py = v*w+curva*comp*u*u; h = domo*larg*(1-v*v)*(.35+.65*u*(2-u))+z-queda*u
            V.append(((x+px*math.cos(a)-py*math.sin(a))*U, -(y+px*math.sin(a)+py*math.cos(a))*U, max(.3, h)*U)); UV.append((u, j/NV))
    for i in range(NU):
        for j in range(NV): k = i*(NV+1)+j; F.append((k, k+NV+1, k+NV+2, k+1))
    me = bpy.data.meshes.new('pena'); me.from_pydata(V, [], F); uv = me.uv_layers.new()
    for p in me.polygons:
        p.use_smooth = True
        for li in p.loop_indices: uv.data[li].uv = UV[me.loops[li].vertex_index]
    o = _obj('pena', me, mat); sd = o.modifiers.new('s', 'SOLIDIFY'); sd.thickness = .012; sd.offset = -1
    if nervura:
        l = [(x+math.cos(a)*comp*u-math.sin(a)*curva*comp*u*u, y+math.sin(a)*comp*u+math.cos(a)*curva*comp*u*u) for u in (0, .3, .6, .9)]; tubo(l, .5, nervura, z=z+domo*larg*.9, alturas=[-domo*larg*.55, -.1*larg*domo, 0, -queda*.6])
    return o

# ---------- objetos da mesa ----------
def botao(x, y, r=20, cor='#2f62d0', furos=4, z=0, ang=12):
    a = math.radians(ang); fr = r*.12; d = r*.24
    ps = [(x+math.cos(a+k*math.tau/furos+(.78 if furos == 4 else 0))*d, y+math.sin(a+k*math.tau/furos+(.78 if furos == 4 else 0))*d) for k in range(furos)]
    m = ('plastico', cor)
    recorte(circ(x, y, r, 56), m, r*.22, r*.07, z); recorte(circ(x, y, r, 56), m, r*.36, r*.1, z, [circ(x, y, r*.72, 56)])
    for px, py in ps: recorte(circ(px, py, fr*1.25, 20), ('plastico', escurece(cor, .8)), r*.03, r*.01, z+r*.21); recorte(circ(px, py, fr, 20), ('feltro', '#17110d'), r*.03, r*.01, z+r*.225)
def tampinha(x, y, r=24, cor='#2449a8', z=0):
    n = 21*8; P = [(x+math.cos(i/n*math.tau)*r*(1+.045*math.cos(i/8*math.tau)), y+math.sin(i/n*math.tau)*r*(1+.045*math.cos(i/8*math.tau))) for i in range(n)]
    recorte(P, ('esmalte', cor), r*.5, r*.14, z); recorte(circ(x, y, r*.8, 60), ('esmalte', escurece(cor, 1.12)), r*.1, r*.04, z+r*.46)
def ficha(x, y, r=24, cor='#c2372b', z=0, ang=0):
    recorte(circ(x, y, r, 60), ('plastico', cor), r*.2, r*.05, z)
    for k in range(6):
        a = math.radians(ang+k*60); q = [(x+math.cos(a+s*t)*rr, y+math.sin(a+s*t)*rr) for rr, seq in ((r*.99, (-1, -.5, 0, .5, 1)), (r*.76, (1, .5, 0, -.5, -1))) for s in seq for t in (.17,)]
        recorte(q, ('plastico', '#f4ecdc'), r*.05, .2, z+r*.18)
    recorte(circ(x, y, r*.6, 50), ('plastico', escurece(cor, 1.15)), r*.05, .3, z+r*.18)
def laranja(x, y, r=60, z=0, ang=-30):
    esfera(x, y, r, ('laranja', '#ee7b12'), z=z+r*.94, achata=.95, seg=64); a = math.radians(ang)
    esfera(x+math.cos(a)*r*.12, y+math.sin(a)*r*.12, r*.09, ('couro', '#5c6b2a'), z=z+r*1.86, achata=.4)
def folha(x, y, comp=60, ang=-20, cor='#3f7a35', z=60): pena(x, y, comp, comp*.42, ang, ('couro', cor), z=z, ponta=.8, domo=.12, nervura=('couro', '#7fa85a'))
def meia_laranja(x, y, r=60, z=0, gomos=10, giro=0, cor='#f58b1a'):
    recorte(circ(x, y, r, 70), ('laranja', '#ee7b12'), r*.5, r*.16, z); recorte(circ(x, y, r*.93, 70), ('papel', '#fbe9c4'), 3, 1, z+r*.48)
    for k in range(gomos):
        a0 = math.radians(giro)+k*math.tau/gomos+.055; a1 = a0+math.tau/gomos-.11; q = [(x+math.cos((a0+a1)/2)*r*.12, y+math.sin((a0+a1)/2)*r*.12)]+[(x+math.cos(a0+(a1-a0)*i/8)*r*.83, y+math.sin(a0+(a1-a0)*i/8)*r*.83) for i in range(9)]
        recorte(q, ('gomo', cor), 5, 2, z+r*.48)
def setor_laranja(cx, cy, r, g0, g1, gomos, z=0):
    """Um pedaço de laranja cortada, do ângulo g0 ao g1 (graus), com seus gomos."""
    a0, a1 = math.radians(g0), math.radians(g1); n = max(8, int((g1-g0)/6)); S = lambda q: [(cx, cy)]+[(cx+math.cos(a0+(a1-a0)*k/n)*r*q, cy+math.sin(a0+(a1-a0)*k/n)*r*q) for k in range(n+1)]
    recorte(S(1), ('laranja', '#ee7b12'), r*.46, r*.06, z); recorte(S(.93), ('papel', '#fbe9c4'), 3, .8, z+r*.45); p = (a1-a0)/gomos
    for u in range(gomos):
        b0, b1 = a0+u*p+.055, a0+(u+1)*p-.055; m = (b0+b1)/2; recorte([(cx+math.cos(m)*r*.13, cy+math.sin(m)*r*.13)]+[(cx+math.cos(b0+(b1-b0)*k/8)*r*.83, cy+math.sin(b0+(b1-b0)*k/8)*r*.83) for k in range(9)], ('gomo', '#f58b1a'), 5, 2, z+r*.45)
def alfinete(x, y, r=9, cor='#e0a92c', z=0): esfera(x, y, r, ('plastico', cor), z=z+r*1.1)
def papel(P, cor='#f7f0e0', z=0, esp=1.6, tremor=0, mat='papel', **k): return recorte(P, (mat, cor, k) if k else (mat, cor), esp, .4, z, tremor=tremor)
def graveto(x0, y0, x1, y1, r=5, cor='#6b4a2b', z=0, sem=1):
    rd = random.Random(sem); n = 9; L_ = math.dist((x0, y0), (x1, y1)); P = [(x0+(x1-x0)*i/n+rd.uniform(-1, 1)*L_*.012, y0+(y1-y0)*i/n+rd.uniform(-1, 1)*L_*.012) for i in range(n+1)]
    tubo(P, r, ('couro', cor), z=z+r, afina=True)
def fita_adesiva(x, y, w=70, h=24, ang=-20, cor='#efe2b4', z=2):
    q = ret(x-w/2, y-h/2, w, h, ang); recorte(q, ('papel', cor), .8, .2, z, tremor=.6)
def regua(x, y, w, h, z=0, passo=10, cor='#dcb876', num=None):
    recorte(ret(x, y, w, h, 0, 3), ('madeira', cor, {'esc': 1.6, 'rot': 0 if w > h else math.pi/2}), 7, 1.6, z); deit = w > h; n = int((w if deit else h)/passo)
    for i in range(1, n):
        t = (.52 if i % 10 == 0 else .4 if i % 5 == 0 else .24)*(h if deit else w)
        recorte(ret(x+i*passo-.6, y, 1.3, t) if deit else ret(x+w-t, y+h-i*passo-.6, t, 1.3), ('papel', '#4a2f14'), .4, .1, z+7)
def lapis(x, y, comp, ang, cor='#e7ab2e', z=0, r=7):
    a = math.radians(ang); p = lambda u, v=0: (x+math.cos(a)*u-math.sin(a)*v, y+math.sin(a)*u+math.cos(a)*v)
    tubo([p(r*3.6), p(comp-r*3)], r, ('esmalte', cor), z=z+r); tubo([p(comp-r*3), p(comp-r*1.4)], r*1.05, ('latao', '#cfa64a'), z=z+r); tubo([p(comp-r*1.4), p(comp)], r*.95, ('feltro', '#d6766c'), z=z+r)
    for a0, a1, r0, r1, c in ((0, r*1.1, .12, .36, '#2a2320'), (r*1.1, r*3.6, .36, 1, '#e8c793')):
        c_ = bpy.data.curves.new('p', 'CURVE'); c_.dimensions = '3D'; c_.bevel_depth = r*U; s = c_.splines.new('POLY'); s.points.add(1)
        for q, u, rr in zip(s.points, (a0, a1), (r0, r1)): X, Y = p(u); q.co = (X*U, -Y*U, 0, 1); q.radius = rr
        _obj('p', c_, ('osso', c), z+r)
def almofada(P, mat, alt=10, z=0, grade=.8, borda=None):
    """Peça estofada: a altura cresce da borda para o meio (bicos, corpos). borda = largura da curva até o topo, em px."""
    import numpy as np
    if isinstance(P, str): P = pontos(P)
    A = np.array(P); B = np.roll(A, -1, 0); x0, y0 = A.min(0)-1; x1, y1 = A.max(0)+1
    X, Y = np.meshgrid(np.arange(x0, x1, grade), np.arange(y0, y1, grade)); Q = np.stack([X.ravel(), Y.ravel()], 1)
    D = np.full(len(Q), 1e9); C = np.zeros(len(Q), bool)
    for a, b in zip(A, B):
        ab = b-a; t = np.clip(((Q-a)@ab)/max(1e-9, ab@ab), 0, 1); D = np.minimum(D, np.hypot(*(Q-(a+t[:, None]*ab)).T))
        cr = (a[1] > Q[:, 1]) != (b[1] > Q[:, 1]); C ^= cr & (Q[:, 0] < (b[0]-a[0])*(Q[:, 1]-a[1])/((b[1]-a[1]) or 1e-9)+a[0])
    m = borda or D[C].max(); S = np.where(C, D, -D); H = np.where(S > 0, alt*np.sqrt(np.clip(1-(1-np.clip(S/m, 0, 1))**2, 0, 1)), 0)
    n, k = X.shape; ok = S > -grade*1.1; ide = -np.ones(len(Q), int); ide[ok] = np.arange(ok.sum()); fora = ok & (S < 0)
    # os vértices de fora encostam na borda: contorno liso
    V = Q.copy()
    for i in np.where(fora)[0]:
        q = Q[i]; best = None
        ab = B-A; t = np.clip(((q-A)*ab).sum(1)/np.maximum(1e-9, (ab*ab).sum(1)), 0, 1); R = A+t[:, None]*ab; j = np.argmin(np.hypot(*(R-q).T)); V[i] = R[j]
    vs = [(V[i][0]*U, -V[i][1]*U, H[i]*U) for i in np.where(ok)[0]]; F = []
    for r in range(n-1):
        for c in range(k-1):
            q = [r*k+c, (r+1)*k+c, (r+1)*k+c+1, r*k+c+1]
            if all(ok[i] for i in q): F.append(tuple(int(ide[i]) for i in q))
    me = bpy.data.meshes.new('alm'); me.from_pydata(vs, [], F); [setattr(p, 'use_smooth', True) for p in me.polygons]
    return _obj('alm', me, mat, z)

def letras(txt, x, y, corpo, mat, fonte, esp=10, bisel=1.6, z=0, espaco=1.0, tremor=2):
    """Letras recortadas; devolve a largura em px."""
    f = bpy.data.fonts.load(fonte); cx = x; r = random.Random(3)
    for i, ch in enumerate(txt):
        c = bpy.data.curves.new('l', 'FONT'); c.body = ch; c.font = f; c.size = corpo*U; c.extrude = max(.01, esp/2-bisel)*U; c.bevel_depth = bisel*U; c.bevel_resolution = 3; c.offset = -bisel*U*.5
        o = _obj('l', c, mat[i % len(mat)] if isinstance(mat, list) else mat, z+esp/2); bpy.context.view_layer.update()
        o.location.x = cx*U; o.location.y = -(y+r.uniform(-tremor, tremor))*U; o.rotation_euler.z = math.radians(r.uniform(-tremor, tremor))
        o2 = o.dimensions.x/U; av = bpy.data.curves.new('m', 'FONT'); av.font = f; av.size = corpo*U; av.body = ch+'|'; w1 = _larg(av); av.body = '|'; cx += (w1-_larg(av))*espaco
    return cx-x
def _larg(c):
    o = bpy.data.objects.new('m', c); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); v = o.dimensions.x/U; bpy.data.objects.remove(o); return v
