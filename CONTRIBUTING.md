# Como contribuir

1. Abra uma issue contando o que quer mudar.
2. Faça um fork, crie uma branch com nome descritivo e mande um pull request para a `main`, dizendo o que muda e como testar.
3. Missões ficam em `ferramentas/ato1.py` a `ato4c.py`; o projeto, em `ferramentas/projeto_final.py`. Depois de editar:

   ```sh
   python3 ferramentas/gerar_conteudo.py
   python3 ferramentas/gerar_paginas.py
   python3 ferramentas/conferir_respostas.py
   node testes/leituras.mjs
   ```

   Nunca edite à mão `conteudo/jogo.json`, `index.html`, `ementa/`, `aulas/` ou `404.html`. Ao mudar `css/`, suba `V` em `gerar_paginas.py`.
4. Rode os testes do README. O check `conteudo` precisa passar.

## Regras de conteúdo

- Todo texto em português e inglês. Linguagem simples; termo técnico explicado na hora.
- Peça conferida em `testes/leituras.mjs`: na bancada, o cenário inicial não cumpre as metas, a solução cumpre todas e a frase do visitante combina com o que o desenho mostra.
- Fato histórico, estatística ou dado real só com fonte e data de acesso, em `js/jogo/fontes.js`. Número inventado leva "inventado para o exercício" na própria peça.
- Truque de gráfico só aparece para ser reconhecido e vem sempre com o conserto.
- Mais de uma resposta honesta pode estar certa. Nenhuma empresa, marca ou pessoa viva.
- O Bowerbird é um *Ptilonorhynchus violaceus* macho; a Pipa, uma corruíra-soberba (*Malurus cyaneus*); a Dona Kuka, uma cucaburra. Expressões novas partem dos mesmos modelos, em `ferramentas/arte/`.

O currículo segue o [GDD do Bowerbird.viz](https://github.com/YUCAVALCANTE/code-fauna/blob/main/docs/gdd/bowerbird-viz.md).

Ao contribuir, você concorda em licenciar o código sob AGPL-3.0 e o conteúdo sob CC BY-NC-SA 4.0.
