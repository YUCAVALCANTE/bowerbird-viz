"""Bowerbird.viz: peças para escrever o conteúdo das missões em Python (PT e EN lado a lado).
Os arquivos ato1.py … ato4.py usam estas funções; gerar_conteudo.py junta tudo em conteudo/jogo.json."""

def L(pt, en):
    return {"pt": pt, "en": en}

# ---------- contextos ----------
def recibos(*itens):
    return {"tipo": "recibos", "itens": [{"rot": r, "val": v} for r, v in itens]}
def tabela(colunas, linhas, legenda=None):
    return {"tipo": "tabela", "colunas": colunas, "linhas": linhas, **({"legenda": legenda} if legenda else {})}
def nota(texto, titulo=None):
    return {"tipo": "nota", "texto": texto, **({"titulo": titulo} if titulo else {})}
def ficha(titulo, *linhas):
    return {"tipo": "ficha", "titulo": titulo, "linhas": [list(x) for x in linhas]}
def fluxo(colunas, legenda=None):
    """colunas = [[nó, nó], [nó], ...]; nó = L(...) ou (L(...), True) para destacar"""
    cols = [[{"t": n[0], "destaque": True} if isinstance(n, tuple) else {"t": n} for n in c] for c in colunas]
    return {"tipo": "fluxo", "colunas": cols, **({"legenda": legenda} if legenda else {})}

def grafico(modelo="peca", **cenario):
    """uma peça montada, parada, dentro do enunciado"""
    return {"tipo": "grafico", "cenario": {"modelo": modelo, **cenario}}
def par(*pecas):
    """duas ou mais peças lado a lado, com letra: par(dict, dict) ou par((L(rótulo), dict), ...)"""
    return {"tipo": "par", "pecas": [{"rot": p[0], "cenario": {"modelo": "peca", **p[1]}} if isinstance(p, tuple) else {"cenario": {"modelo": "peca", **p}} for p in pecas]}
def i(id, nome, v, **k): return {"id": id, "nome": nome if isinstance(nome, dict) else L(nome, nome), "v": v, **k}
def un(nome, u=None, casas=0, antes=None): return {k: v for k, v in {"nome": nome, "un": u, "casas": casas, "antes": antes}.items() if v is not None}
def ser(id, nome, v, **k): return {"id": id, "nome": nome if isinstance(nome, dict) else L(nome, nome), "v": v, **k}
def le(t, bom, *se):
    """o que o visitante lê quando as condições valem; a primeira regra que serve é a que aparece"""
    return {"t": t, "bom": bom, "se": [list(c) for c in se]}
def titulos(ini, *ops, rot=None):
    """campo de escolher o título da peça + a lista que o desenho usa"""
    return {"titulos": [{"id": a, "t": t} for a, t in ops], "campo": opc("titulo", rot or L("Título", "Title"), ini, [(a, t) for a, t in ops], longas=True)}

# ---------- exercícios ----------
def _base(tipo, enunciado, explica, pistas, contexto=None, **extra):
    assert len(pistas) == 2, enunciado
    d = {"tipo": tipo, "enunciado": enunciado, "explica": explica, "pistas": pistas}
    if contexto: d["contexto"] = contexto if isinstance(contexto, list) else [contexto]
    d.update({k: v for k, v in extra.items() if v is not None})
    return d

_giro = [0]

def _girar(opcoes):
    """Põe a certa numa posição que gira (A, B, C, A...), mantendo a ordem das erradas.
    Sem isso, quem escreve tende a pôr a certa sempre no começo."""
    certa = next(o for o in opcoes if o[1])
    erradas = [o for o in opcoes if not o[1]]
    alvo = _giro[0] % len(opcoes)
    _giro[0] += 1
    return erradas[:alvo] + [certa] + erradas[alvo:]

def escolha(enunciado, opcoes, explica, pistas, contexto=None, apoio=None):
    """opcoes = [(texto, certa, porque)]: exatamente uma certa; o porquê aparece quando a pessoa escolhe aquela ficha."""
    assert sum(1 for o in opcoes if o[1]) == 1, enunciado
    opcoes = _girar(opcoes)
    return _base("escolha", enunciado, explica, pistas, contexto, apoio=apoio,
                 opcoes=[{"texto": t, "certa": c, "porque": p} for t, c, p in opcoes])

def multipla(enunciado, opcoes, explica, pistas, contexto=None, apoio=None):
    """opcoes = [(texto, certa)]"""
    assert any(c for _, c in opcoes) and not all(c for _, c in opcoes), enunciado
    return _base("multipla", enunciado, explica, pistas, contexto, apoio=apoio, opcoes=[{"texto": t, "certa": c} for t, c in opcoes])

def classificar(enunciado, categorias, itens, explica, pistas, contexto=None, apoio=None):
    """categorias = [(id, nome)]; itens = [(texto, id)]"""
    ids = {c[0] for c in categorias}
    assert all(i[1] in ids for i in itens), enunciado
    return _base("classificar", enunciado, explica, pistas, contexto, apoio=apoio,
                 categorias=[{"id": i, "nome": n} for i, n in categorias], itens=[{"texto": t, "cat": c} for t, c in itens])

def ordenar(enunciado, itens, explica, pistas, contexto=None, apoio=None):
    """itens já na ordem certa; o jogo embaralha"""
    return _base("ordenar", enunciado, explica, pistas, contexto, apoio=apoio, itens=itens)

def meta(t, c, erro=None):
    """Uma meta da mesa: c = [saída do modelo, operador, valor] (js/jogo/leituras.js); erro = o que dizer quando falta."""
    d = {"t": t, "c": list(c)}
    if erro: d["erro"] = erro
    return d

MODELOS = {"peca", "montar", "olho", "regua", "caixas", "mapa"}
def qtd(id, rot, ini, passo=1, un=None, **k): return {"id": id, "rot": rot, "tipo": "num", "ini": ini, "passo": passo, **({"un": un} if un else {}), **k}
def opc(id, rot, ini, ops, **k): return {"id": id, "rot": rot, "tipo": "opc", "ini": ini, "ops": [list(o) for o in ops], **k}
def liga(id, rot, ini=False): return {"id": id, "rot": rot, "tipo": "liga", "ini": ini}

def lab(enunciado, modelo, cenario, metas, solucao, explica, pistas, apoio=None):
    """A mesa: um modelo de leituras.js com campos para mexer. solucao = {campo: valor} que cumpre as metas (o CI confere)."""
    assert modelo in MODELOS, modelo
    ids = {c["id"] for c in cenario["campos"]}
    assert set(solucao) <= ids, (enunciado, set(solucao) - ids)
    return _base("lab", enunciado, explica, pistas, None, apoio=apoio, modelo=modelo, cenario=cenario, metas=metas, solucao=solucao)

def numero(enunciado, resposta, explica, pistas, contexto=None, unidade=None, tolerancia=0.05, rotulo=None, dica_erro=None, apoio=None):
    return _base("numero", enunciado, explica, pistas, contexto, apoio=apoio, resposta=resposta, unidade=unidade, tolerancia=tolerancia,
                 rotulo=rotulo, dicaErro=dica_erro)

def termo(t, d):
    return {"t": t, "d": d}

def missao(id, mundo, titulo, quem, abertura, ideia, termos, etapas, transf, regra, revisao, resumo=None, desafio=False, aparte=None):
    assert quem in ("bower", "pipa", "kuka")
    assert all(r["tipo"] == "escolha" for r in revisao) and revisao, id
    d = {"id": id, "mundo": mundo, "titulo": titulo, "quem": quem, "abertura": abertura, "ideia": ideia, "termos": termos,
         "etapas": etapas, "transf": transf, "regra": regra, "revisao": revisao}
    if resumo: d["resumo"] = resumo
    if desafio: d["desafio"] = True
    if aparte:  # uma fala curta de outro personagem na abertura (quem é dono do caso e ainda não apareceu)
        assert aparte[0] in ("bower", "pipa", "kuka") and aparte[0] != quem, id
        d["aparte"] = {"quem": aparte[0], "texto": aparte[1]}
    return d

# ---------- mundos e atos (a ordem e os atos vêm do GDD e de conteudo/site.json) ----------
ATOS = [
    {"nome": L("Perguntar", "Ask")},
    {"nome": L("Ver", "See")},
    {"nome": L("Lapidar", "Refine")},
    {"nome": L("Ser honesto", "Be honest")},
]
MUNDOS = [
    (1, "Question", "lupa", L("A pergunta, o público e a comparação", "The question, the audience and the comparison")),
    (2, "Evidence", "balanca", L("Média, taxa e o dado que falta", "Averages, rates and missing data")),
    (3, "Eye", "olho", L("Como o olho lê posição, área e cor", "How the eye reads position, area and colour")),
    (4, "Translate", "pincel", L("Do número ao objeto na mesa", "From the number to the object on the table")),
    (5, "Sketch", "folha", L("Cinco rascunhos para os mesmos dados", "Five sketches for the same data")),
    (6, "Beyond", "estrela", L("Snow, Nightingale, Du Bois e os quipus", "Snow, Nightingale, Du Bois and the quipus")),
    (7, "Focus", "alvo", L("Limpar, destacar e escrever o título", "Clear away, highlight and write the title")),
    (8, "Lie", "lupa", L("Eixo, recorte e agregação que enganam", "Axes, cuts and groupings that mislead")),
    (9, "Truth", "escudo", L("Conserto, incerteza e limite", "Repair, uncertainty and limits")),
    (10, "Exhibit", "camadas", L("Curadoria, crítica e acesso", "Curation, critique and access")),
]
