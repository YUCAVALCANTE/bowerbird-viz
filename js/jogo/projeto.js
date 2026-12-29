// Bowerbird.viz: projeto final, "Exposição de evidências". Escolhe-se um tema e a peça passa por nove passos sem dica, do pedido à parede.
// Alguns passos são da mesa (peças que se montam), outros são decisões. No fim, o parecer por dimensão da rubrica e a ficha da exposição,
// com a peça, os três rascunhos, a fonte, os limites e as palavras de quem fez, para baixar ou imprimir. Aprovado, entra em missoes['projeto-final'].
import { t, tx, L } from './i18n.js';
import { h, rico, ricoBlocos, fala, anunciar, limpar, rodape, mundo } from './ui.js';
import * as E from './estado.js';
import { abrirFoco } from './foco.js';
import { contexto, montarExercicio } from './exercicios.js';
import { MODELOS } from './leituras.js';
import { desenhar, tabelaDe, baixarImagem } from './pecas.js';
import { guia } from './mascote.js';
import { som } from './sons.js';
import { ev } from './metricas.js';
import { totalFeitas, proximaMissao } from './progresso.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';

const DIM = () => ({ pergunta: L('Pergunta e medida', 'Question and measure'), codificacao: L('Codificação e precisão', 'Encoding and accuracy'), leitura: L('Leitura e acesso', 'Reading and access'), critica: L('Crítica, limites e defesa', 'Critique, limits and defence') });
const marca = d => (d.lab?.tipo === 'lab' ? h('small', {}, L('na mesa', 'at the table')) : d.lab?.tipo === 'numero' ? h('small', {}, L('conta', 'sum')) : null);

export function telaProjeto(C, raiz) {
  const P = C.projeto, N = P.passos;
  if (totalFeitas(C) < C.ordem.length) { fechado(C, raiz); return; }
  const F = abrirFoco(raiz, { rotuloFechar: L('Fechar o projeto', 'Close the project') });
  const G = guia(limpar, rico), dizer = G.dizer; F.lado.append(G.el);
  const escolhas = [], antes = idsGanhas(C, E.estado()); let i = -1, com = P.temas[0], D9 = com.decisoes;
  const foco = () => { F.corpo.querySelector('h1').focus({ preventScroll: true }); scrollTo({ top: 0 }); };
  function abertura() {
    F.progresso(0, { atual: 0, total: N });
    const ops = h('fieldset', { class: 'temas' }, h('legend', {}, L('Escolha o tema da sua exposição', 'Choose the theme of your exhibition')), P.temas.map((c, k) => { const r = h('input', { type: 'radio', name: 'com', id: `com-${k}`, class: 'visualmente-oculto', onchange: () => { com = c; D9 = c.decisoes; } }); r.checked = c === com; return h('label', { for: `com-${k}`, class: 'comu' }, r, h('span', {}, h('img', { src: `img/tema-${c.id}.webp`, alt: '', width: 510, height: 360 }), h('b', {}, tx(c.nome)), h('small', {}, tx(c.desc)))); }));
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, tx(P.titulo)), fala('kuka', rico(P.cenario)), ops,
      h('section', { class: 'ideia' }, h('h2', {}, L('Como funciona', 'How it works')), ricoBlocos(P.como), h('ol', { class: 'pf-passos' }, D9.map(d => h('li', {}, tx(d.tema), marca(d))))));
    dizer(L('A mesa é sua. Eu fico olhando.', 'The table is yours. I\'ll watch.')); G.reagir('feliz');
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn azul', onclick: () => { i = 0; passo(); } }, L('Começar o projeto', 'Start the project'))); foco();
  }
  function passo() {
    F.progresso(i / N, { atual: i + 1, total: N }); F.pedirConfirmacao(true); G.reagir(null);
    const d = D9[i], x = montarExercicio(d.lab || { tipo: 'escolha', enunciado: d.enunciado, opcoes: d.opcoes });
    const aviso = h('p', { class: 'retorno aviso', hidden: true, role: 'status' });
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${tx(com.nome)} · ${tx(d.tema)}`), rico(d.enunciado, 'h1', { tabindex: '-1' }), (d.contexto || d.lab?.contexto || []).map(contexto), x.el, aviso);
    dizer(d.rascunhos ? L('Três formas diferentes, e pelo menos uma que responda ao pedido sem esforço.', 'Three different forms, and at least one that answers the request without effort.') : d.lab?.tipo === 'lab' ? L('Leia o bilhete do visitante antes de registrar.', 'Read the visitor\'s note before recording.') : d.lab?.tipo === 'numero' ? L('Confira a base antes de registrar.', 'Check the baseline before recording.') : L('O que essa escolha faz alguém pensar?', 'What does this choice make someone think?'));
    limpar(F.botoes).append(x.recomecar || null, h('button', { type: 'button', class: 'btn azul', onclick: () => {
      const r = x.conferir();
      if (r.vazio) { aviso.hidden = false; aviso.textContent = r.vazio; return; }
      escolhas[i] = d.lab ? { ok: !!r.ok, v: x.valores?.(), o: x.saida?.() } : [...F.corpo.querySelectorAll('input[type=radio]')].findIndex(y => y.checked);
      i++; i < N ? passo() : parecer();
    } }, L('Registrar', 'Record'))); foco();
  }
  function relatorio() {
    const k = D9.findIndex(d => d.final), { v } = escolhas[k], cen = { ...D9[k].lab.cenario, modelo: 'peca' }, o = MODELOS.peca(cen, v), leit = desenhar(cen, o), fmt = f => tx(P.formas[f]);
    const ras = D9.findIndex(d => d.rascunhos), feitos = escolhas[ras].v || {}, ditos = D9.map((d, j) => [d, j]).filter(([d]) => d.ficha).map(([d, j]) => [tx(d.ficha), d.opcoes ? tx(d.opcoes[escolhas[j]].texto).replace(/\*/g, '') : '']);
    const rascunhos = [1, 2, 3].map(n => feitos[`r${n}`]).filter(Boolean), txt = h('textarea', { id: 'pf-tx', rows: '4', maxlength: '900' }), minha = h('p', { class: 'ft-fala' }); txt.addEventListener('input', () => { minha.textContent = txt.value; });
    const baixar = () => { const c = cen.series ? [['', ...o.series.map(z => tx(z.nome))], ...o.x.map((q, j) => [tx(q), ...o.series.map(z => z.q[j] ?? '')])] : [[tx(cen.colItem) || 'Item', tx((cen.medidas?.[v.medida] || cen.un)?.nome)], ...o.itens.map(q => [tx(q.nome), q.val ?? ''])];
      const l = [`# ${tx(P.titulo)}: ${tx(com.nome)}`, '', `## ${tx(cen.titulos?.find(q => q.id === v.titulo)?.t || cen.tituloFixo)}`, '', `| ${c[0].join(' | ')} |`, `|${c[0].map(() => '---').join('|')}|`, ...c.slice(1).map(q => `| ${q.join(' | ')} |`), '', `${L('Fonte', 'Source')}: ${tx(cen.fonte)}`, '', ...ditos.flatMap(([a, b]) => [`**${a}:** ${b}`, '']), `**${L('Rascunhos', 'Sketches')}:** ${rascunhos.map(fmt).join('; ')}`, '', txt.value.trim()];
      const u = URL.createObjectURL(new Blob([l.join('\n')], { type: 'text/markdown;charset=utf-8' })), a = h('a', { href: u, download: L('minha-exposicao.md', 'my-exhibition.md') }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
    return [h('section', { class: 'folha-plano' }, h('p', { class: 'ft-tit' }, `${tx(P.titulo)}: ${tx(com.nome)}`), leit, h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': L('Dados da peça', 'Data in the piece') }, tabelaDe(cen, { ...o, forma: 'x', itens: o.itens })),
      h('dl', { class: 'ft-dl' }, ditos.map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b))), h('div', {}, h('dt', {}, L('Três rascunhos', 'Three sketches')), h('dd', {}, h('span', { class: 'ras-mini' }, rascunhos.map(f => { const q = { ...v, ...(P.base || {}), forma: f, titulo: null, fonte: false, destaque: 'nenhum' }; return h('figure', {}, desenhar({ ...cen, tituloFixo: null, alt: innerWidth > 860 ? 340 : 300 }, MODELOS.peca(cen, q), { nar: true, mini: innerWidth > 860 }), h('figcaption', {}, fmt(f))); }))))), minha),
    h('div', { class: 'pf-escreve' }, h('label', { for: 'pf-tx' }, L('Escreva o texto de parede com as suas palavras (opcional, só entra na ficha):', 'Write the wall text in your own words (optional, only goes on the sheet):')), txt, h('div', { class: 'acoes' }, h('button', { type: 'button', class: 'btn amarelo', onclick: () => baixarImagem(leit.querySelector('svg'), L('minha-peca.png', 'my-piece.png')) }, L('Baixar a peça', 'Download the piece')), h('button', { type: 'button', class: 'btn cru', onclick: baixar }, L('Baixar a ficha', 'Download the sheet')), h('button', { type: 'button', class: 'btn cru', onclick: () => print() }, L('Imprimir', 'Print'))))];
  }
  function parecer() {
    F.progresso(1, { atual: N, total: N, fim: true, concluido: L('Exposição entregue', 'Exhibition delivered') }); F.pedirConfirmacao(false);
    const max = d => d.pontos || Math.max(...d.opcoes.map(o => o.pontos)), pts = (d, k) => (d.lab ? (escolhas[k].ok ? d.pontos : 0) : d.opcoes[escolhas[k]].pontos);
    const nota = D9.reduce((s, d, k) => s + pts(d, k), 0), essenciais = D9.every((d, k) => !d.essencial || pts(d, k) === max(d)), ok = nota >= P.minimo && essenciais;
    ev('resposta', { licao: 'projeto-final', acertou: ok, detalhe: `nota ${nota}` });
    if (ok) { const m = E.missao('projeto-final'); m.nota = Math.max(m.nota || 0, nota); E.concluirMissao('projeto-final'); E.registrarAtividade(); E.salvar(); som.fim(); }
    G.reagir(ok ? 'feliz' : 'preocupa');
    const novas = novasDesde(C, E.estado(), antes), D = DIM();
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${t('projeto')} · ${tx(com.nome)}`), h('h1', { tabindex: '-1' }, ok ? L('A exposição está aberta!', 'The exhibition is open!') : L('Quase: a peça volta para a mesa', 'Almost: the piece goes back to the table')),
      h('p', { class: 'fim-xp' }, L(`Nota: ${nota} de 100 (mínimo ${P.minimo})`, `Score: ${nota} out of 100 (minimum ${P.minimo})`)),
      essenciais ? null : fala('kuka', h('p', {}, L('Um passo essencial não passou. Honestidade não se compensa com beleza: refaça os marcados abaixo.', 'An essential step didn\'t pass. Beauty doesn\'t make up for honesty: redo the ones marked below.'))), avisoNovas(novas),
      h('ul', { class: 'rubrica' }, Object.keys(D).map(dim => { const ds = D9.map((d, k) => [d, k]).filter(([d]) => d.dimensao === dim); return h('li', {}, h('span', {}, D[dim]), h('b', {}, `${ds.reduce((s, [d, k]) => s + pts(d, k), 0)}/${ds.reduce((s, [d]) => s + max(d), 0)}`)); })),
      ok ? relatorio() : null,
      h('ol', { class: 'parecer' }, D9.map((d, k) => { const p = pts(d, k), m = max(d); return h('li', { class: p === m ? 'cheio' : 'parcial' }, h('p', { class: 'par-tit' }, h('b', {}, tx(d.tema), d.essencial ? h('small', {}, L(' (essencial)', ' (essential)')) : null), h('span', {}, `${p === m ? '✓ ' : '✕ '}${p}/${m}`)), rico(d.lab ? (p === m ? d.porque_ok : d.porque_nao) : d.opcoes[escolhas[k]].porque)); })));
    dizer(ok ? L('A Dona Kuka riu, e foi de alegria. Que tal uma peça com os seus dados, na mesa livre?', 'Dona Kuka laughed, and it was joy. How about a piece with your own data, on the free table?') : L('Leia o parecer de cada passo e tente de novo. Vale a melhor nota.', 'Read the verdict on each step and try again. Your best score counts.'));
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn cru', onclick: () => { escolhas.length = 0; abertura(); } }, L('Refazer', 'Redo')), ok ? h('a', { class: 'btn azul', href: '#/certificado' }, t('certificado')) : null);
    foco(); anunciar(F.corpo.querySelector('h1').textContent);
  }
  abertura();
}

function fechado(C, raiz) {
  const P = C.projeto, falta = C.ordem.length - totalFeitas(C), prox = proximaMissao(C);
  limpar(raiz).append(h('div', { class: 'pagina' }, h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')), h('section', { class: 'papel' }, h('div', { class: 'cena-topo' }, mundo(10, 'aberto')), h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, tx(P.titulo)),
    h('p', { class: 'lead' }, L(`Abre quando as ${C.ordem.length} missões estiverem prontas. ${falta === 1 ? 'Falta 1' : `Faltam ${falta}`}.`, `Opens when all ${C.ordem.length} missions are done. ${falta} to go.`)), fala('kuka', rico(P.cenario)),
    h('ol', { class: 'pf-passos' }, P.temas[0].decisoes.map(d => h('li', {}, tx(d.tema), marca(d)))),
    prox ? h('p', { class: 'acoes' }, h('a', { class: 'btn azul', href: `#/missao/${prox}` }, L('Ir para a próxima missão', 'Go to the next mission'))) : null), rodape()));
  raiz.querySelector('h1').focus();
}
