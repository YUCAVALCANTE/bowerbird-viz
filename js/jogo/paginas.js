// Bowerbird.viz: telas de leitura (o pássaro de verdade; fontes e datas) e a mesa livre, onde se monta uma peça com os próprios dados.
// O que se escreve na mesa livre fica só neste aparelho: não vai para a conta, nem para as métricas.
import { t, tx, L, getLang } from './i18n.js';
import { h, limpar, rico, rodape, fala, anunciar } from './ui.js';
import * as E from './estado.js';
import { FONTES, PREMISSAS, CONFERIDO } from './fontes.js';
import { MODELOS } from './leituras.js';
import { desenhar, tabelaDe, baixarImagem, comLargura } from './pecas.js';
import { lerNumero, figura, mede } from './mesa.js';
import { bowerVivo } from './mascote.js';

const dataCurta = d => new Intl.DateTimeFormat(getLang() === 'en' ? 'en-GB' : 'pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d));
const voltar = () => h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante'));
const fonte = ([n, u]) => h('p', { class: 'fonte' }, L('Fonte: ', 'Source: '), h('a', { href: u, rel: 'noopener' }, n));

export function telaRegras(raiz) {
  limpar(raiz).append(h('div', { class: 'pagina' }, voltar(), h('article', { class: 'papel' }, h('h1', { tabindex: '-1' }, t('regras')),
    h('p', { class: 'lead' }, L('Toda peça honesta diz de onde veio. O jogo também: aqui estão os fatos históricos e os números reais das missões, cada um com a sua fonte.', 'Every honest piece says where it came from. So does the game: here are the historical facts and real numbers in the missions, each with its source.')),
    h('p', { class: 'lembrete' }, h('b', {}, L('Conferido em ', 'Checked on '), dataCurta(CONFERIDO), '.')),
    FONTES.map(g => h('section', {}, h('h2', { class: 'sep' }, tx(g.g)), g.itens.map(x => h('section', { class: 'verbete' }, h('h3', {}, tx(x.t)), rico(x.d), x.f.map(fonte))))),
    h('h2', { class: 'sep' }, L('O que é invenção nossa', 'What we made up')), h('ul', { class: 'lista-ideia' }, PREMISSAS.map(x => h('li', {}, tx(x))))), rodape()));
  raiz.querySelector('h1').focus();
}

export function telaPassaro(raiz) {
  const V = [
    [L('Ele monta uma galeria', 'He builds a gallery'), L('O macho do pássaro-cetim ergue duas paredes de gravetos, o caramanchão, e arruma objetos na frente. Não é ninho: a fêmea faz o ninho longe dali, numa árvore. O caramanchão só serve para mostrar.', 'The male satin bowerbird puts up two walls of twigs, the bower, and arranges objects in front. It isn\'t a nest: the female builds hers elsewhere, in a tree. The bower is only for display.')],
    [L('Prefere azul', 'He prefers blue'), L('Penas de papagaio, flores, frutinhas e, perto de cidades, tampinhas e pregadores de plástico azul. Ele troca as peças de lugar várias vezes e rouba as dos vizinhos.', 'Parrot feathers, flowers, berries and, near towns, bottle caps and blue plastic pegs. He moves the pieces around many times and steals from his neighbours.')],
    [L('Cetim de verdade', 'Real satin'), L('O preto do macho adulto vira azul brilhante conforme a luz, e os olhos são violeta. As fêmeas e os jovens são verdes por cima e escamados por baixo; o macho só ganha a roupa escura por volta dos sete anos.', 'The adult male\'s black turns glossy blue in the light, and his eyes are violet. Females and young birds are green above and scalloped below; the male only gets his dark outfit at around seven years old.')],
    [L('Quem julga é ela', 'She is the judge'), L('A fêmea visita vários caramanchões, compara e volta antes de escolher. É uma visitante de exposição exigente: por isso o Bowerbird se preocupa tanto com o que a peça faz alguém pensar.', 'The female visits several bowers, compares them and comes back before choosing. She is a demanding exhibition visitor: that\'s why Bowerbird worries so much about what a piece makes someone think.')],
    [L('Os vizinhos do jogo', 'The game\'s neighbours'), L('A Pipa é uma *Malurus cyaneus*, passarinho de cauda empinada, e a Dona Kuka é uma *Dacelo novaeguineae*, a ave da gargalhada. Os três vivem no leste da Austrália.', 'Pipa is a *Malurus cyaneus*, a tiny bird with a cocked tail, and Dona Kuka is a *Dacelo novaeguineae*, the laughing bird. All three live in eastern Australia.')]];
  limpar(raiz).append(h('div', { class: 'pagina' }, voltar(), h('article', { class: 'papel' }, h('p', { class: 'kicker' }, h('i', { lang: 'la' }, 'Ptilonorhynchus violaceus')), h('div', { class: 'diario-topo' }, h('h1', { tabindex: '-1' }, t('passaro')), h('img', { src: 'img/bower-feliz.webp', alt: '', width: 600, height: 492 })),
    V.map(([a, b]) => h('section', { class: 'verbete' }, h('h2', {}, a), rico(b))), fonte(['Australian Museum, Satin Bowerbird', 'https://australian.museum/learn/animals/birds/satin-bowerbird/']), h('p', { class: 'fonte' }, L('Conferido em ', 'Checked on '), dataCurta(CONFERIDO), '.')), rodape()));
  raiz.querySelector('h1').focus();
}

// ---------- mesa livre ----------
const CHAVE = 'bowerbird-viz:oficina';
const EXEMPLO = () => ({ titulo: L('Livros lidos por mês: julho foi o melhor', 'Books read per month: July was the best'), fonte: L('meu caderno', 'my notebook'), un: L('livros', 'books'), forma: 'barras', ordem: 'dado', destaque: '', rotulo: true, zero: true, meu: false, itens: [[L('Maio', 'May'), 2], [L('Junho', 'June'), 3], [L('Julho', 'July'), 6], [L('Agosto', 'August'), 4]] });
const ler = () => { try { const j = JSON.parse(localStorage.getItem(CHAVE)); if (j && Array.isArray(j.itens)) return { ...EXEMPLO(), ...j }; } catch { /* sem armazenamento */ } return EXEMPLO(); };
const FORMAS = () => [['barras', L('Barras', 'Bars')], ['deitadas', L('Barras deitadas', 'Lying bars')], ['pontos', L('Pontos na régua', 'Dots on a ruler')], ['linha', L('Linha', 'Line')], ['laranjas', L('Laranjas', 'Oranges')], ['pizza', L('Pizza', 'Pie')], ['quadradinhos', L('Cem botões', 'Hundred buttons')]];

// a crítica da Dona Kuka: só o que dá para ver na própria peça
export function criticar(K) {
  const vs = K.itens.map(i => i[1]).filter(Number.isFinite), r = [], parte = ['pizza', 'quadradinhos'].includes(K.forma), soma = vs.reduce((a, b) => a + b, 0);
  if (!vs.length) return [L('Falta pelo menos um número.', 'At least one number is missing.')];
  if (!K.titulo.trim()) r.push(L('Falta o título. Qual é a resposta que esta peça dá?', 'The title is missing. What answer does this piece give?'));
  if (!K.fonte.trim()) r.push(L('Falta a fonte. De onde veio o número?', 'The source is missing. Where did the number come from?'));
  if (!K.zero && ['barras', 'deitadas'].includes(K.forma)) r.push(L('Barra se lê pelo comprimento, e aqui ela não começa no zero. Volte ao zero ou troque por pontos.', 'Bars are read by length, and here they don\'t start at zero. Go back to zero or switch to dots.'));
  if (parte && vs.length > 5) r.push(L('Mais de cinco partes ficam difíceis de comparar. Junte as menores ou use barras.', 'More than five parts are hard to compare. Group the small ones or use bars.'));
  if (parte && vs.some(v => v < 0)) r.push(L('Parte de um todo não pode ser negativa.', 'A part of a whole can\'t be negative.'));
  if (parte) r.push(L(`Estas partes somam ${soma.toLocaleString('pt-BR')}. Elas formam um todo de verdade, sem sobra nem repetição?`, `These parts add up to ${soma.toLocaleString('en-US')}. Do they form a real whole, with nothing left out or counted twice?`));
  if (K.forma === 'linha') r.push(L('Linha sugere continuidade. Os itens estão em ordem de tempo?', 'A line suggests continuity. Are the items in time order?'));
  if (K.forma === 'laranjas') r.push(L('Área encanta, mas engana o olho nas diferenças pequenas. Deixe os números à vista.', 'Area charms, but it fools the eye on small differences. Keep the numbers visible.'));
  if (!K.un.trim()) r.push(L('Falta dizer em que unidade está o número.', 'The unit of the numbers is missing.'));
  return r;
}
export function telaOficina(C, raiz) {
  let lar = 0; const K = ler(), palco = h('div', { class: 'ml-palco' }), critica = h('div', { class: 'ml-critica' }), vivo = bowerVivo('ml-bower'), linhas = h('div', { class: 'ml-linhas' });
  const guardar = () => { K.meu = true; try { localStorage.setItem(CHAVE, JSON.stringify(K)); } catch { /* sem armazenamento */ } if (K.itens.filter(i => i[0].trim() && Number.isFinite(i[1])).length >= 3 && K.titulo.trim() && K.fonte.trim() && !E.estado().ajustes.oficina) E.ajustar('oficina', 1); };
  const cenario = () => { const itens = K.itens.filter(i => Number.isFinite(i[1])).map((i, k) => ({ id: `i${k}`, nome: i[0] || `${k + 1}`, v: i[1] })), mn = Math.min(...itens.map(i => i.v)), casas = itens.some(i => i.v % 1) ? 1 : 0;
    const base = { un: { nome: K.un, casas }, fonte: K.fonte, tituloFixo: K.titulo || ' ', colItem: L('Item', 'Item'), itens }; return K.forma === 'linha' ? { ...base, x: itens.map(i => i.nome), series: [{ id: 's', nome: K.un || ' ', v: itens.map(i => i.v) }] } : { ...base, corte: Math.max(0, Math.floor(mn * .9)) }; };
  function pintar() {
    const c = cenario(), avisos = criticar(K); vivo.reagir(avisos.length > 1 ? 'preocupa' : avisos.length ? null : 'feliz');
    if (!c.itens.length) palco.replaceChildren(h('p', { class: 'folha ml-vazio' }, L('Escreva um item e um número.', 'Write an item and a number.')));
    else { const o = MODELOS.peca(c, { forma: K.forma, ordem: K.ordem, destaque: K.destaque || 'nenhum', rotulo: K.rotulo ? 'valor' : 'nenhum', zero: K.zero, grade: true, fonte: !!K.fonte.trim() }); palco.replaceChildren(comLargura(lar, () => desenhar(c, o)), h('details', { class: 'ver-tab' }, h('summary', {}, L('Ver os números numa tabela', 'See the numbers in a table')), h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': L('Tabela dos dados', 'Data table') }, tabelaDe(c, { ...o, itens: c.itens, forma: 'x' })))); }
    critica.replaceChildren(fala('kuka', avisos.length ? h('ul', { class: 'lista-ideia' }, avisos.map(a => h('li', {}, a))) : h('p', {}, L('Nada salta aos olhos. Agora mostre a alguém e pergunte: “o que você entendeu?”. Se a resposta não for a sua, a peça volta para a mesa.', 'Nothing jumps out. Now show it to someone and ask: “what did you understand?”. If the answer isn\'t yours, the piece goes back to the table.'))));
  }
  const texto = (id, rot, k, max = 80) => { const i = h(max > 80 ? 'textarea' : 'input', { id, type: max > 80 ? null : 'text', rows: max > 80 ? 2 : null, maxlength: max, autocomplete: 'off', value: K[k], oninput: () => { K[k] = i.value.replace(/\n/g, ' '); guardar(); pintar(); } }); i.value = K[k]; return h('div', { class: 'bn-campo' }, h('label', { for: id }, rot), h('span', { class: 'bn-caixa ml-caixa' }, i)); };
  function pintarLinhas(foco) {
    linhas.replaceChildren(h('p', { class: 'bn-tit' }, L('Os seus dados', 'Your data')), ...K.itens.map((i, k) => { const n = h('input', { type: 'text', maxlength: 24, 'aria-label': L(`Nome do item ${k + 1}`, `Name of item ${k + 1}`), value: i[0], oninput: () => { i[0] = n.value; guardar(); pintar(); atualizaDest(); } }), v = h('input', { type: 'text', inputmode: 'decimal', 'aria-label': L(`Valor do item ${k + 1}`, `Value of item ${k + 1}`), value: Number.isFinite(i[1]) ? String(i[1]).replace('.', L(',', '.')) : '', oninput: () => { i[1] = lerNumero(v.value); guardar(); pintar(); } });
      return h('div', { class: 'ml-linha' }, h('span', { class: 'bn-caixa' }, n), h('span', { class: 'bn-caixa ml-num' }, v), h('button', { type: 'button', class: 'bn-mm', 'aria-label': L(`Tirar o item ${k + 1}`, `Remove item ${k + 1}`), onclick: () => { K.itens.splice(k, 1); guardar(); pintarLinhas(Math.max(0, k - 1)); pintar(); } }, '✕')); }),
      K.itens.length < 10 ? h('button', { type: 'button', class: 'btn mini cru', onclick: () => { K.itens.push(['', NaN]); pintarLinhas(K.itens.length - 1); } }, L('Mais um item', 'One more item')) : null);
    if (foco != null) linhas.querySelectorAll('.ml-linha')[foco]?.querySelector('input').focus(); atualizaDest();
  }
  const grupo = (id, rot, ops, k) => h('fieldset', { class: 'bn-placas' }, h('legend', {}, rot), h('span', { class: 'pl-ops' }, ops.map(([v, n], j) => { const r = h('input', { type: 'radio', name: id, id: `${id}-${j}`, class: 'visualmente-oculto', onchange: () => { K[k] = v; guardar(); pintar(); } }); r.checked = K[k] === v; return h('label', { for: `${id}-${j}`, class: 'pl-op' }, r, h('span', {}, k === 'forma' ? figura(v) : null, n)); })));
  const liga = (id, rot, k) => { const i = h('input', { type: 'checkbox', id, class: 'visualmente-oculto', onchange: () => { K[k] = i.checked; guardar(); pintar(); } }); i.checked = K[k]; return h('div', { class: 'bn-liga' }, i, h('label', { for: id }, h('span', { class: 'furo', 'aria-hidden': 'true' }), h('span', {}, rot, h('small', { class: 'estado', 'aria-hidden': 'true' }, h('i', {}, L('ligado', 'on')), h('i', {}, L('desligado', 'off')))))); };
  const dest = h('select', { id: 'ml-d', onchange: () => { K.destaque = dest.value; guardar(); pintar(); } }); const atualizaDest = () => { dest.replaceChildren(h('option', { value: '' }, L('Nenhum', 'None')), ...K.itens.map((i, k) => h('option', { value: `i${k}` }, i[0] || `${k + 1}`))); dest.value = K.destaque; };
  const imagem = h('button', { type: 'button', class: 'btn azul', onclick: async () => { const s = palco.querySelector('svg'); if (!s) return; imagem.disabled = true; try { await baixarImagem(s, L('minha-peca.png', 'my-piece.png')); anunciar(L('Imagem baixada.', 'Image downloaded.')); } catch { anunciar(L('Não deu para gerar a imagem neste navegador.', 'This browser couldn\'t make the image.')); } imagem.disabled = false; } }, L('Baixar imagem', 'Download image'));
  const outra = h('button', { type: 'button', class: 'btn cru', onclick: () => { try { localStorage.removeItem(CHAVE); } catch { /* sem armazenamento */ } telaOficina(C, raiz); } }, L('Voltar ao exemplo', 'Back to the example'));
  limpar(raiz).append(h('div', { class: 'pagina larga' }, voltar(), h('article', { class: 'papel mesa-livre' }, h('h1', { tabindex: '-1' }, t('oficina')), h('p', { class: 'lead' }, L('Agora com os seus dados. Troque o exemplo, escolha a forma e escute a Dona Kuka. Tudo fica só neste aparelho.', 'Now with your own data. Replace the example, choose the form and listen to Dona Kuka. Everything stays on this device only.')),
    h('div', { class: 'bancada' }, h('div', { class: 'bn-lado' }, palco, h('div', { class: 'ml-lida' }, vivo.el, h('div', { class: 'acoes' }, imagem, outra)), critica, h('div', { class: 'ml-acab' }, grupo('ml-o', L('Ordem', 'Order'), [['dado', L('Como escrevi', 'As I wrote it')], ['valor', L('Do maior ao menor', 'Largest to smallest')]], 'ordem'), h('div', { class: 'bn-campo' }, h('label', { for: 'ml-d' }, L('Destaque', 'Highlight')), dest), liga('ml-r', L('Mostrar os números', 'Show the numbers'), 'rotulo'), liga('ml-z', L('Eixo começa no zero', 'Axis starts at zero'), 'zero'))), h('div', { class: 'bn-papel' }, h('div', { class: 'bn-campos' }, texto('ml-t', L('Título: a resposta da peça', 'Title: the piece\'s answer'), 'titulo', 90), linhas, texto('ml-u', L('O que o número conta', 'What the number counts'), 'un', 40), texto('ml-f', L('Fonte', 'Source'), 'fonte', 60), grupo('ml-fo', L('Forma', 'Form'), FORMAS(), 'forma')))))), rodape());
  mede(palco, w => { lar = w; pintar(); }); pintarLinhas(); pintar(); raiz.querySelector('h1').focus();
}
