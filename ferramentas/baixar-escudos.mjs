// Baixa os escudos, logos e bandeiras da tabela OFC do index.html para uma pasta, para irem dentro do APK.
// Uso: node ferramentas/baixar-escudos.mjs <pasta> [minutos]
// As imagens não entram no repositório: o workflow do APK roda isto antes de compilar.
// Pode rodar de novo na mesma pasta: só busca o que falta. Se algo falhar, o jogo baixa essa imagem depois, no aparelho.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2], limit = Date.now() + (Number(process.argv[3]) || 8) * 60000;
if (!dir) { console.error('Informe a pasta de destino.'); process.exit(1); }
mkdirSync(dir, { recursive: true });

// Usa a tabela e a função de endereços do próprio jogo, para não manter duas cópias.
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const cut = (from, to) => {
  const a = html.indexOf(from), b = html.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error('Não achei no index.html: ' + from);
  return html.slice(a, b + to.length);
};
const { OFC, ofUrl } = new Function(cut('const OFC = {', '\n};') + cut('function ofUrl(k) {', '\n}') + 'return { OFC, ofUrl };')();

// Clubes acrescentados em clubes-br.js: o escudo é o último campo de cada linha.
for (const l of readFileSync(new URL('../clubes-br.js', import.meta.url), 'utf8').split('`')[1].trim().split('\n')) { const c = l.split('|'); OFC[c[0]] = c[12]; }

const sleep = ms => new Promise(r => setTimeout(r, ms));
const EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' };
const have = {};   // nome sem extensão -> arquivo
for (const f of readdirSync(dir)) if (/^[0-9a-f]{12}\.\w+$/.test(f)) have[f.slice(0, 12)] = f;
const jobs = [...new Set(Object.values(OFC))].map(k => { const url = ofUrl(k); return { k, url, id: createHash('sha1').update(url).digest('hex').slice(0, 12) }; });

async function get(j) {
  for (let t = 1; t <= 6 && Date.now() < limit; t++) {
    let wait = 2000 * t;
    try {
      const r = await fetch(j.url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; crest-fetch/1.0)' }, signal: AbortSignal.timeout(20000) });
      const ext = EXT[(r.headers.get('content-type') || '').split(';')[0]];
      if (r.ok && ext) { have[j.id] = `${j.id}.${ext}`; writeFileSync(join(dir, have[j.id]), Buffer.from(await r.arrayBuffer())); return; }
      j.err = 'HTTP ' + r.status;
      if (r.status !== 429 && r.status < 500) return;
      wait = Math.min(30, Number(r.headers.get('retry-after')) || 2 * t) * 1000;
    } catch (e) { j.err = e.message; }
    await sleep(wait);
  }
}
async function run(list, n, pause) { const q = [...list]; await Promise.all(Array.from({ length: n }, async () => { while (q.length && Date.now() < limit) { await get(q.shift()); await sleep(pause); } })); }

const todo = jobs.filter(j => !have[j.id]), wiki = j => j.url.includes('wikimedia');
// A Wikimedia limita rajadas: uma por vez em cada servidor e, quando ela pede para esperar (429), o servidor inteiro espera o tempo pedido.
async function runWiki(list) {
  const q = [...list], next = {}, host = j => new URL(j.url).host;
  while (q.length && Date.now() < limit) {
    const i = q.findIndex(j => (next[host(j)] || 0) <= Date.now()); if (i < 0) { await sleep(300); continue; }
    const j = q.splice(i, 1)[0], h = host(j); next[h] = Date.now() + 1200;
    try {
      const r = await fetch(j.url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; crest-fetch/1.0)' }, signal: AbortSignal.timeout(20000) });
      const ext = EXT[(r.headers.get('content-type') || '').split(';')[0]];
      if (r.ok && ext) { have[j.id] = `${j.id}.${ext}`; writeFileSync(join(dir, have[j.id]), Buffer.from(await r.arrayBuffer())); continue; }
      j.err = 'HTTP ' + r.status; if (r.status !== 429 && r.status < 500) continue;
      next[h] = Date.now() + (Number(r.headers.get('retry-after')) || 5) * 1000;
    } catch (e) { j.err = e.message; }
    j.t = (j.t || 0) + 1; if (j.t < 8) q.push(j);
  }
}
await Promise.all([run(todo.filter(j => !wiki(j)), 6, 0), runWiki(todo.filter(wiki))]);

const used = new Set(jobs.map(j => have[j.id]).filter(Boolean));
for (const f of Object.values(have)) if (!used.has(f)) rmSync(join(dir, f));   // sobras de fichas antigas
writeFileSync(join(dir, 'lista.js'), 'window.GFC_ESC=' + JSON.stringify(Object.fromEntries(jobs.filter(j => have[j.id]).map(j => [j.k, have[j.id]]))) + ';\n');

const miss = jobs.filter(j => !have[j.id]);
console.log(`${jobs.length - miss.length} de ${jobs.length} imagens na pasta (${todo.length - miss.length} baixadas agora).`);
if (miss.length) console.log(`::warning::Faltaram ${miss.length} escudos, que o jogo baixa depois no aparelho: ` + miss.slice(0, 20).map(j => `${j.k} (${j.err || 'sem tempo'})`).join(', '));
