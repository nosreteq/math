/*
 * mapa.js — o mapa de habilidades (#/mapa) e a caixa de ferramentas (#/caixa).
 *
 * Mapa: as 8 trilhas × 5 níveis de trilhas.js. Cada missão aparece como
 *   ✅ feita · ✏️ em andamento · ▶ liberada (pré-requisitos feitos) ·
 *   🔒 recomendado fazer antes … · 🔜 em breve (aula ainda não escrita).
 * Nada é trancado de verdade: o cadeado é um conselho, não uma porta.
 *
 * Caixa: as cartas que o aluno guardou (cartas.js + caixa.js), com busca
 * ("tenho este problema, qual ferramenta?") e a revisão do dia.
 */
window.Mapa = (function () {
  "use strict";

  var T = window.TRILHAS, CARTAS = window.CARTAS || {};
  var TOTAL_EX = 6;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function feitos(slug) {
    try {
      var chave = window.Progresso && Progresso.chave ? Progresso.chave(slug) : "md0_progresso_" + slug;
      var itens = JSON.parse(localStorage.getItem(chave) || "[]");
      return Math.min(TOTAL_EX, itens.filter(function (id) { return /^ex\d+$/.test(id); }).length);
    } catch (e) { return 0; }
  }
  function tituloAula(slug) {
    var t = "";
    (window.CATALOGO || []).forEach(function (nv) { nv.aulas.forEach(function (a) { if (a.slug === slug) t = a.titulo; }); });
    return t;
  }

  // situação de cada missão
  function estados() {
    var est = {};
    T.missoes.forEach(function (m) {
      if (!m.slug) { est[m.id] = { tipo: "breve" }; return; }
      var f = feitos(m.slug);
      est[m.id] = { tipo: f >= TOTAL_EX ? "feita" : f ? "andamento" : null, feitos: f };
    });
    T.missoes.forEach(function (m) {
      var e = est[m.id];
      if (e.tipo) return;
      // requisito que ainda não existe ("em breve") não bloqueia ninguém
      var faltam = m.requisitos.filter(function (r) { var x = est[r]; return x && x.tipo !== "feita" && x.tipo !== "breve"; });
      e.tipo = faltam.length ? "bloqueada" : "liberada";
      e.faltam = faltam;
    });
    return est;
  }

  var ROTULO = { feita: "✅ feita", andamento: "✏️ em andamento", liberada: "▶ liberada", bloqueada: "🔒 faça antes", breve: "🔜 em breve" };

  function renderMapa(raiz) {
    var est = estados();
    var conta = { feita: 0, prontas: 0 };
    T.missoes.forEach(function (m) { if (m.slug) { conta.prontas++; if (est[m.id].tipo === "feita") conta.feita++; } });
    var sugestoes = T.missoes.filter(function (m) { return est[m.id].tipo === "andamento"; })
      .concat(T.missoes.filter(function (m) { return est[m.id].tipo === "liberada"; }).sort(function (a, b) { return a.nivel - b.nivel; }))
      .slice(0, 4);
    var revisar = window.Caixa ? Caixa.paraHoje().length : 0;

    var h = '<div class="wrap mapa">'
      + '<p class="rotulo">MAPA DE HABILIDADES</p>'
      + "<h1>8 trilhas × 5 níveis</h1>"
      + '<p class="resumo">Cada linha é uma área onde a matemática trabalha; cada coluna, quão fundo você vai. '
      + "Escolha qualquer missão liberada — a ordem dentro de um nível é sua.</p>"
      + '<div class="mapa-topo">'
      + '<div class="tile"><b>' + conta.feita + "</b><span>de " + conta.prontas + " missões feitas</span></div>"
      + '<a class="tile" href="#/caixa"><b>' + revisar + "</b><span>" + (revisar === 1 ? "revisão para hoje" : "revisões para hoje") + " → caixa de ferramentas</span></a>"
      + "</div>";
    if (sugestoes.length) {
      h += '<h2 class="sub">Para continuar</h2><div class="sugestoes">' + sugestoes.map(function (m) {
        return '<a class="no ' + est[m.id].tipo + '" href="#/aula/' + esc(m.slug) + '"><span class="id">' + m.id + "</span>"
          + "<b>" + esc(m.nome) + "</b><small>" + esc(m.problema) + "</small></a>";
      }).join("") + "</div>";
    }
    h += '<div class="legenda" aria-label="Legenda">' + ["feita", "andamento", "liberada", "bloqueada", "breve"].map(function (k) {
      return '<span class="no ' + k + '">' + ROTULO[k] + "</span>";
    }).join("") + "</div>";

    h += '<div class="grade-mapa" role="table" aria-label="Missões por trilha e nível">'
      + '<div class="cab" role="row"><span role="columnheader">Trilha</span>' + T.niveis.map(function (n, i) {
        return '<span role="columnheader">' + (i + 1) + " · " + esc(n) + "</span>";
      }).join("") + "</div>";
    T.trilhas.forEach(function (t) {
      h += '<div class="linha" role="row"><div class="trilha" role="rowheader"><b>' + t.id + " · " + esc(t.nome) + "</b><small>" + esc(t.area) + "</small></div>";
      for (var nv = 1; nv <= 5; nv++) {
        var ms = T.missoes.filter(function (m) { return m.id[0] === t.id && m.nivel === nv; });
        h += '<div class="celula" role="cell"><span class="nv-movel">' + nv + " · " + esc(T.niveis[nv - 1]) + "</span>" + ms.map(function (m) {
          var e = est[m.id];
          var dica = e.tipo === "bloqueada" ? "Recomendado antes: " + e.faltam.map(function (r) { return r + " " + T.missao(r).nome; }).join(", ")
            : e.tipo === "breve" ? "Missão em preparo" : e.tipo === "andamento" ? e.feitos + " de " + TOTAL_EX + " exercícios" : ROTULO[e.tipo];
          var miolo = '<span class="id">' + m.id + "</span><b>" + esc(m.nome) + "</b>"
            + (e.tipo === "bloqueada" ? "<small>🔒 antes: " + e.faltam.join(", ") + "</small>"
              : e.tipo === "andamento" ? "<small>✏️ " + e.feitos + " de " + TOTAL_EX + "</small>"
              : e.tipo === "feita" ? "<small>✅ feita</small>" : e.tipo === "breve" ? "<small>🔜 em breve</small>" : "<small>▶ liberada</small>");
          return m.slug
            ? '<a class="no ' + e.tipo + '" href="#/aula/' + esc(m.slug) + '" title="' + esc(m.problema + " — " + dica) + '">' + miolo + "</a>"
            : '<span class="no breve" title="' + esc(m.problema + " — " + dica) + '">' + miolo + "</span>";
        }).join("") + "</div>";
      }
      h += "</div>";
    });
    h += "</div>"
      + '<p class="nota">O cadeado é um conselho: as missões continuam abertas. Missões "em breve" não bloqueiam as que dependem delas. '
      + 'O plano completo está no <a href="PLANO.md">PLANO.md</a>.</p></div>';
    raiz.innerHTML = h;
  }

  // ---------- caixa de ferramentas ----------
  function nomeItem(item) {
    var mm = item.match(/^(carta|missao):(.+)$/);
    if (!mm) return { titulo: item };
    if (mm[1] === "carta") { var c = CARTAS[mm[2]]; return c ? { carta: c, id: mm[2] } : { titulo: mm[2] }; }
    return { aula: mm[2], titulo: tituloAula(mm[2]) || mm[2] };
  }
  function normaliza(s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }

  function renderCaixa(raiz) {
    var guardadas = window.Caixa ? Caixa.cartas() : {};
    var ids = Object.keys(CARTAS);
    var minhas = ids.filter(function (id) { return guardadas[id]; });
    var hoje = window.Caixa ? Caixa.paraHoje() : [];

    var h = '<div class="wrap mapa caixa">'
      + '<p class="rotulo">CAIXA DE FERRAMENTAS</p>'
      + "<h1>Qual ferramenta resolve o meu problema?</h1>"
      + '<p class="resumo">Cada aula termina com uma <strong>carta da ferramenta</strong>: quando usar, quando não usar e os sinais no enunciado. '
      + "Guarde as cartas e elas voltam para revisão em 1, 3, 7 e 21 dias — o jeito mais barato de não esquecer.</p>";

    // revisão do dia
    h += '<h2 class="sub">🔁 Revisão do dia</h2>';
    if (!hoje.length) {
      h += '<p class="vazio">' + (minhas.length || Object.keys(window.Caixa ? Caixa.revisoes() : {}).length
        ? "Nada para revisar hoje. Volte amanhã — ou estude uma missão nova no <a href=\"#/mapa\">mapa</a>."
        : "Ainda não há nada para revisar. Guarde a carta no fim de uma aula, ou conclua uma aula, e ela aparece aqui no dia seguinte.") + "</p>";
    } else {
      var item = hoje[0], n = nomeItem(item);
      h += '<div class="revisao" data-item="' + esc(item) + '"><p class="faltam">' + hoje.length + (hoje.length === 1 ? " item" : " itens") + " para hoje</p>";
      if (n.carta) {
        h += '<p class="frente"><b>Problema:</b> ' + esc(n.carta.exemplo) + "</p>"
          + '<p class="frente"><b>Sinais:</b> ' + esc(n.carta.sinais) + "</p>"
          + '<p class="pergunta">Que ferramenta você usaria? Pense antes de virar a carta.</p>'
          + '<button type="button" class="virar">Virar a carta</button>'
          + '<div class="verso" hidden><h3>' + esc(n.carta.titulo) + "</h3><p>" + esc(n.carta.usar) + '</p><p class="nao"><b>Cuidado:</b> ' + esc(n.carta.naoUsar) + "</p>";
      } else {
        h += '<p class="frente"><b>Missão concluída:</b> ' + esc(n.titulo) + "</p>"
          + '<p class="pergunta">Sem abrir a aula: você conseguiria explicar a ideia principal e refazer o exercício desafio?</p>'
          + '<button type="button" class="virar">Conferir</button>'
          + '<div class="verso" hidden><p>Abra a aula e refaça o exercício desafio: <a href="#/aula/' + esc(n.aula) + '">' + esc(n.titulo) + "</a>.</p>";
      }
      h += '<div class="resp"><button type="button" class="lembrei" data-r="1">👍 Lembrei</button><button type="button" class="esqueci sec" data-r="0">🤔 Não lembrei</button></div></div></div>';
    }

    // as cartas
    h += '<h2 class="sub">🧰 Suas cartas (' + minhas.length + " de " + ids.length + ")</h2>"
      + '<label class="busca"><span>Tenho este problema:</span><input type="search" id="busca-ferramenta" placeholder="ex.: quanto tempo para dobrar, litros, área que muda…" autocomplete="off"></label>'
      + '<div class="cartas" id="lista-cartas">' + ids.map(function (id) {
        var c = CARTAS[id], g = !!guardadas[id], mi = T.missao(c.missao);
        return '<article class="mini-carta' + (g ? "" : " nao-guardada") + '" data-busca="' + esc(normaliza([c.titulo, c.usar, c.sinais, c.exemplo, c.naoUsar].join(" "))) + '">'
          + '<span class="id">' + esc(c.missao) + "</span><h3>" + esc(c.titulo) + "</h3>"
          + "<p><b>Quando usar:</b> " + esc(c.usar) + "</p>"
          + (g ? '<p class="sinais"><b>Sinais:</b> ' + esc(c.sinais) + "</p>"
            : '<p class="falta">Ainda não guardada — está na aula ' + (mi && mi.slug ? '<a href="#/aula/' + esc(mi.slug) + '">' + esc(mi.nome) + "</a>" : esc(c.missao)) + ".</p>")
          + "</article>";
      }).join("") + "</div>"
      + '<p class="vazio" id="busca-vazia" hidden>Nenhuma carta fala disso ainda. Tente outras palavras.</p>'
      + "</div>";
    raiz.innerHTML = h;

    var busca = raiz.querySelector("#busca-ferramenta");
    busca.addEventListener("input", function () {
      var termos = normaliza(busca.value).split(/\s+/).filter(Boolean), algum = false;
      raiz.querySelectorAll(".mini-carta").forEach(function (c) {
        var ok = termos.every(function (t) { return c.getAttribute("data-busca").indexOf(t) !== -1; });
        c.hidden = !ok; if (ok) algum = true;
      });
      raiz.querySelector("#busca-vazia").hidden = algum;
    });
    var rev = raiz.querySelector(".revisao");
    if (rev) {
      rev.querySelector(".virar").addEventListener("click", function () {
        rev.querySelector(".verso").hidden = false;
        this.hidden = true;
        rev.querySelector(".resp button").focus();
      });
      rev.querySelectorAll(".resp button").forEach(function (b) {
        b.addEventListener("click", function () {
          var prox = Caixa.responder(rev.getAttribute("data-item"), b.getAttribute("data-r") === "1");
          renderCaixa(raiz);
          var aviso = document.createElement("p");
          aviso.className = "aviso-rev";
          aviso.setAttribute("role", "status");
          aviso.textContent = prox ? "Combinado: este item volta em " + prox + (prox === 1 ? " dia." : " dias.") : "Dominado! Este item saiu da revisão. 🎉";
          var alvo = raiz.querySelector("h2.sub");
          alvo.parentNode.insertBefore(aviso, alvo.nextSibling);
        });
      });
    }
  }

  // missões concluídas entram na revisão (chamado pela página inicial)
  function agendarConcluidas() {
    if (!window.Caixa) return;
    var vistas = {};
    T.missoes.forEach(function (m) {
      if (m.slug && !vistas[m.slug] && feitos(m.slug) >= TOTAL_EX) { vistas[m.slug] = 1; Caixa.missaoConcluida(m.slug); }
    });
  }

  return { renderMapa: renderMapa, renderCaixa: renderCaixa, estados: estados, agendarConcluidas: agendarConcluidas };
})();
