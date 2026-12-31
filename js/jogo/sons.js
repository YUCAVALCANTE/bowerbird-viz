// Bowerbird.viz: os sons do jogo, calculados na hora com Web Audio, sem nenhum arquivo. Botões na madeira e barbante.
// Dois controles nos ajustes: os sons do jogo e a voz do bicho. Nada toca antes do primeiro toque da pessoa.
let ligado = true, voz = true, a = null, ultimo = 0;
export const somLigado = () => ligado;
export const vozLigada = () => voz;
export function ligarSons(sons, bicho) { ligado = !!sons; voz = !!bicho; }

const mesa = (a, saida) => {
  const tom = (f, t, d, v, tipo = 'sine', { ate = f, ataque = 0.006, meio = 0 } = {}) => {
    const o = a.createOscillator(), g = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t);
    if (meio) o.frequency.exponentialRampToValueAtTime(meio, t + d * 0.4);
    o.frequency.exponentialRampToValueAtTime(ate, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(saida); o.start(t); o.stop(t + d + 0.03);
  };
  const sopro = (t, d, v, f, { ate = f, q = 1, ataque = 0.01, tipo = 'bandpass' } = {}) => {
    const n = Math.ceil(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(), k = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; k.type = tipo; k.Q.value = q; k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(ate, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(k).connect(g).connect(saida); s.start(t);
  };
  const corda = (f, t, d, v, brilho = 0.5, perda = 0.996) => {
    const sr = a.sampleRate, n = Math.ceil(sr * d), p = Math.round(sr / f), b = a.createBuffer(1, n, sr), x = b.getChannelData(0);
    for (let i = 0; i < p; i++) x[i] = Math.random() * 2 - 1;
    for (let i = p; i < n; i++) x[i] = perda * (brilho * x[i - p] + (1 - brilho) * x[i - p + (i - p > 0 ? -1 : 0)]);
    for (let i = 0; i < n; i++) x[i] *= 1 - i / n;
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = v; s.connect(g).connect(saida); s.start(t); return s;
  };
  return { tom, sopro, corda, a, saida };
};
const VOLUME = {certo: 0.34, erro: 0.35, pagina: 0.58, fim: 0.34, bicho: 0.45};
const SONS = {
  pagina: ({ sopro }, t) => { [0, 0.05, 0.09, 0.15].forEach((d, i) => sopro(t + d, 0.05, 0.4 - i * 0.05, 4200 - i * 500, { q: 0.8 })); return 0.25; },
  certo: ({ tom, sopro, corda }, t) => { [0, 0.09].forEach((d, i) => { tom(1500 + i * 420, t + d, 0.05, 0.4, 'triangle'); tom(310, t + d, 0.09, 0.45); sopro(t + d, 0.02, 0.4, 3500); }); corda(523, t + 0.16, 0.9, 0.42); corda(784, t + 0.25, 1, 0.42); return 1.2; },
  // o botão escapa, quica e para
  erro: ({ tom, sopro }, t) => { let q = 0, p = 0.15; for (let i = 0; i < 7; i++) { tom(900 - i * 45, t + q, 0.04, 0.4 * 0.78 ** i, 'triangle'); tom(210, t + q, 0.07, 0.4 * 0.78 ** i); sopro(t + q, 0.015, 0.3 * 0.78 ** i, 2600); q += p; p *= 0.72; } return 0.7; },
  fim: ({ corda, tom }, t) => { [262, 330, 392, 523, 659, 784].forEach((f, i) => corda(f, t + i * 0.12, 1.4, 0.4)); [523, 659, 784].forEach(f => corda(f, t + 0.85, 1.7, 0.3)); [0.72, 0.85].forEach(d => { tom(310, t + d, 0.09, 0.4); tom(1800, t + d, 0.04, 0.25, 'triangle'); }); return 2.5; },
  // o canto do pássaro-cetim: um zumbido mecânico e um assobio que cai
  bicho: ({ tom, a, saida }, t) => {
    const liga = a.createGain(), lfo = a.createOscillator(), prof = a.createGain(), k = a.createBiquadFilter();
    k.type = 'bandpass'; k.frequency.value = 2400; k.Q.value = 1.4; liga.gain.value = 0.5; prof.gain.value = 0.5; lfo.type = 'square'; lfo.frequency.value = 38;
    lfo.connect(prof).connect(liga.gain); k.connect(liga).connect(saida); lfo.start(t); lfo.stop(t + 0.6);
    mesa(a, k).tom(1500, t, 0.55, 0.5, 'sawtooth', { meio: 2100, ate: 1700, ataque: 0.08 });
    tom(1900, t + 0.62, 0.42, 0.26, 'sine', { meio: 2900, ate: 1350, ataque: 0.05 }); tom(2500, t + 1.08, 0.16, 0.2, 'sine', { ate: 3100, ataque: 0.02 }); return 1.4;
  },
  
};
function tocar(nome) {
  if (document.hidden || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
  try {
    a ||= new (window.AudioContext || window.webkitAudioContext)();
    if (a.state === 'suspended') a.resume();
    const g = a.createGain(); g.gain.value = VOLUME[nome]; g.connect(a.destination);
    SONS[nome](mesa(a, g), a.currentTime + 0.02);
  } catch { /* sem áudio, sem problema */ }
}
// dois sons no mesmo instante viram um só
function efeito(nome) {
  if (!ligado || performance.now() - ultimo < 250) return;
  ultimo = performance.now(); tocar(nome);
}
export const som = { certo: () => efeito('certo'), erro: () => efeito('erro'), pagina: () => efeito('pagina'), fim: () => efeito('fim') };
let falou = 0;
export function vozDoBicho() {
  if (!voz || performance.now() - falou < 900) return;
  falou = performance.now(); tocar('bicho');
}
