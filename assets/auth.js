/*
 * auth.js — contas de aluno guardadas no próprio navegador.
 *
 * Criar conta e entrar com e-mail e senha, por formulário (a interface fica
 * em auth-ui.js). As contas moram no banco SQLite do navegador (banco.js);
 * a senha nunca é guardada: só o hash PBKDF2-SHA-256 com sal aleatório e
 * 200 mil iterações (os mesmos parâmetros da API em server/app.py).
 *
 * É uma conta LOCAL: separa os dados de quem divide o computador, mas não
 * protege contra quem tem acesso a este navegador, e não há "esqueci a
 * senha" sem servidor. Para levar os dados a outro lugar: exportar/importar
 * na área "Meu desempenho".
 *
 * A sessão fica neste navegador até o aluno clicar em Sair.
 */
window.Auth = (function () {
  "use strict";

  var CHAVE_SESSAO = "md0_sessao";
  var ITERACOES = 200000;

  function disponivel() { return !!(window.Banco && Banco.disponivel); }

  function usuario() {
    try {
      var raw = localStorage.getItem(CHAVE_SESSAO);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function estaLogado() { return disponivel() && !!usuario(); }

  function hex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }
  function bytes(h) {
    var a = new Uint8Array(h.length / 2);
    for (var i = 0; i < a.length; i++) a[i] = parseInt(h.substr(i * 2, 2), 16);
    return a;
  }
  function hashSenha(senha, salHex) {
    return crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveBits"])
      .then(function (chave) {
        return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: bytes(salHex), iterations: ITERACOES }, chave, 256);
      })
      .then(hex);
  }
  // compara sem parar no primeiro caractere diferente
  function iguais(a, b) {
    if (a.length !== b.length) return false;
    var r = 0;
    for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return r === 0;
  }

  function validar(nome, email, senha, cadastro) {
    if (cadastro && (!nome || nome.length > 60)) return "Escreva seu nome (até 60 letras).";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "")) return "Esse e-mail não parece válido.";
    if (!senha || senha.length < 6) return "A senha precisa ter pelo menos 6 caracteres.";
    return "";
  }

  function abrirSessao(aluno) {
    var u = { id: aluno.id, nome: aluno.nome, email: aluno.email };
    localStorage.setItem(CHAVE_SESSAO, JSON.stringify(u));
    return u;
  }

  function cadastrar(nome, email, senha) {
    if (!disponivel()) return Promise.reject(new Error("Contas só funcionam com o curso aberto pelo site."));
    nome = (nome || "").trim(); email = (email || "").trim().toLowerCase();
    var erro = validar(nome, email, senha, true);
    if (erro) return Promise.reject(new Error(erro));
    var sal = hex(crypto.getRandomValues(new Uint8Array(16)));
    var primeira = false;
    return Banco.sql("SELECT COUNT(*) AS n FROM alunos").then(function (r) {
      primeira = r[0].n === 0;
      return Banco.sql("SELECT id FROM alunos WHERE email = ?", [email]);
    }).then(function (r) {
      if (r.length) throw new Error("Já existe uma conta com esse e-mail neste navegador. Use Entrar.");
      return hashSenha(senha, sal);
    }).then(function (h) {
      return Banco.sql("INSERT INTO alunos (nome, email, senha_hash, sal, criado_em) VALUES (?, ?, ?, ?, ?) RETURNING id",
        [nome, email, h, sal, new Date().toISOString()]);
    }).then(function (r) {
      var u = abrirSessao({ id: r[0].id, nome: nome, email: email });
      // a primeira conta deste navegador herda o progresso feito antes de existir conta
      return (primeira && window.Progresso ? Progresso.importarAnonimo(u.id) : Promise.resolve())
        .then(function () { return window.Progresso ? Progresso.sincronizarCache() : null; })
        .then(function () { return u; });
    });
  }

  function login(email, senha) {
    if (!disponivel()) return Promise.reject(new Error("Contas só funcionam com o curso aberto pelo site."));
    email = (email || "").trim().toLowerCase();
    var erro = validar("x", email, senha, false);
    if (erro) return Promise.reject(new Error(erro));
    var aluno;
    return Banco.sql("SELECT id, nome, email, senha_hash, sal FROM alunos WHERE email = ?", [email]).then(function (r) {
      aluno = r[0];
      // calcula o hash mesmo sem conta, para não revelar pelo tempo se o e-mail existe
      return hashSenha(senha, aluno ? aluno.sal : "00000000000000000000000000000000");
    }).then(function (h) {
      if (!aluno || !iguais(h, aluno.senha_hash)) throw new Error("E-mail ou senha não conferem.");
      var u = abrirSessao(aluno);
      return (window.Progresso ? Progresso.sincronizarCache() : Promise.resolve()).then(function () { return u; });
    });
  }

  function logout() { localStorage.removeItem(CHAVE_SESSAO); }

  // confere a senha do aluno logado (para apagar a conta)
  function conferirSenha(senha) {
    var u = usuario();
    if (!u) return Promise.reject(new Error("Entre na sua conta primeiro."));
    return Banco.sql("SELECT senha_hash, sal FROM alunos WHERE id = ?", [u.id]).then(function (r) {
      if (!r.length) throw new Error("Conta não encontrada.");
      return hashSenha(senha || "", r[0].sal).then(function (h) {
        if (!iguais(h, r[0].senha_hash)) throw new Error("Senha incorreta.");
      });
    });
  }

  function apagarConta(senha) {
    return conferirSenha(senha).then(function () {
      var id = usuario().id;
      return Banco.lote([
        { sql: "DELETE FROM tentativas WHERE aluno_id = ?", params: [id] },
        { sql: "DELETE FROM sessoes WHERE aluno_id = ?", params: [id] },
        { sql: "DELETE FROM missoes WHERE aluno_id = ?", params: [id] },
        { sql: "DELETE FROM cartas WHERE aluno_id = ?", params: [id] },
        { sql: "DELETE FROM revisoes WHERE aluno_id = ?", params: [id] },
        { sql: "DELETE FROM medalhas WHERE aluno_id = ?", params: [id] },
        { sql: "DELETE FROM diagnosticos WHERE aluno_id = ?", params: [id] },
        { sql: "DELETE FROM alunos WHERE id = ?", params: [id] },
      ]).then(function () {
        if (window.Progresso) Progresso.limparCache(id);
        logout();
      });
    });
  }

  return {
    disponivel: disponivel,
    estaLogado: estaLogado,
    usuario: usuario,
    token: function () { return ""; },   // compatibilidade: não há token sem servidor
    cadastrar: cadastrar,
    login: login,
    logout: logout,
    conferirSenha: conferirSenha,
    apagarConta: apagarConta,
    hashSenha: hashSenha,
  };
})();
