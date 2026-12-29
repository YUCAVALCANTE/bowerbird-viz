// Bowerbird.viz: o Bowerbird vivo. Poucas fotos trocadas de uma vez, como animação de bonecos quadro a quadro: parado, pensando, feliz e preocupado.
// Com "reduzir movimento" fica a foto parada, que ainda muda conforme a resposta.
import { h, bicho, nomeQuem } from './ui.js';

export function bowerVivo(classe = '') {
  const el = h('div', { class: `bower-vivo ${classe}`, 'aria-hidden': 'true' }, ['normal', 'pensa', 'feliz', 'preocupa'].map(x => h('img', { class: `bv-${x}`, src: `img/bower-${x}.webp`, alt: '', width: 600, height: 492 })));
  return { el, reagir(tipo) { el.classList.remove('feliz', 'preocupa', 'pensa'); if (tipo) { void el.offsetWidth; el.classList.add(tipo); } } };
}
// O guia das telas focadas: retrato (celular) ou corpo inteiro (computador) com a etiqueta da fala. dizer(texto) troca a fala.
export function guia(limpar, rico) {
  const vivo = bowerVivo('no-palco'), balao = h('div', { class: 'balao', role: 'status' });
  const ret = h('span', { class: 'guia-ret', 'aria-hidden': 'true' }, ['normal', 'feliz', 'preocupa'].map(s => h('img', { class: `gr-${s}`, src: `img/rosto-bower-${s}.webp`, alt: '', width: 200, height: 200 })));
  const el = h('div', { class: 'guia' }, h('div', { class: 'guia-fala' }, ret, balao), vivo.el);
  return { el, balao, dizer(txt) { limpar(balao).append(rico(txt)); }, reagir(x) { vivo.reagir(x); el.dataset.humor = x || ''; } };
}
export { bicho, nomeQuem };
