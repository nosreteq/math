/*
 * caixa.js — a caixa de ferramentas do aluno e a revisão do dia.
 *
 * Guarda, por aluno (ou anônimo, neste navegador):
 *   cartas    as cartas da ferramenta que o aluno guardou (ids de cartas.js)
 *   revisoes  quando rever cada carta ou cada missão concluída, com o intervalo
 *             da repetição espaçada: 1 → 3 → 7 → 21 dias → dominada
 *
 * Sem conta: só localStorage. Com conta: também nas tabelas "cartas" e
 * "revisoes" do banco do navegador (banco.js); sincronizar() refaz o cache
 * local a partir do banco (ao entrar ou ao importar os dados em outro navegador).
 */
window.Caixa = (function () {
  "use strict";

  var INTERVALOS = [1, 3, 7, 21];

  function aluno() { return window.Auth && Auth.estaLogado && Auth.estaLogado() ? Auth.usuario() : null; }
  function banco() { return aluno() && window.Banco && Banco.disponivel && Banco.disponivel(); }
  function chave(nome) { var a = aluno(); return (a ? "md0_a" + a.id + "_" : "md0_") + nome; }
  function ler(nome) {
    try { return JSON.parse(localStorage.getItem(chave(nome)) || "{}") || {}; } catch (e) { return {}; }
  }
  function gravar(nome, obj) {
    try { localStorage.setItem(chave(nome), JSON.stringify(obj)); } catch (e) { /* cheio ou bloqueado */ }
    try { window.dispatchEvent(new Event("md0-caixa")); } catch (e) { /* navegador antigo */ }
  }

  // datas como AAAA-MM-DD no fuso do aluno: a revisão vira no começo do dia dele
  function hoje() { return dia(new Date()); }
  function dia(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function somaDias(n) { var d = new Date(); d.setDate(d.getDate() + n); return dia(d); }

  function cartas() { return ler("cartas"); }
  function tem(id) { return !!cartas()[id]; }

  function agendar(item, intervalo) {
    var r = ler("revisoes");
    r[item] = { proxima: intervalo ? somaDias(intervalo) : null, intervalo: intervalo };
    gravar("revisoes", r);
    if (banco()) {
      Banco.sql("INSERT INTO revisoes (aluno_id, item, proxima, intervalo_dias) VALUES (?, ?, ?, ?)" +
        " ON CONFLICT(aluno_id, item) DO UPDATE SET proxima = excluded.proxima, intervalo_dias = excluded.intervalo_dias",
        [aluno().id, item, r[item].proxima || "dominada", intervalo || 0]).catch(function () {});
    }
  }

  function guardar(id) {
    if (tem(id)) return;
    var c = cartas(), quando = new Date().toISOString();
    c[id] = { em: quando };
    gravar("cartas", c);
    agendar("carta:" + id, INTERVALOS[0]);
    if (banco()) {
      Banco.sql("INSERT OR IGNORE INTO cartas (aluno_id, ferramenta, conquistada_em) VALUES (?, ?, ?)", [aluno().id, id, quando]).catch(function () {});
    }
  }

  // missão concluída (6 de 6 exercícios) entra na revisão uma vez
  function missaoConcluida(slug) {
    var r = ler("revisoes");
    if (!r["missao:" + slug]) agendar("missao:" + slug, INTERVALOS[0]);
  }

  function revisoes() { return ler("revisoes"); }
  function paraHoje() {
    var r = revisoes(), h = hoje();
    return Object.keys(r).filter(function (k) { return r[k].proxima && r[k].proxima <= h; })
      .sort(function (a, b) { return r[a].proxima < r[b].proxima ? -1 : r[a].proxima > r[b].proxima ? 1 : 0; });
  }
  // lembrou: sobe um degrau no intervalo (depois de 21 dias, fica dominada); esqueceu: volta para 1 dia
  function responder(item, lembrou) {
    var r = revisoes(), atual = (r[item] && r[item].intervalo) || 1, prox;
    if (!lembrou) prox = INTERVALOS[0];
    else {
      var i = INTERVALOS.indexOf(atual);
      prox = i === -1 || i === INTERVALOS.length - 1 ? 0 : INTERVALOS[i + 1];
    }
    agendar(item, prox);
    return prox;
  }

  function sincronizar() {
    if (!banco()) return Promise.resolve();
    var id = aluno().id;
    return Promise.all([
      Banco.sql("SELECT ferramenta, conquistada_em FROM cartas WHERE aluno_id = ?", [id]),
      Banco.sql("SELECT item, proxima, intervalo_dias FROM revisoes WHERE aluno_id = ?", [id])
    ]).then(function (res) {
      var c = {}, r = {};
      res[0].forEach(function (l) { c[l.ferramenta] = { em: l.conquistada_em }; });
      res[1].forEach(function (l) {
        r[l.item] = { proxima: l.proxima === "dominada" ? null : l.proxima, intervalo: l.intervalo_dias || 0 };
      });
      gravar("cartas", c);
      gravar("revisoes", r);
    }).catch(function () {});
  }

  return {
    INTERVALOS: INTERVALOS,
    cartas: cartas, tem: tem, guardar: guardar,
    missaoConcluida: missaoConcluida,
    revisoes: revisoes, paraHoje: paraHoje, responder: responder,
    sincronizar: sincronizar, hoje: hoje
  };
})();
