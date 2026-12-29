"""Gera as páginas do Bowerbird.viz a partir do conteúdo: index.html (a casca do jogo), ementa/, aulas/ e 404.html.
As páginas estáticas trazem português e inglês (data-l); js/pagina.js mostra o idioma escolhido. Sem JavaScript, fica o português.
Uso: python3 ferramentas/gerar_paginas.py [--conferir]"""
import html, json, re, sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent
C = json.loads((RAIZ / "conteudo/jogo.json").read_text(encoding="utf-8"))
S = json.loads((RAIZ / "conteudo/site.json").read_text(encoding="utf-8"))["mundos"]
V = 1  # versão do CSS: suba ao mudar css/
URL = "https://yucavalcante.com/bowerbird-viz/"
HORAS = 14
CSP = ("default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https://*.goatcounter.com; font-src 'self'; "
       "connect-src 'self' https://mssudkzjvzbbdnlwnxso.supabase.co https://*.goatcounter.com; object-src 'none'; base-uri 'self'; form-action 'none'")
e = lambda s: html.escape(str(s), quote=False)
def neg(s): return re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", re.sub(r"(\d) (?=(?:mil|min|cm|mm|h|m|%|reais|pontos)(?!\w))", "\\1\u00a0", e(s))).replace("R$ ", "R$\u00a0")
def rico(s):
    sai, lista = [], []
    for l in s.split("\n") + [""]:
        if l.startswith("- "): lista.append(f"<li>{neg(l[2:])}</li>"); continue
        if lista: sai.append("<ul>" + "".join(lista) + "</ul>"); lista = []
        if l.strip(): sai.append(f"<p>{neg(l)}</p>")
    return "".join(sai)
def duas(tag, pt, en, cls="", f=neg):
    c = f' class="{cls}"' if cls else ""
    return f'<{tag}{c} data-l="pt">{f(pt)}</{tag}><{tag}{c} data-l="en" lang="en" hidden>{f(en)}</{tag}>'
def d(tag, o, cls="", f=neg):
    if isinstance(o, str): return f"<{tag}>{f(o)}</{tag}>"
    return duas(tag, o["pt"], o["en"], cls, f)
vai = lambda pt, en: f'<span data-l="pt">{neg(pt)}</span><span data-l="en" lang="en" hidden>{neg(en)}</span>'
QUEM = {"bower": ("Bowerbird", "Bowerbird"), "pipa": ("Pipa", "Pipa"), "kuka": ("Dona Kuka", "Dona Kuka")}
ATO = [("Perguntar", "Ask", "Quem vai olhar, o que vai decidir e que número responde.", "Who will look, what they will decide and which number answers."), ("Ver", "See", "Como o olho lê, e como o dado vira objeto na mesa.", "How the eye reads, and how data becomes an object on the table."), ("Lapidar", "Refine", "Formas que ficaram na história, limpeza, destaque e título.", "Forms that made history, clearing away, emphasis and titles."), ("Ser honesto", "Be honest", "Reconhecer o truque, consertar, mostrar a dúvida e defender a peça.", "Spot the trick, fix it, show the doubt and defend the piece.")]
img = lambda r, nome, w, h, cls="", extra=' loading="lazy"': f'<img{f" class={chr(34)}{cls}{chr(34)}" if cls else ""} src="{r}img/{nome}" alt="" width="{w}" height="{h}"{extra}>'
PROV = {"@type": "Organization", "name": "Code Fauna", "url": "https://yucavalcante.com/code-fauna/"}

def fio_v():
    """O barbante da ementa: um pedaço que se repete para baixo, com a torção das mechas (img/barbante.svg)."""
    import math
    X = lambda y: 45 + 9 * math.sin(2 * math.pi * y / 320); w = 9; m = luz = ""; n = 64
    d = "M" + "L".join(f"{X(y):.1f} {y}" for y in range(-8, 330, 4))
    for i in range(-1, n + 1):
        y = i * 320 / n; k = 9 * 2 * math.pi / 320 * math.cos(2 * math.pi * y / 320); q = math.hypot(k, 1); tx, ty = k / q, 1 / q; l, g = w * .26, w * .36
        px, py = tx * g - ty * l, ty * g + tx * l; x = X(y)
        m += f"M{x - px:.1f} {y - py:.1f}L{x + px:.1f} {y + py:.1f}"; luz += f"M{x - px * .5 - .7:.1f} {y - py * .5 - .9:.1f}L{x + px * .3 - .7:.1f} {y + py * .3 - .9:.1f}"
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="90" height="320" viewBox="0 0 90 320" fill="none" stroke-linecap="round"><path d="{d}" stroke="#3a2510" stroke-opacity=".26" stroke-width="9" transform="translate(4 5)"/><path d="{d}" stroke="#6b2119" stroke-width="{w}"/><path d="{m}" stroke="#b8372a" stroke-width="4.1"/><path d="{luz}" stroke="#ff8a70" stroke-opacity=".6" stroke-width="1.3"/></svg>\n'

def cabeca(r, cam, titulo, desc, ld, tipo="website", jogo=False):
    assert len(titulo) <= 60 and len(desc) <= 155, (titulo, len(titulo), len(desc))
    u = URL + cam
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<title>{e(titulo)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="theme-color" content="#1c3580">
<link rel="canonical" href="{u}">
<link rel="icon" href="{r}img/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="{r}img/apple-touch-icon.png">
<link rel="manifest" href="{r}manifest.webmanifest">
<meta property="og:type" content="{tipo}">
<meta property="og:site_name" content="Code Fauna">
<meta property="og:title" content="{html.escape(titulo)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{u}">
<meta property="og:image" content="{URL}img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="pt_BR">
<meta property="og:locale:alternate" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<link rel="preload" href="{r}fontes/dm-serif-display-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{r}css/base.css?v={V}">
<link rel="stylesheet" href="{r}css/{"jogo" if jogo else "paginas"}.css?v={V}">
{"".join(f'<link rel="preload" href="img/{i}.webp" as="image">' for i in ("logo",)) if jogo else ""}{f'<link rel="modulepreload" href="{r}js/jogo/app.js">' if jogo else f'<script src="{r}js/pagina.js" type="module"></script>'}
<script src="/code-fauna/js/medicao.js" defer></script>
</head>
'''
def topo(r):
    return f'''<body>
<a class="pular" href="#conteudo">{vai("Pular para o conteúdo", "Skip to content")}</a>
<header class="topo"><div class="topo-in">
  <a class="voltar-cf" href="/code-fauna/" aria-label="Code Fauna"><span aria-hidden="true">‹</span><span class="vt">Code Fauna</span></a>
  <a class="marca" href="{r}">Bowerbird.viz</a>
  <div class="lang" role="group" aria-label="Idioma / Language"><button type="button" data-lang="pt" aria-pressed="true" aria-label="PT, português">PT</button><button type="button" data-lang="en" aria-pressed="false" aria-label="EN, English">EN</button></div>
</div></header>
<main id="conteudo" tabindex="-1">
'''
def pe(r):
    return f'''</main>
<footer class="rodape">
  <p>{vai("Bowerbird.viz faz parte da Code Fauna: jogos educacionais gratuitos e de código aberto, por Yury Cavalcante.", "Bowerbird.viz is part of Code Fauna: free, open source educational games by Yury Cavalcante.")}</p>
  <p class="links"><a href="{r}">{vai("Jogar", "Play")}</a><a href="{r}ementa/">{vai("Ementa", "Syllabus")}</a><a href="{r}aulas/">{vai("Aulas para ler", "Lessons to read")}</a><a href="/code-fauna/">{vai("Todos os jogos", "All games")}</a><a href="https://github.com/YUCAVALCANTE/bowerbird-viz">GitHub</a><a href="/code-fauna/privacidade/">{vai("Privacidade", "Privacy")}</a><a href="/code-fauna/termos/">{vai("Termos", "Terms")}</a></p>
</footer>
</body>
</html>
'''
def curso(u):
    return {"@context": "https://schema.org", "@type": "Course", "name": "Bowerbird.viz · Curso de visualização de dados grátis", "url": u, "image": URL + "img/og.jpg",
      "description": "Visualização de dados sem programar, jogando: a pergunta certa, média, taxa e dado que falta, como o olho lê, codificação visual, rascunhos, peças históricas, limpeza e destaque, gráficos enganosos, incerteza, acessibilidade e um projeto final defendido.",
      "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True, "educationalLevel": "Iniciante",
      "teaches": ["visualização de dados", "escolha de gráficos", "percepção visual", "gráficos enganosos", "incerteza e margem de erro", "acessibilidade em gráficos", "comunicação de dados", "crítica de visualizações"],
      "provider": PROV, "author": {"@type": "Person", "name": "Yury Cavalcante", "url": "https://yucavalcante.com/"},
      "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "Online", "courseWorkload": f"PT{HORAS}H"},
      "offers": {"@type": "Offer", "price": 0, "priceCurrency": "BRL", "category": "Free"},
      "syllabusSections": [{"@type": "Syllabus", "name": f"Mundo {m['numero']} · {S[m['numero'] - 1]['nome_pt']}", "description": m["tema"]["pt"]} for m in C["mundos"]]}

saida = {}
# ---------- o jogo
lista = "\n".join(f'      <li><a href="aulas/{m["numero"]:02d}/">{e(S[m["numero"] - 1]["nome_pt"])}: {e(m["tema"]["pt"])}</a> ' + "; ".join(e(C["missoes"][i]["titulo"]["pt"]) for i in m["missoes"]) + "</li>" for m in C["mundos"])
saida["index.html"] = cabeca("", "", "Curso de visualização de dados grátis · Bowerbird.viz", "Aprenda a montar, criticar e consertar gráficos sem programar, com botões, barbante e um pássaro-cetim. 10 mundos, em português e inglês. Grátis.", curso(URL), jogo=True) + f'''<body>
<a class="pular" href="#app">Pular para o conteúdo / Skip to content</a>
<header id="topo" class="topo"></header>
<main id="app" tabindex="-1">
  <div class="carregando">
    <h1>Bowerbird.viz: curso de visualização de dados grátis, sem programar e jogando</h1>
    <p>Você cuida de uma exposição. Cada visitante traz uma pergunta, e você arruma objetos de verdade na mesa (botões, laranjas, barbante) até virarem um gráfico que diz o que o dado diz. São {len(C["mundos"])} mundos, {len(C["ordem"])} missões, um projeto final e certificado gratuito, em português e inglês, sem instalar nada.</p>
    <p>Arrumando a mesa…</p>
    <ol>
{lista}
    </ol>
    <p><a href="ementa/">Ver a ementa completa</a></p>
  </div>
</main>
<noscript><p class="carregando">O jogo precisa de JavaScript. As <a href="aulas/">aulas para ler</a> funcionam sem ele.</p></noscript>
<script type="module" src="js/jogo/app.js"></script>
</body>
</html>
'''
# ---------- a ementa: uma mesa comprida, com um barbante que desce de peça em peça; a cada peça, a etiqueta de museu dela
sala = lambda r, n, extra=' loading="lazy"': img(r, f"sala-{n:02d}.webp", 540, 495, "", extra)
saida["img/barbante.svg"] = fio_v()
def peca(m):
    n = m["numero"]; w = S[n - 1]
    itens = "".join(f"<li>{d('span', C['missoes'][i]['titulo'])}</li>" for i in m["missoes"])
    return f'''<li class="em-peca" id="mundo-{n}">
  <div class="em-arte">{sala("../", n)}</div><i class="em-pino" aria-hidden="true"></i>
  <div class="em-tx"><h3><span class="em-n">{n:02d}</span> {vai(w["nome_pt"], w["nome"])}</h3>
    {duas("p", m["tema"]["pt"], m["tema"]["en"], "em-tema")}
    {d("p", w["sabe"], "em-sabe")}
    <ul class="em-missoes">{itens}</ul>
    <a class="em-aula" href="../aulas/{n:02d}/">{vai(f"Ler a aula de {w['nome_pt']}", f"Read the {w['nome']} lesson")}</a>
  </div></li>'''
partes = ""
for a in (1, 2, 3, 4):
    ms = [m for m in C["mundos"] if m["ato"] == a]
    partes += f'<section class="em-ato" aria-labelledby="ato-{a}"><header class="em-ato-tx"><h2 id="ato-{a}">{vai(ATO[a-1][0], ATO[a-1][1])}</h2>{duas("p", ATO[a-1][2], ATO[a-1][3], "em-frase")}</header><ol class="em-pecas" start="{ms[0]["numero"]}">{"".join(peca(m) for m in ms)}</ol></section>'
gente = [("bower-normal", 600, 492, "Bowerbird, o pássaro-cetim", "Bowerbird, the satin bowerbird", "Junta objetos azuis e arruma tudo com capricho. Aprendeu que bonito não basta: a peça tem que dizer a verdade.", "Collects blue objects and arranges them with care. He has learned that pretty isn't enough: the piece has to tell the truth."),
 ("pipa-normal", 472, 560, "Pipa, a corruíra-soberba", "Pipa, the superb fairywren", "Assistente da galeria. Monta gráfico num piscar de olhos e conclui mais rápido ainda.", "The gallery assistant. Builds a chart in a blink and draws conclusions even faster."),
 ("kuka-normal", 524, 604, "Dona Kuka, a cucaburra", "Dona Kuka, the kookaburra", "Crítica da exposição. Pergunta sempre: o que esta peça faz alguém pensar?", "The exhibition's critic. She always asks: what does this piece make someone think?")]
cast = "".join(f'<li>{img("../", f"{g[0]}.webp", g[1], g[2])}<div><h3>{vai(g[3], g[4])}</h3>{duas("p", g[5], g[6])}</div></li>' for g in gente)
perg = [("Preciso saber programar ou usar alguma ferramenta?", "Do I need to code or know a tool?", "Não. Aqui não há código nem programa de gráfico: você mexe em botões, tiras e barbante. O que se aprende vale para qualquer ferramenta que você use depois.", "No. There's no code and no charting software: you move buttons, strips and string. What you learn works in whatever tool you use later."),
 ("E matemática?", "What about maths?", "Somar, dividir e comparar bastam. Média, mediana, taxa e margem de erro são explicadas na mesa, com objetos, antes de aparecerem numa conta.", "Adding, dividing and comparing are enough. Mean, median, rate and margin of error are explained on the table, with objects, before they turn up in a sum."),
 ("É um catálogo de tipos de gráfico?", "Is it a catalogue of chart types?", "Não. O curso ensina o raciocínio: a pergunta, a medida, a forma, a crítica e o conserto. Você testa as mesmas ideias em barras, pontos, linhas, mapa, rosa, quipu e outras.", "No. The course teaches the reasoning: the question, the measure, the form, the critique and the fix. You try the same ideas on bars, dots, lines, a map, a rose, a quipu and more."),
 ("Os dados são de verdade?", "Is the data real?", "As peças históricas usam dados reais, com fonte e data na página de fontes do jogo. Os casos da galeria são inventados para o exercício, e cada peça avisa isso.", "The historical pieces use real data, with source and date on the game's sources page. The gallery's cases are made up for practice, and each piece says so."),
 ("Tem certificado?", "Is there a certificate?", f"Tem, gratuito, de {HORAS} horas, depois das {len(C['ordem'])} missões e do projeto final. Com a conta opcional, ele ganha um código de verificação.", f"Yes, a free {HORAS}-hour one, after the {len(C['ordem'])} missions and the final project. With the optional account it gets a verification code.")]
saida["ementa/index.html"] = cabeca("../", "ementa/", "Ementa: visualização de dados grátis · Bowerbird.viz", "Os 10 mundos do Bowerbird.viz: pergunta, medida, percepção, forma, rascunho, peças históricas, limpeza, truques, incerteza e exposição.", curso(URL + "ementa/")) + topo("../") + f'''<section class="capa">
  <div class="capa-tx">
    <h1>{img("../", "logo.webp", 1286, 234, "capa-logo", "")}<span class="visualmente-oculto">Bowerbird.viz: </span><span class="capa-h1">{vai("Curso de visualização de dados, sem programar", "Data visualization course, no coding")}</span></h1>
    {duas("p", "Veja. Mostre. Diga a verdade.", "See it. Show it. Mean it.", "slogan")}
    {duas("p", "Você cuida de uma exposição. Cada visitante traz uma pergunta, e você arruma objetos de verdade na mesa até eles responderem. Se a peça levar alguém à conclusão errada, você conserta.", "You run an exhibition. Each visitor brings a question, and you arrange real objects on the table until they answer it. If the piece leads someone to the wrong conclusion, you fix it.", "lead")}
    <p class="acoes"><a class="btn azul grande" href="../">{vai("Começar a jogar", "Start playing")}</a><a class="btn" href="#mesa">{vai("Ver os 10 mundos", "See the 10 worlds")}</a></p>
    <ul class="fatos"><li><b>{len(C["ordem"])}</b> {vai("missões", "missions")}</li><li><b>{HORAS} h</b> {vai("de curso", "of course")}</li><li><b>PT · EN</b> {vai("nos dois idiomas", "in both languages")}</li><li><b>R$ 0</b> {vai("com certificado", "certificate included")}</li></ul>
  </div>
  <div class="capa-cena">{img("../", "cena.webp", 1760, 1120, "", "")}</div>
</section>
<section class="prova papel" aria-labelledby="prova-t"><div class="prova-tx">
  <h2 id="prova-t">{vai("Mexa: quanto esta loja cresceu?", "Try it: how much did this shop grow?")}</h2>
  {duas("p", "De 980 para 1.020 camisas. Os números não mudam. Mude só o lugar **onde o eixo começa** e veja o que acontece com o papel.", "From 980 to 1,020 shirts. The numbers don't change. Change only **where the axis starts** and watch what happens on the paper.")}
  <div class="prova-caixa" data-prova><label for="prova-eixo">{vai("O eixo começa em", "The axis starts at")} <output for="prova-eixo" data-valor>970</output></label><input id="prova-eixo" type="range" min="0" max="970" step="10" value="970"></div>
  <p class="prova-frase" data-frase aria-live="polite"></p></div>
  <div class="prova-arte" data-peca-prova></div>
  <noscript><p>{vai("Com o eixo em 970, a segunda barra parece **5 vezes** maior. No dado, ela é **4%** maior.", "With the axis at 970, the second bar looks **5 times** taller. In the data it's **4%** larger.")}</p></noscript>
</section>
<div id="mesa" class="em-mesa">{partes}</div>
<section class="projeto-em papel"><div>
  <h2>{vai("Projeto final: a sua exposição", "Final project: your exhibition")}</h2>
  {duas("p", "Escolha um tema (as árvores da rua, a praça ou a água que se perde) e leve a peça do pedido à defesa: pergunta, medida, três rascunhos, forma final, acesso, crítica e limites, em nove passos sem dica. Com 75 pontos, e com a peça final e os limites certos, o certificado é seu.", "Choose a theme (the street's trees, the square or the water that leaks away) and take the piece from request to defence: question, measure, three sketches, final form, access, critique and limits, in nine steps with no hints. With 75 points, and with the final piece and the limits right, the certificate is yours.")}
  {duas("p", "**E os seus dados?** Na Mesa livre você digita os seus números, monta a peça e baixa a imagem. O que você escreve fica só no seu aparelho.", "**What about your data?** At the Open table you type your numbers, build the piece and download the image. What you write stays only on your device.")}</div>
  <div class="tres-temas">{img("../", "tema-arvores.webp", 540, 381)}{img("../", "tema-praca.webp", 540, 381)}{img("../", "tema-agua.webp", 540, 381)}</div>
</section>
<section class="turma" aria-labelledby="turma-t"><h2 id="turma-t">{vai("Quem cuida da galeria", "Who runs the gallery")}</h2><ul>{cast}</ul></section>
<section class="perguntas papel"><h2>{vai("Perguntas", "Questions")}</h2>{"".join(f"<details><summary>{vai(q[0], q[1])}</summary>{duas('p', q[2], q[3])}</details>" for q in perg)}
  <p class="acoes"><a class="btn azul grande" href="../">{vai("Começar pelo mundo 1", "Start with world 1")}</a></p></section>
''' + pe("../")

# ---------- aulas para ler: cada parte mostra a peça como chegou à mesa e, dentro da resposta, a peça consertada
AVISO = {8: ("**Só no laboratório.** Os truques desta aula existem para você reconhecer e consertar. Cada um vem com o conserto ao lado.", "**Only in the lab.** This lesson's tricks are here for you to recognise and fix. Each one comes with its repair."),
 6: ("**De onde vêm os dados.** As peças históricas têm fonte e data de acesso na [página de fontes](../../#/fontes) do jogo.", "**Where the data comes from.** The historical pieces have their source and access date on the game's [sources page](../../#/fontes).")}
link = lambda s: re.sub(r"\[(.+?)\]\((.+?)\)", r'<a href="\2">\1</a>', neg(s))
def aula(m):
    n = m["numero"]; w = S[n - 1]; nome = w["nome_pt"]; corpo = ""; labs = {}
    for k, i in enumerate(m["missoes"], 1):
        x = C["missoes"][i]; q = x["quem"]
        et = next(t for t in x["etapas"] if t["tipo"] == "lab")
        labs[i] = {"modelo": et["modelo"], **et["cenario"], "solucao": et["solucao"]}
        termos = "".join(f'<dt>{d("span", t["t"])}</dt><dd>{d("span", t["d"])}</dd>' for t in x["termos"])
        if termos: termos = f'<div class="aula-termos"><h3>{vai("Palavras novas", "New words")}</h3><dl>{termos}</dl></div>'
        corpo += f'''<section class="papel aula-parte" id="{i}">
  <p class="kicker">{vai(f"Parte {k} de {len(m['missoes'])}", f"Part {k} of {len(m['missoes'])}")}</p><h2>{d("span", x["titulo"])}</h2>
  <div class="fala"><img class="fala-ret" src="../../img/rosto-{q}-normal.webp" alt="" width="200" height="200" loading="lazy"><div class="fala-papel"><p class="fala-quem">{vai(*QUEM[q])}</p>{d("div", x["abertura"], "", rico)}</div></div>
  {d("div", x["ideia"], "aula-ideia", rico)}
  <h3>{vai("Na mesa", "On the table")}</h3>{d("p", et["enunciado"])}
  <div class="aula-peca" data-lab="{i}"></div>
  <details class="aula-conta"><summary>{vai("Pense antes de abrir: como ficaria?", "Think before opening: how would you do it?")}</summary><div class="aula-peca" data-lab="{i}" data-fim></div>{d("div", et["explica"], "", rico)}</details>
  {termos}
  <p class="aula-regra"><b>{vai("Para levar no bolso", "To keep in your pocket")}</b> {d("span", x["regra"])}</p>
  <p><a class="btn mini" href="../../#/missao/{i}">{vai("Fazer esta missão no jogo", "Do this mission in the game")}</a></p>
</section>'''
    ant = f'<a class="btn" href="../{n-1:02d}/">{vai("‹ " + S[n-2]["nome_pt"], "‹ " + S[n-2]["nome"])}</a>' if n > 1 else ""
    prox = f'<a class="btn azul" href="../{n+1:02d}/">{vai(S[n]["nome_pt"] + " ›", S[n]["nome"] + " ›")}</a>' if n < len(S) else f'<a class="btn azul" href="../../">{vai("Ir para o jogo", "Go to the game")}</a>'
    u = f"aulas/{n:02d}/"
    ld = {"@context": "https://schema.org", "@type": "LearningResource", "name": f"{nome}: {m['tema']['pt']}", "url": URL + u, "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True, "learningResourceType": "Aula", "teaches": m["tema"]["pt"], "image": URL + "img/og.jpg",
          "isPartOf": {"@type": "Course", "name": "Bowerbird.viz · Curso de visualização de dados grátis", "url": URL, "description": "Curso gratuito de visualização de dados, sem programar.", "provider": PROV}, "provider": PROV}
    tit = f"{nome}: {m['tema']['pt'].rstrip('.')} · Bowerbird.viz"
    if len(tit) > 60: tit = f"{nome} · Aula de visualização de dados · Bowerbird.viz"
    desc = f"Aula grátis de visualização de dados, {n} de {len(S)}. " + w["missao"]["pt"].replace("**", "")
    dados = json.dumps(labs, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    saida[u + "index.html"] = cabeca("../../", u, tit, desc[:155], ld, "article") + topo("../../") + f'''<div class="pagina larga">
  <a class="voltar" href="../">{vai("‹ Todas as aulas", "‹ All lessons")}</a>
  <header class="aula-capa"><div class="papel"><p class="kicker">{vai(f"Aula {n} de {len(S)}", f"Lesson {n} of {len(S)}")}</p><h1>{vai(nome, w["nome"])}</h1>{duas("p", m["tema"]["pt"], m["tema"]["en"], "lead")}{d("p", w["missao"])}</div>{sala("../../", n, "")}</header>
  <noscript><p class="lembrete">As peças desta aula são desenhadas com JavaScript. O texto funciona sem ele.</p></noscript>
{'<p class="lembrete">' + f'<span data-l="pt">{link(AVISO[n][0])}</span><span data-l="en" lang="en" hidden>{link(AVISO[n][1])}</span></p>' if n in AVISO else ""}{corpo}
  <p class="acoes aula-nav">{ant}{prox}</p>
</div>
<script type="application/json" id="labs">{dados}</script>''' + pe("../../")
for m in C["mundos"]: aula(m)
indice = "".join(f'<li><a href="{m["numero"]:02d}/">{sala("../", m["numero"])}<b>{m["numero"]:02d} {vai(S[m["numero"]-1]["nome_pt"], S[m["numero"]-1]["nome"])}</b>{duas("small", m["tema"]["pt"], m["tema"]["en"])}</a></li>' for m in C["mundos"])
saida["aulas/index.html"] = cabeca("../", "aulas/", "Aulas grátis de visualização de dados · Bowerbird.viz", "As 10 aulas do Bowerbird.viz em texto, com as peças desenhadas: pergunta, medida, percepção, forma, truques, incerteza e acesso.",
    {"@context": "https://schema.org", "@type": "ItemList", "name": "Aulas do Bowerbird.viz", "itemListElement": [{"@type": "ListItem", "position": m["numero"], "name": S[m["numero"]-1]["nome_pt"], "url": f"{URL}aulas/{m['numero']:02d}/"} for m in C["mundos"]]}) + topo("../") + f'''<div class="pagina larga"><header class="papel">{img("../", "bower-direita.webp", 600, 492, "bicho-canto", "")}<h1>{vai("O caderno da exposição", "The exhibition notebook")}</h1>{duas("p", "As mesmas lições do jogo, para ler com calma ou imprimir. Cada parte mostra a peça como chegou à mesa e como ela ficou depois.", "The same lessons as the game, to read at your own pace or print. Each part shows the piece as it reached the table and how it ended up.", "lead")}<p class="acoes"><a class="btn azul" href="../">{vai("Ir para o jogo", "Go to the game")}</a><a class="btn" href="../ementa/">{vai("Ver a ementa", "See the syllabus")}</a></p></header>
<ol class="indice">{indice}</ol></div>''' + pe("../")
# ---------- 404 (caminhos absolutos: ela aparece em qualquer endereço)
B = "/bowerbird-viz/"
saida["404.html"] = cabeca(B, "404.html", "Página não encontrada · Bowerbird.viz", "Esta página não existe.", {"@context": "https://schema.org", "@type": "WebPage", "name": "404"}).replace('<link rel="canonical" href="' + URL + '404.html">', '<meta name="robots" content="noindex">') + topo(B) + f'''<div class="pagina"><section class="papel perdida">{img(B, "bower-pensa.webp", 600, 492, "", "")}<div><h1>{vai("Falta esta peça na coleção", "This piece is missing from the collection")}</h1>{duas("p", "O endereço pode ter um erro de digitação. O Bowerbird olhou embaixo de cada botão e não achou a página.", "There may be a typo in the address. Bowerbird looked under every button and didn't find the page.")}<p class="acoes"><a class="btn azul" href="{B}">{vai("Voltar à mesa", "Back to the table")}</a><a class="btn" href="{B}aulas/">{vai("Ver as aulas", "See the lessons")}</a></p></div></section></div>
''' + pe(B)

errado = []
for cam, txt in saida.items():
    f = RAIZ / cam
    if "--conferir" in sys.argv:
        if not f.exists() or f.read_text(encoding="utf-8") != txt: errado.append(cam)
    else:
        f.parent.mkdir(parents=True, exist_ok=True); f.write_text(txt, encoding="utf-8")
if errado: sys.exit("fora de dia (rode python3 ferramentas/gerar_paginas.py): " + ", ".join(errado))
print(f"{len(saida)} páginas " + ("em dia" if "--conferir" in sys.argv else "geradas"))
