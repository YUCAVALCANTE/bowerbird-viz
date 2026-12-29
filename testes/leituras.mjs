// Confere a mesa sem abrir o navegador: a solução de cada peça cumpre todas as metas, a mesa parada nunca vem pronta,
// o bilhete da solução é bom, toda leitura pode aparecer e as contas do modelo batem com valores feitos à mão.
import { readFileSync } from 'node:fs';
import { MODELOS, cumpre, inicial, leitura, media, mediana, marcas } from '../js/jogo/leituras.js';
const C = JSON.parse(readFileSync(new URL('../conteudo/jogo.json', import.meta.url)));
let ok = 0; const falhas = [], diz = (c, t) => (c ? ok++ : falhas.push(t));
const labs = [];
for (const [id, m] of Object.entries(C.missoes)) [...m.etapas, m.transf].forEach((e, k) => { if (e.tipo === 'lab') labs.push([`${id}.${k + 1}`, e]); });
for (const t of C.projeto.temas) t.decisoes.forEach((d, k) => { if (d.lab?.tipo === 'lab') labs.push([`${t.id}.${k + 1}`, d.lab]); });
for (const [id, e] of labs) {
  const c = { ...e.cenario, modelo: e.modelo }, M = MODELOS[e.modelo], ini = inicial(c), sol = { ...ini, ...e.solucao }, o = M(c, sol);
  e.metas.forEach(m => diz(cumpre(m.c, o), `${id}: a solução não cumpre ${m.t.pt} (${m.c[0]} = ${o[m.c[0]]})`));
  diz(e.metas.some(m => !cumpre(m.c, M(c, ini))), `${id}: a mesa já vem pronta`);
  if (c.leituras) {
    diz(leitura(c, o)?.bom, `${id}: a solução tem bilhete ruim: ${leitura(c, o)?.t.pt}`);
    // passa por todas as combinações de campos fechados: cada bilhete tem que aparecer, e o bom só com tudo certo
    let combos = [ini]; for (const k of c.campos) { const vs = k.tipo === 'liga' ? [false, true] : k.tipo === 'opc' ? k.ops.map(x => x[0]) : null; if (vs && combos.length * vs.length <= 3000) combos = combos.flatMap(b => vs.map(x => ({ ...b, [k.id]: x }))); }
    const vistos = new Set();
    for (const b of combos.concat([sol])) { const s = M(c, b), l = leitura(c, s); if (!l) continue; vistos.add(l); if (l.bom && !e.metas.every(m => cumpre(m.c, s))) { falhas.push(`${id}: bilhete bom com meta faltando ${JSON.stringify(b)} (${e.metas.filter(m => !cumpre(m.c, s)).map(m => m.t.pt)})`); break; } if (!l.bom && e.metas.every(m => cumpre(m.c, s))) { falhas.push(`${id}: metas prontas e bilhete ruim: ${l.t.pt}`); break; } }
    c.leituras.forEach(l => diz(vistos.has(l) || c.campos.some(k => k.tipo === 'num'), `${id}: este bilhete nunca aparece: ${l.t.pt}`));
  }
}
const quase = (a, b, t, f = 0.01) => diz(Math.abs(a - b) <= f, `${t}: ${a} em vez de ${b}`);
quase(media([1, 2, 6]), 3, 'média'); quase(mediana([9, 1, 5]), 5, 'mediana ímpar'); quase(mediana([1, 2, 3, 10]), 2.5, 'mediana par');
const duas = f => MODELOS.peca({ itens: [{ id: 'a', nome: 'a', v: 110 }, { id: 'b', nome: 'b', v: 100 }], corte: 90 }, f);
quase(duas({ forma: 'barras', zero: false }).vista, 2, 'barra cortada em 90'); quase(duas({ forma: 'barras', zero: true }).mentira, 1, 'barra inteira não mente');
quase(MODELOS.peca({ itens: [{ id: 'a', nome: 'a', v: 3 }, { id: 'b', nome: 'b', v: 1 }] }, { forma: 'laranjas', raio: 'raio' }).vista, 9, 'raio ao quadrado');
diz(marcas(0, 100, 5).lista.join() === '0,20,40,60,80,100', 'marcas de 0 a 100');
if (falhas.length) { console.log(`FALHOU ${falhas.length}:\n  ${falhas.join('\n  ')}`); process.exit(1); }
console.log(`ok: ${labs.length} peças conferidas, ${ok} verificações.`);
