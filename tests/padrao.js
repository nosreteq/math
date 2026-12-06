// Padrão de excelência e pré-requisitos (PLANO.md, seções 7 e 10). Não precisa de navegador:
//   node tests/padrao.js
//
// FALHA (sai com erro) quando:
//  - o mapa de trilhas (assets/trilhas.js) está inconsistente: missão repetida, requisito que
//    não existe, ciclo, requisito de nível mais alto que a missão, pasta de aula inexistente,
//    aula pronta fora do catálogo (assets/catalogo.js);
//  - uma aula usa um termo-chave que nasce numa missão que não está entre os seus
//    pré-requisitos (diretos ou por tabela);
//  - o quadro "Você já sabe" cita uma aula que não é pré-requisito.
//
// AVISA (não falha) sobre as peças da missão de sete movimentos que ainda faltam em cada aula
// (problema do dia, jogo com meta, aposta, sorteio, laboratório de código, carta da ferramenta).
// A fase F2 do plano zera esses avisos aula por aula. PADRAO_ESTRITO=1 transforma aviso em falha.
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
global.window = {};
require(path.join(RAIZ, 'assets/catalogo.js'));
const T = require(path.join(RAIZ, 'assets/trilhas.js'));
const CAT = window.CATALOGO;

const falhas = [], avisos = {};
const falha = (onde, msg) => falhas.push(`${onde}: ${msg}`);
const avisa = (onde, msg) => (avisos[onde] = avisos[onde] || []).push(msg);

// ---------- 1. o mapa de trilhas ----------
const ids = new Set();
for (const m of T.missoes) {
  if (ids.has(m.id)) falha('trilhas.js', `missão ${m.id} repetida`);
  ids.add(m.id);
  if (!T.trilhas.some(t => t.id === m.id[0])) falha('trilhas.js', `${m.id}: trilha ${m.id[0]} não existe`);
  if (!(m.nivel >= 1 && m.nivel <= 5)) falha('trilhas.js', `${m.id}: nível ${m.nivel} inválido`);
  if (m.slug && !fs.existsSync(path.join(RAIZ, 'aulas', m.slug, 'index.html'))) falha('trilhas.js', `${m.id}: pasta aulas/${m.slug} não existe`);
}
for (const m of T.missoes) {
  for (const r of m.requisitos) {
    const rm = T.missao(r);
    if (!rm) { falha('trilhas.js', `${m.id}: requisito ${r} não existe`); continue; }
    if (rm.nivel > m.nivel) falha('trilhas.js', `${m.id} (nível ${m.nivel}) depende de ${r}, que é de um nível mais alto (${rm.nivel})`);
  }
  if (T.fechamento(m.id).includes(m.id)) falha('trilhas.js', `${m.id}: ciclo de pré-requisitos`);
}
const slugsCatalogo = new Set(CAT.flatMap(nv => nv.aulas.map(a => a.slug).filter(Boolean)));
for (const d of fs.readdirSync(path.join(RAIZ, 'aulas'))) {
  if (!slugsCatalogo.has(d)) falha('catalogo.js', `aula ${d} existe mas não está no catálogo`);
  if (!T.daAula(d).length) falha('trilhas.js', `aula ${d} não pertence a nenhuma missão`);
}
for (const s of slugsCatalogo) if (!fs.existsSync(path.join(RAIZ, 'aulas', s))) falha('catalogo.js', `${s} no catálogo sem pasta`);

// ---------- 2. termos-chave e "Você já sabe" ----------
// texto que o aluno lê: sem <style>, sem código; trechos marcados como "adiante" (prévia do que
// vem depois, com o nome da aula) não contam como uso
function texto(html) {
  return html
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<(\w+)[^>]*data-adiante[^>]*>[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ');
}
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function padraoTermo(t) {
  // palavra inteira, sem diferenciar maiúsculas (exceto siglas e símbolos)
  const sigla = /^[A-ZΣ]{1,4}$/.test(t) || t === 'ln';
  const b = /^[\wÀ-ú]/.test(t) ? '(?<![\\wÀ-ú])' : '', e = /[\wÀ-ú]$/.test(t) ? '(?![\\wÀ-ú])' : '';
  return new RegExp(b + esc(t) + e, sigla ? '' : 'i');
}
const slugNum = {}, posicao = {};
let k = 0;
for (const nv of CAT) for (const a of nv.aulas) if (a.slug) {
  posicao[a.slug] = k++;
  if (typeof a.n === 'number') slugNum[a.n] = a.slug;
}
// aulas citadas num trecho: "Aula 19", "Aulas 22 e 23", "Eletiva 6"
function citadas(trecho) {
  const r = [];
  for (const x of trecho.matchAll(/Aulas? ((?:\d+(?:, | e )?)+)/g)) x[1].split(/, | e /).map(Number).filter(Boolean).forEach(n => slugNum[n] && r.push(slugNum[n]));
  for (const x of trecho.matchAll(/Eletiva (\d+)/g)) if (slugNum[30 + +x[1]]) r.push(slugNum[30 + +x[1]]);
  return r;
}
// quem ensina cada termo (um termo pode nascer em mais de uma missão)
const ensinadoPor = {};
for (const m of T.missoes) for (const t of m.ensina) (ensinadoPor[t] = ensinadoPor[t] || []).push(m);

const aulas = fs.readdirSync(path.join(RAIZ, 'aulas')).sort();
for (const slug of aulas) {
  const html = fs.readFileSync(path.join(RAIZ, 'aulas', slug, 'index.html'), 'utf8');
  const minhas = T.daAula(slug);
  if (!minhas.length) continue;
  const permitidas = new Set(minhas.map(m => m.id));
  for (const m of minhas) T.fechamento(m.id).forEach(x => permitidas.add(x));
  // o rodapé ("Próxima aula: …") não conta
  const txt = texto(html.replace(/<footer[\s\S]*?<\/footer>/g, ' '));
  const frases = txt.split(/(?<=[.!?])\s+/);

  for (const [termo, origens] of Object.entries(ensinadoPor)) {
    if (origens.some(m => permitidas.has(m.id))) continue;
    const r = padraoTermo(termo);
    for (const f of frases) {
      if (!r.test(f)) continue;
      // prévia: a frase cita, pelo número, uma aula MAIS ADIANTE que ensina o termo
      const cit = citadas(f);
      if (cit.some(s => posicao[s] > posicao[slug] && T.daAula(s).some(m => origens.includes(m)))) continue;
      const i = f.search(r);
      falha(slug, `usa "${termo}" (ensinado em ${origens.map(m => m.id + ' ' + m.nome).join(' / ')}), que não é pré-requisito — "…${f.slice(Math.max(0, i - 60), i + termo.length + 60).trim()}…"`);
      break;
    }
  }

  const voltou = (html.match(/<div class="voltou">([\s\S]*?)<\/div>/) || [])[1];
  if (!voltou) falha(slug, 'falta o quadro "Você já sabe"');
  else {
    if (!/Você já sabe/.test(voltou)) falha(slug, 'o quadro de abertura não começa com "Você já sabe"');
    const nums = [...texto(voltou).matchAll(/Aulas? ((?:\d+(?:, | e )?)+)/g)].flatMap(x => x[1].split(/, | e /).map(Number)).filter(Boolean);
    for (const n of nums) {
      const s = slugNum[n];
      if (!s) { falha(slug, `"Você já sabe" cita a Aula ${n}, que não existe`); continue; }
      if (!T.daAula(s).some(x => permitidas.has(x.id))) falha(slug, `"Você já sabe" cita a Aula ${n} (${T.daAula(s).map(x => x.id).join('/')}), que não é pré-requisito`);
    }
  }

  // ---------- 3. as peças da missão (avisos) ----------
  const conta = sel => (html.match(new RegExp(sel, 'g')) || []).length;
  const pecas = [
    ['data-problema-do-dia', 'problema do dia'],
    ['data-jogo', 'laboratório-jogo com meta'],
    ['data-aposta', 'aposta antes da revelação'],
    ['data-sorteio', 'número sorteado'],
    ['data-codigo', 'laboratório de código'],
    ['data-carta', 'carta da ferramenta'],
  ];
  for (const [attr, nome] of pecas) if (!conta(attr + '[\\s=>]')) avisa(slug, 'falta ' + nome);
  const tipos = [...html.matchAll(/class="ex"[^>]*data-tipo="([^"]+)"/g)].map(x => x[1]);
  if (tipos.length) {
    const n = t => tipos.filter(x => x.split(/\s+/).includes(t)).length;
    if (n('aplicar') < 3) avisa(slug, `exercícios de aplicar ou analisar: ${n('aplicar')} (mínimo 3)`);
    if (n('cotidiano') < 2) avisa(slug, `exercícios com situação do cotidiano: ${n('cotidiano')} (mínimo 2)`);
    if (n('desafio') < 1) avisa(slug, 'falta um desafio de dois passos');
  } else avisa(slug, 'falta marcar os exercícios com data-tipo (aplicar, cotidiano, desafio)');
}

// ---------- relatório ----------
const nAvisos = Object.keys(avisos).length;
const prontas = aulas.filter(a => !avisos[a]);
console.log(`Padrão de sete movimentos: ${prontas.length} de ${aulas.length} aulas completas${prontas.length ? ' (' + prontas.join(', ') + ')' : ''}.`);
if (nAvisos && process.env.PADRAO_DETALHE) for (const [a, l] of Object.entries(avisos)) console.log(`  ⚠ ${a}: ${l.join('; ')}`);
else if (nAvisos) console.log(`  ⚠ ${nAvisos} aulas ainda sem todas as peças (fase F2). PADRAO_DETALHE=1 lista o que falta.`);
if (process.env.PADRAO_ESTRITO) for (const [a, l] of Object.entries(avisos)) falha(a, l.join('; '));
if (falhas.length) { console.log('\nFalhas:\n- ' + falhas.join('\n- ')); process.exit(1); }
console.log(`Mapa de trilhas e pré-requisitos: tudo certo (${T.missoes.length} missões, ${aulas.length} aulas).`);
