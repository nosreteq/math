/*
 * banco-worker.mjs — o banco SQLite do aluno, rodando num Web Worker.
 *
 * Só uma aba por vez abre este worker (a "líder", escolhida em banco.js):
 * o armazenamento OPFS não aceita dois donos ao mesmo tempo.
 *
 * Onde os dados ficam:
 *  1. OPFS, pelo modo "opfs-sahpool" — persistente e rápido, e o único modo
 *     de OPFS que não exige os cabeçalhos COOP/COEP (o GitHub Pages não deixa
 *     configurá-los).
 *  2. Sem OPFS: banco em memória, salvo inteiro no IndexedDB depois de cada
 *     gravação e restaurado ao abrir.
 *
 * Mensagens: { id, tipo: "sql", sql, params } → { id, ok, linhas }
 *            { id, tipo: "lote", comandos: [{sql, params}] } (numa transação)
 *            { id, tipo: "info" } → { id, ok, modo }
 */
import sqlite3InitModule from "./vendor/sqlite-wasm/index.mjs";

const ARQUIVO = "/md0-aluno.sqlite3";
const IDB_NOME = "md0-banco";
const IDB_LOJA = "arquivos";

const ESQUEMA = [
  `CREATE TABLE IF NOT EXISTS alunos (
     id INTEGER PRIMARY KEY,
     nome TEXT NOT NULL,
     email TEXT NOT NULL UNIQUE COLLATE NOCASE,
     senha_hash TEXT NOT NULL,
     sal TEXT NOT NULL,
     criado_em TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessoes (
     id INTEGER PRIMARY KEY,
     aluno_id INTEGER NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
     missao TEXT,
     inicio TEXT NOT NULL,
     fim TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS tentativas (
     id INTEGER PRIMARY KEY,
     aluno_id INTEGER NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
     missao TEXT NOT NULL,
     item TEXT NOT NULL,
     acertou INTEGER NOT NULL,
     tempo_ms INTEGER,
     quando TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS tentativas_aluno ON tentativas(aluno_id, missao, item)`,
  `CREATE TABLE IF NOT EXISTS missoes (
     aluno_id INTEGER NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
     missao TEXT NOT NULL,
     estado TEXT NOT NULL,
     acerto_primeira REAL,
     concluida_em TEXT,
     PRIMARY KEY (aluno_id, missao))`,
  `CREATE TABLE IF NOT EXISTS cartas (
     aluno_id INTEGER NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
     ferramenta TEXT NOT NULL,
     conquistada_em TEXT NOT NULL,
     PRIMARY KEY (aluno_id, ferramenta))`,
  `CREATE TABLE IF NOT EXISTS revisoes (
     aluno_id INTEGER NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
     item TEXT NOT NULL,
     proxima TEXT NOT NULL,
     intervalo_dias INTEGER NOT NULL,
     PRIMARY KEY (aluno_id, item))`,
  `CREATE TABLE IF NOT EXISTS medalhas (
     aluno_id INTEGER NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
     medalha TEXT NOT NULL,
     ganha_em TEXT NOT NULL,
     PRIMARY KEY (aluno_id, medalha))`,
  `CREATE TABLE IF NOT EXISTS diagnosticos (
     id INTEGER PRIMARY KEY,
     aluno_id INTEGER NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
     nivel INTEGER NOT NULL,
     momento TEXT NOT NULL CHECK (momento IN ('pre', 'pos')),
     nota REAL NOT NULL,
     quando TEXT NOT NULL)`,
];

let sqlite3 = null;
let db = null;
let modo = null;

// ---------- IndexedDB (só no modo de reserva) ----------
function idb() {
  return new Promise((ok, falha) => {
    const r = indexedDB.open(IDB_NOME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(IDB_LOJA);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => falha(r.error);
  });
}
async function idbLer() {
  const base = await idb();
  return new Promise((ok, falha) => {
    const t = base.transaction(IDB_LOJA, "readonly").objectStore(IDB_LOJA).get(ARQUIVO);
    t.onsuccess = () => ok(t.result || null);
    t.onerror = () => falha(t.error);
  });
}
async function idbGravar(bytes) {
  const base = await idb();
  return new Promise((ok, falha) => {
    const t = base.transaction(IDB_LOJA, "readwrite");
    t.objectStore(IDB_LOJA).put(bytes, ARQUIVO);
    t.oncomplete = () => ok();
    t.onerror = () => falha(t.error);
  });
}
let gravacaoPendente = Promise.resolve();
function persistir() {
  if (modo !== "indexeddb") return gravacaoPendente;
  const bytes = sqlite3.capi.sqlite3_js_db_export(db);
  gravacaoPendente = gravacaoPendente.then(() => idbGravar(bytes));
  return gravacaoPendente;
}

// ---------- abrir ----------
async function abrir() {
  sqlite3 = await sqlite3InitModule();
  try {
    const pool = await sqlite3.installOpfsSAHPoolVfs({ name: "md0-sahpool" });
    db = new pool.OpfsSAHPoolDb(ARQUIVO);
    modo = "opfs";
  } catch (e) {
    db = new sqlite3.oo1.DB(":memory:", "c");
    modo = "indexeddb";
    const salvo = await idbLer().catch(() => null);
    if (salvo && salvo.byteLength) {
      db.close();
      db = new sqlite3.oo1.DB();
      const p = sqlite3.wasm.allocFromTypedArray(salvo);
      const rc = sqlite3.capi.sqlite3_deserialize(
        db.pointer, "main", p, salvo.byteLength, salvo.byteLength,
        sqlite3.capi.SQLITE_DESERIALIZE_FREEONCLOSE | sqlite3.capi.SQLITE_DESERIALIZE_RESIZEABLE
      );
      db.checkRc(rc);
    }
  }
  db.exec("PRAGMA foreign_keys = ON");
  db.transaction(() => { ESQUEMA.forEach((s) => db.exec(s)); });
  await persistir();
}
const pronto = abrir();

// ---------- executar ----------
function rodar(sql, params) {
  const linhas = [];
  db.exec({ sql, bind: params || undefined, rowMode: "object", resultRows: linhas });
  return linhas;
}
const ESCREVE = /^\s*(insert|update|delete|replace|create|drop|alter)/i;

self.onmessage = async (ev) => {
  const m = ev.data || {};
  try {
    await pronto;
    let resposta;
    if (m.tipo === "info") {
      resposta = { modo };
    } else if (m.tipo === "lote") {
      const resultados = [];
      db.transaction(() => { m.comandos.forEach((c) => resultados.push(rodar(c.sql, c.params))); });
      await persistir();
      resposta = { linhas: resultados };
    } else {
      const linhas = rodar(m.sql, m.params);
      if (ESCREVE.test(m.sql)) await persistir();
      resposta = { linhas };
    }
    self.postMessage(Object.assign({ id: m.id, ok: true }, resposta));
  } catch (e) {
    self.postMessage({ id: m.id, ok: false, erro: String((e && e.message) || e) });
  }
};
