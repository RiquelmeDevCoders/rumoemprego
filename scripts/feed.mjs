#!/usr/bin/env node
/*
  scripts/feed.mjs — motor de dados do Rumo ao Emprego
  ------------------------------------------------------
  O robô (tarefa agendada do Claude) e o app conversam por UM arquivo:
      dados/feed.enc.json   ← criptografado (o repositório é público)

  Criptografia: AES-GCM 256 bits, chave derivada da senha com PBKDF2-SHA256
  (200.000 iterações). É exatamente o mesmo algoritmo que o app usa no
  navegador (Web Crypto), então o app consegue abrir o que o robô grava.

  A senha NUNCA fica no repositório: vem da variável de ambiente RUMO_CHAVE.

  Uso:
    RUMO_CHAVE=... node scripts/feed.mjs decrypt [saida.json]    → mostra/grava o feed aberto
    RUMO_CHAVE=... node scripts/feed.mjs encrypt entrada.json    → grava dados/feed.enc.json
    RUMO_CHAVE=... node scripts/feed.mjs merge novos.json        → junta novidades ao feed e grava
    RUMO_CHAVE=... node scripts/feed.mjs resumo                  → contagens do feed
    node scripts/feed.mjs id "titulo" "empresa"                  → id que o app usa para uma vaga
*/
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const ARQ = join(RAIZ, 'dados', 'feed.enc.json');
const ITER = 200000;
const LIMITES = { vagas: 250, notificacoes: 300, emails: 200 };

/* ---------- utilidades iguais às do app (index.html) ---------- */
// norm: minúsculas e sem acentos
export const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
// hash djb2 em base 36 — o app usa a MESMA função para gerar ids
export const hash = s => { let h = 5381; for (const c of String(s)) h = ((h << 5) + h + c.codePointAt(0)) >>> 0; return h.toString(36); };
export const idVaga = (titulo, empresa) => 'v-' + hash(norm(titulo) + '|' + norm(empresa));
export const idNotif = n => 'n-' + hash([n.tipo, norm(n.empresa), norm(n.vaga)].join('|'));

const b64 = u8 => Buffer.from(u8).toString('base64');
const unb64 = s => new Uint8Array(Buffer.from(s, 'base64'));

async function chave(senha, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function cifrar(obj, senha) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const dados = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await chave(senha, salt), new TextEncoder().encode(JSON.stringify(obj)));
  return { v: 1, alg: 'AES-GCM-256/PBKDF2-SHA256', iter: ITER, salt: b64(salt), iv: b64(iv), dados: b64(new Uint8Array(dados)), atualizado: new Date().toISOString() };
}
async function decifrar(env, senha) {
  const k = await chave(senha, unb64(env.salt));
  const txt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(env.iv) }, k, unb64(env.dados));
  return JSON.parse(new TextDecoder().decode(txt));
}

const vazio = () => ({ versao: 1, atualizado: null, resumo: {}, vagas: [], notificacoes: [], emails: [] });
function senha() { const s = process.env.RUMO_CHAVE; if (!s) { console.error('Defina RUMO_CHAVE (a senha do feed).'); process.exit(2); } return s; }
async function ler() { if (!existsSync(ARQ)) return vazio(); return { ...vazio(), ...(await decifrar(JSON.parse(readFileSync(ARQ, 'utf8')), senha())) }; }
async function gravar(feed) { mkdirSync(dirname(ARQ), { recursive: true }); feed.atualizado = new Date().toISOString(); writeFileSync(ARQ, JSON.stringify(await cifrar(feed, senha()), null, 1) + '\n'); }

/* ---------- junção (merge) ----------
   - vagas: chave = id (gerado de titulo+empresa se não vier). Campos novos sobrescrevem,
     mas encontradaEm é preservado. Vagas novas ganham encontradaEm = agora.
   - notificacoes: chave = id (tipo+empresa+vaga). A primeira data vista é mantida.
   - emails: chave = id da conversa do Gmail.
   - resumo: substituído pelo da rodada atual. */
export function juntar(feed, novos) {
  const agora = new Date().toISOString();
  const por = (lista, item) => lista.findIndex(x => x.id === item.id);
  for (const v of novos.vagas || []) {
    if (!v.titulo) continue;
    v.id = v.id || idVaga(v.titulo, v.empresa);
    const i = por(feed.vagas, v);
    if (i < 0) feed.vagas.push({ encontradaEm: agora, ...v });
    else feed.vagas[i] = { ...feed.vagas[i], ...v, encontradaEm: feed.vagas[i].encontradaEm || agora };
  }
  for (const n of novos.notificacoes || []) {
    n.id = n.id || idNotif(n);
    const i = por(feed.notificacoes, n);
    if (i < 0) feed.notificacoes.push({ vistaEm: agora, ...n });
    else feed.notificacoes[i] = { ...feed.notificacoes[i], ...n, quando: feed.notificacoes[i].quando || n.quando };
  }
  for (const e of novos.emails || []) {
    if (!e.id) continue;
    const i = por(feed.emails, e);
    if (i < 0) feed.emails.push(e); else feed.emails[i] = { ...feed.emails[i], ...e };
  }
  if (novos.resumo) feed.resumo = { ...novos.resumo, em: agora };
  const data = x => x.quando || x.data || x.encontradaEm || '';
  feed.vagas.sort((a, b) => (b.encontradaEm || '').localeCompare(a.encontradaEm || ''));
  feed.notificacoes.sort((a, b) => data(b).localeCompare(data(a)));
  feed.emails.sort((a, b) => data(b).localeCompare(data(a)));
  for (const k of Object.keys(LIMITES)) feed[k] = feed[k].slice(0, LIMITES[k]);
  return feed;
}

/* ---------- linha de comando ---------- */
const [cmd, a, b] = process.argv.slice(2);
if (cmd === 'id') { console.log(idVaga(a, b)); }
else if (cmd === 'decrypt') { const f = await ler(); const s = JSON.stringify(f, null, 2); if (a) writeFileSync(a, s); else console.log(s); }
else if (cmd === 'encrypt') { await gravar({ ...vazio(), ...JSON.parse(readFileSync(a, 'utf8')) }); console.log('ok: dados/feed.enc.json gravado'); }
else if (cmd === 'merge') { const f = juntar(await ler(), JSON.parse(readFileSync(a, 'utf8'))); await gravar(f); console.log(`ok: ${f.vagas.length} vagas, ${f.notificacoes.length} notificações, ${f.emails.length} e-mails`); }
else if (cmd === 'resumo') { const f = await ler(); console.log(JSON.stringify({ atualizado: f.atualizado, vagas: f.vagas.length, notificacoes: f.notificacoes.length, emails: f.emails.length, conhecidas: f.vagas.map(v => `${v.titulo} | ${v.empresa}`) }, null, 2)); }
else if (cmd) { console.error('Comando desconhecido. Use: decrypt | encrypt | merge | resumo | id'); process.exit(1); }
