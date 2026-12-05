/*
 * banco.js — acesso ao banco SQLite do aluno, guardado no próprio navegador.
 *
 *   Banco.disponivel        false quando o site é aberto como arquivo (file://)
 *                           ou o navegador não tem o que precisa; aí o curso
 *                           funciona como antes, só com localStorage.
 *   Banco.sql(sql, params)  → Promise com as linhas (objetos).
 *   Banco.lote(comandos)    → Promise; vários comandos numa transação.
 *   Banco.info()            → Promise { modo: "opfs" | "indexeddb" }.
 *
 * O armazenamento OPFS só aceita um dono por vez. Por isso uma única aba —
 * a "líder", escolhida com a Web Locks API — abre o worker com o banco; as
 * outras abas (e a aula aberta dentro do quadro da página inicial) mandam os
 * pedidos para ela por um BroadcastChannel. Se a líder fecha, outra assume.
 */
window.Banco = (function () {
  "use strict";

  var script = document.currentScript;
  var urlWorker = script ? new URL("banco-worker.mjs", script.src).href : "";

  var disponivel = !!(urlWorker && location.protocol !== "file:" && window.isSecureContext
    && window.Worker && window.BroadcastChannel && navigator.locks && window.crypto && crypto.subtle);

  var meuId = Math.random().toString(36).slice(2) + Date.now().toString(36);
  var seq = 0;
  var pendentes = {};          // id → {ok, falha, msg, enviado}
  var souLider = false;
  var worker = null;
  var canal = null;
  var vistos = {};             // pedidos de outras abas já entregues ao worker (só na líder)

  function novoId() { return meuId + ":" + (++seq); }

  function responder(id, dados) {
    var p = pendentes[id];
    if (!p) return;
    delete pendentes[id];
    if (dados.ok) p.ok(dados); else p.falha(new Error(dados.erro || "Erro no banco"));
  }

  function tornarLider() {
    souLider = true;
    worker = new Worker(urlWorker, { type: "module" });
    worker.onmessage = function (ev) {
      var d = ev.data || {};
      var origem = d.id && d.id.split(":")[0];
      if (origem === meuId) responder(d.id, d);
      else canal.postMessage({ para: origem, resposta: d });
    };
    // pedidos que ficaram esperando uma líder: agora vão direto
    Object.keys(pendentes).forEach(function (id) { enviar(id); });
  }

  function enviar(id) {
    var p = pendentes[id];
    if (!p) return;
    p.enviado = Date.now();
    var msg = Object.assign({ id: id }, p.msg);
    if (souLider) worker.postMessage(msg);
    else canal.postMessage({ para: "lider", pedido: msg });
  }

  if (disponivel) {
    canal = new BroadcastChannel("md0-banco");
    canal.onmessage = function (ev) {
      var d = ev.data || {};
      if (d.para === "lider" && souLider && d.pedido) {
        if (vistos[d.pedido.id]) return;      // reenvio de um pedido que já está sendo feito
        vistos[d.pedido.id] = Date.now();
        worker.postMessage(d.pedido);
      }
      else if (d.para === meuId && d.resposta) responder(d.resposta.id, d.resposta);
    };
    // segura a trava enquanto a página estiver aberta; ao fechar, outra aba assume
    navigator.locks.request("md0-banco-lider", function () {
      tornarLider();
      return new Promise(function () {});
    });
    // pedido sem resposta (a líder fechou no meio): manda de novo
    setInterval(function () {
      var agora = Date.now();
      Object.keys(vistos).forEach(function (id) { if (agora - vistos[id] > 60000) delete vistos[id]; });
      Object.keys(pendentes).forEach(function (id) {
        var p = pendentes[id];
        if (!souLider && p.enviado && agora - p.enviado > 4000) enviar(id);
      });
    }, 1000);
  }

  function pedir(msg) {
    if (!disponivel) return Promise.reject(new Error("Banco indisponível neste modo (abra o curso pelo site)."));
    return new Promise(function (ok, falha) {
      var id = novoId();
      pendentes[id] = { ok: ok, falha: falha, msg: msg, enviado: 0 };
      enviar(id);
    });
  }

  return {
    disponivel: disponivel,
    sql: function (sql, params) {
      return pedir({ tipo: "sql", sql: sql, params: params || [] }).then(function (d) { return d.linhas; });
    },
    lote: function (comandos) {
      return pedir({ tipo: "lote", comandos: comandos }).then(function (d) { return d.linhas; });
    },
    info: function () {
      return pedir({ tipo: "info" }).then(function (d) { return { modo: d.modo }; });
    },
  };
})();
