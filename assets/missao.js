/*
 * missao.js — as peças da missão de sete movimentos (PLANO.md, seção 5).
 *
 * Marcação nas aulas (o resto é montado aqui):
 *
 *   <div class="aposta" data-aposta="a1" data-certa="2">
 *     <p>pergunta</p>
 *     <div class="palpites"><button>…</button><button>…</button>…</div>
 *     <div class="revela" hidden>a explicação da surpresa</div>
 *   </div>
 *
 *   <div class="codigo" data-codigo="c1">
 *     <div class="tit">💻 Programe: …</div><p>o que fazer</p>
 *     <textarea>código inicial</textarea>
 *     <script type="text/plain" class="testes">confere(f(2), 4, "f(2)");</script>
 *     <script type="text/plain" class="solucao">uma solução</script>
 *   </div>
 *
 *   <div class="carta" data-carta="D5-estimativa-fermi"></div>   (texto em cartas.js)
 *
 *   Laboratório-jogo, dentro de um div.lab marcado com data-jogo:
 *     var j = Missao.jogo(elemento, { id: "j1", meta: "texto", novo: function () { … } });
 *     j.tentou();  j.venceu("mensagem");  j.msg("texto", "perto");
 *
 * Os resultados (palpite certo, código que passou, jogo vencido) vão para o
 * banco do navegador como tentativas quando há conta (Progresso.tentativa),
 * com itens "aposta:…", "codigo:…" e "jogo:…" — não contam como exercício.
 */
window.Missao = (function () {
  "use strict";

  var m = location.pathname.match(/\/aulas\/([^/]+)\//);
  var AULA = m ? m[1] : "fora-de-aula";

  function aluno() { return window.Auth && Auth.estaLogado && Auth.estaLogado() ? Auth.usuario() : null; }
  function chave(nome) { var a = aluno(); return (a ? "md0_a" + a.id + "_" : "md0_") + nome + "_" + AULA; }
  function ler(nome) { try { return JSON.parse(localStorage.getItem(chave(nome)) || "{}") || {}; } catch (e) { return {}; } }
  function gravar(nome, v) { try { localStorage.setItem(chave(nome), JSON.stringify(v)); } catch (e) { /* bloqueado */ } }
  function registra(item, ok) { if (window.Progresso && Progresso.tentativa) Progresso.tentativa(AULA, item, ok); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  // ---------- aposta ----------
  function placarApostas(caixa) {
    var a = ler("apostas"), ids = Object.keys(a), certas = ids.filter(function (k) { return a[k]; }).length;
    document.querySelectorAll(".aposta .placar-apostas").forEach(function (p) {
      p.textContent = ids.length ? "🎯 Seus palpites nesta aula: " + certas + " de " + ids.length + " certos." : "";
    });
    if (caixa && !caixa.querySelector(".placar-apostas")) caixa.appendChild(el("p", "placar-apostas"));
  }
  function montarAposta(caixa) {
    var id = caixa.getAttribute("data-aposta"), certa = parseInt(caixa.getAttribute("data-certa"), 10);
    var botoes = [].slice.call(caixa.querySelectorAll(".palpites button")), revela = caixa.querySelector(".revela");
    if (!caixa.querySelector(".tit")) caixa.insertBefore(el("div", "tit", "🎲 Aposte antes de ver"), caixa.firstChild);
    var res = el("p", "resultado");
    res.setAttribute("aria-live", "polite");
    caixa.insertBefore(res, revela);
    botoes.forEach(function (b, i) {
      b.type = "button";
      b.addEventListener("click", function () {
        if (caixa.classList.contains("apostou")) return;
        caixa.classList.add("apostou");
        var ok = i === certa;
        botoes.forEach(function (x, j) { x.disabled = true; if (j === certa) x.classList.add("certo"); });
        b.classList.add("escolhido");
        if (!ok) b.classList.add("errado");
        res.className = "resultado " + (ok ? "certo" : "errado");
        res.textContent = ok ? "🎯 Palpite certo!" : "😮 Surpresa! A resposta é \"" + botoes[certa].textContent.trim() + "\".";
        if (revela) revela.hidden = false;
        var a = ler("apostas");
        if (!(id in a)) { a[id] = ok; gravar("apostas", a); registra("aposta:" + id, ok); }
        placarApostas();
      });
    });
    var nova = el("button", "sec", "Apostar de novo");
    nova.type = "button";
    nova.style.cssText = "font-size:13px;padding:5px 12px;margin-top:6px";
    nova.addEventListener("click", function () {
      caixa.classList.remove("apostou");
      botoes.forEach(function (x) { x.disabled = false; x.classList.remove("certo", "errado", "escolhido"); });
      res.textContent = ""; res.className = "resultado";
      if (revela) revela.hidden = true;
    });
    (revela || caixa).appendChild(nova);
    placarApostas(caixa);
  }

  // ---------- laboratório-jogo ----------
  function jogo(container, o) {
    var id = o.id || "jogo", tent = 0, venceu = false;
    var barra = el("div", "jogo-barra");
    var meta = el("span", "meta"); meta.innerHTML = "🎯 <b>Meta:</b> ";
    meta.appendChild(document.createTextNode(o.meta || ""));
    var cont = el("span", "cont"), rec = el("span", "cont");
    var novo = el("button", "", o.rotuloNovo || "🎲 Novo alvo"); novo.type = "button";
    barra.appendChild(meta); barra.appendChild(cont); barra.appendChild(rec); barra.appendChild(novo);
    var msg = el("p", "jogo-msg"); msg.setAttribute("aria-live", "polite");
    container.appendChild(barra);
    container.appendChild(msg);
    function recorde() { var r = ler("jogos")[id]; return r && r.melhor; }
    function pinta() {
      cont.innerHTML = "Tentativas: <b>" + tent + "</b>";
      var r = recorde();
      rec.innerHTML = "🏆 Recorde: <b>" + (r ? r + (r === 1 ? " tentativa" : " tentativas") : "—") + "</b>";
    }
    var api = {
      tentou: function () { if (!venceu) { tent++; pinta(); } return tent; },
      venceu: function (texto) {
        if (venceu) return;
        venceu = true;
        var j = ler("jogos"), r = j[id] || {}, recordeNovo = !r.melhor || tent < r.melhor;
        r.vitorias = (r.vitorias || 0) + 1;
        if (recordeNovo) r.melhor = Math.max(1, tent);
        j[id] = r; gravar("jogos", j);
        registra("jogo:" + id, true);
        msg.className = "jogo-msg venceu";
        msg.textContent = "🏆 " + (texto || "Você conseguiu!") + " Em " + Math.max(1, tent) + (tent === 1 ? " tentativa." : " tentativas.")
          + (recordeNovo && r.vitorias > 1 ? " Recorde novo!" : "");
        pinta();
      },
      msg: function (texto, tipo) { msg.className = "jogo-msg" + (tipo ? " " + tipo : ""); msg.textContent = texto; },
      ganhou: function () { return venceu; },
      reiniciar: function () { tent = 0; venceu = false; msg.className = "jogo-msg"; msg.textContent = ""; pinta(); if (o.novo) o.novo(); }
    };
    novo.addEventListener("click", api.reiniciar);
    pinta();
    if (o.novo) o.novo();
    return api;
  }

  // ---------- laboratório de código ----------
  // roda num Worker (sem página, sem rede, com tempo limite); se o navegador não deixar
  // criar o Worker, roda na própria página
  var NUCLEO = [
    "var __saida = [], __testes = [];",
    "function __fmt(v){ if(typeof v==='number') return String(Math.round(v*1e9)/1e9); if(typeof v==='string') return v; try{ return JSON.stringify(v); }catch(e){ return String(v); } }",
    "var console = { log: function(){ __saida.push([].slice.call(arguments).map(__fmt).join(' ')); } }; console.error = console.warn = console.info = console.log;",
    "function __igual(a,b,tol){ if(typeof a==='number'&&typeof b==='number') return Math.abs(a-b) <= (tol==null?1e-6:tol)*Math.max(1,Math.abs(b)); return JSON.stringify(a)===JSON.stringify(b); }",
    "function confere(obtido, esperado, rotulo, tol){ __testes.push({ ok: __igual(obtido, esperado, tol), rotulo: rotulo, obtido: __fmt(obtido), esperado: __fmt(esperado) }); }"
  ].join("\n");
  var TRAVA = "['fetch','XMLHttpRequest','WebSocket','EventSource','importScripts','indexedDB','caches'].forEach(function(k){ try{ self[k]=undefined; }catch(e){} });";
  function rodar(codigo, testes, pronto) {
    var corpo = NUCLEO + "\nvar __r;\ntry { (function(){\n" + codigo + "\n;\n" + testes + "\n})(); __r = { ok: true }; }"
      + " catch (e) { __r = { ok: false, erro: (e && e.name ? e.name + ': ' : '') + (e && e.message || e) }; }"
      + "\n__r.saida = __saida; __r.testes = __testes;";
    var w = null, url = null, acabou = false;
    try {
      url = URL.createObjectURL(new Blob([TRAVA + "\nonmessage = function(){\n" + corpo + "\npostMessage(__r); };"], { type: "text/javascript" }));
      w = new Worker(url);
    } catch (e) { w = null; }
    if (!w) {
      var r;
      try { r = new Function(corpo + "\nreturn __r;")(); } catch (e) { r = { ok: false, erro: String(e), saida: [], testes: [] }; }
      pronto(r);
      return;
    }
    var limite = setTimeout(function () {
      if (acabou) return; acabou = true; w.terminate(); URL.revokeObjectURL(url);
      pronto({ ok: false, erro: "O código demorou mais de 2 segundos e foi parado. Tem um laço que nunca termina?", saida: [], testes: [] });
    }, 2000);
    w.onmessage = function (e) { if (acabou) return; acabou = true; clearTimeout(limite); w.terminate(); URL.revokeObjectURL(url); pronto(e.data); };
    w.onerror = function (e) {
      if (acabou) return; acabou = true; clearTimeout(limite); w.terminate(); URL.revokeObjectURL(url);
      e.preventDefault && e.preventDefault();
      pronto({ ok: false, erro: e.message || "erro de sintaxe no código", saida: [], testes: [] });
    };
    w.postMessage(0);
  }
  function montarCodigo(caixa) {
    var id = caixa.getAttribute("data-codigo");
    var area = caixa.querySelector("textarea");
    var testes = (caixa.querySelector("script.testes") || {}).textContent || "";
    var solucao = (caixa.querySelector("script.solucao") || {}).textContent || "";
    var inicial = area.value;
    area.setAttribute("spellcheck", "false");
    area.setAttribute("autocapitalize", "off");
    area.setAttribute("autocomplete", "off");
    if (!area.getAttribute("aria-label")) area.setAttribute("aria-label", "Editor de código do laboratório");
    area.rows = Math.max(6, inicial.split("\n").length + 1);
    var salvo = ler("codigo")[id];
    if (salvo && salvo.texto) area.value = salvo.texto;
    area.addEventListener("keydown", function (e) {
      if (e.key !== "Tab" || e.shiftKey) return;
      e.preventDefault();
      var s = area.selectionStart, f = area.selectionEnd;
      area.value = area.value.slice(0, s) + "  " + area.value.slice(f);
      area.selectionStart = area.selectionEnd = s + 2;
    });
    var acoes = el("div", "acoes");
    var bRodar = el("button", "rodar", "▶ Rodar"); bRodar.type = "button";
    var bVolta = el("button", "sec", "↺ Recomeçar"); bVolta.type = "button";
    acoes.appendChild(bRodar); acoes.appendChild(bVolta);
    var saida = el("pre", "saida"); saida.setAttribute("aria-live", "polite");
    saida.textContent = "Aperte ▶ Rodar para ver o resultado.";
    area.parentNode.insertBefore(acoes, area.nextSibling);
    acoes.parentNode.insertBefore(saida, acoes.nextSibling);
    if (solucao.trim()) {
      var det = el("details"), sum = el("summary", "", "Ver uma solução (tente antes!)"), pre = el("pre");
      pre.textContent = solucao.trim();
      det.appendChild(sum); det.appendChild(pre);
      saida.parentNode.insertBefore(det, saida.nextSibling);
    }
    function linha(cls, txt) { var s = el("span", cls, txt); saida.appendChild(s); saida.appendChild(document.createTextNode("\n")); }
    bRodar.addEventListener("click", function () {
      bRodar.disabled = true;
      saida.textContent = "rodando…";
      var texto = area.value;
      rodar(texto, testes, function (r) {
        bRodar.disabled = false;
        saida.textContent = "";
        (r.saida || []).forEach(function (s) { linha("", s); });
        if (!r.ok) linha("no", "✘ Erro: " + r.erro);
        var t = r.testes || [], certos = t.filter(function (x) { return x.ok; }).length;
        t.forEach(function (x) {
          linha(x.ok ? "ok" : "no", (x.ok ? "✔ " : "✘ ") + x.rotulo + (x.ok ? " = " + x.obtido : ": deu " + x.obtido + ", esperado " + x.esperado));
        });
        var passou = r.ok && t.length > 0 && certos === t.length;
        if (passou) linha("venceu", "🏆 Todos os " + t.length + " testes passaram!");
        else if (t.length && r.ok) linha("", certos + " de " + t.length + " testes passando. Ajuste e rode de novo.");
        if (!saida.textContent.trim()) linha("", "(o código rodou sem mostrar nada — use console.log(…) para ver valores)");
        var c = ler("codigo"), antes = c[id] && c[id].passou;
        c[id] = { texto: texto, passou: !!(passou || antes) };
        gravar("codigo", c);
        if (t.length) registra("codigo:" + id, passou);
      });
    });
    bVolta.addEventListener("click", function () {
      area.value = inicial;
      saida.textContent = "Código de volta ao começo.";
      var c = ler("codigo"); if (c[id]) { c[id].texto = ""; gravar("codigo", c); }
    });
  }

  // ---------- carta da ferramenta ----------
  function montarCarta(caixa) {
    var id = caixa.getAttribute("data-carta"), c = (window.CARTAS || {})[id];
    if (!c) { caixa.textContent = "Carta \"" + id + "\" não encontrada em cartas.js."; return; }
    caixa.innerHTML = "";
    caixa.appendChild(el("p", "tit", "🃏 CARTA DA FERRAMENTA"));
    caixa.appendChild(el("span", "missao-id", c.missao));
    caixa.appendChild(el("h3", "", c.titulo));
    var dl = el("dl");
    [["usar", "✅ Quando usar", c.usar], ["nao", "🚫 Quando não usar", c.naoUsar], ["sinais", "🔎 Sinais no enunciado", c.sinais]].forEach(function (x) {
      dl.appendChild(el("dt", x[0], x[1]));
      dl.appendChild(el("dd", "", x[2]));
    });
    caixa.appendChild(dl);
    var b = el("button", "guardar"); b.type = "button";
    function pinta() {
      var g = window.Caixa && Caixa.tem(id);
      b.textContent = g ? "✔ Na sua caixa de ferramentas" : "🧰 Guardar na minha caixa de ferramentas";
      b.classList.toggle("guardada", !!g);
    }
    b.addEventListener("click", function () {
      if (!window.Caixa) return;
      Caixa.guardar(id);
      pinta();
      registra("carta:" + id, true);
    });
    caixa.appendChild(b);
    pinta();
  }

  function iniciar() {
    document.querySelectorAll("[data-aposta]").forEach(montarAposta);
    document.querySelectorAll("[data-codigo]").forEach(montarCodigo);
    document.querySelectorAll("[data-carta]").forEach(montarCarta);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();

  return { jogo: jogo, rodar: rodar, aula: AULA };
})();
