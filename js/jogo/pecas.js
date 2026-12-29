// Bowerbird.viz: desenha as visualizações com os objetos da mesa (botões, tiras de feltro, barbante, laranjas, alfinetes) em SVG.
// Recebe a saída de leituras.js. O papel é mais estreito no celular, para o texto continuar legível.
import { tx, L, getLang } from './i18n.js';
import { h, s } from './ui.js';
import { marcas, arred } from './leituras.js';
const loc = () => (getLang() === 'en' ? 'en-US' : 'pt-BR');
export const num = (v, c = 0) => (v == null || Number.isNaN(v) ? '—' : v.toLocaleString(loc(), { maximumFractionDigits: c }));
export const COR = { azul: '#2a58c8', vermelho: '#c8402f', amarelo: '#e6a823', verde: '#4f8a55', cinza: '#b0a591', roxo: '#7d57b0', ceu: '#7fb0e6', marrom: '#7a4f2e' };
const FORTE = { azul: '#1d3f96', vermelho: '#9c2b1c', amarelo: '#7a5200', verde: '#2f6437', cinza: '#5f5645', roxo: '#5b3a8c', ceu: '#2b5f97', marrom: '#5e3a1e' };
const PALETA = ['azul', 'amarelo', 'vermelho', 'verde', 'roxo', 'marrom', 'ceu', 'cinza'];
let serie = 0, RAIZ = '';
export const usarRaiz = r => { RAIZ = r; }; // as páginas de leitura ficam em subpastas
// a largura do papel, em px reais: quem põe a peça na tela mede o lugar e avisa; assim a letra nunca encolhe
let LARG = 0;
export function comLargura(w, fn) { const antes = LARG; LARG = w; try { return fn(); } finally { LARG = antes; } }
const papelW = () => (LARG ? Math.round(Math.min(620, Math.max(300, LARG))) : estreito() ? 350 : 580);
export const estreito = () => matchMedia('(max-width: 700px)').matches;
const T = (x, y, txt, cls = '', extra = {}) => s('text', { x, y, class: `pt ${cls}`, ...extra }, txt);
const val = (v, m) => `${m?.antes || ''}${num(v, m?.casas ?? 0)}${m?.un ? `${/^[%°]/.test(tx(m.un)) ? '' : '\u00a0'}${tx(m.un)}` : ''}`;
// barbante: sombra, fio e as voltas da torção
const escuro = (c, f) => '#' + [1, 3, 5].map(k => Math.max(0, Math.min(255, Math.round(parseInt(c.slice(k, k + 2), 16) * f))).toString(16).padStart(2, '0')).join('');
// a corda: base escura e, por cima, as mechas inclinadas que se enrolam ao longo do caminho
export function fio(d, cor = '#b8372a', w = 5) {
  const base = s('path', { d, stroke: escuro(cor, .58), 'stroke-width': w }), n = base.getTotalLength?.() || 0, pas = w * .62, k = Math.min(1400, Math.floor(n / pas)); let m = '', luz = '';
  for (let i = 0; i <= k; i++) { const u = i * n / Math.max(1, k), a = base.getPointAtLength(Math.max(0, u - .6)), b = base.getPointAtLength(Math.min(n, u + .6)), q = Math.hypot(b.x - a.x, b.y - a.y); if (!q || q > 2) continue; const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, tx1 = (b.x - a.x) / q, ty = (b.y - a.y) / q, l = w * .26, g = w * .36, px = tx1 * g - ty * l, py = ty * g + tx1 * l; m += `M${(x - px).toFixed(1)} ${(y - py).toFixed(1)}L${(x + px).toFixed(1)} ${(y + py).toFixed(1)}`; luz += `M${(x - px * .5 - w * .07).toFixed(1)} ${(y - py * .5 - w * .1).toFixed(1)}L${(x + px * .3 - w * .07).toFixed(1)} ${(y + py * .3 - w * .1).toFixed(1)}`; }
  return s('g', { class: 'fio', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s('path', { d, stroke: '#3a2510', 'stroke-opacity': .3, 'stroke-width': w * .95, transform: `translate(${w * .3} ${w * .55})` }), base, s('path', { d: m || d, stroke: cor, 'stroke-width': w * .46 }), s('path', { d: luz || d, stroke: escuro(cor, 1.45), 'stroke-opacity': .7, 'stroke-width': w * .15 }));
}
const obj = (n, x, y, r, extra = {}) => { const F = { botao: 26 / 20, alfinete: 18 / 9, tampinha: 32 / 22, laranja: 80 / 50, meia: 80 / 50 }, k = n.split('-')[0], q = r * (F[k] || 1.3); return s('image', { href: `${RAIZ}img/p/${n}.webp`, x: x - q, y: y - q, width: q * 2, height: q * 2, ...extra }); };
// quebra equilibrada: o mesmo número de linhas, sem palavra sozinha no fim; número e unidade não se separam
const quebraEm = (txt, max) => { const r = ['']; for (const w of String(txt).split(' ')) { if (r.at(-1) && (r.at(-1) + ' ' + w).length > max) r.push(w); else r[r.length - 1] += (r.at(-1) ? ' ' : '') + w; } return r; };
export const quebra = (txt, max) => { txt = String(txt).replace(/ (?=°C)/g, '\u00a0').replace(/(\d) (?=(?:°C|%|km|min|mil|h)(?![\wà-ú]))/g, '$1\u00a0'); const r = quebraEm(txt, max); if (r.length < 2) return r; let m = max; while (m > 8 && quebraEm(txt, m - 1).length === r.length && Math.max(...quebraEm(txt, m - 1).map(l => l.length)) < m) m--; return quebraEm(txt, m); };
// título de uma linha só: letra menor quando a frase não cabe no papel
const cabeT = (c, W) => { const k = (W - 28) / (tx(c.tituloFixo).length * .5); return `titulo${k >= 20.5 ? '' : k >= 17.5 ? ' t17' : k >= 15 ? ' t15' : ' t13'}`; };
const linhasC = (x, y, txt, max, cl) => { const q = quebraEm(txt, max); return q.map((l, j) => T(x, y + (j - (q.length - 1) / 2) * 14, l, cl)); };
const linhas = (x, y, txt, max, cls, dy = 16, extra) => quebra(txt, max).map((l, i) => T(x, y + i * dy, l, cls, extra));

function defs(id, cores) {
  return s('defs', {}, cores.map(c => s('pattern', { id: `${id}-${c}`, width: 300, height: 300, patternUnits: 'userSpaceOnUse' }, s('image', { href: `${RAIZ}img/p/feltro-${c}.webp`, width: 300, height: 300 }))),
    s('filter', { id: `${id}-s`, x: '-20%', y: '-20%', width: '150%', height: '150%' }, s('feDropShadow', { dx: 3, dy: 4, stdDeviation: 2.4, 'flood-color': '#3a2510', 'flood-opacity': .38 })),
    s('pattern', { id: `${id}-risco`, width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, s('rect', { width: 8, height: 8, fill: '#fff', 'fill-opacity': 0 }), s('rect', { width: 2.4, height: 8, fill: '#fff', 'fill-opacity': .55 })));
}
const tira = (id, cor, x, y, w, a, risco) => s('g', { filter: `url(#${id}-s)` }, s('rect', { x, y, width: Math.max(.5, w), height: Math.max(.5, a), rx: 2.5, fill: `url(#${id}-${cor})` }), a > 9 && w > 14 ? s('rect', { x: x + 4, y: y + 4, width: w - 8, height: a - 8 > 0 ? a - 8 : .1, rx: 1.5, class: 'costura' }) : null, risco ? s('rect', { x, y, width: w, height: a, fill: `url(#${id}-risco)` }) : null);
const retalho = (id, cor, x, y, w, a) => s('g', { filter: `url(#${id}-s)` }, s('rect', { x, y, width: w, height: a, rx: 4, fill: cor }), s('rect', { x, y, width: w, height: a, rx: 4, fill: `url(#${id}-cinza)`, class: 'macio', opacity: .8 }), s('rect', { x: x + 5, y: y + 5, width: w - 10, height: a - 10, rx: 2, class: 'costura' }));
const setor = (id, cor, cx, cy, r, a0, a1) => { const p = a => `${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}`; return s('path', { d: a1 - a0 > 6.28 ? `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0` : `M${cx} ${cy}L${p(a0)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)}Z`, fill: `url(#${id}-${cor})`, filter: `url(#${id}-s)`, stroke: '#fbf5e7', 'stroke-width': 2 }); };

// que cor cada item leva: destaque em azul e o resto em cinza; uma cor só; ou uma cor por item
const corDe = (o, i, k) => (o.arcoiris || o.cor === 'varias' ? PALETA[k % PALETA.length] : o.destaque && o.destaque !== 'nenhum' ? (i.id === o.destaque ? 'azul' : 'cinza') : i.cor || 'azul');

// quanto vale um botão da pilha: o autor diz ou sai o menor valor redondo que deixa a pilha com até 14
const valeDe = (c, o) => c.vale || [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find(q => o.hi / q <= 14) || 1;
const umBotao = q => L(`1 botão = ${num(q)}`, `1 button = ${num(q)}`);
// ---------- formas com itens ----------
const FORMAS = {
  barras(c, o, id, B, m, vertical = true) { return FORMAS._colunas(c, o, id, B, m, (x, y, w, a, cor, i) => tira(id, cor, x, y, w, a, i.risco)); },
  botoes(c, o, id, B, m) {
    const vale = valeDe(c, o); return FORMAS._colunas(c, { ...o, lo: 0 }, id, B, m, (x, y, w, a, cor, i) => { const n = i.val / vale, pas = B.a * vale / (o.hi - 0), r = Math.min(w / 2, pas / 2) * .98; return s('g', {}, Array.from({ length: Math.floor(n + 1e-9) }, (_, k) => obj(`botao-${cor}`, x + w / 2 + ((k * 7) % 3 - 1) * .5, B.y + B.a - pas * (k + .5), r))); });
  },
  _colunas(c, o, id, B, m, desenha) {
    const n = o.itens.length, vao = B.l / n, w = Math.min(64, vao * .62), Y = v => B.y + B.a - (v - o.lo) / (o.hi - o.lo) * B.a, mm = marcas(o.lo, o.hi, B.nar ? 4 : 5).lista;
    return [o.semEixo ? null : mm.map(v => [o.grade || v === mm[0] ? s('line', { x1: B.x, x2: B.x + B.l, y1: Y(v), y2: Y(v), class: v === o.lo ? 'base' : 'grade' }) : null, T(B.x - 8, Y(v) + 4.5, num(v, 1), 'fim')]), s('line', { x1: B.x, x2: B.x + B.l, y1: B.y + B.a, y2: B.y + B.a, class: 'base' }), o.lo > 0 && c.avisaCorte !== false && o.avisa ? s('path', { d: `M${B.x - 6} ${B.y + B.a - 14}l12 -5l-12 -5l12 -5`, class: 'corte' }) : null,
      o.itens.map((i, k) => { const x = B.x + vao * (k + .5) - w / 2, cor = corDe(o, i, k), falta = i.val == null, y = falta ? B.y + B.a : Y(i.val), a = B.y + B.a - y;
        return s('g', {}, falta ? [s('rect', { x, y: B.y + B.a - 40, width: w, height: 40, class: 'falta' }), T(x + w / 2, B.y + B.a - 48, L('sem dado', 'no data'), 'meio mini')] : desenha(x, y, w, Math.max(0, a), cor, i), o.incerteza === 'barra' && i.e ? s('path', { d: `M${x + w / 2} ${Y(i.val - i.e)}V${Y(i.val + i.e)}M${x + w / 2 - 9} ${Y(i.val - i.e)}h18M${x + w / 2 - 9} ${Y(i.val + i.e)}h18`, class: 'margem' }) : null,
          !falta && o.rotulo !== 'nenhum' ? T(x + w / 2, (o.incerteza === 'barra' && i.e ? Y(i.val + i.e) : y) - 9, val(i.val, m), 'meio forte') : null, o.rotulo === 'legenda' ? null : linhas(x + w / 2, B.y + B.a + 19, tx(i.nome), Math.max(7, Math.floor(vao / 7.4)), vao < 45 ? 'meio miudinho' : 'meio', 15)); }),
      o.rotulo === 'legenda' ? legendaSvg(o, id, B) : null];
  },
  deitadas(c, o, id, B, m) { return FORMAS._linhas(c, o, id, B, m, true); },
  pontos(c, o, id, B, m) { return FORMAS._linhas(c, o, id, B, m, false); },
  _linhas(c, o, id, B, m, barra) {
    const n = o.itens.length, vao = B.a / n, maxNome = Math.max(...o.itens.map(i => tx(i.nome).length)), x0 = B.x - 34 + Math.min(B.l * (B.nar ? .52 : .42), maxNome * 7.6 + 10), l = B.x + B.l - x0 - 44, X = v => x0 + (v - o.lo) / (o.hi - o.lo) * l, mm = marcas(o.lo, o.hi, B.nar ? 3 : 5).lista;
    return [mm.map(v => [s('line', { x1: X(v), x2: X(v), y1: B.y, y2: B.y + B.a, class: v === o.lo ? 'base' : 'grade' }), T(X(v), B.y + B.a + 18, num(v, 1), 'meio')]),
      o.itens.map((i, k) => { const y = B.y + vao * (k + .5), cor = corDe(o, i, k); return s('g', {}, linhas(x0 - 9, y + 5, tx(i.nome), 99, 'fim', 15), i.val == null ? T(x0 + 8, y + 5, L('sem dado', 'no data'), 'mini') : [
        barra ? tira(id, cor, x0, y - Math.min(17, vao * .32), X(i.val) - x0, Math.min(34, vao * .64)) : [s('line', { x1: x0, x2: X(i.val), y1: y, y2: y, class: 'guia' }), o.incerteza === 'barra' && i.e ? [fio(`M${X(i.val - i.e)} ${y}H${X(i.val + i.e)}`, '#c39a5b', 5), [-1, 1].map(q => fio(`M${X(i.val + q * i.e)} ${y - 9}V${y + 9}`, '#8a5a2c', 5))] : null, obj(`botao-${cor}`, X(i.val), y, Math.min(13, vao * .38))],
        o.rotulo === 'nenhum' ? null : T(Math.max(X(i.val), X(i.val + (o.incerteza === 'barra' ? i.e || 0 : 0))) + (barra ? 8 : 18), y + 5, val(i.val, m), 'forte')]); })];
  },
  laranjas(c, o, id, B, m) {
    const n = o.itens.length, col = B.nar && n > 3 ? Math.ceil(n / 2) : n, lin = Math.ceil(n / col), cw = (B.l + 34) / col, ch = (B.a + 24) / lin, R = Math.min(cw / 2 - 8, ch / 2 - 30), mx = Math.max(...o.itens.map(i => i.val));
    return o.itens.map((i, k) => { const cx = B.x - 34 + cw * (k % col + .5), cy = B.y + ch * (Math.floor(k / col) + .5) - 20, r = R * (o.raio === 'raio' ? i.val / mx : Math.sqrt(i.val / mx)); return s('g', {}, obj('laranja', cx, cy, r), T(cx, cy + R + 29, tx(i.nome), 'meio'), o.rotulo === 'nenhum' ? null : T(cx, cy + R + 46, val(i.val, m), 'meio forte')); });
  },
  pizza(c, o, id, B, m) {
    const mini = B.l < 200, muitas = o.itens.length > 8 || mini, cx = muitas ? B.x + B.l / 2 - 14 : B.x + (B.nar ? B.l * .3 : B.l * .32) - 14, cy = B.y + B.a / 2 + 6, r = mini ? 62 : Math.min(B.a / 2, B.nar ? 78 : 132); let a = -Math.PI / 2; const leg = [];
    const g = o.itens.map((i, k) => { const b = a + i.val / o.total * Math.PI * 2, cor = PALETA[k % PALETA.length], el = setor(id, cor, cx, cy, r, a, b - 1e-4); leg.push([cor, i, a, b]); a = b; return el; });
    if (mini) return [g, leg.filter(l => l[3] - l[2] > .01).map(([, i, a, b]) => { const md = (a + b) / 2, cos = Math.cos(md), cl = `mini ${Math.abs(cos) < .3 ? 'meio' : cos < 0 ? 'fim' : ''}`, x = cx + cos * (r + 9), y = cy + Math.sin(md) * (r + 21); return [T(x, y - 1, tx(i.nome), cl), T(x, y + 13, val(i.val, m), cl)]; })];
    if (leg.length > 8) return [g, leg.filter(l => l[3] - l[2] > .01).map(([, i, a, b]) => { const md = (a + b) / 2, cos = Math.cos(md); return T(cx + cos * (r + 12), cy + Math.sin(md) * (r + 14) + 5, `${tx(i.nome)}${o.rotulo === 'nenhum' ? '' : ` ${val(i.val, m)}`}`, `mini ${Math.abs(cos) < .3 ? 'meio' : cos < 0 ? 'fim' : ''}`); })];
    return [g, leg.map(([cor, i], k) => s('g', {}, obj(`botao-${cor}`, cx + r + 30, B.y + 16 + k * (B.nar ? 34 : 28), 9), linhas(cx + r + 46, B.y + 21 + k * (B.nar ? 34 : 28), `${tx(i.nome)}${o.rotulo === 'nenhum' ? '' : `: ${val(i.val, m)}`}`, B.nar ? Math.floor((B.x + B.l + 14 - cx - r - 46) / 7.6) : 99, '', 15)))];
  },
  rosa(c, o, id, B, m) { // a rosa de Nightingale: ângulos iguais; o valor vai para o raio (errado) ou para a área (certo)
    const cx = B.x + B.l / 2 - 14, cy = B.y + B.a / 2 + 4, n = o.itens.length, R = Math.min(B.a / 2 + 6, B.l / 2 - 40), mx = Math.max(...o.itens.map(i => i.val)), p = Math.PI * 2 / n;
    return o.itens.map((i, k) => { const r = R * (o.raio === 'raio' ? i.val / mx : Math.sqrt(i.val / mx)), a = -Math.PI / 2 + k * p, md = a + p / 2, rr = r + 13; return s('g', {}, setor(id, corDe(o, i, k), cx, cy, r, a, a + p), linhasC(cx + Math.cos(md) * rr, cy + Math.sin(md) * (rr + 4) + 4, `${tx(i.nome)}${o.rotulo === 'nenhum' ? '' : ` ${num(i.val)}`}`, B.nar ? 11 : 99, `mini ${Math.abs(Math.cos(md)) < .3 ? 'meio' : Math.cos(md) < 0 ? 'fim' : ''}`)); });
  },
  quadradinhos(c, o, id, B, m) { // cem botões: cada um vale um em cada cem
    const mini = B.l < 200, lado = mini ? 176 : Math.min(B.a, B.nar ? B.l * .6 : 270), q = lado / 10, x0 = B.x - 20, seq = o.itens.flatMap((i, k) => Array(Math.round(i.val / (o.itens.length > 1 ? o.total : 100) * 100)).fill(corDe({ ...o, cor: 'varias' }, i, k))); while (seq.length < 100) seq.push('cinza');
    return [seq.slice(0, 100).map((cor, k) => obj(`botao-${cor}`, x0 + q * (k % 10 + .5), B.y + q * (Math.floor(k / 10) + .5), q * .44)), mini ? o.itens.map((i, k) => s('g', {}, obj(`botao-${PALETA[k]}`, x0 + 8, B.y + lado + 20 + k * 20, 7), T(x0 + 22, B.y + lado + 25 + k * 20, `${tx(i.nome)}: ${val(i.val, m)}`, 'mini'))) : o.itens.map((i, k) => s('g', {}, obj(`botao-${PALETA[k]}`, x0 + lado + 22, B.y + 14 + k * 46, 9), (() => { const q = quebra(`${tx(i.nome)}: ${val(i.val, m)}${m?.un && /^%/.test(tx(m.un)) || o.itens.length < 2 ? '' : ` (${Math.round(i.val / o.total * 100)}%)`}`, B.nar ? Math.floor((B.x + B.l + 16 - x0 - lado - 38) / 7.8) : 22); return q.map((l, j) => T(x0 + lado + 38, B.y + 19 + k * 46 - (q.length - 1) * 8 + j * 16, l)); })()))];
  },
  tijolos(c, o, id, B, m) { // um quadrado por bairro, no lugar aproximado; a cor cresce em um tom só
    const gx = Math.max(...o.itens.map(i => i.gx)) + 1, gy = Math.max(...o.itens.map(i => i.gy)) + 1, q = Math.min((B.l + 34) / gx, (B.a + 26) / gy), x0 = B.x - 34 + ((B.l + 34) - q * gx) / 2, mn = Math.min(...o.itens.map(i => i.val)), mx = Math.max(...o.itens.map(i => i.val)), TOM = ['#dbe6f7', '#aac6ee', '#6f9ce0', '#3b6bd0', '#1d3f96'];
    return o.itens.map(i => { const t = Math.min(4, Math.floor((i.val - mn) / (mx - mn || 1) * 4.999)), x = x0 + i.gx * q, y = B.y + i.gy * q; return s('g', {}, retalho(id, TOM[t], x + 4, y + 4, q - 8, q - 8), linhas(x + q / 2, y + q / 2 - 4, tx(i.nome), Math.floor(q / 7), `meio${t > 2 ? ' claro' : ''}`, 14), T(x + q / 2, y + q / 2 + 20, val(i.val, m), `meio forte${t > 2 ? ' claro' : ''}`)); });
  },
  inclinacao(c, o, id, B, m) {
    const larg = Math.max(...o.itens.map(i => `${tx(i.nome)} ${num(i.val, m?.casas)}`.length)) * 7.3, xa = Math.max(B.x + B.l * (B.nar ? .24 : .27), larg + 36), xb = Math.max(B.x + B.l * (B.nar ? .66 : .7), B.l < 200 ? B.x + B.l - 40 : 0), Y = v => B.y + B.a - 6 - (v - o.lo) / (o.hi - o.lo) * (B.a - 26), sep = (k) => { const r = o.itens.map(i => ({ i, y: Y(i[k]) })).sort((a, b) => a.y - b.y); r.forEach((q, j) => { if (j && q.y - r[j - 1].y < 21) q.y = r[j - 1].y + 21; }); return Object.fromEntries(r.map(q => [q.i.id, q.y])); }, M = o.medida || 'v', la = sep(M), lb = sep('v2');
    return [[xa, c.antes], [xb, c.depois]].map(([x, t]) => [s('line', { x1: x, x2: x, y1: B.y, y2: B.y + B.a, class: 'grade' }), T(x, B.y + B.a + 18, tx(t), 'meio forte')]).concat(o.itens.map((i, k) => { const cor = corDe(o, i, k); return s('g', {}, fio(`M${xa} ${Y(i.val)}L${xb} ${Y(i.v2)}`, COR[cor], 5), o.incerteza === 'barra' && i.e ? [[xa, i.val], [xb, i.v2]].map(([x, y]) => s('path', { d: `M${x} ${Y(y - i.e)}V${Y(y + i.e)}M${x - 7} ${Y(y - i.e)}h14M${x - 7} ${Y(y + i.e)}h14`, class: 'margem' })) : null, obj(`botao-${cor}`, xa, Y(i.val), 7), obj(`botao-${cor}`, xb, Y(i.v2), 7), [[xa - 9, xa - 19, Y(i.val), la[i.id]], [xb + 9, xb + 19, Y(i.v2), lb[i.id]]].map(([p, q, y1, y2]) => (Math.abs(y1 - y2) > 3 ? s('path', { d: `M${p} ${y1}L${q} ${y2}`, class: 'puxa' }) : null)), T(xa - 22, la[i.id] + 5, `${tx(i.nome)} ${num(i.val, m?.casas)}`, 'fim'), T(xb + 22, lb[i.id] + 5, B.nar ? `${tx(i.nome).length < 4 ? `${tx(i.nome)} ` : ''}${num(i.v2, m?.casas)}` : `${num(i.v2, m?.casas)} ${tx(i.nome)}`)); }));
  },
  dispersao(c, o, id, B, m) {
    const xs = o.itens.map(i => i.x), xlo = c.xlo ?? 0, xhi = c.xhi ?? Math.max(...xs) * 1.08, X = v => B.x + (v - xlo) / (xhi - xlo) * B.l, Y = v => B.y + B.a - (v - o.lo) / (o.hi - o.lo) * B.a;
    let reta = null; if (o.tendencia) { const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = o.itens.reduce((a, i) => a + i.val, 0) / n, b = o.itens.reduce((a, i) => a + (i.x - mx) * (i.val - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0); const f = x => my + b * (x - mx), xa = Math.min(...xs), xb = Math.max(...xs); reta = fio(`M${X(xa)} ${Y(f(xa))}L${X(xb)} ${Y(f(xb))}`, '#cdb58a', 4); }
    const gs = [...new Set(o.itens.map(i => i.g).filter(Boolean))];
    return [marcas(o.lo, o.hi, 4).lista.map(v => [s('line', { x1: B.x, x2: B.x + B.l, y1: Y(v), y2: Y(v), class: 'grade' }), T(B.x - 8, Y(v) + 4, num(v, 1), 'fim')]), marcas(xlo, xhi, 4).lista.map(v => T(X(v), B.y + B.a + 18, num(v, 1), 'meio')), T(B.x + B.l, B.y + B.a + 34, tx(c.eixoX), 'fim mini'), reta,
      o.itens.map(i => obj(`botao-${o.grupos && i.g ? PALETA[gs.indexOf(i.g)] : o.destaque === i.id ? 'vermelho' : 'azul'}`, X(i.x), Y(i.val), 8.5)), o.grupos ? gs.map((g, k) => s('g', {}, obj(`botao-${PALETA[k]}`, B.x + 14 + k * (B.l < 240 ? 76 : B.nar ? 92 : 130), B.y - 24, 7), T(B.x + 26 + k * (B.l < 240 ? 76 : B.nar ? 92 : 130), B.y - 19, tx(c.nomesG[g]), 'mini'))) : null];
  },
};
const legendaSvg = (o, id, B) => { const col = B.nar ? 2 : Math.min(4, o.itens.length), w = (B.l + 30) / col; return o.itens.map((i, k) => s('g', {}, obj(`botao-${corDe(o, i, k)}`, B.x - 20 + (k % col) * w, B.y + B.a + 18 + Math.floor(k / col) * 20, 7), T(B.x - 9 + (k % col) * w, B.y + B.a + 23 + Math.floor(k / col) * 20, tx(i.nome), 'mini'))); };

// ---------- séries no tempo ----------
function linhasTempo(c, o, id, B, m) {
  const log = o.escala === 'log', P = v => (log ? (Math.log10(v) - Math.log10(o.lo)) / (Math.log10(o.hi) - Math.log10(o.lo)) : (v - o.lo) / (o.hi - o.lo)), n = o.x.length;
  const um = (S, q, titulo) => {
    const rec = titulo ? 5 : 14, X = k => q.x + rec + (n > 1 ? k / (n - 1) : .5) * (q.l - rec * 1.6), Y = v => q.y + q.a - P(v) * q.a, mm = log ? Array.from({ length: Math.round(Math.log10(o.hi / o.lo)) + 1 }, (_, k) => o.lo * 10 ** k) : marcas(o.lo, o.hi, q.a < 120 ? 2 : B.nar ? 4 : 5).lista, cada = Math.ceil(n / Math.max(2, Math.floor(q.l / (titulo ? 74 : 44))));
    const fins = S.map(z => ({ z, y: Y(z.q.at(-1) ?? z.q.findLast(v => v != null)) })).sort((a, b) => a.y - b.y); fins.forEach((f, j) => { if (j && f.y - fins[j - 1].y < 16) f.y = fins[j - 1].y + 16; });
    return s('g', {}, mm.map(v => [s('line', { x1: q.x, x2: q.x + q.l, y1: Y(v), y2: Y(v), class: v === o.lo && !log ? 'base' : 'grade' }), T(q.x - 7, Y(v) + 4, num(v, 1), 'fim')]), titulo ? T(q.x, q.y - 7, titulo, 'forte') : null,
      o.x.map((t, k) => (k % cada === 0 || (k === n - 1 && (n - 1) % cada > cada / 2 && X(k) - X(k - (k % cada)) > 40) ? T(X(k), q.y + q.a + 21, tx(t), 'meio') : null)),
      (c.fundo && titulo ? o.series.filter(z => !S.includes(z)).map(z => s('path', { d: caminho(z.q, X, Y), class: 'vulto' })) : null),
      S.map((z, k) => { const cor = o.destaque && o.destaque !== 'nenhum' ? (z.id === o.destaque ? 'azul' : 'cinza') : titulo ? 'azul' : z.cor || PALETA[o.series.indexOf(z) % 8];
        const vaza = z.q.map((v, j) => (v == null && z.q[j - 1] != null ? j : null)).filter(j => j != null).map(j => { let e = j; while (e < n && z.q[e] == null) e++; return e < n ? s('g', {}, s('path', { d: `M${X(j - 1)} ${Y(z.q[j - 1])}L${X(e)} ${Y(z.q[e])}`, class: 'lacuna' }), titulo ? null : T((X(j - 1) + X(e)) / 2, Math.min(Y(z.q[j - 1]), Y(z.q[e])) - (q.l < 200 ? 30 : 12), L('sem dado', 'no data'), 'meio mini')) : null; });
        const leque = o.incerteza === 'leque' && z.e ? s('path', { d: trechos(z.q).map(g => `M${g.map(j => `${X(j)} ${Y(z.q[j] + (z.e[o.de + j] || 0))}`).join('L')}L${g.map(j => `${X(j)} ${Y(Math.max(o.lo, z.q[j] - (z.e[o.de + j] || 0)))}`).reverse().join('L')}Z`).join(''), class: 'leque' }) : null;
        const f = fins.find(y => y.z === z);
        return s('g', {}, leque, o.ligaFalta ? fio(caminho(z.q, X, Y, true), COR[cor], 5) : [vaza, fio(caminho(z.q, X, Y), COR[cor], S.length > 3 && !titulo ? 4 : 5)], n <= 14 && S.length < 3 && !titulo ? z.q.map((v, j) => (v == null ? null : obj(`alfinete-${cor === 'azul' ? 'amarelo' : cor}`, X(j), Y(v), 5.5))) : null,
          titulo ? null : o.rotulo === 'legenda' ? null : S.length > 1 ? T(q.x + q.l + 9, f.y + 5, tx(z.nome), 'forte', { fill: FORTE[cor] }) : null,
          S.length === 1 && !titulo && o.rotulo !== 'nenhum' ? [[0, z.q[0]], [n - 1, z.q.at(-1)]].map(([j, v]) => (v == null ? null : (z.q.length > 1 && Math.abs(Y(j ? z.q[j - 1] : z.q[1]) - Y(v)) > q.a * .09 && (j ? z.q[j - 1] : z.q[1]) > v) ? T(X(j) + (j ? -17 : 17), Y(v) + 9, val(v, o.escala === 'indice' ? null : m), j ? 'fim forte' : 'forte') : T(X(j) + (j ? 8 : -4), Y(v) + (Y(v) + 24 < q.y + q.a && j && z.q[j - 1] > v ? 24 : -13), val(v, o.escala === 'indice' ? null : m), j ? 'fim forte' : 'forte'))) : null); }));
  };
  if (o.separa) {
    const col = B.nar ? 2 : o.series.length > 4 ? 3 : 2, lin = Math.ceil(o.series.length / col), cw = (B.l + 34) / col, ch = (B.a + 26) / lin;
    return o.series.map((z, k) => um([z], { x: B.x - 34 + (k % col) * cw + 34, y: B.y + Math.floor(k / col) * ch + 18, l: cw - 46, a: ch - 60 }, tx(z.nome)));
  }
  const dir = o.series.length > 1 && o.rotulo !== 'legenda' ? Math.min(B.nar ? 84 : 118, Math.max(...o.series.map(z => tx(z.nome).length)) * 7.6 + 10) : 8, q = { x: B.x, y: B.y, l: B.l - dir, a: B.a };
  return [um(o.series, q), o.rotulo === 'legenda' ? legendaSvg({ itens: o.series, cor: 'varias' }, id, { ...B, y: B.y + 18 }) : null, o.corda && c.marca ? null : null];
}
// pedaços seguidos sem buraco
const trechos = q => q.reduce((r, v, j) => { if (v == null) r.push([]); else r.at(-1).push(j); return r; }, [[]]).filter(g => g.length > 1);
const caminho = (q, X, Y, liga) => { let d = '', sobe = true; q.forEach((v, k) => { if (v == null) { if (!liga) sobe = true; return; } d += `${sobe ? 'M' : 'L'}${X(k).toFixed(1)} ${Y(v).toFixed(1)}`; sobe = false; }); return d; };

// ---------- a folha inteira ----------
export function desenhar(c, o, extra = {}) {
  const W = extra.mini ? 260 : extra.nar ? 350 : papelW(), nar = W < 430, id = `pc${++serie}`, tit = o.titulo && c.titulos ? c.titulos.find(t => t.id === o.titulo)?.t : c.tituloFixo, lt = tit ? quebra(tx(tit), Math.floor((W - 28) / 10.5)) : [], m = c.medidas?.[o.medida || 'v'] || c.un, sub = o.escala === 'indice' ? L(`Índice: ${tx(o.x?.[0])} = 100`, `Index: ${tx(o.x?.[0])} = 100`) : m?.nome ? `${tx(m.nome)}${o.avisa && o.lo > 0 ? L(` · o eixo começa em ${num(o.lo, 1)}`, ` · the axis starts at ${num(o.lo, 1)}`) : ''}` : null;
  const ls = sub ? quebra(sub, Math.floor((W - 28) / (nar ? 6.7 : 6.1))) : [], lf = o.fonte && c.fonte ? quebra(`${L('Fonte', 'Source')}: ${tx(c.fonte)}`, Math.floor((W - 28) / (nar ? 6.9 : 6.1))) : [];
  const y0 = 14 + lt.length * 23 + (sub ? 4 + ls.length * 16 : 0) + (o.forma === 'dispersao' && o.grupos ? 30 : 0) + 14, H = (c.alt || (nar ? 350 : 390)) + (nar && o.separa ? 150 : 0) + Math.max(0, lf.length - 1) * 15 + Math.max(0, ls.length - 1) * 16, pe = (lf.length ? 7 + lf.length * 15 : 0) + (o.rotulo === 'legenda' ? (nar ? 44 : 24) : 0) + 34 + (o.forma === 'dispersao' ? 14 : 0), mg = o.hi >= 10000 ? 18 : o.hi >= 1000 ? 10 : 0, B = { x: 50 + mg, y: y0, l: W - 72 - mg, a: H - y0 - pe, nar };
  if (o.forma === 'tabela') return folha(tabelaDe(c, o, tit));
  const cores = o.forma === 'pizza' || o.arcoiris || o.cor === 'varias' ? PALETA : ['azul', 'cinza', ...new Set((c.itens || []).map(i => i.cor).filter(x => x && x !== 'azul' && x !== 'cinza'))];
  const corpo = o.series ? linhasTempo(c, o, id, B, m) : (FORMAS[o.forma] || FORMAS.barras)(c, o, id, B, m);
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: `peca peca-${o.series ? 'linha' : o.forma}`, role: 'img', 'aria-label': descrever(c, o, m) }, defs(id, cores),
    o.enfeite ? s('g', { class: 'enfeite' }, [[W - 40, 40, 20], [W - 84, 30, 13], [26, H - 40, 15], [W - 30, H - 70, 16]].map(([x, y, r], k) => obj(k % 2 ? 'meia' : 'laranja', x, y, r)), fio(`M8 8H${W - 8}V${H - 8}H8Z`, '#4f8a55', 6)) : null,
    lt.map((l, k) => T(nar ? 12 : 16, 30 + k * 23, l, 'titulo')), ls.map((l, k) => T(nar ? 12 : 16, 27 + lt.length * 23 + k * 16, l, 'mini')), corpo, o.forma === 'botoes' && valeDe(c, o) > 1 ? T(W - 14, 30 + lt.length * 23 - 3, umBotao(valeDe(c, o)), 'mini fim') : null, lf.map((l, k) => T(nar ? 12 : 16, H - 9 - (lf.length - 1 - k) * 15, l, 'mini')));
  return folha(svg);
}
// três rascunhos lado a lado: a mesma pergunta em três formas (o.r1, o.r2, o.r3)
export function desenharTres(c, calcula, v) {
  return h('div', { class: 'tres-ras' }, [v.r1, v.r2, v.r3].map((f, k) => { const q = { ...v, forma: f, titulo: null, fonte: false, destaque: 'nenhum' }, cc = { ...c, tituloFixo: null, alt: innerWidth > 860 ? 340 : 300, medidas: null, un: { ...(c.medidas?.[v.medida || 'v'] || c.un), nome: null } }; return h('figure', {}, desenhar(cc, calcula(cc, q), { nar: true, mini: innerWidth > 860 }), h('figcaption', {}, `${k + 1}`)); }));
}
const folha = x => h('div', { class: 'folha' }, x);
export function tabelaDe(c, o, tit) {
  if (o.series) return h('table', { class: 'tab-papel' }, tit ? h('caption', {}, tx(tit)) : null, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, tx(c.colItem) || h('span', { class: 'visualmente-oculto' }, L('Eixo', 'Axis'))), o.series.map(z => h('th', { scope: 'col' }, tx(z.nome))))), h('tbody', {}, o.x.map((t, k) => h('tr', {}, h('th', { scope: 'row' }, tx(t)), o.series.map(z => h('td', {}, num(z.q[k], 1)))))));
  const ms = o.forma === 'dispersao' ? [['x', { nome: c.eixoX }], [o.medida || 'v', c.medidas?.[o.medida] || c.un]] : [[o.medida || 'v', c.medidas?.[o.medida || 'v'] || c.un], ...(c.itens.some(i => i.v2 != null) ? [['v2', { ...(c.medidas?.[o.medida || 'v'] || c.un), nome: c.depois }]] : [])];
  const dois = ms.length > 1 && o.forma !== 'dispersao' && c.antes, par = dois ? tx(ms[0][1]?.nome) : ''; if (dois) ms[0][1] = { ...ms[0][1], nome: c.antes }; // antes e depois: os dois anos no cabeçalho, a medida na legenda
  return h('table', { class: 'tab-papel' }, tit || par ? h('caption', {}, tit ? tx(tit) : null, par ? h('small', {}, par) : null) : null, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, tx(c.colItem) || L('Item', 'Item')), ms.map(([, m]) => h('th', { scope: 'col' }, tx(m?.nome) || L('Valor', 'Value'))))), h('tbody', {}, o.itens.map(i => h('tr', {}, h('th', { scope: 'row' }, tx(i.nome) || String(i.k + 1)), ms.map(([k, m]) => h('td', {}, i[k] == null ? L('sem dado', 'no data') : val(i[k], m)))))));
}
export function descrever(c, o, m) {
  const f = { barras: L('Barras', 'Bars'), botoes: L('Pilhas de botões', 'Stacks of buttons'), deitadas: L('Barras deitadas', 'Horizontal bars'), pontos: L('Pontos numa régua', 'Dots on a ruler'), laranjas: L('Laranjas de tamanhos diferentes', 'Oranges of different sizes'), pizza: 'Pizza', rosa: L('Rosa de setores', 'Rose of sectors'), quadradinhos: L('Cem botões', 'One hundred buttons'), tijolos: L('Mapa de quadrados', 'Tile map'), inclinacao: L('Antes e depois ligados por barbante', 'Before and after joined by string'), dispersao: L('Nuvem de botões', 'Cloud of buttons') }[o.forma] || L('Linha de barbante', 'String line');
  if (o.series) return `${f}. ${o.series.slice(0, 6).map(z => `${tx(z.nome)}: ${L('de', 'from')} ${num(z.q[0], 1)} ${L('a', 'to')} ${num(z.q.at(-1), 1)}`).join('; ')}. ${L('Eixo de', 'Axis from')} ${num(o.lo, 1)} ${L('a', 'to')} ${num(o.hi, 1)}.`;
  if (o.forma === 'dispersao') return `${f}: ${o.itens.length} ${L('pontos. Os valores estão na tabela abaixo.', 'points. The values are in the table below.')}`;
  return `${f}. ${o.itens.map(i => `${tx(i.nome)}: ${val(i.val, m)}`).join('; ')}.${['barras', 'botoes', 'deitadas', 'pontos'].includes(o.forma) ? ` ${L('Eixo começa em', 'Axis starts at')} ${num(o.lo, 1)}.` : ''}`;
}

// ---------- montar com as mãos ----------
export function desenharMontar(c, o, pega) {
  const W = papelW(), nar = W < 430, id = `pc${++serie}`, modo = c.modo || 'pilha', H = modo === 'quipu' ? (nar ? 380 : 405) : nar ? 350 : 380, n = o.itens.length, B = { x: 48, y: 64, l: W - 64, a: H - 110 }, vao = B.l / n, topo = c.topo, Y = v => B.y + B.a - v / topo * B.a, m = c.un;
  const X = k => B.x + vao * (k + .5); let g;
  if (modo === 'area') {
    const R = Math.min(vao / 2 - 3, B.a / 2 - 14), mx = Math.max(...c.itens.map(i => i.fixo || 0), ...(c.campos || []).map(k => k.max || 0));
    g = o.itens.map((i, k) => s('g', { class: i.fixo ? 'fixo' : 'pega', 'data-k': k }, obj('laranja', X(k) - 16, B.y + B.a / 2, Math.max(2, R * i.n / mx)), T(X(k) - 16, H - 28, tx(i.nome), 'meio'), T(X(k) - 16, H - 11, `${L('dado', 'data')}: ${val(i.v, m)}`, 'meio forte')));
  } else if (modo === 'quipu') { // cada fio pendurado é um número; cada altura é uma casa (centena, dezena, unidade)
    const cs = [...new Set(o.itens.map(i => i.corda))], xs = Object.fromEntries(cs.map((q, k) => [q, 78 + (W - 96) * (k + .5) / cs.length])), casa = ['c', 'd', 'u'], y0 = 78, yc = k => y0 + 34 + k * (nar ? 78 : 88), CR = ['#b8893f', '#2a58c8', '#a8402f'];
    const no = (x, y, cor, l = 9) => s('g', {}, s('ellipse', { cx: x + 1.5, cy: y + 4, rx: l + 1, ry: 6.6, fill: '#3a2510', 'fill-opacity': .3 }), s('ellipse', { cx: x, cy: y, rx: l, ry: 6.2, fill: cor, stroke: escuro(cor, .55), 'stroke-width': 1.2 }), s('path', { d: `M${x - l * .55} ${y + 2.6}L${x - l * .1} ${y - 3.4}M${x + l * .1} ${y + 3.2}L${x + l * .55} ${y - 2.8}`, stroke: escuro(cor, .6), 'stroke-width': 1.3, fill: 'none' }));
    g = [casa.map((q, k) => [s('line', { x1: 14, x2: W - 14, y1: yc(k) - 16, y2: yc(k) - 16, class: 'grade' }), T(14, yc(k) + 2, [L('centenas', 'hundreds'), L('dezenas', 'tens'), L('unidades', 'units')][k], 'mini')]), fio(`M20 ${y0}Q${W / 2} ${y0 - 8} ${W - 16} ${y0}`, '#8a5a2c', 9),
      cs.map((q, j) => { const x = xs[q], cor = CR[j % 3], it = o.itens.filter(i => i.corda === q); return s('g', {}, fio(`M${x} ${y0 - 2}Q${x + 5} ${yc(1)} ${x} ${yc(2) + 62}`, cor, 7), it.map(i => { const k = casa.indexOf(i.casa); return Array.from({ length: i.n }, (_, z) => no(x + 2.5 * Math.sin((yc(k) + z * 7) / 60), yc(k) - 8 + z * (nar ? 8 : 9), cor, i.casa === 'u' && i.n > 1 ? 12 : 15)); }), T(x, yc(2) + 84, tx(c.nomesC[q]), 'meio'), T(x, yc(2) + 102, `${L('dado', 'data')}: ${num(c.valC[q])}`, 'meio forte')); })];
  } else {
    const passo = (c.vale || 1) * Math.ceil(topo / (c.vale || 1) / 6), mm = modo === 'pilha' && c.vale > 1 ? Array.from({ length: Math.floor(topo / passo) + 1 }, (_, k) => k * passo) : marcas(0, topo, 5).lista, pas = B.a * (c.vale || 1) / topo, r = Math.min(vao * .36, pas / 2 * .98, 19);
    g = [mm.map(v => [s('line', { x1: B.x, x2: B.x + B.l, y1: Y(v), y2: Y(v), class: v ? 'grade' : 'base' }), T(B.x - 8, Y(v) + 4, num(v, 1), 'fim')]),
      modo === 'altura' ? [fio(`M${o.itens.map((i, k) => `${X(k)} ${Y(i.mostra)}`).join('L')}`, '#b8372a', 5), o.itens.map((i, k) => obj('tampinha', X(k), Y(i.mostra), 12))] : o.itens.map((i, k) => Array.from({ length: Math.max(0, Math.round(i.n)) }, (_, j) => obj(`botao-${i.cor || PALETA[k % 6]}`, X(k) + ((j * 7) % 3 - 1) * .6, B.y + B.a - pas * (j + .5), r))),
      o.itens.map((i, k) => [T(X(k), B.y + B.a + 18, tx(i.nome), 'meio'), T(X(k), B.y + B.a + 35, val(i.v, m), 'meio forte')]), o.itens.map((i, k) => s('rect', { x: X(k) - vao / 2 + 2, y: B.y - 10, width: vao - 4, height: B.a + 10, class: 'pega', 'data-k': k }))];
  }
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'peca peca-montar', role: 'img', 'aria-label': `${L('Montagem na mesa', 'Arrangement on the table')}. ${o.itens.map(i => `${tx(i.nome)}: ${L('mostra', 'shows')} ${num(i.mostra, 1)}, ${L('o dado é', 'the data is')} ${num(i.v, 1)}`).join('; ')}.` }, defs(id, []), T(nar ? 12 : 16, 28, tx(c.tituloFixo), cabeT(c, W)), modo === 'pilha' ? T(W - 12, 47, `${umBotao(c.vale || 1)}. ${L('Embaixo, o dado', 'Below, the data')}`, 'mini fim') : null, g);
  if (pega && modo !== 'quipu') { // arrastar é um atalho: os campos com − e + fazem o mesmo
    let k = null; const mover = e => { if (k == null) return; const q = (svg.isConnected ? svg : pega.vivo()).getBoundingClientRect(), y = (e.clientY - q.top) / q.height * H, x = (e.clientX - q.left) / q.width * W, i = o.itens[k]; if (i.fixo) return; pega(i.id, (modo === 'area' ? Math.hypot(x - X(k) + 16, y - B.y - B.a / 2) / Math.min(vao / 2 - 3, B.a / 2 - 14) * Math.max(...c.itens.map(z => z.fixo || 0), ...c.campos.map(z => z.max || 0)) : (B.y + B.a - y) / B.a * topo / (c.vale || 1))); };
    svg.addEventListener('pointerdown', e => { const a = e.target.closest('.pega'); if (!a) return; k = +a.dataset.k; e.preventDefault(); pega.comeco(mover, () => { k = null; }); mover(e); });
  }
  return folha(svg);
}

// ---------- medir o olho ----------
export function desenharOlho(c, o) {
  const NOME = { posicao: L('Posição', 'Position'), comprimento: L('Comprimento', 'Length'), angulo: L('Ângulo', 'Angle'), area: L('Área', 'Area'), cor: L('Intensidade da cor', 'Colour intensity') };
  return h('div', { class: 'provas-olho' }, o.provas.map((p, i) => { const id = `ol${++serie}`, f = p.b / 100; let g;
    if (p.modo === 'posicao') g = [s('line', { x1: 30, x2: 30, y1: 14, y2: 126, class: 'base' }), [0, 25, 50, 75, 100].map(v => s('line', { x1: 24, x2: 170, y1: 126 - v * 1.05, y2: 126 - v * 1.05, class: 'grade' })), obj('botao-azul', 70, 126 - 105, 9), obj('botao-vermelho', 130, 126 - 105 * f, 9)];
    else if (p.modo === 'comprimento') g = [tira(id, 'azul', 44, 14, 30, 110), tira(id, 'vermelho', 110, 34, 30, 110 * f)];
    else if (p.modo === 'angulo') g = [setor(id, 'azul', 52, 74, 42, -1.2, -1.2 + 1.9), setor(id, 'vermelho', 138, 74, 42, .5, .5 + 1.9 * f)];
    else if (p.modo === 'area') g = [obj('laranja', 54, 72, 44), obj('laranja', 142, 78, 44 * Math.sqrt(f))];
    else g = [retalho(id, '#1d3f96', 26, 34, 62, 78), retalho(id, mistura('#f7f0e0', '#1d3f96', f), 110, 34, 62, 78)];
    return h('figure', { class: 'prova-olho' }, h('figcaption', { class: 'prova-tit' }, `${'ABCDE'[i]}. ${NOME[p.modo]}`), s('svg', { viewBox: '0 0 196 150', role: 'img', 'aria-label': L(`Prova ${'ABCDE'[i]}: dois objetos comparados por ${NOME[p.modo].toLowerCase()}. ${p.dica?.pt || ''}`, `Test ${'ABCDE'[i]}: two objects compared by ${NOME[p.modo].toLowerCase()}. ${p.dica?.en || ''}`) }, defs(id, ['azul', 'vermelho', 'cinza']), g), h('p', { class: 'prova-res' }, c.leitura ? o.revelar ? h('b', {}, L(`Era ${p.b}%.`, `It was ${p.b}%.`)) : L('Quanto o segundo vale do primeiro?', 'How much of the first is the second?') : o.revelar ? [L(`Era ${p.b}%. `, `It was ${p.b}%. `), h('b', {}, p.erro === 0 ? L('Na mosca', 'Spot on') : L(`Errou por ${p.erro}`, `Off by ${p.erro}`))] : p.est ? L(`Seu palpite: ${p.est}%`, `Your guess: ${p.est}%`) : L('Sem palpite ainda', 'No guess yet')));
  }));
}
const mistura = (a, b, f) => '#' + [1, 3, 5].map(k => Math.round(parseInt(a.slice(k, k + 2), 16) * (1 - f) + parseInt(b.slice(k, k + 2), 16) * f).toString(16).padStart(2, '0')).join('');

// ---------- régua, com média e mediana ----------
export function desenharRegua(c, o) {
  const W = papelW(), nar = W < 430, H = nar ? 284 : 290, x0 = 24, l = W - 48, hi = Math.max(c.hi, ...o.itens.map(i => i.v)), esc = marcas(0, hi, nar ? 4 : 6).lista, mx = Math.max(hi, esc.at(-1)), X = v => x0 + v / mx * l, y = 194, R = Math.min(13, 62 / Math.sqrt(o.itens.length)), pilha = {};
  const pts = [...o.itens].sort((a, b) => a.v - b.v).map(i => { const k = Math.round(X(i.v) / (R * 1.7)); pilha[k] = (pilha[k] || 0) + 1; return obj(`botao-${i.cor || 'cinza'}`, X(i.v), y - R - 3 - (pilha[k] - 1) * R * 1.95, R); });
  return folha(s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'peca peca-regua', role: 'img', 'aria-label': `${L('Valores na régua', 'Values on the ruler')}: ${o.itens.map(i => num(i.v, 1)).join(', ')}. ${L('Média', 'Mean')} ${num(o.media, 1)}; ${L('mediana', 'median')} ${num(o.mediana, 1)}.` },
    T(nar ? 12 : 16, 28, tx(c.tituloFixo), cabeT(c, W)), s('rect', { x: x0 - 12, y, width: l + 24, height: 34, rx: 3, class: 'madeira' }), esc.map(v => [s('line', { x1: X(v), x2: X(v), y1: y, y2: y + 13, class: 'base' }), T(X(v), y + 28, num(v, 1), 'meio')]), s('line', { x1: X(o.mediana), x2: X(o.mediana), y1: 62, y2: y, class: 'mediana' }), pts,
    s('path', { d: `M${X(o.media)} ${y + 38}l-10 18h20z`, fill: COR.vermelho }), T(Math.min(W - 60, Math.max(52, X(o.media))), y + 74, `${L('média', 'mean')} ${num(o.media, 1)}`, `forte ${'meio'}`, { fill: FORTE.vermelho }), T(Math.min(W - 70, Math.max(64, X(o.mediana))), 56, `${L('mediana', 'median')} ${num(o.mediana, 1)}`, 'meio forte', { fill: FORTE.azul })));
}

// ---------- os mesmos dados em caixas ----------
export function desenharCaixas(c, o) {
  const W = papelW(), nar = W < 430, H = nar ? 346 : 376, x0 = 20, l = W - 40, ini = o.caixas[0].a, fim = o.caixas.at(-1).b, X = v => x0 + (v - ini) / (fim - ini) * l, y = H - 74, r = Math.min(9.5, (y - 64) / Math.max(1, o.maxq) / 2, l / o.nCaixas / 2 - 1);
  const cols = k => Math.max(1, Math.floor((X(k.b) - X(k.a) - 4) / (r * 2.05)));
  const alt = Math.max(...o.caixas.map(k => Math.ceil(k.q.length / 1))), q = Math.min((y - 62) / Math.max(1, alt), 26);
  return folha(s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'peca peca-caixas', role: 'img', 'aria-label': `${tx(c.tituloFixo)}. ${o.caixas.map(k => `${num(k.a)} ${L('a', 'to')} ${num(k.b)}: ${k.q.length}`).join('; ')}.` }, defs(`cx${++serie}`, ['azul']), T(nar ? 12 : 16, 28, tx(c.tituloFixo), cabeT(c, W)),
    o.caixas.map((k, i) => { const w = X(k.b) - X(k.a), a = k.q.length * q; return s('g', {}, k.q.length ? tira(`cx${serie}`, 'azul', X(k.a) + 1.5, y - a, w - 3, a) : null, k.q.length ? T(X(k.a) + w / 2, y - a - 6, String(k.q.length), 'meio forte') : null, i % Math.ceil(o.nCaixas / (nar ? 6 : 10)) === 0 ? T(X(k.a), y + 18, num(k.a), 'meio') : null); }), T(X(fim), y + 18, num(fim), 'meio'), s('line', { x1: x0, x2: x0 + l, y1: y, y2: y, class: 'base' }), T(W - 16, H - 34, tx(c.eixoX), 'fim mini'), c.fonte ? T(nar ? 12 : 16, H - 7, `${L('Fonte', 'Source')}: ${tx(c.fonte)}`, 'mini') : null));
}

// ---------- o mapa dos casos ----------
export function desenharMapa(c, o) {
  const W = 400, alt = c.alt || 330, miudo = papelW() > 430 ? 'miudo' : '', lf = c.fonte ? quebra(`${L('Fonte', 'Source')}: ${tx(c.fonte)}`, miudo ? 74 : 54) : [], H = alt + (miudo ? 36 : 62) + lf.length * 15, raio = n => 3.3 * Math.sqrt(n), ver = o.mostra === 'pontos', doPoco = p => o.casos.filter(k => k.perto === p.id).reduce((a, k) => a + k.n, 0);
  return folha(s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'peca peca-mapa', role: 'img', 'aria-label': `${tx(c.tituloFixo)}. ${ver ? `${L(`${o.total} mortes marcadas. Mais perto de cada poço:`, `${o.total} deaths marked. Nearest to each pump:`)} ${c.pocos.map(p => `${p.id}, ${doPoco(p)}`).join('; ')}.` : L('Só as ruas e os poços.', 'Only the streets and the pumps.')}` }, defs(`mp${++serie}`, []),
    s('path', { d: c.ruas.join(''), class: 'rua' }), (c.nomes || []).map(n => T(n.x, n.y, tx(n.t), 'meio mini rua-nome', n.g ? { transform: `rotate(${n.g} ${n.x} ${n.y})` } : {})),
    ver && o.liga ? s('path', { class: 'ligacao', d: o.casos.filter(k => k.perto === o.poco).map(k => { const p = c.pocos.find(q => q.id === o.poco); return `M${k.x} ${k.y}L${p.x} ${p.y}`; }).join('') }) : null,
    ver ? o.casos.map(k => obj(`botao-${k.perto === o.poco ? 'vermelho' : 'marrom'}`, k.x, k.y, raio(k.n))) : null,
    c.pocos.map(p => s('g', {}, obj('tampinha', p.x, p.y, p.id === o.poco ? 15 : 12), T(p.x, p.y + 5, p.id, 'meio forte claro'))), s('rect', { x: 0, y: 0, width: W, height: 36, fill: '#fffdf6' }), T(12, 25, tx(c.tituloFixo), `titulo ${miudo}`),
    s('rect', { x: 0, y: alt, width: W, height: H - alt, fill: '#fffdf6' }), obj('tampinha', 22, alt + 18, 8), T(36, alt + 23, L('poço', 'pump'), 'mini'), ver ? (miudo ? [[1, 96, 0], [5, 184, 0], [10, 290, 0]] : [[1, 130, 0], [5, 22, 23], [10, 130, 23]]).map(([n, x, dy]) => [obj('botao-marrom', x, alt + 18 + dy, raio(n)), T(x + raio(n) + 8, alt + 23 + dy, `${n} ${n > 1 ? L('mortes', 'deaths') : L('morte', 'death')}`, 'mini')]) : null, lf.map((l, k) => T(12, H - 9 - (lf.length - 1 - k) * 15, l, `mini ${miudo}`))));
}
export { val, FORTE };

// ---------- guardar a peça como imagem ----------
const ESTILO = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-opacity', 'fill-opacity', 'opacity', 'font', 'text-anchor', 'stroke-linecap'];
export async function baixarImagem(svg, nome) {
  const c = svg.cloneNode(true), a = [...svg.querySelectorAll('*')], b = [...c.querySelectorAll('*')], [, , W, H] = svg.getAttribute('viewBox').split(' ').map(Number), cache = {};
  a.forEach((e, k) => { if (!/^(text|path|rect|line)$/.test(e.tagName)) return; const q = getComputedStyle(e); for (const p of ESTILO) { const v = q.getPropertyValue(p); if (v && !b[k].hasAttribute(p)) b[k].setAttribute(p, p === 'font' ? '' : v); } if (e.tagName === 'text') { b[k].removeAttribute('font'); b[k].setAttribute('font-size', q.fontSize); b[k].setAttribute('font-weight', q.fontWeight); b[k].setAttribute('font-family', e.classList.contains('titulo') ? 'Georgia, serif' : 'Arial, sans-serif'); } });
  await Promise.all([...c.querySelectorAll('image')].map(async i => { const u = i.getAttribute('href'); cache[u] ??= fetch(u).then(r => r.blob()).then(x => new Promise((ok, nao) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = nao; f.readAsDataURL(x); })); i.setAttribute('href', await cache[u]); }));
  c.setAttribute('width', W); c.setAttribute('height', H); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const img = new Image(); img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(c))}`; await img.decode();
  const t = document.createElement('canvas'); t.width = W * 2; t.height = H * 2; const g = t.getContext('2d'); g.fillStyle = '#fffdf6'; g.fillRect(0, 0, t.width, t.height); g.drawImage(img, 0, 0, t.width, t.height);
  const l = document.createElement('a'); l.href = t.toDataURL('image/png'); l.download = nome; document.body.append(l); l.click(); l.remove();
}
