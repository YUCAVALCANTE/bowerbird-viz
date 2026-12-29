// Bowerbird.viz: a mesa. De um lado o que se mexe; do outro a peça montada com os objetos, refeita a cada toque, e o bilhete do visitante.
// A conta vem de leituras.js e o desenho de pecas.js. Arrastar é só um atalho: tudo é botão, campo, lista ou caixa de marcar.
import { t, tx, L, getLang } from './i18n.js';
import { h, s, rico } from './ui.js';
import { MODELOS, cumpre, inicial, arred, leitura } from './leituras.js';
import { desenhar, desenharTres, desenharMontar, desenharOlho, desenharRegua, desenharCaixas, desenharMapa, tabelaDe, num, comLargura } from './pecas.js';
export { num };
const loc = () => (getLang() === 'en' ? 'en-US' : 'pt-BR');
export function lerNumero(s) {
  s = String(s).replace(/[^\d.,-]/g, '');
  if (/,\d{1,3}$/.test(s) && /\./.test(s)) s = s.replace(/\./g, ''); else if (/\.\d{1,2}$/.test(s) && /,/.test(s)) s = s.replace(/,/g, '');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return parseFloat(s.replace(',', '.'));
}
let serie = 0;
const DESENHO = { peca: desenhar, montar: desenharMontar, olho: desenharOlho, regua: desenharRegua, caixas: desenharCaixas, mapa: desenharMapa };
// uma peça parada, para o enunciado, a ideia e os cadernos
const grande = () => (document.documentElement.classList.contains('texto-maior') ? 1.18 : 1);
// refaz o desenho quando o lugar dele muda de largura
export function mede(el, faz) { let antes = 0; new ResizeObserver(() => { const w = el.clientWidth / grande(); if (w && Math.abs(w - antes) > 8) { antes = w; faz(w); } }).observe(el); }
export function peca(c) { const o = MODELOS[c.modelo || 'peca'](c, inicial(c)), lugar = h('div', { class: 'peca-lugar' }, DESENHO[c.modelo || 'peca'](c, o, {})); mede(lugar, w => lugar.replaceChildren(comLargura(w, () => DESENHO[c.modelo || 'peca'](c, o, {})))); return h('figure', { class: 'peca-fixa' }, lugar, c.legenda ? h('figcaption', {}, tx(c.legenda)) : null, detalhes(c, o)); }
// a mesma peça no começo ou já resolvida, com o bilhete de quem olhou (aulas para ler)
export function pecaEm(c, estado) { const v = { ...inicial(c), ...estado }, f = w => { const o = MODELOS[c.modelo](c, v); return comLargura(w, () => (v.r1 ? desenharTres(c, q => MODELOS.peca(c, q), v) : DESENHO[c.modelo](c, o, {}))); }, lugar = h('div', { class: 'peca-lugar' }, f(0)); mede(lugar, w => lugar.replaceChildren(f(w))); return h('div', { class: 'peca-fixa' }, lugar, h('div', { class: 'bn-diz' }, bilhete(c, MODELOS[c.modelo](c, v)))); }
function detalhes(c, o) {
  if (['montar', 'olho', 'mapa', 'caixas', 'regua'].includes(c.modelo) || o.forma === 'tabela' || !(c.itens || c.series)) return null;
  return h('details', { class: 'ver-tab' }, h('summary', {}, L('Ver os números numa tabela', 'See the numbers in a table')), h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': L('Tabela dos dados', 'Data table') }, tabelaDe(c, { ...o, itens: c.itens, forma: o.forma })));
}
// o bilhete: o que uma pessoa leu na peça (as pessoas são inventadas; o que elas leem vem de regras fixas do exercício)
export function bilhete(c, o) {
  const l = leitura(c, o); if (!l) return null;
  return h('div', { class: `bilhete ${l.bom ? 'bom' : 'ruim'}` }, h('p', { class: 'bil-quem' }, tx(c.visitante) || L('Quem olhou leu', 'What a viewer read')), rico(l.t, 'p', { class: 'bil-tx' }), h('p', { class: 'bil-sel' }, h('span', { 'aria-hidden': 'true' }, l.bom ? '✓ ' : '✕ '), l.bom ? L('leu o que o dado diz', 'read what the data says') : L('levou a ideia errada', 'took away the wrong idea')));
}

// miniatura de cada forma, para escolher pelo desenho e não só pelo nome
const FIGURA = { tabela: 'M4 7H28M4 14H28M4 21H28M13 4V25', barras: 'B5 13 6 12B13 6 6 19B21 10 6 15', deitadas: 'B4 5 22 5B4 12 14 5B4 19 9 5', botoes: 'O8 21 3.4O8 14 3.4O17 21 3.4O17 14 3.4O17 7 3.4O25 21 3.4', pontos: 'M4 8H28M4 15H28M4 22H28O22 8 3.6O14 15 3.6O9 22 3.6', laranjas: 'O11 14 9O25 18 5', pizza: 'O16 14 11M16 14V3M16 14L26 19', rosa: 'O16 14 10M16 4V24M6 14H26M9 7L23 21M23 7L9 21', quadradinhos: 'O7 7 2.6O14 7 2.6O21 7 2.6O7 14 2.6O14 14 2.6O21 14 2.6O7 21 2.6O14 21 2.6O21 21 2.6', tijolos: 'B4 3 10 10B16 3 10 10B4 15 10 10B16 15 10 10', inclinacao: 'M6 20L26 7M6 9L26 17O6 20 3O26 7 3O6 9 3O26 17 3', dispersao: 'O7 21 2.6O12 14 2.6O17 17 2.6O20 9 2.6O26 6 2.6', linha: 'M4 21L11 12L18 16L28 5' };
export function figura(f) { const v = s('svg', { viewBox: '0 0 32 28', class: 'mini-forma', 'aria-hidden': 'true' }); for (const [, t, r] of FIGURA[f].matchAll(/([BO])([\d. ]+)/g)) { const q = r.trim().split(' '); v.append(t === 'B' ? s('rect', { x: q[0], y: q[1], width: q[2], height: q[3], rx: 1 }) : s('circle', { cx: q[0], cy: q[1], r: q[2] })); } const d = FIGURA[f].replace(/[BO][\d. ]+/g, ''); if (d) v.append(s('path', { d, class: /pizza|rosa/.test(f) ? 'vinco' : null })); return v; }

export function bancada(ex) {
  const c = { ...ex.cenario, modelo: ex.modelo }, modelo = MODELOS[ex.modelo], id = `bn${++serie}`;
  let lar = 0, v = inicial(c), mexeu = !!ex.livre, travado = false, ultima = null;
  const entradas = {};
  const papel = h('div', { class: 'bn-saida' }), diz = h('div', { class: 'bn-diz', 'aria-live': 'polite' }), metas = h('ul', { class: 'bn-metas' }), placar = h('dl', { class: 'placar' });
  const calc = () => modelo(c, v);

  function campo(k) {
    const cid = `${id}-${k.id}`, nota = k.nota ? h('small', { id: `${cid}-n` }, tx(k.nota)) : null, desc = k.nota ? `${cid}-n` : null;
    if (k.tipo === 'opc' && (k.ops.length <= 6 || k.longas)) {
      const rs = k.ops.map(([a], j) => h('input', { type: 'radio', name: cid, id: `${cid}-${j}`, class: 'visualmente-oculto', onchange: () => muda(k, a) }));
      entradas[k.id] = x => { rs.forEach((r, j) => { r.checked = k.ops[j][0] === x; }); };
      return h('fieldset', { class: `bn-placas${k.longas || k.ops.some(([, b]) => tx(b).length > 26) ? ' longas' : ''}` }, h('legend', {}, tx(k.rot), nota), h('span', { class: 'pl-ops' }, k.ops.map(([, b], j) => h('label', { for: `${cid}-${j}`, class: 'pl-op' }, rs[j], h('span', {}, FIGURA[k.ops[j][0]] && /^(forma|r[123])$/.test(k.id) ? figura(k.ops[j][0]) : null, tx(b))))));
    }
    if (k.tipo === 'liga') { const i = h('input', { type: 'checkbox', id: cid, class: 'visualmente-oculto', 'aria-describedby': desc, onchange: () => muda(k, i.checked) }); entradas[k.id] = x => { i.checked = !!x; }; return h('div', { class: 'bn-liga' }, i, h('label', { for: cid }, h('span', { class: 'furo', 'aria-hidden': 'true' }), h('span', {}, tx(k.rot), h('small', { class: 'estado', 'aria-hidden': 'true' }, h('i', {}, L('ligado', 'on')), h('i', {}, L('desligado', 'off'))), nota))); }
    if (k.tipo === 'opc') { const i = h('select', { id: cid, 'aria-describedby': desc, onchange: () => muda(k, k.ops[i.selectedIndex][0]) }, k.ops.map(([a, b]) => h('option', { value: String(a) }, tx(b)))); entradas[k.id] = x => { i.selectedIndex = Math.max(0, k.ops.findIndex(y => y[0] === x)); }; return h('div', { class: 'bn-campo' }, h('label', { for: cid }, tx(k.rot), nota), i); }
    const casas = k.casas ?? 0, mostra = x => x.toLocaleString(loc(), { maximumFractionDigits: casas, useGrouping: false }), prende = x => Math.min(k.max ?? 1e6, Math.max(k.min ?? 0, x));
    const i = h('input', { type: 'text', inputmode: 'decimal', id: cid, autocomplete: 'off', 'aria-describedby': desc, oninput: () => { const x = lerNumero(i.value); if (Number.isFinite(x)) muda(k, arred(prende(x), casas)); }, onblur: () => { i.value = mostra(v[k.id]); } });
    const passo = d => () => { const x = arred(prende(v[k.id] + d * (k.passo ?? 1)), 4); i.value = mostra(x); muda(k, x); };
    entradas[k.id] = x => { if (document.activeElement !== i) i.value = mostra(x); };
    return h('div', { class: 'bn-campo' }, h('label', { for: cid }, tx(k.rot), nota), h('span', { class: 'bn-num' }, h('button', { type: 'button', class: 'bn-mm', 'aria-label': `${L('Menos', 'Less')}: ${tx(k.rot)}`, onclick: passo(-1) }, '−'), h('span', { class: 'bn-caixa' }, i, k.un ? h('span', { class: 'bn-un' }, tx(k.un)) : null), h('button', { type: 'button', class: 'bn-mm', 'aria-label': `${L('Mais', 'More')}: ${tx(k.rot)}`, onclick: passo(1) }, '+')));
  }
  const avisa = () => el.dispatchEvent(new CustomEvent('bancada-mudou', { bubbles: true }));
  function muda(k, x) { v[k.id] = x; mexeu = true; pinta(); avisa(); }
  // arrastar: o dedo move o campo correspondente
  const pega = (qual, x) => { const k = c.campos.find(y => y.id === `n_${qual}`); if (!k || travado) return; const n = arred(Math.min(k.max ?? 1e6, Math.max(k.min ?? 0, Math.round(x / (k.passo ?? 1)) * (k.passo ?? 1))), 4); if (n !== v[k.id]) { v[k.id] = n; mexeu = true; entradas[k.id](n); pinta(); avisa(); } };
  pega.vivo = () => papel.querySelector('svg'); pega.arred = x => x;
  pega.comeco = (mover, fim) => { const acaba = () => { fim(); removeEventListener('pointermove', mover); removeEventListener('pointerup', acaba); removeEventListener('pointercancel', acaba); }; addEventListener('pointermove', mover); addEventListener('pointerup', acaba); addEventListener('pointercancel', acaba); };

  function pinta() {
    const o = calc(), aberto = papel.querySelector('details')?.open, des = comLargura(lar, () => (v.r1 ? desenharTres(c, MODELOS.peca, v) : DESENHO[ex.modelo](c, o, ex.modelo === 'montar' ? pega : {}))), det = detalhes(c, o); if (det) det.open = !!aberto;
    papel.replaceChildren(...[des, det].filter(Boolean));
    const b = bilhete(c, o), chave = b?.textContent; if (chave !== ultima) { ultima = chave; diz.replaceChildren(...(b ? [b] : [])); }
    placar.replaceChildren(...(c.placar || []).filter(p => !p.se || p.se.every(r => cumpre(r, o))).map(p => h('div', {}, h('dt', {}, tx(p.rot)), h('dd', {}, num(o[p.k], p.casas ?? 1), p.un ? h('i', { class: tx(p.un).trim() === '×' ? 'un vezes' : 'un' }, tx(p.un)) : null))));
    metas.replaceChildren(...(ex.metas || []).map(m => { const ok = mexeu && cumpre(m.c, o); return h('li', { class: ok ? 'ok' : '' }, h('span', { class: 'mt-m', 'aria-hidden': 'true' }), h('span', {}, rico(m.t, 'span'), h('span', { class: 'visualmente-oculto' }, ok ? L(' (feito)', ' (done)') : L(' (falta)', ' (to do)')))); }));
  }
  const el = h('div', { class: `bancada bn-${ex.modelo}${inicial(c).r1 ? ' bn-tres' : ''}` },
    h('div', { class: 'bn-lado' }, papel, c.placar ? placar : null, diz),
    h('div', { class: 'bn-papel' }, ex.metas?.length ? h('div', { class: 'bn-fazer' }, h('p', { class: 'bn-tit' }, L('O que a peça precisa', 'What the piece needs')), metas) : null, h('div', { class: 'bn-campos' }, c.nota ? rico(c.nota, 'p', { class: 'bn-nota' }) : null, c.campos.map(campo))));
  const por = nv => { v = { ...nv }; for (const [k, p] of Object.entries(entradas)) p(v[k]); };
  const resolver = s => { mexeu = true; por({ ...v, ...s }); pinta(); avisa(); };
  el.resolver = resolver; // os testes usam para aplicar a solução do conteúdo
  por(v); pinta(); mede(papel, w => { lar = w; pinta(); });
  // para o Bowerbird reagir enquanto a pessoa mexe: null (nada feito), 'bom' (tudo pronto), 'ruim' (o visitante entendeu errado)
  const clima = () => { const o = calc(); if (!mexeu) return null; if (ex.metas?.length && ex.metas.every(m => cumpre(m.c, o))) return 'bom'; const l = leitura(c, o); return l && !l.bom ? 'ruim' : 'meio'; };
  return {
    clima, el, focar: () => el.querySelector('input,select'), resolver,
    recomecar: h('button', { type: 'button', class: 'btn cru', onclick: () => { if (travado) return; mexeu = !!ex.livre; por(inicial(c)); pinta(); avisa(); } }, L('Recomeçar', 'Start over')),
    conferir() {
      if (!mexeu) return { vazio: L('Mexa na mesa antes de verificar.', 'Change something on the table before checking.') };
      const o = calc(), falta = ex.metas.filter(m => !cumpre(m.c, o)); if (!falta.length) return { ok: true, detalhe: 'bancada' };
      return { ok: false, quase: falta.length === 1, porque: falta[0].erro, msg: L(`Falta: ${falta.map(m => tx(m.t).replace(/\*/g, '')).join('; ')}.`, `Still to do: ${falta.map(m => tx(m.t).replace(/\*/g, '')).join('; ')}.`), detalhe: `metas ${falta.length}` };
    },
    valores: () => ({ ...v }), saida: calc,
    travar() { travado = true; el.querySelectorAll('.bn-campos input,.bn-campos select,.bn-campos .bn-mm').forEach(x => { x.disabled = true; }); },
  };
}
