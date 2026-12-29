// Joga o Bowerbird.viz inteiro pela interface, no Chromium: as 30 missões em ordem (com cada tipo de exercício; os
// bancadas recebem a solução do conteúdo), erra de propósito para ver o retorno, usa as dicas,
// confere a casa, o caderno, os selos, a revisão, o "Já sei um pouco", o projeto final e o certificado; também PT/EN e celular. Uso: node testes/jogo.mjs http://localhost:8765/
import { createRequire } from 'module';
import { C, CHAVE, jogarMissao, fazerProjeto, responder, botao } from './ajudante.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) oks++; else { falhas++; console.log('  FALHOU:', m); } };

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-BR' });
const p = await ctx.newPage(); p.setDefaultTimeout(6000);
const erros = [];
p.on('pageerror', e => erros.push(e.message));
p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) erros.push(m.text()); });

// início
await p.goto(BASE);
await p.locator('.entrada h1').waitFor();
ok(await p.locator('.mapa .peca-m').count() === 10, 'a mesa tem os 10 mundos');
ok(await p.locator('.mapa .peca-m.fechado').count() === 9, 'só o primeiro mundo aberto no começo');
ok(await p.locator('.final:not(.aberta)').count() === 1, 'projeto final fechado no começo');
await p.goto(`${BASE}#/projeto`); await p.locator('main .papel h1').waitFor();
ok(/30/.test(await p.locator('main .papel').textContent()), 'o projeto fechado diz quanto falta');
await p.goto(`${BASE}#/`); await p.locator('.entrada h1').waitFor();
ok(await p.locator('.voltar-cf[href="/code-fauna/"]').count() === 1, 'botão de voltar à Code Fauna no topo');
ok(await p.locator('a[href="/code-fauna/privacidade/"]').count() === 1, 'link de privacidade no rodapé');

// primeira missão: errar, pedir dica, depois acertar
const m1 = C.missoes.m01a;
await p.goto(`${BASE}#/missao/m01a`);
await botao(p, 'Começar a missão').click();
await botao(p, 'Verificar').click();
ok(await p.locator('.retorno.aviso').count() === 1, 'verificar sem escolher avisa');
await responder(p, m1.etapas[0], false);
await botao(p, 'Verificar').click();
ok(await p.locator('.retorno.nao').count() === 1, 'resposta errada mostra o retorno de erro');
ok((await p.locator('.balao').textContent()).length > 10, 'o Bowerbird dá a primeira dica sozinho depois do erro');
await p.locator('.piso-botoes .btn').first().click();
await p.locator('.piso-botoes .btn').first().click();
ok(await p.locator('.foco-corpo .raciocinio .rac-tit').count() === 1 && (await p.locator('.raciocinio').textContent()).length > 40, 'a última dica mostra o raciocínio inteiro na folha');
// sair no meio da missão pede confirmação; "continuar" fica na missão
await p.locator('.foco-fechar').click();
ok(await p.locator('dialog.sair-dialogo[open]').count() === 1, 'o ✕ no meio da missão pede confirmação');
await p.locator('dialog.sair-dialogo button', { hasText: 'Continuar na missão' }).click();
ok(await p.locator('dialog.sair-dialogo[open]').count() === 0 && /#\/missao\/m01a/.test(p.url()), 'continuar fecha o diálogo e fica na missão');

// todas as missões, em ordem
const tipos = new Set();
for (const id of C.ordem) {
  await jogarMissao(p, BASE, id, { aoExercicio: ex => tipos.add(ex.tipo) });
  const pronto = id.endsWith('c'), t1 = await p.locator('.fim h1').textContent();
  ok(pronto ? /pronta!$/.test(t1) : t1 === 'Missão concluída', `${id} concluída (${t1})`);
  ok(await botao(p, id === C.ordem.at(-1) ? 'Projeto final' : 'Próxima missão').count() === 1, `${id}: botão para seguir`);
}
ok(['escolha', 'multipla', 'classificar', 'ordenar', 'lab', 'numero'].every(t => tipos.has(t)), `todos os tipos jogados (${[...tipos].join(', ')})`);
const st = await p.evaluate(k => JSON.parse(localStorage.getItem(k)), CHAVE);
ok(C.ordem.length === 30 && C.ordem.every(id => st.missoes[id]?.concluida), 'progresso salvo com as 30 missões');
ok(st.xp > 1000, `XP acumulado (${st.xp})`);

// mesa montada, mundo, caderno
await p.goto(BASE); await p.locator('.entrada h1').waitFor();
ok(await p.locator('.mapa .peca-m.pronto').count() === 10, 'os 10 mundos prontos');
ok(await p.locator('.final.aberta').count() === 1, 'projeto final aberto');
await p.goto(`${BASE}#/mundo/5`); await p.locator('.sumario li').first().waitFor();
ok(await p.locator('.sumario li.concluida').count() === 3, 'mundo 5 com as 3 missões concluídas');
await p.goto(`${BASE}#/diario`); await p.locator('.legenda-mundo').first().waitFor();
ok(await p.locator('.legenda-mundo').count() === 10, 'caderno com os 10 mundos');

// projeto final e certificado
for (let k = C.projeto.temas.length - 1; k >= 0; k--) {
  await fazerProjeto(p, BASE, k);
  ok((await p.locator('.foco-corpo h1').textContent()).includes('aberta'), 'projeto final aprovado com as melhores decisões, tema ' + k);
}
await p.goto(`${BASE}#/conquistas`);
ok(await p.locator('.selos li.ganho').count() >= 6, 'selos ganhos');
await p.goto(`${BASE}#/certificado`);
await p.locator('.certificado').waitFor();
ok((await p.locator('.cert-texto').textContent()).includes('30 missões'), 'certificado com as 30 missões');

// mesa livre: os dados de quem joga ficam no aparelho, a peça se refaz, a imagem sai; páginas de fontes
await p.goto(`${BASE}#/oficina`); await p.locator('.ml-palco svg.peca').waitFor();
const nLinhas = await p.locator('.ml-linha').count();
await p.locator('.ml-linhas .btn').click();
ok(await p.locator('.ml-linha').count() === nLinhas + 1, 'mais um item na mesa livre');
await p.locator('.ml-linha input').nth(nLinhas * 2).fill('Setembro'); await p.locator('.ml-linha input').nth(nLinhas * 2 + 1).fill('7,5');
ok((await p.locator('.ml-palco svg.peca').textContent()).includes('Setembro'), 'a peça mostra o item novo');
await p.locator('label[for=ml-z]').click();
ok(/zero/.test(await p.locator('.ml-critica').textContent()), 'a Dona Kuka reclama da barra sem zero');
const [baixa] = await Promise.all([p.waitForEvent('download'), p.locator('.mesa-livre .btn.azul').first().click()]);
ok(baixa.suggestedFilename() === 'minha-peca.png', 'baixar a imagem da peça');
await p.reload(); await p.locator('.ml-linha').first().waitFor();
ok(await p.locator('.ml-linha input').nth(nLinhas * 2).inputValue() === 'Setembro', 'a mesa livre fica guardada no aparelho');
for (const [r, n] of [['passaro', 1], ['regras', 10]]) { await p.goto(`${BASE}#/${r}`); await p.locator('.papel h1').waitFor(); ok(await p.locator('.papel a[href^="https://"]').count() >= n, `${r}: página com fontes`); }

// falha ao baixar o conteúdo: avisa e deixa tentar de novo
{ const c3 = await b.newContext({ locale: 'pt-BR' }), f = await c3.newPage(); p.setDefaultTimeout(6000); let cai = true;
  await f.route('**/conteudo/jogo.json*', r => cai ? r.abort() : r.continue());
  await f.goto(BASE); await f.locator('.erro-carga').waitFor(); cai = false; await f.locator('.erro-carga button').click();
  ok(await f.locator('.mapa').waitFor({ timeout: 5000 }).then(() => true, () => false), 'tentar de novo carrega o jogo'); await c3.close(); }

// revisão (fichas vencidas: volta a data de conclusão em 2 dias)
await p.evaluate(k => { const e = JSON.parse(localStorage.getItem(k)); for (const m of Object.values(e.missoes)) if (m.concluidaEm) m.concluidaEm -= 2 * 86400000; localStorage.setItem(k, JSON.stringify(e)); }, CHAVE);
await p.goto(`${BASE}#/revisao`); await p.reload();
await p.locator('.foco-corpo h1').waitFor();
ok(await p.locator('.foco-corpo .fichas label').count() >= 3, 'revisão mostra uma ficha');

// "Já sei um pouco" num navegador limpo libera o ato 2
const ctx2 = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', isMobile: true, hasTouch: true });
const q = await ctx2.newPage(); p.setDefaultTimeout(6000);
q.on('pageerror', e => erros.push(e.message));
await q.goto(`${BASE}#/diagnostico/2`);
const ato2 = C.mundos.filter(m => m.ato === 2);
for (const id of [0, 1, 2, 3].map(k => ato2[k % ato2.length].missoes[(k + Math.floor(k / ato2.length)) % 2])) {
  const ex = C.missoes[id].revisao[0];
  await q.locator('.foco-corpo .fichas label').nth(ex.opcoes.findIndex(o => o.certa)).click();
  await q.locator('.piso-botoes .btn').click();
}
await q.goto(BASE);
await q.locator('.entrada h1').waitFor();
ok(await q.locator(`.mapa a[href="#/mundo/${ato2[0].numero}"]`).count() === 1, 'diagnóstico liberou o ato 2');
ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'celular sem rolagem lateral');

// projeto final no celular, com toques de verdade
await q.evaluate(([k, ids]) => { const e = JSON.parse(localStorage.getItem(k)) || { v: 1 }; e.missoes = Object.fromEntries(ids.map(i => [i, { concluida: true, etapas: {}, passo: 0 }])); localStorage.setItem(k, JSON.stringify(e)); }, [CHAVE, C.ordem]);
await fazerProjeto(q, BASE, 2);
ok(await q.locator('.parecer').count() === 1, 'projeto final no celular');

// inglês
await q.goto(`${BASE}?lang=en`);
await q.locator('.entrada h1').waitFor();
ok(/Start|Continue|certificate|Final/i.test(await q.locator('.entrada .btn').textContent()), 'inglês pelo ?lang=en');
ok(await q.evaluate(() => document.documentElement.lang) === 'en', 'lang="en" no html');

ok(!erros.length, 'sem erros de JavaScript: ' + erros.join(' | '));
await b.close();
console.log(`jogo: ${oks} verificações certas, ${falhas} falhas`);
process.exit(falhas ? 1 : 0);
