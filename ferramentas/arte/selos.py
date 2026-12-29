"""Selos (disco de feltro com uma montagem em cima) e os objetos da gaveta, cada um em 160 x 160."""
from salas import *
import math
def disco(cor, linha='#f6ecd2'):
    recorte(circ(80, 80, 66, 90), ('feltro', cor), 7, 2.4, 0, tremor=.35); costura(circ(80, 80, 59, 90), linha, 1.1, 7, 5, 8)
def q_primeira(): disco('#e6b64c'); barbante('M58 64 C54 40 76 32 90 34 C110 38 116 58 104 74 C96 84 82 86 81 102', 4.2, VM, z=8); botao(81, 121, 10, AZ, z=8)
def q_ato1(): disco('#c8574a'); recorte(circ(80, 80, 38), ('papel', '#fbf5e7'), 2, .5, 8, tremor=.3); setor_laranja(80, 80, 34, 0, 250, 8, 10); alfinete(100, 58, 7, AZ, z=10)
def q_ato2(): disco('#2f55b8'); [pilha_(50+i*20, 112, n, 9, c) for i, (n, c) in enumerate(((2, AM), (4, '#f2ead6'), (3, VD), (5, VM)))]
def pilha_(x, y, n, r, cor):
    for k in range(n): botao(x+((k*7) % 3-1)*.5, y-k*r*2.04, r, cor, z=8, ang=k*31)
def q_ato3(): disco('#5b8f60'); [botao(80+math.cos(a)*36, 80+math.sin(a)*36, 9, CZ, z=8, ang=a*40) for a in [i*math.tau/8 for i in range(8)]]; tampinha(80, 80, 21, AZ, z=8)
def q_ato4(): disco('#efe0bd', AZ); recorte(ret(48, 96, 26, 22), ('feltro', '#dc8a4a'), 7, 2, 8, tremor=.4); recorte(ret(86, 70, 26, 48), ('feltro', VM), 7, 2, 8, tremor=.4); graveto(40, 121, 121, 119, 3.4, z=9, sem=2)
def q_transferir(): disco('#7d57b0'); pena(48, 116, 92, 24, -48, ('cetim', '#1f3bb0'), z=9, nervura=('fio', '#dfe8ff')); botao(108, 108, 9, AM, z=8)
def q_calibrado(): disco('#dbe2e6', AZ); [recorte(circ(80, 80, r), ('feltro', c), 4, 1.2, 7+i*4, tremor=.3) for i, (r, c) in enumerate(((44, AZ), (29, '#f2ead6'), (15, VM)))]; alfinete(83, 77, 7, AM, z=20)
def q_revisao(): disco('#e89a3c'); barbante([(80+math.cos(a)*32, 80+math.sin(a)*32) for a in [math.radians(-40+i*6) for i in range(51)]], 4.2, '#2a4fae', z=8); recorte([(100, 42), (118, 66), (90, 68)], ('feltro', '#2a4fae'), 6, 1.6, 9)
def q_sequencia(): disco('#f0e4c6', VM); [tampinha(x, y, 19, c, z=8) for x, y, c in ((54, 92, AZ), (80, 62, VM), (107, 92, AM))]
def q_projeto():
    disco('#24479c'); papel(ret(50, 54, 60, 52), '#fbf6ea', z=8); [pilha_(62+i*18, 98, n, 6, c) for i, (n, c) in enumerate(((1, CZ), (3, AZ), (2, CZ)))]
    for a, k in (((42, 53, 119, 51), 1), ((41, 108, 118, 110), 2), ((49, 44, 48, 117), 3), ((111, 44, 113, 116), 5)): graveto(*a, 3.6, z=11, sem=k)
def q_honesto(): disco('#8c4f2a'); regua(36, 72, 90, 22, 8, 8); alfinete(50, 66, 7, VM, z=14); alfinete(104, 66, 7, AZ, z=14)
def q_oficina(): disco('#9cc0d8', '#24479c'); [botao(x, y, r, c, z=8+z, ang=a) for x, y, r, c, z, a in ((60, 92, 17, AZ, 0, 9), (98, 96, 15, AM, 0, 40), (80, 66, 19, VM, 6, 70), (108, 66, 11, VD, 0, 20), (52, 62, 9, '#f2ead6', 0, 0))]
def o_oficina(): botao(54, 92, 24, AZ, z=0, ang=9); botao(106, 104, 21, AM, ang=40); botao(82, 58, 27, VM, z=8, ang=70); botao(122, 62, 15, VD); laranja(38, 46, 17)
def o_revisao(): barbante([(80+math.cos(a)*(58-i*.13), 84+math.sin(a)*(54-i*.13)) for i, a in enumerate([i*.16 for i in range(236)])], 4, VM, z=0); barbante('M128 98 C150 118 138 142 104 140', 4, VM, z=6)
def o_caderno(): recorte(ret(30, 18, 100, 126, -4, 5), ('couro', '#7a4526'), 9, 2.4); papel(ret(39, 22, 90, 118, -4, 2), '#fbf5e7', z=9); [tubo([(50, 48+i*17), (112, 44+i*17)], 1.1, ('fio', '#8fa6c8'), z=11) for i in range(5)]; lapis(66, 130, 86, -50, z=12, r=5)
def o_selos(): tampinha(58, 92, 34, AZ); tampinha(108, 68, 30, VM, z=3); tampinha(106, 122, 22, AM)
def o_jasei(): regua(16, 62, 130, 34, 0, 8); alfinete(40, 58, 9, VM, z=6); alfinete(116, 58, 9, AZ, z=6)
def o_certificado(): papel(ret(18, 30, 124, 92, -3, 3), '#fbf5e7', tremor=.4); [tubo([(36, 58+i*15), (124-i*22, 54+i*15)], 1.2, ('fio', '#6a6052'), z=2) for i in range(3)]; recorte([(98, 104), (90, 148), (104, 138), (112, 150), (116, 106)], ('cetim', VM), 3, .8, 3); tampinha(106, 100, 21, AZ, z=6)
def o_fontes(): recorte([(44, 26), (132, 26), (132, 78), (44, 78), (24, 60), (24, 44)], ('papelao', '#d9b98a'), 5, 1.2, tremor=.3); recorte([(52, 86), (140, 86), (140, 138), (52, 138), (32, 120), (32, 104)], ('papel', '#fbf5e7'), 3, .8, tremor=.3); botao(42, 52, 8, AZ, z=5); botao(50, 112, 8, VM, z=3); [tubo([(62, 44+i*15), (120, 44+i*15)], 1.2, ('fio', '#6b4a2b'), z=6) for i in range(2)]; [tubo([(68, 104+i*15), (126, 104+i*15)], 1.2, ('fio', '#6a6052'), z=4) for i in range(2)]
def o_projeto(): papel(ret(30, 34, 100, 88), '#fbf6ea'); [pilha(52+i*28, 110, n, 9, c) for i, (n, c) in enumerate(((2, CZ), (4, AZ), (3, CZ)))]; [graveto(*a, 5.4, z=3, sem=k) for a, k in (((18, 33, 144, 29), 1), ((17, 126, 142, 129), 2), ((29, 18, 27, 140), 3), ((132, 19, 135, 141), 5))]
