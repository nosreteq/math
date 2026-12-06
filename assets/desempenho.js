/*
 * desempenho.js — a área "Meu desempenho" (rota #/desempenho da página inicial).
 *
 * Lê tudo do banco SQLite do navegador (banco.js): exercícios feitos, acerto
 * de primeira, tentativas e tempo de estudo, por nível e por aula; a evolução
 * semanal; os pontos fracos; e as ações exportar, importar e apagar a conta.
 */
window.Desempenho = (function () {
  "use strict";

  var CAT = window.CATALOGO || [];
  var TOTAL_EX = 6;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function pct(x) { return x == null ? "—" : Math.round(x * 100) + "%"; }
  function tempo(seg) {
    seg = Math.round(seg || 0);
    if (seg < 60) return seg + " s";
    var min = Math.round(seg / 60);
    if (min < 60) return min + " min";
    return Math.floor(min / 60) + " h " + (min % 60 ? (min % 60) + " min" : "");
  }
  function data(iso) {
    if (!iso) return "—";
    var d = new Date(iso);
    return ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + "/" + d.getFullYear();
  }

  // aula → {nivel, aula} pelo catálogo
  var porSlug = {};
  CAT.forEach(function (nv) { nv.aulas.forEach(function (a) { if (a.slug) porSlug[a.slug] = { nivel: nv, aula: a }; }); });
  function nomeAula(slug) {
    var x = porSlug[slug];
    return x ? rotuloAula(x.aula) + " — " + x.aula.titulo : slug;
  }
  function nomeItem(item) { return /^ex(\d+)$/.test(item) ? "Exercício " + item.slice(2) : item; }

  var CSS = ""
    + ".dsp{max-width:1000px;margin:0 auto;padding:26px 18px 60px}"
    + ".dsp h1{margin:0 0 4px;font-size:32px;line-height:1.15}"
    + ".dsp .sub{margin:0 0 22px;color:#444}"
    + ".dsp h2{font-size:22px;margin:34px 0 12px;border-bottom:3px solid #1b1b1b;padding-bottom:6px}"
    + ".dsp .tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}"
    + ".dsp .tile{background:#fffdf7;border:3px solid #1b1b1b;border-radius:12px;padding:12px 14px;box-shadow:4px 4px 0 rgba(27,27,27,.1)}"
    + ".dsp .tile b{display:block;font-size:28px;line-height:1.1}"
    + ".dsp .tile span{font-size:13.5px;color:#555}"
    + ".dsp table{width:100%;border-collapse:collapse;background:#fffdf7;font-size:14.5px}"
    + ".dsp th,.dsp td{padding:7px 9px;border-bottom:1px solid #e3ddcf;text-align:left;vertical-align:top}"
    + ".dsp th{font-size:13px;color:#555;font-weight:700;background:#f1ece0}"
    + ".dsp td.n,.dsp th.n{text-align:right;font-variant-numeric:tabular-nums}"
    + ".dsp .tab{overflow-x:auto;border:2px solid #1b1b1b;border-radius:10px}"
    + ".dsp .barrinha{display:inline-block;width:70px;height:8px;background:#e3ddcf;border-radius:4px;vertical-align:middle;margin-right:6px;overflow:hidden}"
    + ".dsp .barrinha i{display:block;height:100%;background:#059669}"
    + ".dsp .grafico{position:relative;background:#fffdf7;border:2px solid #1b1b1b;border-radius:10px;padding:10px 10px 4px}"
    + ".dsp .grafico svg{display:block;width:100%;height:auto}"
    + ".dsp .dica{position:absolute;pointer-events:none;background:#1b1b1b;color:#fffdf7;font-size:13px;padding:6px 9px;border-radius:6px;white-space:nowrap;transform:translate(-50%,-110%);display:none}"
    + ".dsp details{margin-top:8px;font-size:14px}"
    + ".dsp .lista li{margin:4px 0}"
    + ".dsp .lista a{color:#2563eb}"
    + ".dsp .acoes{display:flex;gap:10px;flex-wrap:wrap;align-items:center}"
    + ".dsp button,.dsp .botao{font:inherit;font-size:14.5px;font-weight:700;padding:8px 14px;border-radius:8px;border:2px solid #1b1b1b;background:#fff;color:#1b1b1b;cursor:pointer}"
    + ".dsp button.prim{background:#2563eb;border-color:#2563eb;color:#fff}"
    + ".dsp button.perigo{border-color:#dc2626;color:#dc2626}"
    + ".dsp input[type=password]{font:inherit;padding:7px 9px;border:2px solid #c9c1ae;border-radius:8px}"
    + ".dsp .msg{font-size:14px;margin:8px 0 0;min-height:1.2em}"
    + ".dsp .msg.erro{color:#dc2626}.dsp .msg.ok{color:#059669}"
    + ".dsp .aviso{background:#fffdf7;border:3px dashed #c9c1ae;border-radius:12px;padding:18px 20px}"
    + ".dsp .vazio{color:#6b7280;font-style:italic}";
  var cssPosto = false;
  function css() {
    if (cssPosto) return;
    var st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);
    cssPosto = true;
  }

  // ---------- consultas ----------
  // primeira tentativa de cada exercício (o "acerto de primeira")
  var PRIMEIRAS = "SELECT missao, item, acertou, quando FROM tentativas t WHERE aluno_id = ?1 AND item LIKE 'ex%' AND id = " +
    "(SELECT MIN(id) FROM tentativas t2 WHERE t2.aluno_id = t.aluno_id AND t2.missao = t.missao AND t2.item = t.item)";

  function consultar(id) {
    return Promise.all([
      Banco.sql("SELECT missao, COUNT(DISTINCT item) AS feitos FROM tentativas WHERE aluno_id = ?1 AND acertou = 1 AND item LIKE 'ex%' GROUP BY missao", [id]),
      Banco.sql("SELECT missao, COUNT(*) AS itens, SUM(acertou) AS certos FROM (" + PRIMEIRAS + ") GROUP BY missao", [id]),
      Banco.sql("SELECT missao, COUNT(*) AS tentativas, SUM(1 - acertou) AS erros FROM tentativas WHERE aluno_id = ?1 AND item LIKE 'ex%' GROUP BY missao", [id]),
      Banco.sql("SELECT missao, SUM((julianday(fim) - julianday(inicio)) * 86400) AS seg FROM sessoes WHERE aluno_id = ?1 GROUP BY missao", [id]),
      // concluída quando o 6º exercício diferente foi acertado pela primeira vez
      // (vale também para o progresso herdado de antes de existir conta)
      Banco.sql("SELECT missao, MAX(primeiro_acerto) AS concluida_em FROM (SELECT missao, item, MIN(quando) AS primeiro_acerto FROM tentativas " +
        "WHERE aluno_id = ?1 AND acertou = 1 AND item LIKE 'ex%' GROUP BY missao, item) GROUP BY missao HAVING COUNT(*) >= " + TOTAL_EX, [id]),
      Banco.sql("SELECT d FROM (SELECT date(quando, 'localtime') AS d FROM tentativas WHERE aluno_id = ?1 UNION SELECT date(inicio, 'localtime') FROM sessoes WHERE aluno_id = ?1) ORDER BY d", [id]),
      Banco.sql("SELECT date(quando, 'localtime', 'weekday 0', '-6 days') AS semana, COUNT(*) AS itens, SUM(acertou) AS certos FROM (" + PRIMEIRAS + ") GROUP BY semana ORDER BY semana", [id]),
      Banco.sql("SELECT missao, item, SUM(1 - acertou) AS erros, MAX(acertou) AS resolvido, MAX(quando) AS ultima FROM tentativas WHERE aluno_id = ?1 AND item LIKE 'ex%' GROUP BY missao, item HAVING erros > 0 ORDER BY erros DESC, ultima DESC LIMIT 6", [id]),
    ]).then(function (r) {
      function mapa(linhas, campo) { var m = {}; linhas.forEach(function (l) { m[l.missao] = campo ? l[campo] : l; }); return m; }
      return {
        feitos: mapa(r[0], "feitos"), primeira: mapa(r[1]), tent: mapa(r[2]), seg: mapa(r[3], "seg"),
        concluida: mapa(r[4], "concluida_em"), dias: r[5].map(function (l) { return l.d; }), semanas: r[6], fracos: r[7],
      };
    });
  }

  function sequencia(dias) {
    if (!dias.length) return 0;
    var set = {}; dias.forEach(function (d) { set[d] = true; });
    var d = new Date(), n = 0;
    function iso(x) { return x.getFullYear() + "-" + ("0" + (x.getMonth() + 1)).slice(-2) + "-" + ("0" + x.getDate()).slice(-2); }
    if (!set[iso(d)]) d.setDate(d.getDate() - 1);     // a sequência não quebra antes de o dia acabar
    while (set[iso(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  // ---------- gráfico: acerto de primeira por semana ----------
  function grafico(semanas) {
    var ult = semanas.slice(-8);
    if (!ult.length) return '<p class="vazio">Responda alguns exercícios e a evolução aparece aqui.</p>';
    var W = 640, H = 220, esq = 40, dir = 12, topo = 14, base = 30;
    var larg = (W - esq - dir) / ult.length, bw = Math.min(24, larg * 0.5);
    var y = function (v) { return topo + (1 - v) * (H - topo - base); };
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Acerto de primeira por semana, últimas ' + ult.length + ' semanas">';
    [0, 0.5, 1].forEach(function (v) {
      s += '<line x1="' + esq + '" x2="' + (W - dir) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#e3ddcf" stroke-width="1"/>'
        + '<text x="' + (esq - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="11" fill="#6b7280">' + (v * 100) + "%</text>";
    });
    ult.forEach(function (w, i) {
      var v = w.itens ? w.certos / w.itens : 0;
      var x = esq + i * larg + (larg - bw) / 2, top = y(v), b0 = y(0), r = Math.min(4, (b0 - top) / 2);
      var d = "M" + x + "," + b0 + "V" + (top + r) + "Q" + x + "," + top + " " + (x + r) + "," + top + "H" + (x + bw - r)
        + "Q" + (x + bw) + "," + top + " " + (x + bw) + "," + (top + r) + "V" + b0 + "Z";
      var rot = "semana de " + data(w.semana + "T12:00:00");
      s += '<g class="b" data-dica="' + esc(rot + ": " + pct(v) + " de primeira (" + w.certos + " de " + w.itens + ")") + '">'
        + '<rect x="' + (esq + i * larg) + '" y="' + topo + '" width="' + larg + '" height="' + (H - topo - base) + '" fill="transparent"/>'
        + (v > 0 ? '<path d="' + d + '" fill="#2563eb"/>' : "")
        + "<title>" + esc(rot + ": " + pct(v)) + "</title></g>"
        + '<text x="' + (esq + i * larg + larg / 2) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11" fill="#6b7280">' + data(w.semana + "T12:00:00").slice(0, 5) + "</text>";
      if (i === ult.length - 1) s += '<text x="' + (x + bw / 2) + '" y="' + (top - 5) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#1b1b1b">' + pct(v) + "</text>";
    });
    s += "</svg>";
    var tabela = "<details><summary>Ver como tabela</summary><table><thead><tr><th>Semana</th><th class=n>Exercícios novos</th><th class=n>De primeira</th></tr></thead><tbody>"
      + ult.map(function (w) { return "<tr><td>" + data(w.semana + "T12:00:00") + "</td><td class=n>" + w.itens + "</td><td class=n>" + pct(w.itens ? w.certos / w.itens : null) + "</td></tr>"; }).join("")
      + "</tbody></table></details>";
    return '<div class="grafico">' + s + '<div class="dica"></div></div>' + tabela;
  }
  function ligarDicas(el) {
    var caixa = el.querySelector(".grafico"); if (!caixa) return;
    var dica = caixa.querySelector(".dica");
    caixa.querySelectorAll("g.b").forEach(function (g) {
      g.addEventListener("mousemove", function (e) {
        var r = caixa.getBoundingClientRect();
        dica.textContent = g.getAttribute("data-dica");
        dica.style.left = (e.clientX - r.left) + "px"; dica.style.top = (e.clientY - r.top) + "px";
        dica.style.display = "block";
      });
      g.addEventListener("mouseleave", function () { dica.style.display = "none"; });
    });
  }

  // ---------- montar a página ----------
  function render(el) {
    css();
    el.className = "dsp";
    if (!window.Banco || !Banco.disponivel) {
      el.innerHTML = '<h1>📊 Meu desempenho</h1><div class="aviso"><p>A conta e o desempenho usam um banco de dados guardado no seu navegador, '
        + "e ele só funciona com o curso aberto pelo site (por exemplo, <strong>nosreteq.github.io/math</strong>), não como arquivo no computador.</p>"
        + "<p>Seu progresso continua salvo normalmente neste navegador.</p></div>";
      return;
    }
    if (!Auth.estaLogado()) {
      el.innerHTML = '<h1>📊 Meu desempenho</h1><p class="sub">Crie uma conta para acompanhar seu acerto de primeira, seu tempo de estudo e sua evolução em cada etapa.</p>'
        + '<div class="aviso"><div class="acoes"><button class="prim" data-entrar>Entrar / Criar conta</button>'
        + '<label class="botao">Importar dados exportados<input type="file" accept="application/json,.json" data-importar hidden></label></div>'
        + '<p class="msg" data-msg></p><p style="font-size:13.5px;color:#555;margin:10px 0 0">A conta fica só neste navegador. A primeira conta criada aqui herda o progresso que você já fez sem conta.</p></div>';
      el.querySelector("[data-entrar]").addEventListener("click", function () { if (window.Md0Conta) Md0Conta.abrir("cadastro"); });
      ligarImportar(el);
      return;
    }
    var u = Auth.usuario();
    el.innerHTML = '<h1>📊 Meu desempenho</h1><p class="sub">Carregando…</p>';
    consultar(u.id).then(function (d) { montar(el, u, d); }).catch(function (e) {
      el.innerHTML = '<h1>📊 Meu desempenho</h1><div class="aviso"><p>Não consegui ler o banco: ' + esc(e.message) + "</p></div>";
    });
  }

  function montar(el, u, d) {
    var totFeitos = 0, totItens = 0, totCertos = 0, totTent = 0, totSeg = 0, aulasFeitas = 0;
    Object.keys(d.feitos).forEach(function (m) { totFeitos += Math.min(TOTAL_EX, d.feitos[m]); if (d.feitos[m] >= TOTAL_EX) aulasFeitas++; });
    Object.keys(d.primeira).forEach(function (m) { totItens += d.primeira[m].itens; totCertos += d.primeira[m].certos; });
    Object.keys(d.tent).forEach(function (m) { totTent += d.tent[m].tentativas; });
    Object.keys(d.seg).forEach(function (m) { totSeg += d.seg[m] || 0; });
    var totalAulas = Object.keys(porSlug).length;

    // nível atual: o primeiro (fora as eletivas) que ainda não está completo
    var atual = null;
    CAT.filter(function (nv) { return !nv.eletiva; }).some(function (nv) {
      var completo = nv.aulas.every(function (a) { return !a.slug || (d.feitos[a.slug] || 0) >= TOTAL_EX; });
      if (!completo) { atual = nv; return true; }
      return false;
    });

    var h = "<h1>📊 Meu desempenho</h1><p class=\"sub\">Olá, <strong>" + esc(u.nome) + "</strong>. "
      + (atual ? "Você está no <strong>Nível " + atual.n + " · " + esc(atual.nome) + "</strong>." : "Você completou todos os níveis! 🏆") + "</p>";
    h += '<div class="tiles">'
      + '<div class="tile"><b>' + totFeitos + "</b><span>de " + totalAulas * TOTAL_EX + " exercícios feitos</span></div>"
      + '<div class="tile"><b>' + aulasFeitas + "</b><span>de " + totalAulas + " aulas concluídas</span></div>"
      + '<div class="tile"><b>' + pct(totItens ? totCertos / totItens : null) + "</b><span>de acerto de primeira</span></div>"
      + '<div class="tile"><b>' + tempo(totSeg) + "</b><span>de estudo com a aula aberta</span></div>"
      + '<div class="tile"><b>' + sequencia(d.dias) + "</b><span>dias seguidos estudando (" + d.dias.length + " no total)</span></div>"
      + "</div>";

    h += "<h2>Evolução: acerto de primeira por semana</h2>" + grafico(d.semanas);

    // por nível
    h += '<h2>Por nível</h2><div class="tab"><table><thead><tr><th>Nível</th><th class=n>Aulas concluídas</th><th>Exercícios feitos</th><th class=n>De primeira</th><th class=n>Tentativas</th><th class=n>Tempo</th></tr></thead><tbody>';
    CAT.forEach(function (nv) {
      var pr = nv.aulas.filter(function (a) { return a.slug; });
      var f = 0, it = 0, ce = 0, te = 0, sg = 0, ac = 0;
      pr.forEach(function (a) {
        var s = a.slug; f += Math.min(TOTAL_EX, d.feitos[s] || 0); if ((d.feitos[s] || 0) >= TOTAL_EX) ac++;
        if (d.primeira[s]) { it += d.primeira[s].itens; ce += d.primeira[s].certos; }
        if (d.tent[s]) te += d.tent[s].tentativas; sg += d.seg[s] || 0;
      });
      var tot = pr.length * TOTAL_EX;
      h += "<tr><td>" + (nv.eletiva ? "Eletivas" : "Nível " + nv.n + " · " + esc(nv.nome)) + "</td><td class=n>" + ac + " de " + pr.length + "</td>"
        + '<td><span class="barrinha"><i style="width:' + (tot ? f / tot * 100 : 0) + '%"></i></span>' + f + " de " + tot + "</td>"
        + "<td class=n>" + pct(it ? ce / it : null) + "</td><td class=n>" + te + "</td><td class=n>" + (sg ? tempo(sg) : "—") + "</td></tr>";
    });
    h += "</tbody></table></div>";

    // por aula (só as que já têm alguma atividade)
    var comAtividade = Object.keys(porSlug).filter(function (s) { return d.tent[s] || d.seg[s] || d.feitos[s]; });
    h += "<h2>Por aula</h2>";
    if (!comAtividade.length) h += '<p class="vazio">Nenhuma aula começada ainda. Que tal a <a href="#/aula/' + Object.keys(porSlug)[0] + '">Aula 1</a>?</p>';
    else {
      h += '<div class="tab"><table><thead><tr><th>Aula</th><th class=n>Exercícios</th><th class=n>De primeira</th><th class=n>Tentativas</th><th class=n>Tempo</th><th>Concluída em</th></tr></thead><tbody>';
      comAtividade.forEach(function (s) {
        var p = d.primeira[s];
        h += '<tr><td><a href="#/aula/' + s + '">' + esc(nomeAula(s)) + "</a></td><td class=n>" + Math.min(TOTAL_EX, d.feitos[s] || 0) + " de " + TOTAL_EX + "</td>"
          + "<td class=n>" + pct(p && p.itens ? p.certos / p.itens : null) + "</td><td class=n>" + (d.tent[s] ? d.tent[s].tentativas : 0) + "</td>"
          + "<td class=n>" + (d.seg[s] ? tempo(d.seg[s]) : "—") + "</td><td>" + data(d.concluida[s]) + "</td></tr>";
      });
      h += "</tbody></table></div>";
    }

    // pontos fracos
    h += "<h2>Para revisar</h2>";
    if (!d.fracos.length) h += '<p class="vazio">Nenhum erro até agora. 👏</p>';
    else {
      h += '<ul class="lista">' + d.fracos.map(function (f) {
        return '<li><a href="#/aula/' + esc(f.missao) + '">' + esc(nomeAula(f.missao)) + "</a> · " + esc(nomeItem(f.item)) + " — "
          + f.erros + (f.erros === 1 ? " erro" : " erros") + (f.resolvido ? " (já resolvido; vale revisar)" : " (ainda não resolvido)") + "</li>";
      }).join("") + "</ul>";
    }

    // dados
    h += '<h2>Seus dados</h2><p style="margin:0 0 10px;font-size:14.5px;color:#444">Tudo fica neste navegador. Exporte para guardar uma cópia ou levar para outro computador (lá, use "Importar").</p>'
      + '<div class="acoes"><button data-exportar>⬇ Exportar meus dados</button>'
      + '<label class="botao">⬆ Importar<input type="file" accept="application/json,.json" data-importar hidden></label></div>'
      + '<p class="msg" data-msg></p>'
      + '<details data-apagar-conta style="margin-top:14px"><summary style="color:#dc2626;font-weight:700;cursor:pointer">Apagar minha conta</summary>'
      + '<p style="font-size:14px">Remove a conta e todo o desempenho deste navegador. Não dá para desfazer (a não ser com um arquivo exportado).</p>'
      + '<div class="acoes"><input type="password" data-senha-apagar placeholder="Sua senha" autocomplete="current-password" aria-label="Sua senha">'
      + '<button class="perigo" data-apagar>Apagar conta</button></div><p class="msg" data-msg-apagar></p></details>';

    el.innerHTML = h;
    ligarDicas(el);
    el.querySelector("[data-exportar]").addEventListener("click", function () { exportar(u, el); });
    ligarImportar(el);
    el.querySelector("[data-apagar]").addEventListener("click", function () {
      var m = el.querySelector("[data-msg-apagar]");
      m.className = "msg";
      Auth.apagarConta(el.querySelector("[data-senha-apagar]").value).then(function () {
        history.replaceState(null, "", "#/");
        location.reload();
      }).catch(function (e) { m.className = "msg erro"; m.textContent = e.message; });
    });
  }

  // ---------- exportar / importar ----------
  var TABELAS = {
    tentativas: ["missao", "item", "acertou", "tempo_ms", "quando"],
    sessoes: ["missao", "inicio", "fim"],
    missoes: ["missao", "estado", "acerto_primeira", "concluida_em"],
    cartas: ["ferramenta", "conquistada_em"],
    revisoes: ["item", "proxima", "intervalo_dias"],
    medalhas: ["medalha", "ganha_em"],
    diagnosticos: ["nivel", "momento", "nota", "quando"],
  };

  function exportar(u, el) {
    var nomes = Object.keys(TABELAS);
    Promise.all([Banco.sql("SELECT nome, email, senha_hash, sal, criado_em FROM alunos WHERE id = ?", [u.id])].concat(nomes.map(function (t) {
      return Banco.sql("SELECT " + TABELAS[t].join(", ") + " FROM " + t + " WHERE aluno_id = ?", [u.id]);
    }))).then(function (r) {
      var dados = { formato: "md0-aluno", versao: 1, exportado_em: new Date().toISOString(), aluno: r[0][0] };
      nomes.forEach(function (t, i) { dados[t] = r[i + 1]; });
      var blob = new Blob([JSON.stringify(dados, null, 1)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "matematica-do-zero-" + u.email.replace(/[^\w.-]+/g, "_") + "-" + new Date().toISOString().slice(0, 10) + ".json";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      var m = el.querySelector("[data-msg]"); m.className = "msg ok"; m.textContent = "Arquivo exportado.";
    }).catch(function (e) { var m = el.querySelector("[data-msg]"); m.className = "msg erro"; m.textContent = e.message; });
  }

  // o arquivo vem de fora: confere formato e tipos antes de gravar (sempre com parâmetros)
  function texto(v, max) { return typeof v === "string" ? v.slice(0, max || 200) : null; }
  function numero(v) { return typeof v === "number" && isFinite(v) ? v : null; }
  function validar(d) {
    if (!d || d.formato !== "md0-aluno" || d.versao !== 1 || !d.aluno) throw new Error("Este arquivo não é uma exportação do Matemática do Zero.");
    var a = d.aluno;
    if (!texto(a.email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email) || !/^[0-9a-f]{64}$/.test(a.senha_hash || "") || !/^[0-9a-f]{32}$/.test(a.sal || ""))
      throw new Error("A conta dentro do arquivo está incompleta.");
    Object.keys(TABELAS).forEach(function (t) { if (d[t] != null && !Array.isArray(d[t])) throw new Error("Arquivo com formato inesperado (" + t + ")."); });
  }
  function linhaValida(t, l) {
    var c = TABELAS[t], v = c.map(function (k) {
      var x = l[k];
      if (k === "acertou" || k === "tempo_ms" || k === "intervalo_dias" || k === "nivel" || k === "nota" || k === "acerto_primeira") return numero(x);
      return texto(x);
    });
    // campos obrigatórios de cada tabela
    var obrig = { tentativas: [0, 1, 2, 4], sessoes: [1, 2], missoes: [0, 1], cartas: [0, 1], revisoes: [0, 1, 2], medalhas: [0, 1], diagnosticos: [0, 1, 2, 3] }[t];
    if (obrig.some(function (i) { return v[i] == null; })) return null;
    if (t === "diagnosticos" && v[1] !== "pre" && v[1] !== "pos") return null;
    return v;
  }

  function importar(arquivo, el) {
    var m = el.querySelector("[data-msg]");
    function aviso(cls, t) { if (m) { m.className = "msg " + cls; m.textContent = t; } }
    if (arquivo.size > 20 * 1024 * 1024) { aviso("erro", "Arquivo grande demais."); return; }
    arquivo.text().then(function (txt) {
      var d = JSON.parse(txt);
      validar(d);
      var email = d.aluno.email.trim().toLowerCase();
      var logado = Auth.usuario();
      return Banco.sql("SELECT id FROM alunos WHERE email = ?", [email]).then(function (r) {
        if (r.length && !(logado && logado.id === r[0].id)) throw new Error("Já existe uma conta " + email + " neste navegador. Entre nela para importar.");
        if (!r.length && logado) throw new Error("O arquivo é da conta " + email + ". Saia da sua conta para importá-la como uma conta nova.");
        if (r.length) return r[0].id;
        return Banco.sql("INSERT INTO alunos (nome, email, senha_hash, sal, criado_em) VALUES (?, ?, ?, ?, ?) RETURNING id",
          [texto(d.aluno.nome, 60) || "aluno", email, d.aluno.senha_hash, d.aluno.sal, texto(d.aluno.criado_em) || new Date().toISOString()])
          .then(function (n) { return n[0].id; });
      }).then(function (id) {
        var cmds = [];
        Object.keys(TABELAS).forEach(function (t) {
          var cols = TABELAS[t];
          (d[t] || []).forEach(function (l) {
            var v = linhaValida(t, l || {});
            if (!v) return;
            // não duplica o que já existe (importar duas vezes não dobra nada)
            var onde = cols.map(function (c) { return c + " IS ?"; }).join(" AND ");
            cmds.push({ sql: "INSERT OR IGNORE INTO " + t + " (aluno_id, " + cols.join(", ") + ") SELECT ?, " + cols.map(function () { return "?"; }).join(", ")
              + " WHERE NOT EXISTS (SELECT 1 FROM " + t + " WHERE aluno_id = ? AND " + onde + ")", params: [id].concat(v, [id], v) });
          });
        });
        return (cmds.length ? Banco.lote(cmds) : Promise.resolve()).then(function () { return { id: id, n: cmds.length }; });
      }).then(function (res) {
        if (!logado) localStorage.setItem("md0_sessao", JSON.stringify({ id: res.id, nome: texto(d.aluno.nome, 60) || "aluno", email: email }));
        return Progresso.sincronizarCache().then(function () {
          aviso("ok", "Importado! Atualizando…");
          setTimeout(function () { location.reload(); }, 600);
        });
      });
    }).catch(function (e) { aviso("erro", e instanceof SyntaxError ? "O arquivo não é um JSON válido." : e.message); });
  }
  function ligarImportar(el) {
    var inp = el.querySelector("[data-importar]");
    if (inp) inp.addEventListener("change", function () { if (inp.files[0]) importar(inp.files[0], el); inp.value = ""; });
  }

  return { render: render };
})();
