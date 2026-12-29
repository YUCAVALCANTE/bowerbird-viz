// Bowerbird.viz: os modelos da mesa, em funções puras (sem tela), para o jogo e para os testes.
//   peca     uma visualização inteira: forma, medida, eixo, recorte, ordem, destaque, título, fonte, incerteza
//   montar   pôr objetos à mão até a peça dizer o mesmo que o dado (pilhas, contas no barbante, laranjas)
//   olho     medir o próprio olho: estimar proporções em posição, comprimento, ângulo, área e cor
//   regua    valores numa régua, com a média e a mediana
//   caixas   agrupar os mesmos dados em faixas mais largas ou mais estreitas
//   mapa     casos marcados no mapa e o poço mais perto de cada um
export const arred = (x, c = 2) => { const k = 10 ** c; return Math.round((x + Number.EPSILON) * k) / k; };
export const inicial = c => ({ ...(c.base || {}), ...Object.fromEntries((c.campos || []).map(k => [k.id, k.ini])) });
export function cumpre([k, op, v], o) {
  const x = o[k];
  if (op === '==') return x === v;
  if (op === '!=') return x !== v;
  if (op === 'in') return v.includes(x);
  if (op === 'nin') return !v.includes(x);
  if (x == null || Number.isNaN(x)) return false;
  return op === '<=' ? x <= v + 1e-9 : op === '>=' ? x >= v - 1e-9 : op === '<' ? x < v : op === '>' ? x > v : false;
}
export const soma = a => a.reduce((x, y) => x + y, 0);
export const media = a => soma(a) / a.length;
export function mediana(a) { const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; }
// marcas redondas para o eixo, de lo a hi
export function marcas(lo, hi, n = 5) {
  const bruto = (hi - lo) / n, p = 10 ** Math.floor(Math.log10(bruto || 1)), f = bruto / p, passo = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p, r = [];
  for (let x = Math.ceil(lo / passo - 1e-9) * passo; x <= hi + passo * 1e-6; x += passo) r.push(arred(x, 6));
  return { passo, lista: r };
}
// a marca redonda logo abaixo do menor valor, quando o eixo não começa no zero
const chao = (mi, ma) => { const { passo } = marcas(mi, ma, 5); return arred(Math.floor((mi - (ma - mi) * .04) / passo + 1e-9) * passo, 6); };
const teto = m => { const { passo } = marcas(0, m || 1, 5); return arred(Math.ceil(m / passo - 1e-9) * passo, 6); };
// lista de linhas -> a primeira regra cumprida diz o que o visitante leu
export const leitura = (c, o) => (c.leituras || []).find(l => (l.se || []).every(r => cumpre(r, o))) || null;

function peca(c, v) {
  if (v.forma === 'linha' && c.itens && !c.series) { // os mesmos itens ligados por barbante, na ordem em que vieram
    const M = v.medida || 'v', o = peca({ ...c, series: [{ id: 's', nome: c.un?.nome, v: c.itens.map(i => i[M]) }], x: c.itens.map(i => i.nome) }, { ...v, medida: null });
    return { ...o, itens: c.itens.map((i, k) => ({ ...i, val: i[M], k })) };
  }
  const o = { ...v }, forma = v.forma, serie = !!c.series; o.ligaFalta = v.falta === 'liga';
  if (serie) {
    const de = +(v.de ?? 0), ate = +(v.ate ?? c.x.length - 1);
    o.de = de; o.ate = ate; o.x = c.x.slice(de, ate + 1); o.nPontos = o.x.length;
    o.series = c.series.filter(s => !v.medida || !s.medida || s.medida === v.medida).map(s => {
      let q = s.v.slice(); if (v.falta === 'zero') q = q.map(y => y ?? 0); if (v.acumula) q = q.map((_, i) => soma(s.v.slice(0, i + 1).filter(y => y != null)));
      q = q.slice(de, ate + 1); const base = q.find(y => y != null); if (v.escala === 'indice') q = q.map(y => (y == null ? null : y / base * 100));
      return { ...s, q };
    });
    const tudo = o.series.flatMap(s => s.q.map((y, j) => (y != null && v.incerteza === 'leque' && s.e ? y + (s.e[de + j] || 0) : y))).filter(y => y != null), mi = Math.min(...tudo), ma = Math.max(...tudo), p1 = o.series[0].q.filter(y => y != null);
    o.lo = v.escala === 'log' ? 10 ** Math.floor(Math.log10(mi)) : v.min != null ? +v.min : v.zero === false ? chao(mi, ma) : 0;
    if (o.lo > mi) o.lo = chao(mi, ma);
    o.hi = v.escala === 'log' ? 10 ** Math.ceil(Math.log10(ma)) : c.max && !v.escala && !v.acumula ? c.max : o.lo + teto((ma - o.lo) * 1.04);
    if (v.r1) { const r = [v.r1, v.r2, v.r3]; o.distintos = new Set(r).size; o.serve = new Set(r.filter(f => c.servem.includes(f))).size; }
    o.minimo = o.lo; o.varia = arred((p1.at(-1) / p1[0] - 1) * 100, 1);
    o.desenho = arred((p1.at(-1) - p1[0]) / (o.hi - o.lo) * 100, 1); // quanto da altura do papel a subida ocupa
    return o;
  }
  const M = v.medida || 'v', itens = c.itens.filter(i => !i.so || i.so === v.recorte).map((i, k) => ({ ...i, val: i[M] ?? (v.falta === 'zero' ? 0 : i[M]), k }));
  if (v.ordem === 'valor') itens.sort((a, b) => (b.val ?? -1e9) - (a.val ?? -1e9));
  o.itens = itens; const vs = itens.map(i => i.val).filter(x => x != null), topo = Math.max(...itens.map(i => (i.val ?? 0) + (v.incerteza && v.incerteza !== 'nada' ? i.e ?? 0 : 0)), forma === 'inclinacao' ? Math.max(...itens.map(i => i.v2 ?? 0)) : 0);
  o.lo = v.zero === false ? c.corte ?? 0 : +(v.min ?? 0); o.hi = c.max ?? o.lo + teto((topo - o.lo) * 1.02); o.minimo = o.lo; o.total = soma(vs);
  // o que os números dizem e o que o desenho mostra, para o par que a pergunta compara
  const [ia, ib] = c.comparar || [itens[0]?.id, itens[1]?.id], a = c.itens.find(i => i.id === ia)?.[M], b = c.itens.find(i => i.id === ib)?.[M];
  if (a && b) {
    o.real = a / b; const area = ['laranjas', 'rosa'].includes(forma);
    o.vista = forma === 'barras' ? (a - o.lo) / (b - o.lo) : area && v.raio === 'raio' ? (a / b) ** 2 : a / b;
    o.mentira = Math.abs(o.real - 1) < 1e-9 ? 1 : arred((o.vista - 1) / (o.real - 1), 2); o.real = arred(o.real); o.vista = arred(o.vista);
  }
  o.maior = itens.reduce((x, i) => ((i.val ?? -1e9) > (x?.val ?? -1e9) ? i : x), null)?.id;
  if (v.r1) { const r = [v.r1, v.r2, v.r3]; o.distintos = new Set(r).size; o.serve = new Set(r.filter(f => c.servem.includes(f))).size; }
  // elementos que não trazem dado novo (para a faxina)
  o.sobra = ['enfeite', 'grade', 'moldura', 'arcoiris'].filter(k => v[k]).length + (v.rotulo === 'legenda' ? 1 : 0);
  return o;
}

function montar(c, v) {
  const o = { ...v }, modo = c.modo || 'pilha'; let pior = 0, certos = 0;
  o.itens = c.itens.map(i => {
    const n = v[`n_${i.id}`] ?? i.fixo ?? 0, ref = c.itens.find(x => x.fixo);
    const mostra = modo === 'area' ? ref.v * (n / ref.fixo) ** 2 : n * (c.vale || 1), erro = Math.abs(mostra - i.v) / (c.maxv || Math.max(...c.itens.map(x => x.v)));
    pior = Math.max(pior, erro); if (Math.abs(mostra - i.v) <= (c.folga ?? .5) + 1e-9) certos++;
    return { ...i, n, mostra };
  });
  o.erro = arred(pior * 100, 1); o.certos = certos; o.faltam = c.itens.length - certos;
  return o;
}

function olho(c, v) {
  const o = { ...v }, ps = c.provas.map((p, i) => ({ ...p, est: v[`e_${i}`] || 0, erro: Math.abs((v[`e_${i}`] || 0) - p.b) }));
  o.provas = ps; o.feitas = ps.filter(p => p.est > 0).length; o.revelar = !!v.revelar && o.feitas === ps.length;
  o.pior = o.revelar ? ps.reduce((x, p) => (p.erro > x.erro ? p : x)).modo : null; o.melhor = o.revelar ? ps.reduce((x, p) => (p.erro < x.erro ? p : x)).modo : null;
  return o;
}

function regua(c, v) {
  const o = { ...v }, itens = c.itens.map(i => ({ ...i, v: v[`x_${i.id}`] ?? i.v })).filter(i => v[`t_${i.id}`] !== false);
  const q = itens.map(i => i.v); o.itens = itens; o.n = q.length; o.media = arred(media(q), 2); o.mediana = arred(mediana(q), 2); o.dif = arred(Math.abs(o.media - o.mediana), 2);
  o.abaixo = q.filter(x => x < o.media).length; return o;
}

function caixas(c, v) {
  const o = { ...v }, L = +v.largura, ini = +(v.inicio ?? c.lo ?? 0), n = Math.ceil((c.hi - ini) / L - 1e-9);
  o.caixas = Array.from({ length: n }, (_, k) => ({ a: ini + k * L, b: ini + (k + 1) * L, q: c.dados.filter(x => x >= ini + k * L && x < ini + (k + 1) * L) }));
  o.nCaixas = n; o.media = arred(media(c.dados), 1); o.mediana = mediana(c.dados); o.maxq = Math.max(...o.caixas.map(k => k.q.length)); o.unitarias = o.caixas.filter(k => k.q.length <= 1).length;
  const h = o.caixas.map(k => k.q.length), limpo = h.filter((x, i) => i === 0 || x !== h[i - 1]), alto = o.maxq * .5; o.picos = limpo.filter((x, i) => x >= alto && x > (limpo[i - 1] ?? -1) && x > (limpo[i + 1] ?? -1)).length;
  return o;
}

function mapa(c, v) {
  const o = { ...v }, d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  o.casos = c.casos.map(k => { let m = c.pocos[0]; c.pocos.forEach(p => { if (d(k, p) < d(k, m)) m = p; }); return { ...k, perto: m.id }; });
  o.total = soma(o.casos.map(k => k.n)); o.doPoco = soma(o.casos.filter(k => k.perto === v.poco).map(k => k.n)); o.parte = Math.round(o.doPoco / o.total * 100);
  o.lider = c.pocos.map(p => [p.id, soma(o.casos.filter(k => k.perto === p.id).map(k => k.n))]).sort((a, b) => b[1] - a[1])[0][0];
  return o;
}
export const MODELOS = { peca, montar, olho, regua, caixas, mapa };
