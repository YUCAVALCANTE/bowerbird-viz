"""As dez salas da galeria: uma pequena montagem de objetos por mundo, em 360 x 330, sobre um cartão."""
from bichos import *
AZ, VM, AM, VD, KR, CZ = '#2a58c8', '#c8402f', '#e6a823', '#4f8a55', '#cda876', '#b5aa96'
def cartao(cor, g=0, w=300, h=270): papel(ret(180-w/2, 165-h/2, w, h, g, 4), cor, esp=2.2, tremor=.35)
def pilha(x, y, n, r, cor):
    for k in range(n): botao(x+((k*7) % 3-1)*.7, y-k*r*2.04, r, cor, z=2, ang=k*31)
def s01(): 
    cartao('#f6efdf', -2); barbante('M112 118 C104 62 150 38 186 42 C232 46 252 84 232 118 C216 146 180 150 180 200', 7, VM, z=2); botao(180, 246, 20, AZ, z=2)
def s02():
    cartao('#e9d9b4', 1.5); setor_laranja(150, 176, 90, 0, 288, 8, 2); setor_laranja(184, 138, 90, -70, -2, 2, 2)
def s03():
    cartao('#dfe6ea', -1); barbante('M52 168 C100 78 260 78 308 168 C260 252 100 252 52 168', 6, '#4a3320', z=2, ); recorte(circ(180, 166, 54), ('feltro', '#8fb4d8'), 7, 2, 2, tremor=.5); botao(180, 166, 36, AZ, z=9); esfera(180, 166, 13, ('vidro', '#08070f'), z=22, achata=.6)
    for i in range(7): u = i/6; pena(86+u*188, 110-math.sin(u*math.pi)*28, 46, 13, -138+u*96, ('cetim', '#172a86'), z=5, ponta=.5, domo=.12)
def s04():
    cartao('#f6efdf', 1); 
    for x, n, c in ((84, 2, AM), (148, 4, VM), (212, 3, VD), (276, 5, AZ)): pilha(x, 262, n, 20, c)
    barbante('M84 178 L148 98 L212 138 L276 56', 4, '#7a2018', z=22)
    for x, y in ((84, 178), (148, 98), (212, 138), (276, 56)): alfinete(x, y, 9, '#f2ead6', z=22)
def s05():
    papel(ret(38, 40, 236, 236, -9, 3), '#e8d6ae'); papel(ret(58, 36, 236, 236, 3, 3), '#dfe6ea', z=2); papel(ret(62, 44, 236, 236, -3, 3), '#fbf6ea', z=4)
    tubo('M92 76 L92 244 L266 236', 1.8, ('fio', '#4a4238'), z=7); tubo('M106 214 C130 170 146 190 168 160 C190 128 206 168 250 92', 2.6, ('fio', '#2a4fae'), z=7)
    for k, (x, a) in enumerate(((118, 30), (150, 52), (182, 44), (214, 84))): tubo([(x, 236-k), (x, 236-k-a), (x+18, 235-k-a), (x+18, 235-k)], 1.3, ('fio', '#8a8072'), z=7)
    lapis(196, 236, 170, -52, z=8, r=8)
def s06():
    cartao('#efe2c4', -1.5, 312, 290); graveto(34, 62, 328, 52, 8, '#6b4a2b', z=3, sem=4)
    for i, (x, l, c, ns) in enumerate(((66, 196, VM, (50, 100, 112, 150)), (106, 150, AM, (40, 52, 96)), (146, 214, '#f1e6cf', (64, 76, 88, 150, 186)), (186, 172, AZ, (46, 90, 134)), (226, 204, VD, (58, 118, 130, 176)), (266, 138, '#8c4f2a', (52, 98)), (302, 184, '#f1e6cf', (44, 56, 110, 150)))):
        x2 = x+((i*5) % 3-1)*4; barbante(f'M{x} 56 C{x+3} {56+l*.4} {x2-4} {56+l*.7} {x2} {56+l}', 4, c, z=4); barbante(circ(x, 57, 11, 26, 8)+[(x+11, 57)], 3.4, c, z=9)
        for n in ns: esfera(x+(x2-x)*n/l, 56+n, 8.4, ('fio', c), z=8, achata=.8); barbante([(x+(x2-x)*n/l-8, 56+n+4), (x+(x2-x)*n/l, 56+n-1), (x+(x2-x)*n/l+8, 56+n-4)], 2.4, escurece(c, .85), z=12)
def s07():
    cartao('#e4ead9', 1)
    for j in range(5):
        for i in range(5):
            x, y = 76+i*52, 62+j*52
            if (i, j) == (3, 1): tampinha(x, y, 27, AZ, z=2)
            else: botao(x, y, 14, CZ, z=2, ang=i*37+j*19)
def s08():
    cartao('#f3dfd2', -1); recorte(ret(98, 190, 70, 66), ('feltro', '#dc8a4a'), 8, 2.5, 2, tremor=.6); recorte(ret(202, 50, 70, 206), ('feltro', VM), 8, 2.5, 2, tremor=.6)
    recorte('M36 248 L62 238 L88 250 L114 238 L140 250 L166 238 L192 250 L218 238 L244 250 L270 238 L296 250 L322 238 L322 300 L36 300Z', ('papel', '#cda876'), 5, 1, 9)
    costura('M40 262 L320 262', '#7a4a1c', 1.6, 12, 8, 14, fecha=False)
def s09():
    cartao('#dfe6ea', 1); regua(48, 40, 34, 222, 2, 7)
    for x, h, c in ((112, 128, '#8fb4e8'), (184, 148, AZ), (256, 140, '#8fb4e8')):
        recorte(ret(x-2, 262-h, 52, h), ('feltro', c), 8, 2.5, 2, tremor=.6); tubo([(x+24, 262-h-26), (x+24, 262-h+26)], 2.4, ('fio', '#3a2a18'), z=12); [tubo([(x+14, 262-h+d), (x+34, 262-h+d)], 2.4, ('fio', '#3a2a18'), z=12) for d in (-26, 26)]
def s10():
    papel(ret(58, 52, 244, 220, 0, 3), '#fbf6ea')
    for x, n, c in ((106, 2, CZ), (152, 3, CZ), (198, 5, AZ), (244, 3, CZ)): pilha(x, 236, n, 15, c)
    for a, k in (((28, 46, 334, 40), 1), ((26, 280, 332, 284), 2), ((50, 22, 46, 304), 3), ((310, 24, 314, 302), 5)): graveto(*a, 9, '#6b4a2b', z=3, sem=k)
    for x, y in ((49, 44), (311, 41), (48, 281), (312, 283)): barbante([(x-14, y-13), (x, y), (x+14, y+13)], 3.4, '#d8c394', z=20); barbante([(x-13, y+14), (x, y), (x+13, y-14)], 3.4, '#d8c394', z=22)
SALAS = [s01, s02, s03, s04, s05, s06, s07, s08, s09, s10]
