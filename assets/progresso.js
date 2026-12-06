/*
 * Progresso.js — salva e restaura o avanço do aluno nas aulas.
 *
 * Sem conta: guarda só neste navegador (localStorage), como sempre foi.
 * Com conta (auth.js): cada resposta vira uma linha no banco SQLite do
 * navegador (banco.js) — base da área "Meu desempenho" —, e o localStorage
 * passa a ser só um cache rápido, separado por aluno.
 *
 * Uso em cada aula:
 *   Progresso.marcar("01-multiplos-divisores-e-primos", "ex1");     // acertou
 *   Progresso.tentativa("01-multiplos-divisores-e-primos", "ex1", ok); // cada resposta
 *   Progresso.carregar("01-multiplos-divisores-e-primos").then(function(feitos){ ... });
 *
 * Sincronizar entre aparelhos pela API de server/ fica para uma etapa futura
 * (PLANO.md, seção 9.2).
 */
window.Progresso = (function () {
  "use strict";

  var PREFIXO_ANONIMO = "md0_progresso_";
  var TOTAL_EX = 6;
  var abertaEm = Date.now();

  // Reestruturação em 30 aulas: o progresso das aulas que mudaram de número
  // (com os mesmos exercícios) é copiado uma vez para o endereço novo. As
  // aulas antigas 9, 10 e 17 foram divididas e ganharam exercícios novos,
  // então não entram aqui.
  var MIGRACAO_30 = {
    "01-o-que-e-uma-funcao": "07-letras-no-lugar-de-numeros",
    "02-desenhar-numeros-no-papel": "09-o-plano-e-a-reta",
    "03-angulos-e-o-circulo": "11-angulos-circulo-e-pi",
    "04-seno-e-cosseno": "15-trigonometria",
    "05-ondas": "16-ondas",
    "06-setas-e-tabelas-de-numeros": "17-vetores-e-matrizes",
    "07-equacoes-a-balanca": "08-equacoes-e-inequacoes",
    "08-sistemas-de-equacoes": "10-sistemas-de-equacoes",
    "11-projecao-e-minimos-quadrados": "23-projecao-e-minimos-quadrados",
    "12-decomposicao-de-sinais-em-ondas": "24-fourier",
    "15-a-inclinacao-em-cada-ponto": "19-limites-e-a-derivada",
    "16-somando-fatias": "20-a-integral"
  };
  (function migrar() {
    try {
      if (localStorage.getItem("md0_migracao_30")) return;
      Object.keys(MIGRACAO_30).forEach(function (antigo) {
        var v = localStorage.getItem(PREFIXO_ANONIMO + antigo);
        var novo = PREFIXO_ANONIMO + MIGRACAO_30[antigo];
        if (v && !localStorage.getItem(novo)) localStorage.setItem(novo, v);
      });
      localStorage.setItem("md0_migracao_30", "1");
    } catch (e) { /* sem localStorage: nada a migrar */ }
  })();

  function aluno() { return window.Auth && Auth.estaLogado() ? Auth.usuario() : null; }
  function prefixo(idAluno) {
    if (idAluno === undefined) { var a = aluno(); idAluno = a ? a.id : null; }
    return idAluno ? "md0_a" + idAluno + "_progresso_" : PREFIXO_ANONIMO;
  }
  // chave do cache de uma aula para quem está usando agora (spa.js lê por aqui)
  function chave(aulaId) { return prefixo() + aulaId; }

  function lerLocal(aulaId, pref) {
    try {
      var raw = localStorage.getItem((pref || prefixo()) + aulaId);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }
  function salvarLocal(aulaId, itens, pref) {
    try { localStorage.setItem((pref || prefixo()) + aulaId, JSON.stringify(itens)); } catch (e) { /* cheio ou bloqueado */ }
  }

  function agora() { return new Date().toISOString(); }

  function marcar(aulaId, itemId) {
    var itens = lerLocal(aulaId);
    if (itens.indexOf(itemId) === -1) {
      itens.push(itemId);
      salvarLocal(aulaId, itens);
    }
    var a = aluno();
    if (!a) return;
    var feitos = itens.filter(function (i) { return /^ex\d+$/.test(i); }).length;
    // situação da missão: em andamento ou feita, com o acerto de primeira
    Banco.sql(
      "SELECT COUNT(*) AS itens, SUM(primeira) AS certos FROM (" +
      " SELECT item, (SELECT acertou FROM tentativas t2 WHERE t2.aluno_id = t.aluno_id AND t2.missao = t.missao AND t2.item = t.item ORDER BY id LIMIT 1) AS primeira" +
      " FROM tentativas t WHERE aluno_id = ? AND missao = ? AND item LIKE 'ex%' GROUP BY item)", [a.id, aulaId]
    ).then(function (r) {
      var pct = r[0].itens ? r[0].certos / r[0].itens : null;
      var feita = feitos >= TOTAL_EX;
      return Banco.sql(
        "INSERT INTO missoes (aluno_id, missao, estado, acerto_primeira, concluida_em) VALUES (?, ?, ?, ?, ?)" +
        " ON CONFLICT(aluno_id, missao) DO UPDATE SET estado = excluded.estado, acerto_primeira = excluded.acerto_primeira," +
        " concluida_em = COALESCE(missoes.concluida_em, excluded.concluida_em)",
        [a.id, aulaId, feita ? "feita" : "em andamento", pct, feita ? agora() : null]);
    }).catch(function () { /* banco fora do ar: o cache local já guardou */ });
  }

  function tentativa(aulaId, itemId, acertou) {
    var a = aluno();
    if (!a) return;
    Banco.sql("INSERT INTO tentativas (aluno_id, missao, item, acertou, tempo_ms, quando) VALUES (?, ?, ?, ?, ?, ?)",
      [a.id, aulaId, itemId, acertou ? 1 : 0, Date.now() - abertaEm, agora()])
      .catch(function () { /* sem banco: segue só com o cache */ });
  }

  function carregar(aulaId) {
    var local = lerLocal(aulaId);
    var a = aluno();
    if (!a) return Promise.resolve(local);
    return Banco.sql("SELECT DISTINCT item FROM tentativas WHERE aluno_id = ? AND missao = ? AND acertou = 1", [a.id, aulaId])
      .then(function (r) {
        var unidos = local.slice();
        r.forEach(function (l) { if (unidos.indexOf(l.item) === -1) unidos.push(l.item); });
        salvarLocal(aulaId, unidos);
        return unidos;
      })
      .catch(function () { return local; });
  }

  // a primeira conta do navegador herda o que foi feito antes de existir conta
  function importarAnonimo(idAluno) {
    var comandos = [], quando = agora();
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k.indexOf(PREFIXO_ANONIMO) !== 0) continue;
      var aulaId = k.slice(PREFIXO_ANONIMO.length);
      lerLocal(aulaId, PREFIXO_ANONIMO).forEach(function (item) {
        comandos.push({ sql: "INSERT INTO tentativas (aluno_id, missao, item, acertou, tempo_ms, quando) VALUES (?, ?, ?, 1, NULL, ?)",
          params: [idAluno, aulaId, item, quando] });
      });
    }
    return comandos.length ? Banco.lote(comandos) : Promise.resolve();
  }

  // refaz o cache local do aluno a partir do banco (ao entrar ou ao abrir o site)
  function sincronizarCache() {
    var a = aluno();
    if (!a) return Promise.resolve();
    var pref = prefixo(a.id);
    return Banco.sql("SELECT DISTINCT missao, item FROM tentativas WHERE aluno_id = ? AND acertou = 1", [a.id]).then(function (r) {
      var por = {};
      r.forEach(function (l) { (por[l.missao] = por[l.missao] || []).push(l.item); });
      Object.keys(por).forEach(function (m) { salvarLocal(m, por[m], pref); });
      return window.Caixa ? Caixa.sincronizar() : null;
    }).then(function () {
      try { window.dispatchEvent(new Event("md0-progresso")); } catch (e) { /* navegador antigo */ }
    }).catch(function () {});
  }

  function limparCache(idAluno) {
    var pref = prefixo(idAluno);
    for (var i = localStorage.length - 1; i >= 0; i--) {
      var k = localStorage.key(i);
      if (k && k.indexOf(pref) === 0) localStorage.removeItem(k);
    }
  }

  // ---------- tempo de estudo: só conta com a aula visível ----------
  // cada trecho visível vira uma linha em "sessoes"; esconder a aba fecha o trecho
  function sessoes() {
    var m = location.pathname.match(/\/aulas\/([^/]+)\//);
    var a = aluno();
    if (!m || !a) return;
    var id = null;
    function abrir() {
      var t = agora();
      Banco.sql("INSERT INTO sessoes (aluno_id, missao, inicio, fim) VALUES (?, ?, ?, ?) RETURNING id", [a.id, m[1], t, t])
        .then(function (r) { id = r[0].id; }).catch(function () {});
    }
    function fechar() {
      if (id) Banco.sql("UPDATE sessoes SET fim = ? WHERE id = ?", [agora(), id]).catch(function () {});
    }
    if (document.visibilityState === "visible") abrir();
    setInterval(function () { if (document.visibilityState === "visible") fechar(); }, 30000);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") { fechar(); id = null; } else abrir();
    });
  }
  // auth.js carrega depois deste arquivo nas aulas: espera a página
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", sessoes);
  else setTimeout(sessoes, 0);

  return {
    marcar: marcar,
    tentativa: tentativa,
    carregar: carregar,
    chave: chave,
    importarAnonimo: importarAnonimo,
    sincronizarCache: sincronizarCache,
    limparCache: limparCache,
    apiBase: "",
  };
})();
