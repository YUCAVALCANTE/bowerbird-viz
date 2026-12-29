![Bowerbird, um pássaro-cetim azul de tecido e botões, encaixa um botão numa pilha sobre a mesa de madeira](img/og.jpg)

# Bowerbird.viz

**Veja. Mostre. Diga a verdade.** · *See it. Show it. Mean it.*

Jogo gratuito para aprender **visualização de dados sem programar** com o Bowerbird, um pássaro-cetim (*Ptilonorhynchus violaceus*) que cuida de uma exposição. Não é curso de ferramenta nem catálogo de gráficos: é o raciocínio de montar uma peça que diz o que o dado diz. Faz parte da [Code Fauna](https://yucavalcante.com/code-fauna/).

[Jogar](https://yucavalcante.com/bowerbird-viz/) · [Ementa](https://yucavalcante.com/bowerbird-viz/ementa/) · [Aulas para ler](https://yucavalcante.com/bowerbird-viz/aulas/) · [In English](#in-english)

## O que tem

- **10 mundos, 30 missões e um projeto final**: pergunta e público, média e taxa, percepção, codificação, rascunhos, peças históricas, limpeza e destaque, gráficos enganosos, incerteza e limites, curadoria e acesso.
- **A mesa**: botões, tiras de feltro, laranjas, barbante e alfinetes viram barras, linhas, mapa, rosa, quipu e outras formas. A cada toque, um visitante conta o que entendeu.
- **Casos reais com fonte**: John Snow (1854), Florence Nightingale (1858), Du Bois (1900), quipus e Berkeley (1973). O resto é inventado para o exercício, e cada peça avisa.
- **Mesa livre**: os números de quem joga viram uma peça para baixar, com a crítica da Dona Kuka. Tudo fica no aparelho.
- Português e inglês, celular e computador, teclado e leitor de tela, sem instalar nada. Certificado gratuito de 14 horas.

## Como rodar

```sh
python3 -m http.server 8765
# abra http://localhost:8765/
```

## Como é feito

HTML, CSS e JavaScript puros, sem etapa de build. O conteúdo é escrito em Python e vira JSON e páginas.

| Pasta | O que tem |
| --- | --- |
| `ferramentas/ato1.py` a `ato4c.py`, `projeto_final.py` | missões e projeto, em PT e EN |
| `ferramentas/dados_snow.py` | o recorte do mapa de 1854 |
| `ferramentas/gerar_conteudo.py` | gera `conteudo/jogo.json` |
| `ferramentas/gerar_paginas.py` | gera `index.html`, `ementa/`, `aulas/` e `404.html` |
| `ferramentas/arte/` | as fotografias da mesa, montadas em 3D (Blender) por código |
| `js/jogo/leituras.js` | o que cada peça mostra e o que alguém leria nela, em funções puras |
| `js/jogo/pecas.js` | o desenho das peças em SVG, com os objetos da mesa |
| `js/jogo/fontes.js` | fontes e data de conferência |
| `supabase/esquema.sql` | tabela do progresso para quem usa a conta opcional |

## Testes

```sh
python3 ferramentas/gerar_conteudo.py --conferir
python3 ferramentas/gerar_paginas.py --conferir
python3 ferramentas/conferir_respostas.py
node testes/leituras.mjs    # as 39 peças: o começo não cumpre as metas e a solução cumpre
node testes/textos.mjs
npm install --no-save playwright axe-core
node testes/jogo.mjs http://localhost:8765/
node testes/conta.mjs http://localhost:8765/
node testes/acessibilidade.mjs http://localhost:8765/
```

## In English

**Bowerbird.viz** is a free, no-code game about **data visualization**. You run an exhibition with a satin bowerbird and arrange buttons, felt, oranges and string until they answer a visitor's question. Ten worlds, 30 missions and a final project go from asking the right question to spotting a misleading chart, fixing it and showing its uncertainty. Play at <https://yucavalcante.com/bowerbird-viz/?lang=en>.

## Licença

Código sob [AGPL-3.0](LICENSE). Textos e imagens sob [CC BY-NC-SA 4.0](LICENSE-CONTEUDO). Criado por [Yury Cavalcante](https://yucavalcante.com/).
