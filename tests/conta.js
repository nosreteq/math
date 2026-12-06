// Teste da conta do aluno, do banco SQLite do navegador e da área "Meu desempenho".
//
// O banco não funciona com o site aberto como arquivo (file://), então este teste
// sobe um servidor local com os tipos certos (.mjs, .wasm) e usa um navegador de
// verdade: cria conta, entra, erra a senha, responde exercícios na aula aberta
// sozinha e dentro do quadro do curso, recarrega, abre duas abas, exporta, apaga
// e importa — conferindo no banco e na tela a cada passo.
//
//   node tests/conta.js
//   CHROMIUM_PATH=/caminho/chromium node tests/conta.js
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm',
  '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.md': 'text/plain; charset=utf-8' };

function servidor() {
  return new Promise((ok) => {
    const s = http.createServer((req, res) => {
      const url = decodeURIComponent(req.url.split('?')[0]);
      let arq = path.normalize(path.join(RAIZ, url));
      if (!arq.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
      if (fs.existsSync(arq) && fs.statSync(arq).isDirectory()) arq = path.join(arq, 'index.html');
      fs.readFile(arq, (e, d) => {
        if (e) { res.writeHead(404); return res.end('não achei'); }
        res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arq)] || 'application/octet-stream' });
        res.end(d);
      });
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  });
}

const falhas = [];
function confere(cond, msg) { console.log((cond ? '  ✔ ' : '  ✘ ') + msg); if (!cond) falhas.push(msg); }

(async () => {
  const srv = await servidor();
  const BASE = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1100, height: 900 } });
  const erros = [];
  ctx.on('page', (p) => p.on('pageerror', (e) => erros.push(e.message)));
  const p = await ctx.newPage();
  p.on('pageerror', (e) => erros.push(e.message));

  const sql = (pg, q, params) => pg.evaluate(([q, params]) => Banco.sql(q, params), [q, params || []]);
  const AULA = '01-multiplos-divisores-e-primos';
  const URL_AULA = BASE + '/aulas/' + AULA + '/index.html';

  // responde um exercício de conta: primeiro errado (opcional), depois certo
  async function responder(pg, ex, errarAntes) {
    const ins = pg.locator('#' + ex + ' input[data-r]');
    const n = await ins.count();
    if (errarAntes) {
      for (let i = 0; i < n; i++) await ins.nth(i).fill('9999');
      await pg.click('#' + ex + ' button.check');
    }
    for (let i = 0; i < n; i++) await ins.nth(i).fill(await ins.nth(i).getAttribute('data-r'));
    await pg.click('#' + ex + ' button.check');
  }
  // espera o banco gravar (as gravações são assíncronas)
  async function espera(pg, q, params, cond, msg) {
    for (let i = 0; i < 40; i++) {
      const r = await sql(pg, q, params).catch(() => null);
      if (r && cond(r)) { confere(true, msg); return r; }
      await pg.waitForTimeout(150);
    }
    confere(false, msg + ' (tempo esgotado)');
    return null;
  }

  console.log('banco');
  await p.goto(BASE + '/index.html');
  confere(await p.evaluate(() => Banco.disponivel), 'banco disponível servido por http');
  const info = await p.evaluate(() => Banco.info());
  confere(info.modo === 'opfs' || info.modo === 'indexeddb', 'banco aberto (modo ' + info.modo + ')');

  console.log('progresso sem conta');
  await p.goto(URL_AULA);
  await responder(p, 'ex1', false);
  const anon = await p.evaluate((a) => localStorage.getItem('md0_progresso_' + a), AULA);
  confere(anon && anon.includes('ex1'), 'sem conta, o progresso fica no localStorage');

  console.log('criar conta');
  await p.goto(BASE + '/index.html#/');
  await p.click('#conta .md0-auth-chip');
  await p.click('.md0-auth-tabs [data-t=cadastro]');
  await p.fill('#md0-nome', 'Ana Teste');
  await p.fill('#md0-email', 'ana@exemplo.com');
  await p.fill('#md0-senha', '123');
  await p.click('.md0-auth-modal .enviar');
  await p.waitForTimeout(300);
  confere(/pelo menos 6/.test(await p.textContent('[data-msg]')), 'senha curta é recusada com explicação');
  await p.fill('#md0-senha', 'segredo1');
  await Promise.all([p.waitForNavigation(), p.click('.md0-auth-modal .enviar')]);
  confere((await p.textContent('#conta')).includes('Ana Teste'), 'depois de criar a conta, o nome aparece no cabeçalho');
  const aluno = (await sql(p, 'SELECT id, senha_hash, sal FROM alunos WHERE email = ?', ['ana@exemplo.com']))[0];
  confere(aluno && /^[0-9a-f]{64}$/.test(aluno.senha_hash) && aluno.senha_hash !== 'segredo1', 'a senha guardada é só o hash PBKDF2');
  const herdado = await sql(p, 'SELECT COUNT(*) AS n FROM tentativas WHERE aluno_id = ? AND missao = ? AND item = ?', [aluno.id, AULA, 'ex1']);
  confere(herdado[0].n === 1, 'a primeira conta herdou o progresso feito sem conta');

  console.log('e-mail repetido, sair, senha errada, entrar');
  await p.click('.md0-auth-user button');
  await p.waitForLoadState();
  await p.click('#conta .md0-auth-chip');
  await p.click('.md0-auth-tabs [data-t=cadastro]');
  await p.fill('#md0-nome', 'Outra'); await p.fill('#md0-email', 'ANA@exemplo.com'); await p.fill('#md0-senha', 'qualquer1');
  await p.click('.md0-auth-modal .enviar');
  await p.waitForTimeout(500);
  confere(/Já existe uma conta/.test(await p.textContent('[data-msg]')), 'não deixa criar duas contas com o mesmo e-mail');
  await p.click('.md0-auth-tabs [data-t=login]');
  await p.fill('#md0-email', 'ana@exemplo.com'); await p.fill('#md0-senha', 'errada99');
  await p.click('.md0-auth-modal .enviar');
  await p.waitForTimeout(800);
  confere(/não conferem/.test(await p.textContent('[data-msg]')), 'senha errada é recusada');
  await p.fill('#md0-senha', 'segredo1');
  await Promise.all([p.waitForNavigation(), p.click('.md0-auth-modal .enviar')]);
  confere(await p.evaluate(() => Auth.estaLogado()), 'entra com a senha certa');

  console.log('tentativas na aula aberta sozinha');
  await p.goto(URL_AULA);
  await responder(p, 'ex4', true);
  const t2 = await espera(p, 'SELECT acertou FROM tentativas WHERE aluno_id = ? AND missao = ? AND item = ? ORDER BY id', [aluno.id, AULA, 'ex4'],
    (r) => r.length === 2, 'grava as duas tentativas do ex4');
  if (t2) confere(t2[0].acertou === 0 && t2[1].acertou === 1, 'a errada e a certa ficam registradas, em ordem');
  await espera(p, 'SELECT COUNT(*) AS n FROM sessoes WHERE aluno_id = ?', [aluno.id], (r) => r[0].n >= 1, 'registra a sessão de estudo');

  console.log('dentro do quadro do curso (outra página falando com o mesmo banco)');
  await p.goto(BASE + '/index.html#/aula/' + AULA);
  const quadro = p.frameLocator('#quadro');
  await quadro.locator('#ex5 input[data-r]').first().waitFor();
  const r5 = await quadro.locator('#ex5 input[data-r]').first().getAttribute('data-r');
  await quadro.locator('#ex5 input[data-r]').first().fill(r5);
  await quadro.locator('#ex5 button.check').click();
  await espera(p, 'SELECT COUNT(*) AS n FROM tentativas WHERE aluno_id = ? AND item = ?', [aluno.id, 'ex5'], (r) => r[0].n === 1, 'a aula dentro do quadro grava no banco');

  console.log('duas abas');
  const p2 = await ctx.newPage();
  await p2.goto(BASE + '/index.html');
  const n2 = await sql(p2, 'SELECT COUNT(*) AS n FROM tentativas WHERE aluno_id = ?', [aluno.id]).catch((e) => e.message);
  confere(typeof n2 === 'object' && n2[0].n >= 4, 'a segunda aba lê o mesmo banco');
  await p2.close();

  console.log('área de desempenho');
  await p.goto(BASE + '/index.html#/desempenho');
  await p.waitForSelector('.dsp .tile');
  const tiles = await p.textContent('.dsp .tiles');
  confere(/3\s*de 252 exercícios feitos/.test(tiles.replace(/\s+/g, ' ')), 'mostra 3 exercícios feitos');
  confere((await p.textContent('.dsp')).includes('Aula 1 — Múltiplos'), 'lista a aula com atividade');
  confere((await p.textContent('.dsp')).includes('Exercício 4'), 'o ex4 (que teve erro) aparece em "Para revisar"');
  confere(await p.locator('.dsp .grafico svg path').count() >= 1, 'desenha a evolução semanal');

  console.log('recarregar');
  await p.reload();
  await p.waitForSelector('.dsp .tile');
  confere(/3\s*de 252/.test((await p.textContent('.dsp .tiles')).replace(/\s+/g, ' ')), 'os dados continuam depois de recarregar');

  console.log('exportar, apagar, importar');
  const [down] = await Promise.all([p.waitForEvent('download'), p.click('[data-exportar]')]);
  const arq = path.join(require('os').tmpdir(), 'md0-export-teste.json');
  await down.saveAs(arq);
  const exp = JSON.parse(fs.readFileSync(arq, 'utf8'));
  confere(exp.formato === 'md0-aluno' && exp.tentativas.length === 4 && !JSON.stringify(exp).includes('segredo1'), 'exporta as 4 tentativas, sem a senha');
  await p.click('[data-apagar-conta] summary');
  await p.fill('[data-senha-apagar]', 'errada99');
  await p.click('[data-apagar]');
  await p.waitForTimeout(800);
  confere(/incorreta/.test(await p.textContent('[data-msg-apagar]')), 'apagar a conta pede a senha certa');
  await p.fill('[data-senha-apagar]', 'segredo1');
  await p.click('[data-apagar]');
  await p.waitForFunction(() => !localStorage.getItem('md0_sessao')).catch(() => {});
  await p.waitForTimeout(1200);
  await p.waitForLoadState('load');
  const sobrou = await sql(p, 'SELECT (SELECT COUNT(*) FROM alunos) AS a, (SELECT COUNT(*) FROM tentativas) AS t');
  confere(sobrou[0].a === 0 && sobrou[0].t === 0, 'apagar a conta remove a conta e as tentativas');
  await p.goto(BASE + '/index.html#/desempenho');
  await p.setInputFiles('[data-importar]', arq);
  await p.waitForNavigation();
  const volta = await sql(p, 'SELECT COUNT(*) AS n FROM tentativas');
  confere(volta[0].n === 4 && await p.evaluate(() => Auth.estaLogado()), 'importar recria a conta com as 4 tentativas');
  await p.click('.md0-auth-user button');
  await p.waitForLoadState();
  const ok = await p.evaluate(() => Auth.login('ana@exemplo.com', 'segredo1').then(() => true, () => false));
  confere(ok, 'a conta importada entra com a mesma senha');
  await p.goto(BASE + '/index.html#/desempenho');
  await p.reload();
  await p.waitForSelector('.dsp .tile');
  await p.setInputFiles('[data-importar]', arq);
  await p.waitForTimeout(1500);
  const dup = await sql(p, 'SELECT COUNT(*) AS n FROM tentativas');
  confere(dup[0].n === 4, 'importar o mesmo arquivo de novo não duplica nada');

  confere(erros.length === 0, 'nenhum erro de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
  await browser.close();
  srv.close();
  if (falhas.length) { console.log('\nFalhas:\n- ' + falhas.join('\n- ')); process.exit(1); }
  console.log('\nTudo certo: conta, banco e desempenho.');
})();
