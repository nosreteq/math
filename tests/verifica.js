// Verificação automática de todas as aulas. Rode da raiz do projeto:
//   npm install --no-save playwright && npx playwright install chromium
//   node tests/verifica.js
// Para usar um Chromium já instalado: CHROMIUM_PATH=/caminho/chromium node tests/verifica.js
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
const falhas = [];
const falha = (aula, msg) => falhas.push(`${aula}: ${msg}`);

function checaLinks() {
  const arquivos = ['index.html'];
  for (const d of fs.readdirSync(path.join(RAIZ, 'aulas'))) arquivos.push(`aulas/${d}/index.html`, `aulas/${d}/notas.md`);
  for (const f of arquivos) {
    if (!fs.existsSync(path.join(RAIZ, f))) { falha(f, 'arquivo ausente'); continue; }
    const txt = fs.readFileSync(path.join(RAIZ, f), 'utf8');
    const hrefs = [...txt.matchAll(/href="([^"#]+)"/g), ...txt.matchAll(/\]\((\.\.[^)]+)\)/g)].map(m => m[1]);
    for (const h of hrefs) {
      if (/^https?:/.test(h)) continue;
      if (!fs.existsSync(path.resolve(RAIZ, path.dirname(f), h))) falha(f, `link quebrado → ${h}`);
    }
  }
}

// A página inicial é uma SPA: abas de nível no cabeçalho, painel por nível e a aula num iframe.
async function checaSPA(browser) {
  const nome = 'index.html (SPA)';
  const base = 'file://' + path.join(RAIZ, 'index.html');
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const erros = [];
  p.on('pageerror', e => erros.push(e.message));
  const visivel = async (sel) => p.locator(sel).isVisible();
  // clicar num link de rota: o hashchange é assíncrono, espera a visão trocar
  const clica = async (sel, hash) => {
    await p.click(sel);
    await p.waitForFunction(h => location.hash === h, hash, { timeout: 3000 }).catch(() => {});
    await p.waitForTimeout(100);
  };

  await p.goto(base);
  if (!(await visivel('#v-inicio'))) falha(nome, 'início não aparece sem rota');
  const abas = await p.locator('#niveis a').count();
  const catalogo = await p.evaluate(() => window.CATALOGO.length);
  if (abas !== catalogo) falha(nome, `${abas} abas de nível no cabeçalho (esperado ${catalogo})`);
  if (await p.locator('.md0-menu-btn').count()) falha(nome, 'ainda existe o botão do menu modal');

  await clica('#niveis a[href="#/nivel/2"]', '#/nivel/2');
  if (p.url().split('#')[1] !== '/nivel/2') falha(nome, `aba do Nível 2 levou a ${p.url()}`);
  if (await visivel('#v-inicio') || !(await visivel('#v-nivel'))) falha(nome, 'aba de nível não trocou o painel');
  const cards2 = await p.locator('#painel-nivel a.card').count();
  if (cards2 !== 6) falha(nome, `painel do Nível 2 com ${cards2} aulas (esperado 6)`);
  if ((await p.locator('#chips a.chip').count()) !== 6) falha(nome, 'faixa de aulas do Nível 2 incompleta');

  // cada nível lista todas as suas aulas: prontas viram link, as que faltam aparecem "em breve"
  for (const nv of await p.evaluate(() => window.CATALOGO.map(n => ({ n: n.n, prontas: n.aulas.filter(a => a.slug).length, total: n.aulas.length })))) {
    await clica(`#niveis a[href="#/nivel/${nv.n}"]`, `#/nivel/${nv.n}`);
    const links = await p.locator('#painel-nivel a.card').count();
    const breves = await p.locator('#painel-nivel .card.breve').count();
    if (links !== nv.prontas || links + breves !== nv.total) falha(nome, `Nível ${nv.n}: ${links} aulas prontas e ${breves} em breve (esperado ${nv.prontas} de ${nv.total})`);
  }

  // abre uma aula pelo painel: vira iframe abaixo do cabeçalho
  await clica('#niveis a[href="#/nivel/2"]', '#/nivel/2');
  await clica('#painel-nivel a.card >> nth=0', '#/aula/07-letras-no-lugar-de-numeros');
  if (!p.url().endsWith('#/aula/07-letras-no-lugar-de-numeros')) falha(nome, `card abriu ${p.url()}`);
  const quadro = p.frameLocator('#quadro');
  await quadro.locator('.wrap').waitFor({ timeout: 5000 }).catch(() => falha(nome, 'aula não carregou no iframe'));
  if (await quadro.locator('.md0-barra').count()) falha(nome, 'barra da aula avulsa apareceu dentro do curso');
  const alt = await p.evaluate(() => document.getElementById('quadro').getBoundingClientRect().bottom);
  if (Math.abs(alt - 800) > 2) falha(nome, `iframe não ocupa o resto da tela (termina em ${alt}px)`);
  if (!(await p.locator('#chips a.chip.ativa').count())) falha(nome, 'aula aberta sem destaque na faixa');

  // exercício feito dentro do iframe atualiza o progresso do painel
  const certa = await quadro.locator('#ex1 .alts').getAttribute('data-r').catch(() => null);
  if (certa !== null) await quadro.locator(`#ex1 .alt[data-i="${certa}"]`).click();
  else {
    for (const i of await quadro.locator('#ex1 input[data-r]').all()) await i.fill(await i.getAttribute('data-r'));
    await quadro.locator('#ex1 button.check').click();
  }

  // botão "próxima" do cabeçalho e o do fim da aula
  await clica('#prox', '#/aula/08-equacoes-e-inequacoes');
  if (!p.url().endsWith('#/aula/08-equacoes-e-inequacoes')) falha(nome, `"Próxima" levou a ${p.url()}`);
  await quadro.locator('.md0-fim a.prox').click();
  await p.waitForFunction(() => location.hash === '#/aula/09-o-plano-e-a-reta', null, { timeout: 3000 })
    .catch(() => falha(nome, 'botão "Próxima aula" do fim da aula não navegou o curso'));
  await p.goBack({ waitUntil: 'commit' });
  await p.waitForFunction(() => location.hash === '#/aula/08-equacoes-e-inequacoes', null, { timeout: 3000 })
    .catch(() => falha(nome, 'voltar do navegador não voltou à aula anterior'));

  await clica('#niveis a[href="#/nivel/2"]', '#/nivel/2');
  const txt = await p.locator('#painel-nivel a.card >> nth=0').innerText();
  if (!txt.includes('1 de 6')) falha(nome, 'progresso feito no iframe não apareceu no card da aula');

  // endereço da numeração antiga (18 aulas) redireciona para a aula nova
  await p.goto(base + '#/aula/07-equacoes-a-balanca');
  await p.waitForTimeout(200);
  if (!p.url().endsWith('#/aula/08-equacoes-e-inequacoes')) falha(nome, `endereço antigo não redirecionou: ${p.url()}`);

  // mapa de habilidades: uma caixinha por missão; as que têm aula viram link
  await p.goto(base + '#/mapa');
  await p.waitForTimeout(200);
  if (!(await visivel('#v-mapa'))) falha(nome, 'mapa de habilidades não aparece em #/mapa');
  const mapa = await p.evaluate(() => ({
    nos: document.querySelectorAll('.grade-mapa .no').length,
    links: document.querySelectorAll('.grade-mapa a.no').length,
    missoes: TRILHAS.missoes.length,
    prontas: TRILHAS.missoes.filter(m => m.slug).length,
    m1: (document.querySelector('.grade-mapa a.no[href="#/aula/07-letras-no-lugar-de-numeros"]') || {}).className || '',
  }));
  if (mapa.nos !== mapa.missoes) falha(nome, `mapa com ${mapa.nos} missões (esperado ${mapa.missoes})`);
  if (mapa.links !== mapa.prontas) falha(nome, `mapa com ${mapa.links} missões clicáveis (esperado ${mapa.prontas})`);
  if (!/andamento/.test(mapa.m1)) falha(nome, `exercício feito na Aula 7 não aparece "em andamento" no mapa (${mapa.m1})`);

  // caixa de ferramentas: busca e revisão do dia (uma carta vencida hoje)
  await p.evaluate(() => {
    localStorage.setItem('md0_cartas', JSON.stringify({ 'D5-estimativa-fermi': { em: new Date().toISOString() } }));
    localStorage.setItem('md0_revisoes', JSON.stringify({ 'carta:D5-estimativa-fermi': { proxima: Caixa.hoje(), intervalo: 1 } }));
  });
  await p.goto(base + '#/caixa');
  await p.reload();
  await p.waitForTimeout(200);
  if (!(await visivel('#v-caixa'))) falha(nome, 'caixa de ferramentas não aparece em #/caixa');
  if ((await p.textContent('#bolha-rev')).trim() !== '1') falha(nome, 'contador de revisões do cabeçalho não mostra 1');
  const nCartas = await p.evaluate(() => Object.keys(CARTAS).length);
  if ((await p.locator('.mini-carta').count()) !== nCartas) falha(nome, 'caixa não lista todas as cartas');
  await p.fill('#busca-ferramenta', 'litros');
  const visiveis = await p.locator('.mini-carta:not([hidden])').count();
  if (!visiveis || visiveis === nCartas) falha(nome, `busca "litros" mostrou ${visiveis} de ${nCartas} cartas`);
  await p.click('.revisao .virar');
  await p.click('.revisao .lembrei');
  const aviso = await p.textContent('.aviso-rev').catch(() => '');
  if (!/volta em 3 dias/.test(aviso)) falha(nome, `revisão: "lembrei" não reagendou para 3 dias (${aviso})`);
  if (await p.evaluate(() => Caixa.paraHoje().length) !== 0) falha(nome, 'revisão respondida continua para hoje');

  await p.goto(base + '#/rota/que-nao-existe');
  if (!(await visivel('#v-inicio'))) falha(nome, 'rota desconhecida não volta ao início');

  // celular: nenhuma visão rola para o lado
  await p.setViewportSize({ width: 375, height: 800 });
  for (const r of ['#/', '#/nivel/1', '#/nivel/3', '#/mapa', '#/caixa', '#/aula/17-vetores-e-matrizes', '#/aula/d5-unidades-e-estimativa']) {
    await p.goto(base + r);
    await p.waitForTimeout(300);
    const sobra = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (sobra > 0) falha(nome, `transborda ${sobra}px na horizontal no celular em ${r}`);
  }

  for (const e of erros) falha(nome, `erro de JavaScript: ${e}`);
  console.log(`${falhas.some(f => f.startsWith(nome)) ? '✘' : '✔'} ${nome}`);
  await p.close();
}

(async () => {
  checaLinks();
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  // AULAS=13,14 node tests/verifica.js → só as aulas cujo nome começa com esses números
  const filtro = (process.env.AULAS || '').split(',').filter(Boolean);
  const aulas = fs.readdirSync(path.join(RAIZ, 'aulas')).sort()
    .filter(a => !filtro.length || filtro.some(f => a.startsWith(f)));
  for (const slug of aulas) {
    const url = 'file://' + path.join(RAIZ, 'aulas', slug, 'index.html');
    const p = await browser.newPage();
    const erros = [];
    p.on('pageerror', e => erros.push(e.message));
    await p.goto(url);

    const textoQuebrado = async (onde) => {
      const t = await p.evaluate(() => document.querySelector('.wrap').innerText);
      for (const bad of ['NaN', 'undefined', 'Infinity', ' + -', '[object']) if (t.includes(bad)) falha(slug, `"${bad}" no texto (${onde})`);
    };
    await textoQuebrado('carga');

    // anatomia Head First: toda aula tem as caixas de conversa com o aluno
    for (const [sel, nomeCx] of [['.guru', 'o Guru'], ['.idiota', 'Não existe pergunta idiota'], ['.cuidado', 'Cuidado'], ['.pontos', 'Pontos importantes']]) {
      if (!(await p.locator(sel).count())) falha(slug, `falta a caixa "${nomeCx}"`);
    }
    const num = await p.locator('.aula-num').textContent().catch(() => '');
    const nAula = parseInt(slug, 10);
    const missao = (slug.match(/^([a-z]\d+)-/) || [])[1];
    const esperado = missao ? '^MISSÃO ' + missao.toUpperCase() + ' ' : nAula > 30 ? '^ELETIVA ' + (nAula - 30) + ' de 10 ' : '^AULA ' + nAula + ' de 30 ';
    if (!new RegExp(esperado).test((num || '').trim())) falha(slug, `cabeçalho "${(num || '').trim()}" não bate com a pasta`);

    const labs = await p.locator('div.lab').count();
    if (labs !== 6) falha(slug, `${labs} laboratórios (esperado 6)`);

    for (const r of await p.locator('.lab input[type=range]').all()) {
      for (const attr of ['min', 'max', 'value']) {
        const v = await r.getAttribute(attr);
        await r.evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }, v);
      }
    }
    for (const b of await p.locator('.lab button').all()) { try { await b.click({ timeout: 1500 }); } catch (e) {} }
    await p.waitForTimeout(3000);
    await textoQuebrado('após mexer nos labs');

    // desenho que existe mas não aparece: elemento criado dentro de <svg> fora do namespace SVG
    const foraNS = await p.evaluate(() => [...document.querySelectorAll('svg *')].filter(e => e.namespaceURI !== 'http://www.w3.org/2000/svg').length);
    if (foraNS) falha(slug, `${foraNS} elementos dentro de <svg> fora do namespace SVG (ficam invisíveis)`);

    // "preveja e confira": um aluno que erra tudo precisa conseguir terminar 20 problemas sorteados
    const pcs = await p.evaluate(() => [...document.querySelectorAll('.pc-caixa')].map(c => {
      const id = c.id.replace(/-caixa$/, ''), ruins = [];
      for (let n = 0; n < 20; n++) {
        document.getElementById(id + '-novo').click();
        for (let k = 0; k < 10; k++) {
          const ab = c.querySelector('.pc-passo:not(.pc-ok)'); if (!ab) break;
          ab.querySelectorAll('input').forEach(i => { i.value = '99999'; });
          ab.querySelector('.pc-conf').click(); ab.querySelector('.pc-conf').click();
          const ver = ab.querySelector('.pc-ver'); if (!ver) { ruins.push('passo sem "Mostrar a resposta"'); break; }
          ver.click();
        }
        const t = c.textContent;
        if (/NaN|undefined|Infinity/.test(t) || !/Você acertou/.test(t)) ruins.push(t.slice(0, 120));
      }
      return [id, ruins];
    }));
    for (const [id, ruins] of pcs) if (ruins.length) falha(slug, `${id}: preveja-e-confira quebrou: ${ruins[0]}`);

    // acessibilidade: toda alça focável dentro de um laboratório precisa andar com as setas do teclado
    const nTecla = await p.locator('.lab svg [tabindex], .lab svg[tabindex]').count();
    for (let k = 0; k < nTecla; k++) {
      const alca = p.locator('.lab svg [tabindex], .lab svg[tabindex]').nth(k);
      const lab = await alca.evaluate(e => { e.focus(); const l = e.closest('.lab'); l.dataset.tk = '1'; return l.innerHTML; });
      let mudou = false;
      for (const tecla of ['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown']) {
        await p.keyboard.press(tecla);
        if (await p.evaluate(a => document.querySelector('.lab[data-tk]').innerHTML !== a, lab)) { mudou = true; break; }
      }
      await p.evaluate(() => document.querySelector('.lab[data-tk]').removeAttribute('data-tk'));
      if (!mudou) falha(slug, `alça ${k + 1} de laboratório não responde ao teclado`);
    }

    // exercícios: primeiro errado (não pode pontuar), depois certo (tem que pontuar)
    const ids = await p.locator('.ex').evaluateAll(els => els.map(e => e.id));
    if (ids.length !== 6) falha(slug, `${ids.length} exercícios (esperado 6)`);
    for (const id of ids) {
      if (await p.locator(`#${id} .alts`).count()) {
        const certa = await p.locator(`#${id} .alts`).getAttribute('data-r');
        const nAlts = await p.locator(`#${id} .alt`).count();
        if (nAlts !== 4) falha(slug, `${id}: ${nAlts} alternativas (esperado 4)`);
        // toda alternativa errada precisa explicar o próprio erro
        for (let i = 0; i < nAlts; i++) {
          if (String(i) === certa) continue;
          await p.click(`#${id} .alt[data-i="${i}"]`);
          const t = (await p.textContent(`#${id} .fb`)).trim();
          if (!t.startsWith('✘') || /undefined/.test(t) || t.length < 12) falha(slug, `${id}: alternativa ${i} sem explicação do erro`);
        }
        await p.click(`#${id} .alt[data-i="${certa}"]`);
      } else {
        const ins = await p.locator(`#${id} input[data-r]`).all();
        const sels = await p.locator(`#${id} select[data-r]`).all(); // "Quem faz o quê?"
        for (const i of ins) await i.fill('9999');
        for (const sl of sels) {
          const certo = await sl.getAttribute('data-r');
          const vals = await sl.locator('option').evaluateAll(os => os.map(o => o.value).filter(v => v !== ''));
          await sl.selectOption(vals.find(v => v !== certo));
        }
        await p.click(`#${id} button.check`);
        if (!(await p.textContent(`#${id} .fb`)).trim().startsWith('✘')) falha(slug, `${id}: resposta errada sem feedback de erro`);
        for (const i of ins) await i.fill(await i.getAttribute('data-r'));
        for (const sl of sels) await sl.selectOption(await sl.getAttribute('data-r'));
        await p.click(`#${id} button.check`);
      }
      if (!(await p.textContent(`#${id} .fb`)).trim().startsWith('✔')) falha(slug, `${id}: gabarito não aceito`);
    }
    // peças da missão (missao.js): aposta revela, código da solução passa nos testes, carta vai para a caixa
    for (const ap of await p.locator('[data-aposta]').all()) {
      await ap.locator('.palpites button').first().click();
      if (!(await ap.locator('.revela').isVisible())) falha(slug, 'aposta não revelou a resposta');
      if (!/Palpite certo|Surpresa/.test(await ap.locator('.resultado').textContent())) falha(slug, 'aposta sem resultado');
    }
    for (const cx of await p.locator('[data-codigo]').all()) {
      const nome = await cx.getAttribute('data-codigo');
      const sol = await cx.locator('script.solucao').textContent().catch(() => '');
      if (!sol.trim()) { falha(slug, `código ${nome}: sem solução completa para conferir`); continue; }
      await cx.locator('textarea').fill(sol);
      await cx.locator('button.rodar').click();
      await p.waitForFunction(c => !/rodando/.test(c.querySelector('pre.saida').textContent), await cx.elementHandle(), { timeout: 4000 }).catch(() => {});
      const said = await cx.locator('pre.saida').textContent();
      if (!/Todos os \d+ testes passaram/.test(said)) falha(slug, `código ${nome}: a solução não passa nos testes — ${said.slice(0, 160)}`);
      await cx.locator('textarea').fill('while(true){}');
      await cx.locator('button.rodar').click();
      await p.waitForFunction(c => /demorou|Erro/.test(c.querySelector('pre.saida').textContent), await cx.elementHandle(), { timeout: 5000 })
        .catch(() => falha(slug, `código ${nome}: laço infinito não foi parado`));
    }
    for (const ct of await p.locator('[data-carta]').all()) {
      const b = ct.locator('button.guardar');
      if (!(await b.count())) { falha(slug, `carta ${await ct.getAttribute('data-carta')} não montou (id fora de cartas.js?)`); continue; }
      await b.click();
      if (!/Na sua caixa/.test(await b.textContent())) falha(slug, 'carta não foi guardada na caixa de ferramentas');
    }
    if (await p.locator('[data-jogo]').count() && !(await p.locator('[data-jogo] .jogo-barra').count())) falha(slug, 'laboratório-jogo sem a barra de meta e recorde');
    // desafios fora dos laboratórios: todo botão responde sem quebrar o texto
    for (const b of await p.locator('.desafio-lab button').all()) { try { await b.click({ timeout: 1500 }); } catch (e) {} }
    for (const d of await p.locator('.desafio-lab').all()) {
      const t = await d.innerText();
      if (/NaN|undefined|Infinity/.test(t)) falha(slug, `desafio com texto quebrado: ${t.slice(0, 100)}`);
    }

    const placar = await p.textContent('#pn');
    if (placar !== String(ids.length)) falha(slug, `placar ${placar}/${ids.length}`);

    await p.setViewportSize({ width: 375, height: 800 });
    await p.reload();
    if (!(await p.locator('.md0-barra').count())) falha(slug, 'aula aberta sozinha sem a barra de navegação do curso');
    const sobra = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (sobra > 0) falha(slug, `transborda ${sobra}px na horizontal no celular (375px)`);

    for (const e of erros) falha(slug, `erro de JavaScript: ${e}`);
    console.log(`${falhas.some(f => f.startsWith(slug)) ? '✘' : '✔'} ${slug}`);
    await p.close();
  }
  if (!filtro.length) await checaSPA(browser);
  await browser.close();
  if (falhas.length) { console.log('\nFalhas:\n- ' + falhas.join('\n- ')); process.exit(1); }
  console.log(`\nTudo certo: ${aulas.length} aulas verificadas.`);
})();
