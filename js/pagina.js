// Bowerbird.viz: idioma das páginas de leitura (ementa, aulas e 404), a prova do eixo na ementa e as peças desenhadas das aulas.
import { idiomaInicial, setLang, getLang, L } from './jogo/i18n.js';
import { pecaEm } from './jogo/mesa.js';
import { num, usarRaiz } from './jogo/pecas.js';
usarRaiz(new URL('../', import.meta.url).pathname);
const prova = document.querySelector('[data-prova]'), labs = JSON.parse(document.getElementById('labs')?.textContent || '{}');
const D = (pt, en) => ({ pt, en });
function pintarProva() {
  if (!prova) return;
  const campo = prova.querySelector('input'), corte = +campo.value, vista = (1020 - corte) / (980 - corte);
  const c = { modelo: 'peca', corte, tituloFixo: D('Camisas vendidas em junho', 'Shirts sold in June'), un: { nome: D('Camisas', 'Shirts'), casas: 0 }, fonte: D('inventado para o exercício', 'made up for this exercise'), itens: [{ id: 'a', nome: '2025', v: 980 }, { id: 'b', nome: '2026', v: 1020 }],
    base: { forma: 'barras', fonte: true, destaque: 'b', zero: false, avisa: true }, campos: [], visitante: D('Quem passou pela vitrine leu', 'Someone passing the window read'), leituras: [
      { t: vista >= 1.5 ? D('“Nossa, as vendas explodiram!”', '“Wow, sales have exploded!”') : vista >= 1.1 ? D('“Subiu bastante, hein?”', '“That went up quite a bit, no?”') : D('“Vendeu um pouquinho mais que no ano passado.”', '“It sold slightly more than last year.”'), bom: vista < 1.1, se: [] }] };
  campo.style.setProperty('--p', corte / campo.max);
  document.querySelector('[data-valor]').textContent = num(corte);
  document.querySelector('[data-peca-prova]').replaceChildren(pecaEm(c, {}));
  document.querySelector('[data-frase]').textContent = L(`No dado, 2026 é 1,04 vez 2025. No papel, parece ${num(vista, 2)} ${vista < 2 ? 'vez' : 'vezes'}.`, `In the data, 2026 is 1.04 times 2025. On paper it looks ${num(vista, 2)} times.`);
}
function pintarAulas() { document.querySelectorAll('[data-lab]').forEach(el => { const c = labs[el.dataset.lab]; el.replaceChildren(pecaEm({ ...c, leitura: true }, 'fim' in el.dataset ? c.solucao : {})); }); }
const TITULO = document.title;
function pintar() {
  const l = getLang(); document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR';
  document.querySelectorAll('[data-l]').forEach(el => { el.hidden = el.dataset.l !== l; });
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
  // em português fica o título completo da página (é o que a busca mostra); em inglês, o do topo da página
  const h = document.querySelector('h1'); document.title = l === 'pt' || !h ? TITULO : `${[...h.querySelectorAll(`[data-l=${l}]`)].map(x => x.textContent).join(' ')} · Bowerbird.viz`;
  pintarProva(); pintarAulas();
}
setLang(idiomaInicial());
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { setLang(b.dataset.lang, true); pintar(); }));
prova?.querySelector('input').addEventListener('input', pintarProva);
pintar();
