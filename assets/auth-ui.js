/*
 * auth-ui.js — entrar, criar conta e sair, por formulário.
 *
 * Na página inicial, o acesso fica no cabeçalho (elemento #conta). Numa aula
 * aberta sozinha, vira um botão no canto de baixo. Dentro do quadro da página
 * inicial a aula não mostra nada (menu.js esconde): o cabeçalho de fora já tem.
 * Se o banco do navegador não estiver disponível (curso aberto como arquivo),
 * não aparece — o progresso continua só no localStorage, como antes.
 */
(function () {
  "use strict";

  if (!window.Auth || !Auth.disponivel()) return;

  var naInicial = !!document.getElementById("conta");
  var linkDesempenho = naInicial ? "#/desempenho" : "../../index.html#/desempenho";

  var css = ""
    + ".md0-auth{font-family:'Segoe UI',system-ui,sans-serif;font-size:14px}"
    + ".md0-auth.solto{position:fixed;bottom:14px;right:14px;z-index:9999}"
    + ".md0-auth-chip{background:#2563eb;color:#fff;padding:7px 14px;border-radius:20px;cursor:pointer;border:none;font-size:14px;font-weight:700;white-space:nowrap}"
    + ".md0-auth.solto .md0-auth-chip{box-shadow:2px 3px 6px rgba(0,0,0,.25)}"
    + ".md0-auth-user{display:flex;align-items:center;gap:10px;white-space:nowrap}"
    + ".md0-auth.solto .md0-auth-user{background:#fffdf7;color:#1b1b1b;border:2px solid #1b1b1b;padding:6px 14px;border-radius:20px;box-shadow:2px 3px 6px rgba(0,0,0,.15)}"
    + ".md0-auth-user a{color:inherit;font-weight:700;text-decoration:none;background:#383838;color:#fde68a;padding:4px 12px;border-radius:14px}"
    + ".md0-auth.solto .md0-auth-user a{background:#1b1b1b}"
    + ".md0-auth-user .nome{max-width:12em;overflow:hidden;text-overflow:ellipsis}"
    + ".md0-auth-user button{background:none;border:none;color:#f87171;font-weight:700;cursor:pointer;font-size:13px;padding:0}"
    + ".md0-auth.solto .md0-auth-user button{color:#dc2626}"
    + "@media(max-width:1250px){.md0-auth:not(.solto) .md0-auth-user .nome{display:none}}"
    + "@media(max-width:700px){.md0-auth-user .nome{display:none}.md0-auth.solto .md0-auth-user .t{display:none}.md0-auth.solto .md0-auth-user{padding:4px 10px;gap:8px}}"
    + ".md0-auth-overlay{position:fixed;inset:0;background:rgba(27,27,27,.55);z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px}"
    + ".md0-auth-modal{background:#fffdf7;color:#1b1b1b;border-radius:12px;padding:24px 24px 20px;max-width:360px;width:100%;box-shadow:0 12px 30px rgba(0,0,0,.3);font-family:'Segoe UI',system-ui,sans-serif}"
    + ".md0-auth-modal h3{margin:0 0 6px;font-size:19px}"
    + ".md0-auth-modal .nota{margin:0 0 14px;font-size:12.5px;color:#6b7280;line-height:1.45}"
    + ".md0-auth-tabs{display:flex;gap:6px;margin-bottom:14px}"
    + ".md0-auth-tabs button{flex:1;padding:8px;border-radius:8px;border:2px solid #1b1b1b;background:#fff;cursor:pointer;font-weight:600;color:#1b1b1b}"
    + ".md0-auth-tabs button.on{background:#1b1b1b;color:#fff}"
    + ".md0-auth-modal label{display:block;font-size:13px;font-weight:600;margin:0 0 4px}"
    + ".md0-auth-modal input{width:100%;padding:9px 10px;margin-bottom:10px;border:2px solid #c9c1ae;border-radius:8px;font-size:15px;box-sizing:border-box}"
    + ".md0-auth-modal input:focus{outline:3px solid #f59e0b;outline-offset:1px}"
    + ".md0-auth-modal .msg{color:#dc2626;font-size:13px;margin:0 0 10px;min-height:1em}"
    + ".md0-auth-modal .msg.ok{color:#059669}"
    + ".md0-auth-acoes{display:flex;gap:8px;align-items:center;justify-content:space-between}"
    + ".md0-auth-acoes button.enviar{background:#2563eb;color:#fff;border:none;padding:9px 18px;border-radius:8px;font-weight:700;cursor:pointer;font-size:14px}"
    + ".md0-auth-acoes button.enviar:disabled{opacity:.6;cursor:wait}"
    + ".md0-auth-acoes button.fechar{background:none;border:none;color:#6b7280;cursor:pointer;font-size:13px}";
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var raiz = document.createElement("div");
  raiz.className = "md0-auth" + (naInicial ? "" : " solto");
  (document.getElementById("conta") || document.body).appendChild(raiz);

  function esc(s) {
    var d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function renderBarra() {
    raiz.innerHTML = "";
    if (Auth.estaLogado()) {
      var u = Auth.usuario() || {};
      var box = document.createElement("div");
      box.className = "md0-auth-user";
      box.innerHTML = '<span class="nome" title="' + esc(u.email || "") + '">👤 ' + esc(u.nome || "aluno") + "</span>"
        + '<a href="' + linkDesempenho + '" title="Meu desempenho">📊<span class="t"> Meu desempenho</span></a>';
      var sair = document.createElement("button");
      sair.type = "button";
      sair.textContent = "Sair";
      sair.addEventListener("click", function () { Auth.logout(); location.reload(); });
      box.appendChild(sair);
      raiz.appendChild(box);
    } else {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "md0-auth-chip";
      btn.textContent = "Entrar / Criar conta";
      btn.addEventListener("click", function () { abrirModal("login"); });
      raiz.appendChild(btn);
    }
  }

  function abrirModal(modoInicial) {
    var overlay = document.createElement("div");
    overlay.className = "md0-auth-overlay";
    overlay.innerHTML =
      '<div class="md0-auth-modal" role="dialog" aria-modal="true" aria-labelledby="md0-auth-titulo">'
      + '<div class="md0-auth-tabs">'
      + '<button type="button" data-t="login">Entrar</button>'
      + '<button type="button" data-t="cadastro">Criar conta</button>'
      + "</div>"
      + '<h3 id="md0-auth-titulo" data-titulo>Entrar</h3>'
      + '<p class="nota">A conta fica <strong>só neste navegador</strong>: seu progresso e seu desempenho não saem do seu computador. Para levar a outro lugar, use "exportar" em Meu desempenho.</p>'
      + "<form novalidate>"
      + '<div data-campo-nome hidden><label for="md0-nome">Nome</label><input id="md0-nome" type="text" name="nome" autocomplete="name" maxlength="60"></div>'
      + '<label for="md0-email">E-mail</label><input id="md0-email" type="email" name="email" autocomplete="email" required>'
      + '<label for="md0-senha">Senha</label><input id="md0-senha" type="password" name="senha" autocomplete="current-password" required minlength="6">'
      + '<p class="msg" data-msg role="alert"></p>'
      + '<div class="md0-auth-acoes">'
      + '<button type="button" class="fechar" data-fechar>Cancelar</button>'
      + '<button type="submit" class="enviar">Entrar</button>'
      + "</div></form></div>";
    document.body.appendChild(overlay);

    var modo = modoInicial;
    var form = overlay.querySelector("form");
    var campoNome = overlay.querySelector("[data-campo-nome]");
    var msg = overlay.querySelector("[data-msg]");
    var titulo = overlay.querySelector("[data-titulo]");
    var enviar = overlay.querySelector(".enviar");

    function aplicarModo() {
      var cadastro = modo === "cadastro";
      overlay.querySelectorAll(".md0-auth-tabs button").forEach(function (b) { b.classList.toggle("on", b.dataset.t === modo); });
      campoNome.hidden = !cadastro;
      form.senha.setAttribute("autocomplete", cadastro ? "new-password" : "current-password");
      titulo.textContent = cadastro ? "Criar conta" : "Entrar";
      enviar.textContent = cadastro ? "Criar conta" : "Entrar";
      msg.textContent = "";
      (cadastro ? form.nome : form.email).focus();
    }
    overlay.querySelectorAll(".md0-auth-tabs button").forEach(function (tab) {
      tab.addEventListener("click", function () { modo = tab.dataset.t; aplicarModo(); });
    });
    function fechar() { overlay.remove(); document.removeEventListener("keydown", tecla); }
    function tecla(e) { if (e.key === "Escape") fechar(); }
    document.addEventListener("keydown", tecla);
    overlay.querySelector("[data-fechar]").addEventListener("click", fechar);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) fechar(); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      msg.className = "msg";
      msg.textContent = "";
      var acao = modo === "cadastro"
        ? Auth.cadastrar(form.nome.value, form.email.value, form.senha.value)
        : Auth.login(form.email.value, form.senha.value);
      enviar.disabled = true;
      acao.then(function () {
        msg.className = "msg ok";
        msg.textContent = "Pronto! Atualizando…";
        setTimeout(function () { location.reload(); }, 400);
      }).catch(function (err) {
        enviar.disabled = false;
        msg.textContent = (err && err.message) || "Não foi possível concluir.";
      });
    });
    aplicarModo();
  }

  window.Md0Conta = { abrir: abrirModal };
  renderBarra();
})();
